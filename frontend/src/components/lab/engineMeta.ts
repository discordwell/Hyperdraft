/**
 * Lab-display metadata for the engines on the Draft rack.
 *
 * The brand registry (`components/brand/modes.ts`) is canonical for routing
 * + tile content. This adds the lab-specific fields used by the engine rack
 * (HD-ART-01) and engine picker (HD-ART-02): completeness, and from each
 * game's Draft config (`draft/<game>.ts`) the rack subtitle, its stat and
 * the four-stat grid shown in the picker card.
 *
 * `completeness` is hand-curated rather than queried from the backend: an
 * editorial signal, not a metric.
 */

import { GAME_MODES, type GameModeId, type GameModeMeta } from '../brand/modes';
import { DRAFT_GAMES, type RackCopy } from '../../draft';

export interface LabEngineMeta extends GameModeMeta, RackCopy {
  /** E1..E8 row number — 1-indexed for the engine rack. */
  ix: string;
  /** 0..100 — completeness bar fill. */
  completeness: number;
  /** Whether the bar uses the sodium accent. Only the lead engine. */
  leadEngine: boolean;
}

const META: Record<GameModeId, Pick<LabEngineMeta, 'ix' | 'completeness' | 'leadEngine'>> = {
  mtg: { ix: 'E1', completeness: 96, leadEngine: true },
  hearthstone: { ix: 'E2', completeness: 70, leadEngine: false },
  pokemon: { ix: 'E3', completeness: 74, leadEngine: false },
  yugioh: { ix: 'E4', completeness: 62, leadEngine: false },
  minecraft: { ix: 'E5', completeness: 64, leadEngine: false },
  finance: { ix: 'E6', completeness: 54, leadEngine: false },
  depths: { ix: 'E7', completeness: 58, leadEngine: false },
  cats: { ix: 'E9', completeness: 60, leadEngine: false },
  clankers: { ix: 'E10', completeness: 50, leadEngine: false },
  scp: { ix: 'E11', completeness: 55, leadEngine: false },
};

export const LAB_ENGINES: LabEngineMeta[] = GAME_MODES.map((m) => ({
  ...m,
  ...META[m.id],
  ...DRAFT_GAMES[m.id].rack,
}));

export function getLabEngine(id: GameModeId | string): LabEngineMeta | undefined {
  return LAB_ENGINES.find((e) => e.id === (id as GameModeId));
}
