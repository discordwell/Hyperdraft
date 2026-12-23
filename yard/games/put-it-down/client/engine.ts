// The run's rules as the shell reads them: it keeps the state, takes actions by key and draws what `observe` lets a
// player see. A step's log ends with `now`, the page's numbers as they are then; before it come the fight's moments, each
// shown as long as it says. Needs no page, so a recorded run is replayed through it in Node.

import type { ActionKey, Engine, Legal, Log, LogEntry, ShellState } from "../../../packages/shell/src/game.ts";
import type { RunMark } from "../../../packages/protocol/src/runlog/marks.ts";
import type { Act, FightAct, Observation, RunEvent, RunState } from "../../../packages/run/src/index.ts";
import { SCHEMA, carried, printOf } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { TURN_MINUTES, book, game } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
import { KEYS, RESTS, floorOf } from "../content/says.ts";
import { GROUP_NAMES, STOPS, rungs, words } from "../content/words.ts";
import type { Fight, Shown } from "../fight/door.ts";
import { door } from "../fight/door.ts";
import { KINDS } from "../fight/foes.ts";

const run = game.rules;

/** What moves while a step plays: the run bar's numbers, and the fight as the board shows it. */
export type View = { readonly health: number; readonly healthMax: number; readonly gold: number; readonly moment: Shown | null };
export type PageEvent =
  | Exclude<RunEvent<Mine>, { readonly e: "fight" }>
  | { readonly e: "moment"; readonly shown: Shown }
  | { readonly e: "now"; readonly view: View; readonly reveals: boolean };

export type Local = { /** The key of the hand that is picked up. */ readonly up: number | null };
export type Model = {
  /** The page being shown: while a step plays, the one it began on. */
  readonly obs: Observation<Mine> | null;
  readonly view: View | null;
  readonly legal: ReadonlySet<string>;
  readonly local: Local;
  readonly shell: ShellState;
};
/** A piano that was put down for good: the floor, the people who got it (their group's id), and which of the player's runs that was, from 1. */
export type Stays = { readonly floor: number; readonly group: string; readonly run: number };
/** What the player keeps from run to run: how many he has played to an end, and the last pianos he lost, the newest first. */
export type Profile = { readonly runs: number; readonly stays: readonly Stays[] };
/** So many of them are to be seen in the house. */
export const SEEN = 3;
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

function present(s: RunState<Mine>): View {
  const moment = s.place.at === "fight" && s.asks.length === 0 ? { fight: door.see(s.place.fight as Fight) as Fight, ev: null, ms: 0 } : null;
  return { health: moment === null ? s.health : door.health(moment.fight).you, healthMax: s.healthMax, gold: moment === null ? s.gold : Math.max(0, s.gold - (moment.fight.turn - 1) * TURN_MINUTES), moment };
}

export const cardName = (id: string, level: number): string => `${words.name(id)}${level > 0 ? ", tuned" : ""}`;
const eventsOf = (log: Log<PageEvent>): PageEvent[] => log.filter((x: LogEntry<PageEvent>): x is PageEvent => "e" in x);

/** What an action is called, for a reader of the screen and for a control that says nothing else. */
function said(o: Observation<Mine>, a: Act<Mine>): string {
  const { page } = o;
  switch (a.do) {
    case "go":
      return STOPS[o.chart.stops.find((x) => x.id === a.stop)?.kind ?? "fight"].name;
    case "take":
      return `Take ${words.name(a.card)}`;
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
      return `Buy ${words.name(a.id)}`;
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
      return e.n < 0 ? `It takes ${-e.n} minutes.` : `You save ${e.n} minutes.`;
    case "health":
      return e.n < 0 ? `You lose ${rungs(-e.n)}.` : `You get ${rungs(e.n)} back.`;
    case "card":
      return e.what === "upgraded" ? `${words.name(e.id)} is tuned.` : `${cardName(e.id, e.level)}: ${e.what === "added" ? "in" : "out of"} your deck.`;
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
  migrateSave: (saved) => carried(book, run, saved),
  variants: [],
  variantOf: () => null,
  newRun: ({ seed, difficulty }) => run.newRun({ seed, difficulty }),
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
  narrate: (log) => eventsOf(log).flatMap((e) => told(e) ?? []),
  own: (a) => !(a.do === "fight" && (a.fight as FightAct).kind === "end"),
  undoable: (_a, log) => eventsOf(log).every((e) => e.e !== "end" && !(e.e === "now" && e.reveals)),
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
