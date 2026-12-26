// What the run remembers of itself for its comic, beside its state: a small entry a step, with a print of where she stood
// after it. The state goes back with UNDO and this does not: at the next step whatever was written after the point she
// stands at now was taken back, and that is a story too. Nothing here is ever sent anywhere; it lies in the run's save.
// Pure, and it reads only what the player may see: the game's own players write one just as well (players/comics.ts).

import type { Observation } from "../../../rules/observe.ts";
import type { Rank, Tally } from "../../../rules/types.ts";
import type { Seen } from "../../../fight/types.ts";
import type { PageEvent } from "../../engine.ts";
import type { Arrival } from "../../../story/comic/pages/arrival.ts";

/** What was asked. `wreck`: what is done with one; `part`, `arm`: one of several; `person`: who comes aboard; `goods`: what a dock sells; `lift`: what lies in a graveyard; `further`: which part, and its way; `signal`; `map`: where she goes. */
export type Asks = "wreck" | "part" | "arm" | "person" | "goods" | "lift" | "further" | "signal" | "map";
/** A choice: what there was, what she took (null: nothing of it), what else was done instead, and how long it took, in ms. */
export type Choice = { readonly asks: Asks; readonly day: number; readonly of: readonly string[]; readonly took: string | null; readonly how?: string; readonly ms?: number };
/** What one step of a fight did that is worth a word. */
export type Blow = {
  readonly lost?: number; readonly low?: number;
  /** Kinds of ships that broke in it. */
  readonly broke?: readonly string[];
  /** Ship thrown into ship, and one of them broke. */
  readonly met?: readonly (readonly [string, string])[];
  /** Kinds of ships that a container was thrown at. */
  readonly hit?: readonly string[];
  /** Kinds of ships that left with something of ours. */
  readonly robbed?: readonly string[];
};
export type Note =
  | { readonly n: "choice"; readonly it: Choice }
  | { readonly n: "begun"; readonly group: string; readonly rank: Rank; readonly day: number; readonly blood: number; readonly max: number }
  | { readonly n: "blow"; readonly it: Blow }
  | { readonly n: "won"; readonly group: string; readonly rank: Rank; readonly day: number; readonly turns: number; readonly blood: number; readonly boxes: number }
  /** She left a dock: what was spent there, and whether anything was taken. */
  | { readonly n: "undocked"; readonly day: number; readonly paid: number; readonly took: boolean }
  | { readonly n: "lights"; readonly day: number; readonly by: number };
type Step = { readonly at: string; readonly notes?: readonly Note[]; /** Containers paid in this run until then, where she set sail. */ readonly paid?: number };

/** How she stood as the act began. */
export type Began = { readonly act: number; readonly day: number; readonly lights: number; readonly containers: number; readonly people: number; readonly tally: Tally; readonly cost: Readonly<Record<string, number>>; /** It was written from its first day on. */ readonly whole: boolean };
/** A choice that was taken back, and what was done at the same place instead. */
export type Back = { readonly day: number; readonly was: Choice; readonly now: Choice };
/** A page of this run as it was put together (`page.ts` makes it again from this): the beats, which words each has, and what is set in. */
export type Told = { readonly act: number; readonly day: number; /** Containers that came this far; not in a run told before that stood on the page. */ readonly boxes?: number; readonly beats: readonly Beaten[]; /** Which way the page is laid out. */ readonly form: number; /** The boss the next act ends with, and what the panel of it names; null: nobody knew. */ readonly waits: { readonly id: string; readonly slots: Readonly<Record<string, string>> } | null; /** The city's lights then. */ readonly lights: number; /** The last boss of this run, where it was known. */ readonly last?: string | null };
export type Beaten = { readonly id: string; /** Which of its words. */ readonly form: number; readonly slots: Readonly<Record<string, string | number>> };

export type Ledger = {
  readonly v: 1;
  readonly began: Began | null;
  /** The print of where the first step was taken. */
  readonly from: string;
  readonly steps: readonly Step[];
  readonly back: readonly Back[];
  /** How long this player's choices of each sort took so far, the newest last. */
  readonly took: Readonly<Partial<Record<Asks, readonly number[]>>>;
  /** Beats this run has told. */
  readonly told: readonly Told[];
  /** How she came to the city, where she did. */
  readonly came?: Arrival;
};
export const EMPTY: Ledger = { v: 1, began: null, from: "", steps: [], back: [], took: {}, told: [] };

/** One step as the page has it. */
export type Taken = { readonly key: string; readonly before: Observation; readonly after: Observation; readonly events: readonly PageEvent[] };

/** Where she stands, in eight signs. */
export function print(obs: Observation): string {
  const { page } = obs, fight = "at" in page && page.at === "fight" ? (page.fight as Seen | null) : null;
  const all = [obs.act, obs.day, obs.lights, obs.blood, obs.containers, obs.deck.map((c) => `${c.uid}${c.way}${c.both ?? ""}`), obs.people.map((p) => p.id), obs.arms.length, obs.chart.at, obs.tally.turns, fight === null ? page : [fight.turn, fight.blood, fight.arms.map((a) => [a.id, a.on, a.grip]), fight.foes.map((f) => [f.id, f.hull, f.rib]), fight.things.map((x) => [x.id, x.n, x.rib])]];
  let h = 0x811c9dc5;
  for (const c of JSON.stringify(all)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(36);
}

const fightIn = (obs: Observation): Seen | null => ("at" in obs.page && obs.page.at === "fight" ? (obs.page.fight as Seen | null) : null);

/** What a press on a page chose, among what: null for one that is no choice. */
function chosen(key: string, obs: Observation, ms: number | undefined): Choice | null {
  const { page, day } = obs, [act = "", one = "", two = ""] = key.split(":"), time = ms === undefined ? {} : { ms };
  if ("ask" in page) switch (page.ask) {
    case "wrecks": { const wreck = page.wrecks[Number(one)]; return wreck === undefined ? null : { asks: "wreck", day, of: wreck.parts.map((p) => p.id), took: act === "graft" ? two : null, how: `${act} ${wreck.foe}`, ...time }; }
    case "parts": return { asks: "part", day, of: page.cards.map((c) => c.id), took: act === "take" ? one : null, ...time };
    case "arm": return { asks: "arm", day, of: page.kinds, took: one, ...time };
    case "aboard": return { asks: "person", day, of: page.who, took: act === "yes" ? one : null, how: page.from, ...time };
    case "further": return act === "pick" ? { asks: "further", day, of: page.cards, took: one, ...time } : null;
    default: return null;
  }
  switch (page.at) {
    case "chart": return act === "go" ? { asks: "map", day, of: obs.chart.stops.filter((s) => s.open).map((s) => s.id), took: one, ...time } : null;
    case "signal": return act === "choose" || act === "leave" ? { asks: "signal", day, of: [page.id], took: act === "choose" ? one : null, how: page.id, ...time } : null;
    case "graveyard": return act === "lift" ? { asks: "lift", day, of: page.things.flatMap((x) => (x.card === null ? [] : [x.card.id])), took: page.things[Number(one)]?.card?.id ?? null, ...time } : null;
    case "port": return act === "deal" ? { asks: "goods", day, of: page.deals.flatMap((d) => (d.goods.kind === "part" ? [d.goods.card.id] : d.goods.kind === "person" ? [d.goods.id] : [])), took: ((g) => (g?.kind === "part" ? g.card.id : g?.kind === "person" ? g.id : (g?.kind ?? null)))(page.deals[Number(one)]?.goods), ...time } : null;
    default: return null;
  }
}

/** What the fight's own events say of this step. */
function blowOf({ before, after, events }: Taken): Blow | null {
  const was = fightIn(before), now = fightIn(after), said = events.flatMap((e) => (e.e === "fought" ? (e.events as readonly { readonly t: string; readonly id?: string; readonly to?: string | null; readonly by?: string | null }[]) : []));
  if (was === null || said.length === 0) return null;
  const kinds = new Map([...was.foes, ...(now?.foes ?? [])].map((f) => [f.id, f.kind])), boxes = new Set(was.things.filter((x) => x.kind === "crate").map((x) => x.id));
  const blood = now?.blood ?? after.blood, broke = said.filter((e) => e.t === "break" && kinds.has(e.id ?? "")).map((e) => e.id!), throws = said.filter((e) => e.t === "throw");
  const met = throws.flatMap((e): (readonly [string, string])[] => (kinds.has(e.id ?? "") && kinds.has(e.to ?? "") && (broke.includes(e.id!) || broke.includes(e.to!)) ? [[kinds.get(e.id!)!, kinds.get(e.to!)!]] : []));
  const hit = throws.flatMap((e) => (boxes.has(e.id ?? "") && kinds.has(e.to ?? "") ? [kinds.get(e.to!)!] : []));
  const robbed = said.flatMap((e) => (e.t === "leave" && (was.foes.find((f) => f.id === e.id)?.has.length ?? 0) > 0 ? [kinds.get(e.id!)!] : []));
  const lost = Math.max(0, was.blood - blood);
  const it: Blow = { ...(lost === 0 ? {} : { lost, low: blood }), ...(broke.length === 0 ? {} : { broke: broke.map((id) => kinds.get(id)!) }), ...(met.length === 0 ? {} : { met }), ...(hit.length === 0 ? {} : { hit }), ...(robbed.length === 0 ? {} : { robbed }) };
  return Object.keys(it).length === 0 ? null : it;
}

const begins = (obs: Observation, whole: boolean): Began => ({ act: obs.act, day: obs.day, lights: obs.lights, containers: obs.containers, people: obs.people.length, tally: obs.tally, cost: obs.cost, whole });
/** Nothing has happened in this run yet. */
const isNew = (obs: Observation): boolean => obs.act === 1 && obs.day === 1 && obs.story.length === 0 && obs.road.length <= 1 && obs.tally.turns === 0;

/** The dock she leaves now: containers paid there, and whether she took anything. */
function dockOf(steps: readonly Step[], { before }: Taken): { readonly paid: number; readonly took: boolean } {
  const came = steps.findLastIndex((s) => s.paid !== undefined), since = steps.slice(came + 1);
  return { paid: before.tally.paid - (steps[came]?.paid ?? before.tally.paid), took: since.some((s) => s.notes?.some((x) => x.n === "choice" && x.it.asks === "goods") === true) || before.tally.home > 0 && since.some((s) => s.notes?.some((x) => x.n === "choice" && x.it.asks === "further") === true) };
}

/** The ledger after one step. `ms`: how long the player had the page before him, where that is known. */
export function noted(had: Ledger, taken: Taken, ms?: number): Ledger {
  const { key, before, after, events } = taken, stands = print(before);
  let l = isNew(before) ? { ...EMPTY, began: begins(before, true), from: stands } : had.began === null ? { ...had, began: begins(before, false), from: stands } : had;
  // Behind the point she stands at everything was taken back.
  const at = l.steps.length === 0 || l.steps.at(-1)!.at === stands ? l.steps.length : l.from === stands ? 0 : l.steps.findLastIndex((s) => s.at === stands) + 1;
  const kept = l.steps.slice(0, at), gone = l.steps.slice(at).flatMap((s) => s.notes ?? []);
  const it = chosen(key, before, ms), first = gone.find((x) => x.n !== "blow");
  const back: Back[] = it !== null && first?.n === "choice" && first.it.asks === it.asks && first.it.took !== it.took && first.it.of.join() === it.of.join() ? [{ day: it.day, was: first.it, now: it }] : [];
  const notes: Note[] = it === null ? [] : [{ n: "choice", it }], blow = blowOf(taken);
  if (blow !== null) notes.push({ n: "blow", it: blow });
  for (const e of events) {
    if (e.e === "fightBegun") notes.push({ n: "begun", group: e.group, rank: e.rank, day: after.day, blood: after.blood, max: after.bloodMax });
    if (e.e === "fightWon") notes.push({ n: "won", group: e.group, rank: e.rank, day: before.day, turns: e.turns, blood: after.blood, boxes: after.tally.thrown - before.tally.thrown });
  }
  if ("at" in before.page && before.page.at === "port" && key === "leave") notes.push({ n: "undocked", day: before.day, ...dockOf(kept, taken) });
  const lit = after.lights - before.lights;
  if (lit > 0) notes.push({ n: "lights", day: after.day, by: lit });
  const step: Step = { at: print(after), ...(notes.length === 0 ? {} : { notes }), ...(it?.asks === "map" ? { paid: after.tally.paid } : {}) };
  l = { ...l, steps: [...kept, step], back: [...l.back, ...back], ...(it?.ms === undefined ? {} : { took: { ...l.took, [it.asks]: [...(l.took[it.asks] ?? []), it.ms].slice(-24) } }) };
  return l;
}

/** The act is told: what comes next is written from here on. */
export const turned = (l: Ledger, told: Told | null, now: Observation): Ledger => ({ ...l, began: begins(now, true), from: print(now), steps: [], back: [], told: told === null ? l.told : [...l.told.filter((t) => t.act < told.act), told] });

/** A ledger out of a save, or an empty one where that is none. */
export const read = (raw: unknown): Ledger => (typeof raw === "object" && raw !== null && (raw as Partial<Ledger>).v === 1 && Array.isArray((raw as Ledger).steps) ? (raw as Ledger) : EMPTY);
