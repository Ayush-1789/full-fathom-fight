import { networkInterfaces } from 'node:os';
import { defineConfig } from 'vite';
import { offline } from './offline/plugin.ts';

/** This computer's address on the Wi-Fi, so an invitation made on localhost works on a phone. Only while developing. */
const onWifi = () => Object.values(networkInterfaces()).flat().find((n) => n?.family === 'IPv4' && !n.internal && /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(n.address))?.address ?? '';

export default defineConfig(({ command }) => ({
  define: { __WIFI_ADDRESS__: JSON.stringify(command === 'serve' ? onWifi() : '') },
  base: './',
  plugins: [offline()],
  // While developing, the game server runs next to the page: npm run server.
  server: { proxy: { '/server': { target: 'ws://localhost:8787', ws: true } } },
  build: { chunkSizeWarningLimit: 900 },
}));
