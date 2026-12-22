// What grows on her in quiet water and is not common, and the two hands that are only made in a fight. The words and the
// exact rules: section B of the pool. What a way changes stands in the part's own hook wherever a hand may have both ways.

import { part } from "../../fight/types.ts";
import type { Broken, C, Card, Face, Hand, Let, SeenFoe } from "../../fight/types.ts";
import type { Way } from "../../rules/types.ts";

const grown = (at: Face, way: Way): boolean => at === way || at === "both";
/** Whether a hand has these words, its own or learned. */
const has = (a: Hand | Card, card: string, way?: Way): boolean =>
  [a, ...a.learned].some((l) => l.card === card && (way === undefined || grown(l.way, way)));
const ribOf = (id: string): number => Number(id.slice(1));
const isWound = (id: string): boolean => id[0] === "w";
const num = (x: number | string | undefined): number => (typeof x === "number" ? x : 0);
/** What a foe really lost by a hurt of `x`: no more than it had. */
const took = (f: SeenFoe, x: number): number => x + Math.min(0, f.hull);
/** The pull of a ship that no grip catches: it says nothing about how strong she is. */
const NEVER = 99;

/** An empty hand that can still do something this turn. */
const idle = (a: Hand): boolean => a.on === null && !a.acted && !a.limp && a.stuck === null && a.out <= 0 && a.waits === null;

/** What a blow leaves of a foe: itself, or else its wreck, which `noted` has written down. */
const noted = (c: C, a: Hand, what: Broken): void => {
  if (what.kind === "foe" && what.wreck !== null) c.memo(a, `left.${what.id}`, what.wreck);
};
const leftOf = (c: C, a: Hand, id: string): string | undefined => c.foe(id)?.id ?? c.thing(String(a.memo[`left.${id}`] ?? ""))?.id;

// ---------------------------------------------------------------------------
// Two hands that no deck holds. Each has the way of the part that made it.

export const finger = part({
  id: "finger", name: "Finger", family: "grown", rarity: "burden", looks: "nerve", grip: 1, places: 0, brief: true, n: {},
  text: "Takes no place. Gone once it lets go.",
  job: "one more hold, for nothing",
  on: {
    stays: (_c, a) => !a.limp,
    // One of them that has the words is enough for all that are on the same thing.
    power: (c, a, _n, g, on) => {
      const row = on === null ? [] : c.holders(on).filter((b) => b.card === "finger");
      return row.some((b) => grown(b.way, "own")) ? row.reduce((sum, b) => sum + (b.id === a.id ? 0 : b.grip), g) : g;
    },
  },
  own: { name: "Mouthful", text: "Fingers on the same thing have each other's grip too." },
  metal: { name: "Second Row", text: "" },
});

export const newborn = part({
  id: "newborn", name: "Newborn", family: "grown", rarity: "burden", looks: "arm", grip: 1, places: 1, n: {},
  text: "Born in this fight. Gone when it is over.",
  job: "a hand she did not have this morning",
  own: {
    name: "Old Habits", text: "While it holds, it shoots the weakest foe as it used to.",
    now: { text: "Shoots for {most}.", n: (_c, a) => ({ most: num(a.ever["most"]) }) },
    on: {
      after: (c, a) => {
        const f = a.on === null ? undefined : c.weakest();
        if (f && num(a.ever["most"]) > 0) c.hurt(f, num(a.ever["most"]), a);
      },
    },
  },
  metal: { name: "Sign Here", text: "" },
});

// ---------------------------------------------------------------------------
// Uncommons.

/** Whether a foe was caught before this hand was on it. */
const caughtBefore = (c: C, a: Hand, f: SeenFoe): boolean => {
  if (!c.caught(f)) return false;
  const [all, pull] = [c.gripOn(f.id), c.pullOf(f)];
  return f.kept > 0 || all < pull || all - c.power(a) >= pull;
};
export const nip = part({
  id: "nip", name: "Nip", family: "grown", rarity: "uncommon", looks: "jaw", grip: 1, places: 1, n: { wound: 5, hands: 3, bleeds: 5 },
  text: "Can grab a bare rib: opens a wound of {wound} there. {hands:word} new hands come.",
  job: "buys hands with a hole",
  on: {
    canGrab: (c, _a, _n, id) => (id[0] === "r" && c.front(ribOf(id)) === undefined ? true : undefined),
    grab: (c, a, n, id) => {
      const [rib, f] = [ribOf(id), c.foe(id)];
      const w = c.s.wounds[rib];
      // A wound that is there stays the work of whoever made it.
      const by = w && w.n > 0 && w.by !== null ? w.by : a.id;
      if (id[0] === "r") {
        c.wound(rib, n.wound, by);
        c.give(a, `w${rib}`);
      } else if (isWound(id) && has(a, "nip", "own") && c.holders(id).length === 1) c.wound(rib, w?.n ?? 0, by);
      else if (f && has(a, "nip", "metal") && caughtBefore(c, a, f)) c.bleedFoe(f, n.bleeds);
      else return;
      c.draw(n.hands);
    },
  },
  own: { name: "Bigger Bite", grip: 4, text: "Can grab a wound: it doubles, and they come as well." },
  metal: { name: "Bite Back", grip: 3, text: "Can grab a caught foe: it bleeds {bleeds}, and they come as well." },
});

export const takeThis = part({
  id: "takeThis", name: "Take This", family: "grown", rarity: "uncommon", looks: "claw", grip: 2, places: 1, n: {},
  text: "Can throw a wound the turn it grabs it, as if it were a thing.",
  job: "the shot she did not stop is the one she sends back",
  on: {
    flies: (_c, _a, _n, id) => (isWound(id) ? true : undefined),
    again: (_c, _a, _n, id) => isWound(id),
  },
  own: { name: "And This", grip: 4, text: "The wound stays on her as large as it was.", on: { comesBack: (_c, _a, _n, id) => (isWound(id) ? "there" : undefined) } },
  metal: {
    name: "Yours Now", text: "It opens on the foe instead, and bleeds there.",
    on: {
      hurls: (c, a, _n, id, to) => {
        const f = c.foe(to);
        const x = c.s.wounds[ribOf(id)]?.n ?? 0;
        if (!isWound(id) || !f || x <= 0) return undefined;
        for (const b of c.holders(id)) c.letGo(b, "throw", id);
        c.bleedFoe(f, x);
        if (!has(a, "takeThis", "own")) c.close(ribOf(id), x);
        return true;
      },
    },
  },
});

const eats = (c: C, a: Hand, x: number, dead?: string): void => {
  const over = x - c.heal(x);
  const f = over > 0 && has(a, "secondBreakfast", "metal") ? c.weakest(dead) : undefined;
  if (f) c.hurt(f, over, a);
};
/** What the other hands at the table pass her: so much each, not all they squeeze, or she would never bleed again (11 blood a fight for each copy, measured 2026-12-22). */
const fed = (c: C, a: Hand, each: number, id: string): number => (has(a, "secondBreakfast", "own") ? each * c.holders(id).filter((b) => b.id !== a.id).length : 0);
export const secondBreakfast = part({
  id: "secondBreakfast", name: "Second Breakfast", family: "grown", rarity: "uncommon", looks: "maw", grip: 2, places: 1, n: { each: 1 },
  text: "What it squeezes off a foe or a thing is blood.",
  job: "eats in the middle of a fight, and eats the pay",
  on: {
    work: (c, a, n, id, g) => {
      const x = c.thing(id);
      if (c.foe(id)) c.memo(a, "share", g);
      if (!x) return;
      const bite = Math.min(x.n, g + fed(c, a, n.each, id));
      c.grow(x, -bite, a.id);
      eats(c, a, bite);
    },
    // The squeeze of all hands is one hurt: her share is what this one put in, and no more than came off.
    hurtHeld: (c, a, n, f, x, by) => {
      if (by !== "hands") return;
      const bite = Math.min(took(f, x), num(a.memo["share"]) + fed(c, a, n.each, f.id));
      c.memo(a, "share", 0);
      if (bite > 0) eats(c, a, bite, f.hull <= 0 ? f.id : undefined);
    },
  },
  own: { name: "Family Style", grip: 2, text: "Every other hand on the same thing feeds her {each}, too." },
  metal: { name: "Fit to Burst", grip: 3, text: "What is too much for her hurts the weakest foe." },
});

export const giveAHand = part({
  id: "giveAHand", name: "Give a Hand", family: "grown", rarity: "uncommon", looks: "arm", grip: 3, places: 1, n: { x: 4 },
  text: "Can throw any other empty hand: {x:times} its grip. It is gone this fight.",
  job: "hands are stones too",
  on: {
    tosses: (c, a, _n, b) => {
      if (!idle(b)) return undefined;
      if (a.on === null) return a;
      if (!has(a, "giveAHand", "metal")) return undefined;
      // Nobody is asked which hand throws: the one that is worth least.
      return c.s.arms.filter((h) => h.id !== a.id && h.id !== b.id && idle(h)).sort((p, q) => p.grip - q.grip)[0];
    },
    weight: (c, _a, n, w, id) => { const b = c.hand(id); return b && b.on === null ? Math.max(w, b.grip * n.x) : w; },
  },
  own: {
    name: "Hold My Arm", grip: 4, text: "It is not gone: it holds what it hit.",
    on: {
      comesBack: (c, _a, _n, id) => (c.hand(id) ? "hand" : undefined),
      anyBroke: (c, a, _n, what) => noted(c, a, what),
      threw: (c, a, _n, t) => {
        const [b, on] = [c.hand(t.id), t.hit[0] === undefined ? undefined : leftOf(c, a, t.hit[0])];
        if (b && on !== undefined) c.give(b, on);
      },
    },
  },
  metal: { name: "Open House", grip: 5, text: "While this holds, every hand can throw another so." },
});

/** It is empty and has not let go: it is still waiting, or has only just hit. */
const waiting = (c: C, a: Hand): boolean => a.on === null && (!a.limp || a.memo["hit"] === c.s.turn);
/** One night, one gain, however many hands are catching. */
const gains = (c: C, a: Hand, x: number): void => {
  if (a.acted || a.limp || a.memo["idle"] === c.s.turn) return;
  c.memo(a, "idle", c.s.turn);
  c.grip(a, x);
};
export const idleHands = part({
  id: "idleHands", name: "Idle Hands", family: "grown", rarity: "uncommon", looks: "arm", grip: 1, places: 1, n: { more: 4, start: 1 },
  text: "While it is empty it stays, and gains {more} grip each turn.",
  job: "better for every turn it is left alone",
  on: {
    stays: (c, a) => waiting(c, a),
    empty: (c, a, n) => {
      if (!waiting(c, a)) return;
      gains(c, a, n.more);
      if (has(a, "idleHands", "own")) for (const b of c.emptyHands()) if (!b.fresh && b.stuck === null && b.out <= 0) gains(c, b, n.more);
    },
  },
  own: { name: "Contagious", text: "So does every other empty hand.", on: { staysOther: (c, a, _n, b) => waiting(c, a) && b.on === null && !b.acted && !b.limp } },
  metal: {
    name: "Devil's Work", grip: 3, n: { start: 3 }, text: "Can hit a foe with all its grip. Then it is {start} again, and stays.",
    on: {
      strike: (c, a, n, id) => {
        const f = c.foe(id);
        if (f) c.hurt(f, c.power(a), a);
        c.memo(a, "hit", c.s.turn);
        c.grip(a, n.start + a.plus - a.grip);
      },
    },
  },
});

/** How often it has doubled: the ends of turns on this foe, and what it brought from the one before. */
const coils = (a: Hand): number => num(a.memo["coils"]) + a.turns;
export const boa = part({
  id: "boa", name: "Boa", family: "grown", rarity: "uncommon", looks: "spine", grip: 5, places: 2, n: { x: 2, most: 8, all: 2 },
  text: "Each turn on the same foe doubles its squeeze, up to {most:times} its grip. That counts for catching, too.",
  job: "pays for not moving",
  on: {
    // For catching as well, and never more than `most` (the lead, 2026-12-22).
    power: (c, a, n, g, id) => (id !== null && c.foe(id) ? g * Math.min(n.most, n.x ** coils(a)) : g),
    work: (c, a, _n, id, g) => {
      if (!c.foe(id)) return undefined;
      c.memo(a, "next", coils(a) + 1);
      if (!has(a, "boa", "metal")) return undefined;
      c.memo(a, "sum", num(a.memo["sum"]) + g);
      return 0;
    },
  },
  own: {
    name: "Still Hungry", grip: 7, text: "When that foe breaks, the doubling goes on with the next.",
    on: {
      broke: (c, a, _n, what) => { if (what.kind === "foe") c.memo(a, "coils", num(a.memo["next"])); },
      canAlso: (c, a, _n, id) => a.memo["coils"] !== undefined && c.foe(id) !== undefined && c.thing(a.on)?.kind === "wreck",
      grab: (c, a, _n, id) => {
        if (!c.foe(id)) return;
        if (a.on !== null && a.on !== id) c.letGo(a, "made", a.on);
        c.memo(a, "coils", num(a.memo["coils"]) - a.turns);
      },
      // A foe that got away is not one that broke.
      letGo: (c, a, _n, l) => {
        if (!c.foe(l.id)) return;
        c.memo(a, "coils", 0);
        c.memo(a, "next", 0);
      },
    },
  },
  metal: {
    name: "One Swallow", text: "Instead: squeezes nothing until it lets go. Then all of it at once, {all:times}.",
    now: { text: "Lets go now: {sum}.", n: (_c, a, n) => ({ sum: num(a.memo["sum"]) * n.all }) },
    on: {
      letGo: (c, a, n, l) => {
        const [f, sum] = [c.foe(l.id), num(a.memo["sum"])];
        c.memo(a, "sum", 0);
        if (f && sum > 0) c.hurt(f, sum * n.all, a);
      },
    },
  },
});

/** By the grip as it stands, so that of two who say so the larger counts, whichever is asked first. */
const gasps = (n: { readonly last: number; readonly x: number }, b: Hand, g: number): number => (b.grip === n.last ? Math.max(g, n.x) : g);
export const lastGasp = part({
  id: "lastGasp", name: "Last Gasp", family: "grown", rarity: "uncommon", looks: "lung", grip: 3, places: 1, n: { last: 1, x: 10 },
  text: "While its grip is {last}, it counts as {x}.",
  job: "worth more tired",
  on: { counts: (_c, a, n, g, b) => (b.id === a.id ? gasps(n, b, g) : g) },
  own: {
    name: "Deathbed Scene", text: "So does every other hand whose grip is {last}.",
    on: { counts: (_c, a, n, g, b) => (b.id === a.id || a.on !== null ? gasps(n, b, g) : g) },
  },
  // Seven, not ten (the lead, 2026-12-22).
  metal: { name: "Already Going", grip: 1, n: { x: 7 }, text: "Comes with a grip of {grip}.", on: { drawn: (c, a, n) => c.grip(a, n.last - a.grip) } },
});

export const milkTeeth = part({
  id: "milkTeeth", name: "Milk Teeth", family: "grown", rarity: "uncommon", looks: "jaw", grip: 2, places: 1, n: { fingers: 3, one: 1 },
  text: "When it slips, {fingers:word} fingers come: grip {one}, no place.",
  job: "the hand one wants to run out",
  on: { letGo: (c, a, n, l) => { if (l.why === "slip") for (let i = 0; i < n.fingers; i++) c.born("finger", { way: a.way }); } },
  own: { name: "Mouthful", grip: 3, text: "Fingers on the same thing have each other's grip too." },
  metal: {
    name: "Second Row", grip: 3, text: "They come holding what it held.",
    on: {
      letGo: () => {},
      slip: (c, a, n, id) => { for (let i = 0; i < n.fingers; i++) c.born("finger", { way: a.way, on: id }); },
    },
  },
});

/** Whether a throw of what it holds is its own: it threw, or had its act for it. */
const throwing = (a: Hand): boolean => a.threw || !a.acted;
/** The hands on something; `far`: those that hold those hands as well, all the way. */
const crowd = (c: C, id: string, far: boolean): number => {
  const seen = c.holders(id).map((a) => a.id);
  if (far) for (const at of seen) for (const b of c.holders(at)) if (!seen.includes(b.id)) seen.push(b.id);
  return seen.length;
};
export const heaveHo = part({
  id: "heaveHo", name: "Heave-Ho", family: "grown", rarity: "uncommon", looks: "rib", grip: 3, places: 1, n: { more: 5 },
  text: "What it throws is {more} larger for each hand on it.",
  job: "a crowd into one blow",
  on: {
    weight: (c, a, n, w, id) => (c.holders(id).find((b) => has(b, "heaveHo") && throwing(b))?.id === a.id ? w + n.more * crowd(c, id, has(a, "heaveHo", "own")) : w),
  },
  own: { name: "Down the Line", grip: 4, text: "Hands that hold those hands count, too." },
  metal: {
    name: "Follow Through", grip: 4, text: "Those hands now hold what it hit.",
    on: {
      letGo: (c, a, _n, l) => {
        if (l.why !== "throw") return;
        c.memo(a, "ours", throwing(a) ? l.id : "");
        c.memo(a, `line.${l.id}`, `${a.memo[`line.${l.id}`] ?? ""} ${a.id}`);
      },
      otherLetGo: (c, a, _n, b, l) => { if (l.why === "throw") c.memo(a, `line.${l.id}`, `${a.memo[`line.${l.id}`] ?? ""} ${b.id}`); },
      anyBroke: (c, a, _n, what) => noted(c, a, what),
      threw: (c, a, _n, t) => {
        const line = String(a.memo[`line.${t.id}`] ?? "").split(" ").flatMap((id) => c.hand(id) ?? []);
        c.memo(a, `line.${t.id}`, "");
        const on = a.memo["ours"] !== t.id || t.hit[0] === undefined ? undefined : leftOf(c, a, t.hit[0]);
        if (on === undefined) return;
        if (c.foe(on)) for (const b of line) c.give(b, on);
        else if (c.holders(on).length === 0) for (const b of line.sort((p, q) => q.grip - p.grip).slice(0, 1)) c.give(b, on);
      },
    },
  },
});

export const fatLip = part({
  id: "fatLip", name: "Fat Lip", family: "grown", rarity: "uncommon", looks: "tongue", grip: 3, places: 1, n: { cost: 1 },
  text: "Shots make what it holds larger, not smaller. Each one costs it {cost} grip.",
  job: "turns being hit into a number",
  on: {
    stop: (_c, _a, _n, h) => {
      h.loss = -h.n;
      h.through = 0;
    },
    hitOnHeld: (c, a, n, h) => {
      const f = has(a, "fatLip", "metal") ? c.foe(h.by) : undefined;
      if (f) c.hurt(f, h.n, a);
      c.tire(a, n.cost);
    },
  },
  own: {
    name: "Swollen", grip: 5, text: "Other hands on the same thing make it larger by their grip each turn.",
    on: { work: (c, a, _n, id) => { const x = c.thing(id); if (x) c.grow(x, c.gripOn(id) - c.power(a), a.id); } },
  },
  // Two, not one (the lead, 2026-12-22).
  metal: { name: "Split Lip", grip: 5, n: { cost: 2 }, text: "Whoever fired it is hurt by as much." },
});

// ---------------------------------------------------------------------------
// Rares.

/** One wound is one hand, though two Midwives were at it. */
const delivers = (c: C, a: Hand, rib: number, was: number): void => {
  const wound = `${c.s.turn}.${c.s.now.closed}`;
  if (was <= 0 || c.s.arms.some((b) => b.ever["wound"] === wound)) return;
  const by = has(a, "midwife", "own") ? c.foe(c.s.wounds[rib]?.by ?? null) : undefined;
  const b = c.born("newborn", by ? { grip: was, on: by.id } : { grip: was });
  if (b) c.ever(b, "wound", wound);
};
export const midwife = part({
  id: "midwife", name: "Midwife", family: "grown", rarity: "rare", looks: "gland", grip: 3, places: 1, n: {},
  text: "A wound that closes in it becomes a hand as strong, for this fight.",
  job: "the only reason to want to be hit hard",
  on: { closed: (c, a, _n, rib, was) => delivers(c, a, rib, was) },
  own: { name: "It Has Your Eyes", grip: 5, text: "It is born holding whoever made the wound." },
  metal: { name: "Next Room", grip: 5, text: "A wound that closes in any hand, too.", on: { anyClosed: (c, a, _n, rib, was, held) => { if (held && a.on !== null) delivers(c, a, rib, was); } } },
});

export const badBlood = part({
  id: "badBlood", name: "Bad Blood", family: "grown", rarity: "rare", looks: "heart", grip: 3, places: 1, n: {},
  text: "While it holds, what she bleeds every foe loses too.",
  job: "an open wound as the best gun she has",
  on: { bled: (c, a, _n, x) => { if (a.on !== null) for (const f of c.s.foes.slice()) c.hurt(f, x, a); } },
  own: { name: "Blood Brothers", grip: 4, text: "What a foe bleeds, she has as blood.", on: { anyHurt: (c, a, _n, f, x, by) => { if (a.on !== null && by === "bleeding") c.heal(took(f, x)); } } },
  metal: {
    name: "Ladies First", text: "They lose it first. If no foe is left, she bleeds nothing.",
    on: {
      bled: () => {},
      after: (c, a) => {
        const x = a.on === null ? 0 : c.bleeding();
        if (x <= 0) return;
        for (const f of c.s.foes.slice()) c.hurt(f, x, a);
        if (c.s.foes.length === 0) c.win();
      },
    },
  },
});

/** It has slipped, and holds on. `free` is the engine's own: it takes no place. */
const ghost = (a: Hand): boolean => a.memo["free"] === 1;
export const phantomLimb = part({
  id: "phantomLimb", name: "Phantom Limb", family: "grown", rarity: "rare", looks: "nerve", grip: 3, places: 1, n: { one: 1, pull: 2, least: 1 },
  text: "When it slips it goes on holding, at grip {one}, and takes no place.",
  job: "the one hold that outlives the hand",
  on: {
    drawn: (c, a) => c.memo(a, "first", a.grip),
    grab: (c, a) => c.memo(a, "first", a.grip),
    slip: (c, a, n) => {
      if (ghost(a)) return undefined;
      c.memo(a, "free", 1);
      c.grip(a, Math.max(n.one, has(a, "phantomLimb", "own") ? num(a.memo["first"]) : 0) - a.grip);
      return true;
    },
    tire: (_c, a, _n, t) => (ghost(a) ? Math.min(0, t) : t),
    letGo: (c, a) => { if (a.on === null) c.memo(a, "free", 0); },
  },
  own: { name: "As If It Were There", grip: 4, text: "It goes on at the grip it had when it grabbed." },
  metal: {
    name: "Cold Spot", grip: 4, text: "A foe it holds so loses {pull} pull a turn.",
    on: {
      night: (c, a, n) => {
        for (const id of ghost(a) ? c.held(a) : []) {
          const f = c.foe(id);
          if (f && f.pull > n.least && f.pull < NEVER) c.pull(f, -Math.min(n.pull, f.pull - n.least));
        }
      },
    },
  },
});

export const tantrum = part({
  id: "tantrum", name: "Tantrum", family: "grown", rarity: "rare", looks: "arm", grip: 3, places: 1, n: { twice: 2 },
  text: "While it holds, everything a hand lets go of is thrown at the weakest foe.",
  job: "every slip is a throw, and nothing can be put down",
  on: {
    otherLetGo: (c, a, n, _b, l) => {
      if (a.on === null || !["drop", "slip", "made"].includes(l.why) || c.holders(l.id).length > 0) return;
      // What a part has put away or stood somewhere has not been let go of.
      const x = c.thing(l.id);
      const loose = x ? x.home === null && !x.stands && x.land === null : l.tame && c.foe(l.id) !== undefined;
      const to = loose ? c.weakest(l.id) : undefined;
      if (to) c.hurl(l.id, to.id, has(a, "tantrum", "own") && l.why === "slip" ? n.twice : 1);
    },
  },
  own: { name: "Teeth and All", grip: 5, text: "What slipped hits {twice:times}." },
  metal: {
    name: "Kick the Furniture", grip: 4, text: "Grabs: so is everything that drifts.",
    on: {
      grab: (c) => {
        for (const x of c.adrift().slice()) {
          const to = c.weakest();
          if (to) c.hurl(x.id, to.id);
        }
      },
    },
  },
});

export const ticklishBit = part({
  id: "ticklishBit", name: "The Ticklish Bit", family: "grown", rarity: "rare", looks: "fan", grip: 3, places: 1, n: { ends: 2, more: 1 },
  text: "Lets go: so does every other hand. As many new hands come, and {more:word} more.",
  job: "all her leavings at once",
  on: {
    letGo: (c, a, n, l: Let) => {
      if (a.on !== null) return;
      const others = c.s.arms.filter((b) => b.id !== a.id && b.on !== null && b.stuck === null).map((b) => ({ b, held: c.held(b), grip: c.power(b) }));
      const stood = new Map([l.id, ...others.flatMap((o) => o.held)].flatMap((id): [string, number][] => { const rib = id === l.id ? l.rib : (c.thing(id)?.rib ?? null); return rib === null ? [] : [[id, rib]]; }));
      for (const o of others) c.letGo(o.b, "made");
      const gone = others.filter((o) => o.b.on === null);
      if (has(a, "ticklishBit", "own")) for (const [id, rib] of stood) {
        const x = c.thing(id);
        if (x && x.home === null && !x.stands && x.land === null && c.holders(id).length === 0) c.stand(x, rib, n.ends);
      }
      if (has(a, "ticklishBit", "metal")) for (const f of c.s.foes.slice()) {
        const grip = gone.reduce((sum, o) => sum + (o.held.includes(f.id) ? o.grip : 0), l.id === f.id ? a.grip : 0);
        if (grip > 0) c.hurt(f, grip, a);
      }
      c.draw(gone.length + 1 + n.more);
    },
  },
  own: { name: "Not There!", grip: 4, text: "What they let go of stays where it stood until the next turn ends." },
  metal: { name: "Donkey Kick", grip: 4, text: "Every foe let go of so is hurt by the grip that was on it." },
});

/** Ends of turns a foe has been caught, this one counted: the foes have acted, and no hand has tired yet. */
const caughtFor = (c: C, f: SeenFoe): number => (c.stayed(f) ? f.turns + 1 : 0);
export const hush = part({
  id: "hush", name: "Hush", family: "grown", rarity: "rare", looks: "tongue", grip: 3, places: 1, n: { turns: 2, few: 1 },
  text: "While it holds: when every foe has stayed caught {turns:word} turns running, she has won.",
  job: "a fight won with nothing broken",
  on: {
    foesDone: (c, a, n) => {
      const foes = c.s.foes.slice();
      if (a.on === null || foes.length === 0) return;
      if (has(a, "hush", "metal") && foes.every((f) => caughtFor(c, f) >= n.few && f.lost === 0)) return c.win();
      const quiet = foes.filter((f) => caughtFor(c, f) >= n.turns);
      if (!has(a, "hush", "own")) {
        if (quiet.length === foes.length) c.win();
        return;
      }
      for (const f of quiet) c.breakFoe(f, a);
      if (quiet.length > 0 && c.s.foes.length === 0) c.win();
    },
  },
  // Three, not two: nothing that arrives can stop it (the lead, 2026-12-22).
  own: { name: "One by One", grip: 4, n: { turns: 3 }, text: "Instead: a foe that has stayed caught {turns:word} turns is out of the fight." },
  metal: { name: "Lights Out", grip: 4, text: "{few:word} turn is enough if none of them was hurt." },
});

/** A ship becomes one of her hands. `most`: its largest shot. One ship is one hand, though two were at the door. */
const boards = (c: C, a: Hand, from: { readonly id: string; readonly of: string; readonly grip: number; readonly most: number }): void => {
  if (c.s.arms.some((b) => b.ever["from"] === from.id)) return;
  const b = c.born("newborn", { grip: Math.max(1, from.grip), way: a.way });
  if (!b) return;
  c.ever(b, "from", from.id);
  c.ever(b, "of", from.of);
  c.ever(b, "most", from.most);
};
const signs = (c: C, a: Hand, f: SeenFoe): void => {
  const pull = c.pullOf(f);
  if (f.hull <= 0 || f.hull >= pull || pull >= NEVER) return;
  c.drops(f);
  c.leave(f);
  boards(c, a, { id: f.id, of: f.kind, grip: pull, most: f.most });
};
export const welcomeAboard = part({
  id: "welcomeAboard", name: "Welcome Aboard", family: "grown", rarity: "rare", looks: "hook", grip: 3, places: 1, n: {},
  text: "A foe that breaks in it becomes a hand this fight, its pull for grip.",
  job: "the pay, now instead of later",
  on: {
    broke: (c, a, _n, what) => {
      // As the fight is won there is nobody left to hold for her: the wreck is worth more.
      if (what.kind !== "foe" || what.by === "win") return;
      const x = c.thing(what.wreck);
      if (x) c.remove(x);
      boards(c, a, { id: what.id, of: what.of ?? "", grip: what.pull >= NEVER ? what.n : what.pull, most: what.most });
    },
  },
  own: { name: "Old Habits", text: "While it holds, it shoots the weakest foe as it used to." },
  metal: {
    name: "Sign Here", text: "It need not break. It comes once its hull is less than its pull.",
    on: {
      hurtHeld: (c, a, _n, f) => signs(c, a, f),
      pulled: (c, a, _n, f) => signs(c, a, f),
    },
  },
});

/** The words a hand keeps when Growing Pains, grown her own way, has become something else. No deck holds it. */
export const itStuck = part({
  id: "itStuck", name: "It Stuck", family: "grown", rarity: "burden", looks: "arm", grip: 1, places: 1, n: {},
  text: "If it holds when the fight ends, it stays so for good.",
  job: "what is learned is kept",
  on: {
    fightEnd: (c, a) => {
      if (a.on === null || a.uid === null || a.card === "growingPains" || a.card === "finger" || a.card === "newborn") return;
      c.earn({ v: "lose", id: "growingPains", uid: a.uid });
      c.earn(a.way === null ? { v: "card", id: a.card } : { v: "card", id: a.card, way: a.way === "both" ? "own" : a.way });
    },
  },
});
export const growingPains = part({
  id: "growingPains", name: "Growing Pains", family: "grown", rarity: "rare", looks: "arm", grip: 3, places: 1, n: {},
  text: "Grabs a hand: for this fight it becomes another of the same.",
  job: "whatever her best hand is, a turn late",
  on: {
    canGrab: (c, _a, _n, id) => (c.hand(id) ? true : undefined),
    grab: (c, a, _n, id) => {
      const b = c.hand(id);
      if (!b) return;
      const stuck = has(a, "growingPains", "own");
      c.become(a, b.card, b.way);
      // A hand born in this fight has no other print than the grip it was born with.
      if (b.card === "newborn") {
        c.plus(a, b.plus - a.plus);
        for (const k of ["of", "most"]) if (b.ever[k] !== undefined) c.ever(a, k, b.ever[k]);
      }
      if (stuck) c.learn(a, "itStuck", null);
    },
  },
  own: { name: "It Stuck", grip: 4, text: "If it holds when the fight ends, it stays so for good." },
  metal: {
    name: "Borrowed", grip: 4, text: "Can grab a foe so: it fires that foe's shots at the weakest.",
    on: { foesDone: (c, a) => { for (const id of c.held(a).slice()) { const f = c.foe(id); if (f) c.firesAt(f); } } },
  },
});
