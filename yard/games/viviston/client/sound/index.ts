import type { AudioBed } from "../../../../packages/shell/src/game.ts";
import * as B from "./beds.ts";
import { RATE } from "./band.ts";
const bed = (seconds: number, play: (ctx: BaseAudioContext, grown: number) => void, grown = 0): AudioBed => ({ seconds, tail: B.TAIL, rate: RATE, draw: (ctx) => play(ctx, grown) });
export const SAID = {};
export const SOUND = { beds: { title: bed(B.TITLE, B.title), "chart.1": bed(B.LANES, B.lanes), "chart.2": bed(B.RING, B.theRing, 0.4), "chart.3": bed(B.ROADS, B.roads, 0.75), "fight.1": bed(B.FIGHT1, B.fight1, 0.1), "fight.2": bed(B.FIGHT2, B.fight2, 0.45), "fight.3": bed(B.FIGHT3, B.fight3, 0.8) } as Record<string, AudioBed> , mix: { busPeak: { effects: -6, ui: -12 }, momentaryUnderPeak: 9, crossfadeMs: 2000 } };
