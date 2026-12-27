// The rare parts that come off wrecks, and the ten parts that have one place of their own (`found.ts` says where). The
// words and the exact rules: sections C3 and C4 of the pool.

import { part } from "../../fight/types.ts";
import type { Act, Broken, C, Card, Hand, Hit, SeenFoe, SeenThing } from "../../fight/types.ts";
import type { Way } from "../../rules/types.ts";
import { meets, passes } from "./blows.ts";
import { comesBack } from "./peoples.ts";

/**
 * Whether a hand has these words, its own or learned. A part whose two ways change the same moment asks this in its one hook,
 * so that a part that has grown both ways does it once.
 */
const has = (a: Hand | Card, card: string, way?: Way): boolean => [a, ...a.learned].some((l) => l.card === card && (way === undefined || l.way === way || l.way === "both"));
const isWound = (id: string): boolean => id[0] === "w";
/** The last fight of a run: nothing comes after it. */
const isLast = (c: C): boolean => c.s.rank === "boss" && c.s.act === 3;
const crates = (c: C): SeenThing[] => c.back().filter((x) => x.kind === "crate");
/** The last container of her fullest bay; of equal ones, the one furthest left. */
const topCrate = (c: C): SeenThing | undefined => {
  const all = crates(c);
  const tall = (x: SeenThing): number => all.filter((y) => y.home === x.home).length;
  const best = all.reduce<SeenThing | undefined>((p, x) => (p && (tall(p) > tall(x) || (tall(p) === tall(x) && (p.home ?? 0) <= (x.home ?? 0))) ? p : x), undefined);
  return all.filter((x) => x.home === best?.home).at(-1);
};

// ---------------------------------------------------------------------------
// Taken rares.

/** What it carries over is not carried again, by it or by another. */
const bridges = (c: C, a: Hand, f: SeenFoe, x: number): void => {
  if (c.s.arms.some((b) => b.memo["carrying"] === 1)) return;
  c.memo(a, "carrying", 1);
  c.hurt(f, x, a);
  c.memo(a, "carrying", 0);
};
/** Foes already being asked about, while one Drawbridge asks after the next. */
const asked = new Set<string>();
export const halfABridge = part({
  id: "halfABridge", name: "Pair Line", family: "taken", rarity: "rare", looks: "cable", grip: 3, places: 1, n: {},
  text: "When the ship it holds is hurt, the next ship to the right is hurt as much.",
  job: "makes two of them one",
  on: { hurtHeld: (c, a, _n, f, x) => { const next = c.nextFoe(f.id, (g) => c.hulled(g)); if (next) bridges(c, a, next, x); } },
  own: { name: "Open Pair", grip: 4, text: "When any other ship is hurt, the ship it holds is hurt as much.", on: { anyHurt: (c, a, _n, f, x) => { const held = c.foe(a.on); if (held && f.id !== a.on) bridges(c, a, held, x); } } },
  metal: {
    name: "Caught Together", grip: 4, text: "When another held ship is caught, the ship it holds is caught, too.",
    on: {
      catches: (c, _a, _n, f) => {
        if (asked.has(f.id)) return false;
        asked.add(f.id);
        try {
          return c.s.foes.some((g) => g.id !== f.id && !asked.has(g.id) && c.holders(g.id).length > 0 && c.caught(g));
        } finally {
          asked.delete(f.id);
        }
      },
    },
  },
});

/** Everything that hangs on a hand: the hands down the chain, nearest first, and what they hold that is no hand. */
const hanging = (c: C, a: Hand): { readonly hands: readonly Hand[]; readonly ends: readonly string[] } => {
  const hands: Hand[] = [];
  const ends: string[] = [];
  const look = (b: Hand): void => {
    for (const id of c.held(b)) {
      const h = c.hand(id);
      if (!h) ends.push(id);
      else if (h.id !== a.id && !hands.includes(h)) {
        hands.push(h);
        look(h);
      }
    }
  };
  look(a);
  return { hands, ends };
};
/** The grip of the hands on it, the number of the things, the hull of a caught foe. */
const heft = (c: C, a: Hand): number => {
  const { hands, ends } = hanging(c, a);
  if (hands.length === 0) return 0;
  const end = (id: string): number => {
    const f = c.foe(id);
    return f ? (c.caught(f) ? f.hull : 0) : (c.thing(id)?.n ?? 0);
  };
  return hands.reduce((sum, h) => sum + c.power(h), 0) + ends.reduce((sum, id) => sum + end(id), 0);
};
const swing = (c: C, a: Hand, to: string, times: number): void => {
  const x = heft(c, a);
  for (let i = 0; i < times; i++) {
    const f = c.foe(to);
    if (f) c.hurt(f, x, a);
  }
};
export const somebodysAnchor = part({
  id: "somebodysAnchor", name: "Chain Flail", family: "taken", rarity: "rare", looks: "cable", grip: 4, places: 1, n: {},
  text: "Put it on a hand that holds something: from the next turn it can throw the whole chain, for its grip and the numbers of what it holds. All comes back.", gives: "hand",
  job: "a chain of hands is a weapon",
  now: { text: "{sum} now.", n: (c, a) => ({ sum: heft(c, a) }) },
  on: {
    uses: (c, a) => {
      const { hands, ends } = hanging(c, a);
      return hands.length > 0 && a.turns >= 1 ? c.s.foes.filter((f) => !ends.includes(f.id) && c.inReach(f)).map((f) => f.id) : [];
    },
    use: (c, a, _n, to) => {
      const { hands } = hanging(c, a);
      swing(c, a, to, has(a, "somebodysAnchor", "own") ? hands.length : 1);
      if (has(a, "somebodysAnchor", "metal") && c.foe(to)) for (const h of [a, ...hands]) c.swap(h, h.on as string, to);
    },
  },
  own: { name: "Swings Again", grip: 5, text: "One more hit for each hand in the chain after the first." },
  metal: { name: "Holds Where It Hits", grip: 5, text: "This hand and the chain then hold that ship." },
});

/** Turns a thing has been held, this one counted. */
/** Doubled for each turn it was held before this one. */
const ticks = (x: SeenThing, n: { readonly x: number; readonly most: number }): number => Math.min(n.most, n.x ** x.held);
export const stillTicking = part({
  id: "stillTicking", name: "Slow Fuse", family: "taken", rarity: "rare", looks: "heart", grip: 2, places: 1, n: { x: 2, most: 8 },
  // It doubles, and lets go sooner: what keeps a hand from tiring makes it (asked for so, 2026-12-24).
  text: "Throws a container, wreck or missile {x:times} as hard for each turn held before, up to {most:times}. Other hands add after.",
  job: "waiting multiplies",
  // Its first word was asked for so by the lead, 2026-12-22: "0 now." was read as its squeeze.
  now: { text: "Thrown: {sum} now.", n: (c, a) => { const x = c.thing(a.on); return { sum: x ? c.weighs(x.id) : 0 }; } },
  on: {
    // Of several on one thing, one ticks.
    multiplies: (c, a, n, id) => { const x = c.thing(id); return x && c.holders(id).find((h) => has(h, "stillTicking"))?.id === a.id ? ticks(x, n) : 1; },
  },
  own: {
    name: "Common Fuse", grip: 4, text: "While it holds, every other hand throws so, too.",
    on: {
      multipliesOther: (c, a, n, id) => {
        const x = c.thing(id);
        const ticking = c.holders(id).some((h) => has(h, "stillTicking"));
        return x && !ticking && c.s.arms.find((h) => h.on !== null && has(h, "stillTicking", "own"))?.id === a.id ? ticks(x, n) : 1;
      },
    },
  },
  metal: { name: "Slow Crush", grip: 5, text: "It squeezes for its grip times the turns it has held. For catching, its grip stays as it is.", on: { work: (c, a, _n, id, g) => (c.foe(id) || isWound(id) ? g * (a.turns + 1) : undefined) } },
});

/** A caught foe fires what it was about to, each shot at whoever is weakest then: itself, if that is so. Once a turn, in however many Chairs it sits. */
const fires = (c: C, f: SeenFoe): void => {
  if (f.memo["fired"] === c.s.turn) return;
  c.memo(f, "fired", c.s.turn);
  // It can break itself, and is done then.
  for (const _ of c.holders(f.id)) if (c.foe(f.id)) c.firesAt(f);
};
/** The other hands on the ship this one holds. */
const alongside = (c: C, a: Hand): readonly { readonly id: string; readonly hands: readonly Hand[] }[] => c.held(a).flatMap((id) => (c.foe(id) === undefined ? [] : [{ id, hands: c.holders(id).filter((b) => b.id !== a.id) }]));
/** Theirs is the word of this hand for as long as they are on its ship. */
const brings = (c: C, a: Hand, last: boolean): void => {
  const all = alongside(c, a);
  if (last) for (const { id, hands } of all) for (const b of [...hands, a]) if (c.foe(id) !== undefined && c.held(b).includes(id)) c.squeeze(b);
  for (const { hands } of all) for (const b of hands) if (b.on !== null && b.memo["stays"] !== 1) comesBack(c, b);
};
export const inTow = part({
  id: "inTow", name: "In Tow", family: "taken", rarity: "rare", looks: "cable", grip: 3, places: 1, n: {},
  // The hands on its ship took no place while something stood by her tail: that held for many turns, and ceramic does not stay (2026-12-26).
  text: "So does every other hand on the ship it holds.",
  job: "a whole set of hands that is there again beside the new ones",
  on: { night: (c, a) => brings(c, a, false) },
  own: { name: "Swung Round", grip: 4, text: "When you throw that ship, no hand lets go of it.", on: { keepsHold: (c, a, _n, id) => c.held(a).includes(id) && c.foe(id) !== undefined } },
  metal: { name: "Last Pull", grip: 4, text: "They all squeeze it once more as they let go.", on: { night: (c, a) => brings(c, a, true) } },
});

/** The Absolute, if this hand is on it. */
const wallOf = (c: C, a: Hand): SeenFoe | undefined => c.held(a).map((id) => c.foe(id)).find((f) => f?.kind === "everythingInItsPlace");
const open = (c: C): readonly SeenFoe[] => c.s.foes.filter((f) => f.kind === "station" && f.acts.some((x) => x.t === "shot") && !c.caught(f));
/** How many blows it has turned on the wall this turn. */
const turnedBy = (_c: C, a: Hand): number => { const [turn, n] = String(a.memo["turned"] ?? "").split(":"); return turn === `${_c.s.turn}` ? Number(n) : 0; };
/** The wall that this blow of one of its shutters goes to, one for each hand on it. */
const turns = (c: C, a: Hand, f: SeenFoe, act: Act): SeenFoe | undefined => { const wall = wallOf(c, a); return wall !== undefined && act.t === "shot" && (f.kind === "station" || (f.id === wall.id && act.sure === true)) && turnedBy(c, a) < c.holders(wall.id).length ? wall : undefined; };
export const captainsChair = part({
  id: "captainsChair", name: "Override", family: "taken", rarity: "rare", looks: "heart", grip: 6, places: 1, n: {},
  text: "A caught ship it holds still strikes, once for each hand on it: the ship with the least hull, which can be itself.",
  job: "the worse they are the better to hold",
  on: {
    idles: (c, a, _n, f) => { if (c.held(a).includes(f.id)) fires(c, f); },
    // Nothing catches the Absolute, and there it did nothing at all: "which I thought would have them shooting at each other but it clearly didn't" (the owner, 2026-12-27).
    foeActs: (c, a, _n, act, f) => { const wall = turns(c, a, f, act); if (wall === undefined) return true; c.memo(a, "turned", `${c.s.turn}:${turnedBy(c, a) + 1}`); c.cross(act.rib ?? 0, [{ by: f.id, at: wall.id, n: act.n ?? 0 }]); return false; },
  },
  now: { text: "Open shutters that strike the Absolute and not you: {shots}.", n: (c, a) => { const wall = wallOf(c, a); return wall === undefined ? null : { shots: Math.min(c.holders(wall.id).length, open(c).length) }; } },
  own: { name: "General Override", grip: 7, text: "So does every other caught ship.", on: { idles: (c, a, _n, f) => { if (c.held(a).some((id) => { const g = c.foe(id); return g && c.caught(g); })) fires(c, f); } } },
  metal: {
    name: "Last Command", grip: 7, text: "Each turn, a wreck it holds strikes the ship with the least hull, with its last blows.",
    on: {
      foesDone: (c, a) => {
        for (const id of c.held(a)) {
          const x = c.thing(id);
          if (x?.kind !== "wreck" || x.memo["fired"] === c.s.turn) continue;
          c.memo(x, "fired", c.s.turn);
          const at = c.weakest();
          if (x.plan.some((act) => (act.t === "shot" || act.t === "lob" || act.t === "blast") && act.n && !act.in)) c.firesAt(x);
          else if (at) c.hurt(at, x.n, a);
        }
      },
    },
  },
});

/** Once a turn, as she draws or as it is there already. */
const beats = (c: C, a: Hand): void => { if (a.memo["beat"] === c.s.turn || c.s.blood * 2 >= c.s.max) return; c.memo(a, "beat", c.s.turn); c.draw(1); };
export const bilgePump = part({
  id: "bilgePump", name: "Spare Heart", family: "taken", rarity: "rare", looks: "engine", grip: 4, places: 1, n: { left: 1 },
  // It did nothing until she would have been dead. What a second heart is for (asked for so by the lead, 2026-12-26).
  text: "While you have less than half your blood, one new hand more comes each turn. When it would run out, you lose a container instead, and have {left} blood.",
  job: "every container is a life, and none of them arrives",
  on: {
    drawn: beats, turn: beats,
    dying: (c, a, n) => {
      // A second pump has nothing left to do.
      if (c.s.blood > 0) return false;
      const x = topCrate(c) ?? c.s.arms.flatMap((h) => c.held(h)).map((id) => c.thing(id)).find((y) => y?.kind === "crate");
      if (!x) return false;
      c.heal((has(a, "bilgePump", "own") ? x.n : n.left) - c.s.blood);
      const f = has(a, "bilgePump", "metal") ? c.weakest() : undefined;
      if (f) c.hurl(x.id, f.id);
      else c.remove(x);
      return true;
    },
  },
  own: { name: "Refill", grip: 5, text: "Instead of {left} you have the container's number as blood." },
  metal: { name: "Purge", grip: 5, text: "That container is thrown at the ship with the least hull." },
});

// ---------------------------------------------------------------------------
// With one place of their own.

/** What it weighs when it is drawn: `iron`: what it has gained in this fight. */
const weighs = (a: Hand | Card, n: { readonly x: number }): number => n.x + Number(a.ever["iron"] ?? 0);
export const paperweight = part({
  id: "paperweight", name: "Returning Blade", family: "taken", rarity: "common", looks: "plate", grip: 0, places: 1, n: { x: 7, more: 7 },
  // It grows by its own hits (asked for so, 2026-12-24): one ship a turn makes 7, 14, 21, and whoever throws it through three makes three steps at once.
  // Two hands for one throw: the one that throws it is free again (asked for so by the lead, 2026-12-26).
  text: "Can't grab. Another hand can grab it and throw it at once, like a missile of {x}, and act again. It comes back beside your new hands, {more} larger for each ship it hits.",
  job: "the stone that comes home",
  // The engine does the rest: such a thing takes a place, and goes among the spent when it breaks or nobody holds it.
  on: {
    drawn: (c, a, n) => {
      c.ever(a, "soon", 0);
      const x = c.asThing(a, weighs(a, n));
      if (x) c.memo(x, "swift", 1);
      if (x && has(a, "paperweight", "own")) c.memo(x, "free", 1);
    },
    goesHome: (c, card, n, { hit, broke, by }, back) => {
      // One that keeps it has had its act: it would throw it for ever.
      if (by && back === null) c.again(by);
      // It took the place of a new hand each time it came: as the other weapons of its people do, it comes besides (asked for so by the lead, 2026-12-27; it then saves 4.4 blood where a Palm does nothing, and 2.9 before).
      if (back === null) c.more(1, card.id);
      const more = n.more * hit + (has(card, "paperweight", "metal") ? broke : 0);
      c.ever(card, "soon", 1);
      c.ever(card, "iron", Number(card.ever["iron"] ?? 0) + more);
      if (back) c.grow(back, more);
      return weighs(card, n);
    },
  },
  own: { name: "Hung Outside", text: "While it is held, it takes no place." },
  metal: { name: "Gathers Edge", text: "And larger by the wreck of each ship it breaks." },
});

/** Her hands that hold a ship, whichever ship it is. */
const onShips = (c: C): number => c.s.arms.filter((b) => c.held(b).some((id) => c.foe(id) !== undefined)).length;
/** How often a Triple Edge squeezes the ship it holds as this turn ends. */
const spurs = (c: C, a: Hand, n: { readonly each: number }, id: string): number => n.each * (onShips(c) - 1) + (has(a, "politeCough", "own") ? c.holders(id).length - 1 : 0);
export const politeCough = part({
  // Three squeezes for each other hand on a ship, where it was three whatever the others did: what it is worth hangs on the hands beside it, and by itself it only holds (asked for so, 2026-12-24).
  id: "politeCough", name: "Triple Edge", family: "taken", rarity: "uncommon", looks: "battery", grip: 2, places: 1, n: { each: 3 },
  // That it catches with its grip alone stands on the card, because the owner asked whether it does (2026-12-23).
  text: "Squeezes its ship {each:times} for each other hand that holds a ship. For catching, its grip stays as it is.",
  job: "the more hands hold ships, the more often it squeezes",
  now: { text: "{sum|squeeze|squeezes} this turn.", n: (c, a, n) => { const f = c.held(a).find((id) => c.foe(id) !== undefined); return f === undefined ? null : { sum: spurs(c, a, n, f) }; } },
  on: {
    work: (c, a, n, id, g) => {
      const f = c.foe(id);
      if (!f) return;
      const rest = c.s.foes.filter((h) => h.id !== id).sort((p, q) => p.slot - q.slot);
      // One that is out of reach is passed over, unless a hand is on it.
      const near = rest.filter((h) => c.inReach(h) || c.holders(h.id).length > 0);
      const round = has(a, "politeCough", "metal") ? [f, ...near.filter((h) => h.slot > f.slot), ...near.filter((h) => h.slot < f.slot)] : [f];
      let left = spurs(c, a, n, id);
      // Each by itself, round and round; whoever is broken is passed over.
      while (left > 0 && round.some((h) => c.foe(h.id))) for (const h of round) {
        const at = left > 0 ? c.foe(h.id) : undefined;
        if (!at) continue;
        c.squeezes(a, at, g);
        left--;
      }
      return 0;
    },
  },
  own: { name: "In Step", grip: 3, text: "And once more for each other hand on that ship." },
  metal: { name: "Passing Cuts", grip: 3, text: "Each of those squeezes goes to a different ship, held or not." },
});

/** The first `times` blows of the turn at this go back where they came from. */
const mirrors = (c: C, a: Hand, times: number, h: Hit): void => {
  const x = c.thing(h.id) ?? c.foe(h.id);
  if (!x || a.grip <= 0 || h.by[0] !== "f" || passes(c, h)) return;
  const had = x.memo["mirror"] === c.s.turn ? Number(x.memo["mirrored"] ?? 1) : 0;
  if (had >= times || !meets(h, "sundayBest")) return;
  c.memo(x, "mirror", c.s.turn);
  c.memo(x, "mirrored", had + 1);
  const f = c.foe(h.by);
  if (f) c.hurt(f, h.n, a);
};
export const sundayBest = part({
  // It tired one more for it, which was no price: a tired hand goes and a fresh one comes (asked for so, 2026-12-23).
  id: "sundayBest", name: "Rebuttal", family: "taken", rarity: "rare", looks: "plate", grip: 2, places: 1, n: { times: 1 },
  text: "The first blow each turn on what it holds goes back to the ship that struck.",
  job: "the only mirror",
  on: { stop: (c, a, n, h) => mirrors(c, a, n.times, h) },
  own: { name: "Second Reply", grip: 3, n: { times: 2 }, text: "So does the second." },
  metal: { name: "Full Rebuttal", grip: 3, text: "So does the first blow on what each of your other hands holds.", on: { stopOther: (c, a, _n, h) => { if (!a.limp && c.holders(h.id).length > 0) mirrors(c, a, 1, h); } } },
});

/** Hurts this turn of the foe it holds, counted since it held it. */
const cuts = (c: C, a: Hand): number => (a.memo["cut"] === c.s.turn ? Number(a.memo["cuts"]) : 0);
export const goodSilver = part({
  id: "goodSilver", name: "Flaying Edge", family: "taken", rarity: "uncommon", looks: "claw", grip: 2, places: 1, n: { x: 2, more: 3, pull: 1 },
  text: "Each hurt to the ship it holds takes {x} more hull for each hand on it. All squeezes as the turn ends are one hurt.",
  job: "pays for how often, not how hard",
  on: { hurts: (c, _a, n, x, f) => (x > 0 ? x + n.x * c.holders(f.id).length : x) },
  own: {
    name: "Opens Further", grip: 3, text: "Each further hurt in the same turn takes {more} more than the one before.",
    now: { text: "The next is {next} more.", n: (c, a, n) => { const f = c.foe(a.on); return f ? { next: n.x * c.holders(f.id).length + cuts(c, a) * n.more } : null; } },
    on: {
      hurts: (c, a, n, x, f) => (x > 0 ? x + n.x * c.holders(f.id).length + cuts(c, a) * n.more : x),
      hurtHeld: (c, a) => {
        c.memo(a, "cuts", cuts(c, a) + 1);
        c.memo(a, "cut", c.s.turn);
      },
    },
  },
  metal: { name: "Engine Cut", text: "Each hurt makes it easier to catch by {pull}, too.", on: { hurtHeld: (c, _a, n, f) => { if (f.pull > n.pull) c.pull(f, -n.pull); } } },
});

/**
 * Cuts this wreck in half: it has one half, the other stays in the hand that has the wreck. What no hand has goes to a cubicle, or drifts if
 * none is free. Answers whether there was a wreck to cut.
 */
const saws = (c: C, a: Hand, x: SeenThing): boolean => {
  const half = c.halve(x, a);
  if (half === undefined) return false;
  if (a.on === null && !a.limp) c.give(a, half.id);
  for (const y of [x, half]) if (c.holders(y.id).length === 0) c.stow(y);
  return true;
};
/** Another one that was there first has cut this wreck already: then it waits for the next. */
const uncut = (c: C, what: Broken): SeenThing | undefined => { const x = what.kind === "foe" ? c.thing(what.wreck) : undefined; return x?.memo["sawn"] !== undefined ? undefined : x; };
export const fishSlice = part({
  // It had to be drawn, and to hold the wreck: whoever played well stayed until it did (asked for so, 2026-12-24).
  id: "fishSlice", name: "Breaker's Saw", family: "taken", rarity: "uncommon", looks: "claw", grip: 6, places: 2, n: { every: 0 },
  // These words: asked for so, 2026-12-24.
  text: "When the first ship of a fight breaks, this hand comes at once, cuts the wreck in half and holds one half. Both halves pay.",
  job: "makes two wrecks of one",
  now: { text: "Not again in this fight.", n: (_c, a, n) => (a.ever["sawed"] === 1 && n.every === 0 ? {} : null) },
  on: {
    anyBroke: (c, a, n, what) => { const x = uncut(c, what); if (x !== undefined && (n.every > 0 || a.ever["sawed"] !== 1) && saws(c, a, x)) c.ever(a, "sawed", 1); },
    lying: (c, card, n, m) => {
      const x = m.t === "broke" ? uncut(c, m.what) : undefined;
      if (x === undefined || (n.every === 0 && card.ever["sawed"] === 1)) return false;
      const a = c.fetch(card);
      if (a === undefined) return false;
      c.ever(a, "sawed", 1);
      return saws(c, a, x);
    },
  },
  // These words: asked for so, 2026-12-24.
  own: { name: "Full Strip", grip: 7, n: { every: 1 }, text: "It cuts the wreck of every other ship, too." },
  metal: {
    name: "Loose Plate", grip: 7, /* without its second sentence, which the board shows and "drifts" says: asked for so, 2026-12-25 */ text: "The hull it squeezes off a ship drifts as a missile of that size.",
    on: { work: (c, a, _n, id, g) => { const f = c.foe(id); const off = f ? Math.min(c.squeezeOn(a, f, g), f.hull) : 0; if (off > 0) c.shell(off); return undefined; } },
  },
});

export const afterYou = part({
  id: "afterYou", name: "Offering Hand", family: "grown", rarity: "uncommon", looks: "fan", grip: 3, places: 1, n: { still: 1, each: 7 },
  text: "Can give a container, wreck or missile it held last turn to a ship. That ship does nothing this turn.",
  job: "stops a foe of any size, for a price in things",
  on: {
    uses: (c, a) => (c.thing(a.on) && a.turns >= 1 ? c.s.foes.filter((f) => c.inReach(f)).map((f) => f.id) : []),
    use: (c, a, n, to) => {
      const x = c.thing(a.on);
      const f = c.foe(to);
      if (!x || !f) return;
      // `gift`: the foe keeps it until it breaks. `ticks`: it hurts the foe as that next acts, and is gone.
      c.memo(x, "gift", 1);
      if (has(a, "afterYou", "metal")) c.memo(x, "ticks", 1);
      c.still(f, has(a, "afterYou", "own") ? Math.max(n.still, Math.floor(x.n / n.each)) : n.still);
      c.seize(f, x);
    },
  },
  own: { name: "Heavy Gift", grip: 4, text: "Instead: can give a ship the container, wreck or missile it holds. That ship does nothing for one turn for each {each} in the number of the gift, at least one." },
  metal: { name: "Spoiled Gift", grip: 4, text: "When that ship next acts, it is hurt by the number of the gift." },
});

/** A rare part comes in where it was. A Mimic Bud that is its copy for this fight stays what it is. */
const blooms = (c: C, card: Card): void => {
  if (card.uid === null || card.ever["copy"] === 1 || isLast(c)) return;
  c.earn({ v: "lose", id: card.card, uid: card.uid });
  c.earn({ v: "parts", family: "grown", rarity: "rare" });
};
export const wisdomTooth = part({
  id: "wisdomTooth", name: "Late Bud", family: "grown", rarity: "uncommon", looks: "jaw", grip: 2, places: 1, n: { rare: 3 },
  // Wherever it lies: it had to hold as such a ship was beaten, and whoever played well went through the deck until it did (asked for so, 2026-12-24).
  text: "When a prison ship or the last ship of an act is beaten, a rare hand you choose replaces it.",
  job: "a poor hand now for a rare one later",
  on: { won: (c, card) => { if (c.s.rank !== "fight") blooms(c, card); } },
  // These words: asked for so, 2026-12-24.
  own: { name: "Early Bud", grip: 3, text: "Any fight you win will do.", on: { won: blooms } },
  metal: {
    // One way opens at once, the other never does, or the next great ship would take a grown hand away unasked.
    name: "Nested Bud", text: "Instead: +{rare} grip for each rare hand you have.",
    on: {
      won: () => {},
      power: (c, _a, n, g) => g + n.rare * c.hers().filter((b) => b.uid !== null && c.part(b.card).rarity === "rare").length },
  },
  both: "When you win a fight, a rare hand you choose replaces it. Until then, +{rare} grip for each rare hand you have.",
});

export const churchOrgan = part({
  id: "churchOrgan", name: "Broadside", family: "taken", rarity: "rare", looks: "battery", grip: 4, places: 2, n: { twice: 2 },
  // They come back if it breaks the ship: whatever throws hard feeds it (asked for so, 2026-12-24).
  text: "When it throws at a ship, every container in your bays is thrown at it, too. If it breaks, they are in your bays again.",
  job: "the whole delivery as one throw",
  on: {
    threw: (c, a, n, t) => {
      if (!t.act || t.to[0] !== "f") return;
      const at = (not?: string): SeenFoe | undefined => (t.to === not ? undefined : c.foe(t.to)) ?? c.weakest(not);
      const flew: { readonly id: string; readonly n: number; readonly pays: number | string | undefined }[] = [];
      for (const x of crates(c).reverse()) {
        const f = at();
        if (!f) break;
        flew.push({ id: x.id, n: x.n, pays: x.memo["pays"] });
        c.hurl(x.id, f.id);
      }
      const { twice } = n;
      if (has(a, "churchOrgan", "metal")) for (const x of c.s.things.filter((y) => y.kind === "wreck" && y.home !== null).reverse()) {
        const f = at();
        if (!f) break;
        c.hurl(x.id, f.id, twice);
      }
      // What is left of one is made whole again; what broke is there anew.
      if (has(a, "churchOrgan", "own") || !c.foe(t.to)) for (const { id, n, pays } of flew.reverse()) {
        const x = c.thing(id) ?? c.crate({ for: id });
        c.grow(x, n - x.n);
        if (pays !== undefined) c.memo(x, "pays", pays);
        c.stow(x);
      }
    },
  },
  own: { name: "Recall", grip: 5, text: "They are in your bays again even if it does not break." },
  metal: { name: "Iron Broadside", grip: 5, text: "So is every wreck in your bays, {twice:times} as large." },
});

/** What it begins a fight with: her own containers, one or one of each bay, the wreck of the largest ship she has beaten, or both; all of it as one. */
const begins = (c: C, a: Hand, card: Card): void => {
  const all = crates(c), top = topCrate(c), mine = has(card, "neverLetGo", "own") ? [...new Set(all.map((x) => x.home))].flatMap((bay) => all.findLast((x) => x.home === bay) ?? []) : top === undefined ? [] : [top];
  const ship = has(card, "neverLetGo", "metal") ? c.largest() : undefined, wreck = ship && c.wreck(ship.of, ship.wreck);
  // It lies in a cubicle first, and is taken out of that like all else that she has.
  if (wreck) { c.pays(wreck, 0); c.stow(wreck); }
  const them = wreck === undefined ? mine : has(card, "neverLetGo", "own") ? [wreck, ...mine] : [wreck], [first] = them;
  if (first === undefined) return;
  // It stands before a bay from the first turn, one container or five (asked for so, 2026-12-25).
  c.give(a, first.id);
  if (them.length === 1) return;
  c.memo(first, "lay", them.map((x) => `${x.id},${x.n},${x.rack ?? ""}`).join(" "));
  if (wreck) c.memo(wreck, "crates", mine.length);
  c.bundle(them);
};
// Every word of these is asked for so, 2026-12-24.
export const neverLetGo = part({
  id: "neverLetGo", name: "Locking Tendon", family: "grown", rarity: "rare", looks: "clamp", grip: 4, places: 1, n: {},
  text: "Its grip doesn't fall on a container, wreck or missile. Begins each fight in your hands, holding one of your containers.",
  job: "has something in it from the first turn",
  on: {
    tire: (c, a, _n, t) => (c.held(a).every((id) => c.thing(id)) ? Math.min(0, t) : t),
    fightStart: (c, card) => {
      // A run that was saved while it still kept what it held (until 2026-12-24).
      if (c.s.carry[`neverLetGo:${card.uid}`] != null) c.carry(`neverLetGo:${card.uid}`, null);
      const a = c.fetch(card);
      if (a) begins(c, a, card);
    },
  },
  /* its second sentence is asked for so, 2026-12-25 */ own: { name: "Lashed Stack", grip: 5, text: "It begins with a container from each bay, all as one. Thrown, one breaks and the others come back." },
  metal: { name: "Long Stowage", grip: 5, text: "Instead of a container it holds the largest wreck of your run so far. It does not pay." },
  both: "Its grip doesn't fall on a container, wreck or missile. Begins each fight holding a container from each bay and the largest wreck of your run so far, all as one. Thrown, the wreck breaks and the containers come back. The wreck does not pay.",
});

const isPerson = (id: string): boolean => id[0] === "q";
export const lap = part({
  id: "lap", name: "Cradle", family: "grown", rarity: "rare", looks: "heart", grip: 3, places: 1, n: { x: 2, two: 2 },
  text: "Can hold one of your people. What that person does for you, they do {x:times}.",
  job: "makes the people aboard things to hold",
  // The engine calls every hook of a person once more for each hand that holds them.
  on: { canGrab: (_c, _a, _n, id) => (isPerson(id) ? true : undefined) },
  own: { name: "Room for Two", grip: 4, text: "It can hold {two:word} of them.", on: { canAlso: (c, a, n, id) => isPerson(id) && c.held(a).every(isPerson) && c.held(a).length < n.two } },
  metal: { name: "No Conditions", grip: 4, text: "That person asks for nothing.", on: { excuses: () => true } },
});
