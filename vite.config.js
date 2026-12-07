import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { attachEchoTransitMiddlewares } from './server/echoTransitRelay.js';

function liveBroadcastRelayPlugin() {
  return {
    name: 'echotransit-live-broadcast-relay',
    configureServer(server) {
      attachEchoTransitMiddlewares(server.middlewares, server.httpServer);
    },
    configurePreviewServer(server) {
      attachEchoTransitMiddlewares(server.middlewares, server.httpServer);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), liveBroadcastRelayPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
