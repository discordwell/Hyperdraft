// What she tears off them: the taken commons and uncommons. The words and the exact rules: C1 and C2 of the pool.

import { NEVER, part, squeezed } from "../../fight/types.ts";
import type { Act, Broken, C, Card, Hand, Hit, SeenFoe } from "../../fight/types.ts";
import type { Way } from "../../rules/types.ts";

/** Whether a hand has these words, its own or learned. */
const has = (a: Hand | Card, card: string, way?: Way): boolean =>
  [a, ...a.learned].some((l) => l.card === card && (way === undefined || l.way === way || l.way === "both"));
const isWound = (id: string | null): id is string => id !== null && id[0] === "w";
const ribOf = (id: string): number => Number(id.slice(1));
/** Her other hands that hold something and can squeeze it. */
const others = (c: C, a: Hand): readonly Hand[] => c.s.arms.filter((b) => b.id !== a.id && b.on !== null && b.stuck === null && b.out <= 0);
const onFoe = (c: C, a: Hand): boolean => c.held(a).some((id) => c.foe(id) !== undefined);
/** The foe that stands after a place in their row, round to the first. */
const following = (c: C, slot: number, not: readonly string[]): SeenFoe | undefined => {
  const row = c.s.foes.filter((f) => !not.includes(f.id)).sort((p, q) => p.slot - q.slot);
  return row.find((f) => f.slot > slot) ?? row[0];
};
/** The next ship to the right of this one that a throw can reach. */
const behind = (c: C, id: string | null): SeenFoe | undefined => { const from = c.foe(id)?.slot ?? NEVER; return c.s.foes.filter((f) => f.slot > from && c.inReach(f)).sort((p, q) => p.slot - q.slot)[0]; };
/** A wreck is in this hand, whoever had it. */
const takes = (c: C, a: Hand, id: string): void => {
  const had = c.holders(id).filter((b) => b.id !== a.id);
  c.give(a, id);
  for (const b of had) c.letGo(b, "gone", id);
};
/** Whether a hand's words may throw this now: a thing, or a foe that was caught a turn ago and still is. */
const loose = (c: C, id: string | null): id is string => { const f = c.foe(id); return f ? f.tame && c.caught(f) : c.thing(id) !== undefined; };

// ---------------------------------------------------------------------------
// Commons.

/** The rib where a thing, a foe, a wound, or what a hand holds, stands. */
const standsAt = (c: C, id: string | null, deep = 0): number | null => {
  if (isWound(id)) return ribOf(id);
  const b = c.hand(id);
  if (b) return deep > 12 ? null : standsAt(c, b.on, deep + 1);
  return c.foe(id)?.rib ?? c.thing(id)?.rib ?? null;
};
/** Where a Lamp's light falls. Of two Lamps, the one that grabbed first has the light. */
const lightOf = (c: C, a: Hand): number | null => {
  const since = (b: Hand): number => Number(b.memo["lit"] ?? 0);
  const lamps = c.s.arms.filter((b) => has(b, "readingLamp") && standsAt(c, b.on) !== null);
  const first = lamps.reduce<Hand | undefined>((p, q) => (p !== undefined && since(p) <= since(q) ? p : q), undefined);
  return first?.id === a.id ? standsAt(c, a.on) : null;
};
export const readingLamp = part({
  id: "readingLamp", name: "Lure Magnet", family: "taken", rarity: "common", looks: "lamp", grip: 3, places: 1, n: { glare: 5 },
  text: "Every blow goes to the bay of what it holds: a ship, wound, container, wreck or missile.",
  job: "chooses where all of them aim",
  on: {
    grab: (c, a) => {
      c.memo(a, "lit", c.s.turn * 100 + c.s.did.length);
      if (c.s.lure !== null) c.lure(null);
    },
    aimed: (c, a, _n, rib) => lightOf(c, a) ?? rib,
  },
  own: {
    name: "Lasting Pull", grip: 5, text: "When it lets go, blows still go to that bay.",
    on: {
      letGo: (c, a, _n, l) => {
        const rib = l.rib ?? standsAt(c, l.id);
        if (rib !== null && !c.s.arms.some((b) => b.id !== a.id && b.on !== null && has(b, "readingLamp"))) c.lure(rib);
      },
    },
  },
  metal: {
    name: "Dragged In", grip: 4, text: "A ship that strikes there is hurt by {glare}.",
    on: { foeFires: (c, a, n, f, act) => { const rib = lightOf(c, a); if (rib !== null && act.rib === rib) c.hurt(f, n.glare, a); } },
  },
});

/** A shot of the very foe that stands there: it goes past it, and has hit nothing. */
const passes = (h: Readonly<Hit>): boolean => h.by === h.id;
/** The last ship before one of its own shutters. */
const itsOwn = (c: C, h: Readonly<Hit>): boolean => c.foe(h.id)?.kind === "everythingInItsPlace" && c.foe(h.by)?.kind === "station";
export const dogLead = part({
  id: "dogLead", name: "Keel Line", family: "taken", rarity: "common", looks: "cable", grip: 3, places: 1, n: { x: 2, more: 2 },
  text: "Any ship it holds, caught or not, can stand in front of a bay. A blow there hurts it {x:times} as much.",
  job: "a shield that is still alive",
  on: {
    stands: (c, _a, _n, id) => c.foe(id) !== undefined,
    // A lone ship under a Lamp does not sink itself (the lead, 2026-12-22).
    stop: (c, _a, n, h) => {
      if (passes(h)) { h.loss = 0; h.through = h.n; }
      // Twice as much from its own shutters, and the deck she sets out with beat the last ship with this one hand, every time (2026-12-23).
      else if (c.foe(h.id) && h.loss > 0 && !itsOwn(c, h)) h.loss *= n.x;
    },
  },
  own: {
    name: "Wide Line", grip: 4, text: "That ship stands in front of the bays on both sides as well.",
    on: { covers: (c, _a, _n, id, rib) => { const at = c.foe(id)?.rib ?? null; return at !== null && Math.abs(at - rib) === 1; } },
  },
  metal: {
    name: "Tightening Line", text: "+{more} grip each time that ship is hurt, but not by a squeeze.",
    // What the hands on it squeeze out of it is not a hit.
    on: { hurtHeld: (c, a, n, f, _x, by) => { if (!squeezed(c, f, by)) c.grip(a, n.more); } },
  },
});

export const coatHooks = part({
  id: "coatHooks", name: "Hauling Hook", family: "taken", rarity: "common", looks: "hook", grip: 1, places: 1, n: { bleed: 5 },
  // The price is a place with nobody in it: a slip by itself costs nothing, for a fresh hand comes (asked for so, 2026-12-23).
  text: "A ship it holds is caught, whatever its pull, and does not strike. This hand slips as each turn ends, and one new hand fewer comes.",
  job: "one sure catch for one turn",
  on: {
    catches: () => true,
    tire: (_c, a) => a.grip,
    slip: (c, a) => c.memo(a, "slid", c.s.turn),
    night: (c, a) => {
      // It slips though a hand holds it, and though nobody tires.
      if (a.on !== null && a.memo["hung"] !== c.s.turn) c.grip(a, -a.grip);
      if (a.on === null && a.memo["slid"] === c.s.turn) c.more(-1, a.id);
    },
  },
  own: {
    name: "Second Cast", grip: 2, text: "When it slips, it grabs the next ship to the right, and costs no new hand.",
    on: {
      letGo: (c, a, _n, l) => {
        // Alone, a foe would be caught for good (the lead, 2026-12-22).
        const f = c.foe(l.id) && c.nextFoe(l.id);
        if (l.why !== "slip" || !f) return;
        c.memo(a, "hung", c.s.turn);
        c.refresh(a);
        c.give(a, f.id);
      },
    },
  },
  metal: {
    name: "Barbed", text: "A ship it lets go of bleeds {bleed} a turn while no hand is on it.",
    on: { letGo: (c, _a, n, l) => { const f = c.foe(l.id); if (f) c.bleedFoe(f, n.bleed); } },
  },
});

/** One of the containers it has left standing was broken with no hand on it: she has it again. */
const recovers = (c: C, a: Hand | Card, what: Broken): boolean => {
  if (what.kind !== "crate" || what.hands > 0 || a.ever[`left ${what.id}`] !== 1) return false;
  c.stow(c.crate());
  return true;
};
export const doorstop = part({
  id: "doorstop", name: "Station Keeper", family: "taken", rarity: "common", looks: "plate", grip: 3, places: 1, n: { back: 0, dry: 0 },
  text: "A container, wreck or missile it lets go of stays in front of that bay, and still pays. Once a turn this hand can then act again.",
  job: "armour that needs no hand, and a hand that is free again",
  on: {
    letGo: (c, a, n, l) => {
      const x = c.thing(l.id);
      if (x && l.why === "drop" && a.memo["freed"] !== c.s.turn) {
        c.memo(a, "freed", c.s.turn);
        c.again(a);
      }
      if (!x || !l.last || (l.why !== "drop" && l.why !== "slip" && l.why !== "made")) return;
      const rib = l.rib ?? [0, 1, 2, 3, 4].find((r) => c.front(r) === undefined);
      if (rib === undefined) return;
      c.stand(x, rib);
      c.pays(x, 1);
      if (n.back > 0) c.ever(a, `left ${x.id}`, 1);
      if (n.dry > 0) c.memo(x, "dry", n.dry);
    },
  },
  own: {
    name: "Recovered", grip: 4, n: { back: 1 }, text: "A container broken there is in your bays again, whole.",
    on: { anyBroke: (c, a, _n, what) => void recovers(c, a, what), lying: (c, card, _n, m) => m.t === "broke" && recovers(c, card, m.what) },
  },
  metal: { name: "Sealed Off", grip: 4, n: { dry: 1 }, text: "A wound behind it does not bleed." },
});

/** It stops so many blows a turn on what it holds, whole, and remembers how hard they were until it throws (`ram`). Of two such hands on one thing, one stops the first blow and the other the second. */
const rammed = (a: Hand): number => Number(a.memo["ram"] ?? 0);
export const frontDoor = part({
  id: "frontDoor", name: "Ram Plate", family: "taken", rarity: "common", looks: "plate", grip: 3, places: 1, n: { blows: 1 },
  // What it stops it gives back (asked for so, 2026-12-24).
  text: "The first blow each turn on what it holds harms nothing. Its next throw is harder by that blow.",
  job: "gives a blow back as a throw",
  now: { text: "Its next throw is {sum} harder.", n: (_c, a) => (rammed(a) > 0 ? { sum: rammed(a) } : null) },
  on: {
    stop: (c, a, n, h) => {
      const had = a.memo["plated"] === c.s.turn ? Number(a.memo["stopped"] ?? 0) : 0;
      if (passes(h) || (h.loss === 0 && h.through === 0) || had >= n.blows) return;
      h.loss = h.through = 0;
      c.memo(a, "plated", c.s.turn);
      c.memo(a, "stopped", had + 1);
      c.memo(a, "ram", rammed(a) + h.n);
    },
    weight: (_c, a, _n, w) => w + rammed(a),
    threw: (c, a) => c.memo(a, "ram", 0),
  },
  own: { name: "Thicker Plate", grip: 4, n: { blows: 2 }, text: "The second blow, too." },
  metal: {
    name: "Shared Load", grip: 4, text: "Or the next throw of any other hand.",
    on: { weightOther: (_c, a, _n, w) => w + rammed(a), otherThrew: (c, a) => c.memo(a, "ram", 0) },
  },
});

const scrape = (c: C, a: Hand, n: { readonly more: number }, id: string | null): number => c.power(a) + n.more * c.s.foes.filter((f) => f.id !== id && c.caught(f)).length;
export const bootScraper = part({
  id: "bootScraper", name: "Ram Head", family: "taken", rarity: "common", looks: "horn", grip: 7, places: 1, n: { more: 7 },
  // By the other ships that are caught, where it was by the hands on the one it hits: the more she holds fast, the harder it is (asked for so, 2026-12-24).
  text: "Can't hold. Hits a ship for its grip, and {more} harder for each other ship that is caught.",
  job: "the more ships are held fast, the harder it hits the one that is not",
  now: { text: "Hits a free ship for {sum} now.", n: (c, a, n) => { const sum = scrape(c, a, n, null); return sum === c.power(a) ? null : { sum }; } },
  on: {
    canGrab: () => false,
    strike: (c, a, n, id) => { const f = c.foe(id); if (f) c.hurt(f, scrape(c, a, n, id), a); },
  },
  own: {
    name: "Clean Break", grip: 9, text: "If that ship breaks, its wreck is stowed at once.",
    on: { anyBroke: (c, a, _n, what) => { const x = what.by === a.id ? c.thing(what.wreck) : undefined; if (x) c.stow(x); } },
  },
  metal: {
    name: "Carries Through", grip: 9, text: "If that ship breaks, the rest of the hit goes to the next ship to the right.",
    on: {
      strike: (c, a, n, id) => {
        const done: string[] = [];
        let x = scrape(c, a, n, id);
        let f = c.foe(id);
        while (f !== undefined && x > 0) {
          const { hull, slot } = f;
          done.push(f.id);
          c.hurt(f, x, a);
          if (c.foe(f.id) !== undefined) return;
          x -= hull;
          const next = following(c, slot, []);
          f = next !== undefined && done.includes(next.id) ? undefined : next;
        }
      },
    },
  },
});

/** The foe whose shot an id like xf2.0 means. */
const shooter = (c: C, id: string): SeenFoe | undefined => (id[0] === "x" ? c.foe(id.slice(1, id.indexOf("."))) : undefined);
/** The foe whose shot this hand has just grabbed. It will not do so again in this fight. */
const posted = (c: C, a: Hand): SeenFoe | undefined => {
  const did = c.s.did.at(-1);
  const f = did?.verb === "grab" && did.hand === a.id ? shooter(c, did.on) : undefined;
  if (f) c.ever(a, "posted", 1);
  return f;
};
export const letterbox = part({
  id: "letterbox", name: "Shutter Trap", family: "taken", rarity: "common", looks: "jaw", grip: 2, places: 1, n: {},
  text: "Once a fight, in your turn, it can grab a blow before it lands, and holds it as a missile.",
  job: "turns their blow into your stone",
  // Once: 2026-12-22, measured. Every turn, one of them stopped more than any other common part, and whoever chose by worth took it.
  on: {
    canGrab: (c, a, _n, id) => { const f = shooter(c, id); return f && !c.caught(f) && a.ever["posted"] !== 1 ? true : undefined; },
    grab: (c, a) => void posted(c, a),
  },
  now: { text: "Not again in this fight.", n: (_c, a) => (a.ever["posted"] === 1 ? {} : null) },
  own: {
    name: "All Shutters", grip: 4, text: "It grabs all the blows of that ship, as one missile.",
    on: {
      grab: (c, a, _n, id) => {
        const f = posted(c, a);
        const x = c.thing(id);
        if (!f || !x) return;
        const more = f.acts.reduce((sum, act) => sum + (act.t === "shot" ? (act.n ?? 0) : 0), 0);
        c.setActs(f, f.acts.filter((act) => act.t !== "shot"));
        if (more > 0) c.grow(x, more);
      },
    },
  },
  metal: {
    name: "Straight Back", grip: 4, text: "Can throw that missile in the turn it grabs it.",
    on: { again: (c, _a, _n, id) => c.thing(id)?.kind === "shell" },
  },
});

/** A hand has opened that had so much grip left: the ship with the least hull is struck for it. */
const hammers = (c: C, by: Hand | string, grip: number): void => { const f = c.weakest(); if (f && grip > 0) c.hurt(f, grip, by); };
/** How many times this Gun has shot this turn. */
const shotsNow = (c: C, a: Hand): number => (a.memo["on"] === c.s.turn ? Number(a.memo["shots"] ?? 0) : 0);
export const sorryGun = part({
  id: "sorryGun", name: "Trip Hammer", family: "taken", rarity: "common", looks: "gun", grip: 2, places: 1, n: { more: 2 },
  // For what that hand had left, where it was the same small blow whichever hand it was: a strong hand let go of early is a blow (asked for so, 2026-12-24).
  text: "While it holds, each other hand that lets go or throws strikes the ship with the least hull for the grip it had left.",
  job: "a hand let go of early is a blow",
  on: { otherLetGo: (c, a, _n, _b, l) => { if (a.on !== null) hammers(c, a, l.grip); } },
  own: {
    name: "Running Hot", grip: 3, text: "Each further time in the same turn, it strikes {more} harder.",
    now: { text: "The next strikes {next} harder.", n: (c, a, n) => { const k = shotsNow(c, a); return k === 0 ? null : { next: n.more * k }; } },
    on: {
      otherLetGo: (c, a, n, _b, l) => {
        if (a.on === null || l.grip === 0 || !c.weakest()) return;
        const k = shotsNow(c, a);
        c.memo(a, "on", c.s.turn);
        c.memo(a, "shots", k + 1);
        hammers(c, a, l.grip + n.more * k);
      },
    },
  },
  metal: {
    name: "Left Loaded", grip: 2, text: "It does so while it lies among the spent, too.",
    on: { lying: (c, card, _n, m, where) => { if (m.t === "letGo" && where === "gone") hammers(c, card.id, m.l.grip); } },
  },
});

/** What it hits with where so many hands are on the ship: more by half of a container, wreck or missile it holds, once it has grown that way. */
const lance = (c: C, a: Hand, n: { readonly x: number; readonly more: number; readonly half: number }, on: number): number => n.x + n.more * on + (has(a, "looseOne", "own") ? Math.floor((c.thing(a.on)?.n ?? 0) / n.half) : 0);
export const looseOne = part({
  id: "looseOne", name: "Guide Lance", family: "taken", rarity: "common", looks: "gun", grip: 3, places: 1, n: { x: 2, more: 2, half: 2 },
  // Harder for each hand on that ship, where every grab was the same small hit: hands belong on one ship (asked for so, 2026-12-24).
  text: "Each time another hand grabs a ship, this one hits that ship for {x}, and for {more} more for each hand that was on it already.",
  job: "moves when the others do, and hardest where they gather",
  on: { otherGrab: (c, a, n, b, id) => { const f = c.foe(id); if (f && !a.limp) c.hurt(f, lance(c, a, n, c.holders(id).filter((h) => h.id !== b.id).length), a); } },
  own: { name: "Half Release", grip: 4, text: "It hits harder by half the number of a container, wreck or missile it holds." },
  metal: { name: "Answers Blows", grip: 4, text: "So it does each time a ship strikes: that ship.", on: { foeFires: (c, a, n, f) => { if (!a.limp) c.hurt(f, lance(c, a, n, c.holders(f.id).length), a); } } },
});

/** The largest of what a foe fires this turn; of equals the first. */
const biggest = (f: SeenFoe): Act | undefined =>
  f.acts.reduce<Act | undefined>((p, q) => ((q.t === "shot" || q.t === "lob" || q.t === "blast") && (q.in ?? 0) <= 0 && q.n !== undefined && q.n > (p?.n ?? 0) ? q : p), undefined);
/** Whether the lid is on this foe: the one it holds, or with Every Lid all of that name. */
const lidded = (c: C, a: Hand, f: SeenFoe): boolean => c.held(a).some((id) => id === f.id || (c.foe(id)?.kind === f.kind && has(a, "kettleLid", "own")));
export const kettleLid = part({
  id: "kettleLid", name: "Interdict", family: "taken", rarity: "common", looks: "furnace", grip: 2, places: 1, n: {},
  text: "Caught or not, the ship it holds does not strike its largest blow. With only one, it does not strike at all.",
  job: "half a hold, and still worth it",
  on: { foeActs: (c, a, _n, act, f) => !lidded(c, a, f) || act !== biggest(f) },
  own: { name: "Whole Class", grip: 3, text: "So it is with every other ship of that name." },
  metal: {
    name: "Backfire", text: "When it lets go, that ship is hurt by all the blows it stopped.",
    now: { text: "{sum} so far.", n: (_c, a) => ({ sum: Number(a.memo["steam"] ?? 0) }) },
    on: {
      grab: (c, a) => c.memo(a, "steam", 0),
      foeActs: (c, a, _n, act, f) => {
        if (!lidded(c, a, f) || act !== biggest(f)) return true;
        c.memo(a, "steam", Number(a.memo["steam"] ?? 0) + (act.n ?? 0));
        return false;
      },
      letGo: (c, a, _n, l) => {
        const f = c.foe(l.id);
        const steam = Number(a.memo["steam"] ?? 0);
        c.memo(a, "steam", 0);
        if (f && steam > 0) c.hurt(f, steam, a);
      },
    },
  },
});

/** The whole grip of a Bites Again. It takes the next ship with that at least, and with all it has gained. */
const BITES = 4;
const again = (c: C, a: Hand): void => c.grip(a, Math.max(0, BITES + a.plus - a.grip));
/** The place in their row of the foe it is on, for when that foe is gone. */
const noted = (c: C, a: Hand, id: string): void => { const f = c.foe(id); c.memo(a, "slot", f ? f.slot : -1); };
export const coldHands = part({
  id: "coldHands", name: "Chain Stopper", family: "taken", rarity: "common", looks: "clamp", grip: 3, places: 1, n: { each: 1 },
  // It grows by the hands that open beside it, where it only held on (asked for so, 2026-12-24).
  text: "Never tires. Can't throw. Never lets go. +{each} grip each time another hand lets go, throws or slips.",
  job: "what the others let go of it takes for itself",
  on: { tire: () => 0, slip: () => true, canDrop: () => false, throws: () => false, otherLetGo: (c, a, n) => c.grip(a, n.each) },
  own: { name: "Takes the Load", grip: 4, text: "No other hand on what it holds tires.", on: { tireOther: (c, a, _n, t, b) => (c.held(a).some((id) => c.held(b).includes(id)) ? 0 : t) } },
  metal: {
    name: "Bites Again", grip: BITES, text: "When what it holds breaks or is gone, it grabs the next ship to the right. A wreck it drops.",
    on: {
      grab: (c, a, _n, id) => noted(c, a, id),
      // The foe broke in this hand and its wreck is here: the wreck drifts, the hand is on the next.
      broke: (c, a, _n, what) => {
        const f = following(c, Number(a.memo["slot"] ?? -1), []);
        if (what.kind !== "foe" || what.wreck === null || a.on !== what.wreck || !f) return;
        c.swap(a, what.wreck, f.id);
        again(c, a);
        noted(c, a, f.id);
      },
      letGo: (c, a, _n, l) => {
        const f = following(c, Number(a.memo["slot"] ?? -1), []);
        if (!f || a.on !== null || (l.why !== "gone" && l.why !== "throw")) return;
        again(c, a);
        c.give(a, f.id);
        noted(c, a, f.id);
      },
    },
  },
});

/** Whether the throw that is being done is one of hers into a wound. */
const intoWound = (c: C): boolean => { const did = c.s.did.at(-1); return did?.verb === "throw" && isWound(did.at); };
export const wrongWayUp = part({
  id: "wrongWayUp", name: "Breach Press", family: "taken", rarity: "common", looks: "gun", grip: 3, places: 1, n: {},
  text: "Can close a wound of yours with a thrown container, wreck or missile: both lose the smaller of their numbers.",
  job: "cargo as a bandage",
  on: {
    aims: (c, _a, _n, id) => c.thing(id) !== undefined,
    comesBack: (c, _a, _n, id) => (intoWound(c) && c.thing(id) ? "there" : undefined),
  },
  own: {
    name: "Spare Plate", grip: 4, text: "What is left of the throw stays standing in front of that wound.",
    on: { threw: (c, _a, _n, t) => { const x = c.thing(t.id); if (x && t.left > 0 && isWound(t.to) && c.front(ribOf(t.to)) === undefined) c.stand(x, ribOf(t.to)); } },
  },
  metal: { name: "Whole Hull", grip: 4, text: "Can throw a caught ship into a wound, too.", on: { aims: (c, _a, _n, id) => c.thing(id) !== undefined || c.foe(id) !== undefined } },
});

export const jackInTheBox = part({
  id: "jackInTheBox", name: "Boarding Drill", family: "taken", rarity: "common", looks: "container", grip: 4, places: 1, n: {},
  text: "When a container breaks, by a blow or a throw, this hand comes out of it at once, from the deck or the spent.",
  job: "the hand that comes when cargo is lost",
  on: { lying: (c, card, _n, m) => m.t === "broke" && m.what.kind === "crate" && c.fetch(card) !== undefined },
  own: {
    name: "Lunge", grip: 5, text: "It comes out holding the ship that broke the container.",
    on: { lying: (c, card, _n, m) => m.t === "broke" && m.what.kind === "crate" && c.fetch(card, c.foe(m.what.by)?.id) !== undefined },
  },
  metal: {
    name: "Any Hull", grip: 5, text: "It comes out of a ship that breaks, too.",
    on: { lying: (c, card, _n, m) => m.t === "broke" && (m.what.kind === "crate" || m.what.kind === "foe") && c.fetch(card) !== undefined },
  },
});

// ---------------------------------------------------------------------------
// Uncommons.

export const bigLoudOne = part({
  id: "bigLoudOne", name: "Stoop", family: "taken", rarity: "uncommon", looks: "battery", grip: 3, places: 1, n: {},
  // It counts by the throws of the turn (asked for so, 2026-12-24): alone it is one container, late.
  text: "Can throw what it grabs at once. It lands as the turn ends, larger by the number of every other throw of this turn.",
  job: "one blow out of all that is thrown in a turn",
  on: {
    again: (c, _a, _n, id) => c.thing(id) !== undefined,
    hurls: (c, a, _n, id, to, own) => {
      const x = c.thing(id);
      if (!x || !c.foe(to)) return false;
      c.words(x, a);
      c.grow(x, (c.s.now.flung ?? 0) - own, a.id);
      c.loft(x, to);
      return true;
    },
    alsoThrown: (c, x, _n, t) => c.grow(x, t.n),
  },
  own: {
    name: "Breaks Up", grip: 4, text: "It hits every ship.",
    on: { lands: (c, x) => { for (const f of c.s.foes.slice()) c.hurt(f, x.n, x.id); return true; } },
  },
  metal: {
    name: "Pins Down", grip: 4, text: "The ship it lands on is caught for that turn.",
    on: { lands: (c, _x, _n, f) => { if (f) { c.keep(f, 1); c.still(f, 1); } } },
  },
});

/** Whom a Long Lance hits next on the way out; undefined: nobody is left to the right, or it is on its way back. */
const onward = (c: C, id: string, done: readonly string[]): string | undefined => (c.thing(id) && new Set(done).size === done.length ? behind(c, done.at(-1) ?? null)?.id : undefined);
export const longNose = part({
  id: "longNose", name: "Long Lance", family: "taken", rarity: "uncommon", looks: "horn", grip: 4, places: 1, n: {},
  // The throw goes through the whole row and costs nothing, so that throwing pays; one place, for two weighed more than the throw (asked for so, 2026-12-24).
  text: "Can throw what it grabs at once, through every ship to the right. It comes back whole to this hand.",
  job: "one throw through the whole row",
  on: {
    again: (c, _a, _n, id) => c.thing(id) !== undefined,
    pierces: (c, _a, _n, id) => c.thing(id) !== undefined,
    fliesOn: (c, _a, _n, id, done) => onward(c, id, done) ?? null,
    comesBack: (c, _a, _n, id) => (c.thing(id) ? "whole" : undefined),
  },
  own: {
    name: "Comes Round", grip: 5, text: "On its way back it hits every ship again.",
    // With nobody left to the right it goes from the last one it hit back to the first.
    on: { fliesOn: (c, _a, _n, id, done) => { const row = [...new Set(done)]; return onward(c, id, done) ?? (c.thing(id) ? row.toReversed()[done.length - row.length] : undefined) ?? null; } },
  },
  metal: { name: "Gathers Wrecks", grip: 5, text: "The throw takes each wreck along, and grows by its number.", on: { gathers: () => true } },
});

/** This shoots at the weakest foe, and stays. */
const shoots = (c: C, a: Hand, x: number): void => { const f = c.weakest(); if (f) c.hurt(f, x, a); };
export const niceGun = part({
  id: "niceGun", name: "Wreck Lance", family: "taken", rarity: "uncommon", looks: "gun", grip: 4, places: 1, n: { x: 2, less: 3 },
  text: "Instead of a squeeze, a wreck it holds strikes the ship with the least hull for {x:times} its number each turn, and loses nothing by it.",
  job: "a wreck is a weapon until it is pay",
  on: { work: (c, a, n, id) => { const x = c.thing(id); if (x?.kind !== "wreck") return; shoots(c, a, x.n * n.x); return 0; } },
  own: {
    name: "Linked Lances", grip: 5, text: "So does a wreck in any other hand.",
    on: {
      after: (c, a, n) => {
        // Each wreck shoots once: those in a Nice Gun have, and of two Full Sets one does it.
        if (a.limp || c.s.arms.find((b) => !b.limp && has(b, "niceGun", "own"))?.id !== a.id) return;
        const wrecks = c.s.things.filter((x) => x.kind === "wreck" && c.holders(x.id).length > 0 && !c.holders(x.id).some((b) => has(b, "niceGun")));
        for (const x of wrecks) shoots(c, a, x.n * n.x);
      },
    },
  },
  metal: {
    name: "Open Feed", grip: 5, text: "So does a container or missile it holds, and gets {less} smaller each time.",
    on: {
      work: (c, a, n, id) => {
        const x = c.thing(id);
        if (!x || x.kind === "gun") return;
        shoots(c, a, x.n * n.x);
        if (x.kind !== "wreck") c.grow(x, -Math.min(n.less, x.n), a.id);
        return 0;
      },
    },
  },
});

export const hatStand = part({
  id: "hatStand", name: "Perch", family: "taken", rarity: "uncommon", looks: "mast", grip: 5, places: 1, n: { free: 0 },
  text: "Put it on a hand that holds something: that hand takes no place, and does not tire.", gives: "hand",
  job: "more hands than you have room for",
  on: { placesOther: (c, a, n, p, b) => (c.held(a).includes(b.id) ? n.free : p) },
  own: {
    name: "Long Perch", grip: 6, text: "Nor does any hand further down that chain.",
    on: {
      placesOther: (c, a, n, p, b) => {
        let row = c.held(a);
        for (let deep = 0; row.length > 0 && deep < 12; deep++) {
          if (row.includes(b.id)) return n.free;
          row = row.flatMap((id) => { const h = c.hand(id); return h ? c.held(h) : []; });
        }
        return p;
      },
    },
  },
  metal: {
    name: "Free Flight", grip: 6, text: "When it lets go, that hand still takes no place.",
    on: { letGo: (c, _a, _n, l) => { const b = c.hand(l.id); if (b && b.on !== null) c.memo(b, "free", 1); } },
  },
});

/** The hand this Overdrive drives this turn, also while that hand is empty between two holds. */
const driven = (c: C, a: Hand, id: string): Hand | undefined => (a.memo["walks"] === c.s.turn && a.memo["who"] === id ? c.hand(id) : undefined);
/** From now on this turn that hand has two acts. If it has done one already, the other is left. */
const drives = (c: C, a: Hand, b: Hand): void => {
  c.memo(a, "walks", c.s.turn);
  c.memo(a, "who", b.id);
  c.memo(a, "spare", b.acted ? 0 : 1);
  if (b.acted) c.again(b);
};
/** Full Burn drives nothing: it burns. */
const idle = { grab: () => {}, turn: () => {}, letGo: () => {}, otherGrab: () => {} };
export const goodBoots = part({
  id: "goodBoots", name: "Overdrive", family: "taken", rarity: "uncommon", looks: "engine", grip: 5, places: 1, n: { acts: 2, less: 1 },
  // Its hand does more in a turn, where it squeezed twice: what that is worth hangs on what the hand can do (asked for so, 2026-12-24).
  text: "Put it on a hand that holds something: that hand has {acts:word} acts a turn.", gives: "hand",
  job: "one hand works for two",
  on: {
    grab: (c, a, _n, id) => { const b = c.hand(id); if (b) drives(c, a, b); },
    turn: (c, a) => { const b = c.held(a).map((id) => c.hand(id)).find((h) => h !== undefined); if (b) drives(c, a, b); },
    // It let go: it is not limp, and what it has done was the first of the two.
    letGo: (c, a, _n, l) => {
      const b = driven(c, a, l.id);
      if (!b || l.why !== "gone") return;
      if (b.acted) {
        if (a.memo["spare"] !== 1) return;
        c.memo(a, "spare", 0);
      }
      c.again(b);
    },
    // It has taken hold of something else, and this one goes along.
    otherGrab: (c, a, _n, b) => {
      if (!driven(c, a, b.id)) return;
      if (a.on === null) c.give(a, b.id);
      if (a.memo["spare"] !== 1) return;
      c.memo(a, "spare", 0);
      c.again(b);
    },
  },
  own: {
    name: "Full Burn", grip: 6, text: "Instead: that hand squeezes again and again, each time with {less} grip less, then slips.",
    on: {
      ...idle,
      // The last of its grip goes as hands tire: a wreck is still held if the fight ends here.
      after: (c, a, n) => { for (const b of others(c, a)) if (c.held(a).includes(b.id)) while (b.on !== null && b.grip > n.less) { c.grip(b, -n.less); c.squeeze(b); } },
      tireOther: (c, a, _n, t, b) => (c.held(a).includes(b.id) ? b.grip : t),
    },
  },
  metal: {
    // What was its own rule until 2026-12-24, for a hand that has nothing else to do.
    name: "Double Stroke", grip: 6, text: "If it does not use both, it squeezes {acts:times}. For catching, its grip stays as it is.",
    on: { after: (c, a) => { for (const b of others(c, a)) if (c.held(a).includes(b.id) && (!b.acted || a.memo["spare"] === 1)) c.squeeze(b); } },
  },
});

export const bagOfBolts = part({
  id: "bagOfBolts", name: "Wire Net", family: "taken", rarity: "uncommon", looks: "net", grip: 3, places: 1, n: { each: 0, spread: 0 },
  text: "Grabs every container of a bay, or all that drifts, as one. It covers the bays on both sides, too.",
  job: "picks up the whole floor, and hangs it out before you",
  on: {
    grab: (c, a, n, id, stack, was) => {
      const x = c.thing(id);
      if (!x || (was !== "drift" && stack === null)) return;
      const y = c.bundle([x, ...(stack === null ? c.adrift() : c.back().filter((z) => z.home === stack))]) ?? x;
      if (n.each > 0) c.memo(y, "each", n.each);
      if (n.spread > 0) c.words(y, a);
    },
    covers: (c, _a, _n, id, rib) => { const at = c.thing(id)?.rib ?? null; return at !== null && Math.abs(at - rib) === 1; },
  },
  own: { name: "Sorted", grip: 4, n: { each: 1 }, text: "Every wreck in it pays, not only the largest." },
  metal: {
    name: "Scatter", grip: 4, n: { spread: 1 }, text: "Thrown, it hurts every ship by its whole number.",
    on: { flung: (c, x) => { for (const f of c.s.foes.slice()) c.hurt(f, x.n, x.id); return true; } },
  },
});

/** It hurts the foe by so much and holds that much of it as a wreck. */
const tears = (c: C, a: Hand, id: string, x: number): void => {
  const f = c.foe(id);
  if (!f || !c.held(a).includes(id)) return;
  const { kind } = f;
  c.memo(a, "wreck", "");
  c.hurt(f, x, a);
  const wreck = String(a.memo["wreck"] ?? "");
  if (c.foe(id)) c.swap(a, id, c.wreck(kind, x).id);
  else if (wreck !== "" && a.on !== wreck) takes(c, a, wreck);
};
export const tinOpener = part({
  id: "tinOpener", name: "Shears", family: "taken", rarity: "uncommon", looks: "claw", grip: 3, places: 1, n: { x: 6, thrown: 2 },
  text: "When it grabs a ship, it tears {x} off its hull and holds only that piece: a wreck, which pays like any other.",
  job: "a wreck out of something still alive",
  on: {
    grab: (c, a, n, id) => tears(c, a, id, n.x),
    broke: (c, a, _n, what) => c.memo(a, "wreck", what.wreck ?? ""),
  },
  own: { name: "Sunk Deep", grip: 3, text: "It tears off as much as the ship's pull, if that is more.", on: { grab: (c, a, n, id) => { const f = c.foe(id); if (!f) return; const pull = c.pullOf(f); tears(c, a, id, pull < NEVER ? Math.max(n.x, pull) : n.x); } } },
  metal: {
    name: "Open Breach", grip: 4, text: "The next throw at that ship hurts it {thrown:times} as much.",
    on: { grab: (c, a, n, id) => { const f = c.foe(id); if (!f) return; c.memo(f, "thrown", n.thrown); tears(c, a, id, n.x); } },
  },
});

/** It boils this away by its grip: nobody tires, and her worst wound closes by as much. One under a Cork is left alone. */
const boils = (c: C, a: Hand, id: string, g: number): number | undefined => {
  const x = c.thing(id);
  if (!x) return undefined;
  if (g > 0) {
    const steam = Math.min(g, x.n);
    const open = c.s.wounds.map((w, rib) => (c.holders(`w${rib}`).some((b) => has(b, "cork")) ? 0 : w.n));
    c.rest();
    c.close(open.indexOf(Math.max(...open)), steam);
    c.grow(x, -steam, a.id);
  }
  return 0;
};
export const teaUrn = part({
  id: "teaUrn", name: "Sap Press", family: "taken", rarity: "uncommon", looks: "furnace", grip: 3, places: 1, n: {},
  text: "When it squeezes a container, no hand tires that turn, and your worst wound closes by what it squeezes off.",
  job: "buys time with cargo",
  on: { work: (c, a, _n, id, g) => (c.thing(id)?.kind === "crate" ? boils(c, a, id, g) : undefined) },
  own: { name: "Takes Anything", grip: 4, text: "It does so with a wreck or a missile, too.", on: { work: (c, a, _n, id, g) => boils(c, a, id, g) } },
  metal: {
    name: "Pressed Dry", grip: 4, text: "When it has squeezed one empty, no ship acts that turn.",
    on: { broke: (c, a, _n, what) => { if (what.by === a.id) for (const f of c.s.foes) c.still(f, 1); } },
  },
});

const pressAll = (c: C, a: Hand): void => { for (const b of others(c, a)) if (b.on !== null) c.squeeze(b); };
export const oneWithButtons = part({
  id: "oneWithButtons", name: "Command", family: "taken", rarity: "uncommon", looks: "nerve", grip: 1, places: 1, n: {},
  text: "When it grabs, every other hand squeezes at once, and again as the turn ends.",
  job: "a second end of turn in the middle of this one",
  on: { grab: (c, a) => pressAll(c, a) },
  own: {
    name: "Stand Ready", grip: 4, text: "A hand left with nothing to hold by the first squeeze may act again.",
    on: {
      grab: (c, a) => {
        const held = others(c, a);
        pressAll(c, a);
        for (const b of held) if (b.on === null) c.again(b);
      },
    },
  },
  metal: {
    name: "Second Command", grip: 3, text: "That turn, every other hand squeezes once more after the ships have acted.",
    on: { foesDone: (c, a) => { if (c.s.did.some((did) => did.hand === a.id && (did.verb === "grab" || did.verb === "pass"))) pressAll(c, a); } },
  },
});

const rings = (c: C, a: Hand, on: (b: Hand) => boolean): void => { for (const b of others(c, a)) if (b.on !== null && on(b)) c.squeeze(b); };
const onWound = (c: C, b: Hand): boolean => c.held(b).some(isWound);
/** Whether this hurt was a shot at a foe, and no shot at a rib: out of a hand that shoots, a foe or a wreck she has fire for her, the city. */
const shotAt = (c: C, by: string): boolean => {
  const b = c.hand(by);
  return b ? has(b, "niceGun") || has(b, "sorryGun") : by === "city" || c.holders(by).length > 0;
};
export const dinnerGong = part({
  id: "dinnerGong", name: "Reprisal", family: "taken", rarity: "uncommon", looks: "bell", grip: 3, places: 1, n: {},
  text: "When a blow lands on a ship, container, wreck or missile it holds, every other hand on a ship squeezes.",
  job: "gives you a turn inside theirs",
  on: {
    // A shot at a rib tells both what it hit and what it hurt: it is one shot.
    stop: (c, a) => c.memo(a, "struck", 1),
    hitOnHeld: (c, a, _n, h) => { c.memo(a, "struck", 0); if (!passes(h)) rings(c, a, (b) => onFoe(c, b)); },
    hurtHeld: (c, a, _n, _f, _x, by) => { if (a.memo["struck"] !== 1 && shotAt(c, by)) rings(c, a, (b) => onFoe(c, b)); },
  },
  own: {
    name: "Every Wound", grip: 4, text: "So does every other hand on a wound.",
    on: {
      // What goes through opens its wound first: then the hands on wounds squeeze.
      hitOnHeld: (c, a, _n, h) => {
        c.memo(a, "struck", 0);
        if (passes(h)) return;
        rings(c, a, (b) => onFoe(c, b) || (h.through <= 0 && onWound(c, b)));
        c.memo(a, "rung", h.through > 0 ? h.rib + 1 : 0);
      },
      wounded: (c, a, _n, rib) => {
        if (a.memo["rung"] !== rib + 1) return;
        c.memo(a, "rung", 0);
        rings(c, a, (b) => onWound(c, b) && !onFoe(c, b));
      },
    },
  },
  metal: {
    name: "Silenced", text: "The ship that struck does nothing more this turn.",
    on: {
      stop: (c, a, _n, h) => {
        c.memo(a, "struck", 1);
        if (c.foe(h.by) && !passes(h)) c.memo(a, `hush ${h.by}`, c.s.turn);
      },
      foeActs: (c, a, _n, _act, f) => a.memo[`hush ${f.id}`] !== c.s.turn,
    },
  },
});
