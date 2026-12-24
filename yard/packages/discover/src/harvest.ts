// Whole runs by a reference player, recorded: where it fights, with what, at what HP, how it uses each card, and what
// it chooses between fights. The lab's gauntlet, the bounds of a build a run can reach and the gap report are read
// from these records. A run can also be steered: a kind of action always or never taken (audit-players way B),
// or a guide of values the tool found, which replaces the reference's own draft.

import type { Action, CardOffer, Difficulty, Game, GameState, Observation } from "@yard/core";
import { UNKNOWN_STOP, cardsTaken, legalAction, mapView, newRun, observe, seed as toSeed, step } from "@yard/core";
import type { Bot, BotSpec, GameRef } from "@yard/sim";
import { STALL_TURNS, botOptions, endAtCap, flat, hpAfterFight, makeBot, publicModel, runChoice } from "@yard/sim";
import { loadGame } from "./game.ts";
import { shaped } from "./shape.ts";
import type { Build, Mask, Shape, Uses } from "./types.ts";

/**
 * A kind of run action forced: `always` taken when it is legal; `never` taken when anything else is; or taken
 * `instead`, whenever the reference's own choice is another kind of the same type of action and this one is legal
 * (the day's choice among its kinds, without changing how often a day is spent that way).
 */
export type Force = { readonly kind: string; readonly mode: "always" | "never" | "instead" };

/**
 * Values the tool found, used in place of the reference's own scores: a card reward takes the offered card with the
 * highest value above `skipBelow` (else skips), a relic choice the highest-valued relic, an upgrade the highest-valued
 * card. A card or relic the guide does not hold is left to the reference.
 */
export type Guide = {
  readonly cards: Readonly<Record<string, number>>;
  readonly relics: Readonly<Record<string, number>>;
  readonly upgrades: Readonly<Record<string, number>>;
  readonly skipBelow: number;
  /** Copies of one card beyond which its value no longer counts. */
  readonly maxCopies: number;
};

export type HarvestJob = {
  readonly game: GameRef;
  readonly shape: Shape;
  readonly bot: BotSpec;
  readonly rules: readonly Mask[];
  readonly seeds: readonly number[];
  readonly difficulty: Difficulty;
  /** Stop when the run leaves this act (or ends). */
  readonly act: number;
  readonly force: readonly Force[];
  readonly guide: Guide | null;
  /** Record card uses in fights. */
  readonly uses: boolean;
};

export type FightRecord = {
  readonly case: string;
  readonly tier: string;
  readonly act: number;
  readonly day: number;
  readonly hpStart: number;
  readonly hpEnd: number;
  readonly won: boolean;
  readonly turns: number;
  readonly build: Build;
  readonly uses: Readonly<Record<string, Uses>>;
};

/** One choice between fights: the kinds on offer, the kind taken, and the content ids offered and taken where the choice is among cards or relics. */
export type DecisionRecord = {
  readonly view: string;
  readonly kinds: readonly string[];
  readonly chosen: string;
  readonly offered: readonly string[];
  readonly took: readonly string[];
  readonly hp: number;
  readonly day: number;
};

export type RunRecord = {
  readonly seed: number;
  /** Alive when the act (or the run) ended; false for a run cut inside a fight (`cut`), which neither survived nor died. */
  readonly survived: boolean;
  /**
   * The fight a run was cut in, when one went past STALL_TURNS turns (or the action guard): "stalled" when the player lost
   * no health in its last ten turns, "capped" otherwise (sim harness.ts `endAtCap`). Counted apart from survived and lost
   * (HS not-built 4: such a run read as survived).
   */
  readonly cut?: { readonly case: string; readonly turns: number; readonly end: "stalled" | "capped" };
  readonly hpEnd: number;
  readonly build: Build;
  readonly fights: readonly FightRecord[];
  readonly decisions: readonly DecisionRecord[];
};

/** The build a run's state holds: every card that stays for the run, and its relics. */
export function buildOf(state: GameState): Build {
  return {
    deck: Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => [c.card, c.tier > 0] as const),
    relics: [...state.run.relics],
  };
}

/** The deck and HP a run starts with at a difficulty, read from the engine. */
export function startOf(game: Game, difficulty: Difficulty): { build: Build; hp: number } {
  const s = newRun(game, { seed: toSeed(1), difficulty });
  return { build: { deck: buildOf(s).deck, relics: [] }, hp: s.run.maxHp };
}

type Table = Readonly<Record<string, unknown>>;

/** The content's tables of definitions: every record whose entries carry their own key as `id`. */
function tablesOf(game: Game): Table[] {
  return (Object.values(game.content) as unknown[]).filter((t): t is Table => {
    if (typeof t !== "object" || t === null || Array.isArray(t)) return false;
    const first = Object.entries(t)[0];
    return first !== undefined && typeof first[1] === "object" && first[1] !== null && (first[1] as { id?: unknown }).id === first[0];
  });
}

/**
 * The kind of a run action, with no content id in it: its type, every literal it carries, and for a content entry it
 * names, that entry's own `kind` or `tier`. And the content id it is about (a card or relic), if any.
 */
export function kindOf(game: Game, state: GameState, action: Action): { kind: string; item: string | null } {
  // A way on a map is named by the kind of stop it leads to, as the player sees it: a stop's place is one map's alone.
  if (action.t === "travel") return { kind: `travel:${mapView(game, state.run)?.stops.find((s) => s.id === action.stop)?.kind ?? UNKNOWN_STOP}`, item: null };
  const tables = tablesOf(game);
  let kind: string = action.t;
  let item: string | null = null;
  for (const [field, v] of Object.entries(action)) {
    if (field === "t") continue;
    if (typeof v === "number") {
      // A number names a card held in the deck when the field is the action's card.
      const held = field === "card" ? (state.run.deck as Record<number, { card: string } | undefined>)[v] : undefined;
      if (held !== undefined) item = held.card;
      continue;
    }
    if (typeof v !== "string") continue;
    const entry = tables.map((t) => t[v]).find((e) => typeof e === "object" && e !== null) as Record<string, unknown> | undefined;
    if (entry === undefined) {
      kind += `:${v}`;
      continue;
    }
    const sort = typeof entry["kind"] === "string" ? entry["kind"] : typeof entry["tier"] === "string" ? entry["tier"] : null;
    if (sort !== null) kind += `:${sort}`;
    else item = v;
  }
  return { kind, item };
}

/** The content ids an action is about: `kindOf`'s own, and for a card offered with a partner (core `RewardOffer`), both cards. */
export function itemsOf(game: Game, state: GameState, action: Action): readonly string[] {
  const { item } = kindOf(game, state, action);
  if (item === null) return [];
  const choice = action.t === "takeCard" && state.screen.screen === "reward" ? state.screen.queue[0] : undefined;
  const offer = choice?.choice === "card" ? choice.options.find((o) => o.card === item) : undefined;
  return offer === undefined ? [item] : cardsTaken<CardOffer>(offer).map((c) => c.card);
}

function copiesOf(state: GameState, card: string): number {
  return Object.values(state.run.deck).filter((c) => c.card === card).length;
}

/** The guide's choice among the legal actions, or null to leave the choice to the reference. */
function guided(game: Game, state: GameState, obs: Observation, guide: Guide): string | null {
  const scored = obs.legal.map((l) => ({ l, ...kindOf(game, state, l.action), items: itemsOf(game, state, l.action) }));
  const kinds = new Set(scored.map((s) => s.kind));
  if (obs.screen.view === "reward") {
    const table = obs.screen.choice.choice === "card" ? guide.cards : guide.relics;
    const takes = scored.filter((s) => s.item !== null && s.items.every((i) => table[i] !== undefined));
    if (takes.length === 0 || takes.length < scored.filter((s) => s.item !== null).length) return null;
    const best = takes
      .map((s) => ({ s, v: obs.screen.view === "reward" && obs.screen.choice.choice === "card" && s.items.some((i) => copiesOf(state, i) >= guide.maxCopies) ? -Infinity : s.items.reduce((n, i) => n + table[i]!, 0) }))
      .sort((a, b) => b.v - a.v)[0]!;
    const skip = scored.find((s) => s.item === null);
    if (skip !== undefined && best.v < guide.skipBelow) return skip.l.key;
    return best.s.l.key;
  }
  if (obs.screen.view === "study" && kinds.size > 0) {
    const ups = scored.filter((s) => s.item !== null && guide.upgrades[s.item] !== undefined);
    if (ups.length === 0) return null;
    return ups.sort((a, b) => guide.upgrades[b.item!]! - guide.upgrades[a.item!]!)[0]!.l.key;
  }
  return null;
}

/** The forced choice among the legal actions, or null when no force applies. `ranked` is the reference's own order, best first; `own` its choice. */
function forced(game: Game, state: GameState, ranked: readonly { readonly key: string; readonly action: Action }[], own: string, force: readonly Force[]): string | null {
  if (force.length === 0) return null;
  const kinds = ranked.map((r) => kindOf(game, state, r.action).kind);
  for (const f of force) {
    if (f.mode !== "always") continue;
    const i = kinds.findIndex((k) => k === f.kind);
    if (i >= 0) return ranked[i]!.key;
  }
  const ownAt = ranked.findIndex((r) => r.key === own);
  const ownKind = ownAt < 0 ? null : kinds[ownAt]!;
  for (const f of force) {
    if (f.mode !== "instead" || ownKind === null || ownKind === f.kind) continue;
    if (ownKind.split(":")[0] !== f.kind.split(":")[0]) continue;
    const i = kinds.findIndex((k) => k === f.kind);
    if (i >= 0) return ranked[i]!.key;
  }
  const never = new Set(force.filter((f) => f.mode === "never").map((f) => f.kind));
  if (never.size === 0 || ownKind === null || !never.has(ownKind)) return null;
  const i = kinds.findIndex((k) => !never.has(k));
  return i < 0 ? null : ranked[i]!.key;
}

/** Plays one run to the end of `act` and records it. */
export function recordRun(game: Game, bot: Bot, spec: BotSpec, job: Pick<HarvestJob, "difficulty" | "act" | "force" | "guide" | "uses">, s: number): RunRecord {
  let state = newRun(game, { seed: toSeed(s), difficulty: job.difficulty });
  bot.reset();
  const o = botOptions(spec, game);
  const fights: FightRecord[] = [];
  const decisions: DecisionRecord[] = [];
  type Open = { case: string; tier: string; act: number; day: number; hpStart: number; build: Build; uses: Record<string, Uses>; cardOf: Map<number, string> };
  let open: Open | null = null;
  const enter = (st: GameState): void => {
    if (st.screen.screen !== "encounter" || open !== null) return;
    const cardOf = new Map<number, string>();
    for (const c of Object.values(st.run.deck)) cardOf.set(c.uid as number, c.card);
    const uses: Record<string, Uses> = {};
    for (const h of st.screen.enc.piles.hand) {
      const card = cardOf.get(h.uid as number);
      if (card !== undefined) (uses[card] ??= { drawn: 0, played: 0, spent: 0 }).drawn++;
    }
    open = { case: st.screen.enc.caseId, tier: st.screen.enc.tier, act: st.run.act, day: st.run.day, hpStart: st.run.hp, build: buildOf(st), uses, cardOf };
  };
  enter(state);
  // The player's health at each turn start of the open fight, for a run cut inside it (endAtCap).
  let hpByTurn: number[] = [state.run.hp];
  let lastTurn = state.screen.screen === "encounter" ? state.screen.enc.turn : 0;
  let cut: RunRecord["cut"];
  for (let i = 0; ; i++) {
    if (state.screen.screen === "over" || state.run.act > job.act) break;
    if (i >= 40_000 || (state.screen.screen === "encounter" && state.screen.enc.turn > STALL_TURNS)) {
      if (state.screen.screen === "encounter") cut = { case: state.screen.enc.caseId, turns: Math.min(state.screen.enc.turn, STALL_TURNS), end: endAtCap(hpByTurn.slice(0, -1), state.run.hp) };
      break;
    }
    const obs = observe(game, state);
    let key: string = bot.decide(obs, publicModel(game, state)).key;
    if (obs.screen.view !== "encounter") {
      const ranked = runChoice(game, obs, o.run, o.variant).map((r) => r.legal);
      const g = job.guide === null ? null : guided(game, state, obs, job.guide);
      const f = forced(game, state, ranked, g ?? key, job.force);
      key = f ?? g ?? key;
      const all = obs.legal.map((l) => kindOf(game, state, l.action));
      const took = legalAction(game, state, key)!.action;
      decisions.push({ view: obs.screen.view, kinds: [...new Set(all.map((a) => a.kind))], chosen: kindOf(game, state, took).kind, offered: obs.legal.flatMap((l) => itemsOf(game, state, l.action)), took: itemsOf(game, state, took), hp: state.run.hp, day: state.run.day });
    }
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`harvest: chose ${key}, which is not legal`);
    const inFight = state.screen.screen === "encounter";
    let r = step(game, state, legal.action, { events: inFight && job.uses });
    if (!r.ok) throw new Error("harvest: a legal action was rejected");
    if (inFight && open !== null) {
      const now: Open = open;
      const ended = r.state.screen.screen !== "encounter";
      if (ended && !job.uses) {
        const again = step(game, state, legal.action, { events: true });
        if (again.ok) r = again;
      }
      const events = flat(r.events);
      if (job.uses) {
        for (const ev of events) {
          if (ev.e === "cardGained") now.cardOf.set(ev.card as number, ev.def);
          else if (ev.e === "cardMoved") {
            const card = now.cardOf.get(ev.card as number);
            if (card === undefined) continue;
            const u = (now.uses[card] ??= { drawn: 0, played: 0, spent: 0 });
            if (ev.to === "hand" && ev.from !== "resolving") u.drawn++;
            else if (ev.from === "hand" && ev.to === "resolving") u.played++;
          } else if (ev.e === "spent") {
            for (const uid of ev.cards) {
              const card = now.cardOf.get(uid as number);
              if (card !== undefined) (now.uses[card] ??= { drawn: 0, played: 0, spent: 0 }).spent++;
            }
          }
        }
      }
      if (ended) {
        const won = r.state.run.lastEncounter?.result === "victory";
        fights.push({ case: now.case, tier: now.tier, act: now.act, day: now.day, hpStart: now.hpStart, hpEnd: won ? hpAfterFight(events, state.run.hp) : 0, won, turns: r.state.run.lastEncounter?.turns ?? 0, build: now.build, uses: now.uses });
        open = null;
      }
    }
    state = r.state;
    const wasOpen = open !== null;
    enter(state);
    if (state.screen.screen === "encounter") {
      const t = state.screen.enc.turn;
      if (!wasOpen || t < lastTurn) hpByTurn = [state.run.hp];
      else if (t > lastTurn) hpByTurn.push(state.run.hp);
      lastTurn = t;
    }
  }
  const lost = state.screen.screen === "over" && state.screen.result === "lost";
  return { seed: s, survived: !lost && cut === undefined, hpEnd: lost ? 0 : state.run.hp, build: buildOf(state), fights, decisions, ...(cut === undefined ? {} : { cut }) };
}

export async function harvestRuns(job: HarvestJob): Promise<RunRecord[]> {
  const game = shaped(await loadGame(job.game), { ...job.shape, masks: [...job.shape.masks, ...job.rules] });
  const bot = makeBot(game, job.bot);
  return job.seeds.map((s) => recordRun(game, bot, job.bot, job, s));
}
