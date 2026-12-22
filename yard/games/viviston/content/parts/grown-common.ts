// What she sets out with, and the common parts she grows. The words and the exact rules: section A of the pool.

import { part } from "../../fight/types.ts";
import type { C, Card, Hand, Let, SeenThing } from "../../fight/types.ts";
import type { Way } from "../../rules/types.ts";

/** Whether a hand has these words, its own or learned. */
const has = (a: Hand | Card, card: string, way: Way): boolean => (a.card === card && a.way === way) || a.learned.some((l) => l.card === card && l.way === way);
const isWound = (id: string | null): id is string => id !== null && id[0] === "w";
const ribOf = (id: string): number => Number(id.slice(1));
const woundAt = (c: C, rib: number): number => c.s.wounds[rib]?.n ?? 0;
/** Ribs that have a wound. */
const wounded = (c: C): number[] => c.s.wounds.flatMap((w, rib) => (w.n > 0 ? [rib] : []));
const corked = (c: C, rib: number): boolean => c.holders(`w${rib}`).some((a) => a.card === "cork" || a.learned.some((l) => l.card === "cork"));

// ---------------------------------------------------------------------------
// The deck she sets out with: Palm x5, Seam x2, Sling x2, Great Arm x1.

const palms = (c: C, on: string): readonly Hand[] => c.holders(on).filter((b) => b.card === "palm");
export const palm = part({
  id: "palm", name: "Palm", family: "start", rarity: "starter", looks: "arm", grip: 3, places: 1, n: { x: 2 },
  text: "",
  job: "the plain hand everything is measured by",
  own: {
    name: "Both Hands", text: "Another Palm on the same thing: both have {x:times} the grip.",
    on: {
      power: (c, a, n, g, on) => (on !== null && palms(c, on).some((b) => b.id !== a.id) ? g * n.x : g),
      // A Palm of this way has doubled itself; any other is doubled by the first of them, once.
      lend: (c, a, n, g, b, on) => (on !== null && b.card === "palm" && !has(b, "palm", "own") && c.holders(on).find((h) => has(h, "palm", "own"))?.id === a.id ? g * n.x : g),
    },
  },
  metal: {
    name: "Slap", text: "Can hit a foe with its grip instead of holding it.",
    on: { strike: (c, a, _, id) => { const f = c.foe(id); if (f) c.hurt(f, c.power(a), a); } },
  },
});

export const seam = part({
  id: "seam", name: "Seam", family: "start", rarity: "starter", looks: "gland", grip: 2, places: 1, n: { x: 3 },
  text: "{x:times} its grip on a wound.",
  job: "shuts wounds, badly at anything else",
  on: { power: (_c, _a, n, g, on) => (isWound(on) ? g * n.x : g) },
  own: {
    name: "Long Stitch", text: "Closes every other wound by its grip as well.",
    on: { work: (c, a, _, id) => { if (isWound(id)) for (const rib of wounded(c)) if (`w${rib}` !== id) c.close(rib, a.grip); } },
  },
  metal: {
    name: "Staples", text: "What it closes of a wound, the weakest foe loses.",
    on: {
      work: (c, a, _, id, g) => {
        const f = c.weakest();
        if (!isWound(id) || !f || corked(c, ribOf(id))) return;
        const x = Math.min(g, woundAt(c, ribOf(id)));
        if (x > 0) c.hurt(f, x, a);
      },
    },
  },
});

export const sling = part({
  id: "sling", name: "Sling", family: "start", rarity: "starter", looks: "nerve", grip: 2, places: 1, n: { throws: 2 },
  text: "Throws the turn it grabs.",
  job: "the only quick throw",
  on: { again: (c, _a, _n, id) => c.thing(id) !== undefined },
  own: {
    name: "Windmill", text: "Can grab and throw a second time each turn.",
    on: {
      threw: (c, a) => {
        if (a.memo["threw"] === c.s.turn) return;
        c.memo(a, "threw", c.s.turn);
        c.again(a);
      },
    },
  },
  metal: {
    name: "Catapult", text: "Can throw a foe the turn it is caught.",
    on: {
      again: (c, _a, _n, id) => { const f = c.foe(id); return f ? c.caught(f) : c.thing(id) !== undefined; },
      flies: (c, _a, _n, id) => { const f = c.foe(id); return f && c.caught(f) ? true : undefined; },
    },
  },
});

export const greatArm = part({
  id: "greatArm", name: "Great Arm", family: "start", rarity: "starter", looks: "arm", grip: 7, places: 2, n: { less: 1 },
  text: "",
  job: "one great grip that costs two hands",
  own: { name: "Settled In", text: "Takes one place once it has held on for a turn.", on: { places: (_c, a, n, p) => (a.on !== null && a.turns >= 1 ? n.less : p) } },
  metal: { name: "Wring", text: "Grabs a foe: squeezes it at once.", on: { grab: (c, a, _, id) => { if (c.foe(id)) c.squeeze(a); } } },
});

// ---------------------------------------------------------------------------
// Grown commons.

/** All that is aimed at a rib: what the foes show there, but for those who are caught, and what is in the air above it. */
const aimedAt = (c: C, rib: number): number => {
  let sum = 0;
  for (const f of c.s.foes) {
    if (c.caught(f)) continue;
    for (const act of f.acts) {
      const friend = act.if === undefined ? undefined : c.foe(act.if);
      if (act.rib === rib && act.n !== undefined && (act.if === undefined || (friend && !c.caught(friend)))) sum += act.n;
    }
  }
  for (const x of c.s.things) if (x.land === rib) sum += x.n;
  return sum;
};
export const thickSkin = part({
  id: "thickSkin", name: "Thick Skin", family: "grown", rarity: "common", looks: "plate", grip: 3, places: 1, n: { plate: 7 },
  text: "Can grab a bare rib: grows a plate of {plate} there, and holds it.",
  job: "armour out of nothing",
  on: {
    canGrab: (c, _a, _n, id) => (id[0] === "r" ? c.front(ribOf(id)) === undefined : undefined),
    grab: (c, a, n, id) => { if (id[0] === "r") c.guard(ribOf(id), n.plate, { in: a }); },
  },
  own: {
    name: "Scab Over", text: "A wound that closes in it becomes a plate, as large as the wound was.",
    on: {
      closed: (c, a, _, rib, was) => {
        // One wound is one plate, though two such hands are on it.
        const wound = `${c.s.turn}.${c.s.now.closed}`;
        if (c.s.things.some((x) => x.memo["scab"] === wound)) return;
        c.memo(c.guard(c.front(rib) === undefined ? rib : null, was, { in: a }), "scab", wound);
      },
    },
  },
  metal: {
    name: "Boiler Plate", text: "The plate is as large as all that is aimed at that rib.",
    on: { grab: (c, a, n, id) => { if (id[0] === "r") c.guard(ribOf(id), Math.max(n.plate, aimedAt(c, ribOf(id))), { in: a }); } },
  },
});

const otherHolds = (c: C, a: Hand): readonly Hand[] => c.s.arms.filter((b) => b.id !== a.id && b.on !== null);
const crates = (c: C): number => c.back().filter((x) => x.kind === "crate").length;
type Pull = { readonly each: number; readonly same: number; readonly crates: number };
const plainPull = (c: C, a: Hand, n: Pull): number => n.each * otherHolds(c, a).length;
const inTime = (c: C, a: Hand, n: Pull, on: string | null): number => otherHolds(c, a).reduce((sum, b) => sum + (on !== null && c.held(b).includes(on) ? n.same : n.each), 0);
const rollCall = (c: C, a: Hand, n: Pull): number => plainPull(c, a, n) + n.each * Math.floor(crates(c) / n.crates);
export const everybodyPull = part({
  id: "everybodyPull", name: "Everybody Pull", family: "grown", rarity: "common", looks: "rib", grip: 1, places: 1, n: { each: 1, same: 3, crates: 2 },
  text: "+{each} grip for each other hand that holds.",
  job: "the hand that is worth what the others are doing",
  now: { text: "+{sum} now.", n: (c, a, n) => ({ sum: plainPull(c, a, n) }) },
  on: { power: (c, a, n, g) => g + plainPull(c, a, n) },
  own: {
    name: "In Time", text: "Another hand on the same thing counts {same:times}.",
    now: { text: "+{sum} now.", n: (c, a, n) => ({ sum: inTime(c, a, n, a.on) }) },
    on: { power: (c, a, n, g, on) => g + inTime(c, a, n, on) },
  },
  metal: {
    name: "Roll Call", text: "+{each} grip for every {crates:word} containers on her back, too.",
    now: { text: "+{sum} now.", n: (c, a, n) => ({ sum: rollCall(c, a, n) }) },
    on: { power: (c, a, n, g) => g + rollCall(c, a, n) },
  },
});

export const raw = part({
  id: "raw", name: "Raw", family: "grown", rarity: "common", looks: "spine", grip: 2, places: 1, n: { each: 2 },
  text: "+{each} grip for each open wound.",
  job: "stronger the worse she looks",
  now: { text: "+{sum} now.", n: (c, _, n) => ({ sum: n.each * c.openWounds().length }) },
  on: { power: (c, _, n, g) => g + n.each * c.openWounds().length },
  own: {
    name: "Tender", text: "Wounds that a hand is on count too.",
    now: { text: "+{sum} now.", n: (c, _, n) => ({ sum: n.each * wounded(c).length }) },
    on: { power: (c, _, n, g) => g + n.each * wounded(c).length },
  },
  metal: {
    name: "Salt", text: "Whenever a wound opens, it squeezes at once.",
    // The whole wound is this hit: there was none before.
    on: { wounded: (c, a, _, rib, x) => { if (a.on !== null && woundAt(c, rib) === x) c.squeeze(a); } },
  },
});

const ITCH = 2;
export const itchyPalm = part({
  id: "itchyPalm", name: "Itchy Palm", family: "grown", rarity: "common", looks: "arm", grip: ITCH, places: 1, n: { more: 2, other: 1 },
  text: "Lets go: +{more} grip for this fight.",
  job: "gets better at every goodbye",
  on: { letGo: (c, a, n) => c.plus(a, n.more) },
  own: {
    name: "Catching", text: "While it holds, +{other} grip for this fight whenever another hand lets go.",
    on: { otherLetGo: (c, a, n) => { if (a.on !== null) c.plus(a, n.other); } },
  },
  metal: {
    name: "Scratch", text: "Lets go of a foe: hurts it by its grip.",
    on: {
      letGo: (c, a, n, l) => {
        c.plus(a, n.more);
        const f = c.foe(l.id);
        // One that slipped has no grip left: it counts as what it comes back with.
        if (f) c.hurt(f, l.why === "slip" ? ITCH + a.plus : a.grip, a);
      },
    },
  },
});

/** Hands that have let go this turn. */
const letGos = (c: C): number => c.s.now.let;
export const whip = part({
  id: "whip", name: "Whip", family: "grown", rarity: "common", looks: "tongue", grip: 2, places: 1, n: { x: 4, more: 4, pull: 2 },
  text: "Lets go: {x} to every foe.",
  job: "hurts all of them for an opened hand",
  on: { letGo: (c, a, n) => { for (const f of [...c.s.foes]) c.hurt(f, n.x, a); } },
  own: {
    name: "Crack", text: "{more} more for each hand that let go before it this turn.",
    now: { text: "{sum} now.", n: (c, _, n) => ({ sum: n.x + n.more * letGos(c) }) },
    // Its own letting go is counted by now.
    on: { letGo: (c, a, n) => { const x = n.x + n.more * (letGos(c) - 1); for (const f of [...c.s.foes]) c.hurt(f, x, a); } },
  },
  metal: {
    name: "Lash", text: "Every foe it hurts loses {pull} pull.",
    on: { letGo: (c, a, n) => { for (const f of [...c.s.foes]) if (c.hurt(f, n.x, a) > 0 && c.foe(f.id)) c.pull(f, -Math.max(0, Math.min(n.pull, f.pull - 1))); } },
  },
});

/** What it has for the hands that let go this turn, but for those it has made its own. */
const riddance = (c: C, a: Hand, n: { readonly each: number }): number => n.each * (letGos(c) - (a.memo["turn"] === c.s.turn ? Number(a.memo["took"]) : 0));
export const goodRiddance = part({
  id: "goodRiddance", name: "Good Riddance", family: "grown", rarity: "common", looks: "fan", grip: 1, places: 1, n: { each: 3 },
  text: "+{each} grip for each hand that has let go this turn.",
  job: "emptying hands is how to fill one",
  now: { text: "+{sum} now.", n: (c, a, n) => ({ sum: riddance(c, a, n) }) },
  on: { power: (c, a, n, g) => g + riddance(c, a, n) },
  own: {
    name: "Clean Break", text: "Grabs: that grip is its own.",
    on: {
      grab: (c, a, n) => {
        c.grip(a, riddance(c, a, n));
        c.memo(a, "turn", c.s.turn);
        c.memo(a, "took", letGos(c));
      },
    },
  },
  metal: { name: "Slam", text: "What it throws is larger by that grip.", on: { weight: (c, _, n, w) => w + n.each * letGos(c) } },
});

/** Whether a wound grew by a hit from outside: not by her own hands. */
const fromOutside = (by: string): boolean => by !== "self" && by[0] !== "a";
export const cork = part({
  id: "cork", name: "Cork", family: "grown", rarity: "common", looks: "gland", grip: 2, places: 1, n: { loss: 1 },
  text: "A wound it holds neither bleeds nor closes. It tires only when that rib is hit.",
  job: "keeps a wound for later",
  on: {
    work: (_c, _a, _n, id) => (isWound(id) ? 0 : undefined),
    closes: () => 0,
    bleeds: () => 0,
    tire: (_c, a, _n, t) => (isWound(a.on) ? 0 : t),
    wounded: (c, a, n, rib, _x, by) => { if (c.held(a).includes(`w${rib}`) && fromOutside(by)) c.grip(a, -n.loss); },
  },
  own: {
    name: "Vintage", text: "The wound under it grows by half each turn.",
    on: { work: (c, a, _, id) => { if (!isWound(id)) return; c.wound(ribOf(id), Math.ceil(woundAt(c, ribOf(id)) / 2), a.id); return 0; } },
  },
  metal: {
    name: "Drain", text: "The wounds on both sides drain into it.",
    on: {
      work: (c, a, _, id) => {
        if (!isWound(id)) return;
        for (const side of [ribOf(id) - 1, ribOf(id) + 1]) {
          const x = woundAt(c, side);
          if (x <= 0 || corked(c, side)) continue;
          c.close(side, x);
          c.wound(ribOf(id), x, a.id);
        }
        return 0;
      },
    },
  },
});

/** Ends of turns that stand for "for good". */
const FOR_GOOD = 999;
/** Takes up to `g` of a foe's pull, leaving `least`. Answers what it took. */
const loosen = (c: C, id: string, g: number, least: number): number => {
  const f = c.foe(id);
  const x = f ? Math.max(0, Math.min(g, f.pull - least)) : 0;
  if (f && x > 0) c.pull(f, -x);
  return x;
};
export const hug = part({
  id: "hug", name: "Hug", family: "grown", rarity: "common", looks: "arm", grip: 3, places: 1, n: { least: 1 },
  text: "Squeezes a foe's pull, not its hull. It stays off.",
  job: "makes a foe easier for everybody",
  on: { work: (c, _, n, id, g) => { if (!c.foe(id)) return; loosen(c, id, g, n.least); return 0; } },
  own: {
    name: "Smother", text: "At no pull left, the foe is caught without a hand.",
    on: {
      work: (c, _a, _n, id, g) => {
        const f = c.foe(id);
        if (!f) return;
        loosen(c, id, g, 0);
        if (f.pull <= 0) c.keep(f, FOR_GOOD);
        return 0;
      },
    },
  },
  metal: {
    name: "Headlock", text: "Its shots are smaller by as much.",
    on: { work: (c, _, n, id, g) => { const f = c.foe(id); if (!f) return; c.weaken(f, loosen(c, id, g, n.least)); return 0; } },
  },
});

/** Keeps a foe caught `turns` more. One it slipped from has had this end of turn already. */
const stays = (c: C, l: Let, turns: number): void => { const f = c.foe(l.id); if (f) c.keep(f, turns + (l.why === "slip" ? 1 : 0)); };
export const holdStill = part({
  id: "holdStill", name: "Hold Still", family: "grown", rarity: "common", looks: "arm", grip: 3, places: 1, n: { turns: 1 },
  text: "A caught foe it lets go of stays caught one more turn.",
  job: "one hand keeps two foes quiet, turn about",
  on: { letGo: (c, _, n, l) => { if (l.caught) stays(c, l, n.turns); } },
  own: {
    name: "Do As You're Told", text: "It stays caught as many turns as this hand held it.",
    on: {
      grab: (c, a) => c.memo(a, "held", 0),
      after: (c, a) => { if (a.on !== null) c.memo(a, "held", a.turns + 1); },
      letGo: (c, a, n, l) => { if (l.caught) stays(c, l, Math.max(n.turns, Number(a.memo["held"] ?? 0))); },
    },
  },
  metal: { name: "Frisk", text: "It need not have been caught.", on: { letGo: (c, _, n, l) => stays(c, l, n.turns) } },
});

const PINKIE = 2;
export const pinkie = part({
  id: "pinkie", name: "Pinkie", family: "grown", rarity: "common", looks: "nerve", grip: PINKIE, places: 1, n: { holding: 0 },
  text: "Takes no place while it holds.",
  job: "a hand beyond the count",
  on: { places: (_c, a, n, p) => (a.on !== null ? n.holding : p) },
  own: {
    name: "Litter", text: "Each turn it holds, another Pinkie comes into the deck.",
    on: { after: (c, a) => { if (a.on !== null) c.born("pinkie", { way: "own", lies: "deck" }); } },
  },
  metal: {
    name: "Stays Out", text: "It takes no place empty either, and stays.",
    on: {
      places: (_c, _a, n) => n.holding,
      stays: () => true,
      turn: (c, a) => { if (a.on === null) c.grip(a, Math.max(0, PINKIE + a.plus - a.grip)); },
    },
  },
});

/** What it let go of goes on her back, if `size` says how large. */
const putBack = (c: C, l: Let, size: (x: SeenThing) => number | null): void => {
  const x = c.thing(l.id);
  const n = x && l.last && (l.why === "drop" || l.why === "slip" || l.why === "made") ? size(x) : null;
  if (!x || n === null) return;
  c.grow(x, n - x.n);
  c.stow(x);
};
export const pouch = part({
  id: "pouch", name: "Pouch", family: "grown", rarity: "common", looks: "maw", grip: 1, places: 1, n: { whole: 7 },
  text: "Lets go of a container: it is on her back again, whole.",
  job: "the only letting go that mends",
  on: { letGo: (c, _, n, l) => putBack(c, l, (x) => (x.kind === "crate" ? n.whole : null)) },
  own: {
    name: "Deep Pocket", text: "A wreck too. It pays when the fight ends.",
    on: { letGo: (c, _, n, l) => putBack(c, l, (x) => (x.kind === "crate" ? n.whole : x.kind === "wreck" ? x.n : null)) },
  },
  metal: {
    name: "Packed Tight", text: "What has grown goes back as large as it is.",
    on: { letGo: (c, _, n, l) => putBack(c, l, (x) => (x.kind === "crate" ? Math.max(n.whole, x.n) : null)) },
  },
});

/** Whether `b` hangs from `a`: in it, or in a hand that hangs from it. */
const hangs = (c: C, a: Hand, b: Hand): boolean => c.held(a).some((id) => { const h = c.hand(id); return h !== undefined && (h.id === b.id || hangs(c, h, b)); });
export const mother = part({
  id: "mother", name: "Mother", family: "grown", rarity: "common", looks: "arm", grip: 2, places: 1, n: { x: 2 },
  text: "A hand it holds has {x:times} the grip.",
  job: "multiplies one hand",
  on: { lend: (c, a, n, g, b) => (c.held(a).includes(b.id) ? g * n.x : g) },
  own: { name: "Grandmother", text: "So has every hand which that hand holds.", on: { lend: (c, a, n, g, b) => (hangs(c, a, b) ? g * n.x : g) } },
  metal: {
    name: "Weaned", text: "Lets go: that hand keeps it.",
    on: { letGo: (c, _, n, l) => { const b = c.hand(l.id); if (b && b.on !== null) c.grip(b, b.grip * (n.x - 1)); } },
  },
});

export const handMeDown = part({
  id: "handMeDown", name: "Hand-Me-Down", family: "grown", rarity: "common", looks: "tongue", grip: 2, places: 1, n: { hands: 1 },
  text: "Takes from another hand: a new hand comes.",
  job: "changes a tired hand for a fresh one",
  on: { passed: (c, _, n) => { c.draw(n.hands); } },
  own: {
    name: "Grows Into It", text: "What it takes grows by the giver's grip.",
    on: {
      passed: (c, a, n, id, from) => {
        const x = c.thing(id);
        const f = c.foe(id);
        if (x) c.grow(x, from.grip, a.id);
        else if (f) c.hurt(f, from.grip, a);
        else if (isWound(id)) c.close(ribOf(id), from.grip);
        c.draw(n.hands);
      },
    },
  },
  metal: { name: "Hand and All", text: "It takes the giver's grip as well.", on: { passed: (c, a, n, _, from) => { c.grip(a, from.grip); c.draw(n.hands); } } },
});

const GROWS = 5;
const TIMES = 2;
export const greenThumb = part({
  id: "greenThumb", name: "Green Thumb", family: "grown", rarity: "common", looks: "gland", grip: 3, places: 1, n: { x: GROWS, gain: 2, times: TIMES, second: GROWS * TIMES, third: GROWS * TIMES * TIMES },
  text: "A thing it holds grows by {x} a turn.",
  job: "the plain way to a big thing",
  on: { work: (c, a, n, id) => { const x = c.thing(id); if (x) c.grow(x, n.x, a.id); } },
  own: {
    name: "Bring On", text: "A hand it holds gains {gain} grip a turn.",
    on: { after: (c, a, n) => { for (const id of c.held(a)) { const b = c.hand(id); if (b) c.grip(b, n.gain); } } },
  },
  metal: {
    name: "Hothouse", text: "It grows by {times:times} as much each turn: {x}, {second}, {third}.",
    now: { text: "{sum} this turn.", n: (_, a, n) => ({ sum: n.x * n.times ** a.turns }) },
    on: { work: (c, a, n, id) => { const x = c.thing(id); if (x) c.grow(x, n.x * n.times ** a.turns, a.id); } },
  },
});
