/** The games as the builders' pages list them (the rules sheet, the rules comparison): the brand registry and a number. */

import { GAME_MODES, type GameModeId, type GameModeMeta } from '../brand/modes';

export interface LabEngineMeta extends GameModeMeta {
  ix: string;
}

export const LAB_ENGINES: LabEngineMeta[] = GAME_MODES.map((m, i) => ({ ...m, ix: `E${i + 1}` }));

export function getLabEngine(id: GameModeId | string): LabEngineMeta | undefined {
  return LAB_ENGINES.find((e) => e.id === (id as GameModeId));
}
