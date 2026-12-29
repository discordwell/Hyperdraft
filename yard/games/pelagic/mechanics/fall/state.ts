// A fight's opening state, and what stands with her as it opens.
//
// `initFall` runs before her first turn, when the hunt has not shown itself: it makes the state and nothing happens in it.
// What happens as a fight opens (the kit joins, a keepsake's `fight:` lines) happens as her first turn starts (`opens`,
// called by the queue), so that what it does to the hunt lands on a hunt that is there.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { KitPiece } from "../../content/keys.ts";
import { KIT_BODIES } from "../../content/keys.ts";
import { fallRunOf } from "../state.ts";
import type { FallRun, FallState } from "../types.ts";
import { caseOf, idOf, keepsakeWords, wordsOf } from "./data.ts";
import { allMine, wordsNow } from "./floor.ts";
import { harderFrom } from "./foes.ts";
import { newLedger } from "./ledger.ts";
import { Ctx } from "./lines.ts";
import { floorNow, ownHears } from "./own.ts";
import { oneThing } from "./queue.ts";
import { stonesIn } from "./run.ts";
import { fallTuning } from "./tuning.ts";
import { SHUT } from "./verbs/ground.ts";
import { homeOf } from "./verbs/card.ts";
import { RUN_GROW } from "./verbs/index.ts";
import { join } from "./verbs/join.ts";

export function initFall(es: EncSim, run: FallRun | null): FallState {
  const stones = stonesIn(es.game, es.run.act);
  const shut = run?.shut ?? [];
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
    flags: { [SHUT]: 1, ...harderFrom(es) },
    kitWaiting: [],
    orders: [],
    touched: false,
    hpAtHit: es.run.hp,
    risen: false,
    ...(shut.length === 0 ? {} : { signs: { at: shut, old: shut.length, left: fallTuning(es.game).floor - shut.length } }),
  };
}

/** The fight opens: the kit joins as far as there is room, and the keepsakes do what they do as a fight starts. None of it is new, or counts as this turn's. */
export function opens(es: EncSim, s: FallState): void {
  if (caseOf(es.game, es.enc.caseId).kit === true) for (const piece of fallRunOf(es.run).kit) for (let i = 0; i < (KIT_BODIES[piece as KitPiece] ?? 1); i++) s.kitWaiting.push(idOf(piece));
  oneThing(es, s, () => {
    while (comeIn(es, s));
    ownHears(es, s, "opens");
    for (const w of keepsakeWords(es.game, es.run)) for (const line of w.on.fight ?? []) line.run!(new Ctx(es, s, { by: "keepsake", key: w.key }));
  });
  for (const f of allMine(s)) f.isNew = false;
  s.ledger.turn.joined = 0;
}

/** The next piece of the kit that waits for a place joins, if there is one. */
export function comeIn(es: EncSim, s: FallState): boolean {
  if (s.kitWaiting.length === 0 || s.followers.length >= floorNow(es, s)) return false;
  const key = s.kitWaiting.shift()!;
  const body = wordsOf(es.game, key, 0).face?.body;
  if (body !== undefined) join(es, s, { key, power: body.power, toughness: body.toughness }, { cause: { by: "rule", key: "kit" } });
  return true;
}

/** A fight is won: what those on her floor, her cards wherever they lie and her keepsakes do then. Gives what her cards have grown, as the run keeps it. */
export function wonGrowth(es: EncSim, s: FallState, before: FallRun["grown"]): FallRun["grown"] {
  const there = allMine(s);
  for (const f of there) for (const line of wordsNow(es, f).on.won ?? []) {
    const c = new Ctx(es, s, { by: "follower", key: f.key, id: f.id });
    c.me = f;
    line.run!(c);
  }
  // Nobody stays in a won fight to find the card that grows as it is won (the owner, 2026-12-24): it does so in her hand and her deck too.
  const home = homeOf(es, s);
  for (const { uid, card, tier } of Object.values(es.run.deck)) {
    if (there.some((f) => f.card === uid) || home.includes(uid)) continue;
    for (const line of wordsOf(es.game, card, tier).on.won ?? []) if (line.where === "anywhere") {
      const c = new Ctx(es, s, { by: "card", key: card, id: uid });
      c.me = { uid };
      line.run!(c);
    }
  }
  for (const w of keepsakeWords(es.game, es.run)) for (const line of w.on.won ?? []) line.run!(new Ctx(es, s, { by: "keepsake", key: w.key }));
  const grown = { ...before };
  for (const [flag, n] of Object.entries(s.flags)) if (n > 0 && flag.startsWith(RUN_GROW)) grown[flag.slice(RUN_GROW.length)] = (grown[flag.slice(RUN_GROW.length)] ?? 0) + n;
  return Object.keys(grown).length === 0 ? undefined : grown;
}
