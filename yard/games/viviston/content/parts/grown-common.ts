// What she sets out with, and the common parts she grows. The words and the exact rules: section A of the pool.

import { part } from "../../fight/types.ts";
import { type C, type Hand, NEVER, type SeenFoe } from "../../fight/types.ts";
import { passes } from "./blows.ts";
import { lids } from "./lid.ts";

// A part can grow both ways, and then a hook that both ways change is called for each. So where the ways bend the same
// moment, the moment is the part's own and the ways change only its numbers.

const isWound = (id: string | null): id is string => id !== null && id[0] === "w";
const ribOf = (id: string): number => Number(id.slice(1));
const woundAt = (c: C, rib: number): number => c.s.wounds[rib]?.n ?? 0;
/** Ribs that have a wound. */
const wounded = (c: C): number[] => c.s.wounds.flatMap((w, rib) => (w.n > 0 ? [rib] : []));
/** Takes up to `g` of a foe's pull, leaving `least`. Answers what it took. */
const loosen = (c: C, id: string, g: number, least: number): number => {
  const f = c.foe(id);
  const x = f ? Math.max(0, Math.min(g, f.pull - least)) : 0;
  if (f && x > 0) c.pull(f, -x);
  return x;
};
const corked = (c: C, rib: number): boolean => c.holders(`w${rib}`).some((a) => [a, ...a.learned].some((l) => l.card === "cork"));

// ---------------------------------------------------------------------------
// The deck she sets out with: Palm x5, Seam x2, Sling x2, Great Arm x1.

// Paired is two: each of five Palms had a grip for every other one, wherever they lay, and that was the best plan of every run (asked for so, 2026-12-24).
/** The one other Palm that holds the ship `on` beside this one; none if there are more. */
const twin = (c: C, a: Hand, on: string | null): Hand | undefined => {
  const others = c.foe(on) === undefined || on === null ? [] : c.holders(on).filter((b) => b.card === "palm" && b.id !== a.id);
  return others.length === 1 ? others[0] : undefined;
};
export const palm = part({
  id: "palm", name: "Palm", family: "start", rarity: "starter", looks: "arm", grip: 3, places: 1, n: { x: 2, hit: 3 },
  text: "",
  job: "the plain hand everything is measured by",
  own: {
    name: "Paired", text: "While exactly one other Palm holds the same ship, both have +{x} grip.",
    on: {
      power: (c, a, n, g, on) => (twin(c, a, on) ? g + n.x : g),
      // Two that are both Paired are still one pair.
      lend: (c, a, n, g, b, on) => (b.card === "palm" && b.way !== "own" && b.way !== "both" && twin(c, b, on)?.id === a.id ? g + n.x : g),
    },
  },
  metal: {
    name: "Palm Heel", text: "Can hit a ship for {hit:times} its grip instead of holding it.",
    on: { strike: (c, a, n, id) => { const f = c.foe(id); if (f) c.hurt(f, c.power(a) * n.hit, a); } },
  },
});

export const seam = part({
  id: "seam", name: "Suture", family: "start", rarity: "starter", looks: "gland", grip: 2, places: 1, n: { x: 3 },
  text: "On a wound it has {x:times} its grip.",
  job: "shuts wounds, badly at anything else",
  on: { power: (_c, _a, n, g, on) => (isWound(on) ? g * n.x : g) },
  own: {
    name: "Long Suture", grip: 3, text: "It closes every other wound by its plain grip as well.",
    on: { work: (c, a, _, id) => { if (isWound(id)) for (const rib of wounded(c)) if (`w${rib}` !== id) c.close(rib, a.grip); } },
  },
  metal: {
    name: "Drawn Across", text: "The ship with the least hull loses as much as this closes of a wound.",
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
  id: "sling", name: "Sling", family: "start", rarity: "starter", looks: "nerve", grip: 2, places: 1, n: {},
  text: "Can throw a container, wreck or missile in the turn it grabs it.",
  job: "the only quick throw",
  on: { again: (c, _a, _n, id) => c.thing(id) !== undefined },
  own: {
    name: "Double Cast", grip: 3, text: "Can grab and throw a second time each turn.",
    on: {
      threw: (c, a) => {
        if (a.memo["threw"] === c.s.turn) return;
        c.memo(a, "threw", c.s.turn);
        c.again(a);
      },
    },
  },
  metal: {
    name: "Quick Release", text: "Can throw a ship in the turn it is caught.",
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
  own: { name: "Locked Elbow", text: "Takes one place once it has held on for a turn.", on: { places: (_c, a, n, p) => (a.on !== null && a.turns >= 1 ? n.less : p) } },
  metal: { name: "Wring", grip: 8, text: "When it grabs a ship, it squeezes it at once, and again as the turn ends.", on: { grab: (c, a, _, id) => { if (c.foe(id)) c.squeeze(a); } } },
});

// ---------------------------------------------------------------------------
// Grown commons.

/** All that is aimed at a rib as things stand: what the foes show, drawn there by a hand or not, but for those who are caught, and what is in the air above it. */
const aimedAt = (c: C, rib: number): number => {
  let sum = 0;
  for (const f of c.s.foes) {
    if (c.caught(f)) continue;
    for (const act of f.acts) {
      const friend = act.if === undefined ? undefined : c.foe(act.if);
      if (act.rib !== undefined && (act.rib === null ? c.drawnTo(f) : c.aimedAt(act.rib, f)) === rib && act.n !== undefined && (act.if === undefined || (friend && !c.caught(friend)))) sum += act.n;
    }
  }
  for (const x of c.s.things) if (x.land === rib) sum += x.n;
  return sum;
};
/** All that is aimed at this bay, and with `wide` at the one on each side. */
const grown = (c: C, rib: number, wide: number): number => c.s.wounds.reduce((n, _, r) => (Math.abs(r - rib) <= wide ? n + aimedAt(c, r) : n), 0);
export const thickSkin = part({
  id: "thickSkin", name: "Armor Gland", family: "grown", rarity: "common", looks: "plate", grip: 3, places: 1, n: { wide: 0 },
  // As large as what comes, and nothing where nothing comes (asked for so, 2026-12-24).
  text: "Can grab an unguarded bay: a plate grows there, as large as all blows aimed at that bay.",
  job: "makes a plate, or a throw, out of what is aimed at you",
  on: {
    canGrab: (c, _a, n, id) => (id[0] === "r" ? c.front(ribOf(id)) === undefined && grown(c, ribOf(id), n.wide) > 0 : undefined),
    grab: (c, a, n, id) => { if (id[0] === "r") c.guard(ribOf(id), grown(c, ribOf(id), n.wide), { in: a }); },
  },
  own: {
    name: "Scar Plate", grip: 4, text: "A wound that closes in this hand becomes a plate of its size.",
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
    name: "Fitted Plate", n: { wide: 1 }, text: "It covers the bays on both sides, too, and grows by the blows there.",
    on: { covers: (c, _a, _n, id, rib) => { const x = c.thing(id); return x?.kind === "plate" && x.rib !== null && Math.abs(x.rib - rib) === 1; } },
  },
});

const otherHolds = (c: C, a: Hand): readonly Hand[] => c.s.arms.filter((b) => b.id !== a.id && b.on !== null);
const crates = (c: C): number => c.back().filter((x) => x.kind === "crate").length;
/** What the hands that hold and take no place give it; those on what it holds; and what lies in her bays. */
const beside = (c: C, a: Hand, n: { readonly each: number }): number => n.each * otherHolds(c, a).filter((b) => c.placesOf(b) === 0).length;
const joined = (c: C, a: Hand, n: { readonly same: number }, on: string | null): number => (on === null ? 0 : n.same * otherHolds(c, a).filter((b) => c.held(b).includes(on)).length);
const laden = (c: C, n: { readonly stock: number; readonly crates: number; readonly wreck: number }): number =>
  n.stock * Math.floor(crates(c) / n.crates) + n.wreck * c.s.things.filter((x) => x.kind === "wreck" && x.home !== null).length;
/** The parts whose hands hold without taking a place, or make another hand do so. */
const PLACELESS = ["pinkie", "phantomLimb", "milkTeeth", "inTow", "hatStand"];
const hasPlaceless = (c: C, a: Hand): boolean => c.hers().some((x) => x.id !== a.id && PLACELESS.includes(x.card));
export const everybodyPull = part({
  id: "everybodyPull", name: "Shared Tendon", family: "grown", rarity: "common", looks: "rib", grip: 1, places: 1, n: { each: 4, same: 2, stock: 1, crates: 2, wreck: 4 },
  // By the hands that take no place: every other one made it good on any ship (asked for so, 2026-12-24).
  // Which hands it means is said by one of them (asked for so, 2026-12-24).
  text: "+{each} grip for each other hand that holds without taking a place, like a Slender Hand. It still lets go when its own grip runs out.",
  job: "the hand that is worth what hangs beside the others", about: PLACELESS,
  now: { text: "+{sum} now.", n: (c, a, n) => (hasPlaceless(c, a) || beside(c, a, n) > 0 ? { sum: beside(c, a, n) } : null), or: "You have no such hand." },
  on: { power: (c, a, n, g) => g + beside(c, a, n) },
  own: {
    name: "Paired Tendon", text: "+{same} grip for each other hand on what this one holds, too.",
    // Its own, so that grown both ways it has this and the next.
    now: { text: "+{sum} now.", n: (c, a, n) => ({ sum: beside(c, a, n) + joined(c, a, n, a.on) + (a.way === "both" ? laden(c, n) : 0) }) },
    on: { power: (c, a, n, g, on) => g + beside(c, a, n) + joined(c, a, n, on) },
  },
  metal: {
    // As strong as her bays are full (asked for so, 2026-12-23).
    name: "Full Harness", text: "Instead: +{stock} grip for every {crates:word} containers in your bays, and +{wreck} for each wreck there. It still lets go when its own grip runs out.",
    now: { text: "+{sum} now.", n: (c, _a, n) => ({ sum: laden(c, n) }) },
    on: { power: (c, _a, n, g) => g + laden(c, n) },
  },
});

export const raw = part({
  id: "raw", name: "Pain Reflex", family: "grown", rarity: "common", looks: "spine", grip: 1, places: 1, n: { each: 5 },
  text: "+{each} grip for each wound no hand is on.",
  job: "stronger the worse you look",
  now: { text: "+{sum} now.", n: (c, _, n) => ({ sum: n.each * c.openWounds().length }) },
  on: { power: (c, _, n, g) => g + n.each * c.openWounds().length },
  own: {
    name: "Tender", grip: 2, text: "+{each} grip for each wound that a hand is on, too.",
    now: { text: "+{sum} now.", n: (c, _, n) => ({ sum: n.each * wounded(c).length }) },
    on: { power: (c, _, n, g) => g + n.each * wounded(c).length },
  },
  metal: {
    name: "Flinch", grip: 5, text: "Whenever a wound opens, it squeezes at once.",
    // The whole wound is this hit: there was none before.
    on: { wounded: (c, a, _, rib, x) => { if (a.on !== null && woundAt(c, rib) === x) c.squeeze(a); } },
  },
});

export const itchyPalm = part({
  id: "itchyPalm", name: "Training Fiber", family: "grown", rarity: "common", looks: "arm", grip: 1, places: 1, n: { more: 4, stows: 3 },
  text: "Each time it lets go, for any reason, its full grip is {more} larger for this fight.",
  job: "gets better at every goodbye",
  on: { letGo: (c, a, n) => c.plus(a, n.more) },
  own: {
    // What a hand gives by opening costs her nothing; stowing is what it learns from now (asked for so, 2026-12-23).
    name: "Loading Fiber", text: "While it's out, each stowing gives it +{stows} grip this fight.",
    on: { stowed: (c, a, n) => c.plus(a, n.stows), otherStowed: (c, a, n) => c.plus(a, n.stows) },
  },
  metal: {
    name: "Raking Release", text: "Its grip, now larger, hurts that ship.",
    on: {
      letGo: (c, a, n, l) => {
        c.plus(a, n.more);
        const f = c.foe(l.id);
        // One that slipped has no grip left: it counts as what it comes back with.
        if (f) c.hurt(f, l.why === "slip" ? c.part(a.card).grip + a.plus : a.grip, a);
      },
    },
  },
  // One after the other, "now larger" would be said of the stowing.
  both: "Each time it lets go, for any reason, its full grip is {more} larger for this fight. Its grip, now larger, hurts that ship. While it's out, each stowing gives it +{stows} grip this fight.",
});

/** Hands that have let go this turn. */
const letGos = (c: C): number => c.s.now.let;
export const whip = part({
  id: "whip", name: "Sweeping Lash", family: "grown", rarity: "common", looks: "tongue", grip: 2, places: 1, n: { x: 2, more: 0, pull: 0 },
  // By every hand of the whole fight, where it was a fixed small number: the more hands have opened, the harder it is. Two for each, for with one it saved little however it was played (asked for so, 2026-12-24).
  text: "When it lets go, for any reason, every ship is hurt by {x} for each hand that has let go in this fight.",
  job: "hurts all of them for every opened hand",
  now: { text: "{sum} now.", n: (c, a, n) => (a.on === null ? null : { sum: n.x * ((c.s.lets ?? 0) + 1) + n.more * letGos(c) }) },
  on: {
    letGo: (c, a, n) => {
      // Its own letting go is counted by now.
      const x = n.x * (c.s.lets ?? 1) + n.more * (letGos(c) - 1);
      for (const f of [...c.s.foes]) if (c.hurt(f, x, a) > 0 && c.foe(f.id)) loosen(c, f.id, n.pull, 1);
    },
  },
  own: { name: "Gathering Lash", n: { more: 2 }, text: "{more} more for each hand that let go before it this turn." },
  metal: { name: "Cuts Thrust", n: { pull: 2 }, text: "Every ship it hurts takes {pull} less grip to catch." },
});

/** What it has for the hands that let go this turn, but for those it has made its own. */
const further = (let_: number): number => Math.max(0, let_ - 1);
const riddance = (c: C, a: Hand, n: { readonly each: number }): number => n.each * (further(letGos(c)) - (a.memo["turn"] === c.s.turn ? further(Number(a.memo["took"])) : 0));
export const goodRiddance = part({
  id: "goodRiddance", name: "Good Riddance", family: "grown", rarity: "common", looks: "fan", grip: 1, places: 1, n: { each: 6 },
  // Not for the first: one hand lets go on any ship in any turn (asked for so, 2026-12-24).
  text: "+{each} grip this turn for each hand that lets go after the first, for any reason.",
  job: "emptying hands is how to fill one",
  now: { text: "+{sum} now.", n: (c, a, n) => ({ sum: riddance(c, a, n) }) },
  on: { power: (c, a, n, g) => g + riddance(c, a, n) },
  own: {
    name: "Kept Strength", grip: 2, text: "When it grabs, it keeps the grip it has gained.",
    on: {
      grab: (c, a, n) => {
        c.grip(a, riddance(c, a, n));
        c.memo(a, "turn", c.s.turn);
        c.memo(a, "took", letGos(c));
      },
    },
  },
  metal: { name: "Recoil", grip: 2, text: "Its throws hurt {each} more for each of those hands.", on: { adds: (c, _, n) => n.each * further(letGos(c)) } },
});

export const softSpot = part({
  id: "softSpot", name: "Soft Hull", family: "grown", rarity: "common", looks: "gland", grip: 2, places: 1, n: { more: 1 },
  text: "While it holds, a blunt blow takes no blood: it opens a wound of half its size.",
  job: "makes of a hammer's blow what your hands can still close, throw or use",
  // What it holds as the first of a turn's blows comes may break by that one: the others are halved too, or their order would decide, which nobody sees.
  on: { after: (c, a) => { if (a.on !== null) c.memo(a, "holds", c.s.turn); }, bruises: (c, a, _n, x) => (a.on === null && a.memo["holds"] !== c.s.turn ? 0 : Math.ceil(x / 2)) },
  own: {
    name: "Wide Awake", grip: 3, text: "Each turn it does so, {more:word} more new hand comes next turn.",
    on: { bruised: (c, a, n) => { if (a.memo["woken"] === c.s.turn) return; c.memo(a, "woken", c.s.turn); c.more(n.more, a.id); } },
  },
  metal: {
    name: "Shared Bruise", grip: 3, text: "The ship that struck bleeds as much a turn while no hand is on it.",
    on: { bruised: (c, _a, _n, x, _rib, by) => { const f = c.foe(by); if (f) c.bleedFoe(f, x); } },
  },
});

/** Whether a wound grew by a hit from outside: not by her own hands. */
const fromOutside = (by: string): boolean => by !== "self" && by[0] !== "a";
export const cork = part({
  id: "cork", name: "Clot", family: "grown", rarity: "common", looks: "gland", grip: 2, places: 1, n: { loss: 1, wound: 1 },
  text: "Can grab an unguarded bay: opens a wound of {wound}. A wound it holds neither bleeds nor closes. This hand loses grip only when that bay is struck.",
  job: "keeps a wound for later",
  on: {
    // So she can let a blow in on purpose, where it does not bleed.
    canGrab: (c, _a, _n, id) => (id[0] === "r" && c.front(ribOf(id)) === undefined ? true : undefined),
    grab: (c, a, n, id) => {
      if (id[0] !== "r") return;
      const [rib, w] = [ribOf(id), c.s.wounds[ribOf(id)]];
      if (w && w.n > 0) return c.give(a, `w${rib}`);
      c.wound(rib, n.wound, a.id);
      c.give(a, `w${rib}`);
    },
    work: (_c, _a, _n, id) => (isWound(id) ? 0 : undefined),
    closes: () => 0,
    bleeds: () => 0,
    tire: (_c, a, _n, t) => (isWound(a.on) ? 0 : t),
    wounded: (c, a, n, rib, _x, by) => { if (c.held(a).includes(`w${rib}`) && fromOutside(by)) c.grip(a, -n.loss); },
  },
  own: {
    name: "Swelling Clot", grip: 3, text: "That wound grows by half each turn.",
    on: { work: (c, a, _, id) => { if (!isWound(id)) return; c.wound(ribOf(id), Math.ceil(woundAt(c, ribOf(id)) / 2), a.id); return 0; } },
  },
  metal: {
    name: "Drain", grip: 3, text: "The wounds in the bays to both sides drain into that one.",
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
export const hug = part({
  id: "hug", name: "Engine Choke", family: "grown", rarity: "common", looks: "arm", grip: 3, places: 1, n: { least: 1, shots: 0 },
  text: "Its squeeze takes no hull off a ship, but makes it that much easier to catch, for good.",
  job: "makes a foe easier for everybody",
  on: {
    work: (c, a, n, id, g) => {
      const f = c.foe(id);
      if (!f) return;
      const took = loosen(c, id, g, n.least);
      if (n.shots * took > 0) c.weaken(f, n.shots * took);
      if (n.least > 0 || f.pull > 0) return 0;
      // What is no hull does not break: that one stays caught, or whoever Appeal still had to let out would never come.
      if (c.hulled(f)) c.breakFoe(f, a);
      else c.keep(f, FOR_GOOD);
      return 0;
    },
  },
  own: { name: "Full Stall", grip: 5, n: { least: 0 }, text: "A ship that takes {least} grip to catch breaks." },
  metal: { name: "Smothered Blows", n: { shots: 1 }, text: "Every blow of that ship gets smaller by as much, too." },
});

const MIDDLE = 2;
/** The hand whose Keel Clamp halves the pull of this ship, the first where there are several, so that it is halved once; undefined: none does. A pull of `NEVER` is no number, and has no half. */
const halver = (c: C, f: SeenFoe): Hand | undefined => (f.rib === null || f.pull >= NEVER ? undefined : c.s.arms.find((a) => a.on !== null && [a, ...a.learned].some((l) => l.card === "breastbone" && Math.abs(f.rib! - MIDDLE) <= (l.way === "own" || l.way === "both" ? 1 : 0))));
/** By the ship's own pull and not as it is asked for, which would ask this again. */
const halved = (pull: number): number => Math.ceil(pull / 2);
export const breastbone = part({
  id: "breastbone", name: "Keel Clamp", family: "grown", rarity: "common", looks: "arm", grip: 3, places: 1, n: { wide: 0 },
  text: "While it holds, ships at your middle bay take half the grip to catch.",
  job: "keeps a ship cheaply, in one bay",
  seat: {
    bays: (c, _a, n) => c.s.wounds.flatMap((_, rib) => (Math.abs(rib - MIDDLE) <= n.wide ? [rib] : [])), text: "Grip {is} catches, not {was}",
    n: (c, a, _n, id) => { const f = c.foe(id), is = f === undefined || halver(c, f)?.id !== a.id ? null : c.pullOf(f); return f === undefined || is === null || is >= f.pull ? null : { was: f.pull, is }; },
  },
  on: {
    pull: (c, a, _n, p, f) => (halver(c, f)?.id === a.id ? halved(p) : p),
    // The ship this hand holds is brought there before it is caught, for half its pull was no help in catching it: the bay asked for the whole first (asked for so, 2026-12-24).
    stands: (c, _a, n, id, rib) => Math.abs(rib - MIDDLE) <= n.wide && c.foe(id) !== undefined,
    stop: (c, _a, _n, h) => { if (passes(c, h)) { h.loss = 0; h.through = h.n; } },
  },
  own: { name: "Wide Clamp", grip: 4, n: { wide: 1 }, text: "The bays beside it do the same." },
  metal: {
    name: "Deep Keel", grip: 4, text: "This hand gains the other half as grip.",
    now: { text: "+{sum} now.", n: (c, a) => ({ sum: a.on === null ? 0 : c.s.foes.reduce((sum, f) => sum + (halver(c, f) === undefined ? 0 : f.pull - halved(f.pull)), 0) }) },
    on: { power: (c, _a, _n, g, on) => (on === null ? g : c.s.foes.reduce((sum, f) => sum + (halver(c, f) === undefined ? 0 : f.pull - halved(f.pull)), g)) },
  },
});

export const holdStill = part({
  id: "holdStill", name: "Numbing Palm", family: "grown", rarity: "common", looks: "arm", grip: 3, places: 1, n: { turns: 1, still: 0 },
  text: "A caught ship it lets go of, even at once, stays caught this turn and the next.",
  job: "one hand keeps two foes quiet, turn about",
  on: {
    letGo: (c, a, n, l) => {
      const f = c.foe(l.id);
      if (!f) return;
      if (!l.caught) {
        // Slipping, it lets go too late: the ship has struck.
        if (n.still > 0 && l.why !== "slip") {
          c.still(f, n.still);
          c.more(-1, a.id);
        }
        return;
      }
      // This end of a turn, and so many after it. A hand that slips as the turn ends does so before this one is counted.
      c.keep(f, 1 + Math.max(n.turns, Number(a.memo["held"] ?? 0)));
    },
  },
  own: {
    name: "Deep Block", grip: 4, text: "Not only the next, but as many turns as this hand held it.",
    on: {
      grab: (c, a) => c.memo(a, "held", 0),
      after: (c, a) => { if (a.on !== null) c.memo(a, "held", a.turns + 1); },
    },
  },
  // One act stops any ship, so it has the price of the Ship Hook (asked for so, 2026-12-23).
  metal: { name: "Light Block", n: { still: 1 }, text: "A ship it lets go of that was not caught does nothing this turn. One new hand fewer comes then." },
});

export const pinkie = part({
  id: "pinkie", name: "Slender Hand", family: "grown", rarity: "common", looks: "nerve", grip: 2, places: 1, n: { holding: 0 },
  text: "Takes no place while it holds: a full set of hands is drawn beside it.",
  job: "a hand beyond the count",
  on: { places: (_c, a, n, p) => (a.on !== null ? n.holding : p) },
  own: {
    name: "Runners", grip: 3, text: "Each turn it holds, another Slender Hand comes into the deck for this fight.",
    // Of this way only, whatever else its mother has grown: one that also takes no place would double them every turn.
    on: { after: (c, a) => { if (a.on !== null) c.born("pinkie", { way: "own", lies: "deck" }); } },
  },
  metal: {
    name: "Always Outside", text: "It takes no place while empty, either, and stays when the turn ends.",
    on: {
      places: (_c, _a, n) => n.holding,
      stays: () => true,
      turn: (c, a) => { if (a.on === null) c.refresh(a); },
    },
  },
});

export const pouch = part({
  id: "pouch", name: "Pouch", family: "grown", rarity: "common", looks: "maw", grip: 3, places: 1, n: {},
  // Every hand stows in the turn it takes since 2026-12-27, which was all that this one could: now stowing does not cost it its act.
  text: "Once a turn, when it has stowed, it can act again.",
  job: "the hand that clears the deck",
  on: { stowed: (c, a) => { if (a.memo["emptied"] === c.s.turn) return; c.memo(a, "emptied", c.s.turn); c.again(a); } },
  own: { name: "Deep Pouch", grip: 4, text: "When it has stowed, it has its full grip again.", on: { stowed: (c, a) => c.refresh(a) } },
  metal: { name: "Packed Whole", grip: 4, text: "What it stows has its full number again.", on: { stowed: (c, _a, _n, x) => c.grow(x, Math.max(0, c.own(x) - x.n)) } },
});

/** The grip of every hand that hangs on this one: that holds it, or holds one that does. As it stands on them, without what others lend them. */
const hung = (c: C, b: Hand): number => c.holders(b.id).reduce((n, h) => n + h.grip + hung(c, h), 0);
export const mother = part({
  id: "mother", name: "Feeder Artery", family: "grown", rarity: "common", looks: "arm", grip: 2, places: 1, n: { x: 2, last: 1 },
  // The whole chain feeds it, where it was twice one hand's grip: it wants hands on hands. More than once their grip, for on the ship itself they would give it once (asked for so, 2026-12-24).
  text: "Put it on a hand that holds something: that hand has {x:times} the grip of every hand in the chain as well, and only this one loses grip.", gives: "hand",
  job: "a chain of hands grips as one",
  on: { lend: (c, a, n, g, b) => (c.held(a).includes(b.id) ? g + n.x * hung(c, b) : g) },
  own: { name: "Long Artery", grip: 4, text: "Every other hand that is held by one gets the grip of its chain, too.", gives: "anywhere", on: { lend: (c, a, n, g, b) => (b.id !== a.id ? g + n.x * hung(c, b) : g) } },
  metal: {
    name: "Lasting Strength", grip: 4, text: "When it lets go, that hand keeps the grip it had, once a fight.",
    on: {
      letGo: (c, _, n, l) => {
        const b = c.hand(l.id);
        if (!b || b.on === null || b.ever["weaned"]) return;
        c.ever(b, "weaned", 1);
        // One that slips has just squeezed with its last.
        c.grip(b, n.x * (hung(c, b) + (l.why === "slip" ? n.last : l.grip)));
      },
    },
  },
});

export const handMeDown = part({
  id: "handMeDown", name: "Handover Reflex", family: "grown", rarity: "common", looks: "tongue", grip: 3, places: 1, n: { hands: 1, takes: 0 },
  text: "When it takes over what another hand holds, a new hand comes at once, and can act.",
  job: "changes a weak hand for a fresh one",
  on: {
    passed: (c, a, n, _id, from) => {
      c.grip(a, n.takes * from.grip);
      c.draw(n.hands);
    },
  },
  own: {
    name: "Quick Relief", grip: 5, text: "So it is when it stows, once a turn.",
    on: {
      stowed: (c, a, n) => {
        if (a.memo["relieved"] === c.s.turn) return;
        c.memo(a, "relieved", c.s.turn);
        c.draw(n.hands);
      },
    },
  },
  metal: { name: "Added Grip", grip: 5, n: { takes: 1 }, text: "It adds the giver's grip to its own." },
});

const GROWS = 5;
const TIMES = 2;
export const greenThumb = part({
  id: "greenThumb", name: "Growth Gland", family: "grown", rarity: "common", looks: "gland", grip: 3, places: 1, n: { x: GROWS, gain: 2, times: TIMES, second: GROWS * TIMES, third: GROWS * TIMES * TIMES },
  // For each hand on it: a hand alone with it is no better than a Palm (asked for so, 2026-12-24).
  text: "A container, wreck or missile it holds grows by {x} a turn for each hand on it, and no squeeze takes anything off it.",
  job: "many hands make a big thing",
  on: { work: (c, a, n, id) => { const x = c.thing(id); if (x) c.grow(x, n.x * c.holders(id).length, a.id); } },
  own: {
    name: "Muscle Factor", grip: 5, text: "Put it on a hand that holds something: that hand gains {gain} grip a turn, and only this one loses grip.",
    on: { after: (c, a, n) => { for (const id of c.held(a)) { const b = c.hand(id); if (b) c.grip(b, n.gain); } } },
  },
  metal: {
    name: "Runaway Growth", grip: 4, text: "Instead: a container, wreck or missile it holds grows each turn, {times:times} as much each time: {x}, {second}, {third}.",
    now: { text: "{sum} this turn.", n: (_, a, n) => ({ sum: n.x * n.times ** a.turns }) },
    on: { work: (c, a, n, id) => { const x = c.thing(id); if (x) c.grow(x, n.x * n.times ** a.turns, a.id); } },
  },
});

/** The ship it holds, where that stands in front of the bay nearest her head and this hand can do something. */
const ahead = (c: C, a: Hand): SeenFoe | undefined => { const f = c.foe(a.on); return f !== undefined && f.rib === 0 && c.front(0)?.id === f.id && a.stuck === null && a.out <= 0 ? f : undefined; };
/** How many turns in a row it has rammed this ship. */
const runs = (a: Hand, f: SeenFoe): number => (a.memo["rammed"] === f.id ? Number(a.memo["runs"] ?? 0) : 0);
const rams = (c: C, a: Hand, n: { readonly each: number; readonly wreck: number; readonly more: number }, f: SeenFoe): number =>
  crates(c) * (n.each + n.more * runs(a, f)) + n.wreck * c.s.things.filter((x) => x.kind === "wreck" && x.home !== null).length;
export const deadAhead = part({
  id: "deadAhead", name: "Dead Ahead", family: "grown", rarity: "common", looks: "horn", grip: 2, places: 1, n: { each: 1, wreck: 0, more: 0 },
  // A bay and the cargo she has kept: nothing asked where a ship stands. The ship need not be caught: it is rammed, and strikes all the same (asked for so, 2026-12-24).
  text: "Each turn, this hand rams the ship it holds in front of the bay nearest your head: {each} for each container in your bays.",
  job: "a ship at her head is run down by all she carries",
  now: { text: "Rams for {sum} now.", n: (c, a, n) => { const f = ahead(c, a); return f === undefined ? null : { sum: rams(c, a, n, f) }; } },
  seat: { bays: () => [0], text: "Rams for {sum}", n: (c, a, n, id) => { const f = ahead(c, a); return f === undefined || f.id !== id ? null : { sum: rams(c, a, n, f) }; } },
  on: {
    stands: (c, _a, _n, id, rib) => rib === 0 && c.foe(id) !== undefined,
    stop: (c, _a, _n, h) => { if (passes(c, h)) { h.loss = 0; h.through = h.n; } },
    after: (c, a, n) => {
      const f = ahead(c, a);
      if (f === undefined) { if (a.memo["runs"]) c.memo(a, "runs", 0); return; }
      const x = rams(c, a, n, f), was = runs(a, f);
      c.memo(a, "rammed", f.id);
      c.memo(a, "runs", was + 1);
      // It is no squeeze: whoever answers a hurt from outside answers this.
      if (x > 0) c.hurt(f, x, "ram");
    },
    hauled: (c, a, n) => { const f = ahead(c, a), x = f === undefined ? 0 : rams(c, a, n, f); if (f !== undefined && x > 0) c.hurt(f, x, "ram"); },
  },
  own: { name: "Full Load", grip: 3, n: { wreck: 4 }, text: "And {wreck} for each wreck there." },
  metal: { name: "Gathering Way", grip: 3, n: { more: 1 }, text: "Each turn in a row, {more} more for each container." },
});

/** A blow, and the ship it is from. */
type Blow = { readonly by: string; readonly n: number };
/** The bays a hand has laid itself on this turn; as the turn ends, the missiles that come down there; and once the blows have met, whose they were. */
type Gap = { readonly turn: number; readonly bays: readonly number[]; readonly lands?: readonly Blow[]; readonly met?: readonly string[] };
const gapOf = (c: C, a: Hand): Gap | null => { const gap = a.memo["gap"] === undefined ? null : (JSON.parse(String(a.memo["gap"])) as Gap); return gap?.turn === c.s.turn ? gap : null; };
const keep = (c: C, a: Hand, gap: Gap): void => c.memo(a, "gap", JSON.stringify(gap));
/** The bays a hand laid on this one would have: none that another has, and nothing where another lies already. */
const gapAt = (c: C, a: Hand, rib: number, wide: number): readonly number[] => {
  const others = c.s.arms.flatMap((b) => (b.id === a.id ? [] : (gapOf(c, b)?.bays ?? [])));
  return others.includes(rib) ? [] : c.s.wounds.flatMap((_, r) => (Math.abs(r - rib) <= wide && !others.includes(r) ? [r] : []));
};
/** What strikes these bays as this turn ends, by the ships that are there: no blow that still waits, none of a ship that is caught, kept still or under a Heavy Lid. */
const strikesAt = (c: C, bays: readonly number[]): readonly Blow[] =>
  c.s.foes.flatMap((f) => (f.still > 0 ? [] : f.acts.flatMap((act): Blow[] => {
    if ((act.t !== "shot" && act.t !== "blast") || !act.n || (act.in ?? 0) > 0 || (c.stayed(f) && act.always !== true) || c.s.arms.some((a) => lids(c, a, f, act))) return [];
    const friend = act.if === undefined ? undefined : c.foe(act.if);
    if (act.if !== undefined && (friend === undefined || c.stayed(friend))) return [];
    const rib = act.t === "blast" ? (f.rib ?? act.rib) : act.rib === null || act.rib === undefined ? c.drawnTo(f) : c.aimedAt(act.rib, f);
    return rib !== null && rib !== undefined && bays.includes(rib) ? [{ by: f.id, n: act.n }] : [];
  })));
/** The missiles that come down there as this turn ends: each is a blow of the ship that let it go. */
const landsAt = (c: C, bays: readonly number[]): readonly Blow[] => c.s.things.flatMap((x) => (typeof x.land === "number" && x.air <= 0 && bays.includes(x.land) ? [{ by: x.by ?? x.id, n: x.n }] : []));
/** The ships that strike so and are there, as they stand in their row. */
const shipsIn = (c: C, blows: readonly Blow[]): readonly string[] => c.s.foes.filter((f) => blows.some((b) => b.by === f.id)).toSorted((p, q) => p.slot - q.slot).map((f) => f.id);
/** The unguarded bays where a hand laid there would have the blows of two ships or more. */
const meets = (c: C, a: Hand, n: { readonly ships: number; readonly wide: number }, rib: number): boolean => {
  if (c.front(rib) !== undefined) return false;
  const bays = gapAt(c, a, rib, n.wide);
  return shipsIn(c, [...landsAt(c, bays), ...strikesAt(c, bays)]).length >= n.ships;
};
export const falseRib = part({
  id: "falseRib", name: "Swing Gate", family: "grown", rarity: "common", looks: "rib", grip: 3, places: 1, n: { ships: 2, wide: 0, still: 0 },
  // For a bay that is struck twice, where every other answer is for one blow (asked for so, 2026-12-24).
  text: "Can grab an unguarded bay that {ships:word} or more ships strike: they strike each other instead.",
  job: "two blows at one place meet there",
  // Nothing has to stand there: they glow while the hand is pointed at.
  seat: { bays: (c, a, n) => (a.on === null && !a.acted ? c.s.wounds.flatMap((_, rib) => (meets(c, a, n, rib) ? [rib] : [])) : []), text: "", n: () => null },
  on: {
    canGrab: (c, a, n, id) => (id[0] === "r" && meets(c, a, n, ribOf(id)) ? true : undefined),
    grab: (c, a, n, id) => { if (id[0] === "r") keep(c, a, { turn: c.s.turn, bays: gapAt(c, a, ribOf(id), n.wide) }); },
    // A missile is gone by the time its blow is asked about.
    after: (c, a) => { const gap = gapOf(c, a); if (gap !== null) keep(c, a, { ...gap, lands: landsAt(c, gap.bays) }); },
    blanks: (c, a, n, rib, x, by) => {
      const gap = gapOf(c, a);
      if (gap?.lands === undefined || !gap.bays.includes(rib)) return;
      if (gap.met !== undefined) return true;
      // So is a ship that goes off, and it has struck all the same.
      const due = [...gap.lands, ...strikesAt(c, gap.bays)], off = !due.some((b) => b.by === by), blows = off ? [{ by, n: x }, ...due] : due, ships = [...(off && c.foe(by) === undefined ? [by] : []), ...shipsIn(c, blows)];
      if (ships.length < n.ships) return;
      keep(c, a, { ...gap, met: ships });
      // Each is struck by the next one, all at once: who breaks by it has struck too. A missile whose ship is gone hits the first of them.
      c.cross(rib, blows.flatMap((b) => { const f = c.foe(ships[Math.max(0, ships.indexOf(b.by) + ships.length - 1) % ships.length] ?? null); return f ? [{ by: b.by, at: f.id, n: b.n }] : []; }));
      return true;
    },
    // Not before: what else they had for this turn would be lost.
    foesDone: (c, a, n) => { if (n.still > 0) for (const id of gapOf(c, a)?.met ?? []) { const f = c.foe(id); if (f) c.still(f, n.still); } },
  },
  own: { name: "Wide Gap", grip: 4, n: { wide: 1 }, text: "Blows at the bays on both sides meet there, too." },
  metal: { name: "Locked Horns", grip: 4, n: { still: 2 }, text: "Those ships do nothing next turn." },
});
