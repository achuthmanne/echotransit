import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { attachEchoTransitMiddlewares, loadLocalEnvFiles } from './echoTransitRelay.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

loadLocalEnvFiles(ROOT_DIR);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

/**
 * Creates the EchoTransit production HTTP request handler serving API routes
 * and static Vite production assets with SPA routing fallback.
 */
export function createEchoTransitRequestHandler(httpServer = null, distDir = DIST_DIR) {
  const routes = [];
  const middlewareApp = {
    use(prefix, fn) {
      routes.push({ prefix, fn });
    },
  };
  attachEchoTransitMiddlewares(middlewareApp, httpServer);

  return (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = reqUrl.pathname;

    // 1. Dispatch mounted API routes
    const route = routes.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`));
    if (route) {
      req.originalUrl = req.url;
      req.url = req.url.slice(route.prefix.length) || '/';
      return route.fn(req, res, () => {
        res.statusCode = 404;
        res.end('Not Found');
      });
    }

    // 2. Serve built static assets from dist/
    let decodedPath = '/';
    try {
      decodedPath = decodeURIComponent(pathname);
    } catch (e) {
      decodedPath = '/';
    }

    const safeRel = decodedPath.replace(/^\/+/, '');
    const candidatePath = path.resolve(distDir, safeRel);
    const insideDist = candidatePath.startsWith(distDir);

    if (insideDist && safeRel && fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
      const ext = path.extname(candidatePath).toLowerCase();
      const stat = fs.statSync(candidatePath);
      const total = stat.size;
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const cacheHeader = safeRel.startsWith('assets/')
        ? 'public, max-age=31536000, immutable'
        : (safeRel.startsWith('audio_assets/') || safeRel.startsWith('video_assets/'))
        ? 'public, max-age=86400'
        : 'public, max-age=300';

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', cacheHeader);
      res.setHeader('Accept-Ranges', 'bytes');

      const rangeHeader = req.headers?.range;
      if (rangeHeader && typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
        const [rawStart, rawEnd] = rangeHeader.replace(/^bytes=/, '').split('-');
        const start = rawStart ? parseInt(rawStart, 10) : 0;
        const end = rawEnd ? Math.min(parseInt(rawEnd, 10), total - 1) : total - 1;

        if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${total}`);
          res.end();
          return;
        }

        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Content-Length', String(end - start + 1));
        fs.createReadStream(candidatePath, { start, end }).pipe(res);
        return;
      }

      res.setHeader('Content-Length', String(total));
      fs.createReadStream(candidatePath).pipe(res);
      return;
    }

    // 3. SPA route fallback (e.g. /live/SC, /transit-console, etc.)
    const indexPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      fs.createReadStream(indexPath).pipe(res);
      return;
    }

    res.statusCode = 503;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('dist/index.html not found. Run "npm run build" before starting the server.');
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';
  const server = http.createServer();
  const handler = createEchoTransitRequestHandler(server);
  server.on('request', handler);
  server.listen(port, host, () => {
    console.log(`EchoTransit production server running on http://${host}:${port}`);
  });
}
