// Every gameplay number lives in the JSON files next to this one.
import boats from './boats.json';
import dive from './dive.json';
import handling from './handling.json';
import sea from './sea.json';
import combat from './combat.json';
import match from './match.json';
import bots from './bots.json';
import roster from './roster.json';
import practiceBay from './map-practice-bay.json';
import type { GameConfig } from '../core/types';

export type BotStyleName = keyof typeof bots.styles;
export type BotSettings = typeof bots;
export const loadBotSettings = (): BotSettings => JSON.parse(JSON.stringify(bots)) as BotSettings;

/** Names and hull colours. The player is first. */
export const ROSTER = roster as readonly { name: string; color: string; style?: BotStyleName }[];

/** A fresh copy, so live tuning never changes the originals. */
export function loadGameConfig(): GameConfig {
  return JSON.parse(JSON.stringify({ boats, dive, handling, sea, combat, match, map: practiceBay })) as GameConfig;
}
