// The run's rules as the shell reads them: the session keeps the state, takes actions by key and draws what `observe`
// lets a player see. Needs no page, so a recorded run is replayed through it in Node.

import { ARTIFACTS } from "../content/artifacts.ts";
import { CARDS, STARTER } from "../content/cards.ts";
import { EVENTS } from "../content/events.ts";
import { FOES, GROUPS } from "../content/foes.ts";
import { book, run, tongue } from "../content/game.ts";
import { ACT_NAMES, GROUP_NAMES, ODD_NAMES, STOP_NAMES } from "../content/names.ts";
import { NUMBERS } from "../content/numbers.ts";
import { ODD } from "../content/shop.ts";
import { VOICE_NAMES } from "../content/voices.ts";
import { BUTTONS, DOCK_WORDS, EVENT_WORDS, FIGHT_PAGE, LOG_WORDS, PICK_WORDS } from "../content/words.ts";
import type { ActionKey, Engine, Legal, Log, LogEntry, ShellState } from "../../../packages/shell/src/game.ts";
import type { RunMark } from "../../../packages/protocol/src/runlog/marks.ts";
import type { FightAct } from "../rules/fight-door.ts";
import type { Observation } from "../rules/observe.ts";
import type { Act, RunEvent, RunState } from "../rules/types.ts";
import type { Fight } from "../fight/index.ts";
import { loadsOf } from "./board/loads.ts";
import type { Loads } from "./board/turn.js";
import type { Local, Msg } from "./local.ts";

/** The numbers of the run bar, which move while a step plays. */
export type Purse = { readonly hull: number; readonly hullMax: number; readonly gold: number };

/** An act of the fight, with what the fight said it did: what the board plays. */
export type Fought = { readonly e: "fought"; readonly key: string; readonly kind: string; readonly events: readonly unknown[]; /** What each side held before it: the board shows every card's own blow. */ readonly loads: Loads; readonly over: boolean };

export type PageEvent =
  | Exclude<RunEvent, { readonly e: "fight" }>
  | Fought
  /** Ends every step: the numbers as they are now, and whether it showed something that was hidden. */
  | { readonly e: "now"; readonly purse: Purse; readonly reveals: boolean; /** It comes after a turn that plays. */ readonly late: boolean };

export type Model = {
  /** The page being shown: while a step plays, the one it began on. */
  readonly obs: Observation | null;
  /** The run as it is, which a playing step is on its way to. */
  readonly newest: Observation | null;
  readonly purse: Purse;
  readonly legal: ReadonlySet<string>;
  readonly local: Local;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: RunState;
  readonly obs: Observation;
  readonly action: Act;
  readonly event: PageEvent;
  readonly view: Purse;
  readonly profile: { readonly runs: number; readonly won: number };
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  readonly place: string;
};

const named = (of: Readonly<Record<string, string>>, id: string): string => of[id] ?? id;
export const cardName = (id: string, level: number): string => `${tongue.name(id)}${level > 0 ? "+".repeat(level) : ""}`;
export const groupName = (id: string): string => named(GROUP_NAMES, id);
export const actName = (act: number): string => ACT_NAMES[act - 1] ?? "";
export const oddName = (id: string): string => named(ODD_NAMES, id);
export const berthName = (id: string): string => named(DOCK_WORDS, id);
export const eventWords = (id: string): { readonly says: string; readonly choices: Readonly<Record<string, string>> } => (EVENT_WORDS as Readonly<Record<string, { readonly says: string; readonly choices: Readonly<Record<string, string>> }>>)[id] ?? { says: "", choices: {} };

/** A short print of everything a saved run depends on: a run saved under other numbers is not loaded. */
function print(x: unknown): string {
  let h = 0x811c9dc5;
  for (const c of JSON.stringify(x)) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}
const CONTENT = print([CARDS, STARTER, ARTIFACTS, EVENTS, FOES, GROUPS, ODD, NUMBERS]);

function purseOf(s: RunState): Purse {
  if (s.place.at !== "fight" || s.asks.length > 0) return { hull: s.hull, hullMax: s.hullMax, gold: s.gold };
  const at = book.door.health(s.place.fight);
  return { hull: at.you, hullMax: at.youMax, gold: s.gold };
}

/** What the keys of the fight's acts start with; the rest is the fight's own key. */
export const FIGHT = "f:";

/** The act a key names. A fight reads its own keys: it takes some that its list of samples leaves out. */
function actOf(s: RunState, key: string): Act {
  if (s.place.at === "fight" && s.asks.length === 0) return { key, do: "fight", fight: book.door.read(s.place.fight, key.slice(FIGHT.length)) };
  return run.legal(s).find((a) => a.key === key) as Act;
}

const eventsOf = (log: Log<PageEvent>): PageEvent[] => log.filter((x: LogEntry<PageEvent>): x is PageEvent => "e" in x);
const nowOf = (log: Log<PageEvent>): Extract<PageEvent, { e: "now" }> | undefined => eventsOf(log).find((e) => e.e === "now");

/** What an action is called: a control's name for a reader of the screen, and its tooltip where it has no other. */
function said(obs: Observation, a: Act): string {
  switch (a.do) {
    case "sail": {
      const stop = obs.chart.stops.find((x) => x.id === a.stop);
      return stop === undefined ? "" : stop.kind === "boss" ? groupName(obs.chart.boss) : STOP_NAMES[stop.kind];
    }
    case "take": {
      const page = obs.page;
      const level = "ask" in page && page.ask === "offer" ? (page.cards?.find((c) => c.id === a.card)?.level ?? 0) : 0;
      return cardName(a.card, level);
    }
    case "pass":
      return BUTTONS.pass("ask" in obs.page && obs.page.ask === "offer" ? obs.page.pass : null);
    case "hold":
      return tongue.name(a.artifact);
    case "decline":
      return BUTTONS.decline("ask" in obs.page && obs.page.ask === "offer" ? (obs.page.artifacts?.length ?? 1) : 1);
    case "pick": {
      const c = obs.deck.find((x) => x.uid === a.uid);
      const why = "ask" in obs.page && obs.page.ask === "pick" ? `${PICK_WORDS.doIt[obs.page.why]} ` : "";
      return c === undefined ? "" : `${why}${cardName(c.id, c.level)}`;
    }
    case "back":
      return BUTTONS.back;
    case "buy":
      return a.ware === "odd" ? oddName(a.id) : tongue.name(a.id);
    case "remove":
      return BUTTONS.remove;
    case "berth":
      return berthName(a.id);
    case "choose":
      return "at" in obs.page && obs.page.at === "event" ? (eventWords(obs.page.id).choices[a.id] ?? a.id) : a.id;
    case "leave":
      return BUTTONS.leave;
    case "on":
      return BUTTONS.on;
    case "fight": {
      const act = a.fight as FightAct;
      return act.kind === "end" ? FIGHT_PAGE.end.title : act.text;
    }
  }
}

function told(e: PageEvent): string | null {
  switch (e.e) {
    case "gold":
      return LOG_WORDS.gold(e.n);
    case "hull":
      return LOG_WORDS.hull(e.n);
    case "hullMax":
      return LOG_WORDS.hullMax(e.n);
    case "card":
      return LOG_WORDS[e.what](cardName(e.id, e.level));
    case "artifact":
      return LOG_WORDS.artifact(tongue.name(e.id));
    case "spoke":
      return LOG_WORDS.spoke(tongue.name(e.id));
    case "fightBegun":
      return LOG_WORDS.fight(groupName(e.group));
    case "fightWon":
      return LOG_WORDS.won(groupName(e.group));
    case "voice":
      return `${(VOICE_NAMES as Readonly<Record<string, string>>)[e.who] ?? e.who}: ${e.says}`;
    default:
      return null;
  }
}

export const engine: Engine<Shape> = {
  schema: 1,
  contentHash: (variant) => (variant === null ? CONTENT : null),
  variants: [],
  variantOf: () => null,
  newRun: ({ seed, difficulty }) => run.newRun({ seed, difficulty }),
  observe: (s) => run.observe(s),
  legal: (obs) => obs.legal.map((action): Legal<Shape> => ({ key: action.key as ActionKey, action })),
  step(s, key) {
    const r = run.step(s, key);
    if (!r.ok) return { ok: false, reason: r.why };
    const action = actOf(s, key);
    const fight = r.events.flatMap((e) => (e.e === "fight" ? [e.event] : []));
    const rest = r.events.filter((e) => e.e !== "fight");
    const over = r.state.place.at !== "fight" || r.state.asks.length > 0;
    const fought: readonly Fought[] = action.do === "fight" ? [{ e: "fought", key: key.slice(FIGHT.length), kind: (action.fight as FightAct).kind, events: fight, loads: s.place.at === "fight" ? loadsOf(s.place.fight as Fight) : {}, over }] : [];
    return { ok: true, state: r.state, action, log: [...fought, ...rest, { e: "now", purse: purseOf(r.state), reveals: r.reveals, late: fought.some((f) => f.kind === "end") }] };
  },
  present: purseOf,
  fold(p, e) {
    if (e.e === "now") return e.purse;
    if (e.e === "gold") return { ...p, gold: Math.max(0, p.gold + e.n) };
    return p;
  },
  differ: (a, b) => (JSON.stringify(a) === JSON.stringify(b) ? null : `${JSON.stringify(a)} is not ${JSON.stringify(b)}`),
  shown: (log) => log,
  name(obs, key) {
    const act = obs.legal.find((a) => a.key === key);
    return act === undefined ? "" : said(obs, act);
  },
  narrate: (log) => eventsOf(log).flatMap((e) => told(e) ?? []),
  own: (a) => !(a.do === "fight" && (a.fight as FightAct | undefined)?.kind === "end"),
  undoable: (_a, log) => nowOf(log)?.reveals === false && !eventsOf(log).some((e) => e.e === "end"),
  ended(log) {
    const end = eventsOf(log).find((e) => e.e === "end");
    return end?.e === "end" ? (end.won ? "won" : "lost") : null;
  },
  closesChunk: (log) => eventsOf(log).some((e) => e.e === "fightWon" || e.e === "act" || e.e === "end"),
  marks: (log, _before, after) =>
    eventsOf(log).flatMap((e): RunMark[] => {
      if (e.e === "fightBegun") return [{ t: "fight", id: e.group, name: groupName(e.group), hp: after.hull }];
      if (e.e === "fightWon") return [{ t: "fought", result: "won", hp: after.hull, turns: e.turns }];
      return e.e === "end" && !e.won ? [{ t: "fought", result: "lost", hp: 0, turns: 0 }] : [];
    }),
  seedIfOver: (s) => (run.ended(s) === null ? null : s.dice.seed),
  profiles: {
    fresh: { runs: 0, won: 0 },
    parse(raw) {
      const p = (typeof raw === "object" && raw !== null ? raw : {}) as { readonly runs?: unknown; readonly won?: unknown };
      return { runs: Number(p.runs) || 0, won: Number(p.won) || 0 };
    },
    started: (p) => p,
    afterRun: (p, _s, result) => ({ runs: p.runs + 1, won: p.won + (result === "won" ? 1 : 0) }),
  },
};
