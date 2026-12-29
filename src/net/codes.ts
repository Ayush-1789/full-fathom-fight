/** No letters that look alike. The first one tells where a room is: on a player's device, or on the server. */
const ON_DEVICE = 'ABCDEFGHJKM', ON_SERVER = 'NPQRSTUVWXYZ', LETTERS = ON_DEVICE + ON_SERVER;
const pick = (from: string) => from[Math.floor(Math.random() * from.length)]!;

export const makeCode = (where: 'device' | 'server') => pick(where === 'server' ? ON_SERVER : ON_DEVICE) + pick(LETTERS) + pick(LETTERS) + pick(LETTERS);
export const isServerCode = (code: string) => ON_SERVER.includes(code[0] ?? '-');
export const cleanCode = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

/** The room does not exist any more, so there is no point in trying again. */
export class RoomGone extends Error {}
