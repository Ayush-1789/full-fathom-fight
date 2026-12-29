import raw from './career.json';

export type LookKind = 'paint' | 'flag' | 'wake';
export interface LookItem { id: string; name: string; /** The rank that unlocks it. */ rank: number; pattern?: number; colors?: string[]; color?: string }
export type Look = Record<LookKind, string>;
export interface Challenge { id: string; text: string; need: number; on: string; cause?: string[]; kind?: string; weather?: string; mode?: string }

export const CAREER = raw as unknown as {
  winPoints: number; challengePoints: number; /** Sinks that make a captain a rival. */ rivalFrom: number;
  ranks: [string, number][]; challenges: Challenge[][];
} & Record<LookKind, LookItem[]>;
export const LOOK_KINDS: readonly LookKind[] = ['paint', 'flag', 'wake'];
export const PLAIN: Look = { paint: 'grey', flag: 'none', wake: 'white' };

export const lookItem = (kind: LookKind, id: string): LookItem => CAREER[kind].find((o) => o.id === id) ?? CAREER[kind][0]!;

/** A look as one short word, to send and to compare. */
export const packLook = (l: Look): string => LOOK_KINDS.map((k) => l[k]).join('.');

/** Reads a look from a saved file or another device. Anything unknown becomes the plain one. */
export function readLook(text: unknown): Look {
  const parts = typeof text === 'string' ? text.slice(0, 60).split('.') : [], look = { ...PLAIN };
  LOOK_KINDS.forEach((k, i) => { look[k] = lookItem(k, parts[i] ?? '').id; });
  return look;
}
