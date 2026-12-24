// What grows on her in quiet water and is not common, and the two hands that are only made in a fight. The words and the
// exact rules: section B of the pool. What a way changes stands in the part's own hook wherever a hand may have both ways.

import { NEVER, part } from "../../fight/types.ts";
import type { Broken, C, Card, Face, Hand, Let, SeenFoe } from "../../fight/types.ts";
import type { Way } from "../../rules/types.ts";
import { passes } from "./blows.ts";

const grown = (at: Face, way: Way): boolean => at === way || at === "both";
/** Whether a hand has these words, its own or learned. */
const has = (a: Hand | Card, card: string, way?: Way): boolean =>
  [a, ...a.learned].some((l) => l.card === card && (way === undefined || grown(l.way, way)));
const ribOf = (id: string): number => Number(id.slice(1));
const isWound = (id: string): boolean => id[0] === "w";
const num = (x: number | string | undefined): number => (typeof x === "number" ? x : 0);
/** What a foe really lost by a hurt of `x`: no more than it had. */
const took = (f: SeenFoe, x: number): number => x + Math.min(0, f.hull);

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
  own: { name: "Bundle", text: "It adds the grip of every other Finger on what it holds." },
  metal: { name: "Second Grip", text: "" },
});

export const newborn = part({
  id: "newborn", name: "New Hand", family: "grown", rarity: "burden", looks: "arm", grip: 1, places: 1, n: {},
  text: "Made in this fight, and gone when it is over. What made it sets its grip.",
  job: "a hand you did not have this morning",
  own: {
    name: "Old Reflexes", text: "It was a ship. While it holds, it strikes the ship with the least hull each turn, with the largest blow it had.",
    now: { text: "Strikes for {most}.", n: (_c, a) => ({ most: num(a.ever["most"]) }) },
    on: {
      after: (c, a) => {
        const f = a.on === null ? undefined : c.weakest();
        if (f && num(a.ever["most"]) > 0) c.hurt(f, num(a.ever["most"]), a);
      },
    },
  },
  metal: { name: "Early Graft", text: "" },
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
  id: "nip", name: "Bleeding Bud", family: "grown", rarity: "uncommon", looks: "jaw", grip: 1, places: 1, n: { wound: 5, hands: 3, bleeds: 5 },
  text: "Can grab an unguarded bay: opens a wound of {wound}, bleeding at once. {hands:word} new hands come and can act.",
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
  own: { name: "Deeper Cut", grip: 4, text: "Or a wound: it doubles, and {hands:word} hands come." },
  metal: { name: "Cuts Them Too", grip: 3, text: "Or a caught ship: it bleeds {bleeds} a turn with no hand on it, and {hands:word} hands come." },
});

export const takeThis = part({
  id: "takeThis", name: "Wound Lifter", family: "grown", rarity: "uncommon", looks: "claw", grip: 2, places: 1, n: { x: 2 },
  text: "Can throw a wound at a ship in the turn it grabs it, {x:times} as hard. The wound closes by what the ship loses.",
  job: "the blow you did not stop is the one you send back",
  on: {
    flies: (_c, _a, _n, id) => (isWound(id) ? true : undefined),
    again: (_c, _a, _n, id) => isWound(id),
    // Two of them on one wound lift it no harder than one.
    multiplies: (c, a, n, id) => (isWound(id) && c.holders(id).find((b) => has(b, "takeThis"))?.id === a.id ? n.x : 1),
  },
  own: { name: "Copied Wound", grip: 4, text: "Instead: can throw a wound at a ship in the turn it grabs it, {x:times} as hard. The wound stays on you as large as it was, with every other hand on it.", on: { comesBack: (_c, _a, _n, id) => (isWound(id) ? "there" : undefined) } },
  metal: {
    name: "Grafted Wound", text: "The ship takes the wound over as it is, and loses that much each turn no hand is on it.",
    on: {
      hurls: (c, a, _n, id, to) => {
        const f = c.foe(to);
        const x = c.s.wounds[ribOf(id)]?.n ?? 0;
        if (!isWound(id) || !f || x <= 0) return undefined;
        const stays = has(a, "takeThis", "own"), by = c.s.did.at(-1)?.hand;
        for (const b of c.holders(id)) if (!stays || b.id === by) c.letGo(b, "throw", id);
        c.bleedFoe(f, x);
        if (!stays) c.close(ribOf(id), x);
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
export const secondBreakfast = part({
  id: "secondBreakfast", name: "Feeding Palm", family: "grown", rarity: "uncommon", looks: "maw", grip: 2, places: 1, n: { each: 2 },
  text: "You get as blood what it squeezes off a ship, container, wreck or missile.",
  job: "eats in the middle of a fight, and eats the pay",
  on: {
    work: (c, a, _n, id, g) => {
      const x = c.thing(id), f = c.foe(id);
      if (f) c.memo(a, "share", c.squeezeOn(a, f, g));
      if (!x) return;
      const bite = Math.min(x.n, g);
      c.grow(x, -bite, a.id);
      eats(c, a, bite);
    },
    // The squeeze of all hands is one hurt: her share is what this one put in, and no more than came off.
    hurtHeld: (c, a, _n, f, x, by) => {
      if (!c.squeezing || (by !== "hands" && by !== a.id)) return;
      const bite = by === a.id ? took(f, x) : Math.min(took(f, x), num(a.memo["share"]));
      if (by !== a.id) c.memo(a, "share", 0);
      if (bite > 0) eats(c, a, bite, f.hull <= 0 ? f.id : undefined);
    },
  },
  // As the foe breaks and not every turn: that was 5 to 6 blood a fight for one copy, twice what any other way gave (2026-12-22).
  own: {
    name: "Shared Feed", grip: 2, text: "When the ship it holds breaks, you get {each} blood for every other hand on it.",
    on: { broke: (c, a, n, what) => { if (what.kind === "foe") eats(c, a, n.each * (what.hands - 1)); } },
  },
  metal: { name: "Overflow", grip: 3, text: "Blood that is too much for you hurts the ship with the least hull." },
});

export const giveAHand = part({
  id: "giveAHand", name: "Shed Limb", family: "grown", rarity: "uncommon", looks: "arm", grip: 3, places: 1, n: { x: 4 },
  text: "Can throw another empty hand for {x:times} that hand's grip. The thrown hand is gone for this fight.",
  job: "hands are stones too",
  on: {
    tosses: (c, a, _n, b) => {
      if (!idle(b)) return undefined;
      if (a.on === null) return a;
      if (!has(a, "giveAHand", "metal")) return undefined;
      // Nobody is asked which hand throws: the one that is worth least.
      return c.s.arms.filter((h) => h.id !== a.id && h.id !== b.id && idle(h)).sort((p, q) => p.grip - q.grip)[0];
    },
    multiplies: (c, _a, n, id) => (c.hand(id)?.on === null ? n.x : 1),
  },
  own: {
    name: "Clinging Limb", grip: 4, text: "Instead: can throw another empty hand for {x:times} that hand's grip. The thrown hand then holds that ship, or its wreck.",
    on: {
      comesBack: (c, _a, _n, id) => (c.hand(id) ? "hand" : undefined),
      anyBroke: (c, a, _n, what) => noted(c, a, what),
      threw: (c, a, _n, t) => {
        const [b, on] = [c.hand(t.id), t.hit[0] === undefined ? undefined : leftOf(c, a, t.hit[0])];
        if (b && on !== undefined) c.give(b, on);
      },
    },
  },
  metal: { name: "Common Reflex", grip: 5, text: "While this hand holds, any empty hand can throw another one so." },
});

/** It is empty and has not let go. */
const waiting = (a: Hand): boolean => a.on === null && !a.limp;
/** One night, one gain, however many hands are catching. */
const gains = (c: C, a: Hand, x: number): void => {
  if (a.acted || a.limp || a.memo["idle"] === c.s.turn) return;
  c.memo(a, "idle", c.s.turn);
  c.grip(a, x);
};
export const idleHands = part({
  id: "idleHands", name: "Storing Tendon", family: "grown", rarity: "uncommon", looks: "arm", grip: 1, places: 1, n: { more: 6 },
  text: "While it is empty it stays and gains {more} grip a turn. Once it lets go, its grip is {grip} again.",
  job: "better for every turn it is left alone",
  on: {
    stays: (c, a) => waiting(a),
    empty: (c, a, n) => {
      if (!waiting(a)) return;
      gains(c, a, n.more);
      if (has(a, "idleHands", "own")) for (const b of c.emptyHands()) if (!b.fresh && b.stuck === null && b.out <= 0) gains(c, b, n.more);
    },
  },
  own: { name: "All Tendons", text: "All other empty hands stay and gain so, too.", on: { staysOther: (c, a, _n, b) => waiting(a) && b.on === null && !b.acted && !b.limp } },
  metal: {
    // Stowing is no letting go, so it keeps what it has stored (asked for so, 2026-12-23).
    name: "Loaded Tendon", grip: 3, text: "When it stows, it gains {more} grip instead of losing any.",
    on: { stowed: (c, a, n, _x, lost) => c.grip(a, lost + n.more) },
  },
});

/** How often it has doubled: the ends of turns on this foe, and what it brought from the one before. */
const coils = (a: Hand): number => num(a.memo["coils"]) + a.turns;
export const boa = part({
  id: "boa", name: "Constrictor", family: "grown", rarity: "uncommon", looks: "spine", grip: 4, places: 2, n: { x: 2, most: 4, all: 2 },
  text: "Each turn on the same ship, its grip there squeezes and catches {x:times} as hard, up to {most:times}. It still tires.",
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
    name: "Carried Coil", grip: 6, text: "When that ship breaks, it goes on so with the next ship it grabs.",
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
    name: "One Contraction", grip: 5, text: "Instead: each turn it holds the same ship, its grip there doubles, up to {most:times} as much. It squeezes only when it lets go: {all:times} the sum of all those turns.",
    now: { text: "Lets go now: {sum}.", n: (c, a, n) => { const f = c.foe(a.on), sum = num(a.memo["sum"]) * n.all; return { sum: f ? c.squeezeOn(a, f, sum) : sum }; } },
    on: {
      letGo: (c, a, n, l) => {
        const [f, sum] = [c.foe(l.id), num(a.memo["sum"])];
        c.memo(a, "sum", 0);
        if (f && sum > 0) c.squeezes(a, f, sum * n.all);
      },
    },
  },
});

/** By the grip as it stands, so that of two who say so the larger counts, whichever is asked first. */
const gasps = (n: { readonly last: number; readonly x: number }, b: Hand, g: number): number => (b.grip === n.last ? Math.max(g, n.x) : g);
export const lastGasp = part({
  id: "lastGasp", name: "Final Cramp", family: "grown", rarity: "uncommon", looks: "lung", grip: 3, places: 1, n: { last: 1, x: 10 },
  text: "While its grip is down to {last}, it holds and squeezes with {x}.",
  job: "worth more tired",
  on: { counts: (_c, a, n, g, b) => (b.id === a.id ? gasps(n, b, g) : g) },
  own: {
    name: "Common Cramp", text: "So does every other hand whose grip is down to {last}.",
    on: { counts: (_c, a, n, g, b) => (b.id === a.id || a.on !== null ? gasps(n, b, g) : g) },
  },
  // Seven, not ten (the lead, 2026-12-22).
  metal: { name: "Born Cramped", grip: 1, n: { x: 7 }, text: "Comes with a grip of {grip}.", on: { drawn: (c, a, n) => c.grip(a, n.last - a.grip) } },
});

export const milkTeeth = part({
  id: "milkTeeth", name: "Budding Palm", family: "grown", rarity: "uncommon", looks: "jaw", grip: 2, places: 1, n: { fingers: 4, one: 1 },
  text: "When it slips, {fingers:word} Fingers come: each has a grip of {one} and takes no place.",
  job: "the hand one wants to run out",
  on: { letGo: (c, a, n, l) => { if (l.why === "slip") for (let i = 0; i < n.fingers; i++) c.born("finger", { way: a.way }); } },
  own: { name: "Bundle", grip: 3, text: "Each Finger adds the grip of every other Finger on what it holds." },
  metal: {
    name: "Second Grip", grip: 3, text: "They come holding what this hand held.",
    on: {
      letGo: () => {},
      slip: (c, a, n, id) => { for (let i = 0; i < n.fingers; i++) c.born("finger", { way: a.way, on: id }); },
    },
  },
});

/** Whether a throw of what it holds is its own: it threw, or had its act for it. */
const throwing = (a: Hand): boolean => a.threw || !a.acted;
/** The hands on something, but for the one that throws it; `far`: those that hold those hands as well, all the way. */
const crowd = (c: C, id: string, far: boolean): number => {
  const seen = c.holders(id).map((a) => a.id);
  if (far) for (const at of seen) for (const b of c.holders(at)) if (!seen.includes(b.id)) seen.push(b.id);
  return seen.length - 1;
};
export const heaveHo = part({
  id: "heaveHo", name: "Linked Shoulder", family: "grown", rarity: "uncommon", looks: "rib", grip: 3, places: 1, n: { more: 16 },
  // Not for itself: thrown alone it is a Palm's throw. About two containers for each hand beside it, for with half of that it was no better than a Palm among many hands either (asked for so, 2026-12-24).
  text: "Its throw hurts {more} more for each other hand on what it throws.",
  job: "a crowd into one throw",
  on: {
    adds: (c, a, n, id) => (c.holders(id).find((b) => has(b, "heaveHo") && throwing(b))?.id === a.id ? n.more * crowd(c, id, has(a, "heaveHo", "own")) : 0),
  },
  own: { name: "Whole Chain", grip: 4, text: "And {more} harder for each hand that holds one of those hands, all down the chain." },
  metal: {
    name: "Follow-Through", grip: 4, text: "Those hands then hold the ship it was thrown at. If it broke, the strongest holds its wreck.",
    on: {
      letGo: (c, a, _n, l) => {
        if (l.why !== "throw") return;
        c.memo(a, "ours", throwing(a) ? l.id : "");
        c.memo(a, `line.${l.id}`, `${a.memo[`line.${l.id}`] ?? ""} ${a.id}`);
      },
      // A hand that has it back is not free to hold a ship.
      otherLetGo: (c, a, _n, b, l) => { if (l.why === "throw" && !c.held(b).includes(l.id)) c.memo(a, `line.${l.id}`, `${a.memo[`line.${l.id}`] ?? ""} ${b.id}`); },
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
  id: "fatLip", name: "Callus", family: "grown", rarity: "uncommon", looks: "tongue", grip: 3, places: 1, n: { cost: 1, share: 2 },
  // By half of a blow, not all of it: the grip it costs is no price (asked for so, 2026-12-23).
  text: "A blow on a ship, container, wreck or missile it holds makes it larger by half of the blow. Each costs this hand {cost} grip.",
  job: "turns being struck into a number",
  on: {
    stop: (c, _a, n, h) => {
      if (passes(c, h)) return;
      h.loss = -Math.ceil(h.n / n.share);
      h.through = 0;
    },
    hitOnHeld: (c, a, n, h) => {
      if (passes(c, h)) return;
      const f = has(a, "fatLip", "metal") ? c.foe(h.by) : undefined;
      if (f) c.hurt(f, Math.ceil(h.n / n.share), a);
      c.tire(a, n.cost);
    },
  },
  own: {
    name: "Worked Callus", grip: 5, text: "Each turn, a container, wreck or missile it holds grows by the grip of the other hands on it.",
    on: { work: (c, a, _n, id) => { const x = c.thing(id); if (x) c.grow(x, c.gripOn(id) - c.power(a), a.id); } },
  },
  // Two, not one (the lead, 2026-12-22).
  metal: { name: "Rebound", grip: 4, n: { cost: 2 }, text: "The ship that struck loses half of its blow, too." },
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
  id: "midwife", name: "Scar Bud", family: "grown", rarity: "rare", looks: "gland", grip: 3, places: 1, n: {},
  text: "When a wound it holds closes, a new hand comes for this fight. Its grip is the wound at its largest.",
  job: "the only reason to want to be struck hard",
  on: { closed: (c, a, _n, rib, was) => delivers(c, a, rib, was) },
  own: { name: "Scar Memory", grip: 5, text: "That hand comes holding the ship that made the wound." },
  metal: { name: "Any Scar", grip: 5, text: "While it holds, a wound that closes in any other hand brings one, too.", on: { anyClosed: (c, a, _n, rib, was, held) => { if (held && a.on !== null) delivers(c, a, rib, was); } } },
});

export const badBlood = part({
  id: "badBlood", name: "Blood for Blood", family: "grown", rarity: "rare", looks: "heart", grip: 3, places: 1, n: {},
  // By what closes, not by what bleeds: paid for bleeding, a wound was left open to end a fight a turn sooner (asked for so, 2026-12-24).
  text: "While it holds anything, every ship is hurt by as much as your wounds close each turn.",
  job: "makes a weapon of tending yourself",
  on: { mended: (c, a, _n, x) => { if (a.on !== null) for (const f of c.s.foes.slice()) c.hurt(f, x, a); } },
  own: { name: "Return Flow", grip: 4, text: "When a ship bleeds, you get that much blood.", on: { anyHurt: (c, a, _n, f, x, by) => { if (a.on !== null && by === "bleeding") c.heal(took(f, x)); } } },
  metal: {
    name: "Drains Them First", text: "If that breaks the last ship, you bleed nothing.",
    on: {
      mended: (c, a, _n, x) => {
        if (a.on === null) return;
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
  text: "Instead of slipping, it holds on for good at grip {one}, and takes no place.",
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
  own: { name: "Full Memory", grip: 4, text: "Its grip is then the one it had when it grabbed, not {one}." },
  metal: {
    name: "Cold Spot", grip: 4, text: "A ship it holds on to so loses {pull} pull a turn.",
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
  id: "tantrum", name: "Spasm", family: "grown", rarity: "rare", looks: "arm", grip: 3, places: 1, n: { twice: 2 },
  text: "While it holds, a container, wreck, missile or caught ship that another hand lets go of or loses is thrown at the ship with the least hull.",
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
  own: { name: "Slip Spasm", grip: 5, text: "After a slip, {twice:times} as large." },
  metal: {
    name: "Full Spasm", grip: 4, text: "When it grabs, so is every container, wreck and missile adrift.",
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
  id: "ticklishBit", name: "Change of Hands", family: "grown", rarity: "rare", looks: "fan", grip: 3, places: 1, n: { ends: 2, more: 1 },
  text: "When it lets go, so does every other hand. As many new hands come, and {more:word} more, and all can act.",
  job: "every hand lets go at once, and new ones come",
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
  own: { name: "Lingering Hold", grip: 4, text: "Containers, wrecks and missiles let go of so stay put until the next turn ends." },
  metal: { name: "Kickback", grip: 4, text: "A ship let go of so is hurt by the grip that was on it." },
});

/** Ends of turns a foe has been caught, this one counted: the foes have acted, and no hand has tired yet. */
const caughtFor = (c: C, f: SeenFoe): number => (c.stayed(f) ? f.turns + 1 : 0);
export const hush = part({
  id: "hush", name: "Submission Hold", family: "grown", rarity: "rare", looks: "tongue", grip: 3, places: 1, n: { turns: 2, few: 1 },
  text: "While it holds: when every ship has stayed caught {turns:word} turns running, you have won.",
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
  own: { name: "One by One", grip: 4, n: { turns: 3 }, text: "Instead: while it holds, a ship that has stayed caught {turns:word} turns is out of the fight." },
  metal: { name: "Unhurt", grip: 4, text: "{few:word} turn is enough if no ship was hurt that turn." },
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
  // A number that is no hull says nothing of how near it is to breaking: Appeal became a hand, and whoever it still had to let out never came (found by reading, 2026-12-24).
  if (f.hull <= 0 || f.hull >= pull || pull >= NEVER || !c.hulled(f)) return;
  c.drops(f);
  c.leave(f);
  boards(c, a, { id: f.id, of: f.kind, grip: pull, most: f.most });
};
export const welcomeAboard = part({
  id: "welcomeAboard", name: "Graft Bed", family: "grown", rarity: "rare", looks: "hook", grip: 3, places: 1, n: {},
  text: "A ship that breaks in it becomes a hand for this fight, not a wreck. Its pull is the hand's grip.",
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
  own: { name: "Old Reflexes", text: "That hand strikes the ship with the least hull each turn, for its largest blow as a ship." },
  metal: {
    name: "Early Graft", text: "The ship breaks once its hull is less than its pull.",
    on: {
      hurtHeld: (c, a, _n, f) => signs(c, a, f),
      pulled: (c, a, _n, f) => signs(c, a, f),
    },
  },
});

/** The ship that this Gullet has before an empty bay, and in how many turns it goes down: 1 is this one. null: nothing would. */
const swallows = (c: C, a: Hand, n: { readonly turns: number; readonly few: number }): { readonly f: SeenFoe; readonly rib: number; readonly left: number } | null => {
  const f = c.foe(a.on), rib = f?.rib ?? null;
  if (f === undefined || rib === null || !c.stayed(f) || !c.emptyBays().includes(rib)) return null;
  const stood = a.memo["ship"] === f.id && a.memo["bay"] === rib && a.memo["on"] === c.s.turn - 1 ? 1 : 0;
  return { f, rib, left: has(a, "gullet", "own") && a.ever["fed"] === 1 ? n.few : n.turns - stood };
};
export const gullet = part({
  id: "gullet", name: "Gullet", family: "grown", rarity: "rare", looks: "jaw", grip: 4, places: 1, n: { turns: 2, few: 1 },
  text: "Swallows a ship it holds that has stayed caught {turns:word} turns in front of the same empty bay, and fills that bay with containers.",
  job: "takes a ship whole, however much hull it has, for one empty bay",
  on: {
    // Before the look at whether the fight is won, for it may be by this.
    after: (c, a, n) => {
      const it = swallows(c, a, n);
      if (it === null) return;
      if (it.left > 1) { c.memo(a, "ship", it.f.id); c.memo(a, "bay", it.rib); c.memo(a, "on", c.s.turn); return; }
      if (has(a, "gullet", "metal")) c.heal(c.pullOf(it.f));
      c.ever(a, "fed", 1);
      c.swallow(a, it.f);
      c.fills(it.rib);
    },
  },
  now: { text: "Swallowed in {turns|turn|turns}.", n: (c, a, n) => { const it = swallows(c, a, n); return it === null ? null : { turns: it.left }; } },
  seat: { bays: (c) => c.emptyBays(), text: "Swallowed in {turns|turn|turns}", n: (c, a, n, id) => { const it = a.on === id ? swallows(c, a, n) : null; return it === null ? null : { turns: it.left }; } },
  own: { name: "Appetite", grip: 5, text: "After the first ship of a fight, each one needs only {few:word} turn." },
  metal: { name: "Rich Meal", grip: 5, text: "You get as much blood as the ship's pull, too." },
});

export const droppedGuard = part({
  id: "droppedGuard", name: "Dropped Guard", family: "grown", rarity: "uncommon", looks: "arm", grip: 3, places: 1, n: {},
  text: "When it grabs, every ship acts now, not when the turn ends.",
  job: "their blows in the middle of the turn, so that what held them off is free again",
  on: {
    grab: (c, a) => {
      const { ships, things } = c.actsNow();
      if (has(a, "droppedGuard", "own") && ships.length > 0) c.draw(ships.length);
      if (has(a, "droppedGuard", "metal")) for (const id of things) { const x = c.thing(id); if (x) c.memo(x, "swift", 1); }
    },
  },
  own: { name: "Counterpunch", grip: 4, text: "For each ship that strikes so, a new hand comes and can act." },
  metal: { name: "Quick Return", grip: 4, text: "A container, wreck or missile they strike can be thrown at once." },
});

/** The words a hand keeps when Growing Pains, grown her own way, has become something else. No deck holds it. */
export const itStuck = part({
  id: "itStuck", name: "Settling Copy", family: "grown", rarity: "burden", looks: "arm", grip: 1, places: 1, n: {},
  text: "If it holds when the fight ends, it stays this hand for good.",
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
  id: "growingPains", name: "Mimic Bud", family: "grown", rarity: "rare", looks: "arm", grip: 3, places: 1, n: {},
  text: "Put it on any other hand: it becomes a copy of that hand for this fight.", gives: "hand",
  job: "whatever your best hand is, a turn late",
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
  own: { name: "Settled Form", grip: 4, text: "If it holds when the fight ends, it stays that copy for good." },
  metal: {
    name: "Borrowed Form", grip: 4, gives: "anywhere", text: "When it grabs a ship, it strikes the ship with the least hull with that ship's blows each turn.",
    on: { foesDone: (c, a) => { for (const id of c.held(a).slice()) { const f = c.foe(id); if (f) c.firesAt(f); } } },
  },
});
