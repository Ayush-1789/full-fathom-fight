// Every gameplay number lives in the JSON files next to this one.
import boats from './boats.json';
import dive from './dive.json';
import handling from './handling.json';
import sea from './sea.json';
import combat from './combat.json';
import match from './match.json';
import bots from './bots.json';
import roster from './roster.json';
import breaks from './breaks.json';
import fire from './fire.json';
import harbour from './map-harbour.json';
import ice from './map-ice.json';
import oil from './map-oil.json';
import dam from './map-dam.json';
import type { BoatType, GameConfig, ItemType, MapConfig } from '../core/types';

export type BotStyleName = keyof typeof bots.styles;

/** What a bot tends to do. Most values run from 0 to 1. */
export interface BotStyle {
  ram: number;
  crate: number;
  dive: number;
  ambush: number;
  /** Metres it likes to keep from its target. */
  keep: number;
  /** How much it goes for the boat with the most sinks. */
  leader?: number;
  /** How much it goes for damaged boats. */
  weak?: number;
  /** How much it drifts instead of turning normally. */
  drift?: number;
  /** Weapons it goes out of its way for. */
  likes?: ItemType[];
}
export type BotSettings = Omit<typeof bots, 'styles'> & { styles: Record<BotStyleName, BotStyle> };
export const loadBotSettings = (): BotSettings => JSON.parse(JSON.stringify(bots)) as BotSettings;

/** Names and hull colours. The player is first. */
export interface Captain {
  name: string;
  color: string;
  style?: BotStyleName;
  /** The boat it usually takes. */
  boat?: BoatType;
  /** What it is known for, after its name: "Viper strikes from below". */
  line?: string;
  habits?: Partial<BotStyle>;
}
export const ROSTER = roster as readonly Captain[];
export const TEAMS = [{ name: 'Blue', color: '#2f8fe0' }, { name: 'Red', color: '#d5392f' }] as const;

export const MAPS = { harbour, ice, oil, dam } as unknown as Record<MapId, MapConfig>;
export type MapId = 'harbour' | 'ice' | 'oil' | 'dam';

/** A fresh copy, so live tuning never changes the originals. */
export function loadGameConfig(map: MapId = 'harbour'): GameConfig {
  return JSON.parse(JSON.stringify({ boats, dive, handling, sea, combat, match, breaks, fire, map: MAPS[map] })) as GameConfig;
}
