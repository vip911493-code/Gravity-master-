import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readCliFlag(name: string): string | undefined {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === `--${name}` && i + 1 < args.length) {
      return args[i + 1];
    }
    if (arg.startsWith(`--${name}=`)) {
      return arg.slice(name.length + 3);
    }
  }
  return undefined;
}

function resolveServerBindConfig(): {
  port: number;
  host: string;
  explicitCliPort: boolean;
} {
  const cliPortRaw = readCliFlag('port');
  const cliPort = cliPortRaw !== undefined ? Number(cliPortRaw) : NaN;
  const hasCliPort = Number.isInteger(cliPort) && cliPort > 0 && cliPort <= 65535;
  const envPort = Number(process.env.PORT);
  const hasEnvPort = Number.isInteger(envPort) && envPort > 0 && envPort <= 65535;
  const cliHost = readCliFlag('host');
  const host = cliHost && cliHost.trim() ? cliHost.trim() : '0.0.0.0';
  return {
    port: hasCliPort ? cliPort : hasEnvPort ? envPort : 3000,
    host,
    explicitCliPort: hasCliPort,
  };
}

export async function createGravityServer(options?: { enableVite?: boolean }) {
  const enableVite = options?.enableVite ?? true;
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: 'offline-single-player' });
  });

  const httpServer = http.createServer(app);
  let viteInstance: { close: () => Promise<void> } | null = null;

  if (enableVite) {
    const isProd = process.env.NODE_ENV === 'production';
    const distDir = path.resolve(__dirname, 'dist');

    if (!isProd || !fs.existsSync(distDir)) {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
        },
        plugins: [
          {
            name: 'disable-hmr-ws-client',
            enforce: 'post' as const,
            transform(code: string, id: string) {
              const cleanId = id.split('?')[0].replace(/\\/g, '/');
              if (cleanId.endsWith('/vite/dist/client/client.mjs')) {
                return code.replace(
                  /let wsTransport = createWebSocketModuleRunnerTransport\(\{[\s\S]*?\}\);/,
                  'let wsTransport = { async connect() {}, async disconnect() {}, send() {} };',
                );
              }
            },
          },
        ],
        appType: 'spa',
      });
      viteInstance = vite;
      app.use(vite.middlewares);
    } else {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  return {
    app,
    httpServer,
    close: async () => {
      if (viteInstance) {
        await viteInstance.close().catch(() => {});
        viteInstance = null;
      }
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    },
  };
}

const isEntrypoint =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isEntrypoint) {
  const { port: initialPort, host, explicitCliPort } = resolveServerBindConfig();
  createGravityServer()
    .then((server) => {
      const { httpServer, close } = server;
      let activePort = initialPort;
      let retries = 0;

      const tryListen = () => {
        httpServer.listen(activePort, host, () => {
          console.log(`GRAVYX server listening on http://${host}:${activePort}`);
        });
      };

      httpServer.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          if (!explicitCliPort && activePort !== 3000) {
            console.warn(`Port ${activePort} is in use; falling back to port 3000.`);
            activePort = 3000;
            retries = 0;
            setTimeout(tryListen, 100);
            return;
          }
          if (retries < 6) {
            retries += 1;
            setTimeout(tryListen, 250);
            return;
          }
        }
        console.error('HTTP server error:', err);
        process.exit(1);
      });

      const shutdown = () => {
        void close().finally(() => {
          process.exit(0);
        });
      };
      process.once('SIGTERM', shutdown);
      process.once('SIGINT', shutdown);

      tryListen();
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
