// What a run's state comes to: the numbers her people bend, what fits on her, what a day costs, what a thing gives. The
// rules and the page read the same sums here, so what a page says is what happens.

import { grewBy } from "./plus.ts";
import type { Book } from "./book.ts";
import { cargoIn } from "./cubicles.ts";
import type { Meeting } from "./fight-door.ts";
import { type About, choicesOf } from "./about.ts";
import { canCome } from "./returns.ts";
import { WHOLE, fallen } from "./siege.ts";
import { lastTaken } from "./run-verbs.ts";
import type { Arrives, CardInDeck, Choice, ComesBack, Deal, Difficulty, Group, Known, Rank, Rules, RunState, Signal, Stop, StopKind, Thing, Use } from "./types.ts";
import type { Look } from "./verbs.ts";

export const lookOf = (book: Book, s: RunState): Look => { const at: Look = {
  act: s.act, blood: s.blood, bloodMax: s.bloodMax, containers: s.containers, racks: s.racks, lights: s.lights, lightsMax: book.numbers.start.lights,
  knowable: KNOWN.filter((what) => (what === "weak" ? !s.begins.includes(what) && ahead(s, "boss").length > 0 : !s.awaits.includes(what) && (s.act < book.numbers.acts || untold(s, what).length > 0))),
  comes: (id) => canCome(book, s, id), page: (id) => { const cs = choicesOf(book.signals[id]), best = Math.max(...cs.map((c) => book.tongue.worth([...c.price, ...c.gain], at))); return cs.some((c) => c.must === true) ? best : Math.max(0, best); },
  deck: s.deck, people: s.people.map((p) => p.id), arms: s.arms,
}; return at; };

const KNOWN: readonly Known[] = ["lifeboat", "ports", "graveyard", "weak"];
const KIND = { lifeboat: "lifeboat", ports: "port", graveyard: "graveyard" } as const;
const TOLD = { lifeboat: "lifeboats", ports: "ports", graveyard: "graveyards" } as const;
const ahead = (s: RunState, kind: StopKind): readonly string[] => s.chart.stops.filter((x) => x.kind === kind && !s.been.includes(x.id)).map((x) => x.id);
/** The stops ahead in this act that she could be told of and has not been. */
export const untold = (s: RunState, what: Exclude<Known, "weak">): readonly string[] => ahead(s, KIND[what]).filter((id) => !(id in s.told[TOLD[what]]));

/** What a ship's blow is multiplied by in an act: by the difficulty, and by the act. */
/** What the ships of an act strike for on Regular, as a share of that on Hard. */
export const evenIn = (book: Book, act: number): number => hitsIn(book, act, "regular") / hitsIn(book, act, "hard");
/** Whether the blows of this act give way to those of the other difficulty (`evened`): on Hard in the last act, on Regular in those before. */
export const gives = (book: Book, act: number, difficulty: Difficulty): { readonly even?: number } => ((difficulty === "hard") === (act === book.numbers.acts) ? { even: evenIn(book, act) } : {});
export const hitsIn = (book: Book, act: number, difficulty: Difficulty): number => (book.numbers.foeHits[difficulty][act - 1] ?? 1) * (book.numbers.strikes[act - 1] ?? 1);

/** What a ship's hull is multiplied by in an act. */
export const hullIn = (book: Book, act: number): number => book.numbers.hulls[act - 1] ?? 1;

/** The run's numbers as her people, her arms and the difficulty bend them. */
export function rulesOf(book: Book, s: RunState): Rules {
  const base = book.numbers.rules;
  return book.tongue.rules({ ...base, foeHits: base.foeHits * hitsIn(book, s.act, s.difficulty), foeHull: base.foeHull * hullIn(book, s.act) }, s.people.map((p) => p.id), s.arms);
}

/** The parts that take a rack: all that joined her after the start. */
export const joinedParts = (s: RunState): CardInDeck[] => s.deck.filter((c) => c.from !== "start");
/** Where each part that joined her has left a piece of itself on her strip, by its uid: 0 at her tail, then towards her head in the order they came. When one leaves her, those behind it close up (asked for so, 2026-12-23). */
export const seatsOf = (deck: readonly CardInDeck[]): ReadonlyMap<string, number> => new Map(deck.filter((c) => c.from !== "start").map((c, i) => [c.uid, i]));
export const grafted = (s: RunState): number => joinedParts(s).length;

/** Racks with nothing in them. */
export const freeRacks = (s: RunState): number => s.racks - grafted(s) - s.containers;

/** The city's lights `n` days from now: one goes out each day, and when none is left one more turns black. All of them black, it has fallen (`fallen`). */
export const lightsIn = (s: Pick<RunState, "lights">, n: number): number => Math.max(-WHOLE, s.lights - n);

/** The lights brought by the hands that are back from where they were by that day. What is one of several nobody knows, and it is left out. */
export const broughtBy = (s: RunState, day: number): number =>
  (s.out ?? []).flatMap((o) => (o.back <= day && o.gives.length === 1 ? (o.gives[0] ?? []) : [])).reduce((sum, u) => (u.v === "lights" ? sum + Number(u["n"]) : sum), 0);

/** Whether a stop is the last of the run: the city. */
export const isCity = (book: Book, s: Pick<RunState, "act">, stop: Pick<Stop, "kind">): boolean => stop.kind === "boss" && s.act === book.numbers.acts;
/** The lights that were promised her for the day she lands. */
export const landsWith = (s: RunState): number => (s.landing ?? []).flatMap((l) => l.gives).reduce((n, u) => (u.v === "lights" ? n + Number(u["n"]) : n), 0);
/** The lights that come on as she reaches a stop with so many left: at the city, for the containers she unloads, and those that were promised her for this day. */
export const relitAt = (book: Book, s: RunState, stop: Stop, lights: number): number => (isCity(book, s, stop) ? Math.max(0, Math.min(s.containers * book.numbers.relights + landsWith(s), WHOLE - lights)) : 0);

/** A group as it stands on that difficulty (`Group.hard`). */
export function groupOn(group: Group, difficulty: Difficulty): Group {
  if (difficulty !== "hard" || group.hard === undefined) return group;
  const { arrives: _, hard, ...same } = group;
  return { ...same, ...hard };
}
/** Whom she meets in this run where that group stands; nobody where none does. */
export const foesIn = (book: Book, s: Pick<RunState, "difficulty">, group: string | null): readonly string[] => { const g = group === null ? undefined : book.groups[group]; return g === undefined ? [] : groupOn(g, s.difficulty).foes; };
/** Whether such a ship stands in it on any difficulty. */
export const standsIn = (group: Group, foe: string): boolean => group.foes.includes(foe) || group.hard?.foes.includes(foe) === true;

/** Who comes back to a group: the ships that have cost her the most blood in this run, the worst last (asked for so, 2026-12-23). Those with a name that she broke are among them by what they cost, on Hard as on Regular (2026-12-26). */
export function comesBack(book: Book, s: RunState, { back = [] }: Group): readonly ComesBack[] {
  const cost = new Map<string, number>(), lasted = new Map<string, number>();
  for (const [kind, n] of Object.entries(s.cost ?? {})) { const as = book.foes[kind]?.back; if (as === undefined) continue; if (n > 0) cost.set(as, (cost.get(as) ?? 0) + n); const turns = s.lasted?.[kind]; if (turns !== undefined) lasted.set(as, Math.max(turns, lasted.get(as) ?? 0)); }
  const most = [...cost].sort(([a, m], [b, n]) => n - m || (a < b ? -1 : 1)).slice(0, back.length).map(([kind]) => kind), others = back.filter((kind) => !cost.has(kind)).slice(0, back.length - most.length);
  return [...others, ...most.reverse()].map((kind) => ({ kind, blood: cost.get(kind) ?? 0, ...(lasted.has(kind) ? { turns: lasted.get(kind) as number } : {}) }));
}
export const backIn = (book: Book, s: RunState, g: Group | undefined): { readonly back?: readonly ComesBack[] } => (g?.back === undefined ? {} : { back: comesBack(book, s, g) });
/** The ships she has beaten in this run, by their kind, each once. */
const beatenIn = (book: Book, s: RunState): readonly string[] => [...new Set(s.story.flatMap((l) => (l.what === "won" ? (book.groups[l.id]?.foes ?? []) : [])))];
const arrivesIn = ({ arrives }: Group): { readonly arrives?: readonly Arrives[] } => (arrives === undefined ? {} : { arrives });
/** The parts she has with her by a day: those in her deck, and those that are back by then. */
/** Every part of hers that has grown is fed for so many days more. */
export const feedOn = (deck: readonly CardInDeck[], days: number): readonly CardInDeck[] => (days <= 0 ? deck : deck.map((c) => (c.way === null ? c : { ...c, fed: (c.fed ?? 0) + days })));
export const deckBy = (s: RunState, day: number): readonly CardInDeck[] => { const back = (s.out ?? []).filter((o) => o.back <= day).map((o) => o.card); return back.length === 0 ? s.deck : [...s.deck, ...back]; };
/** What she comes to a fight with: it begins from this, and what it will about cost is reckoned from this before she goes. `then`: her blood, the lights and the day by the time she is there. */
export function meetingOf(book: Book, s: RunState, rank: Rank, group: string, then: { readonly blood: number; readonly lights: number; readonly day: number } = s): Meeting {
  const stands = groupOn(book.groups[group] as Group, s.difficulty);
  return {
    act: s.act, rank, group, foes: stands.foes, ...arrivesIn(stands), ...backIn(book, s, stands),
    deck: feedOn(deckBy(s, then.day), then.day - s.day).map((c) => (grewBy(c) === 0 ? c : { ...c, plus: grewBy(c) })), people: s.people, arms: s.arms, blood: then.blood, bloodMax: s.bloodMax, containers: s.containers, cubicles: cargoIn(s.racks, grafted(s), s.containers), lights: then.lights, ...(isCity(book, s, { kind: rank }) ? { battle: true as const } : {}),
    rules: rulesOf(book, s), difficulty: s.difficulty, ...gives(book, s.act, s.difficulty), beaten: beatenIn(book, s), ...(s.habit === undefined ? {} : { habit: s.habit }), begins: [...new Set(s.begins)].filter((b) => b !== "weak" || rank === "boss"), carry: s.carry,
  };
}

/** What eating a wreck gives now, before her blood is full. */
export const eatOf = (book: Book, s: RunState): number => Math.round((book.numbers.eat[s.act - 1] ?? 0) * rulesOf(book, s).eat);
/** What a day of lying still gives, before her blood is full. */
export const healBy = (book: Book, rules: Rules): number => Math.round(book.numbers.heal * rules.heal);
export const healOf = (book: Book, s: RunState): number => healBy(book, rulesOf(book, s));

/** What eating a container on the chart would give now, its days gone by; 0 where she has none, or half her blood. */
export function fedBy(book: Book, s: RunState): number {
  const { blood, containers, days, upTo } = book.numbers.feed;
  if (s.containers < containers) return 0;
  return fallen(s.lights - days) ? 0 : Math.max(0, Math.min(blood, Math.floor(s.bloodMax * upTo) - s.blood));
}

/** What a choice may cost if it goes wrong: what stands on the page it risks. */
const risked = (book: Book, c: Choice): readonly Use[] => c.price.flatMap((u) => (u.v !== "risk" ? [] : (book.signals[String(u["to"])]?.choices ?? []).flatMap((x) => (x.must === true ? x.price : []))));
/** Whether an event asks for something that she has. */
export const comesTo = (book: Book, s: RunState, { needs, day = 0, last }: Signal): boolean => s.day >= day && (last === undefined || last.includes(s.bosses.at(-1) ?? "")) && (needs === undefined || (needs === "taken" ? lastTaken(s.deck, book.tongue) !== undefined : needs === "cargo" ? s.containers > 0 : needs === "person" ? s.people.length > 0 : s.people.some((p) => p.id === needs)));

/** Why a signal's choice cannot be made now: its price cannot be paid, or it would gain nothing. */
export function choiceNo(book: Book, s: RunState, c: Choice): "price" | "nothing" | null {
  if (c.must === true) return null;
  const at = lookOf(book, s);
  if (!book.tongue.can([...c.price, ...risked(book, c), ...c.gain], at)) return "price";
  // What waits for a fight or for somebody going home may find a rack that is not free yet.
  const waits = c.price.some((u) => u.v === "home" || u.v === "fight" || u.v === "further");
  // A cubicle that is the price has no room for what one gets.
  const left = { ...at, racks: at.racks + c.price.reduce((n, u) => n + (u.v === "racks" ? Number(u["n"]) : 0), 0) };
  return !waits && book.tongue.idle(c.gain, left) ? "nothing" : null;
}

/** Whether she can make one of these now. */
export const canChoose = (book: Book, s: RunState, choices: readonly Choice[]): boolean => choices.some((c) => choiceNo(book, s, c) === null);
/**
 * The choices of an event as they stand for her. Whoever comes back asks nothing of somebody who can pay for none of them: what she has given for it before always comes to something ("whoever paid the house off gets nothing from it in half the
 * runs", 393 runs, 2026-12-27). What she is let off is the days or the blood before the cargo.
 */
export function offersOf(book: Book, s: RunState, { id, about }: { readonly id: string; readonly about?: About }): readonly Choice[] {
  const signal = book.signals[id], all = choicesOf(signal, about);
  if (signal?.after === undefined || canChoose(book, s, all)) return all;
  const free = all.map((c): Choice => ({ ...c, price: [] })), let_ = [false, true].flatMap((pays) => all.flatMap((c, i) => (c.price.some((u) => u.v === "pay") === pays && choiceNo(book, s, free[i] as Choice) === null ? [i] : [])))[0];
  return all.map((c, i) => (i === let_ ? (free[i] as Choice) : c));
}

/** What a deal costs now. */
export const asked = (rules: Rules, d: Deal): number => Math.max(1, d.price + rules.price);

/** Containers it costs to send a part home from a dock, now or once so many have `gone`: more for each that went, wherever that was. */
export const homeFor = (book: Book, s: RunState, gone = s.tally.home): number => gone * book.numbers.port.home;

/** The parts that can grow further now. In quiet water, with somebody aboard who knows how, those too that have grown one way. */
export function furtherable(book: Book, s: RunState): readonly CardInDeck[] {
  const more = otherWay(book, s);
  const again = s.place.at === "quiet" && more > 0 && !fallen(s.lights - s.place.done - 1 - more);
  return s.deck.filter((c) => book.tongue.more(c.id) && (c.level === 0 || (again && !c.both)));
}
/** Those that may be picked where she is asked which one grows further. */
export const pickable = (book: Book, s: RunState, ask: { readonly only?: string; readonly fuses?: true }): readonly CardInDeck[] => furtherable(book, s).filter((c) => (ask.only === undefined || c.uid === ask.only) && (ask.fuses !== true || c.level === 0));
const otherWay = (book: Book, s: RunState): number => (s.place.at === "quiet" ? rulesOf(book, s).bothWays : 0);
/** Days that growing this part takes beyond what the next thing in quiet water does. */
export const daysMore = (book: Book, s: RunState, c: CardInDeck | undefined): number => (c?.level === 1 ? otherWay(book, s) : 0);

/** Hands she has among the wrecks of a graveyard, and how many are full. */
export const liftOf = (s: RunState, things: readonly Thing[]): { hands: number; held: number } => ({
  hands: s.arms.length,
  held: things.reduce((n, t) => n + (t.lifted ? t.hands : 0), 0),
});
