// A run read into a row (kit-row.ts) step by step: what each step shows before it is taken, the action, and what came of
// it. Anything that steps a run can feed it, a player of the kit or a log played again.
//
// A kit file (kit.ts).

import * as core from "@yard/core";
import type { Action, CardId, EventBlock, Game, GameEvent, GameState, LegalAction, Observation } from "@yard/core";
import type { KitFight, KitRow } from "./kit-row.ts";

/** The part of a row the run itself says. */
export type RunPart = Pick<KitRow, "result" | "idle" | "act" | "day" | "end" | "fights" | "cards" | "rests" | "forks" | "gifts" | "shelf" | "deck" | "home" | "relics">;

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Fight = Omit<Mutable<KitFight>, "ends" | "health"> & { ends?: NonNullable<KitFight["ends"]>[number][]; readonly health: Mutable<NonNullable<KitFight["health"]>> };
type Gift = { readonly place: string; readonly fights: number; readonly act: number; readonly offered: string[]; readonly names: string[]; readonly took: string[] };

type Shelf = { readonly act: number; readonly offered: readonly string[]; readonly could: string[]; readonly took: string[] };

type Owned = GameState["run"]["deck"][keyof GameState["run"]["deck"]];

/** The run's own cards: none lent for a fight. */
const ownedOf = (run: GameState["run"]): Owned[] => Object.values(run.deck).filter((c) => (c.lifetime ?? "run") === "run");

/** The turns of a fight won after the last health was lost in it; null where the row doesn't say. */
export const quietTurns = (f: Pick<KitFight, "turns" | "lastHurt" | "won">): number | null => (f.lastHurt === undefined || !f.won ? null : f.turns - f.lastHurt);

export const flatten = (blocks: readonly (GameEvent | EventBlock)[]): GameEvent[] => blocks.flatMap((x) => ("block" in x ? flatten(x.children) : [x]));

/** The turns before a run is cut off that say whether its player could have done more. */
const LAST = 10;

/** How a fight stands: over, or each foe's health and the symbols and steps done. */
type Stands = "won" | "lost" | { readonly foes: ReadonlyMap<number, number>; readonly done: number };

function stands(s: GameState): Stands {
  if (s.screen.screen !== "encounter") return s.run.hp > 0 ? "won" : "lost";
  const { enemies, progress } = s.screen.enc;
  return { foes: new Map(enemies.map((e) => [e.uid, e.hp])), done: core.progressSteps(progress).reduce((n, x) => n + x.placed + (x.filled ? 1 : 0), 0) };
}

/** Whether `now` is further on than `then`: won, a step or symbol more, or one of `then`'s foes hurt or gone. A foe who came between them says nothing. */
function further(now: Stands, then: Stands): boolean {
  if (typeof now === "string" || typeof then === "string") return now === "won" && then !== "won";
  return now.done > then.done || [...then.foes].some(([uid, hp]) => (now.foes.get(uid) ?? 0) < hp);
}

/** The most answers a play may ask for before it has done what it does. */
const ANSWERS = 10;

/**
 * Whether the turn that was ended with `plain` could have done more: a play, answered by the first thing offered where it
 * asks, that takes the fight further by itself, or another end of the turn that leaves it further than `plain` did. The
 * foes' own turn is in both of two ends, and in no play: a foe who heals then hides no hit, and one who is hurt by himself is no hit.
 */
function couldDoMore(game: Game, state: GameState, plain: Action): boolean {
  const after = (s: GameState, action: Action): GameState | null => {
    const r = core.step(game, s, action, { events: false });
    return r.ok ? r.state : null;
  };
  const played = (action: Action): GameState | null => {
    let s = after(state, action);
    for (let i = 0; i < ANSWERS && s?.screen.screen === "encounter" && s.screen.enc.pending !== null; i++) {
      const [answer] = core.legalActions(game, s);
      s = answer === undefined ? null : after(s, answer.action);
    }
    return s;
  };
  const [before, waited] = [stands(state), after(state, plain)];
  if (waited === null) return false;
  const ended = stands(waited);
  return core.legalActions(game, state).some(({ action }) => {
    const ends = action.t === "endTurn";
    const s = ends ? after(state, action) : played(action);
    return s !== null && further(stands(s), ends ? ended : before);
  });
}

export class RunRecord {
  private readonly game: Game;
  private readonly fights: Fight[] = [];
  private fighting = false;
  /** The cards on offer now follow a fight won, and not a prize or the run's opening choice. */
  private paid = false;
  private readonly cards: KitRow["cards"][number][] = [];
  /** A visit to the shop that has bought no card yet: what was on sale as it began. */
  private shop: string[] | null = null;
  /** The relics on the shop's shelf, a visit each, and the visit under way. */
  private readonly shelf: Shelf[] = [];
  private visit: Shelf | null = null;
  private readonly rests: { readonly place: string; readonly rest: KitRow["rests"][number] }[] = [];
  private readonly forks: KitRow["forks"][number][] = [];
  private readonly gifts: Gift[] = [];
  /** The last turns of the fight under way, each as its player ended it. */
  private ends: { readonly state: GameState; readonly action: Action }[] = [];

  constructor(game: Game, start: GameState) {
    this.game = game;
    // A run that opens on a fight is in it before its first step.
    if (start.screen.screen === "encounter") this.open(start.screen.enc.caseId, start.run.hp, start);
  }

  /** One step: the screen it was taken on, the action, the state after, and the events `step` returned. */
  step(before: GameState, obs: Observation, action: Action, after: GameState, events: readonly EventBlock[]): void {
    if (obs.screen.view !== "encounter") this.between(before, obs, action);
    this.ends = obs.screen.view !== "encounter" ? [] : action.t === "endTurn" ? [...this.ends, { state: before, action }].slice(-LAST) : this.ends;
    this.ended(before, action, after);
    let hp = before.run.hp;
    for (const e of flatten(events)) {
      if (e.e === "hp" && e.unit.unit === "player") {
        hp = e.after;
        const f = this.fighting ? this.fights.at(-1)! : null;
        if (f !== null) f.health[e.delta > 0 ? "healed" : e.cause === "damage" ? "hits" : "pastBlock"] += Math.abs(e.delta);
        if (f !== null && e.delta < 0) f.lastHurt = f.turns;
      }
      // One step can end a fight and begin the next, so fights are read off the events and never off the screen.
      else if (e.e === "encounterStarted") this.open(e.case, hp, after.screen.screen === "encounter" && after.screen.enc.caseId === e.case ? after : before);
      else if (e.e === "turnStarted" && this.fighting) this.fights.at(-1)!.turns = e.turn;
      else if (e.e === "encounterEnded") this.close(e.result === "victory", hp);
    }
  }

  /** The run as it stands in `state`: over, or cut off there. */
  finish(state: GameState): RunPart {
    const { run, screen } = state;
    const last = this.fights.at(-1);
    if (this.fighting && last !== undefined) last.hpOut = run.hp;
    const result = screen.screen === "over" ? screen.result : "capped";
    const died = result === "lost" && last !== undefined && !last.won && last.hpOut === 0 ? last : null;
    const named = (c: Owned): string => cardName(this.game, c);
    // Cards a module keeps out of every fight are owned and not played: a build from before has no such thing.
    const out = (core as { readonly mechSitsOut?: typeof core.mechSitsOut }).mechSitsOut?.(this.game, run) ?? new Set();
    const owned = ownedOf(run);
    const home = owned.filter((c) => out.has(c.uid));
    return {
      result,
      ...(result === "capped" && this.fighting ? { idle: this.ends.some((e) => couldDoMore(this.game, e.state, e.action)) } : {}),
      act: run.act,
      day: run.day,
      end: died === null ? null : { case: died.case, name: died.name, tier: died.tier, hpIn: died.hpIn, maxHp: died.maxHp },
      fights: this.fights,
      cards: this.shop === null ? this.cards : [...this.cards, { act: run.act, from: "shop", offered: this.shop, took: null }],
      rests: this.rests.map((r) => r.rest),
      forks: this.forks,
      gifts: this.gifts.map(({ act, offered, took, names }) => ({ act, offered, took, names })),
      ...(this.shelf.length === 0 ? {} : { shelf: this.shelf }),
      deck: owned.filter((c) => !out.has(c.uid)).map(named),
      ...(home.length === 0 ? {} : { home: home.map(named) }),
      relics: [...run.relics],
    };
  }

  /** An end of the turn that is not the plain one, where the game gives several. */
  private ended(before: GameState, action: Action, after: GameState): void {
    const how = action.t === "endTurn" ? /:([a-z]+)$/i.exec(action.payload)?.[1] : undefined;
    const f = this.fights.at(-1);
    if (how === undefined || f === undefined || !this.fighting || before.screen.screen !== "encounter") return;
    const { enemies } = before.screen.enc;
    const now = after.screen.screen === "encounter" && after.screen.enc.caseId === before.screen.enc.caseId ? after.screen.enc.enemies : [];
    (f.ends ??= []).push({ turn: f.turns, how, foes: sum(enemies, (e) => e.hp), left: sum(now, (e) => e.hp), of: sum(enemies, (e) => e.maxHp) });
  }

  private open(id: string, hp: number, at: GameState): void {
    const def = this.game.content.cases[id as keyof Game["content"]["cases"]];
    this.fighting = true;
    const held = { gold: at.run.gold, relics: [...at.run.relics], deck: ownedOf(at.run).map((c) => cardName(this.game, c)) };
    const health = { hits: 0, pastBlock: 0, healed: 0 };
    this.fights.push({ act: at.run.act, day: at.run.day, case: id, name: def?.name ?? id, tier: def?.tier ?? "normal", hpIn: hp, hpOut: hp, maxHp: at.run.maxHp, turns: 1, lastHurt: 0, won: false, held, health });
  }

  private close(won: boolean, hp: number): void {
    const f = this.fights.at(-1);
    if (f === undefined || !this.fighting) return;
    f.won = won;
    f.hpOut = won ? hp : 0;
    this.fighting = false;
    this.paid = true;
  }

  private between(before: GameState, obs: Observation, action: Action): void {
    const { run, screen } = obs;
    const { act, hp, maxHp } = run;
    const place = `${act}/${run.day}/${run.map?.at ?? ""}`;
    this.gift(before, obs, action, place);

    if (screen.view === "reward" && screen.choice.choice === "card" && (action.t === "takeCard" || action.t === "skipCard")) {
      const from = this.paid && screen.opening !== true ? "reward" : "other";
      this.cards.push({ act, from, offered: screen.choice.options.map((o) => o.card), took: action.t === "takeCard" ? action.card : null });
    }
    if (screen.view === "board") this.paid = false;

    if (screen.view === "fence") {
      const relics = screen.relics.filter((r) => !r.sold).map((r) => r.relic as string);
      if (this.visit === null && relics.length > 0) this.shelf.push((this.visit = { act, offered: relics, could: [], took: [] }));
      for (const { action: a } of obs.legal) if (a.t === "buyRelic" && this.visit?.could.includes(a.relic) === false) this.visit.could.push(a.relic);
      if (action.t === "buyRelic") this.visit?.took.push(action.relic);
      const onSale = [...screen.cards, ...(screen.secondShelf ?? [])].filter((c) => !c.sold).map((c) => c.card.card as string);
      if (action.t === "buyCard" || action.t === "tradeCard") {
        this.cards.push({ act, from: "shop", offered: onSale, took: action.card });
        this.shop = null;
      } else if (action.t === "leaveFence") {
        // `shop` is null too after a buy, so a visit that bought is not also said to have passed.
        if (this.shop !== null) this.cards.push({ act, from: "shop", offered: this.shop, took: null });
        this.shop = null;
      }
    } else this.shop = this.visit = null;

    const kindOf = (l: LegalAction): string => wayKind(this.game, obs, l);
    if (action.t === "offDuty") this.rest(place, { act, hp, maxHp, open: unique(obs.legal.flatMap((l) => (l.action.t === "offDuty" ? [l.action.what] : []))), chose: action.what });
    if (action.t === "travel") {
      const does = this.game.content.map?.kinds[kindOf({ key: "" as LegalAction["key"], action })]?.does.does;
      if (does === "rest" || does === "study" || does === "fence") this.rest(`${act}/${action.stop}`, { act, hp, maxHp, open: [does], chose: does });
    }

    const ways = obs.legal.filter((l) => WAYS.has(l.action.t));
    if (WAYS.has(action.t)) {
      const hard = ways.filter((l) => isHard(this.game, obs, l));
      const took = ways.find((l) => l.key === core.actionKey(action));
      if (took !== undefined && hard.length > 0 && hard.length < ways.length) this.forks.push({ act, hp, maxHp, open: unique(ways.map(kindOf)), took: kindOf(took), hard: hard.includes(took) });
    }
  }

  /** A stop's rest is what was done there last: a list of cards opened and shut again is no study. */
  private rest(place: string, rest: KitRow["rests"][number]): void {
    if (this.rests.at(-1)?.place === place) this.rests.pop();
    this.rests.push({ place, rest });
  }

  private gift(before: GameState, obs: Observation, action: Action, place: string): void {
    const { game } = this;
    const listed: { id: string; name: string }[] = [];
    if (obs.screen.view === "reward" && obs.screen.choice.choice === "bossRelic" && obs.legal.some((l) => l.action.t === "leaveRelic"))
      listed.push(...obs.screen.choice.options.map((r) => ({ id: `relic:${r.relic}`, name: r.name })));
    const acts = obs.legal.filter((l): l is LegalAction & { action: { t: "mech"; id: string; payload: string } } => l.action.t === "mech");
    if (acts.length > 0) {
      const hub = "hub" in obs.screen ? (obs.screen.hub ?? []) : [];
      const shown = new Map(hub.map((h) => [h.key as string, h]));
      // The way out of an offer ("Walk on") is no part of it. No module names its own, but the screen shows it: of the
      // module's acts there, the one that does not say what it gives, beside others that do.
      const wayOut = (key: string): boolean => {
        const beside = hub.filter((h) => h.by === shown.get(key)?.by && h.instead !== true);
        const silent = beside.filter((h) => h.gives === undefined);
        return silent.length === 1 && silent[0]!.key === key && beside.length > 1;
      };
      const mechanics = [game.rules.mechanics.defining, game.rules.mechanics.risk];
      const hubOf = (id: string) => mechanics.find((m) => m?.id === id)?.hub;
      const open = ({ action: a }: (typeof acts)[number]): boolean => hubOf(a.id)?.leave !== undefined || hubOf(a.id)?.trap?.(game, a.payload) === true;
      // A choice the game waits on: nothing but the module's acts can be done, and there is more than one.
      const waits = acts.length > 1 && acts.length === obs.legal.length;
      // An act that alone may be left (`HubOffer.leave`) is listed without its module's others, which are only to be taken.
      const alone = (l: (typeof acts)[number]): boolean => shown.get(l.key)?.leave !== undefined;
      const all = waits || acts.some((l) => open(l) && !alone(l));
      listed.push(...acts.filter((l) => (all ? !wayOut(l.key) : alone(l))).map((l) => ({ id: `${l.action.id}:${l.action.payload}`, name: shown.get(l.key)?.name ?? l.action.payload })));
    }
    if (listed.length === 0) return;
    let g = this.gifts.at(-1);
    // An offer can stand on two screens running, the last fight's cards and the board after them: with nothing new in it
    // and no fight between, it is the same one.
    const same = g !== undefined && g.fights === this.fights.length && (g.place === place || listed.every((x) => g!.offered.includes(x.id)));
    if (g === undefined || !same) this.gifts.push((g = { place, fights: this.fights.length, act: before.run.act, offered: [], names: [], took: [] }));
    for (const { id, name } of listed)
      if (!g.offered.includes(id)) {
        g.offered.push(id);
        g.names.push(name);
      }
    const took = action.t === "mech" ? `${action.id}:${action.payload}` : action.t === "takeRelic" ? `relic:${action.relic}` : null;
    if (took !== null && listed.some((x) => x.id === took)) g.took.push(took);
  }
}

const sum = <T>(xs: readonly T[], f: (x: T) => number): number => xs.reduce((n, x) => n + f(x), 0);
const unique = (xs: readonly string[]): string[] => [...new Set(xs)];

/** The actions that go on with the day: along a map's paths, or after a lead, off duty or round the beat on a board of them. */
const WAYS: ReadonlySet<Action["t"]> = new Set<Action["t"]>(["travel", "follow", "offDuty", "walkBeat"]);

/** Whether a way on leads to a hard fight, as the player sees it: a stop hidden on purpose does not say so. */
function isHard(game: Game, obs: Observation, l: LegalAction): boolean {
  if (l.action.t === "travel") {
    const does = game.content.map?.kinds[wayKind(game, obs, l)]?.does;
    return does?.does === "fight" && does.tier === "elite";
  }
  return l.action.t === "follow" && wayKind(game, obs, l) === "elite";
}

/** The leads of a board that go to a hard fight. A lead says so itself (`harder`) since 2026-12-11; a build from before has the act's list of them. */
export function hardLeads(game: Game, obs: Observation): ReadonlySet<string> {
  const listed: readonly string[] = game.content.acts.find((a) => a.act === obs.run.act)?.elites ?? [];
  return new Set(obs.screen.view === "board" ? obs.screen.leads.filter((l) => l.harder === true || listed.includes(l.lead)).map((l) => l.lead) : []);
}

/** What a way on is, by its kind on the map; on a board of leads "elite", "lead", or what a day off does. */
function wayKind(game: Game, obs: Observation, { action }: LegalAction): string {
  switch (action.t) {
    case "travel":
      return obs.run.map?.stops.find((s) => s.id === action.stop)?.kind ?? "unknown";
    case "follow": {
      return hardLeads(game, obs).has(action.lead) ? "elite" : "lead";
    }
    case "offDuty":
      return action.what;
    default:
      return action.t;
  }
}

/** A card's tier; a build from before cards had tiers says only whether it is upgraded. */
/** A card as a row names it: its id, and a "+" after it for each tier it was raised above the one a run starts its cards at. */
export const cardName = (game: Game, c: { readonly card: string; readonly tier?: number; readonly upgraded?: boolean }): string => `${c.card}${"+".repeat(Math.max(0, tierOf(c) - (game.content.tuning.starterTier ?? 0)))}`;

const tierOf = (c: { readonly tier?: number; readonly upgraded?: boolean }): number => c.tier ?? (c.upgraded === true ? 1 : 0);

/**
 * A card by the name a row gives it (`cardName`), as a deck set up by hand takes it. Regression (2026-12-24): "+", "++" and
 * "+++" were all laid one tier up from none, which in the game whose starter stands at tier 1 is no better than plain.
 */
export function cardNamed(game: Game, name: string): { readonly card: CardId; readonly upgraded: boolean; readonly tier?: number } {
  const card = name.replace(/\++$/, "") as CardId, up = name.length - card.length;
  return up === 0 ? { card, upgraded: false } : { card, upgraded: true, tier: (game.content.tuning.starterTier ?? 0) + up };
}
