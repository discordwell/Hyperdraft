// Simulated fights for the behaviour check: every case in the content, 400
// seeds each, played by the random bot through the real `step`. After every
// step it reads each actor's pattern cursor and shown intent, and as a turn
// ends it reads each intent again right before it runs, so it records what
// each enemy and Scene showed and did at each point of its pattern, with the
// steps filled at the time. The claims the enemy and case pages print are
// then checked against what happened.
//
// The player's HP is raised so fights run long enough to show patterns; no
// pattern reads HP. An enemy that no case brings gets a plain arena of its
// own, so every enemy on the wiki is simulated.

import type { Action, ActionId, CaseDef, CaseId, Content, EncounterState, EnemyId, EnemyUid, FlagId, Game, GameState, IntentActor, PatternCursor, PatternDef, PatternSwap } from "@yard/core";
import { caseId, cloneState, createLog, encSim, endTurnThroughEnemyTurn, enemiesOfCase, legalActions, progressSteps, step, stepKey } from "@yard/core";
import { encounterState, rand, randomPolicy } from "@yard/sim";
import type { Claim } from "./behaviour.ts";

export const SEEDS = 400;
export const TOLERANCE_POINTS = 5;
const TURN_CAP = 12;
const ACTION_CAP = 600;
const SIM_HP = 999;

/**
 * One look at a pattern position: the action it showed, the action the
 * pattern itself gives there before rule 139's swaps (the opener, the cycle,
 * or the engine's pick), and the steps filled at that moment.
 */
export type Sighting = { readonly at: number; readonly action: ActionId; readonly base: ActionId | null; readonly filled: ReadonlySet<string> };

/** One enemy's or one Scene's pattern as one fight showed it. */
export type Track = {
  /** The action first shown at each pattern position. */
  readonly actions: Map<number, ActionId>;
  /** Each change in what a position shows, in order: a swap changes a shown intent at once (rule 139). */
  readonly shown: Sighting[];
  /** The flags set as the fight started, which decide its flag swaps for the whole fight. */
  readonly flags: ReadonlySet<FlagId>;
};

/** Every enemy's tracks, and every case's Scene tracks. */
export type Tracks = { readonly enemies: Map<EnemyId, Track[]>; readonly scenes: Map<CaseId, Track[]> };

function arenaCase(enemy: EnemyId, act: 1 | 2 | 3): CaseDef {
  return {
    id: caseId(`wiki_arena_${enemy}`),
    name: "Arena",
    act,
    tier: "normal",
    street: false,
    place: { plate: `bg/case/wiki_arena_${enemy}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [{ enemy, cast: null, ownStep: null }],
    // No later wave: an arena watches one enemy's pattern, and a fight that kills it is passed (rule 181).
    waves: [],
    scene: { name: "Arena", pattern: null },
    // More symbols than TURN_CAP turns can place, so the fight runs to the cap.
    beats: [{ steps: [{ key: stepKey("wiki_arena_hold"), name: "Hold on", goals: [{ goal: "symbols", accepts: ["boot"], count: 999 }], onFill: [], startProgress: [], at: 0.17, pose: "boot" }] }],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
  };
}

/** The game the simulator plays: the content plus arenas, with room for long fights. */
function simGame(game: Game): { game: Game; cases: CaseId[] } {
  const content = game.content;
  const reached = new Set<EnemyId>();
  for (const def of Object.values(content.cases)) for (const e of enemiesOfCase(content, def)) reached.add(e);
  const arenas = Object.values(content.enemies)
    .filter((e) => !reached.has(e.id))
    .map((e) => arenaCase(e.id, e.acts[0] ?? 1));
  const cases = { ...content.cases };
  for (const a of arenas) cases[a.id] = a;
  const simContent: Content = { ...content, cases, economy: { ...content.economy, maxHp: SIM_HP } };
  return { game: { content: simContent, rules: game.rules }, cases: Object.keys(cases) as CaseId[] };
}

/** One fight's tracks as they are recorded: each enemy's by uid, and the Scene's. */
type Fight = { readonly content: Content; readonly enemies: Map<EnemyUid, { readonly enemy: EnemyId; readonly track: Track }>; readonly scene: Track; readonly flags: ReadonlySet<FlagId> };

/** The action the pattern gives the position just shown, before any swap: its opener, its cycle, or the engine's last pick (intents.ts nextAction). */
function baseAction(pattern: PatternDef, cursor: PatternCursor): ActionId | null {
  const at = cursor.taken - 1;
  const opened = pattern.opener[at];
  if (opened !== undefined) return opened;
  const then = pattern.then;
  return then.kind === "cycle" ? then.order[(at - pattern.opener.length) % then.order.length]! : cursor.lastPick;
}

function filledSteps(enc: EncounterState): ReadonlySet<string> {
  const filled = new Set<string>(progressSteps(enc.progress).filter((s) => s.filled).map((s) => s.key));
  if (enc.progress.optional?.filled === true) filled.add(enc.progress.optional.def.key);
  return filled;
}

/** Records one actor's look: checkClaim matches a swapped action (rule 139) to the claims of the action it replaced. */
function see(fight: Fight, enc: EncounterState, actor: IntentActor, filled: ReadonlySet<string>): void {
  const e = actor.actor === "enemy" ? enc.enemies.find((x) => x.uid === actor.uid) : undefined;
  if (actor.actor === "enemy" && e === undefined) return;
  const { cursor, intent } = e ?? enc.scene;
  const pattern = e === undefined ? (fight.content.cases[enc.caseId]?.scene.pattern ?? null) : fight.content.enemies[e.enemy]!.pattern;
  if (intent === null || pattern === null || cursor.taken === 0) return;
  let track = fight.scene;
  if (e !== undefined) {
    const live = fight.enemies.get(e.uid) ?? { enemy: e.enemy, track: { actions: new Map(), shown: [], flags: fight.flags } };
    fight.enemies.set(e.uid, live);
    track = live.track;
  }
  const at = cursor.taken - 1;
  if (!track.actions.has(at)) track.actions.set(at, intent.action);
  // Steps only ever fill, so a look that changes nothing about the position adds nothing.
  const last = track.shown[track.shown.length - 1];
  if (last === undefined || last.at !== at || last.action !== intent.action || last.filled.size !== filled.size) track.shown.push({ at, action: intent.action, base: baseAction(pattern, cursor), filled });
}

/** Records what every actor shows after a step. */
function record(fight: Fight, state: GameState): void {
  if (state.screen.screen !== "encounter") return;
  const enc = state.screen.enc;
  const filled = filledSteps(enc);
  for (const e of enc.enemies) see(fight, enc, { actor: "enemy", uid: e.uid }, filled);
  see(fight, enc, { actor: "scene" }, filled);
}

/**
 * Records what each actor does as it acts: on a copy, ends the turn as
 * `action` will, and looks at each intent right before it runs. A step that
 * fills as the turn ends swaps an intent that no look after the step can see,
 * such as the Jungle's opening arrival (rule 139).
 */
function recordActing(fight: Fight, game: Game, state: GameState, action: Extract<Action, { readonly t: "endTurn" }>): void {
  const es = encSim({ game, state: cloneState(state), log: createLog(false) });
  endTurnThroughEnemyTurn(es, action.spend, action.optionalFirst, (at, actor, moment) => {
    if (moment === "runs") see(fight, at.enc, actor, filledSteps(at.enc));
  });
}

/** Plays every case (or the ones named) `seeds` times and returns every enemy's and every Scene's tracks. */
export function simulateFights(game: Game, seeds = SEEDS, only?: readonly CaseId[]): Tracks {
  const sim = simGame(game);
  const flagIds = Object.keys(game.content.flags) as FlagId[];
  const shadowing = new Set<FlagId>();
  for (const e of Object.values(game.content.enemies)) {
    const flagSwaps = e.pattern.swaps.filter((w) => w.when.swap === "flag");
    flagSwaps.forEach((w, i) => {
      if (w.when.swap === "flag" && flagSwaps.slice(i + 1).some((x) => x.from === w.from)) shadowing.add(w.when.flag);
    });
  }
  const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  const out = new Map<EnemyId, Track[]>();
  const sceneOut = new Map<CaseId, Track[]>();
  for (const id of only ?? sim.cases) {
    for (let s = 1; s <= seeds; s++) {
      const r = rand(s * 2654435761 + id.length);
      // Half the fights run with every flag set, so flag swaps and flag-gated enemies show up; every other one of those
      // leaves out the flags whose swap an earlier flag swap of the same action shadows (Ashworth's letter_found and
      // letter_burned, which never both hold in a run: run-whole.md R4), so the later swap shows too.
      const flags = s % 2 !== 0 ? [] : s % 4 === 0 ? flagIds : flagIds.filter((f) => !shadowing.has(f));
      let state = encounterState(sim.game, { caseId: id, difficulty: "regular", soured: false, deck, relics: [], flags, hp: SIM_HP }, s);
      const started = new Set(flags);
      const fight: Fight = { content: sim.game.content, enemies: new Map(), scene: { actions: new Map(), shown: [], flags: started }, flags: started };
      record(fight, state);
      for (let i = 0; i < ACTION_CAP; i++) {
        if (state.screen.screen !== "encounter" || state.screen.enc.turn > TURN_CAP) break;
        const action = randomPolicy(r, legalActions(sim.game, state)).action;
        if (action.t === "endTurn") recordActing(fight, sim.game, state, action);
        const result = step(sim.game, state, action, { events: false });
        if (!result.ok) throw new Error(`the simulator's own legal action was rejected in ${id}`);
        state = result.state;
        record(fight, state);
      }
      for (const t of fight.enemies.values()) {
        const list = out.get(t.enemy) ?? [];
        list.push(t.track);
        out.set(t.enemy, list);
      }
      sceneOut.set(id, [...(sceneOut.get(id) ?? []), fight.scene]);
    }
  }
  return { enemies: out, scenes: sceneOut };
}

export type ClaimResult = {
  readonly claim: Claim;
  readonly ok: boolean;
  /** Actions checked. */
  readonly seen: number;
  /** For odds: the simulated share in percent. */
  readonly measured: number | null;
  readonly detail: string;
};

/**
 * Checks one claim over every track of its enemy or Scene. `swaps` maps an
 * action to the actions a pattern swap (rule 139) can show in its place, so a
 * swapped action counts as the one it replaced.
 */
export function checkClaim(claim: Claim, tracks: readonly Track[], swaps: ReadonlyMap<ActionId, readonly ActionId[]> = new Map(), caseSwaps: ReadonlyMap<ActionId, readonly ActionId[]> = new Map()): ClaimResult {
  const is = (got: ActionId, want: ActionId) => got === want || (swaps.get(want)?.includes(got) ?? false);
  switch (claim.kind) {
    case "opens": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        claim.actions.forEach((a, i) => {
          const got = t.actions.get(i);
          if (got === undefined) return;
          seen++;
          if (!is(got, a)) bad++;
        });
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} of ${seen} differ` };
    }
    case "cycle": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i < claim.after) continue;
          seen++;
          if (!is(got, claim.order[(i - claim.after) % claim.order.length]!)) bad++;
        }
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} of ${seen} out of order` };
    }
    case "odds": {
      let seen = 0;
      let hits = 0;
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i < claim.from || (claim.through !== null && i > claim.through)) continue;
          seen++;
          if (is(got, claim.action)) hits++;
        }
      const measured = seen === 0 ? 0 : (100 * hits) / seen;
      const ok = seen > 0 && Math.abs(measured - claim.percent) <= TOLERANCE_POINTS;
      const which = claim.through === claim.from ? ` on action ${claim.from + 1}` : "";
      return { claim, ok, seen, measured, detail: `stated about ${claim.percent}%${which}, simulated ${measured.toFixed(1)}% over ${seen}` };
    }
    case "swap": {
      // Every look at a position the pattern gives `from`: it shows `to` while the swap holds and `from` otherwise.
      // The swap must be seen both holding and not, or the sentence was never tested.
      // Rule 139's chain, as the engine applies it (intents.ts): the step swaps that hold, then the flag swaps, each taken
      // in turn from the action the last gave. Act 3's Hale chains them (Recite, struck by a flag, then smashed by a step),
      // and Ashworth's two flag swaps of one action never both hold in a run (run-whole.md R4), the first winning here.
      const { from, to } = claim.swap;
      let seen = 0;
      let held = 0;
      let bad = 0;
      for (const t of tracks)
        for (const s of t.shown) {
          if (s.base === null) continue;
          const live = (w: PatternSwap) => (w.when.swap === "flag" ? t.flags.has(w.when.flag) : s.filled.has(w.when.step));
          const all = claim.all ?? [claim.swap];
          const steps = all.filter((w) => w.when.swap === "stepFilled" && live(w));
          const flagged = all.filter((w) => w.when.swap === "flag" && live(w));
          // Two orders: the engine's as an intent is picked (step swaps, then flag swaps), and a step filling on a shown
          // intent, which swaps the flag's form at once (rule 139).
          // A case's own swap (a swapAction) may have replaced the pattern's action first, so a chain may start from its
          // form (Hale's lamp from Harrow Endures, Alone, which Talk Dot down makes of Harrow Endures).
          const starts = [s.base, ...(caseSwaps.get(s.base) ?? [])];
          const chains = starts.flatMap((start) => [[...steps, ...flagged], [...flagged, ...steps]].map((order) => ({ start, order }))).map(({ start, order }) => {
            let action = start;
            let passes = action === from;
            let holds = false;
            for (let pass = 0; pass <= order.length; pass++) {
              const next = order.find((w) => w.from === action);
              if (next === undefined) break;
              if (next === claim.swap) holds = true;
              action = next.to;
              if (action === from) passes = true;
            }
            return { action, passes, holds };
          });
          // The looks whose chain comes to `from`: the pattern's own, or one an earlier swap made it.
          if (!chains.some((c) => c.passes)) continue;
          seen++;
          if (chains.some((c) => c.passes && c.holds)) held++;
          // A case's own swap (swaps: a swapAction on a step's fill) may change what shows on top of the pattern's.
          const fits = (a: ActionId) => s.action === a || (caseSwaps.get(a)?.includes(s.action as ActionId) ?? false);
          if (!chains.some((c) => fits(c.action))) bad++;
        }
      const ok = bad === 0 && held > 0 && held < seen;
      return { claim, ok, seen, measured: null, detail: `${bad} of ${seen} looks wrong; it held in ${held} of them` };
    }
    case "neverTwice": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i <= claim.after) continue;
          const prev = t.actions.get(i - 1);
          if (prev === undefined) continue;
          seen++;
          if (is(got, claim.action) && is(prev, claim.action)) bad++;
        }
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} repeats in ${seen} pairs` };
    }
  }
}
