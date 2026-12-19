// A fight's opening state (T4 unit fall-play; the architect's header, 2026-12-19): the fall at 0 or the case's (the
// whale: 20, 6.1 `init`); no followers, or the kit up to the floor in the run's order and the rest waiting (promise 30);
// no sources; Combs of Light's food; the hunter's health as the turn starts; the foes standing in `known`. The opening
// six and their one free redeal (promise 19) are the hand's (`dealAgain` in hand.ts), called from here.
//
// The kit stands on her side as the fight opens, before the first turn: it is not new on turn one (as the joined
// simulation played Carmine's crowd; LN2071 names the crowd joining new as T5's to read).

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { FallRun, FallState } from "../types.ts";
import { COLOURS } from "../types.ts";
import { caseOf, cardOf, fallKeepsakes } from "./data.ts";
import { join, theHunter } from "./floor.ts";
import { dealAgain } from "./hand.ts";

export function initFall(es: EncSim, run: FallRun | null): FallState {
  const c = caseOf(es.game, es.enc.caseId);
  const keepsakes = fallKeepsakes(es.game, es.run);
  const hunter = theHunter(es);
  const s: FallState = {
    fall: c.fall ?? 0,
    followers: [],
    nextId: 1,
    joins: 0,
    sources: [],
    laid: false,
    mana: { glow: 0, drift: 0, heat: 0, any: 0 },
    putDown: 0,
    bold: 0,
    boldSum: 0,
    grown: {},
    bites: 0,
    glowing: keepsakes.some((k) => k.k === "alwaysGlow"),
    glowNext: false,
    away: false,
    awayDraws: 0,
    looks: 0,
    hunterAtStart: es.enc.enemies.find((e) => e.uid === hunter)?.hp ?? 0,
    known: es.enc.enemies.map((e) => e.uid as number),
    deaths: 0,
    dealtAgain: false,
    kitWaiting: [],
    orders: [],
    struckThisTurn: false,
    struckThisFight: false,
  };
  // Comb of Light: a fight starts with n in the fall for each colour among her sources (the deck's).
  const comb = keepsakes.reduce((n, k) => n + (k.k === "combOfLight" ? k.n : 0), 0);
  if (comb > 0) {
    const colours = new Set(Object.values(es.run.deck).flatMap((inst) => cardOf(es.game, inst.card)?.source?.colours ?? []));
    s.fall += comb * COLOURS.filter((col) => colours.has(col)).length;
  }
  if (c.kit === true) {
    for (const piece of run?.kit ?? []) {
      const f = join(es, s, piece, null, 0);
      if (f !== null) f.isNew = false;
    }
  }
  dealAgain(es, s);
  return s;
}
