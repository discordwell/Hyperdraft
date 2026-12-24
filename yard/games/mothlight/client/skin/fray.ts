// The blows under way: which cue began each, whom it strikes next and how far along it is. It reads the shell's beats and
// draws strikes.ts's looks; a beat says when a number shows, and that is when the blow lands.

import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import type { Blow } from "./blows.ts";
import { REACHES_MS, blowOf, foeBlow } from "./blows.ts";
import { HORIZON } from "./night.ts";
import type { Pen } from "./pen.ts";
import { tint } from "./pen.ts";
import { HEAVY, holdOf } from "./heft.ts";
import { say, struckOf } from "./light.ts";
import { TORN_MS } from "./quake.ts";
import type { Own } from "./rares.ts";
import { OWNS } from "./rares.ts";
import { ENTRANCE_MS, entranceOf } from "./entrances.ts";
import { COMES, fromTheSea } from "./rise.ts";
import type { Spot, Spots, Weather } from "./show.ts";
import { SKIN } from "./silk.ts";
import type { Cut, Gift, Look } from "./strikes.ts";
import { GIFT_MS, burst, C, clamp, crest, fade, fallen, foeLooks, gather, gifts, guarded, over, rise, scatter, shine, nailedOn, ripple, rnd, smoke, soft, splash, splintered, strikeOf, sweeps, wardOf } from "./strikes.ts";

/** The hero's id on the stage. */
const HERO = "hero";

type Act = {
  readonly who: FigureId;
  readonly look: Look;
  readonly blow: Pick<Blow, "power" | "marks" | "plan">;
  readonly at: readonly FigureId[];
  /** Each of its blows falls on all of them at once. */
  readonly row?: boolean;
  readonly act: number;
  left: number;
  k: number;
  last: FigureId | null;
  /** What it does for Pip is drawn already, so the Block it raises adds nothing of its own. */
  readonly gave: boolean;
};
type Live = { readonly t0: number; readonly t1: number; readonly who: FigureId; readonly to: FigureId; readonly last: FigureId | null; readonly blow: Act["blow"]; readonly k: number; readonly amount: number; readonly act: number; /** It lands on the silk before Pip, which holds it. */ readonly silk: boolean; readonly draw: (c: Cut, ms: number) => void };

const NONE: Act["blow"] = { power: 0.4, marks: new Set(), plan: "glow" };
const IDLE: Act = { who: HERO, look: fallen, blow: NONE, at: [], act: 1, left: 0, k: 0, last: null, gave: false };
const LAND_MS = 520;
/** With motion off a blow is one still mark, shown at this many ms into it and for this long. */
const STILL = { at: 70, ms: 240 } as const;

/** The water closes over a foe. */
const closes: Gift = (c, ms) => {
  if (ms > 120) splash(c, c.to.x, ms - 120, 0.75 * c.to.size, C.moon);
  if (ms > 200) ripple(c, c.to.x, ms - 200, 1);
};
/** A foe goes down into the sea: what light it had leaves it, upward. */
const gone: Gift = (c, ms) => {
  const p = ms / 900, { x, size } = c.to, y = c.spots.ground;
  closes(c, ms);
  scatter(c, "star", [x, y + 0.35 * size], ms, { n: 26, far: size * 0.6, size: 0.14, tint: C.foam, up: 2.4, fall: -0.7, life: 1000 });
  c.pen.put("dot", x, y, size * (1.2 + p), size * 0.34, 0, C.moon, 0.5 * fade(p), 1);
  shine(c, [x, y + 0.3], 2, 0.9 * fade(p), C.moon);
};
/** The lamps the Harbour Master took go up out of the water, one after another, and burn over the quay again. */
const LAMPS = 8, LAMPS_MS = 6000;
const givenBack: Gift = (c, ms) => {
  closes(c, ms);
  const { ground, half } = c.spots, left = 1 - clamp((ms - LAMPS_MS + 500) / 500);
  for (let i = 0; i < LAMPS; i++) {
    const t = ms - 240 - i * 110;
    if (t < 0) continue;
    const side = i % 2 === 0 ? 1 : -1, n = i >> 1, u = soft(t / 1300), home: readonly [number, number] = [side * half * (0.2 + 0.205 * n), 0.62 + 0.05 * Math.sin(i * 2.4)];
    const [x, y] = over([c.to.x + side * (0.3 + 0.24 * n) * c.to.size * 0.5, ground - 0.1], home, u, 0.55), s = 1.25 - 0.5 * u;
    const burns = left * Math.min(1, t / 160) * (0.9 + 0.1 * Math.sin(ms / 140 + i * 2.1)), z = u < 1 ? 2.4 : -1.6;
    c.pen.put("dot", x, y, 1.15 * s, 1.15 * s, 0, C.warm, 0.5 * burns, 1, 0, z);
    c.pen.put("orb", x, y, 0.3 * s, 0.34 * s, 0, C.gold, burns, 1, 0, z);
    // Its road on the water under the quay.
    if (u > 0.8) c.pen.put("dot", x, HORIZON - 0.42, 0.13, 0.62, 0, C.warm, 0.5 * burns * (u - 0.8) * 5, 1, 0, -1.6);
  }
};
/** Grey Whiskers' fog goes off over the water both ways, thinner and thinner, and the harbour lies clear. */
const LIFTS_MS = 3600, FOG = [tint("#7fa6c4"), tint("#557a99")] as const;
const lifts: Gift = (c, ms) => {
  gone(c, ms);
  const { ground, half } = c.spots, size = c.to.size;
  for (let i = 0; i < 18; i++) {
    const p = clamp((ms - 60 - 30 * i) / (LIFTS_MS - 900 + 700 * rnd(i, 1))), side = i % 2 ? 1 : -1;
    if (p <= 0 || p >= 1) continue;
    const x = c.to.x + side * (size * 0.55 * rnd(i, 2) + half * (0.35 + 0.75 * rnd(i, 3)) * (1 - (1 - p) ** 1.8)), y = ground + size * (0.08 + 0.42 * rnd(i, 4)) * (1 - 0.55 * p);
    smoke(c, x, y, size * (0.42 + 0.3 * rnd(i, 5)) * (1 + 1.3 * p), 0.6 * (1 - p) ** 1.3 * Math.min(1, p * 9), i, FOG[i % 3 ? 0 : 1]);
  }
};
/** The lamp the Whale swallowed: it burns on in the dark, and as the mouth opens it goes home, up to the tower it was taken from. */
const LAMP_MS = 2300;
const homeward: Gift = (c, ms) => {
  const from: readonly [number, number] = [c.to.x - 0.5 * c.to.size, c.to.y + 0.1 * c.to.size], u = soft((ms - 980) / 1000), [x, y] = over(from, c.spots.beacon, u, 0.7), s = 1.5 - 1.1 * u, burns = Math.min(1, ms / 240) * (1 - clamp((ms - LAMP_MS + 320) / 320)) * (0.9 + 0.1 * Math.sin(ms / 60));
  for (let i = 1; i < 12 && u > 0 && u < 1; i++) { const [tx, ty] = over(from, c.spots.beacon, Math.max(0, u - 0.03 * i), 0.7); c.pen.put("dot", tx, ty, 0.5 * (1 - i / 12), 0.5 * (1 - i / 12), 0, C.warm, 0.5 * burns * (1 - i / 12), 1, 0, 2.2); }
  c.pen.put("dot", x, y, 1.7 * s, 1.7 * s, 0, C.warm, 0.55 * burns, 1, 0, 2.3);
  c.pen.put("star", x, y, 1.2 * s, 0.8 * s, 0, C.gold, 0.9 * burns, 1, 0, 2.4);
  c.pen.put("orb", x, y, 0.36 * s, 0.4 * s, 0, C.gold, burns, 1, 0, 2.4);
  shine(c, [x, y], 2.4 * s, 0.9 * burns, C.warm);
};
/** Where a blow leaves the ones who are too wide for it to come from their middle, in heights of theirs from there: a mouth, a lamp. */
const FROM: Readonly<Record<string, readonly [x: number, y: number]>> = { "enemy/moth_3_whale": [-0.86, 0.12], "enemy/moth_3_heart": [-0.42, 0.06], "enemy/moth_2_gull": [-0.32, 0.28], "enemy/moth_2_candle": [-0.3, 0.14], "enemy/moth_3_fallen": [-0.42, 0.02] };
/** `n` cards go down a throat, from the water at Pip's feet. */
const swallowed = (n: number): Gift => (c, ms) => {
  for (let i = 0; i < Math.min(8, n); i++) {
    const u = clamp((ms - 110 * i) / 560), [x, y] = c.from, a: readonly [number, number] = [c.pip.x + 0.2 - 0.34 * i, c.spots.ground - 0.35], b: readonly [number, number] = [x, y];
    if (u <= 0 || u >= 1) continue;
    const v = u ** 1.9, [px, py] = over(a, b, v, 0.75 + 0.12 * i), s = 1 - 0.5 * v, turn = v * 5 + i;
    c.pen.put("pane", px, py, 0.4 * s * (0.35 + 0.65 * Math.abs(Math.cos(v * 6 + i))), 0.56 * s, turn * 0.3, C.gold, Math.min(1, u * 6), 0.4, 0, 2.5);
    c.pen.put("dot", px, py, 0.9 * s, 0.9 * s, 0, C.warm, 0.4 * Math.min(1, u * 6), 1, 0, 2.4);
    if (u > 0.05) for (let k = 0; k < 4; k++) { const [tx, ty] = over(a, b, Math.max(0, v - 0.05 * (k + 1)), 0.75 + 0.12 * i); c.pen.put("star", tx, ty, 0.13, 0.13, k, C.gold, 0.7 * (1 - k / 4), 1, 0, 2.4); }
  }
};
/** The Great Candle's last smoke goes up from the wick, long and straight, and leans off as it thins. */
const SMOKES_MS = 2600, THREAD = tint("#8e93b8");
const smokes: Gift = (c, ms) => {
  closes(c, ms);
  const { x, size } = c.to, y = c.spots.ground + 0.2 * size, u = clamp(ms / 900), thin = clamp((ms - 700) / (SMOKES_MS - 700)), high = 1.5 * size * soft(u) + 0.5 * thin;
  for (const side of [-1, 1]) c.pen.band(Array.from({ length: 22 }, (_, i) => { const q = i / 21; return [x + side * 0.05 * q + (0.05 + 0.32 * q * q) * Math.sin(q * 6 + side - ms / 320) * (0.4 + thin) + 0.5 * q * q * thin, y + high * Math.max(0.35 * thin, q)] as const; }), (q) => (0.03 + 0.13 * q) * (1 + 1.6 * thin), THREAD, (q) => 0.7 * (1 - thin) * Math.min(1, q * 9) * (1 - 0.75 * q), "smoke", 0, 2.6);
  scatter(c, "ember", [x, y], ms, { n: 16, far: 0.5 * size, size: 0.06, tint: C.ember, up: 1.2, fall: 0.3, life: 900 });
  shine(c, [x, y], 1.6, 0.7 * fade(ms / 700), C.ember);
};
/** The ones who leave more behind them than their own light, and for how long it is seen. */
const LEFT: Readonly<Record<string, readonly [Gift, number]>> = { "enemy/moth_1_master": [givenBack, LAMPS_MS], "enemy/moth_1_catfish": [lifts, LIFTS_MS], "enemy/moth_3_heart": [homeward, LAMP_MS], "enemy/moth_2_candle": [smokes, SMOKES_MS] };
/** The one whose Block is planks. */
const PLANKED = "enemy/moth_1_wright";
const arrive: Gift = (c, ms) => splash(c, c.to.x, ms, 0.8 * c.to.size, C.sea);
/** A keeper comes up: the sea stands up round it, and what it brought with it runs off again. */
const RISES_MS = 2200;
const comesUp: Gift = (c, ms) => {
  const { x, size } = c.to, g = c.spots.ground;
  for (const [late, k] of [[0, 1], [260, 1.1], [620, 0.9]] as const) ripple(c, x, ms - late, k);
  // To its sides, so that it is seen to come.
  for (const [side, late, high] of [[-1, 120, 0.4], [1, 200, 0.46], [-1, 520, 0.28], [1, 610, 0.3]] as const) splash(c, x + side * 0.42 * size, ms - late, high * size, C.deep);
  // The sea is white where it breaks.
  for (let i = 0; i < 9; i++) {
    const p = clamp((ms - 60 - 45 * i) / 900), f = (i - 4) / 4;
    c.pen.put("dot", x + f * size * (0.4 + 0.2 * p) + 0.05 * Math.sin(ms / 90 + i), g + 0.02, size * 0.3, size * 0.09, 0, C.foam, 0.5 * Math.sin(Math.PI * p), 1, 0, 2.6);
  }
  shine(c, [x, g + 0.25], 0.9 * size, 0.6 * Math.sin(Math.PI * clamp(ms / 1000)), C.sea);
  // Water falls from it in threads, fewer and fewer.
  for (let i = 0; i < 22; i++) {
    const t = ms - 260 - 1100 * rnd(i, 1) ** 1.4, p = t / 420;
    if (p <= 0 || p >= 1) continue;
    const dx = (rnd(i, 2) - 0.5) * 0.62 * size, from = Math.max(g, c.to.y + size * (0.42 * rnd(i, 3) - 0.1)), y = from - (from - g + 0.05) * p * p;
    c.pen.put("dot", x + dx, y, 0.035, 0.1 + 0.3 * p, 0, C.foam, 0.6 * Math.sin(Math.PI * p), 1, 0, 2.6);
  }
};
/** Flame comes into the lantern. */
const kindle: Gift = (c, ms) => {
  const p = ms / 520, [x, y] = c.from;
  gather(c, [x, y], p, 8 + Math.min(14, c.amount * 3), 1.1, C.warm);
  if (p > 0.6) c.pen.put("star", x, y, 1.7 * fade((p - 0.6) / 0.8), 0.9 * fade((p - 0.6) / 0.8), 0, C.gold, 0.9);
  shine(c, [x, y], 1.6, 0.7 * Math.sin(clamp(p) * Math.PI), C.warm);
};

/** How much of its own time a blow's picture has while both hold: the flash stands, and then all of it goes on. */
const HELD = 0.25;
const heldFor = (hold: number, ms: number): number => (ms < hold ? HELD * ms : ms - (1 - HELD) * hold);
/** The sea under one who is struck: a ring for a tap; under a heavy blow it stands up round it and runs off both ways. */
const heaves = (heft: number): Gift => (c, ms) => {
  const { x, size } = c.to, wide = Math.min(1.5, 0.42 * size);
  ripple(c, x, ms, 0.35 + 0.9 * heft);
  if (heft < 0.18) return;
  const high = 0.35 + 1.75 * heft;
  for (const [side, late, k] of [[-0.8, 0, 0.8], [0.9, 25, 1], [0.15, 70, 0.55]] as const) splash(c, x + side * wide, ms - late, high * k, C.moon);
  if (heft < HEAVY) return;
  const p = ms / 760, run = 1 - (1 - clamp(p)) ** 2, tall = (0.35 + 0.5 * heft) * Math.sin(Math.PI * Math.min(1, 0.18 + 0.82 * clamp(p)));
  for (const way of [-1, 1] as const) crest(c, x + way * (0.5 * wide + 2.1 * heft * run), tall, 1.1, 0.75 * fade(p), C.sea, C.foam, 2.2, way);
  for (const side of [-1, 1]) scatter(c, "drop", [x + side * wide * 0.7, c.spots.ground + 0.3 * high], ms, { n: Math.round(26 * heft), far: 1.1 * high, size: 0.1, tint: C.foam, up: 2.6, fall: 5, life: 760, way: Math.PI / 2 - side * 0.35, spread: 1.1, salt: 40 + side });
};

/** What it has left over runs on from where the foe fell, and not from Pip again. */
const ROLLS = "moth_bow";
export function makeFray() {
  let live: Live[] = [], acts: Act[] = [];
  const stood = new Map<FigureId, Spot>();
  const planked = (who: FigureId): boolean => stood.get(who)?.art === PLANKED;

  const add = (a: Act | null, t: number, ms: number, to: FigureId, draw: Live["draw"], amount = 0, silk = false) =>
    live.push({ t0: t, t1: t + ms, who: a?.who ?? HERO, to, last: a?.last ?? null, blow: a?.blow ?? NONE, k: a?.k ?? 0, amount, act: a?.act ?? 1, silk, draw });
  /** `gift` at `t`; one still picture of it with motion off. */
  const show = (still: boolean, a: Act | null, t: number, ms: number, to: FigureId, draw: Live["draw"], amount = 0, silk = false) =>
    still ? add(a, t, STILL.ms, to, (c) => draw(c, STILL.at), amount, silk) : add(a, t, ms, to, draw, amount, silk);
  const come = (a: Act, t: number, ms: number, to: FigureId, still: boolean) => {
    if (!still && a.look.come !== undefined && ms > 0) add(a, t, ms, to, (c, x) => a.look.come!(c, clamp(x / ms)));
  };

  /** `wide`: the lantern's light takes it to every foe, whatever it does by itself. */
  function played(id: string, attack: Extract<Beat, { beat: "attack" }> | undefined, t: number, dur: number, still: boolean, wide: boolean) {
    const blow = blowOf(id), own: Own = OWNS[id] ?? {}, look = own.strike ?? strikeOf(blow);
    const a: Act = { who: HERO, look, blow, at: attack?.at ?? [], row: blow.all || wide, act: 1, left: attack?.hits ?? 0, k: 0, last: null, gave: own.gift !== undefined };
    acts = [a];
    if (wide && !still) add(a, t, dur + 160, HERO, sweeps(dur));
    if (a.left > 0) for (const to of a.row === true ? a.at : a.at.slice(0, 1)) come(a, t, dur, to, still);
    else if (blow.form === "hex") a.at.forEach((to, i) => {
      const late = still ? 0 : blow.lead;
      come(a, t, late, to, still);
      show(still, { ...a, k: i }, t + late, look.lasts ?? LAND_MS, to, look.land);
    });
    if (own.gift !== undefined) show(still, a, t, GIFT_MS, HERO, own.gift);
    else if (blow.form === "gift" || blow.form === "omen" || blow.form === "ward") show(still, a, t, GIFT_MS, HERO, gifts(blow));
    if (blow.marks.has("next") && !still && id !== "moth_vigil") add(a, t + blow.lead, 620, HERO, (c, ms) => rise(c, clamp(ms / 620)));
  }

  function again(id: string, hits: number, all: boolean, t: number, dur: number, foes: readonly FigureId[], still: boolean) {
    const blow = blowOf(id), look = OWNS[id]?.again ?? strikeOf({ plan: blow.plan, form: id === ROLLS ? "sweep" : "flurry" });
    const a: Act = { who: HERO, look, blow: { ...blow, power: Math.max(0.6, blow.power) }, at: foes, row: all, act: 1, left: hits, k: 0, last: id === ROLLS ? acts.at(-1)?.last ?? null : null, gave: false };
    acts.push(a);
    if (hits > 0) for (const to of all ? foes : foes.slice(0, 1)) come(a, t, dur, to, still);
    else if (blow.form === "hex") foes.forEach((to, i) => show(still, { ...a, k: i }, t, look.lasts ?? LAND_MS, to, look.land));
    else come(a, t, 620, HERO, still);
  }

  function foe(who: FigureId, action: string, attack: Extract<Beat, { beat: "attack" }> | undefined, t: number, dur: number, still: boolean) {
    const b = foeBlow(action);
    if (b === null) return;
    const look = foeLooks[b.move], a: Act = { who, look, blow: { power: b.power, marks: new Set(), plan: "glow" }, at: [HERO], act: b.act, left: attack?.hits ?? 0, k: 0, last: null, gave: false };
    acts = [a];
    // It draws back first, and then sends it.
    if (a.left > 0) return come(a, t + dur * (1 - b.flies / Math.max(1, b.lead)), dur * (b.flies / Math.max(1, b.lead)), HERO, still);
    // A blow that struck nothing is not seen to land.
    if (b.swing === "blow") return;
    const late = still || look.come === undefined ? 0 : REACHES_MS;
    come(a, t, late, HERO, still);
    show(still, a, t + late, look.lasts ?? 760, HERO, look.land);
  }

  /** `torn`: it tears Pip's silk first, and is on Pip a moment after. `heft`: how heavy it is (heft.ts). */
  function hit(b: Extract<Beat, { beat: "hit" }>, t: number, dur: number, still: boolean, torn: boolean, heft: number) {
    let a: Act | undefined;
    for (let i = acts.length - 1; i >= 0 && a === undefined; i--) if (acts[i]!.left > 0 && (acts[i]!.who === HERO) === (b.who !== HERO)) a = acts[i];
    const on = torn && !still ? t + TORN_MS : t, hold = still ? 0 : holdOf(heft);
    // What takes nothing goes past it: no light, and it stands as it stood (from film, 2026-12-24: a card on the Albatross aloft flashed as if it had hit).
    const past = !b.blocked && b.amount <= 0;
    if (!b.blocked && !past && !still) add(a ?? null, on, 900, b.who, (c, ms) => heaves(heft)(c, heldFor(hold * 0.6, ms)), b.amount);
    if (a === undefined) {
      if (!past) show(still, null, t, 300, b.who, (c, ms) => burst(c, [c.to.x, c.to.y], ms, 0.7, C.moon), b.amount);
      return;
    }
    const { land } = a.look;
    if (!past) show(still, a, on, (a.look.lasts ?? LAND_MS) + (1 - HELD) * hold, b.who, (c, ms) => land(c, heldFor(hold, ms)), b.amount, b.blocked && b.who === HERO);
    // Pip's own is silk, which answers for itself (silk.ts).
    if (b.blocked && b.who !== HERO) show(still, a, t, planked(b.who) ? 760 : 360, b.who, planked(b.who) ? splintered : guarded, b.amount);
    a.k++;
    a.left--;
    a.last = b.who;
    if (a.left > 0 && a.row === true) {
      a.last = null;
      if (a.k % a.at.length === 0) for (const to of a.at) come(a, t, dur, to, still);
    } else if (a.left > 0) {
      const next = a.at[(a.at.indexOf(b.who) + 1) % a.at.length];
      if (next !== undefined) come(a, t, dur, next, still);
    }
  }

  return {
    clear() { live = []; acts = []; },
    cue(beats: readonly Beat[], t: number, dur: number, still: boolean) {
      const attack = beats.find((b) => b.beat === "attack"), pose = beats.find((b) => b.beat === "pose");
      if (pose !== undefined) {
        const [kind, id, n, all] = pose.pose.split(":");
        if (kind === "again") again(id!, Number(n), all !== undefined, t, dur, attack?.at ?? [...stood.keys()].filter((w) => w !== HERO), still);
        else if (kind === "later") acts = [{ who: HERO, look: fallen, blow: { ...NONE, power: 0.7 }, at: attack?.at ?? [], act: 1, left: Number(n), k: 0, last: null, gave: false }];
        else if (kind === "gulp") { if (!still) add({ ...IDLE, who: pose.who, blow: NONE }, t, 1100, pose.who, swallowed(Number(id))); }
        else if (pose.who !== HERO) foe(pose.who, pose.pose, attack, t, dur, still);
        else if (id === undefined) played(pose.pose, attack, t, dur, still, beats.some((b) => b.beat === "own" && b.move === say.sweeps));
        if (kind === "later" && acts[0]!.left > 0) come(acts[0]!, t, dur, acts[0]!.at[0]!, still);
      }
      let up = 0;
      for (const b of beats) {
        const a = acts.at(-1) ?? null;
        if (b.beat === "hit") {
          const blow = beats.flatMap((x) => (x.beat === "own" && x.who === b.who ? struckOf(x.move) ?? [] : []))[0];
          hit(b, t, dur, still, b.who === HERO && (blow?.held ?? 0) > 0 && !b.blocked, blow?.heft ?? 0);
        }
        else if (b.beat === "guard") {
          const mine = a?.who === HERO ? a : null;
          if (b.who !== HERO) show(still, { ...IDLE, who: b.who, act: a?.act ?? 1 }, t, 620, b.who, planked(b.who) ? nailedOn : foeLooks.brace.land, b.amount);
          else if (mine?.gave !== true) show(still, mine, t, GIFT_MS, HERO, wardOf(mine?.blow.plan ?? "glow"), b.amount);
        }
        else if (b.beat === "status" && b.who === HERO && b.glyph === "grit" && b.delta > 0) show(still, null, t, 620, HERO, kindle, b.delta);
        else if (b.beat === "defeat" && b.how === "fall") {
          const [leaves, ms] = LEFT[stood.get(b.who)?.art ?? ""] ?? [gone, 1100];
          show(still, null, t, ms, b.who, leaves);
        }
        else if (b.beat === "arrive" && !beats.some((x) => x.beat === "own" && x.move === say.rises && x.who === b.who)) show(still, null, t + 200, 900, b.who, arrive);
        else if (b.beat === "own" && b.move === say.rises && !still) add(null, t + COMES.after * up++, ENTRANCE_MS, b.who, (c, ms) => { if (fromTheSea(c.to.art) && ms < RISES_MS) comesUp(c, ms); entranceOf(c.to.art)?.(c, ms); });
      }
    },
    moving: (t: number) => live.some((x) => x.t1 > t),
    draw(t: number, pen: Pen, spots: Spots, sky: Weather) {
      for (const s of spots.list) stood.set(s.id, s);
      live = live.filter((x) => x.t1 > t);
      const pip = stood.get(HERO);
      if (pip === undefined) return;
      for (const x of live) {
        if (x.t0 > t) continue;
        const to = stood.get(x.to), who = stood.get(x.who);
        if (to === undefined || who === undefined) continue;
        const [dx, dy] = FROM[who.art] ?? [0, 0];
        const c: Cut = {
          pen, sky, spots, pip, to: x.silk ? { ...to, x: to.x + SKIN * to.size, size: 0.7 * to.size } : to, last: x.last === null ? null : stood.get(x.last) ?? null, from: x.who === HERO ? [spots.lamp.x, spots.lamp.y] : [who.x + dx * who.size, who.y + dy * who.size],
          power: x.blow.power, k: x.k, amount: x.amount, marks: x.blow.marks, act: x.act,
        };
        x.draw(c, t - x.t0);
      }
    },
  };
}
