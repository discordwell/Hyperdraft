// The run's rules as the shell reads them: it keeps the state, takes actions by key and draws what `observe` lets a
// player see. A step's log ends with `now`, the page's numbers as they are then; before it come the fight's moments, each
// shown as long as it says. Needs no page, so a recorded run is replayed through it in Node.

import type { ActionKey, Did, Engine, Legal, Log, LogEntry, ShellState } from "../../../packages/shell/src/game.ts";
import type { RunMark } from "../../../packages/protocol/src/runlog/marks.ts";
import type { Act, FightAct, Observation, RunEvent, RunState } from "../../../packages/run/src/index.ts";
import { SCHEMA, carried, printOf, undoSpan } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { PATIENCE, book, game } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
import { GROUP_NAMES, RESTS, STOPS, words } from "../content/words.ts";
import type { Fight, Shown } from "../fight/door.ts";
import { door } from "../fight/door.ts";
import { VARIANT } from "../fight/joins.ts";
import { GREAT, greatTurn } from "../fight/great.ts";
import { BUILDINGS, PEOPLE } from "../fight/people.ts";

const run = game.rules;

/** What moves while a step plays: the run bar's numbers, and the fight as the board shows it. */
export type View = { readonly health: number; readonly healthMax: number; readonly gold: number; readonly moment: Shown | null };
export type PageEvent =
  | Exclude<RunEvent<Mine>, { readonly e: "fight" }>
  | { readonly e: "moment"; readonly shown: Shown }
  | { readonly e: "now"; readonly view: View; readonly reveals: boolean };

/** The card of the hand that is picked up, and for one that takes two of his, the first of them. */
export type Local = { readonly up: number | null; readonly first: number | null };
export type Model = {
  /** The page being shown: while a step plays, the one it began on. */
  readonly obs: Observation<Mine> | null;
  readonly view: View | null;
  readonly legal: ReadonlySet<string>;
  readonly local: Local;
  readonly shell: ShellState;
};
export type Shape = {
  readonly state: RunState<Mine>;
  readonly obs: Observation<Mine>;
  readonly action: Act<Mine>;
  readonly event: PageEvent;
  readonly view: View;
  /** `met`: the random encounters of all runs so far, the longest ago first. */
  readonly profile: { readonly runs: number; readonly met: readonly string[] };
  readonly model: Model;
  readonly local: Local;
  readonly msg: Local;
  readonly place: string;
};

/** What the keys of a fight's acts start with; the rest is the fight's own key. */
export const FIGHT = "f:";

const CONTENT = printOf(book, run, PEOPLE, BUILDINGS);

function present(s: RunState<Mine>): View {
  const moment = s.place.at === "fight" && s.asks.length === 0 ? { was: null, ev: [], fight: door.see(s.place.fight as Fight) as Fight, ms: 0 } : null;
  return { health: moment === null ? s.health : door.health(moment.fight).you, healthMax: s.healthMax, gold: s.gold, moment };
}

/** A thing to wear in a sentence: "the Old Bike Helmet". */
export const theThing = (id: string): string => ((name) => (/^(?:The|One|A|His) /.test(name) ? name : `the ${name}`))(words.name(id));
export const cardName = (id: string, level: number): string => `${words.name(id)}${"+".repeat(level)}`;
const eventsOf = (log: Log<PageEvent>): PageEvent[] => log.filter((x: LogEntry<PageEvent>): x is PageEvent => "e" in x);

/** What an action is called, for a reader of the screen and for a control that says nothing else. */
function said(o: Observation<Mine>, a: Act<Mine>): string {
  const { page } = o;
  switch (a.do) {
    case "go":
      return STOPS[(o.chart.stops.find((x) => x.id === a.stop)?.kind ?? "fight") as keyof typeof STOPS].name;
    case "take":
      return `Take ${words.name(a.card)}`;
    case "hold":
      return `Take ${theThing(a.artifact)}`;
    case "pass":
    case "decline":
      return "Take none";
    case "pick": {
      const card = o.deck.find((c) => c.uid === a.uid);
      return card === undefined ? "" : cardName(card.id, card.level);
    }
    case "buy":
      return `Buy ${words.name(a.id)}`;
    case "remove":
      return "Cross a line off your list";
    case "rest":
      return RESTS[a.id] ?? a.id;
    case "choose":
      return "at" in page && page.at === "encounter" ? (page.options.find((o) => o.id === a.id)?.word ?? a.id) : a.id;
    case "back":
      return "Back";
    case "dress":
      return "Look in the mirror";
    case "wear":
      return `Put on: ${words.name(a.id)}`;
    case "chairs":
      return "Seat them anew";
    case "come":
      return `${PEOPLE[a.who]?.name ?? a.who} comes along, on chair ${a.at + 1}`;
    case "move":
      return `${PEOPLE[o.own.along[a.from] ?? ""]?.name ?? ""} to chair ${a.to + 1}`;
    case "join":
      return `${PEOPLE[a.who]?.name ?? a.who} goes on your list`;
    case "home":
      return `${PEOPLE[o.own.along[a.from] ?? ""]?.name ?? ""} goes home`;
    case "done":
    case "leave":
    case "on":
      return "Go on";
    case "fight":
      return (a.fight as FightAct).text;
  }
}

/** What he did by a step whose button is no order: a line of his list is all that a pick is called. */
function did(o: Observation<Mine>, key: ActionKey): Did | null {
  const a = o.legal.find((x) => x.key === key), { page } = o;
  if (a?.do !== "pick" || !("ask" in page) || page.ask !== "pick") return null;
  const card = said(o, a), [does, was] = ({ remove: [`cross off ${card}`, `crossed off ${card}`], upgrade: [`underline ${card}`, `underlined ${card}`], copy: [`write ${card} twice`, `wrote ${card} twice`] } as const)[page.why];
  return { do: does, did: was, done: page.why === "copy" ? `written ${card} twice` : was };
}

function told(e: PageEvent): string | null {
  switch (e.e) {
    case "gold":
      return e.n < 0 ? `You pay $${-e.n}.` : `You get $${e.n}.`;
    case "health":
      return e.n < 0 ? `You lose ${-e.n} patience.` : `You get ${e.n} patience back.`;
    case "card":
      return `${cardName(e.id, e.level)} is ${{ added: "on your list", removed: "crossed off your list", upgraded: "underlined" }[e.what]}.`;
    case "artifact":
      return `You wear: ${words.name(e.id)}.`;
    case "fightBegun":
      return `You walk in: ${GROUP_NAMES[e.group]}.`;
    case "fightWon":
      return "It is over. They work for you now.";
    default:
      return null;
  }
}

/** Until 29 December 2026 whoever was in an elevator was the kit's `event`. */
const stillThere = (saved: unknown): unknown => ((s) => (s.place?.at === "event" ? { ...s, place: { at: "encounter", id: s.place.id, drawn: {}, times: 0, done: null } } : s))(saved as { readonly place?: { readonly at?: string; readonly id?: string } });
/** On Hard a run had 45 patience until 30 December 2026, and the rooms it will meet now ask for more: what a new one has more it gets too. On Regular it was 145, and that will do. */
const HAD = 45;
type Saved = { readonly difficulty?: string; readonly act?: number; readonly health?: number; readonly healthMax?: number; readonly own?: Partial<Mine["own"]>; readonly place?: { readonly at?: string; readonly fight?: Partial<Fight> | null } };
function asHard(saved: unknown): unknown {
  const s = saved as Saved, { own, place, health = 0, healthMax = 0 } = s;
  if (own === undefined || own.harder === true || s.difficulty !== "hard") return saved;
  const more = PATIENCE.hard - HAD, f = place?.fight;
  return { ...s, health: health + more, healthMax: healthMax + more, ...(place?.at === "fight" && f ? { place: { ...place, fight: { ...f, patience: (f.patience ?? 0) + more, most: (f.most ?? 0) + more } } } : {}) };
}
/** Until 30 December 2026 three of his people sat on chairs, and nothing in a run said so. */
const onChairs = (saved: unknown): unknown => ((s) => (s.own === undefined || s.own.people !== undefined ? s : { ...s, own: { ...s.own, people: "chairs" } }))(saved as Saved);
/** What is only offered: since 31 December 2026 the question itself says that no answer is a no. */
const OFFERED: ReadonlySet<string> = new Set(["loan", "lunch"]);
/**
 * What a fight with his people as cards says from its first day on and did not say when it was saved, or it would begin again. Before he chose who starts he has nobody more to set down for nothing than those whose cards say so;
 * The One-Thing Man has said no on no day yet; nobody has asked him anything on the first morning, as the Worried Builder does now; whoever stands up there without a number is one (all 30 December 2026); and nobody has put anything off this morning, nor had the day off (31 December 2026).
 */
function chosen(saved: unknown): unknown {
  const s = saved as Saved, { place } = s, f = place?.fight, one = (row: Fight["room"] = []): Fight["room"] => row.map((m) => ({ many: 1, ...m }));
  if (place?.at !== "fight" || f == null) return saved;
  // Three of his people on chairs, a run from before 30 December 2026: from act 3 on somebody may ask on the first morning since the 31st (the Lobbyist in The Corridor), and such a fight there began again.
  if (f.rules?.["people"] === undefined) return (s.act ?? 1) < 3 ? saved : { ...s, place: { ...place, fight: { asks: [], asked: [], ...f } } };
  return { ...s, place: { ...place, fight: { gratis: 0, no: 0, mark: 0, resting: [], asked: [], ...f, asks: (f.asks ?? []).map((x) => (OFFERED.has(x.q) ? { silent: 1 as const, ...x } : x)), room: one(f.room), lift: one(f.lift) } } };
}
/** The Boat Shoes and the One Golf Glove bend a number since the evening of 30 December 2026 that no fight before it had: in one that was saved with them on it is 0, or it would begin again. */
const BENDS: Readonly<Record<string, string>> = { boat: "mail", golf: "tees" };
const wore = (saved: unknown): unknown => ((s) => ((f) => (f == null ? s : { ...s, place: { ...s.place, fight: { ...f, rules: { ...Object.fromEntries((s.artifacts ?? []).flatMap(({ id }) => (BENDS[id] === undefined ? [] : [[BENDS[id], 0]]))), ...f.rules } } } }))(s.place?.fight))(saved as Saved & { readonly artifacts?: readonly { readonly id: string }[] });
/** The encounters met by now: this run's last of all. */
const met = (p: Shape["profile"], s: RunState<Mine>): readonly string[] => [...p.met.filter((id) => !s.shown.events.includes(id)), ...new Set(s.shown.events)];

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  // A run with three chairs, begun before 30 December 2026, is kept without a name.
  contentHash: (variant) => (variant === null || variant === VARIANT ? CONTENT : null),
  // A run that an earlier build saved goes on here. Not where a card or a foe it holds is gone.
  migrateSave: (saved) => carried(book, run, chosen(wore(onChairs(asHard(stillThere(saved)))))),
  variants: [{ name: VARIANT, title: "Your people are cards", isDefault: true }],
  starts: { [GREAT]: greatTurn },
  variantOf: (s) => (s.own.people === "cards" ? VARIANT : null),
  newRun({ seed, difficulty }, { met }) {
    const s = run.newRun({ seed, difficulty }), now = { ...s, own: { ...s.own, met: met.filter((id) => EVENTS[id] !== undefined) } };
    return now;
  },
  observe: (s) => run.observe(s),
  legal: (o) => o.legal.map((action): Legal<Shape> => ({ key: action.key as ActionKey, action })),
  step(s, key) {
    const action = run.legal(s).find((a) => a.key === key);
    const r = run.step(s, key);
    if (action === undefined || !r.ok) return { ok: false, reason: r.ok ? `no ${key} here` : r.why };
    const log = r.events.map((e): PageEvent => (e.e === "fight" ? { e: "moment", shown: e.event as Shown } : e));
    return { ok: true, state: r.state, action, log: [...log, { e: "now", view: present(r.state), reveals: r.reveals }] };
  },
  present,
  fold: (v, e) => (e.e === "now" ? e.view : e.e === "moment" ? { ...v, health: door.health(e.shown.fight).you, moment: e.shown } : v),
  differ: (a, b) => (JSON.stringify(a) === JSON.stringify(b) ? null : "the page's numbers are not the run's"),
  shown: (log) => log,
  name(o, key) {
    const act = o.legal.find((a) => a.key === key);
    return act === undefined ? "" : said(o, act);
  },
  did,
  narrate: (log) => eventsOf(log).flatMap((e) => told(e) ?? []),
  own: (a) => !(a.do === "fight" && ["end", "overtime"].includes((a.fight as FightAct).kind)),
  undoable: (_a, log) => eventsOf(log).every((e) => e.e !== "end" && !(e.e === "now" && e.reveals)),
  // Whatever an encounter has drawn by lot stands, a bet above all.
  stands: (_a, log, before) => before.place.at === "encounter" && eventsOf(log).some((e) => e.e === "now" && e.reveals),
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
    fresh: { runs: 0, met: [] },
    parse: (raw) => ((p) => ({ runs: Number(p?.runs) || 0, met: Array.isArray(p?.met) ? p.met.filter((x) => typeof x === "string") : [] }))(raw as { readonly runs?: unknown; readonly met?: unknown } | null),
    started: (p) => p,
    afterRun: (p, s) => ({ runs: p.runs + 1, met: met(p, s) }),
    left: (p, s) => ({ ...p, met: met(p, s) }),
  },
};
