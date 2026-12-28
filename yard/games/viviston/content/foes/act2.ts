// The Cordon: the Melk in Bitaxi pay, and a few Bitaxi. Who they are is in story/ships.ts.

import { type Act, type C, foe, type Hand, type SeenFoe } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { AS_IT_COMES, asItComes, bays, goesOn, graze, GRAZES, IN_PIECES, row } from "./common.ts";

/** The other ones of a pair, there or still to come. */
const others = (c: C, f: SeenFoe): boolean => c.s.foes.some((g) => g.kind === f.kind && g.id !== f.id) || (c.s.comes ?? []).some((x) => x.kind === f.kind);
/** Can you be in two places? */
export const boom = foe({
  act: 2, hull: 53, pull: 15, wreck: 8, parts: CARRIES.boom, n: { hit: 4.5, bays: 3, back: 0 },
  text: "Strikes {bays:word} bays side by side. Caught or not, it mends at once unless the other one is hurt in the same turn.",
  // The first two sentences asked for so, 2026-12-25; the rest, 2026-12-24. One that is back whole comes again, and strikes as it comes.
  hard: {
    hull: 37, pull: 13, n: { bays: 3, back: 1 }, plan: (f, turn, roll, n) => asItComes(f, turn, roll, n),
    text: `${AS_IT_COMES} Caught or not, it mends at once unless another Sawline is hurt in the same turn. Broken, it's back whole next turn, unless another breaks in the same turn or it's the last.`,
  },
  plan: (_f, _turn, roll, n) => row(roll, n.bays, n.hit),
  on: {
    after: (c, f) => {
      const there = c.s.foes.filter((g) => g.kind === "boom" && g.id !== f.id), broke = (c.s.comes ?? []).some((x) => x.kind === "boom" && x.again !== undefined);
      if (f.lost > 0 && there.length > 0 && !broke && there.every((g) => g.lost === 0)) c.mendFoe(f, f.lost);
    },
    rises: (c, f, n) => {
      const broke = n.back > 0 ? (c.s.comes ?? []).find((x) => x.kind === "boom" && x.again !== undefined) : undefined;
      if (broke === undefined) return others(c, f) ? n.back : 0;
      c.staysBroken(broke.slot);
      return 0;
    },
  },
});

/** The shots of everybody else go off though their ship is caught, or do so no longer. */
function orders(c: C, on: boolean): void {
  for (const g of c.s.foes) {
    const acts = g.acts.map((a): Act => {
      if (on) return a.t === "shot" && a.always !== true ? { ...a, always: true, ordered: true } : a;
      if (a.ordered !== true) return a;
      const { always: _, ordered: __, ...own } = a;
      return own;
    });
    if (acts.some((a, i) => a !== g.acts[i])) c.setActs(g, acts);
  }
}
/** Do you go for the one that isn't shooting? */
export const bosun = foe({
  act: 2, hull: 53, pull: 15, wreck: 7, parts: CARRIES.bosun, n: { times: 2, goes: 0 },
  text: "Unless it's caught, everybody else strikes {times:times}.",
  hard: { hull: 47, pull: 13, n: { goes: 1 }, text: "Unless it's caught, everybody else strikes {times:times}, caught or not." },
  plan: (): readonly Act[] => [{ t: "none" }],
  on: {
    turn: (c, f, n) => {
      for (const g of c.s.foes) {
        const own = g.kind === "bosun" ? [] : g.acts.filter((a) => a.t === "shot" && a.if === undefined);
        const again = Array.from({ length: n.times - 1 }, () => own).flat();
        if (again.length > 0) c.setActs(g, [...g.acts, ...again.map((a) => ({ ...a, rib: c.roll(5), if: f.id }))]);
      }
    },
    look: (c, f, n) => { if (n.goes === 1) orders(c, !c.caught(f)); },
    broke: (c, _f, n) => { if (n.goes === 1) orders(c, false); },
  },
});

/** Which hand can you spare? */
export const cutter = foe({
  act: 2, hull: 47, pull: 16, wreck: 6, parts: CARRIES.cutter, n: { turns: 1, hit: 11, bays: 1, wide: 2, goes: 0 },
  // One blow of 20 on Regular where Hard has 7 (2026-12-28): it has the blow of Hard, on as many bays as it strikes there as it comes.
  text: "Strikes {wide:word} bays side by side, and cuts the strongest hand that's holding: it lets go, and is no use next turn.",
  hard: { even: 2.292,
    hull: 35, pull: 14, n: { hit: 4.8, bays: 2, goes: 1 },
    text: `${AS_IT_COMES} Caught or not, it cuts the strongest hand that's holding: it lets go, and is no use next turn.`,
    plan: (f, turn, roll, n) => [goesOn(n, { t: "snip" }), ...asItComes(f, turn, roll, n)],
  },
  plan: (_f, _turn, roll, n, c): readonly Act[] => [goesOn(n, { t: "snip" }), ...row(roll, bays(c, n), n.hit)],
  does: { snip: { text: "Cuts the strongest hand that's holding.", run: (c, _f, n, act) => { const a = c.hand(act.id ?? null); if (a) { c.letGo(a); c.out(a, n.turns + 1); } } } },
  on: {
    look: (c, f) => {
      if (f.acts[0]?.t !== "snip") return;
      const { id: had, ...snip } = f.acts[0];
      let best: Hand | undefined;
      for (const a of c.s.arms) if (a.on !== null && a.stuck === null && a.grip > (best?.grip ?? 0)) best = a;
      if (best?.id !== had) c.setActs(f, [best ? { ...snip, id: best.id } : snip, ...f.acts.slice(1)]);
    },
  },
});

/**
 * Can you catch what pulls harder than the hands you set out with? They reach 16 to 19 on one ship. A grip that grows, a hand that takes no place, a hook that no pull
 * shakes off: that is what it asks for (asked for so, 2026-12-24).
 */
export const kettle = foe({
  act: 2, hull: 72, pull: 25, wreck: 8, parts: CARRIES.kettle, n: { first: 10.5, times: 2 }, asks: { icon: "catch", n: 24 },
  // On Hard more stands beside it that can't be held (asked for so, 2026-12-24).
  hard: { even: 0.955, hull: 63, pull: 20, n: { first: 11 } },
  text: "Until it's caught, its blow is {times:times} as large every turn.",
  plan: (f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: Number(f.memo["n"] ?? n.first) }, { t: "swells", n: n.times }],
  does: { swells: { text: "Unless it's caught, its next blow is {n:times} as large.", run: (c, f, n) => c.memo(f, "n", Number(f.memo["n"] ?? n.first) * n.times) } },
});

/** What gets worse if you hurry? */
export const loft = foe({
  act: 2, hull: 58, pull: 16, wreck: 8, parts: CARRIES.loft, n: { out: 1, most: 4, rest: 3, goes: 0 },
  text: "Lets out a Hound each turn, up to {most:word}, until it's caught. Broken, it lets out {rest:word} at once.",
  hard: { pieces: 2, hull: 51, pull: 14, n: { goes: 1, most: 5, rest: 4 }, text: `Caught or not, it lets out a Hound each turn, up to {most:word}. Broken, it lets out {rest:word} at once. ${IN_PIECES}` },
  plan: (_f, _turn, _roll, n) => [goesOn(n, { t: "call", of: "pigeon", most: n.most })],
  on: {
    broke: (c, _f, n) => { for (let i = 0; i < n.rest; i++) c.enter("pigeon"); },
    owes: (_c, _f, n) => Array.from({ length: n.rest }, () => "pigeon"),
  },
});
export const pigeon = foe({
  act: 0, blunt: true, hull: 7, pull: 3, wreck: 3, parts: CARRIES.loft, n: { hit: 6 },
  // What it does, and nothing else: asked for so, 2026-12-23.
  text: "Strikes every turn.",
  hard: { even: 0.968, hull: 7, pull: 4, n: { hit: 6.2 } },
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }],
});

/**
 * What do you have that is large enough? A plain hand is 3, a container and the strongest of the first hands are 7: what has grown a little, or strikes harder than it holds, is what it asks for.
 * With 7 it asked for nothing, however much hull it had, for every container is that large; with 12 few parts reached it in one blow. Its first turn only shows the plate:
 * whoever has the answer is through in three or four, and pays for it two or three times (asked for so, 2026-12-24).
 */
export const bouncer = foe({
  act: 2, blunt: true, hull: 53, pull: 18, wreck: 9, parts: CARRIES.bouncer, n: { hit: 5, bays: 3, least: 9, scratch: 1 }, asks: { icon: "thick", n: 9 },
  text: "Caught or not, it strikes {bays:word} bays side by side from the second turn on, and what hurts it for less than {least} takes only {scratch} off its hull. Each hand by itself.",
  hard: { even: 0.943, pieces: 2, hull: 47, pull: 15, n: { hit: 5.3, least: 11 }, text: `Caught or not, it strikes {bays:word} bays side by side from the second turn on, and what hurts it for less than {least} takes only {scratch} off its hull. Each hand by itself. ${IN_PIECES}` },
  plan: (_f, turn, roll, n) => [...(turn === 1 ? [] : row(roll, n.bays, n.hit).map((a) => ({ ...a, always: true }))), { t: "thick", n: n.least, always: true }],
  does: { thick: { text: "What hurts it for less than {n} takes only 1 off its hull. Each hand by itself.", run: () => {} } },
  on: {
    squeezed: (_c, _f, n, x) => (x < n.least ? Math.min(n.scratch, x) : x),
    hurts: (_c, _f, n, x, by, whole) => (by !== "hands" && whole < n.least ? Math.min(n.scratch, x) : x),
  },
});

/** Will you spend hands on yourself to hurt it? One of the two that burn (common.ts): it drinks, that is all it does. */
export const tick = foe({
  act: 2, hull: 66, pull: 17, wreck: 8, parts: CARRIES.tick, n: { hit: 11, graze: 3 },
  text: "Caught or not, it burns you for {graze} a turn, and mends by as much as your open wounds bleed.",
  hard: { even: 1.038, hull: 58, pull: 15, n: { hit: 10.6, graze: 4 } },
  plan: (_f, _turn, roll, n) => [{ t: "shot", rib: roll(5), n: n.hit }, graze(n.graze)],
  does: GRAZES,
  on: { after: (c, f) => { let red = 0; for (const r of c.openWounds()) red += c.s.wounds[r]?.n ?? 0; if (red > 0) c.mendFoe(f, Math.min(red, f.max - f.hull)); } },
});

/** What can't be held? */
export const greaser = foe({
  act: 2, hull: 34, pull: 99, wreck: 5, parts: CARRIES.greaser, n: { first: 5, hit: 7, bays: 2, share: 2 },
  text: "Strikes {bays:word} bays side by side. Slides out of your hands. Squeezing does half, a throw or a hit does all.",
  hard: { even: 0.934, hull: 30, n: { first: 5.3, hit: 7.5 } },
  plan: (_f, turn, roll, n) => row(roll, n.bays, turn === 1 ? n.first : n.hit),
  on: {
    caught: () => false,
    squeezed: (_c, _f, n, x) => Math.ceil(x / n.share),
    after: (c, f) => c.loose(f),
  },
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
  act: 2, blunt: true, hull: 61, pull: 15, wreck: 8, parts: CARRIES.pressBoat, n: { hit: 12 },
  // On Hard there are two in a row, and each is caught by no hand alone (asked for so, 2026-12-24) and broken in two turns (asked for so, 2026-12-25).
  hard: { even: 0.98, hull: 44, pull: 18, n: { hit: 12.3 }, pieces: 2, text: `Takes your strongest hand and strikes with its grip as well. Caught, it gives it back. ${IN_PIECES}` },
  text: "Takes your strongest hand and strikes with its grip as well. Caught, it gives it back.",
  plan: (f, _turn, roll, n) => {
    const has = typeof f.memo["card"] === "string" && f.memo["card"] !== "";
    return [{ t: "shot", rib: roll(5), n: n.hit + (has ? Number(f.memo["grip"]) : 0) }, has ? { t: "none" } : { t: "press" }];
  },
  does: {
    press: {
      text: "Takes your strongest hand.",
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
