// What the player may see of a run, as data for the page. Most of what is hidden (who sits in a lifeboat ahead, which parts a
// wreck will show, what a port will want) is not in the state either, until it is shown. Whom she meets at a stop is, and `TELLS` says what the chart tells of it.

import type { Book } from "./book.ts";
import type { About } from "./about.ts";
import { journeys } from "./chart.ts";
import type { Since } from "./fight-door.ts";
import { rollAt } from "./dice.ts";
import { asked, backIn, broughtBy, choiceNo, daysMore, eatOf, fedBy, foesIn, furtherable, freeRacks, grafted, groupOn, healOf, homeFor, joinedParts, liftOf, landsWith, lightsIn, offersOf, pickable, relitAt, rulesOf } from "./reckon.ts";
import { comingBy } from "./returns.ts";
import { WHOLE, fallen, harderAt, nextAt, type Tightening } from "./siege.ts";
import { prisoner, showsIn } from "./stock.ts";
import type { Act, Ask, Begin, Came, CardInDeck, CardOffer, Coming, ComesBack, Deal, Difficulty, Fate, Goods, Held, KeptWreck, Known, Passed, Place, Prisoner, Rank, Refused, Rules, RunState, Stepped, Stop, Tally, Thing, Use, Way } from "./types.ts";

/** Why something cannot be done now. */
export type No =
  /** No rack is empty. */
  | "racks"
  /** Too few containers. */
  | "containers"
  /** Her blood is full. */
  | "whole"
  /** The city would have fallen by the time it is done. */
  | "city"
  /** Her hands are full. */
  | "hands"
  /** No part of hers can grow further. */
  | "grown"
  /** It was done already. */
  | "done"
  /** What it asks cannot be paid. */
  | "price"
  /** She would gain nothing by it now. */
  | "nothing";

/** Whether it can be pressed now, and why not. */
export type Can = { readonly open: boolean; readonly why: No | null };

/**
 * What the chart tells of whom she meets at a stop, by its kind, and THE ONE PLACE that decides it. `ships`: which they are. `whose`: how many, and whose each is, which is told of no prison ship, for an act may have one of
 * each people. `prisoner`: who is locked up there; else only that somebody is.
 * What they may carry, what the fight will cost and what hits they ask for is told of none. (The owner, 2026-12-28: "Instead of showing 'this is exactly what you get,' I think there can be some mystery to fights.
 * It just becomes something you have to learn, like Spire. You just have to learn what the elites are per act." The boss keeps its name, for one builds toward it; and how many ships lie at a fight stays to be seen, for a
 * way is planned by it, with somebody aboard who keeps the smallest wreck, or for the weapons of one people.)
 */
export const TELLS: Readonly<Record<Rank, { readonly ships: boolean; readonly whose: boolean; readonly prisoner: boolean }>> = {
  fight: { ships: false, whose: true, prisoner: false },
  hard: { ships: false, whose: false, prisoner: false },
  boss: { ships: true, whose: true, prisoner: false },
};

/** What fighting there pays for each wreck she holds at the end. */
export type Pay = {
  /** How many parts a wreck shows, the least first: a ship that is called shows fewer than the great one that calls it (2026-12-24). */
  readonly shows: readonly number[];
  /** Blood for eating it, containers for stripping it. */
  readonly eat: number;
  readonly strip: number;
  /** Eating it strips it as well. */
  readonly feasts: boolean;
  /** Somebody aboard keeps the smallest wreck of the fight. `all`: there is only that one, and nothing pays. Null: each one pays. */
  readonly kept: { readonly by: string; readonly all: boolean } | null;
  /** Who is locked up in there and will ask to come aboard, somebody, or what lies there instead; null: nothing. */
  readonly person: Prisoner | null;
  /** Another arm. */
  readonly arm: boolean;
};

export type SeenFoe = { readonly id: string; /** The turn it comes with, where it is not there from the start. */ readonly comes?: number };

/** What she was told of a stop before she made it. */
export type Told =
  | { readonly of: "port"; readonly deals: readonly { readonly who: string; readonly price: number; readonly goods: Goods }[] }
  | { readonly of: "graveyard"; readonly things: readonly Thing[] }
  | { readonly of: "lifeboat"; readonly people: readonly string[] }
  /** Where the boss is thin: the first hand on it there counts double. */
  | { readonly of: "boss" };

/** What she has once a press is done. */
export type After = { readonly blood: number; readonly bloodMax: number; readonly containers: number; readonly racks: number; readonly lights: number; readonly day: number };

export type SeenStop = Omit<Stop, "group"> & {
  /** The group she meets there, where the chart tells which it is (`TELLS`); null: it does not, or nobody waits there. */
  readonly group: string | null;
  /** Open water: she was there. */
  readonly been: boolean;
  readonly here: boolean;
  /** The days it takes from here, and every stop on the way, both ends too. */
  readonly days: number;
  readonly way: readonly string[];
  /** One press goes there: its key is `go:<id>`. */
  readonly open: boolean;
  /** Not open: the stop on the way that she would have to make first. */
  readonly halts: string | null;
  /** What would be left on arriving, and how much harder every shot would hit by then. `relit`: so many of those lights came on for the containers she unloads, at the city; 0 everywhere else. `fallen`: the city has fallen before she is there, and the run is lost. */
  readonly after: { readonly lights: number; readonly blood: number; readonly harder: number; readonly relit: number; readonly fallen: boolean };
  /** Which ships wait there, where that is told; and whose each of them is, those of one people together, where at least that is. */
  readonly foes: readonly SeenFoe[];
  readonly whose: readonly (string | null)[];
  /** Who would come back there if she went now, the first of them first. */
  readonly back?: readonly ComesBack[];
  readonly pays: Pay | null;
  readonly told: Told | null;
  /** Somebody has come back and stands there, by the signal they are met with; null: nobody. */
  readonly returns: string | null;
};

/** What a part would do to her racks. `overboard`: none is empty, so the page `room` comes next. */
export type Room = Can & { readonly overboard: boolean };

export type SeenThing = Thing & {
  readonly key: string;
  /** What it does, for what is no part; the same in words. */
  readonly does: readonly Use[];
  readonly words: string;
} & Can;

export type Page =
  | {
      readonly ask: "wrecks";
      readonly rank: Rank;
      readonly group: string;
      /** `graft:<i>:<card>`, `eat:<i>`, `strip:<i>`, for each wreck whose `fate` is null. */
      readonly wrecks: readonly { readonly foe: string; readonly parts: readonly CardOffer[]; readonly fate: Fate | null; /** The cubicle it was stowed in; none: a hand holds it. */ readonly at?: number }[];
      /** What she holds besides, and somebody aboard keeps: it is there, and nothing can be done with it. */
      readonly kept?: readonly KeptWreck[];
      readonly graft: Room;
      /** Blood it would give now, exactly. */
      readonly eat: number;
      /** Eating it strips it as well (`strip.n`), and stripping it alone is not offered. */
      readonly feasts: boolean;
      /** Containers it would give now, exactly. */
      readonly strip: Can & { readonly n: number };
    }
  | Extract<Ask, { ask: "aboard" }>
  | Extract<Ask, { ask: "arm" }>
  | (Extract<Ask, { ask: "parts" }> & { readonly take: Room })
  /** What goes overboard for `card`: `over:container`, where `container` says she has one, or `over:<uid>` for each of `cards`. */
  | (Extract<Ask, { ask: "room" }> & { readonly container: boolean; readonly cards: readonly string[] })
  /** `cards`: the parts that can be picked, uids. With `uid` set, the page shows its two ways: `way:own`, `way:metal`. */
  | { readonly ask: "further"; readonly uid: string | null; readonly cards: readonly string[]; readonly back: boolean; readonly days: number; readonly price: number; /** It gets better in both ways, and another is used up for it next. */ readonly fuses?: true }
  /** `frees`: a rack comes free, since it joined her after the start. `gives`: what was promised for it, as it will come out if this one goes; "" when nothing was. */
  | { readonly ask: "home"; readonly back: boolean; /** It is away for so many days, and not gone. */ readonly days?: number; /** It is used up for this part. */ readonly into?: string; /** Containers it costs. */ readonly price: number; readonly cards: readonly { readonly uid: string; readonly frees: boolean; readonly gives: string }[]; /** Who comes back because of it. */ readonly brings: readonly Coming[] }
  /** `feed`: what eating a container here would give and leave; null when it would give nothing. */
  | { readonly at: "chart"; readonly feed: { readonly n: number; readonly containers: number; readonly days: number; readonly after: { readonly lights: number; readonly blood: number; readonly harder: number } } | null }
  | { readonly at: "fight"; readonly rank: Rank; readonly group: string; readonly fight: unknown; /** Her acts that can still be taken back, each by itself. */ readonly since?: Since<unknown>; /** Only the end of the turn is left of it: what comes then. */ readonly next?: Ask["ask"] | Place["at"] }
  | { readonly at: "port"; readonly deals: readonly ({ readonly key: string; readonly who: string; /** What it costs now. */ readonly price: number; readonly goods: Goods; readonly done: boolean; /** For blood: how much of it she would get now, exactly. */ readonly gets: number } & Can)[]; readonly home: Can & { /** Containers it costs now, and what the one after it will. */ readonly price: number; readonly next: number } }
  | {
      readonly at: "quiet";
      /** Days the next thing takes, and what they would leave: before the healing, for `heal`. */
      readonly days: number;
      readonly after: { readonly lights: number; readonly blood: number; readonly harder: number };
      /** `to`: her blood once she has healed. */
      readonly heal: Can & { readonly n: number; readonly to: number };
      readonly further: Can;
      /** `n`: how many to choose from. */
      readonly grow: Room & { readonly n: number };
    }
  | { readonly at: "graveyard"; readonly hands: number; readonly held: number; readonly things: readonly SeenThing[]; /** What `done` does with what is lifted now, all of it together, racks first. `overboard`: so many times she is asked what goes. `behind`: containers that find no rack and stay here. */ readonly overboard: number; readonly behind: number }
  | { readonly at: "signal"; readonly id: string; readonly about?: About; readonly choices: readonly ({ readonly id: string; readonly price: string; readonly gain: string; /** The same in verbs, for the page to draw. */ readonly pays: readonly Use[]; readonly gives: readonly Use[]; /** What she has right after the press, exactly; null when it cannot be made. A gain that waits for a fight or for who goes home is not in it yet. */ readonly after: After | null; /** Who comes back because of it: `gain` does not say so again. */ readonly brings: readonly Coming[] } & Can)[] }
  /** Blood that comes back on the way to the next act. */
  | { readonly at: "seam"; readonly mends: number }
  | Extract<Place, { at: "arrival" }>
  /** `arrived`: containers for Viviston. `wounds`: how deep, at each rib, those are that she died with. */
  | { readonly at: "end"; readonly won: boolean; readonly arrived: number; readonly wounds: readonly number[] };

export type Observation = {
  readonly difficulty: Difficulty;
  readonly act: number;
  readonly acts: number;
  readonly day: number;
  /** Quarters still lit, less than 0 where so many are black, and how many there were. */
  readonly lights: number;
  readonly lightsMax: number;
  /** A number of this run's own, the same from its first day to its last: by it a page knows which of the lights go when. No rule asks for it. */
  readonly city: number;
  /** The group at the end of each act, from the first day on: the last of them lies before the city. */
  readonly bosses: readonly string[];
  readonly last: string;
  /** The siege tightens (`SIEGE` in rules/siege.ts): how much harder every shot of every foe hits now, and the next step of it. */
  readonly siege: { readonly harder: number; readonly next: Tightening | null };
  readonly blood: number;
  readonly bloodMax: number;
  readonly racks: { readonly all: number; readonly parts: number; readonly containers: number; readonly free: number };
  readonly containers: number;
  readonly deck: readonly CardInDeck[];
  /** Parts that are away, the day each is back and what it brings then, in words; "" when nothing. */
  readonly out: readonly { readonly card: CardInDeck; readonly back: number; readonly brings: string }[];
  readonly people: readonly Held[];
  /** Kinds, one for each hand. */
  readonly arms: readonly string[];
  readonly rules: Rules;
  /** What the next fight will begin with; `weak` waits for the act's boss. */
  readonly begins: readonly Begin[];
  /** What she will be told of the next act as it begins, because this one has none of it left. */
  readonly awaits: readonly Known[];
  readonly chosen: RunState["chosen"];
  /** What was promised her for the day she lands at the city, in words, and how many lights are among it. */
  readonly landing?: { readonly words: string; readonly lights: number };
  readonly story: RunState["story"];
  readonly chart: { readonly stops: readonly SeenStop[]; readonly at: string; /** Where she has been, in the order she came there. */ readonly trail: readonly string[] };
  /** Every stop she has made, in order, through all the acts. */
  readonly road: readonly Passed[];
  readonly page: Page;
  readonly legal: readonly Act[];
  readonly tally: Tally;
  /** What each kind of ship has cost her in this run, in blood. */
  readonly cost: Readonly<Record<string, number>>;
};

/** Which roll of the seed says it: none is taken from the run's dice, so what they roll stays as it was. */
const LIGHTS_ROLL = 40;

/** Which way a part grew, for whoever draws both side by side. */
export const WAYS: readonly Way[] = ["own", "metal"];

const can = (no: No | null | false): Can => ({ open: !no, why: no || null });

/** What a press would do, now or `from` another state. */
type Press = (key: string, from?: RunState) => Stepped | Refused;

export function observe(book: Book, s: RunState, legal: readonly Act[], press: Press): Observation {
  const parts = grafted(s);
  return {
    difficulty: s.difficulty, act: s.act, acts: book.numbers.acts, day: s.day, lights: s.lights, lightsMax: book.numbers.start.lights, city: Math.floor(rollAt(s.dice.seed, LIGHTS_ROLL) * 2 ** 32), bosses: s.bosses, last: s.bosses.at(-1) ?? "", siege: { harder: harderAt(s.lights), next: nextAt(s.lights) },
    blood: s.blood, bloodMax: s.bloodMax, racks: { all: s.racks, parts, containers: s.containers, free: freeRacks(s) }, containers: s.containers,
    deck: s.deck, out: (s.out ?? []).map(({ card, back, gives }) => ({ card, back, brings: gives.length === 0 ? "" : book.tongue.words([{ v: "brings", gives }]) })), people: s.people, arms: s.arms, rules: rulesOf(book, s), begins: s.begins, chosen: s.chosen, ...(s.landing === undefined || s.landing.length === 0 ? {} : { landing: { words: book.tongue.words(s.landing.flatMap((l) => l.gives)), lights: landsWith(s) } }), story: s.story, awaits: s.awaits, legal, tally: s.tally, cost: s.cost ?? {},
    chart: { stops: seenStops(book, s), at: s.at, trail: s.been }, road: s.road ?? [],
    page: pageOf(book, s, press),
  };
}

const after = (s: RunState, days: number): { lights: number; blood: number; harder: number } => {
  const lights = Math.min(WHOLE, lightsIn(s, days) + broughtBy(s, s.day + days));
  return { lights, blood: s.blood, harder: harderAt(lights) };
};

const arriving = (book: Book, s: RunState, stop: Stop, days: number): SeenStop["after"] => {
  // A hand that comes back on the way brings its lights in time: the chart said that the run would be lost, and it was not (found 2026-12-27).
  const then = after(s, days), lost = fallen(then.lights), relit = lost ? 0 : relitAt(book, s, stop, then.lights);
  return { ...then, lights: then.lights + relit, harder: harderAt(then.lights + relit), relit, fallen: lost };
};

const afterPress = (r: Stepped | Refused): After | null => {
  if (!r.ok) return null;
  const { blood, bloodMax, containers, racks, lights, day } = r.state;
  return { blood, bloodMax, containers, racks, lights, day };
};

function toldOf(s: RunState, rules: Rules, x: Stop): Told | null {
  if (s.been.includes(x.id)) return null;
  const [deals, things, people] = [s.told.ports[x.id], s.told.graveyards[x.id], s.told.lifeboats[x.id]];
  if (deals) return { of: "port", deals: deals.map((d) => ({ who: d.who, price: asked(rules, d), goods: d.goods })) };
  if (things) return { of: "graveyard", things };
  if (people) return { of: "lifeboat", people };
  return x.kind === "boss" && s.begins.includes("weak") ? { of: "boss" } : null;
}

function seenStops(book: Book, s: RunState): SeenStop[] {
  const to = journeys(s.chart, s.at, s.been);
  const rules = rulesOf(book, s);
  return s.chart.stops.map((x): SeenStop => {
    const j = to.get(x.id);
    const rank = x.kind === "fight" || x.kind === "hard" || x.kind === "boss" ? x.kind : null;
    const last = rank === "boss" && s.act === book.numbers.acts;
    const open = j !== undefined && j.halts === null, all = foesIn(book, s, x.group), told = rank !== null && TELLS[rank].ships, by = rank === null || x.group === null ? null : prisoner(book, s, rank, x.group);
    return {
      ...x, group: told ? x.group : null,
      been: s.been.includes(x.id), here: s.at === x.id,
      days: j?.days ?? 0, way: j?.way ?? [], open, halts: j?.halts ?? null,
      after: arriving(book, s, x, j?.days ?? 0),
      foes: told ? foesOf(book, s, x.group) : [], whose: rank !== null && TELLS[rank].whose ? all.map(book.whose).sort() : [], ...(told && x.group !== null ? backIn(book, s, book.groups[x.group]) : {}),
      pays: rank === null || last ? null : {
        shows: (told ? showsIn(book, all, rank) : [book.numbers.shows[rank]]).map((n) => n + rules.shown), eat: eatOf(book, s), strip: rules.strip, feasts: rules.feasts > 0, kept: keptOf(book, s, all),
        person: by?.is === "person" && !TELLS[rank].prisoner ? { is: "stranger" } : by, arm: rank === "boss",
      },
      told: toldOf(s, rules, x),
      returns: s.returns.find((r) => r.stop === x.id)?.id ?? null,
    };
  });
}

/** What somebody aboard keeps of what a fight with this group pays. */
function keptOf(book: Book, s: RunState, foes: readonly string[]): Pay["kept"] {
  const it = book.keeps(s.people.map((p) => p.id), s.deck), wrecks = foes.map((id) => book.foes[id]?.wrecks ?? 1);
  return it === null ? null : { by: it.by, all: !it.two && !wrecks.includes("more") && wrecks.filter((n) => n === 1).length === 1 };
}

/** Who waits at a stop, and which of them is there only from a later turn on. */
function foesOf(book: Book, s: RunState, group: string | null): SeenFoe[] {
  const dealt = group === null ? undefined : book.groups[group], g = dealt && groupOn(dealt, s.difficulty);
  return (g?.foes ?? []).map((id, i) => { const later = g?.arrives?.find((x) => x.foe === i); return { id, ...(later === undefined ? {} : { comes: later.turn }) }; });
}

/** What a choice gives now, without whom it brings back: that is a sign of its own. */
const atOnce = (uses: readonly Use[]): Use[] => uses.filter((u) => u.v !== "promise");
const CAME_TO_NOTHING: Came = { blood: 0, containers: 0, lights: 0, free: 0, over: 0, people: 0, begins: 0 };
/**
 * Uses in words, as they will come out on this press and not as they are written: "Take on 1 of 2 containers (one rack is free)".
 * What waits until a fight is won or it is said who goes home says that it hangs on that, unless it is the same whoever goes.
 */
function comes(book: Book, press: Press, r: Stepped | Refused, uses: readonly Use[], /** Nothing is paid for it. */ free = false): string {
  const words = (of: readonly Use[], came?: Parameters<Book["tongue"]["words"]>[1]): string => book.tongue.words(of, came, free);
  if (!r.ok) return words(uses);
  const now = uses.map((u) => r.did.find((d) => d.use === u)?.came);
  if (!now.includes(undefined)) return words(uses, now);
  const [ask] = r.state.asks;
  if (ask?.ask === "home") {
    // One of each kind: what it gives can hang on its grip, and on whether a cubicle comes free.
    const kinds = new Map(r.state.deck.map((c) => [`${c.id} ${c.way} ${c.both} ${c.from === "start"}`, c.uid]));
    const ends = [...kinds.values()].map((uid) => gives(book, press, r.state, uid, ask.then.length));
    if (ends.every((x) => x !== null && x === ends[0])) return ends[0] ?? "";
  }
  return words(uses, now.map((c) => c ?? "then"));
}
/** What was promised for somebody going home, in words, if it is this one. */
function gives(book: Book, press: Press, s: RunState, uid: string, n: number): string | null {
  const r = press(`home:${uid}`, s);
  if (!r.ok) return null;
  const did = n > 0 ? r.did.slice(-n).filter((d) => d.use.v !== "promise") : [];
  return book.tongue.words(did.map((d) => d.use), did.map((d) => d.came));
}

const roomFor = (s: RunState): Room => ({ ...can(null), overboard: freeRacks(s) <= 0 });

function pageOf(book: Book, s: RunState, press: Press): Page {
  const { tongue, numbers } = book;
  const rules = rulesOf(book, s);
  const missing = s.bloodMax - s.blood;
  const free = freeRacks(s);
  const [ask] = s.asks;
  if (ask) {
    switch (ask.ask) {
      case "wrecks":
        return { ...ask, graft: roomFor(s), eat: Math.min(missing, eatOf(book, s)), feasts: rules.feasts > 0, strip: { open: free > 0 && rules.feasts === 0, why: free <= 0 ? "racks" : null, n: Math.min(Math.max(0, free), rules.strip) } };
      case "aboard":
      case "arm":
        return ask;
      case "parts":
        return { ...ask, take: roomFor(s) };
      case "room":
        return { ...ask, container: s.containers > 0, cards: joinedParts(s).map((c) => c.uid) };
      case "further":
        return { ask: "further", uid: ask.uid, cards: pickable(book, s, ask).map((c) => c.uid), back: ask.back, ...(ask.fuses === true ? { fuses: true as const } : {}), days: ask.pays.days + daysMore(book, s, s.deck.find((c) => c.uid === ask.uid)), price: priceOf(s, rules, ask.pays.deal) };
      case "home":
        return {
          ask: "home", back: ask.back, price: ask.back ? homeFor(book, s) : 0,
          ...(ask.days === undefined ? {} : { days: ask.days }), ...(ask.into === undefined ? {} : { into: ask.into }),
          cards: s.deck.filter((c) => c.uid !== ask.into).map((c) => ({ uid: c.uid, frees: c.from !== "start", gives: (ask.then.length > 0 ? gives(book, press, s, c.uid, ask.then.length) : null) ?? "" })),
          brings: ask.days === undefined && ask.into === undefined ? comingBy(book, s, [{ v: "home" }, ...ask.then]) : comingBy(book, s, ask.then),
        };
    }
  }
  const { place } = s;
  switch (place.at) {
    case "chart": {
      const n = fedBy(book, s), { containers, days } = numbers.feed, then = after(s, days);
      return { at: "chart", feed: n === 0 ? null : { n, containers: s.containers - containers, days, after: { ...then, blood: then.blood + n } } };
    }
    case "fight": {
      const r = book.door.won(place.fight) ? press("f:end") : null;
      return { ...(r?.ok === true ? { next: r.state.asks[0]?.ask ?? r.state.place.at } : {}), at: "fight", rank: place.rank, group: place.group, fight: book.door.see(place.fight), ...(place.since === undefined ? {} : { since: { from: book.door.see(place.since.from), acts: place.since.acts } }) };
    }
    case "port":
      return {
        at: "port",
        deals: place.deals.map((d, i) => ({ key: `deal:${i}`, who: d.who, price: asked(rules, d), goods: d.goods, done: d.done, gets: d.goods.kind === "blood" ? Math.min(d.goods.n, missing) : 0, ...can(dealNo(book, s, rules, d)) })),
        home: { ...can(homeNo(book, s)), price: homeFor(book, s), next: homeFor(book, s, s.tally.home + 1) },
      };
    case "quiet": {
      const days = place.done + 1;
      const then = after(s, days);
      const n = Math.min(s.bloodMax - then.blood, healOf(book, s));
      const room = roomFor(s);
      const grow = quietNo(book, s, "grow");
      return {
        at: "quiet", days, after: then,
        heal: { ...can(quietNo(book, s, "heal")), n, to: then.blood + n },
        further: can(quietNo(book, s, "further")),
        grow: { ...can(grow), overboard: room.overboard, n: rules.grown },
      };
    }
    case "graveyard": {
      const { hands, held } = liftOf(s, place.things);
      const done = press("done");
      return {
        at: "graveyard", hands, held,
        overboard: done.ok ? done.state.asks.filter((a) => a.ask === "room").length : 0,
        behind: done.ok ? done.events.reduce((n, e) => n + (e.e === "behind" ? e.n : 0), 0) : 0,
        things: place.things.map((t, i) => {
          const does = t.salvage === null ? [] : (book.salvage[t.salvage]?.does ?? []);
          // As if it were lifted with what is lifted already: that is what taking it would add.
          const taken = press("done", { ...s, place: { ...place, things: place.things.map((x, j) => (j === i ? { ...x, lifted: true } : x)) } });
          return { ...t, key: `${t.lifted ? "down" : "lift"}:${i}`, does, words: comes(book, press, taken, does), ...can(thingNo(book, s, place.things, t)) };
        }),
      };
    }
    case "signal":
      return {
        at: "signal", id: place.id, ...(place.about === undefined ? {} : { about: place.about }),
        choices: offersOf(book, s, place).map((c) => {
          const r = press(`choose:${c.id}`);
          const no = choiceNo(book, s, c), gain = atOnce(c.gain);
          return { id: c.id, brings: comingBy(book, s, [...c.price, ...c.gain]), price: comes(book, press, r, c.price), gain: no === "nothing" ? tongue.words(gain, gain.map(() => CAME_TO_NOTHING)) : comes(book, press, r, gain, c.price.length === 0), pays: c.price, gives: c.gain, after: afterPress(r), ...can(no) };
        }),
      };
    case "seam":
      return { at: "seam", mends: Math.round(missing * numbers.mend[s.difficulty]) };
    case "arrival": return place;
    case "end":
      return { at: "end", won: place.won, arrived: place.won ? (s.landed ?? s.containers) : 0, wounds: place.wounds };
  }
}

const priceOf = (s: RunState, rules: Rules, deal: number | null): number => {
  const d = deal !== null && s.place.at === "port" ? s.place.deals[deal] : undefined;
  return d ? asked(rules, d) : 0;
};

/** Why a deal cannot be made now. */
export function dealNo(book: Book, s: RunState, rules: Rules, d: Deal): No | null {
  if (d.done) return "done";
  if (asked(rules, d) > s.containers) return "containers";
  if (d.goods.kind === "blood" && s.blood >= s.bloodMax) return "whole";
  if (d.goods.kind === "surgery" && furtherable(book, s).length === 0) return "grown";
  return null;
}

/** Why nobody can go home from a dock now. */
export function homeNo(book: Book, s: RunState): No | null {
  if (s.place.at !== "port" || !s.place.home) return "done";
  if (s.deck.length <= 1) return "price";
  return homeFor(book, s) > s.containers ? "containers" : null;
}

/** Why something cannot be done in quiet water now. */
export function quietNo(book: Book, s: RunState, what: "heal" | "further" | "grow"): No | null {
  if (s.place.at !== "quiet") return "done";
  if (what === "heal" && s.blood >= s.bloodMax) return "whole";
  if (what === "further" && furtherable(book, s).length === 0) return "grown";
  const days = s.place.done + 1;
  return fallen(s.lights - days) ? "city" : null;
}

/** Why a thing cannot be lifted now; what is lifted can always be put down. */
export function thingNo(book: Book, s: RunState, things: readonly Thing[], t: Thing): No | null {
  if (t.lifted) return null;
  const { hands, held } = liftOf(s, things);
  return held + t.hands > hands ? "hands" : null;
}
