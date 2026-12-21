// A fight's opening state (T4 unit fall-play; the architect's header, 2026-12-19): the fall at 0 or the case's (the
// whale: 20, 6.1 `init`); no followers, or the kit up to the floor in the run's order and the rest waiting (promise 30);
// no sources; Combs of Light's food; the hunter's health as the turn starts; the foes standing in `known`. The opening
// six and their one free redeal (promise 19) are the hand's (`dealAgain` in hand.ts), called from here.
//
// The kit stands on her side as the fight opens, before the first turn: it is not new on turn one (as the joined
// simulation played Carmine's crowd; LN2071 names the crowd joining new as T5's to read). A piece stands as its
// `KIT_BODIES` (content/kit.ts), and each body's `joins` triggers fire as it joins (the integrator, T4 round 1).

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { FallRun, FallState } from "../types.ts";
import { COLOURS } from "../types.ts";
import { caseOf, cardOf, fallKeepsakes } from "./data.ts";
import { KIT_BODIES, type KitPiece } from "../../content/kit.ts";
import { joinKit } from "./cardop.ts";
import { theHunter } from "./floor.ts";
import { dealOpening } from "./hand.ts";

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
    floorPump: { power: 0, toughness: 0 },
    inkLine: 0,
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
    spreadAt: -1,
    kitWaiting: [],
    orders: [],
    struckThisTurn: false,
    struckThisFight: false,
    touched: false,
    hpAtHit: 0,
  };
  // Comb of Light: a fight starts with n in the fall for each colour among her sources (the deck's).
  const comb = keepsakes.reduce((n, k) => n + (k.k === "combOfLight" ? k.n : 0), 0);
  if (comb > 0) {
    const colours = new Set(Object.values(es.run.deck).flatMap((inst) => cardOf(es.game, inst.card)?.source?.colours ?? []));
    s.fall += comb * COLOURS.filter((col) => colours.has(col)).length;
  }
  // Each piece stands as its bodies (the first ones there three, the sea pigs two: a full kit is nine), and a body
  // that joins fires its `joins` triggers; the bodies past the floor's six wait (promise 30).
  if (c.kit === true) {
    for (const piece of run?.kit ?? []) {
      for (let i = 0; i < (KIT_BODIES[piece as KitPiece] ?? 1); i++) {
        const f = joinKit(es, s, piece);
        if (f !== null) f.isNew = false;
      }
    }
  }
  dealOpening(es, s);
  return s;
}
