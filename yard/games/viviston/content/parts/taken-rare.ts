// The rare parts that come off wrecks, and the ten parts that have one place of their own (`found.ts` says where). The
// words and the exact rules: sections C3 and C4 of the pool.

import { part } from "../../fight/types.ts";
import type { C, Card, Hand, Hit, SeenFoe, SeenThing } from "../../fight/types.ts";
import type { Json, Way } from "../../rules/types.ts";

/** Whether a hand has these words, its own or learned. */
const has = (a: Hand | Card, card: string, way?: Way): boolean => [a, ...a.learned].some((l) => l.card === card && (way === undefined || l.way === way));
const isWound = (id: string): boolean => id[0] === "w";
/** The last fight of a run: nothing comes after it. */
const isLast = (c: C): boolean => c.s.rank === "boss" && c.s.act === 3;
const crates = (c: C): SeenThing[] => c.back().filter((x) => x.kind === "crate");
/** The top container of her highest stack; of equal ones, the one furthest left. */
const topCrate = (c: C): SeenThing | undefined => {
  const all = crates(c);
  const tall = (x: SeenThing): number => all.filter((y) => y.home === x.home).length;
  const best = all.reduce<SeenThing | undefined>((p, x) => (p && (tall(p) > tall(x) || (tall(p) === tall(x) && (p.home ?? 0) <= (x.home ?? 0))) ? p : x), undefined);
  return all.filter((x) => x.home === best?.home).at(-1);
};

// ---------------------------------------------------------------------------
// Taken rares.

/** What it carries over is not carried again, by it or by another. */
const bridges = (c: C, a: Hand, x: number): void => {
  const f = c.foe(a.on);
  if (!f || c.s.arms.some((b) => b.memo["carrying"] === 1)) return;
  c.memo(a, "carrying", 1);
  c.hurt(f, x, a);
  c.memo(a, "carrying", 0);
};
/** Foes already being asked about, while one Drawbridge asks after the next. */
const asked = new Set<string>();
export const halfABridge = part({
  id: "halfABridge", name: "Half a Bridge", family: "taken", rarity: "rare", looks: "cable", grip: 2, places: 1, n: {},
  text: "The foe it holds takes every hurt that another held foe takes.",
  job: "makes two of them one",
  on: { otherHurt: (c, a, _n, f, x) => { if (c.holders(f.id).length > 0) bridges(c, a, x); } },
  own: { name: "Whole Bridge", text: "From a foe that nobody holds, too.", on: { otherHurt: (c, a, _n, _f, x) => bridges(c, a, x) } },
  metal: {
    name: "Drawbridge", text: "When another held foe is caught, so is this one.",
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
  id: "somebodysAnchor", name: "Somebody's Anchor", family: "taken", rarity: "rare", looks: "cable", grip: 4, places: 2, n: {},
  text: "Throws the hand it holds and all that hangs on it. It all comes back.",
  job: "a chain of hands is a weapon",
  now: { text: "That is {sum} now.", n: (c, a) => ({ sum: heft(c, a) }) },
  on: {
    uses: (c, a) => {
      const { hands, ends } = hanging(c, a);
      return hands.length > 0 && a.turns >= 1 ? c.s.foes.map((f) => f.id).filter((id) => !ends.includes(id)) : [];
    },
    use: (c, a, _n, to) => swing(c, a, to, 1),
  },
  own: { name: "Again", text: "Once more for each hand after the first.", on: { use: (c, a, _n, to) => swing(c, a, to, hanging(c, a).hands.length) } },
  metal: {
    name: "Dropped Anchor", text: "Every hand in the chain now holds that foe.",
    on: {
      use: (c, a, _n, to) => {
        const { hands } = hanging(c, a);
        swing(c, a, to, 1);
        for (const h of [a, ...hands]) {
          if (!c.foe(to)) return;
          const before = c.held(h).filter((id) => id !== to);
          c.give(h, to);
          for (const id of before) c.letGo(h, "made", id);
        }
      },
    },
  },
});

/** Turns a thing has been held, this one counted. */
const ticks = (x: SeenThing): number => x.held + 1;
export const stillTicking = part({
  id: "stillTicking", name: "Still Ticking", family: "taken", rarity: "rare", looks: "heart", grip: 3, places: 1, n: {},
  text: "Throws a thing for its number times the turns it has been held.",
  job: "waiting multiplies",
  now: { text: "That is {sum} now.", n: (c, a) => { const x = c.thing(a.on); return { sum: x ? x.n * ticks(x) : 0 }; } },
  on: {
    // Of several on one thing, one ticks.
    weight: (c, a, _n, w, id) => { const x = c.thing(id); return x && c.holders(id).find((h) => has(h, "stillTicking"))?.id === a.id ? w * ticks(x) : w; },
  },
  own: {
    name: "Tick Tock", text: "While it holds, so does every hand.",
    on: {
      otherWeight: (c, a, _n, w, id) => {
        const x = c.thing(id);
        const ticking = c.holders(id).some((h) => has(h, "stillTicking"));
        return x && !ticking && c.s.arms.find((h) => h.on !== null && has(h, "stillTicking", "own"))?.id === a.id ? w * ticks(x) : w;
      },
    },
  },
  metal: { name: "Alarm", text: "Its squeeze, too: grip times the turns.", on: { work: (c, a, _n, id, g) => (c.foe(id) || isWound(id) ? g * (a.turns + 1) : undefined) } },
});

/** A caught foe fires what it was about to, once a turn, at whoever is weakest now: itself, if that is so. */
const fires = (c: C, f: SeenFoe): void => {
  const at = c.weakest();
  if (!at || !c.foe(f.id) || !c.caught(f) || f.memo["fired"] === c.s.turn) return;
  c.memo(f, "fired", c.s.turn);
  c.firesAt(f, at);
};
const seated = (c: C, a: Hand): SeenFoe[] => c.held(a).flatMap((id) => { const f = c.foe(id); return f && c.caught(f) ? [f] : []; });
export const captainsChair = part({
  id: "captainsChair", name: "Captain's Chair", family: "taken", rarity: "rare", looks: "heart", grip: 4, places: 2, n: {},
  text: "A caught foe in it still fires, at the weakest foe.",
  job: "the worse they are the better to hold",
  on: { foesAct: (c, a) => { for (const f of seated(c, a)) fires(c, f); } },
  own: { name: "Full Ahead", text: "So does every other caught foe.", on: { foesAct: (c, a) => { if (seated(c, a).length > 0) for (const f of c.s.foes.slice()) fires(c, f); } } },
  metal: {
    name: "Last Orders", text: "A wreck in it fires what it last meant to, each turn.",
    on: {
      foesAct: (c, a) => {
        for (const f of seated(c, a)) fires(c, f);
        for (const id of c.held(a)) {
          const x = c.thing(id);
          const at = c.weakest();
          if (x?.kind !== "wreck" || !at || x.memo["fired"] === c.s.turn) continue;
          c.memo(x, "fired", c.s.turn);
          const shots = String(x.memo["fires"] ?? "").split(",").map(Number).filter((n) => n > 0);
          for (const n of shots.length > 0 ? shots : [x.n]) if (c.foe(at.id)) c.hurt(at, n, a);
        }
      },
    },
  },
});

/** A container goes, and she lives with `left(it)` of blood. A second pump has nothing left to do. */
const pumps = (c: C, a: Hand, left: (x: SeenThing) => number, goes: (x: SeenThing) => void): boolean => {
  if (a.on === null || c.s.blood > 0) return false;
  const x = topCrate(c) ?? c.s.arms.flatMap((h) => c.held(h)).map((id) => c.thing(id)).find((y) => y?.kind === "crate");
  if (!x) return false;
  c.heal(left(x) - c.s.blood);
  goes(x);
  return true;
};
export const bilgePump = part({
  id: "bilgePump", name: "The Bilge Pump", family: "taken", rarity: "rare", looks: "engine", grip: 3, places: 2, n: { left: 1 },
  text: "While it holds, when her blood would run out, a container goes instead.",
  job: "every container is a life, and none of them arrives",
  on: { dying: (c, a, n) => pumps(c, a, () => n.left, (x) => c.vanish(x)) },
  own: { name: "Bucket Brigade", text: "She has its number as blood.", on: { dying: (c, a) => pumps(c, a, (x) => x.n, (x) => c.vanish(x)) } },
  metal: {
    name: "Overboard", text: "It is thrown at the weakest foe as it goes.",
    on: { dying: (c, a, n) => pumps(c, a, () => n.left, (x) => { const f = c.weakest(); if (f) c.hurl(x.id, f.id); else c.vanish(x); }) },
  },
});

// ---------------------------------------------------------------------------
// With one place of their own.

// The Paperweight is a hand that holds nothing and a plate that lies beside it: `memo.it`. The hand keeps its place for as
// long as somebody has the plate, and takes what is left of it along when it is spent.
const block = (c: C, a: Hand): SeenThing | undefined => c.thing(String(a.memo["it"] ?? ""));
const given = (c: C, a: Hand): boolean => c.s.foes.some((f) => f.has.some((x) => x.id === a.memo["it"]));
const inUse = (c: C, a: Hand): boolean => { const x = block(c, a); return given(c, a) || (x !== undefined && (x.stands || x.land !== null || c.holders(x.id).length > 0)); };
const lies = (c: C, a: Hand, x: number): void => c.memo(a, "it", c.guard(null, x).id);
/** It is larger when it comes round again. */
const heavier = (c: C, a: Hand, id: string): void => {
  if (id !== a.memo["it"] || a.memo["grown"] === 1) return;
  c.memo(a, "grown", 1);
  c.ever(a, "times", Number(a.ever["times"] ?? 0) + 1);
};
export const paperweight = part({
  id: "paperweight", name: "Paperweight", family: "taken", rarity: "common", looks: "plate", grip: 0, places: 1, n: { x: 9, given: 0, more: 2 },
  text: "Cannot grab. Any hand can hold it, as a thing of {x}.",
  job: "the stone that comes home",
  on: {
    canGrab: () => false,
    drawn: (c, a, n) => lies(c, a, n.x),
    stays: (c, a) => inUse(c, a),
    places: (c, a, n, p) => (given(c, a) ? n.given : p),
    spent: (c, a) => { const x = block(c, a); if (x) c.vanish(x); },
  },
  own: { name: "Pocketed", text: "Held, it takes no place.", on: { places: (c, a, n, p) => (inUse(c, a) ? n.given : p) } },
  metal: {
    name: "Heavier", text: "Each time it breaks or is thrown it is {more:times} as large.",
    on: {
      drawn: (c, a, n) => lies(c, a, n.x * n.more ** Number(a.ever["times"] ?? 0)),
      otherThrew: (c, a, _n, t) => heavier(c, a, t.id),
      anyBroke: (c, a, _n, what) => heavier(c, a, what.id),
    },
  },
});

/** Hurts of `g`, each by itself, at these foes in turn: whoever is broken is passed over. */
const coughs = (c: C, a: Hand, g: number, at: readonly string[], times: number): number => {
  let next = 0;
  for (let i = 0; i < times; i++) {
    for (let k = 0; k < at.length && !c.foe(at[next % at.length] ?? null); k++) next++;
    const f = c.foe(at[next % at.length] ?? null);
    if (f) c.hurt(f, g, a);
    next++;
  }
  return 0;
};
export const politeCough = part({
  id: "politeCough", name: "Polite Cough", family: "taken", rarity: "uncommon", looks: "battery", grip: 2, places: 1, n: { x: 3 },
  text: "Squeezes a foe {x:times} a turn.",
  job: "small and often",
  on: { work: (c, a, n, id, g) => (c.foe(id) ? coughs(c, a, g, [id], n.x) : undefined) },
  own: { name: "Excuse Me", text: "Once more for each other hand on that foe.", on: { work: (c, a, n, id, g) => (c.foe(id) ? coughs(c, a, g, [id], n.x + c.holders(id).length - 1) : undefined) } },
  metal: {
    name: "Pardon Me", text: "Each time a different foe, held or not.",
    on: {
      work: (c, a, n, id, g) => {
        const f = c.foe(id);
        if (!f) return;
        const rest = c.s.foes.filter((h) => h.id !== id).sort((p, q) => p.slot - q.slot);
        const round = [f, ...rest.filter((h) => h.slot > f.slot), ...rest.filter((h) => h.slot < f.slot)];
        return coughs(c, a, g, round.map((h) => h.id), n.x);
      },
    },
  },
});

/** The first shot of the turn at this goes back where it came from. */
const mirrors = (c: C, a: Hand, h: Hit): void => {
  const x = c.thing(h.id) ?? c.foe(h.id);
  if (!x || h.by[0] !== "f" || x.memo["mirror"] === c.s.turn) return;
  c.memo(x, "mirror", c.s.turn);
  c.memo(a, "mirror", c.s.turn);
  h.loss = h.through = 0;
  const f = c.foe(h.by);
  if (f) c.hurt(f, h.n, a);
};
export const sundayBest = part({
  id: "sundayBest", name: "Sunday Best", family: "taken", rarity: "uncommon", looks: "plate", grip: 2, places: 1, n: {},
  text: "The first hit each turn on what it holds goes back to whoever fired.",
  job: "the only mirror",
  on: { stop: (c, a, _n, h) => mirrors(c, a, h) },
  own: { name: "Spit and Polish", text: "It does not tire on a turn it sent one back.", on: { tire: (c, a, _n, t) => (a.memo["mirror"] === c.s.turn ? Math.min(0, t) : t) } },
  metal: { name: "Hall of Mirrors", text: "The first on everything she holds.", on: { otherStop: (c, a, _n, h) => { if (!a.limp && c.holders(h.id).length > 0) mirrors(c, a, h); } } },
});

export const goodSilver = part({
  id: "goodSilver", name: "The Good Silver", family: "taken", rarity: "uncommon", looks: "claw", grip: 2, places: 1, n: { x: 3, more: 1, pull: 1 },
  text: "Whatever hurts the foe it holds hurts it {x} more.",
  job: "pays for how often, not how hard",
  on: { hurts: (_c, _a, n, x) => (x > 0 ? x + n.x : x) },
  own: {
    name: "Forty Knives", text: "{more} more again for each hurt before it this turn.",
    on: {
      hurts: (c, a, n, x) => (x > 0 ? x + n.x + (a.memo["day"] === c.s.turn ? Number(a.memo["cuts"]) * n.more : 0) : x),
      hurtHeld: (c, a) => {
        const cuts = a.memo["day"] === c.s.turn ? Number(a.memo["cuts"]) : 0;
        c.memo(a, "day", c.s.turn);
        c.memo(a, "cuts", cuts + 1);
      },
    },
  },
  metal: { name: "Carving", text: "Each hurt takes {pull} off its pull.", on: { hurtHeld: (c, _a, n, f) => { if (f.pull > n.pull) c.pull(f, -n.pull); } } },
});

/** Never Let Go keeps this, and it does not pay. */
const kept = (c: C, x: SeenThing): boolean => c.holders(x.id).some((h) => has(h, "neverLetGo") && !has(h, "neverLetGo", "metal"));
/** These wrecks pay so often, for a day; none that another Slice has done already. */
const slices = (c: C, ids: readonly string[], times: number, days: number): void => {
  const wrecks = ids.flatMap((id) => { const x = c.thing(id); return x?.kind === "wreck" && x.memo["sliced"] !== 1 && !kept(c, x) ? [x] : []; });
  if (wrecks.length === 0 || isLast(c)) return;
  for (const x of wrecks) {
    c.memo(x, "sliced", 1);
    c.pays(x, times);
  }
  c.earn({ v: "days", n: days });
};
export const fishSlice = part({
  id: "fishSlice", name: "Fish Slice", family: "taken", rarity: "uncommon", looks: "claw", grip: 4, places: 2, n: { x: 2, days: 1 },
  text: "The fight ends: the wreck in it pays {x:times}. That takes a day.",
  job: "sells days for parts",
  on: { fightEnd: (c, a, n) => slices(c, c.held(a), n.x, n.days) },
  own: { name: "Second Helping", text: "Every wreck she holds does.", on: { fightEnd: (c, a, n) => { if (c.held(a).some((id) => c.thing(id)?.kind === "wreck")) slices(c, [...new Set(c.s.arms.flatMap((h) => c.held(h)))], n.x, n.days); } } },
  metal: { name: "Off the Bone", text: "What it squeezes off a foe drifts, as a shell as large.", on: { work: (c, _a, _n, id, g) => { const f = c.foe(id); if (f && g > 0) c.shell(Math.min(g, f.hull)); } } },
});

/** It gives a foe what it holds, and the foe is busy with it. `memo.gift`: it keeps this until it breaks. */
const gives = (c: C, a: Hand, to: string, turns: (x: SeenThing) => number): void => {
  const x = c.thing(a.on);
  const f = c.foe(to);
  if (!x || !f) return;
  const n = turns(x);
  c.memo(x, "gift", 1);
  c.seize(f, x);
  c.still(f, n);
};
export const afterYou = part({
  id: "afterYou", name: "After You", family: "grown", rarity: "uncommon", looks: "fan", grip: 2, places: 1, n: { still: 1, each: 7 },
  text: "Can give a foe what it holds. That foe does nothing this turn.",
  job: "stops a foe of any size, for a price in things",
  on: {
    uses: (c, a) => (c.thing(a.on) && a.turns >= 1 ? c.s.foes.map((f) => f.id) : []),
    use: (c, a, n, to) => gives(c, a, to, () => n.still),
  },
  own: { name: "I Insist", text: "One turn for each {each} in the gift, at least one.", on: { use: (c, a, n, to) => gives(c, a, to, (x) => Math.max(n.still, Math.floor(x.n / n.each))) } },
  metal: { name: "Small Print", text: "When it next acts, it is hurt by the gift's number.", on: { use: (c, a, n, to) => { const x = c.thing(a.on); if (x) c.memo(x, "print", 1); gives(c, a, to, () => n.still); } } },
});

/** A rare part comes in where it was. */
const comesOut = (c: C, a: Hand): void => {
  if (a.on === null || a.uid === null || a.card !== "wisdomTooth" || isLast(c)) return;
  c.earn({ v: "lose", id: a.card, uid: a.uid });
  c.earn({ v: "parts", family: "grown", rarity: "rare" });
};
export const wisdomTooth = part({
  id: "wisdomTooth", name: "Wisdom Tooth", family: "grown", rarity: "uncommon", looks: "jaw", grip: 1, places: 1, n: { turns: 7, rare: 3 },
  text: "If it holds when a named ship's fight ends, a rare part grows in its place.",
  job: "a poor hand now for a rare one later",
  on: { fightEnd: (c, a) => { if (c.s.rank !== "fight") comesOut(c, a); } },
  own: { name: "Early", text: "Any fight of {turns:word} turns will do.", on: { fightEnd: (c, a, n) => { if (c.s.rank !== "fight" || c.s.turn >= n.turns) comesOut(c, a); } } },
  metal: {
    name: "Impacted", text: "+{rare} grip for each rare part she has.",
    on: { power: (c, _a, n, g) => g + n.rare * [...c.s.arms, ...c.s.deck, ...c.s.gone].filter((b) => b.uid !== null && c.part(b.card).rarity === "rare").length },
  },
});

/** Every container on her back flies at this foe, and when it is gone at the weakest. `stay`: with no foe left, the rest do not. */
const organ = (c: C, to: string, stay: boolean): void => {
  if (to[0] !== "f") return;
  for (const x of crates(c).reverse()) {
    const f = c.foe(to) ?? c.weakest();
    if (f) c.hurl(x.id, f.id);
    else if (stay) return;
    else c.vanish(x);
  }
};
export const churchOrgan = part({
  id: "churchOrgan", name: "Church Organ", family: "taken", rarity: "rare", looks: "battery", grip: 4, places: 2, n: {},
  text: "When it throws, every container on her back flies too, at the same foe.",
  job: "the whole delivery as one blow",
  on: { threw: (c, _a, _n, t) => organ(c, t.to, false) },
  own: { name: "Full Stops", text: "They fly only while there is a foe.", on: { threw: (c, _a, _n, t) => organ(c, t.to, true) } },
  metal: {
    name: "Encore", text: "What her other hands hold flies as well.",
    on: {
      threw: (c, a, _n, t) => {
        organ(c, t.to, false);
        if (t.to[0] !== "f") return;
        for (const id of c.s.arms.filter((b) => b.id !== a.id).flatMap((b) => c.held(b))) {
          const live = c.foe(id);
          const to = t.to !== id && c.foe(t.to) ? t.to : c.weakest(id)?.id;
          if (to !== undefined && (c.thing(id) || (live?.tame && c.caught(live)))) c.hurl(id, to);
        }
      },
    },
  },
});

/** What Never Let Go has kept, as it lies between two fights: a hand by its part, with what that holds, or a thing with its own number. */
type Kept = { readonly uid: string; readonly holds: readonly Kept[] } | { readonly kind: string; readonly of: string | null; readonly n: number; readonly bag: readonly string[] };
const keeps = (c: C, a: Hand, deep: boolean, pays: boolean): Kept[] =>
  c.held(a).flatMap((id): Kept[] => {
    const h = c.hand(id);
    if (h) return h.uid === null ? [] : [{ uid: h.uid, holds: deep ? keeps(c, h, deep, pays) : [] }];
    const x = c.thing(id);
    if (!x || x.kind === "shell") return [];
    if (!pays && x.kind !== "crate") c.pays(x, 0);
    return [{ kind: x.kind, of: x.of, n: c.own(x), bag: x.bag }];
  });
/** It is in this hand again. A container is one of those she still has. */
const lays = (c: C, a: Hand, k: Kept): void => {
  if ("uid" in k) {
    const card = c.s.deck.find((b) => b.uid === k.uid);
    const h = card && c.fetch(card);
    if (!h) return;
    c.give(a, h.id);
    for (const l of k.holds) lays(c, h, l);
    return;
  }
  const crate = k.kind === "crate" ? topCrate(c) : undefined;
  if (crate) c.give(a, crate.id);
  else if (k.kind === "wreck") c.wreck(k.of ?? "", k.n, { in: a });
  else if (k.kind === "plate") c.guard(null, k.n, { in: a });
  else if (k.kind === "gun") c.gun(k.n, k.of, { in: a });
  else if (k.kind === "scrap" && k.bag.length === 0) c.scrap(k.n, { in: a });
  else if (k.kind === "scrap") {
    const x = c.bundle(k.bag.flatMap((of) => (of === "crate" ? (topCrate(c) ?? []) : c.wreck(of, 1))));
    if (!x) return;
    c.grow(x, k.n - x.n);
    c.give(a, x.id);
  }
};
const carries = (c: C, a: Hand, deep: boolean, pays: boolean): void => {
  if (a.uid === null || isLast(c)) return;
  const all = keeps(c, a, deep, pays);
  if (all.length > 0) c.carry(`neverLetGo:${a.uid}`, all as unknown as Json);
};
export const neverLetGo = part({
  id: "neverLetGo", name: "Never Let Go", family: "grown", rarity: "rare", looks: "clamp", grip: 4, places: 1, n: {},
  text: "What it holds when a fight ends, it still holds when the next begins.",
  job: "joins one fight to the next",
  on: {
    fightEnd: (c, a) => carries(c, a, false, false),
    fightStart: (c, card) => {
      const key = `neverLetGo:${card.uid}`;
      const all = c.s.carry[key] as unknown as readonly Kept[] | null | undefined;
      if (!all) return;
      c.carry(key, null);
      const a = c.fetch(card);
      if (a) for (const k of all) lays(c, a, k);
    },
  },
  own: { name: "Whole Arm", text: "With all that hangs on it.", on: { fightEnd: (c, a) => carries(c, a, true, false) } },
  metal: { name: "Have It Both Ways", text: "A wreck in it pays, too.", on: { fightEnd: (c, a) => carries(c, a, false, true) } },
});

const isPerson = (id: string): boolean => id[0] === "q";
export const lap = part({
  id: "lap", name: "Lap", family: "grown", rarity: "rare", looks: "heart", grip: 3, places: 1, n: { x: 2, two: 2 },
  text: "Can hold one of our people. What they do, they do {x:times}.",
  job: "makes the people aboard things to hold",
  // The engine calls every hook of a person once more for each hand that holds them.
  on: { canGrab: (_c, _a, _n, id) => (isPerson(id) ? true : undefined) },
  own: { name: "Room for Two", text: "It can hold {two:word} of them.", on: { canAlso: (c, a, n, id) => isPerson(id) && c.held(a).every(isPerson) && c.held(a).length < n.two } },
  // Each person's rule leaves off what they ask for while a Lap of this way holds them.
  metal: { name: "On the Knee", text: "Nor does the person ask for anything." },
});
