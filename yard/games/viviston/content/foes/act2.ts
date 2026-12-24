// The Cordon: the Poured, and the Hollow behind them. Who they are is in story/ships.ts.

import { type Act, type C, foe, type Hand, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { graze, GRAZES, pullsHard, row } from "./common.ts";

/** Can you be in two places? */
export const boom = foe({
  act: 2, hull: 40, pull: 12, wreck: 8, parts: CARRIES.boom, n: { hit: 4.5, bays: 3 },
  text: "Strikes {bays:word} bays side by side. Caught or not, it mends at once unless the other one is hurt in the same turn.",
  plan: (_f, _turn, roll, n) => row(roll, n.bays, n.hit),
  on: {
    after: (c, f) => {
      const other = c.s.foes.find((g) => g.kind === "boom" && g.id !== f.id);
      if (other && f.lost > 0 && other.lost === 0) c.mendFoe(f, f.lost);
    },
  },
});

/** Do you go for the one that isn't shooting? */
export const bosun = foe({
  act: 2, hull: 39, pull: 12, wreck: 7, parts: CARRIES.bosun, n: { times: 2 },
  text: "Unless it's caught, everybody else strikes {times:times}.",
  plan: (): readonly Act[] => [{ t: "none" }],
  on: {
    turn: (c, f, n) => {
      for (const g of c.s.foes) {
        const own = g.kind === "bosun" ? [] : g.acts.filter((a) => a.t === "shot" && a.if === undefined);
        const again = Array.from({ length: n.times - 1 }, () => own).flat();
        if (again.length > 0) c.setActs(g, [...g.acts, ...again.map((a) => ({ ...a, rib: c.roll(5), if: f.id }))]);
      }
    },
  },
});

/** Which hand can you spare? */
export const cutter = foe({
  act: 2, hull: 35, pull: 13, wreck: 6, parts: CARRIES.cutter, n: { turns: 1, hit: 11 },
  text: "Strikes, and cuts the strongest hand that's holding: it lets go, and is no use next turn.",
  plan: (_f, _turn, roll, n): readonly Act[] => [{ t: "snip" }, { t: "shot", rib: roll(5), n: n.hit }],
  does: { snip: { text: "Cuts the strongest hand that's holding.", run: (c, _f, n, act) => { const a = c.hand(act.id ?? null); if (a) { c.letGo(a); c.out(a, n.turns + 1); } } } },
  on: {
    look: (c, f) => {
      if (f.acts[0]?.t !== "snip") return;
      let best: Hand | undefined;
      for (const a of c.s.arms) if (a.on !== null && a.stuck === null && a.grip > (best?.grip ?? 0)) best = a;
      if (best?.id !== f.acts[0].id) c.setActs(f, [best ? { t: "snip", id: best.id } : { t: "snip" }, ...f.acts.slice(1)]);
    },
  },
});

/** What gets worse if you leave it? */
export const kettle = foe({
  act: 2, hull: 53, pull: 15, wreck: 8, parts: CARRIES.kettle, // By four: a Palm holds it for one turn, and what keeps a hand from tiring is what it asks for (asked for so, 2026-12-24).
  n: { first: 8.4, times: 2, tires: 4 },
  text: "After every turn that ends with no hand on it, its blow is {times:times} as large. Caught or not, hands on it tire by {tires} a turn.",
  plan: (f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: Number(f.memo["n"] ?? n.first) }, { t: "tires", n: n.tires, always: true }],
  does: { tires: { text: "Hands on it tire by {n} a turn.", run: () => {} } },
  on: {
    tire: pullsHard,
    night: (c, f, n) => { if (c.holders(f.id).length === 0) c.memo(f, "n", Number(f.memo["n"] ?? n.first) * n.times); } },
});

/** What gets worse if you hurry? */
export const loft = foe({
  act: 2, hull: 41, pull: 13, wreck: 8, parts: CARRIES.loft, n: { out: 1, most: 4, rest: 3 },
  text: "Lets out a Rook each turn, up to {most:word}, until it's caught. Broken, it lets out {rest:word} at once.",
  plan: (_f, _turn, _roll, n) => [{ t: "call", of: "pigeon", most: n.most }],
  on: {
    broke: (c, _f, n) => { for (let i = 0; i < n.rest; i++) c.enter("pigeon"); },
    owes: (_c, _f, n) => Array.from({ length: n.rest }, () => "pigeon"),
  },
});
export const pigeon = foe({
  act: 0, blunt: true, hull: 7, pull: 3, wreck: 3, parts: CARRIES.loft, n: { hit: 4.5 },
  // What it does, and nothing else: asked for so, 2026-12-23.
  text: "Strikes every turn.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});

/** What do you have that is large enough? Four hands that are a Palm each, or one that has grown (asked for so, 2026-12-24). */
export const bouncer = foe({
  act: 2, blunt: true, hull: 51, pull: 14, wreck: 9, parts: CARRIES.bouncer, n: { hit: 4.5, bays: 3, least: 12 },
  text: "Strikes {bays:word} bays side by side. Caught or not, a hurt of less than {least} does nothing to it. What our hands squeeze is one hurt.",
  plan: (_f, _turn, roll, n) => [...row(roll, n.bays, n.hit), { t: "thick", n: n.least, always: true }],
  does: { thick: { text: "A hurt of less than {n} does nothing to it.", run: () => {} } },
  on: { hurts: (_c, _f, n, x) => (x < n.least ? 0 : x) },
});

/** Will you spend hands on yourself to hurt it? One of the two that burn (common.ts): it drinks, that is all it does. */
export const tick = foe({
  act: 2, hull: 48, pull: 14, wreck: 8, parts: CARRIES.tick, n: { hit: 9.5, graze: 3 },
  text: "Caught or not, it burns us for {graze} a turn, and mends by as much as our open wounds bleed.",
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }, graze(n.graze)],
  does: GRAZES,
  on: { after: (c, f) => { let red = 0; for (const r of c.openWounds()) red += c.s.wounds[r]?.n ?? 0; if (red > 0) c.mendFoe(f, Math.min(red, f.max - f.hull)); } },
});

/** The hand it took works again, and is ours. */
function handBack(c: C, f: SeenFoe): void {
  const card = f.memo["card"];
  if (typeof card !== "string" || card === "") return;
  const way = f.memo["way"];
  c.memo(f, "card", "");
  c.born(card, { grip: Number(f.memo["grip"]), way: way === "own" || way === "metal" ? way : null });
}

/** What do you do about your own hand? */
export const pressBoat = foe({
  act: 2, blunt: true, hull: 46, pull: 12, wreck: 8, parts: CARRIES.pressBoat, n: { hit: 12 },
  text: "Takes our strongest hand and strikes with its grip as well. Caught, it gives it back.",
  plan: (f, _turn, roll, n) => {
    const has = typeof f.memo["card"] === "string" && f.memo["card"] !== "";
    return [{ t: "shot", rib: roll(5), n: n.hit + (has ? Number(f.memo["grip"]) : 0) }, has ? { t: "none" } : { t: "press" }];
  },
  does: {
    press: {
      text: "Takes our strongest hand.",
      run: (c, f, _n, act) => {
        const a = c.hand(act.id ?? null);
        if (!a) return;
        c.memo(f, "card", a.card);
        c.memo(f, "way", a.way ?? "");
        c.memo(f, "grip", a.grip);
        c.away(a, "out");
      },
    },
  },
  on: {
    look: (c, f) => {
      if (c.caught(f)) handBack(c, f);
      const i = f.acts.findIndex((a) => a.t === "press");
      if (i < 0) return;
      let best: Hand | undefined;
      for (const a of c.s.arms) if (a.stuck === null && a.grip > (best?.grip ?? 0)) best = a;
      if (best?.id !== f.acts[i]?.id) c.setActs(f, f.acts.map((a, j) => (j === i ? (best ? { t: "press", id: best.id } : { t: "press" }) : a)));
    },
    broke: (c, f) => handBack(c, f),
  },
});
