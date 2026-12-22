// A fight's opening state, and what stands with her as it opens.
//
// `initFall` runs before her first turn, when the hunt has not shown itself: it makes the state and nothing happens in it.
// What happens as a fight opens (the kit joins, a keepsake's `fight:` lines) happens as her first turn starts (`opens`,
// called by the queue), so that what it does to the hunt lands on a hunt that is there.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { fallRunOf } from "../state.ts";
import type { FallRun, FallState } from "../types.ts";
import { caseOf, idOf, keepsakeWords, wordsOf } from "./data.ts";
import { allMine } from "./floor.ts";
import { newLedger } from "./ledger.ts";
import { Ctx } from "./lines.ts";
import { oneThing } from "./queue.ts";
import { fallTuning } from "./tuning.ts";
import { join } from "./verbs/join.ts";

export function initFall(es: EncSim, _run: FallRun | null): FallState {
  const stones = fallTuning(es.game).stones[Math.min(3, Math.max(1, es.run.act)) - 1] ?? 0;
  return {
    fall: caseOf(es.game, es.enc.caseId).fall ?? 0,
    followers: [],
    nextId: 1,
    joins: 0,
    foes: {},
    sources: [],
    stones: { n: stones, colours: stones === 0 ? [] : null },
    lays: 0,
    mana: { glow: 0, drift: 0, heat: 0, any: 0 },
    kept: [],
    aside: [],
    memo: {},
    looks: [],
    playing: null,
    ledger: newLedger(),
    floorPump: { power: 0, toughness: 0 },
    flags: {},
    kitWaiting: [],
    orders: [],
    touched: false,
    hpAtHit: es.run.hp,
    risen: false,
  };
}

/** How many bodies a piece of the kit stands as, where it is more than one. */
const BODIES: Readonly<Record<string, number>> = { kit_first: 3, kit_pigs: 2 };

/** The fight opens: the kit joins as far as there is room, and the keepsakes do what they do as a fight starts. None of it is new, or counts as this turn's. */
export function opens(es: EncSim, s: FallState): void {
  if (caseOf(es.game, es.enc.caseId).kit === true) for (const piece of fallRunOf(es.run).kit) for (let i = 0; i < (BODIES[idOf(piece)] ?? 1); i++) s.kitWaiting.push(idOf(piece));
  oneThing(es, s, () => {
    while (comeIn(es, s));
    for (const w of keepsakeWords(es.game, es.run)) for (const line of w.on.fight ?? []) line.run!(new Ctx(es, s, { by: "keepsake", key: w.key }));
  });
  for (const f of allMine(s)) f.isNew = false;
  s.ledger.turn.joined = 0;
}

/** The next piece of the kit that waits for a place joins, if there is one. */
export function comeIn(es: EncSim, s: FallState): boolean {
  if (s.kitWaiting.length === 0 || s.followers.length >= fallTuning(es.game).floor) return false;
  const key = s.kitWaiting.shift()!;
  const body = wordsOf(es.game, key, 0).face?.body;
  if (body !== undefined) join(es, s, { key, power: body.power, toughness: body.toughness }, { cause: { by: "rule", key: "kit" } });
  return true;
}
