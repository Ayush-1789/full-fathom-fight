import online from '../data/online.json';
import { RoomGone } from './codes';
import type { Line } from './room';
import type { ToGuest } from './wire';

/** Where the game server is, or an empty text when there is none. While developing, the page passes it on to this computer. */
const ADDRESS: string = import.meta.env.VITE_SERVER || (import.meta.env.DEV ? `${location.origin.replace(/^http/, 'ws')}/server` : online.server);
export const hasServer = ADDRESS !== '';
/** A sleeping server needs a moment to start. */
const PATIENCE = 30, BUSY = 4000;

/** Opens a room on the server with `new`, or joins one by its code. */
export function dialServer(room: string): Promise<{ code: string; line: Line }> {
  return new Promise((done, fail) => {
    const ws = new WebSocket(`${ADDRESS}?room=${encodeURIComponent(room)}`);
    let ready = false;
    const stop = (e: Error) => { clearTimeout(timer); ws.onclose = null; ws.close(); fail(e); };
    const timer = setTimeout(() => stop(new Error('The server did not answer.')), PATIENCE * 1000);
    const line: Line = {
      send: (m) => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m)); },
      fast: (m) => { if (ws.readyState === WebSocket.OPEN && ws.bufferedAmount < BUSY) ws.send(JSON.stringify(m)); },
      close: () => ws.close(),
      alive: () => ws.readyState === WebSocket.OPEN,
      route: async () => 'through the server',
      onMessage: () => {}, onClose: () => {},
    };
    ws.onclose = () => { if (ready) line.onClose(); else stop(new Error('Could not reach the server.')); };
    ws.onmessage = (e) => {
      let m: ToGuest | null;
      try { m = JSON.parse(String(e.data)) as ToGuest | null; } catch { return; }
      if (ready) { line.onMessage(m); return; }
      if (m?.k !== 'room') return;
      if (!m.code) { stop(room === 'new' ? new Error('The server is full right now.') : new RoomGone(`There is no game with the code ${room}.`)); return; }
      ready = true;
      clearTimeout(timer);
      done({ code: m.code, line });
    };
  });
}

