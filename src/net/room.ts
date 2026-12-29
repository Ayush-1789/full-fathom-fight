import { Peer, type DataConnection } from 'peerjs';

/** Two ways to reach one other device: `send` always arrives, `fast` may get lost but never waits. */
export interface Line {
  send(message: unknown): void;
  fast(message: unknown): void;
  close(): void;
  /** Whether the other device can be reached, even when its page is asleep. */
  alive(): boolean;
  /** How the two devices reach each other. */
  route(): Promise<string>;
  onMessage: (message: unknown) => void;
  onClose: () => void;
}

/** No letters that look alike. */
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const PREFIX = 'sea-room-1-';
/** Only finds the way between two devices. There is no relay on purpose, so a match never runs through a server. */
const config: RTCConfiguration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const FAST = 100;
const JOIN_SECONDS = 15;

export const makeCode = () => Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
export const cleanCode = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

/** Wraps an open connection. Both sides add the fast channel under the same number, so nothing has to be arranged. */
function makeLine(c: DataConnection): Line {
  const pc = c.peerConnection;
  const quick = pc.createDataChannel('fast', { negotiated: true, id: FAST, ordered: false, maxRetransmits: 0 });
  let open = true;
  const line: Line = {
    send: (m) => { if (open) c.send(m); },
    fast: (m) => {
      // When the network cannot keep up, skip this one. The next is newer anyway.
      if (quick.readyState === 'open' && quick.bufferedAmount < 20_000) try { quick.send(JSON.stringify(m)); } catch { /* It just closed. */ }
    },
    close: () => { c.close(); end(); },
    alive: () => open && pc.connectionState === 'connected',
    route: () => describeRoute(pc),
    onMessage: () => {}, onClose: () => {},
  };
  const end = () => { if (open) { open = false; line.onClose(); } };
  c.on('data', (m) => line.onMessage(m));
  c.on('close', end);
  c.on('error', end);
  quick.onmessage = (e) => {
    let message: unknown;
    try { message = JSON.parse(String(e.data)); } catch { return; }
    line.onMessage(message);
  };
  return line;
}

async function describeRoute(pc: RTCPeerConnection): Promise<string> {
  const all = new Map<string, Record<string, unknown>>();
  (await pc.getStats()).forEach((s: Record<string, unknown>) => all.set(String(s.id), s));
  const list = [...all.values()];
  const chosen = list.find((s) => s.type === 'transport')?.selectedCandidatePairId;
  const pair = all.get(String(chosen)) ?? list.find((s) => s.type === 'candidate-pair' && s.state === 'succeeded' && s.nominated);
  if (!pair) return 'unknown';
  const kinds = [pair.localCandidateId, pair.remoteCandidateId].map((id) => all.get(String(id))?.candidateType);
  return kinds.includes('srflx') ? 'direct, over the internet' : 'direct, on the Wi-Fi';
}

export interface Room { code: string; close(): void }

/** Opens a room. `onLine` gets every device that joins. */
export function hostRoom(onLine: (line: Line) => void): Promise<Room> {
  return new Promise((done, fail) => {
    let tries = 0;
    const open = () => {
      const code = makeCode();
      const peer = new Peer(PREFIX + code, { config, debug: 0 });
      let ready = false, closed = false;
      peer.on('open', () => { ready = true; done({ code, close: () => { closed = true; peer.destroy(); } }); });
      peer.on('connection', (c) => c.on('open', () => onLine(makeLine(c))));
      // Players who are in stay in. Coming back lets new ones find the room.
      peer.on('disconnected', () => { if (ready && !closed) setTimeout(() => { if (!closed && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000); });
      peer.on('error', (e) => {
        if (ready) return;
        peer.destroy();
        if (e.type === 'unavailable-id' && ++tries < 5) open();
        else fail(new Error('The joining service did not answer. Check the internet connection and try again.'));
      });
    };
    open();
  });
}

/** Joins a room by its code. */
export function joinRoom(code: string): Promise<Line> {
  return new Promise((done, fail) => {
    const peer = new Peer({ config, debug: 0 });
    let found = false, finished = false;
    const stop = (why: string) => { if (finished) return; finished = true; clearTimeout(timer); peer.destroy(); fail(new Error(why)); };
    const timer = setTimeout(() => stop(found
      ? 'Found the game, but the two devices cannot reach each other. This Wi-Fi may keep devices apart. Try a phone hotspot.'
      : 'The joining service did not answer. Check the internet connection and try again.'), JOIN_SECONDS * 1000);
    peer.on('open', () => {
      found = true;
      const c = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
      c.on('open', () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        const line = makeLine(c), { close } = line;
        line.close = () => { close(); peer.destroy(); };
        done(line);
      });
    });
    peer.on('error', (e) => stop(e.type === 'peer-unavailable' ? `There is no game with the code ${code}.` : 'Could not connect. Check the internet connection and try again.'));
  });
}
