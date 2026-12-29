// The run's rules as the shell reads them: it keeps the state, takes actions by key and draws what `observe` lets a
// player see. A step's log ends with `now`, the page's numbers as they are then; before it come the fight's moments, each
// shown as long as it says. Needs no page, so a recorded run is replayed through it in Node.

import type { ActionKey, Engine, Legal, Log, LogEntry, ShellState } from "../../../packages/shell/src/game.ts";
import type { RunMark } from "../../../packages/protocol/src/runlog/marks.ts";
import type { Act, FightAct, Observation, RunEvent, RunState } from "../../../packages/run/src/index.ts";
import { SCHEMA, carried, printOf, undoSpan } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { MEETS, TURN_MINUTES, book, game } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
import { BOOK } from "../content/house.ts";
import { KEYS, RESTS, floorOf, minutes } from "../content/says.ts";
import { GROUP_NAMES, rungs, stopIn, words } from "../content/words.ts";
import type { Fight, Shown } from "../fight/door.ts";
import { arrives } from "../fight/beam.ts";
import { cardOf, door, upToDate } from "../fight/door.ts";
import { pitch } from "../fight/cards.ts";
import { GROUPS, KINDS, WASHING } from "../fight/foes.ts";
import { when } from "../fight/times.ts";
import { did } from "./way-back.ts";

const run = game.rules;

/** What a key of a page gives: a card into the deck, or out of it (`out`), a thing for the lid, rungs that are whole again. */
export type Flown = { readonly t: "card" | "out"; readonly id: string; readonly level: number } | { readonly t: "thing"; readonly id: string } | { readonly t: "rungs"; readonly n: number };
/** It goes from the key that was pressed (its act) to where it is kept (parts.tsx `Flights`). */
export type Flies = { readonly from: string; readonly what: readonly Flown[] };

/** What moves while a step plays: the run bar's numbers, and the fight as the board shows it. */
export type View = {
  readonly health: number; readonly healthMax: number; readonly gold: number; /** Of which the minutes are. */ readonly act: number; readonly moment: Shown | null;
  /** The stop on the map the two are climbing to, or have come to while they are at it. */
  readonly climbs?: string;
  /** While a hand is dealt: how many keys it will have, so that those that lie there already keep their place. */
  readonly deals?: number;
  /** What is on its way to the bar. */
  readonly flies?: Flies;
  /** With whom the fight was that this page comes after: their group, as long as what it left is offered. */
  readonly sent?: string;
};
export type PageEvent =
  | Exclude<RunEvent<Mine>, { readonly e: "fight" }>
  | { readonly e: "moment"; readonly shown: Shown }
  | { readonly e: "climbs"; readonly to: string }
  | { readonly e: "flies"; readonly flies: Flies }
  /** The landing they have come to, the hand still empty. */
  | { readonly e: "opens"; readonly shown: Shown; readonly deals: number }
  /** A key was played, and lies in its place in the hand once more before it goes. */
  | { readonly e: "played" }
  /** One key goes: out of the hand, or from the pile into it. `shown`: the fight with that done. `does`: it was played, and what it does begins as it lies on its pile. */
  | { readonly e: "key"; readonly uid: string; readonly goes: "in" | "out"; readonly shown: Shown; readonly deals?: number; readonly does?: boolean }
  | { readonly e: "now"; readonly view: View; readonly reveals: boolean };

export type Local = { /** The key of the hand that is picked up. */ readonly up: number | null };
export type Model = {
  /** The page being shown: while a step plays, the one it began on. */
  readonly obs: Observation<Mine> | null;
  /** The newest there is: where the step that plays comes to. */
  readonly newest?: Observation<Mine> | null;
  readonly view: View | null;
  readonly legal: ReadonlySet<string>;
  readonly local: Local;
  readonly shell: ShellState;
};
/** A piano that was put down for good: the floor, the people who got it (their group's id), and which of the player's runs that was, from 1. */
export type Stays = { readonly floor: number; readonly group: string; readonly run: number };
/** What the player keeps from run to run: how many he has played to an end, and the last pianos he lost, the newest first. */
type Profile = { readonly runs: number; readonly stays: readonly Stays[] };
/** So many of them are to be seen in the house. */
export const SEEN = BOOK.lies;
const isStays = (x: unknown): x is Stays => ((s) => typeof s?.floor === "number" && typeof s.group === "string" && typeof s.run === "number")(x as Partial<Stays> | null);

export type Shape = {
  readonly state: RunState<Mine>;
  readonly obs: Observation<Mine>;
  readonly action: Act<Mine>;
  readonly event: PageEvent;
  readonly view: View;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Local;
  readonly place: string;
};

/** A card's number on the page. */
export const uidOf = (uid: string): number => Number(uid.slice(1));
/** What the keys of a fight's acts start with; the rest is the fight's own key. */
export const FIGHT = "f:";

const CONTENT = printOf(book, run, KINDS);

/** Whether the turn, ended as it stands, puts an end on the floor and loses the run. Never in the lesson, which has one press it to see that once. */
export const losesRun = (f: Fight): boolean => !f.lesson && door.over(f) === null && door.forecast(f).down !== null;
/**
 * A press on END TURN, by the button or by its key: whether it ends the turn, or is asked once more because it loses the run. `asked` and `now`:
 * how often the run had moved (the session's `revision`) when that was last asked, and has now: a step and an UNDO both take the question back.
 * Regression (12-23): on the first floor one end let down for nothing and one press lost the whole run.
 */
export const endsAt = (asked: number | null, now: number, f: Fight): boolean => asked === now || !losesRun(f);

const fightIn = (s: RunState<Mine>): Fight | null => (s.place.at === "fight" && s.asks.length === 0 ? (s.place.fight as Fight) : null);
/** Where each key of a hand lies: where it lay, as long as the turn goes, and one that is new in the first place that is empty. */
export function placed(had: ReadonlyMap<string, number>, hand: readonly string[]): ReadonlyMap<string, number> {
  const at = new Map(had), taken = new Set<number>(), homeless = hand.filter((uid) => {
    const was = had.get(uid);
    if (was === undefined || taken.has(was)) return true;
    taken.add(was);
    return false;
  });
  for (const uid of homeless) {
    let free = 0;
    while (taken.has(free)) free++;
    taken.add(free);
    at.set(uid, free);
  }
  return at;
}
/** As they lie in the hand: his low ones first. */
export const pitched = (f: Fight, uids: readonly string[]): readonly string[] => [...uids].sort((a, b) => pitch(cardOf(f, a).id) - pitch(cardOf(f, b).id));
/**
 * The keys that go in a step, each a step of the page by itself: what leaves the hand, then the fight's moments, then what is dealt. The rules
 * move them all at once, and a hand came and went in one frame (a marker's film, 12-23).
 */
function withKeys(was: Fight | null, now: Fight | null, turned: boolean, log: readonly PageEvent[]): readonly PageEvent[] {
  const seen = (f: Fight): Shown => ({ fight: door.see(f) as Fight, ev: null, ms: 0 });
  const first = log.find((e) => e.e === "moment"), holds = (e: PageEvent | undefined, uid: string): boolean => e?.e === "moment" && e.shown.fight.hand.includes(uid);
  /** With the music stand on the lid whatever was not played stays where it is in the hand as the turn ends. */
  const stays = new Set(turned && was !== null && now !== null && was.rules["stand"]! > 0 ? was.hand.filter((uid) => now.hand.includes(uid)) : []);
  const outs = was === null ? [] : pitched(was, was.hand.filter((uid) => !stays.has(uid) && (turned || !(holds(first, uid) || now?.hand.includes(uid) === true))));
  const ins = now === null ? [] : pitched(now, now.hand.filter((uid) => !stays.has(uid) && (was === null || turned || !was.hand.includes(uid)))), dealt = new Set(ins);
  const goes = outs.map((uid, i): PageEvent => ((left) => ({ e: "key", uid, goes: "out", does: !turned && i === outs.length - 1, shown: seen({ ...was!, hand: was!.hand.filter((x) => !left.includes(x)), gone: [...was!.gone, ...left] }) }))(outs.slice(0, i + 1)));
  const waits = (f: Fight): Fight => ({ ...f, hand: f.hand.filter((x) => !dealt.has(x)), draw: [...f.draw, ...ins.filter((x) => !f.draw.includes(x))] });
  const moments = turned || ins.length === 0 ? log : log.map((e) => (e.e === "moment" ? { ...e, shown: { ...e.shown, fight: waits(e.shown.fight) } } : e));
  const comes = ins.map((uid, i): PageEvent => ((ahead) => ({ e: "key", uid, goes: "in", deals: now!.hand.length, shown: seen({ ...now!, hand: now!.hand.filter((x) => !ahead.includes(x)), draw: [...now!.draw, ...ahead] }) }))(ins.slice(i + 1)));
  return [...(turned || outs.length === 0 ? [] : [{ e: "played" } as const]), ...goes, ...moments, ...(was === null && now !== null ? [{ e: "opens", deals: now.hand.length, shown: ((f): Shown => ((ev) => ({ ...f, ev, ms: when(ev).ms }))(arrives(f.fight)))(seen(waits(now))) } as const] : []), ...comes];
}

/** What an act of a page gives, from its key; nothing for one of the map or of a fight, whose page shows it itself. */
function flown(a: Act<Mine>, log: readonly PageEvent[]): Flies | null {
  if (a.do === "go" || a.do === "fight") return null;
  const what = log.flatMap((e): Flown[] => (e.e === "card" ? [{ t: e.what === "removed" ? "out" : "card", id: e.id, level: e.level }] : e.e === "artifact" ? [{ t: "thing", id: e.id }] : e.e === "health" && e.n > 0 ? [{ t: "rungs", n: e.n }] : []));
  return what.length === 0 ? null : { from: a.key, what };
}

/** The group of the fight that has just been won, while its offer waits: the last one the run has shown. */
const sentHome = (s: RunState<Mine>): string | undefined => ((ask) => (ask !== undefined && "from" in ask && (ask.from === "fight" || ask.from === "hard") ? s.shown.groups.at(-1) : undefined))(s.asks[0]);

function present(s: RunState<Mine>): View {
  const f = fightIn(s), moment = f === null ? null : { fight: door.see(f) as Fight, ev: null, ms: 0 }, sent = sentHome(s), at = s.path.at(-1);
  // They stand where they have climbed to for as long as the map is still there. Regression (12-24, filmed): in the last moment before the page turned, the two were back on the floor they came from.
  return { ...(sent === undefined ? {} : { sent }), ...((s.place.at === "chart" && s.asks.length === 0) || at === undefined ? {} : { climbs: at }), health: moment === null ? s.health : door.health(moment.fight).you, healthMax: s.healthMax, act: s.act, gold: moment === null ? s.gold : Math.max(0, s.gold - (moment.fight.turn - 1) * TURN_MINUTES), moment };
}

export const cardName = (id: string, level: number): string => `${words.name(id)}${"+".repeat(level)}`;
/** So many stops one after the other, from the street up. */
function climbed(s: RunState<Mine>, floors: number): readonly string[] {
  const { stops } = s.chart, path = stops.filter((x) => x.row === 0).slice(0, 1);
  while (path.length < floors) path.push(stops.find((x) => x.id === path.at(-1)!.next[0])!);
  return path.map((x) => x.id);
}
/** What a run that came so far had with it (12-24): keys of three ways, and what stood on the lid. */
const BROUGHT = { keys: ["rock", "seesaw+", "otherside", "play", "hum+", "encore", "second", "upstairs", "straps"], things: ["cage", "webbing", "bowl"], health: 13 } as const;
/** A run as it stands with the lift behind it: on the page before the second act, or past that. */
const beforeNoon = (seed: number): RunState<Mine> => ((s) => ({ ...s, path: [...climbed(s, 12), s.chart.stops.find((x) => x.kind === "boss")!.id], health: BROUGHT.health, gold: 60, asks: [], place: { at: "seam" } }) as RunState<Mine>)(run.newRun({ seed, difficulty: "hard" }));
const upstairs = (seed: number): RunState<Mine> => {
  const r = run.step(beforeNoon(seed), "on");
  if (!r.ok) throw new Error(r.why);
  return r.state;
};
/**
 * The page between the two acts, `?start=seam`, and everybody who can be met by his group's name in the page's address, `?start=step` or `?start=corner`: the map with that one floor to go to, on Hard. For looking and trying: it is no run
 * of the player's, and nothing of it is kept.
 */
const starts = { seam: beforeNoon, ...Object.fromEntries(Object.entries(GROUPS).map(([group, { act, rank }]) => [group, (seed: number): RunState<Mine> => {
  const s = act === 1 ? run.newRun({ seed, difficulty: "hard" }) : upstairs(seed), floors = rank === "boss" ? 12 : act > 1 ? (WASHING.includes(group) ? 9 : 2) : rank === "hard" ? 9 : 5, path = climbed(s, floors), next = s.chart.stops.find((x) => x.id === path.at(-1))!.next;
  return {
    ...s, path: [...path], health: BROUGHT.health, gold: 60, boss: rank === "boss" ? group : s.boss, asks: [], place: { at: "chart" },
    chart: { ...s.chart, stops: s.chart.stops.map((x) => (rank !== "boss" && next.includes(x.id) ? { ...x, kind: rank, group } : x)) },
    deck: [...s.deck, ...BROUGHT.keys.map((id, i) => ({ uid: `c${s.deck.length + 1 + i}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 }))], artifacts: BROUGHT.things.map((id) => ({ id, counts: {} })),
  } as RunState<Mine>;
}])) };
const eventsOf = (log: Log<PageEvent>): PageEvent[] => log.filter((x: LogEntry<PageEvent>): x is PageEvent => "e" in x);

/** What an action is called, for a reader of the screen and for a control that says nothing else. */
function said(o: Observation<Mine>, a: Act<Mine>): string {
  const { page } = o;
  switch (a.do) {
    case "go":
      return stopIn(o.chart.stops.find((x) => x.id === a.stop)?.kind ?? "fight", o.act).name;
    case "take":
      return `Take ${cardName(a.card, "ask" in page && page.ask === "offer" ? (page.cards?.find((c) => c.id === a.card)?.level ?? 0) : 0)}`;
    case "hold":
      return `Take ${words.name(a.artifact)}`;
    case "pass":
    case "decline":
      return "Take none";
    case "pick": {
      const card = o.deck.find((c) => c.uid === a.uid);
      return card === undefined ? "" : cardName(card.id, card.level);
    }
    case "buy":
      return `Buy ${cardName(a.id, a.ware === "cards" && "at" in page && page.at === "shop" ? (page.cards.find((c) => c.id === a.id)?.level ?? 0) : 0)}`;
    case "remove":
      return KEYS.out;
    case "rest":
      return RESTS[a.id] ?? a.id;
    case "choose":
      return "at" in page && page.at === "event" ? (EVENTS[page.id]?.named[a.id] ?? a.id) : a.id;
    case "back":
      return "Back";
    case "leave":
    case "on":
      return "Go on";
    case "fight":
      return (a.fight as FightAct).text;
  }
}

function told(e: PageEvent): string | null {
  switch (e.e) {
    case "gold":
      return e.n < 0 ? `It takes ${minutes(-e.n)}.` : `You save ${minutes(e.n)}.`;
    case "health":
      return e.n < 0 ? `You lose ${rungs(-e.n)}.` : `You get ${rungs(e.n)} back.`;
    case "card":
      return e.what === "upgraded" ? `${cardName(e.id, e.level)}: tuned.` : `${cardName(e.id, e.level)}: ${e.what === "added" ? "in" : "out of"} your deck.`;
    case "artifact":
      return `You have ${words.name(e.id)}.`;
    case "fightBegun":
      return `A fight: ${GROUP_NAMES[e.group]}.`;
    case "fightWon":
      return "You won the fight.";
    default:
      return null;
  }
}

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  contentHash: (variant) => (variant === null ? CONTENT : null),
  // A run that an earlier build saved goes on here. Not where a card or a foe it holds is gone.
  migrateSave: (saved) => ((was) => carried(book, run, was?.place?.at === "fight" && was.place.fight !== null ? { ...was, place: { ...was.place, fight: upToDate(was.place.fight as Fight) } } : saved))(saved as RunState<Mine> | null),
  variants: [],
  starts,
  variantOf: () => null,
  newRun: ({ seed, difficulty }, { runs }) => run.newRun({ seed, difficulty, ...(runs === 0 ? { meets: MEETS } : {}) }),
  // A hard floor gives a thing for the lid by the game's own rule (content/index.ts `won`), and the map says so as it does of what the run pays.
  observe: (s) => ((o) => ({ ...o, chart: { ...o.chart, stops: o.chart.stops.map((x) => (x.kind === "hard" && x.pays !== null ? { ...x, pays: { ...x.pays, artifact: true } } : x)) } }))(run.observe(s)),
  legal: (o) => o.legal.map((action): Legal<Shape> => ({ key: action.key as ActionKey, action })),
  step(s, key) {
    const action = run.legal(s).find((a) => a.key === key);
    const r = run.step(s, key);
    if (action === undefined || !r.ok) return { ok: false, reason: r.ok ? `no ${key} here` : r.why };
    const log = r.events.map((e): PageEvent => (e.e === "fight" ? { e: "moment", shown: e.event as Shown } : e));
    const keys = withKeys(fightIn(s), fightIn(r.state), action.do === "fight" && (action.fight as FightAct).kind === "end", log);
    const flies = flown(action, log);
    return { ok: true, state: r.state, action, log: [...(action.do === "go" ? [{ e: "climbs", to: action.stop } as const] : []), ...keys, ...(flies === null ? [] : [{ e: "flies", flies } as const]), { e: "now", view: present(r.state), reveals: r.reveals }] };
  },
  present,
  fold: (v, e) => (e.e === "now" ? e.view : e.e === "climbs" ? { ...v, climbs: e.to } : e.e === "flies" ? { ...v, flies: e.flies } : e.e === "moment" || e.e === "opens" || e.e === "key" ? { ...v, health: door.health(e.shown.fight).you, moment: e.shown, deals: e.e === "moment" ? undefined : e.deals } : v) as View,
  differ: (a, b) => (JSON.stringify(a) === JSON.stringify(b) ? null : "the page's numbers are not the run's"),
  shown: (log) => log,
  did,
  name(o, key) {
    const act = o.legal.find((a) => a.key === key);
    return act === undefined ? "" : said(o, act);
  },
  narrate: (log) => eventsOf(log).flatMap((e) => told(e) ?? []),
  own: (a) => !(a.do === "fight" && (a.fight as FightAct).kind === "end"),
  undoable: (_a, log) => eventsOf(log).every((e) => e.e !== "end" && !(e.e === "now" && e.reveals)),
  undoSpan,
  ended(log) {
    const end = eventsOf(log).find((e) => e.e === "end");
    return end?.e === "end" ? (end.won ? "won" : "lost") : null;
  },
  closesChunk: (log) => eventsOf(log).some((e) => e.e === "fightWon" || e.e === "end"),
  marks: (log, _before, after) =>
    eventsOf(log).flatMap((e): RunMark[] => {
      if (e.e === "fightBegun") return [{ t: "fight", id: e.group, name: GROUP_NAMES[e.group] ?? e.group, hp: after.health }];
      if (e.e === "fightWon") return [{ t: "fought", result: "won", hp: after.health, turns: e.turns }];
      return e.e === "end" && !e.won ? [{ t: "fought", result: "lost", hp: 0, turns: 0 }] : [];
    }),
  seedIfOver: (s) => (run.ended(s) === null ? null : s.dice.seed),
  profiles: {
    fresh: { runs: 0, stays: [] },
    // One from before a lost piano stayed has only the count.
    parse(raw) {
      const { runs, stays } = (raw ?? {}) as { readonly runs?: unknown; readonly stays?: unknown };
      return { runs: Number(runs) || 0, stays: Array.isArray(stays) ? stays.filter(isStays).slice(0, SEEN) : [] };
    },
    started: (p) => p,
    afterRun(p, s, result) {
      const run = p.runs + 1;
      if (result === "won") return { ...p, runs: run };
      const row = s.chart.stops.find((x) => x.id === s.path.at(-1))?.row ?? 0;
      return { runs: run, stays: [{ floor: floorOf(s.act, row), group: s.tally.lostTo ?? "", run }, ...p.stays].slice(0, SEEN) };
    },
  },
};
