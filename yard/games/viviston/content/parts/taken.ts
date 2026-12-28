// What she tears off them: the taken commons and uncommons. The words and the exact rules: C1 and C2 of the pool.

import { NEVER, part } from "../../fight/types.ts";
import type { Act, Broken, C, Card, Hand, Hit, SeenFoe, SeenThing, Throw } from "../../fight/types.ts";
import { NUMBERS } from "../numbers.ts";
import { meets, passes } from "./blows.ts";
import { biggest, has, lidded, liesOn } from "./lid.ts";

const isWound = (id: string | null): id is string => id !== null && id[0] === "w";
const ribOf = (id: string): number => Number(id.slice(1));
/** Her other hands that hold something and can squeeze it. */
const others = (c: C, a: Hand): readonly Hand[] => c.s.arms.filter((b) => b.id !== a.id && b.on !== null && b.stuck === null && b.out <= 0);
const onFoe = (c: C, a: Hand): boolean => c.held(a).some((id) => c.foe(id) !== undefined);
/** Of these foes the one that stands after a place in their row, round to the first. */
const following = (c: C, slot: number, among: (f: SeenFoe) => boolean): SeenFoe | undefined => {
  const row = c.s.foes.filter(among).sort((p, q) => p.slot - q.slot);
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
  if (b) return deep > 40 ? null : standsAt(c, b.on, deep + 1);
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

/** The last ship before one of its own shutters. */
const itsOwn = (c: C, h: Readonly<Hit>): boolean => c.foe(h.id)?.kind === "everythingInItsPlace" && c.foe(h.by)?.kind === "station";
export const dogLead = part({
  id: "dogLead", name: "Hostage Line", family: "taken", rarity: "common", looks: "cable", grip: 3, places: 1, n: { x: 2, more: 2 },
  text: "Any ship it holds, caught or not, can stand in front of a bay. A blow there hurts it {x:times} as much.",
  job: "a shield that is still alive",
  on: {
    stands: (c, _a, _n, id) => c.foe(id) !== undefined,
    // A lone ship under a Lamp does not sink itself (the lead, 2026-12-22).
    stop: (c, _a, n, h) => {
      if (passes(c, h)) { h.loss = 0; h.through = h.n; }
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
    on: { hurtHeld: (c, a, n) => { if (!c.squeezing) c.grip(a, n.more); } },
  },
});

export const coatHooks = part({
  id: "coatHooks", name: "Ship Hook", family: "taken", rarity: "common", looks: "hook", grip: 1, places: 1, n: { bleed: 5 },
  // The price is a place with nobody in it: a slip by itself costs nothing, for a fresh hand comes (asked for so, 2026-12-23).
  text: "Catches any ship that can be caught, with any grip. Its grip runs out as each turn ends, and one new hand fewer comes.",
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
    name: "Second Cast", grip: 2, text: "When its grip runs out, it grabs the next ship to the right, and costs no new hand.",
    on: {
      letGo: (c, a, _n, l) => {
        // Alone, a foe would be caught for good (the lead, 2026-12-22).
        const f = c.foe(l.id) && c.nextFoe(l.id, (g) => c.lets(g.id, a));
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
  text: "A container, wreck or missile it lets go of stays in front of that bay, with no hand on it. Once a turn, when this hand lets go or throws, it can act again.",
  job: "armor that needs no hand, and a hand that is free again",
  on: {
    letGo: (c, a, n, l) => {
      const x = c.thing(l.id);
      /* a throw is a letting go to whoever reads the card (a player, 2026-12-27) */ if (x && (l.why === "drop" || l.why === "throw") && a.memo["freed"] !== c.s.turn) {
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
    name: "Recovered", grip: 4, n: { back: 1 }, text: "A container broken there with no hand on it is in your bays again, whole.",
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
      if (passes(c, h) || had >= n.blows || !meets(h, "frontDoor")) return;
      c.memo(a, "plated", c.s.turn);
      c.memo(a, "stopped", had + 1);
      c.memo(a, "ram", rammed(a) + h.n);
    },
    adds: (_c, a) => rammed(a),
    threw: (c, a) => c.memo(a, "ram", 0),
  },
  own: { name: "Thicker Plate", grip: 4, n: { blows: 2 }, text: "The second blow, too." },
  metal: {
    name: "Shared Load", grip: 4, text: "Instead: the first blow each turn on what it holds harms nothing. Your next throw is harder by that blow, whichever hand throws.",
    on: { addsOther: (_c, a) => rammed(a), otherThrew: (c, a) => c.memo(a, "ram", 0) },
  },
});

/** The grip of every hand on that ship, its own among them. */
const rams = (c: C, id: string): number => c.holders(id).reduce((n, h) => n + c.power(h), 0);
export const bootScraper = part({
  id: "bootScraper", name: "Ram Head", family: "taken", rarity: "common", looks: "horn", grip: 4, places: 1, n: {},
  // It could not hold, and hit for what every hand held anywhere: iron holds on, and the more hands are on a ship the more it does (2026-12-26).
  text: "When it grabs a ship, it hits it for the grip of every hand on it.",
  job: "lay hold with all you can first, then ram",
  on: { grab: (c, a, _n, id) => { if (c.foe(id)) c.hurt(c.foe(id)!, rams(c, id), a); } },
  own: {
    name: "Clean Break", grip: 5, text: "If that breaks the ship, its wreck is stowed at once.",
    on: { anyBroke: (c, a, _n, what) => { const x = what.by === a.id ? c.thing(what.wreck) : undefined; if (x) c.stow(x); } },
  },
  metal: {
    name: "Carries Through", grip: 5, text: "If that breaks the ship, the rest of the hit goes to the next ship to the right.",
    on: {
      grab: (c, a, _n, id) => {
        const done: string[] = [];
        let f = c.foe(id), x = f === undefined ? 0 : rams(c, id);
        while (f !== undefined && x > 0) {
          const { hull, slot } = f;
          done.push(f.id);
          c.hurt(f, x, a);
          if (c.foe(f.id) !== undefined) return;
          x -= hull;
          const next = following(c, slot, (g) => c.inReach(g));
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
  id: "sorryGun", name: "Parting Blow", family: "taken", rarity: "common", looks: "gun", grip: 2, places: 1, n: { more: 2 },
  // For what that hand had left, where it was the same small blow whichever hand it was: a strong hand let go of early is a blow. Once and not twice: whoever plays for it saves enough (asked for so, 2026-12-24).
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
  id: "looseOne", name: "Twin Lance", family: "taken", rarity: "common", looks: "gun", grip: 2, places: 1, n: { x: 2, more: 3, half: 2 },
  // Harder for each hand on that ship, where every grab was the same small hit: hands belong on one ship (asked for so, 2026-12-24).
  text: "Empty or not, each time another hand grabs a ship, this one hits that ship for {x}, and for {more} more for each hand that was on it already.",
  job: "moves when the others do, and hardest where they gather",
  on: { otherGrab: (c, a, n, b, id) => { const f = c.foe(id); if (f && !a.limp) c.hurt(f, lance(c, a, n, c.holders(id).filter((h) => h.id !== b.id).length), a); } },
  own: { name: "Half Release", grip: 3, text: "It hits harder by half the number of a container, wreck or missile it holds." },
  metal: { name: "Answers Blows", grip: 3, text: "So it does each time a ship strikes: that ship.", on: { foeFires: (c, a, n, f) => { if (!a.limp) c.hurt(f, lance(c, a, n, c.holders(f.id).length), a); } } },
});

export const kettleLid = part({
  id: "kettleLid", name: "Heavy Lid", family: "taken", rarity: "common", looks: "furnace", grip: 2, places: 1, n: {},
  text: "Caught or not, the ship it holds does not strike its largest blow. With only one, it does not strike at all.",
  job: "half a hold, and still worth it",
  on: { ends: (c, a) => liesOn(c, a), foeActs: (c, a, _n, act, f) => !lidded(c, a, f) || act !== biggest(f) },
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
  text: "Can't throw or let go. +{each} grip each time another hand lets go, for any reason.",
  job: "what the others let go of it takes for itself",
  on: { canDrop: () => false, throws: () => false, otherLetGo: (c, a, n) => c.grip(a, n.each) },
  own: { name: "Takes the Load", grip: 4, text: "The grip of other hands on what it holds doesn't fall.", on: { tireOther: (c, a, _n, t, b) => (c.held(a).some((id) => c.held(b).includes(id)) ? 0 : t) } },
  metal: {
    name: "Bites Again", grip: BITES, text: "When what it holds breaks or is gone, it grabs the next ship to the right. A wreck it drops.",
    on: {
      grab: (c, a, _n, id) => noted(c, a, id),
      // The foe broke in this hand and its wreck is here: the wreck drifts, the hand is on the next.
      broke: (c, a, _n, what) => {
        const f = following(c, Number(a.memo["slot"] ?? -1), (g) => c.lets(g.id, a));
        if (what.kind !== "foe" || what.wreck === null || a.on !== what.wreck || !f) return;
        c.swap(a, what.wreck, f.id);
        again(c, a);
        noted(c, a, f.id);
      },
      letGo: (c, a, _n, l) => {
        const f = following(c, Number(a.memo["slot"] ?? -1), (g) => c.lets(g.id, a));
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
  id: "wrongWayUp", name: "Wound Plug", family: "taken", rarity: "common", looks: "gun", grip: 3, places: 1, n: {},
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
  id: "jackInTheBox", name: "Burst Hatch", family: "taken", rarity: "common", looks: "container", grip: 4, places: 1, n: {},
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

/** The ships of a throw that are still there: the one that flew and the one it hit. */
const crashed = (c: C, t: Throw): readonly SeenFoe[] => [t.id, t.hit[0] ?? null].flatMap((id) => c.foe(id) ?? []);
/** What this ship had ready hits that one, though it has broken: its wreck strikes with its last blows. Once a turn: in a chain it has nothing ready any more. */
const strikesWith = (c: C, a: Hand, id: string, at: SeenFoe): void => {
  const it = c.foe(id) ?? c.thing(String(a.memo[`wreck ${id}`] ?? "")), key = `fired ${id}`;
  if (!it || !c.foe(at.id) || c.s.arms.some((b) => b.memo[key] === c.s.turn)) return;
  c.memo(a, key, c.s.turn);
  c.firesAt(it, at);
};
const jams = (c: C, a: Hand, n: { readonly blows: number; readonly turns: number }, t: Throw): void => {
  if (t.kind !== "foe") return;
  const [one, other] = crashed(c, t), met = t.hit[0], crash = `${c.s.turn}.${c.s.now.threw}`;
  // Two such hands are one crash.
  if (n.blows > 0 && one !== undefined && met !== undefined && !c.s.arms.some((b) => b.memo["crash"] === crash)) {
    c.memo(a, "crash", crash);
    strikesWith(c, a, t.id, other ?? one);
    strikesWith(c, a, met, one);
  }
  // Caught, so whoever can throw a ship at once throws it on. What nothing can catch is kept still all the same.
  for (const f of crashed(c, t)) { c.keep(f, n.turns); c.still(f, n.turns); }
};
export const pileUp = part({
  id: "pileUp", name: "Pile-Up", family: "taken", rarity: "common", looks: "claw", grip: 3, places: 1, n: { blows: 0, turns: 1 },
  // What a thrown ship leaves over struck in the same turn. Caught, and not only still: the one that is hit can be thrown at the next (asked for so, 2026-12-24).
  text: "A ship you throw and the ship it hits are caught this turn.",
  job: "a throw takes two ships out of the turn, and the second can fly on",
  on: {
    anyBroke: (c, a, _n, what) => { if (what.kind === "foe" && what.wreck !== null) c.memo(a, `wreck ${what.id}`, what.wreck); },
    threw: (c, a, n, t) => jams(c, a, n, t),
    otherThrew: (c, a, n, t) => { if (!a.limp) jams(c, a, n, t); },
  },
  own: { name: "Head-On", grip: 4, n: { blows: 1 }, text: "The blows both had ready hit the one that is left." },
  metal: { name: "Long Daze", grip: 4, n: { turns: 2 }, text: "The one that is left is caught next turn, too." },
});

// ---------------------------------------------------------------------------
// Uncommons.

export const bigLoudOne = part({
  id: "bigLoudOne", name: "Throwing Spar", family: "taken", rarity: "uncommon", looks: "battery", grip: 3, places: 1, n: {},
  // It counts by the throws of the turn (asked for so, 2026-12-24): alone it is one container, late.
  text: "Can throw what it grabs at once. It lands as the turn ends. Whatever else you throw this turn adds its number to it.",
  job: "one blow out of all that is thrown in a turn",
  on: {
    again: (c, _a, _n, id) => c.thing(id) !== undefined,
    hurls: (c, a, _n, id, to) => {
      const x = c.thing(id);
      if (!x || !c.foe(to)) return false;
      c.words(x, a);
      // All that was thrown this turn, itself with all that makes its throw harder.
      c.grow(x, (c.s.now.flung ?? 0) - x.n, a.id);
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
    // It said caught and kept the ship still as well: one such hand and a wreck a turn, and the Absolute opened no shutter for the rest of the fight. A third of the strongest decks had it (found 2026-12-27).
    on: { lands: (c, _x, _n, f) => { if (f) c.catches(f); } },
  },
});

/** Whom a Long Lance hits next on the way out; undefined: nobody is left to the right, or it is on its way back. */
const onward = (c: C, id: string, done: readonly string[]): string | undefined => (c.thing(id) && new Set(done).size === done.length ? behind(c, done.at(-1) ?? null)?.id : undefined);
export const longNose = part({
  id: "longNose", name: "Long Lance", family: "taken", rarity: "uncommon", looks: "horn", grip: 2, places: 1, n: { takes: 0 },
  // The throw goes through the whole row and costs nothing, so that throwing pays; one place, for two weighed more than the throw; and a grip of 2, for the throw alone is worth more than a Palm (asked for so, 2026-12-24).
  text: "Can throw what it grabs at once, through every ship to the right, and has it back whole.",
  job: "one throw through the whole row",
  on: {
    again: (c, _a, _n, id) => c.thing(id) !== undefined,
    pierces: (c, _a, _n, id) => c.thing(id) !== undefined,
    fliesOn: (c, _a, _n, id, done) => onward(c, id, done) ?? null,
    comesBack: (c, _a, _n, id) => (c.thing(id) ? "whole" : undefined),
  },
  own: {
    name: "Comes Round", grip: 3, text: "On its way back it hits every ship again.",
    // With nobody left to the right it goes from the last one it hit back to the first.
    on: { fliesOn: (c, _a, _n, id, done) => { const row = [...new Set(done)]; return onward(c, id, done) ?? (c.thing(id) ? row.toReversed()[done.length - row.length] : undefined) ?? null; } },
  },
  // Twice: with the number once it added next to nothing to the plain one, and Comes Round was taken each time (asked for so, 2026-12-24).
  metal: { name: "Gathers Wrecks", grip: 3, n: { takes: 2 }, text: "The throw takes each wreck along, and grows by {takes:times} its number.", on: { gathers: (_c, _a, n) => n.takes } },
});

/** This shoots at the weakest foe, and stays. */
const shoots = (c: C, a: Hand, x: number): void => { const f = c.weakest(); if (f) c.hurt(f, x, a); };
export const niceGun = part({
  id: "niceGun", name: "Wreck Driver", family: "taken", rarity: "uncommon", looks: "gun", grip: 4, places: 1, n: { x: 2, less: 3 },
  text: "Instead of a squeeze, a wreck it holds strikes the ship with the least hull for {x:times} its number each turn, and loses nothing by it.",
  job: "a wreck is a weapon until it is pay",
  on: { work: (c, a, n, id) => { const x = c.thing(id); if (x?.kind !== "wreck") return; shoots(c, a, x.n * n.x); return 0; } },
  own: {
    name: "Linked Drivers", grip: 5, text: "So does a wreck in any other hand.",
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
  text: "Put it on a hand that holds something: that hand takes no place, and only this one loses grip.", gives: "hand",
  job: "more hands than you have room for",
  on: { placesOther: (c, a, n, p, b) => (c.held(a).includes(b.id) ? n.free : p) },
  own: {
    name: "Long Perch", grip: 6, text: "No hand further down that chain takes a place.",
    on: {
      placesOther: (c, a, n, p, b) => {
        let row = c.held(a);
        for (let deep = 0; row.length > 0 && deep < 40; deep++) {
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

/** How often this Squeeze Engine has squeezed since it took hold. */
const beats = (a: Hand): number => Number(a.memo["beats"] ?? 0);
/** It squeezes in time with a hand that has opened. */
const strokes = (c: C, a: Hand, n: { readonly x: number; readonly more: number }, slips: boolean, l: { readonly why: string }): void => {
  if (a.on === null || (l.why === "slip" && !slips)) return;
  const harder = n.more * beats(a);
  c.memo(a, "beats", beats(a) + 1);
  for (let i = 0; i < n.x && a.on !== null; i++) c.squeeze(a, harder);
};
export const goodBoots = part({
  id: "goodBoots", name: "Squeeze Engine", family: "taken", rarity: "uncommon", looks: "engine", grip: 2, places: 1, n: { x: 1, more: 3 },
  // It hung on another hand and made that one squeeze: iron holds the ship itself (2026-12-26). It wants hands that open, and those come back.
  text: "It squeezes when another hand lets go or throws, {more} harder than last time.",
  job: "squeezes in time with all the others, harder and harder",
  now: { text: "The next squeeze is {next} harder.", n: (_c, a, n) => (a.on === null || beats(a) === 0 ? null : { next: n.more * beats(a) }) },
  on: { otherLetGo: (c, a, n, _b, l) => strokes(c, a, n, false, l), letGo: (c, a) => c.memo(a, "beats", 0) },
  own: { name: "Full Burn", grip: 3, text: "So it does when another hand's grip runs out.", on: { otherLetGo: (c, a, n, _b, l) => strokes(c, a, n, true, l) } },
  metal: { name: "Double Stroke", grip: 3, n: { x: 2 }, text: "It squeezes {x:times} each time." },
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

/** It hurts the foe by so much and holds that much of it as a wreck, which pays if nothing has taken any hull off that ship before. */
const tears = (c: C, a: Hand, id: string, x: number): void => {
  const f = c.foe(id);
  if (!f || !c.held(a).includes(id)) return;
  const { kind } = f, unhurt = f.hurt !== true && f.hull >= f.max;
  c.memo(a, "wreck", "");
  c.hurt(f, x, a);
  const wreck = String(a.memo["wreck"] ?? "");
  if (c.foe(id)) { const piece = c.wreck(kind, x); if (!unhurt) c.pays(piece, 0); c.swap(a, id, piece.id); }
  else if (wreck !== "" && a.on !== wreck) takes(c, a, wreck);
};
export const tinOpener = part({
  id: "tinOpener", name: "Shears", family: "taken", rarity: "uncommon", looks: "claw", grip: 3, places: 1, n: { x: 6, thrown: 2 },
  // Each piece paid, and a caught last ship was a mine (asked for so, 2026-12-24, and the words).
  text: "When it grabs a ship, it tears {x} off its hull and holds only that piece, a wreck. The piece pays if the ship was unhurt.",
  job: "a wreck out of something still alive",
  on: {
    grab: (c, a, n, id) => tears(c, a, id, n.x),
    broke: (c, a, _n, what) => c.memo(a, "wreck", what.wreck ?? ""),
  },
  own: { name: "Sunk Deep", grip: 3, text: "It tears off as much as the grip that catches the ship, if that is more.", on: { grab: (c, a, n, id) => { const f = c.foe(id); if (!f) return; const pull = c.pullOf(f); tears(c, a, id, pull < NEVER ? Math.max(n.x, pull) : n.x); } } },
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
  id: "teaUrn", name: "Blood Press", family: "taken", rarity: "uncommon", looks: "furnace", grip: 3, places: 1, n: {},
  text: "When it squeezes a container, no hand loses grip that turn, and your worst wound closes by what it squeezes off.",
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
    name: "Stand Ready", grip: 4, text: "A hand whose ship breaks in the first squeeze can act again.",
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
/** A blow has landed on what stands before a bay, whoever holds it or nobody. */
const answers = (c: C, a: Hand, _n: unknown, h: Readonly<Hit>): void => { if (!passes(c, h)) rings(c, a, (b) => onFoe(c, b)); };
/** The same with the hands on wounds. What goes through opens its wound first: then they squeeze. */
const answersAll = (c: C, a: Hand, _n: unknown, h: Readonly<Hit>): void => {
  if (passes(c, h)) return;
  rings(c, a, (b) => onFoe(c, b) || (h.through <= 0 && onWound(c, b)));
  c.memo(a, "rung", h.through > 0 ? h.rib + 1 : 0);
};
const hushes = (c: C, a: Hand, _n: unknown, h: Hit): void => { if (c.foe(h.by) && !passes(c, h)) c.memo(a, `hush ${h.by}`, c.s.turn); };
export const dinnerGong = part({
  id: "dinnerGong", name: "Reprisal", family: "taken", rarity: "uncommon", looks: "bell", grip: 3, places: 1, n: {},
  // Only what it held itself counted: that waited for a blow on one thing, while everything else she had kept the blows away (asked for so by the lead, 2026-12-26).
  text: "When a blow lands on anything that stands in front of a bay, every other hand on a ship squeezes.",
  job: "gives you a turn inside theirs",
  on: { hitOnHeld: answers, hitOnOther: answers },
  own: {
    name: "Every Wound", grip: 4, text: "So does every other hand on a wound.",
    on: {
      hitOnHeld: answersAll, hitOnOther: answersAll,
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
      stop: hushes, stopOther: hushes,
      foeActs: (c, a, _n, _act, f) => a.memo[`hush ${f.id}`] !== c.s.turn,
    },
  },
});

/** Ships whose pull is being asked about, so that two lines that ask of each other's end. */
const towed = new Set<string>();
/** The most pull any ship can have while this hand holds one; null: it sets no limit. A pull no grip reaches is none. */
const limit = (c: C, a: Hand): number | null => { const held = c.foe(a.on), p = held === undefined ? NEVER : c.pullOf(held); return p >= NEVER ? null : p; };
/** What a ship loses of its own pull by this hand, for good or for as long as it holds. */
const slack = (c: C, a: Hand, f: SeenFoe): number => { const most = limit(c, a); return most === null || f.pull >= NEVER ? 0 : Number(f.memo["towed"] ?? 0) + Math.max(0, f.pull - most); };
export const convoyLine = part({
  id: "convoyLine", name: "Speed Limit", family: "taken", rarity: "uncommon", looks: "cable", grip: 3, places: 1, n: {},
  // Which ship one holds, and that the smallest is worth keeping: nothing asked for that (asked for so, 2026-12-24). It needed a weak ship beside a strong one: so the one it holds is weak (these words asked for so by the lead, 2026-12-26).
  text: "The ship it holds takes half the grip to catch, and no other ship takes more than that.",
  job: "keep the small one, and take the large ones with a hand each",
  on: {
    // One that has the half for good is not halved again.
    pull: (_c, a, _n, p, f) => (p < NEVER && f.id === a.on && f.memo["halved"] !== 1 ? Math.ceil(p / 2) : p),
    pullMost: (c, a, _n, f) => {
      if (a.on === null || f.id === a.on || towed.has(a.on)) return NEVER;
      const outer = !towed.has(f.id);
      towed.add(f.id);
      try { return limit(c, a) ?? NEVER; } finally { if (outer) towed.delete(f.id); }
    },
  },
  own: {
    name: "Standing Limit", grip: 4, text: "Once it has held for a turn, that stays so for this fight.",
    on: {
      night: (c, a) => {
        const most = a.turns >= 1 ? limit(c, a) : null;
        const held = c.foe(a.on);
        if (most !== null && held && held.memo["halved"] !== 1) { const less = Math.floor(held.pull / 2); c.memo(held, "halved", 1); c.memo(held, "towed", Number(held.memo["towed"] ?? 0) + less); c.pull(held, -less); }
        if (most !== null) for (const f of c.s.foes) if (f.id !== a.on && f.pull > most && f.pull < NEVER) { c.memo(f, "towed", Number(f.memo["towed"] ?? 0) + f.pull - most); c.pull(f, most - f.pull); }
      },
    },
  },
  metal: {
    name: "Burned Out", grip: 4, text: "Each turn, every ship is hurt by the grip that this saves on it.",
    on: { after: (c, a) => { if (a.on !== null) for (const [f, x] of c.s.foes.map((g) => [g, slack(c, a, g)] as const)) if (x > 0) c.hurt(f, x, a); } },
  },
});

/** The districts that still fight, or once it has grown so those that have gone dark. The radio calls their people: they load, fuel and mend that ship, and it breaks from the inside. Whoever did it has to hide, so three lights go out after it (a city's uprising and no mirror: asked for so by the owner, 2026-12-27). */
const glare = (c: C, n: { readonly each: number; readonly dark: number; readonly all: number }): number => n.each * (n.dark > 0 ? c.s.lights : Math.max(0, n.all - c.s.lights));
export const burningGlass = part({
  id: "burningGlass", name: "Rebel Radio", family: "taken", rarity: "uncommon", looks: "lamp", grip: 3, places: 1, n: { each: 1, dark: 3, all: NUMBERS.start.lights, next: 0 },
  // The run pays, and not this fight (asked for so, 2026-12-24).
  // It had to have held the ship a turn before: by then the ship was caught or broken (asked for so by the lead, 2026-12-26).
  text: "Once a fight, it can hurt the ship it holds by {each} for each light of the city. {dark:word} then go out.",
  job: "the whole city rises against one ship, and is darker after",
  now: { text: "{sum} now.", n: (c, a, n) => (a.ever["called"] === 1 ? null : { sum: glare(c, n) }), or: "Not again in this fight." },
  on: {
    usesNow: () => true,
    uses: (c, a, n) => (a.ever["called"] !== 1 && glare(c, n) > 0 ? c.held(a).filter((id) => c.foe(id) !== undefined) : []),
    use: (c, a, n, to) => {
      const f = c.foe(to), x = glare(c, n), next = n.next > 0 ? behind(c, to) : undefined;
      if (!f) return;
      c.ever(a, "called", 1);
      // The city's doing, and no squeeze of this hand.
      c.hurt(f, x, "city");
      if (next && c.foe(next.id)) c.hurt(next, x, "city");
      c.darken(n.dark);
    },
  },
  own: { name: "Underground", grip: 4, n: { dark: 0 }, text: "Instead: once a fight, it can hurt the ship it holds by {each} for each of the city's lights that are dark. No more go out." },
  metal: { name: "Pass It On", grip: 4, n: { next: 1 }, text: "The next ship to the right is hurt as much." },
});

/** How far this stands from the ship in the jaws, in bays; null: one of the two stands nowhere. */
const apart = (f: SeenFoe | undefined, rib: number | null): number | null => (f === undefined || f.rib === null || rib === null || f.rib === rib ? null : Math.abs(f.rib - rib));
/** A container, a wreck or a missile that stands before a bay, held there or not. */
const guards = (c: C, x: SeenThing): boolean => x.rib !== null && ["crate", "wreck", "shell"].includes(x.kind) && x.land === null && (x.stands || c.holders(x.id).length > 0);
/** What one before another bay adds to the squeeze. */
const jaw = (c: C, f: SeenFoe | undefined, x: SeenThing, far: number): number => {
  const off = apart(f, x.rib);
  return off !== null && off <= far && guards(c, x) ? x.n : 0;
};
/** And a caught ship beside it. A pull of `NEVER` is no number. */
const flank = (c: C, f: SeenFoe | undefined, g: SeenFoe, hulls: number): number => (hulls > 0 && g.id !== f?.id && apart(f, g.rib) === 1 && c.caught(g) && c.pullOf(g) < NEVER ? c.pullOf(g) : 0);
const jaws = (c: C, id: string | null, n: { readonly far: number; readonly hulls: number }): number => {
  const f = c.foe(id);
  return c.s.things.reduce((sum, x) => sum + jaw(c, f, x, n.far), 0) + c.s.foes.reduce((sum, g) => sum + flank(c, f, g, n.hulls), 0);
};
export const cargoVise = part({
  id: "cargoVise", name: "Cargo Vise", family: "taken", rarity: "uncommon", looks: "hook", grip: 3, places: 1, n: { far: 1, hulls: 0 },
  // Two players laid it on a loose ship beside their containers and saw nothing come of it (2026-12-28): it counts from the bay that the ship stands in front of.
  text: "As the turn ends, it squeezes a ship in front of a bay harder by the number of each container, wreck or missile in front of the bays beside it.",
  job: "turns what guards the bays beside a caught ship into its squeeze",
  now: { text: "{sum} harder now.", n: (c, a, n) => { const sum = jaws(c, a.on, n); return sum > 0 ? { sum } : null; } },
  seat: {
    bays: (c, a, n) => { const f = c.foe(a.on); return c.s.wounds.flatMap((_, rib) => { const off = apart(f, rib); return off !== null && off <= n.far ? [rib] : []; }); }, text: "{sum} harder",
    n: (c, a, n, id) => {
      const f = c.foe(a.on), x = c.thing(id), g = c.foe(id);
      const sum = id === a.on ? jaws(c, id, n) : x !== undefined ? jaw(c, f, x, n.far) : g !== undefined ? flank(c, f, g, n.hulls) : 0;
      return sum > 0 ? { sum } : null;
    },
  },
  // Only once a turn: at every squeeze it took 48 off a ship in one turn with Full Burn, and 66 with Long Jaws (counted 2026-12-24).
  on: { work: (c, _a, n, id, g, ends) => (ends !== true || c.foe(id) === undefined ? undefined : g + jaws(c, id, n)) },
  own: { name: "Long Jaws", grip: 4, n: { far: 4 }, text: "Those in front of your other bays, too." },
  metal: { name: "Hull on Hull", grip: 4, n: { hulls: 1 }, text: "A caught ship beside it as well, by the grip that catches it." },
});

/** How often it has dragged a ship this turn. It stays with the card, so that one that comes back in the same turn has no second one. */
const drags = (c: C, a: Hand): number => { const [turn, n] = String(a.ever["hauls"] ?? "").split(":"); return Number(turn) === c.s.turn ? Number(n) : 0; };
export const keelhaul = part({
  id: "keelhaul", name: "Keelhaul", family: "taken", rarity: "uncommon", looks: "hook", grip: 3, places: 1, n: { times: 1, less: 1, hits: 0 },
  // Read by three who had not seen it: "then lose 1 grip" was taken for this hand alone by all three (asked for so, 2026-12-24).
  text: "Once a turn, if its ship is caught, drag it along your bays. At each bay it gets to, every hand on it squeezes, and each of those hands loses {less} grip. The ship can't come loose on the way.",
  job: "drags a ship along her, and at every bay the hands on it do what they do there",
  seat: {
    // One that stands nowhere yet is set down at an end, for the whole way. Otherwise every bay is one to go to.
    bays: (c, a, n) => { const f = c.foe(a.on); return f === undefined || drags(c, a) >= n.times ? [] : f.rib === null ? [0, c.s.wounds.length - 1] : c.s.wounds.flatMap((_, rib) => (rib === f.rib ? [] : [rib])); },
    text: "", n: () => null,
  },
  on: {
    hauls: (c, a, n) => (drags(c, a) < n.times ? n.less : null),
    hauled: (c, a, n, f, by, nth) => {
      if (by !== a.id) return;
      if (nth === 0) c.ever(a, "hauls", `${c.s.turn}:${drags(c, a) + 1}`);
      if (n.hits > 0) for (const x of c.s.things) if (x.rib === f.rib && guards(c, x) && c.foe(f.id)) c.hurt(f, x.n, "scrape");
    },
  },
  own: { name: "There and Back", grip: 4, n: { times: 2 }, text: "It does that {times:times} a turn." },
  metal: { name: "Scraped", grip: 4, n: { hits: 1 }, text: "What stands there hits it, too." },
});
