import { createServer, type IncomingMessage } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { cleanCode } from '../src/net/codes';
import type { Line } from '../src/net/room';
import type { ToGuest } from '../src/net/wire';
import { Rooms } from './rooms';

const number = (name: string, usual: number) => { const v = Number(process.env[name]); return Number.isFinite(v) && v > 0 ? v : usual; };
const PORT = number('PORT', 8787), MAX_ROOMS = number('MAX_ROOMS', 6);
/** Pages that may use this server, with commas between them. Any page when it is not set, for trying things out at home. */
const PAGES = (process.env.PAGES ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const MAX_MESSAGE = 2048;
/** A player sends about 35 messages a second. */
const MAX_PER_SECOND = 90;
/** From one address, which can be a whole family or school. */
const MAX_LINES = 24, MAX_DIALS_A_MINUTE = 60;
/** Bytes waiting for one player. Above the first, new positions are left out. Above the second, the player is let go. */
const BUSY = 24_000, STUCK = 2_000_000;

const now = () => performance.now() / 1000;
const rooms = new Rooms(MAX_ROOMS, now);
const lines = new Map<string, number>();
let dials = new Map<string, number>();

const http = createServer((request, response) => {
  const found = request.url === '/' || request.url === '/health';
  response.writeHead(found ? 200 : 404, { 'content-type': 'text/plain', 'cache-control': 'no-store' });
  response.end(found ? `Full Fathom Fight server. ${rooms.size} rooms, ${rooms.people} players.\n` : 'Not here.\n');
});
const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE, perMessageDeflate: process.env.COMPRESS === '0' ? false : { zlibDeflateOptions: { level: 1, memLevel: 7 }, threshold: 200, concurrencyLimit: 4 } });

/** The host's own proxy adds the last address, so that one cannot be made up. */
const addressOf = (r: IncomingMessage) => String(r.headers['x-forwarded-for'] ?? '').split(',').at(-1)!.trim() || r.socket.remoteAddress || '?';

http.on('upgrade', (request, socket, head) => {
  const refuse = (status: string) => socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  socket.on('error', () => socket.destroy());
  const from = addressOf(request), dialled = (dials.get(from) ?? 0) + 1;
  dials.set(from, dialled);
  if (PAGES.length && !PAGES.includes(request.headers.origin ?? '')) { refuse('403 Forbidden'); return; }
  if (dialled > MAX_DIALS_A_MINUTE || (lines.get(from) ?? 0) >= MAX_LINES) { refuse('429 Too Many Requests'); return; }
  sockets.handleUpgrade(request, socket, head, (ws) => welcome(ws, from, new URLSearchParams((request.url ?? '').split('?')[1])));
});

function welcome(ws: WebSocket, from: string, query: URLSearchParams): void {
  lines.set(from, (lines.get(from) ?? 0) + 1);
  const { line, hear } = makeLine(ws, () => {
    const left = (lines.get(from) ?? 1) - 1;
    if (left > 0) lines.set(from, left); else lines.delete(from);
  });
  const asked = query.get('room') ?? '', code = asked === 'new' ? rooms.open(from) : cleanCode(asked);
  const inside = !!code && rooms.enter(code, line);
  line.send({ k: 'room', code: inside ? code : null } satisfies ToGuest);
  if (!inside) { line.close(); return; }
  hear();
  keepTime();
}

function makeLine(ws: WebSocket, gone: () => void): { line: Line; hear: () => void } {
  let second = 0, count = 0;
  const line: Line = {
    send: (m) => {
      if (ws.readyState !== ws.OPEN) return;
      if (ws.bufferedAmount > STUCK) { ws.terminate(); return; }
      ws.send(JSON.stringify(m));
    },
    // When the network cannot keep up, skip this one. The next is newer anyway.
    fast: (m) => { if (ws.readyState === ws.OPEN && ws.bufferedAmount < BUSY) ws.send(JSON.stringify(m)); },
    close: () => { ws.close(); setTimeout(() => ws.terminate(), 3000).unref(); },
    alive: () => ws.readyState === ws.OPEN,
    route: async () => 'server',
    onMessage: () => {}, onClose: () => {},
  };
  ws.on('error', () => ws.terminate());
  ws.on('close', () => { gone(); line.onClose(); });
  return {
    line,
    hear: () => ws.on('message', (data) => {
      const at = Math.floor(now());
      if (at !== second) { second = at; count = 0; }
      if (++count > MAX_PER_SECOND) { if (count > MAX_PER_SECOND * 10) ws.terminate(); return; }
      let message: unknown;
      try { message = JSON.parse(String(data)); } catch { return; }
      line.onMessage(message);
    }),
  };
}

/** Runs only while there are rooms, so an empty server does nothing at all. */
let clock: NodeJS.Timeout | null = null;
function keepTime(): void {
  if (clock) return;
  let before = now(), tidied = 0;
  // Three looks for every step of the game keep the steps evenly spaced.
  clock = setInterval(() => {
    const at = now();
    rooms.advance(at - before);
    before = at;
    if (at - tidied < 1) return;
    tidied = at;
    rooms.tidy();
    if (!rooms.size && clock) { clearInterval(clock); clock = null; }
  }, 11);
}
setInterval(() => { dials = new Map(); }, 60_000).unref();

/** The host stops the server before it sleeps or gets a new version. */
function stop(): void {
  rooms.closeAll();
  http.close();
  setTimeout(() => process.exit(0), 800);
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
http.listen(PORT, () => console.log(`Full Fathom Fight server on port ${PORT}, up to ${MAX_ROOMS} rooms`));
