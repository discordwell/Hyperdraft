// Rooms with the people who stood in them before numbers of the wiki took their places (2026-12-24). For a test of the cage's
// plain numbers and for the proofs of the wiki's answers, which count on things that ask little of their own; no run is dealt them.

import type { CaseDef, EnemySlot, Game, Json } from "../../../../packages/core/src/index.ts";
import type { Foe } from "../../content/act1/index.ts";
import { foeId } from "../../content/act1/index.ts";
import { actTwoThingId } from "../../content/act2/things.ts";
import { foeId as actThreeId } from "../../content/act3/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { hardWaveOf } from "../../content/hard.ts";
import { game as pack } from "../../content/index.ts";
import { waitIds, windUpIds } from "../../content/things.ts";
import { CAGE } from "../../mechanics/types.ts";

type Slots = readonly [EnemySlot, ...EnemySlot[]];
const slot = (k: Foe): EnemySlot => ({ enemy: foeId(k), cast: null, ownStep: null });
const two = (k: "clerk" | "typewriter"): EnemySlot => ({ enemy: actTwoThingId(k), cast: null, ownStep: null });
const walker: EnemySlot = { enemy: actThreeId("fence_walker"), cast: null, ownStep: null };
/** One that winds up on turn one, `long` for two turns. */
const winds = (k: Foe, long = false): EnemySlot => ({ ...slot(k), opensWith: windUpIds(k, long) });

/** Who stood there, who came after them, who of them hid, and whether a Red Right Hand came to its door on Hard. */
type Old = { readonly first: Slots; readonly then?: Slots; readonly hides?: readonly string[]; readonly door?: true };

const ROOMS = {
  catcher: { first: [slot("moth")], then: [slot("guard")] },
  wheels: { first: [slot("chair"), winds("chair")] },
  moths: { first: [slot("moth"), winds("moth"), winds("moth")] },
  guards: { first: [winds("guard"), winds("guard", true)] },
  tenant: { first: [slot("moth")] },
  laundry: { first: [slot("moth"), winds("moth")], then: [slot("moth")] },
  chairs: { first: [slot("chair"), winds("chair"), winds("guard", true)] },
  lockers: { first: [slot("chair"), winds("hands"), winds("moth")] },
  cell_nine: { first: [winds("hands"), winds("hands", true)], then: [slot("rats")] },
  // One that hides waits a turn, its own order after it.
  coat_rack: { first: [slot("moth"), winds("moth"), { ...slot("chair"), opensWith: waitIds("chair") }], hides: [foeId("chair")] },
  showers: { first: [slot("moth"), winds("captain")], then: [slot("moth")] },
  third_chair: { first: [winds("hands"), winds("third_chair", true), slot("captain")], then: [slot("guard")] },
  // Two of it, until a run was to meet it once (2026-12-25).
  pair: { first: [slot("twin"), winds("twin")] },
  // The rooms two test players had others put into (2026-12-25).
  gym: { first: [slot("guard"), winds("shoes"), winds("shoes")] },
  room_096: { first: [{ ...slot("scp_096"), opensWith: waitIds("scp_096") }, slot("guard"), winds("guard")] },
  // Two with nerve enough for anything, that ask nothing of a card.
  a3_fence: { first: [walker, walker] },
  a2_filing: { first: [two("clerk"), two("clerk")], hides: [actTwoThingId("clerk")], door: true },
  a2_typing: { first: [two("typewriter"), two("typewriter"), two("typewriter")] },
} as const satisfies Readonly<Record<string, Old>>;
export type OldRoom = keyof typeof ROOMS;

/** The game with these rooms as they were: all of them, unless some are named. */
export function asItWas(game: Game, rooms: readonly OldRoom[] = Object.keys(ROOMS) as OldRoom[]): Game {
  const cases = { ...game.content.cases };
  for (const key of rooms) {
    const id = pieceCaseId({ key }), c = cases[id]!, { first, then, hides, door }: Old = ROOMS[key];
    const wave: CaseDef["waves"] = then === undefined ? [] : [{ enemies: then, turn: null, ...(c.waves[0]?.via === undefined ? {} : { via: c.waves[0].via }) }];
    const hard = hardWaveOf(door === true ? [actTwoThingId("security")] : []);
    const data = hides === undefined ? {} : { mech: { ...c.mech, [CAGE]: { ...(c.mech?.[CAGE] as object | undefined), hides } as unknown as Json } };
    cases[id] = { ...c, enemies: first, waves: wave, ...data, ...hard.waves, place: { ...c.place, ways: [...c.place.ways, ...hard.ways] } };
  }
  return { ...game, content: { ...game.content, cases } };
}

/** The pack so, for the proofs of the wiki's answers (test/questions). */
export const game: Game = asItWas(pack);
