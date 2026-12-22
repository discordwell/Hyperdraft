// What she tears off them: the taken commons and uncommons. The words and the exact rules: C1 and C2 of the pool.

import { part } from "../../fight/types.ts";
import type { Act, C, Card, Hand, Hit, SeenFoe } from "../../fight/types.ts";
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
  id: "readingLamp", name: "Reading Lamp", family: "taken", rarity: "common", looks: "lamp", grip: 3, places: 1, n: { glare: 5 },
  text: "Every shot comes to the rib where what it holds stands.",
  job: "chooses where all of them aim",
  on: {
    grab: (c, a) => {
      c.memo(a, "lit", c.s.turn * 100 + c.s.did.length);
      if (c.s.lure !== null) c.lure(null);
    },
    aimed: (c, a, _n, rib) => lightOf(c, a) ?? rib,
  },
  own: {
    name: "Left On", grip: 5, text: "When it lets go, the light stays on that rib.",
    on: {
      letGo: (c, a, _n, l) => {
        const rib = l.rib ?? standsAt(c, l.id);
        if (rib !== null && !c.s.arms.some((b) => b.id !== a.id && b.on !== null && has(b, "readingLamp"))) c.lure(rib);
      },
    },
  },
  metal: {
    name: "Glare", grip: 4, text: "Whoever shoots there is hurt by {glare}.",
    on: { foeFires: (c, a, n, f, act) => { const rib = lightOf(c, a); if (rib !== null && act.rib === rib) c.hurt(f, n.glare, a); } },
  },
});

/** A shot of the very foe that stands there: it goes past it, and has hit nothing. */
const passes = (h: Readonly<Hit>): boolean => h.by === h.id;
export const dogLead = part({
  id: "dogLead", name: "Dog Lead", family: "taken", rarity: "common", looks: "cable", grip: 3, places: 1, n: { more: 2 },
  text: "The foe it holds stands in front of a rib, caught or not. Its own shots pass it.",
  job: "a shield that is still alive",
  on: {
    stands: (c, _a, _n, id) => c.foe(id) !== undefined,
    // A lone ship under a Lamp does not sink itself (the lead, 2026-12-22).
    stop: (_c, _a, _n, h) => { if (passes(h)) { h.loss = 0; h.through = h.n; } },
  },
  own: {
    name: "Long Lead", grip: 4, text: "It stands in front of the ribs on both sides as well.",
    on: { covers: (c, _a, _n, id, rib) => { const at = c.foe(id)?.rib ?? null; return at !== null && Math.abs(at - rib) === 1; } },
  },
  metal: {
    name: "Choke Chain", text: "Each hit on that foe: +{more} grip.",
    // What the hands on it squeeze out of it is not a hit.
    on: { hurtHeld: (c, a, n, f, _x, by) => { if (by !== "hands" && !c.holders(f.id).some((b) => b.id === by)) c.grip(a, n.more); } },
  },
});

export const coatHooks = part({
  id: "coatHooks", name: "Coat Hooks", family: "taken", rarity: "common", looks: "hook", grip: 1, places: 1, n: { bleed: 5 },
  text: "A foe it holds is caught, whatever its pull. It slips every turn.",
  job: "one sure catch for one turn",
  on: {
    catches: () => true,
    tire: (_c, a) => a.grip,
    // It slips though a hand holds it, and though nobody tires.
    night: (c, a) => { if (a.on !== null && a.memo["hung"] !== c.s.turn) c.grip(a, -a.grip); },
  },
  own: {
    name: "Row of Pegs", grip: 2, text: "Slips off a foe: grabs the next one, if there is another.",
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
    name: "Barbed", text: "A foe it lets go of bleeds {bleed} while no hand is on it.",
    on: { letGo: (c, _a, n, l) => { const f = c.foe(l.id); if (f) c.bleedFoe(f, n.bleed); } },
  },
});

export const doorstop = part({
  id: "doorstop", name: "Doorstop", family: "taken", rarity: "common", looks: "plate", grip: 3, places: 1, n: { props: 0, dry: 0 },
  text: "A thing it lets go of stays standing at its rib.",
  job: "armour that needs no hand",
  on: {
    letGo: (c, _a, n, l) => {
      const x = c.thing(l.id);
      if (!x || !l.last || (l.why !== "drop" && l.why !== "slip" && l.why !== "made")) return;
      const rib = l.rib ?? [0, 1, 2, 3, 4].find((r) => c.front(r) === undefined);
      if (rib === undefined) return;
      c.stand(x, rib);
      if (n.props > 0) c.pays(x, n.props);
      if (n.dry > 0) c.memo(x, "dry", n.dry);
    },
  },
  own: { name: "Propped", grip: 4, n: { props: 1 }, text: "What stands so pays when the fight ends." },
  metal: { name: "Wedge", grip: 5, n: { dry: 1 }, text: "A wound behind it does not bleed." },
});

export const frontDoor = part({
  id: "frontDoor", name: "Somebody's Front Door", family: "taken", rarity: "common", looks: "plate", grip: 3, places: 1, n: { cost: 1 },
  text: "A hit on a thing or foe it holds costs it {cost} grip, and nothing else.",
  job: "counts hits, not how hard they are",
  on: {
    stop: (c, a, n, h) => {
      // Of two Doors on one thing, the first pays.
      if (passes(h) || (h.loss === 0 && h.through === 0)) return;
      h.loss = h.through = 0;
      c.grip(a, -n.cost);
    },
  },
  own: {
    name: "On the Latch", grip: 4, text: "A hit smaller than its grip costs nothing.",
    on: {
      stop: (c, a, n, h) => {
        if (passes(h) || (h.loss === 0 && h.through === 0)) return;
        h.loss = h.through = 0;
        if (h.n >= c.power(a)) c.grip(a, -n.cost);
      },
    },
  },
  metal: {
    name: "Tradesmen's Entrance", grip: 4, text: "Another hand on the same thing pays instead.",
    on: {
      stop: (c, a, n, h) => {
        if (passes(h) || (h.loss === 0 && h.through === 0)) return;
        h.loss = h.through = 0;
        const pays = c.holders(h.id).filter((b) => b.id !== a.id).reduce<Hand | undefined>((p, q) => (p !== undefined && p.grip >= q.grip ? p : q), undefined);
        c.grip(pays ?? a, -n.cost);
      },
    },
  },
});

const scrape = (c: C, a: Hand, n: { readonly more: number }, id: string): number => c.power(a) + (c.holders(id).length === 0 ? n.more : 0);
export const bootScraper = part({
  id: "bootScraper", name: "Boot Scraper", family: "taken", rarity: "common", looks: "horn", grip: 8, places: 1, n: { more: 5 },
  text: "Hits a foe with its grip, and {more} harder if no hand holds it. Holds nothing.",
  job: "hurts what cannot be held",
  on: {
    canGrab: () => false,
    strike: (c, a, n, id) => { const f = c.foe(id); if (f) c.hurt(f, scrape(c, a, n, id), a); },
  },
  own: {
    name: "On the Mat", grip: 10, text: "But if the foe breaks, the wreck is in this hand.",
    on: { anyBroke: (c, a, _n, what) => { if (what.by === a.id && what.wreck !== null && a.on === null) takes(c, a, what.wreck); } },
  },
  metal: {
    name: "Both Boots", grip: 11, text: "What is over hits the next foe.",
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
  id: "letterbox", name: "Letterbox", family: "taken", rarity: "common", looks: "jaw", grip: 2, places: 1, n: {},
  text: "Once a fight, it can grab a shot before it is fired. It holds it as a shell.",
  job: "turns their shot into her stone",
  // Once: 2026-12-22, measured. Every turn, one of them stopped more than any other common part, and whoever chose by worth took it.
  on: {
    canGrab: (c, a, _n, id) => { const f = shooter(c, id); return f && !c.caught(f) && a.ever["posted"] !== 1 ? true : undefined; },
    grab: (c, a) => void posted(c, a),
  },
  now: { text: "Not again in this fight.", n: (_c, a) => (a.ever["posted"] === 1 ? {} : null) },
  own: {
    name: "Second Post", grip: 4, text: "It grabs all the shots of that foe, as one.",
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
    name: "Return to Sender", grip: 4, text: "Can throw it the turn it grabs it.",
    on: { again: (c, _a, _n, id) => c.thing(id)?.kind === "shell" },
  },
});

/** How many times this Gun has shot this turn. */
const shotsNow = (c: C, a: Hand): number => (a.memo["on"] === c.s.turn ? Number(a.memo["shots"] ?? 0) : 0);
export const sorryGun = part({
  id: "sorryGun", name: "The Sorry Gun", family: "taken", rarity: "common", looks: "gun", grip: 2, places: 1, n: { x: 3 },
  text: "While it holds, each hand that lets go shoots the weakest foe for {x}.",
  job: "a small gun with her clumsiness for a trigger",
  on: { otherLetGo: (c, a, n) => { const f = c.weakest(); if (a.on !== null && f) c.hurt(f, n.x, a); } },
  own: {
    name: "Terribly Sorry", grip: 3, text: "{x} more each time this turn.",
    now: { text: "The next is {next}.", n: (c, a, n) => ({ next: n.x * (shotsNow(c, a) + 1) }) },
    on: {
      otherLetGo: (c, a, n) => {
        const f = c.weakest();
        if (a.on === null || !f) return;
        const k = shotsNow(c, a) + 1;
        c.memo(a, "on", c.s.turn);
        c.memo(a, "shots", k);
        c.hurt(f, n.x * k, a);
      },
    },
  },
  metal: {
    name: "No Hard Feelings", grip: 3, text: "Also while it lies among the spent.",
    on: { lying: (c, card, n, m, where) => { const f = c.weakest(); if (m.t === "letGo" && where === "gone" && f) c.hurt(f, n.x, card.id); } },
  },
});

/** It throws what it holds at the foe the other throw was for; that one gone, at the weakest. */
const joins = (c: C, a: Hand, to: string): void => {
  if (!loose(c, a.on)) return;
  const f = (to === a.on ? undefined : c.foe(to)) ?? c.weakest(a.on);
  if (f) c.hurl(a.on, f.id);
};
export const looseOne = part({
  id: "looseOne", name: "The Loose One", family: "taken", rarity: "common", looks: "gun", grip: 3, places: 1, n: { half: 2 },
  text: "When another hand throws, it throws what it holds too, at the same foe.",
  job: "a throw that costs no act",
  on: { otherThrew: (c, a, _n, t) => { if (t.act && !isWound(t.to)) joins(c, a, t.to); } },
  own: {
    name: "Half Measures", grip: 4, text: "Instead: throws half of what it holds each time another hand throws, at the same foe.",
    on: {
      otherThrew: (c, a, n, t) => {
        if (!t.act || isWound(t.to)) return;
        const x = c.thing(a.on);
        // A foe is not halved, and what is too small for it goes whole.
        if (!x || x.n < n.half) return joins(c, a, t.to);
        const f = c.foe(t.to) ?? c.weakest();
        if (!f) return;
        const part = Math.floor(x.n / n.half);
        c.grow(x, -part, a.id);
        c.hurl(c.scrap(part).id, f.id);
      },
    },
  },
  metal: {
    name: "Swings Round", grip: 4, text: "It answers a foe's shot, too.",
    on: {
      foeFires: (c, a, _n, f) => {
        if (a.memo["swung"] === c.s.turn) return;
        c.memo(a, "swung", c.s.turn);
        if (a.on !== f.id && loose(c, a.on)) c.hurl(a.on, f.id);
      },
    },
  },
});

/** The largest of what a foe fires this turn; of equals the first. */
const biggest = (f: SeenFoe): Act | undefined =>
  f.acts.reduce<Act | undefined>((p, q) => ((q.t === "shot" || q.t === "lob" || q.t === "blast") && (q.in ?? 0) <= 0 && q.n !== undefined && q.n > (p?.n ?? 0) ? q : p), undefined);
/** Whether the lid is on this foe: the one it holds, or with Every Lid all of that name. */
const lidded = (c: C, a: Hand, f: SeenFoe): boolean => c.held(a).some((id) => id === f.id || (c.foe(id)?.kind === f.kind && has(a, "kettleLid", "own")));
export const kettleLid = part({
  id: "kettleLid", name: "Kettle Lid", family: "taken", rarity: "common", looks: "furnace", grip: 2, places: 1, n: {},
  text: "The foe it holds cannot fire its biggest shot, caught or not.",
  job: "half a hold, and still worth it",
  on: { foeActs: (c, a, _n, act, f) => !lidded(c, a, f) || act !== biggest(f) },
  own: { name: "Every Lid", grip: 4, text: "Nor can any foe of the same name." },
  metal: {
    name: "Pressure", text: "Lets go: that foe is hurt by all it stopped.",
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

/** Its whole grip: in the record, and in the hand again when Dead Man's Grip takes the next. */
const COLD = 4;
/** The place in their row of the foe it is on, for when that foe is gone. */
const noted = (c: C, a: Hand, id: string): void => { const f = c.foe(id); c.memo(a, "slot", f ? f.slot : -1); };
export const coldHands = part({
  id: "coldHands", name: "Cold Hands", family: "taken", rarity: "common", looks: "clamp", grip: COLD, places: 1, n: {},
  text: "Never tires. Can't throw. Never lets go until what it holds is gone.",
  job: "a promise; the place is gone until the thing is",
  on: { tire: () => 0, slip: () => true, canDrop: () => false, throws: () => false },
  own: { name: "Frozen Solid", grip: 4, text: "No hand on the same thing tires.", on: { tireOther: (c, a, _n, t, b) => (c.held(a).some((id) => c.held(b).includes(id)) ? 0 : t) } },
  metal: {
    name: "Dead Man's Grip", grip: 5, text: "Then it grabs the next foe.",
    on: {
      grab: (c, a, _n, id) => noted(c, a, id),
      // The foe broke in this hand and its wreck is here: the wreck drifts, the hand is on the next.
      broke: (c, a, _n, what) => {
        const f = following(c, Number(a.memo["slot"] ?? -1), []);
        if (what.kind !== "foe" || what.wreck === null || a.on !== what.wreck || !f) return;
        c.swap(a, what.wreck, f.id);
        c.grip(a, COLD + a.plus - a.grip);
        noted(c, a, f.id);
      },
      letGo: (c, a, _n, l) => {
        const f = following(c, Number(a.memo["slot"] ?? -1), []);
        if (!f || a.on !== null || (l.why !== "gone" && l.why !== "throw")) return;
        c.grip(a, COLD + a.plus - a.grip);
        c.give(a, f.id);
        noted(c, a, f.id);
      },
    },
  },
});

/** Whether the throw that is being done is one of hers into a wound. */
const intoWound = (c: C): boolean => { const did = c.s.did.at(-1); return did?.verb === "throw" && isWound(did.at); };
export const wrongWayUp = part({
  id: "wrongWayUp", name: "Wrong Way Up", family: "taken", rarity: "common", looks: "gun", grip: 3, places: 1, n: {},
  text: "Can throw a thing into a wound. Both lose the smaller number.",
  job: "cargo as a bandage",
  on: {
    aims: (c, _a, _n, id) => c.thing(id) !== undefined,
    comesBack: (c, _a, _n, id) => (intoWound(c) && c.thing(id) ? "there" : undefined),
  },
  own: {
    name: "Plugged", grip: 4, text: "What is left of it stays standing there.",
    on: { threw: (c, _a, _n, t) => { const x = c.thing(t.id); if (x && t.left > 0 && isWound(t.to) && c.front(ribOf(t.to)) === undefined) c.stand(x, ribOf(t.to)); } },
  },
  metal: { name: "Live Ammunition", grip: 4, text: "Can throw a caught foe in.", on: { aims: (c, _a, _n, id) => c.thing(id) !== undefined || c.foe(id) !== undefined } },
});

export const jackInTheBox = part({
  id: "jackInTheBox", name: "Jack-in-the-Box", family: "taken", rarity: "common", looks: "container", grip: 4, places: 1, n: {},
  text: "When a container breaks, this comes out of it into her hand, from the deck or the spent.",
  job: "the hand that comes when cargo is lost",
  on: { lying: (c, card, _n, m) => m.t === "broke" && m.what.kind === "crate" && c.fetch(card) !== undefined },
  own: {
    name: "Surprise", grip: 5, text: "It comes out holding whoever broke it.",
    on: { lying: (c, card, _n, m) => m.t === "broke" && m.what.kind === "crate" && c.fetch(card, c.foe(m.what.by)?.id) !== undefined },
  },
  metal: {
    name: "Any Box", grip: 5, text: "Out of a foe that breaks, too.",
    on: { lying: (c, card, _n, m) => m.t === "broke" && (m.what.kind === "crate" || m.what.kind === "foe") && c.fetch(card) !== undefined },
  },
});

// ---------------------------------------------------------------------------
// Uncommons.

export const bigLoudOne = part({
  id: "bigLoudOne", name: "The Big Loud One", family: "taken", rarity: "uncommon", looks: "battery", grip: 3, places: 1, n: { x: 2, later: 1 },
  text: "Throws high: the thing doubles, and comes down when the next turn ends.",
  job: "a throw that can be taken back, and grows for waiting",
  on: {
    hurls: (c, a, n, id, to) => {
      const x = c.thing(id);
      if (!x || !c.foe(to)) return false;
      c.words(x, a);
      c.loft(x, to, n.later);
      return true;
    },
    aloft: (c, x, n) => c.grow(x, x.n * (n.x - 1)),
  },
  own: {
    name: "Rain", grip: 4, text: "It comes down on every foe.",
    on: { lands: (c, x) => { for (const f of c.s.foes.slice()) c.hurt(f, x.n, x.id); return true; } },
  },
  metal: {
    name: "Crater", grip: 4, text: "The foe it lands on is caught for that turn.",
    on: { lands: (c, _x, _n, f) => { if (f) { c.keep(f, 1); c.still(f, 1); } } },
  },
});

export const longNose = part({
  id: "longNose", name: "Long Nose", family: "taken", rarity: "uncommon", looks: "horn", grip: 6, places: 2, n: {},
  text: "What is left of its throw flies on into the next foe.",
  job: "too big is just right",
  on: {
    fliesOn: (c, _a, _n, id, done) => following(c, c.foe(done.at(-1) ?? null)?.slot ?? -1, [...done, id])?.id ?? null,
    comesBack: () => "there",
  },
  own: { name: "Round the Houses", grip: 7, text: "After the last foe it comes back to this hand.", on: { comesBack: () => "hand" } },
  metal: { name: "Through and Through", grip: 7, text: "It takes along the wreck of each foe it breaks, and grows by it.", on: { gathers: () => true } },
});

/** This shoots at the weakest foe, and stays. */
const shoots = (c: C, a: Hand, x: number): void => { const f = c.weakest(); if (f) c.hurt(f, x, a); };
export const niceGun = part({
  id: "niceGun", name: "The Nice Gun", family: "taken", rarity: "uncommon", looks: "gun", grip: 4, places: 1, n: { less: 3 },
  text: "A wreck in it shoots the weakest foe for its number, each turn.",
  job: "a wreck is a gun until it is pay",
  on: { work: (c, a, _n, id) => { const x = c.thing(id); if (x?.kind !== "wreck") return; shoots(c, a, x.n); return 0; } },
  own: {
    name: "The Full Set", grip: 5, text: "So does a wreck in any other hand.",
    on: {
      after: (c, a) => {
        // Each wreck shoots once: those in a Nice Gun have, and of two Full Sets one does it.
        if (a.limp || c.s.arms.find((b) => !b.limp && has(b, "niceGun", "own"))?.id !== a.id) return;
        const wrecks = c.s.things.filter((x) => x.kind === "wreck" && c.holders(x.id).length > 0 && !c.holders(x.id).some((b) => has(b, "niceGun")));
        for (const x of wrecks) shoots(c, a, x.n);
      },
    },
  },
  metal: {
    name: "Any Old Iron", grip: 5, text: "So does any other thing, and is {less} smaller after.",
    on: {
      work: (c, a, n, id) => {
        const x = c.thing(id);
        if (!x || x.kind === "gun") return;
        shoots(c, a, x.n);
        if (x.kind !== "wreck") c.grow(x, -Math.min(n.less, x.n), a.id);
        return 0;
      },
    },
  },
});

export const hatStand = part({
  id: "hatStand", name: "Hat Stand", family: "taken", rarity: "uncommon", looks: "mast", grip: 4, places: 1, n: { free: 0 },
  text: "A hand it holds takes no place.",
  job: "more hands than she has room for",
  on: { placesOther: (c, a, n, p, b) => (c.held(a).includes(b.id) ? n.free : p) },
  own: {
    name: "Long Row", grip: 5, text: "Nor does any hand on the end of that one.",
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
    name: "Left Hanging", grip: 5, text: "When it lets go, that hand still takes none.",
    on: { letGo: (c, _a, _n, l) => { const b = c.hand(l.id); if (b && b.on !== null) c.memo(b, "free", 1); } },
  },
});

/** The hand these Boots have been under since last turn. */
const booted = (c: C, a: Hand, id: string): Hand | undefined => (a.memo["walks"] === c.s.turn && a.memo["who"] === id ? c.hand(id) : undefined);
export const goodBoots = part({
  id: "goodBoots", name: "Good Boots", family: "taken", rarity: "uncommon", looks: "engine", grip: 4, places: 1, n: { x: 2, acts: 2, less: 1 },
  text: "The hand it holds squeezes {x:times} a turn, and tires by {x}.",
  job: "everything twice, and over sooner",
  on: {
    after: (c, a, n) => { for (const b of others(c, a)) if (c.held(a).includes(b.id)) for (let i = 1; i < n.x && b.on !== null; i++) c.squeeze(b); },
    // Never is never: Cold Hands do not tire in Boots either.
    tireOther: (c, a, n, t, b) => (c.held(a).includes(b.id) && !has(b, "coldHands") ? n.x : t),
  },
  own: {
    name: "Double Time", grip: 5, text: "Instead: the hand it holds squeezes again and again, each time with {less} grip less, then slips.",
    on: {
      // The last of its grip goes as hands tire: a wreck is still held if the fight ends here.
      after: (c, a, n) => { for (const b of others(c, a)) if (c.held(a).includes(b.id)) while (b.on !== null && b.grip > n.less) { c.grip(b, -n.less); c.squeeze(b); } },
      tireOther: (c, a, _n, t, b) => (c.held(a).includes(b.id) ? b.grip : t),
    },
  },
  metal: {
    name: "Left, Right", grip: 5, text: "That hand has {acts:word} acts a turn, too.",
    on: {
      turn: (c, a) => {
        const b = c.held(a).map((id) => c.hand(id)).find((h) => h !== undefined);
        if (!b) return;
        c.memo(a, "walks", c.s.turn);
        c.memo(a, "who", b.id);
        c.memo(a, "spare", 1);
      },
      // It let go: it is not limp, and what it has done was the first of the two.
      letGo: (c, a, _n, l) => {
        const b = booted(c, a, l.id);
        if (!b || l.why !== "gone") return;
        if (b.acted) {
          if (a.memo["spare"] !== 1) return;
          c.memo(a, "spare", 0);
        }
        c.again(b);
      },
      otherGrab: (c, a, _n, b) => {
        if (!booted(c, a, b.id) || a.memo["spare"] !== 1) return;
        c.memo(a, "spare", 0);
        c.again(b);
      },
    },
  },
});

export const bagOfBolts = part({
  id: "bagOfBolts", name: "Bag of Bolts", family: "taken", rarity: "uncommon", looks: "net", grip: 3, places: 1, n: { each: 0, spread: 0 },
  text: "Grabs everything that drifts, as one thing.",
  job: "picks up the whole floor",
  on: {
    grab: (c, a, n, id, _stack, was) => {
      const x = c.thing(id);
      if (!x || was !== "drift") return;
      const y = c.bundle([x, ...c.adrift()]) ?? x;
      if (n.each > 0) c.memo(y, "each", n.each);
      if (n.spread > 0) c.words(y, a);
    },
  },
  own: { name: "Every Last Bolt", grip: 4, n: { each: 1 }, text: "Each wreck in it pays." },
  metal: {
    name: "Buckshot", grip: 4, n: { spread: 1 }, text: "Thrown, it hits every foe.",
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
  id: "tinOpener", name: "Tin Opener", family: "taken", rarity: "uncommon", looks: "claw", grip: 4, places: 1, n: { x: 8, thrown: 2 },
  text: "Grabs a foe: tears {x} off its hull as a wreck, and holds that.",
  job: "a wreck out of something still alive",
  on: {
    grab: (c, a, n, id) => tears(c, a, id, n.x),
    broke: (c, a, _n, what) => c.memo(a, "wreck", what.wreck ?? ""),
  },
  own: { name: "Big Tin", grip: 5, text: "As much as that foe's pull, if that is more.", on: { grab: (c, a, n, id) => { const f = c.foe(id); if (f) tears(c, a, id, Math.max(n.x, c.pullOf(f))); } } },
  metal: {
    name: "Hole in the Side", grip: 5, text: "The next throw at that foe counts {thrown:times}.",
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
  id: "teaUrn", name: "Tea Urn", family: "taken", rarity: "uncommon", looks: "furnace", grip: 3, places: 1, n: {},
  text: "While it squeezes a container, no hand tires, and her worst wound closes by as much.",
  job: "buys time with cargo",
  on: { work: (c, a, _n, id, g) => (c.thing(id)?.kind === "crate" ? boils(c, a, id, g) : undefined) },
  own: { name: "Anything Wet", grip: 4, text: "Any other thing will do.", on: { work: (c, a, _n, id, g) => boils(c, a, id, g) } },
  metal: {
    name: "Boils Over", grip: 4, text: "When it is empty, no foe acts that turn.",
    on: { broke: (c, a, _n, what) => { if (what.by === a.id) for (const f of c.s.foes) c.still(f, 1); } },
  },
});

const pressAll = (c: C, a: Hand): void => { for (const b of others(c, a)) if (b.on !== null) c.squeeze(b); };
export const oneWithButtons = part({
  id: "oneWithButtons", name: "The One With Buttons", family: "taken", rarity: "uncommon", looks: "nerve", grip: 1, places: 1, n: {},
  text: "Grabs: every other hand squeezes now.",
  job: "a second end of turn in the middle of this one",
  on: { grab: (c, a) => pressAll(c, a) },
  own: {
    name: "All of Them", grip: 4, text: "A hand with nothing left to hold may act again.",
    on: {
      grab: (c, a) => {
        const held = others(c, a);
        pressAll(c, a);
        for (const b of held) if (b.on === null) c.again(b);
      },
    },
  },
  metal: {
    name: "The Red One", grip: 3, text: "They squeeze after the foes have acted, as well.",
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
  id: "dinnerGong", name: "Dinner Gong", family: "taken", rarity: "uncommon", looks: "bell", grip: 3, places: 1, n: {},
  text: "When a shot hits a thing or foe it holds, every other hand on a foe squeezes.",
  job: "gives her a turn inside theirs",
  on: {
    // A shot at a rib tells both what it hit and what it hurt: it is one shot.
    stop: (c, a) => c.memo(a, "struck", 1),
    hitOnHeld: (c, a, _n, h) => { c.memo(a, "struck", 0); if (!passes(h)) rings(c, a, (b) => onFoe(c, b)); },
    hurtHeld: (c, a, _n, _f, _x, by) => { if (a.memo["struck"] !== 1 && shotAt(c, by)) rings(c, a, (b) => onFoe(c, b)); },
  },
  own: {
    name: "Seconds", grip: 4, text: "Hands on wounds, too.",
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
    name: "Silence, Please", text: "Whoever fired it does nothing more this turn.",
    on: {
      stop: (c, a, _n, h) => {
        c.memo(a, "struck", 1);
        if (c.foe(h.by) && !passes(h)) c.memo(a, `hush ${h.by}`, c.s.turn);
      },
      foeActs: (c, a, _n, _act, f) => a.memo[`hush ${f.id}`] !== c.s.turn,
    },
  },
});
