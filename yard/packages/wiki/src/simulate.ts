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

import type { Action, ActionId, ActNo, CardId, CaseDef, CaseId, Content, EncounterState, EnemyId, EnemyUid, FlagId, Game, GameState, IntentActor, PatternCursor, PatternDef, PatternSwap, PieceKind } from "@yard/core";
import { KIT_KINDS, bossesOf, caseId, cloneState, compareRiskWrites, createLog, encSim, endTurnThroughEnemyTurn, enemiesOfCase, legalActions, mechFoeMove, mechFoePuts, progressSteps, step, stepKey } from "@yard/core";
import { encounterState, rand, randomPolicy } from "@yard/sim";
import type { Claim } from "./behaviour.ts";
import type { Readings } from "./own.ts";

export const SEEDS = 400;
export const TOLERANCE_POINTS = 5;
/** The last turn a fight here is played to. */
export const TURN_CAP = 12;
const ACTION_CAP = 600;
const SIM_HP = 999;

/**
 * One look at a pattern position: the action it showed, the action the
 * pattern itself gives there before rule 139's swaps (the opener, the cycle,
 * or the engine's pick), and the steps filled at that moment. `ruled`: the game's own rule chose it over the pattern's.
 */
export type Sighting = { readonly at: number; readonly action: ActionId; readonly base: ActionId | null; readonly filled: ReadonlySet<string>; readonly ruled?: true };

/** One enemy's or one Scene's pattern as one fight showed it. */
export type Track = {
  /** The action first shown at each pattern position. */
  readonly actions: Map<number, ActionId>;
  /** The moves its slot had it make before its order (core `EnemySlot.opensWith`), in order, by how many were still to come: no place of the order is theirs. */
  readonly opened?: Map<number, ActionId>;
  /** A slot of the fight brought it, as it began or with a wave: one that was called in begins where who called it has it. */
  readonly slot?: boolean;
  /**
   * The positions where a move the game's own rule chose stood in the pattern's place (core `FoeRules.move`): the order
   * runs on under it, and the foe's page says the rule beside its order (2026-12-22, Delve!'s Hall Miner with full arms).
   */
  readonly ruled?: Set<number>;
  /**
   * Each move as it came to be made, for a foe whose own rule puts one in: what the order gave, whether it was made then or
   * something stood in its place, and whether the foe's sentence held as it came (own.ts `Readings`, "made" for one it had
   * made in the player's own turn; null: nobody has read that sentence).
   */
  readonly acted?: { readonly action: ActionId; readonly base: ActionId | null; readonly made: boolean; readonly holds: ReturnType<Readings[string]> | null }[];
  /** Each change in what a position shows, in order: a swap changes a shown intent at once (rule 139). */
  readonly shown: Sighting[];
  /** The flags set as the fight started, which decide its flag swaps for the whole fight. */
  readonly flags: ReadonlySet<FlagId>;
  /** The kinds the kit held as the fight started, which decide its piece swaps for the whole fight (rules 139, 193). */
  readonly pieces: ReadonlySet<PieceKind>;
};

/** Every enemy's tracks, and every case's Scene tracks. */
export type Tracks = { readonly enemies: Map<EnemyId, Track[]>; readonly scenes: Map<CaseId, Track[]> };

function arenaCase(enemy: EnemyId, act: ActNo): CaseDef {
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

/**
 * The game the simulator plays: the content plus arenas, with room for long fights, under the game's own statuses and
 * words (a game whose statuses are not the classic four, the second game's Rise, played a status the sim's game did not
 * state when only its content and rules were kept).
 */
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
  return { game: { ...game, content: simContent }, cases: Object.keys(cases) as CaseId[] };
}

/** One fight's tracks as they are recorded: each enemy's by uid, and the Scene's. */
type Fight = {
  readonly game: Game;
  readonly content: Content;
  readonly enemies: Map<EnemyUid, { readonly enemy: EnemyId; readonly track: Track }>;
  readonly scene: Track;
  readonly flags: ReadonlySet<FlagId>;
  readonly pieces: ReadonlySet<PieceKind>;
  readonly readings: Readings;
};

/** The action the pattern gives the position just shown, before any swap: its opener, its cycle, or the engine's last pick (intents.ts nextAction). */
function baseAction(pattern: PatternDef, cursor: PatternCursor): ActionId | null {
  const at = cursor.taken - 1;
  const opened = pattern.opener[at];
  if (opened !== undefined) return opened;
  const then = pattern.then;
  return then.kind === "cycle" ? then.order[(at - pattern.opener.length) % then.order.length]! : cursor.lastPick;
}

/** Where a foe came from, as core writes it for one its case's own slots bring (encounter.ts, waves.ts `EnemyOrigin`): the first wave's, or a later one's. */
const BY_SLOT = /^(?:s\d+|w\d+(?:r\d+)?s\d+)$/;

/** Whether it still makes a move its slot has it open with, or shows none yet: `taken` counts none of those, so it stands where the slot put it. */
const beforeOrder = (cursor: PatternCursor): boolean => cursor.taken <= (cursor.from ?? 0);

function filledSteps(enc: EncounterState): ReadonlySet<string> {
  const filled = new Set<string>(progressSteps(enc.progress).filter((s) => s.filled).map((s) => s.key));
  if (enc.progress.optional?.filled === true) filled.add(enc.progress.optional.def.key);
  return filled;
}

/** Records one actor's look: checkClaim matches a swapped action (rule 139) to the claims of the action it replaced. */
function see(fight: Fight, state: GameState, enc: EncounterState, actor: IntentActor, filled: ReadonlySet<string>): void {
  const e = actor.actor === "enemy" ? enc.enemies.find((x) => x.uid === actor.uid) : undefined;
  if (actor.actor === "enemy" && e === undefined) return;
  const { cursor, intent } = e ?? enc.scene;
  const pattern = e === undefined ? (fight.content.cases[enc.caseId]?.scene.pattern ?? null) : fight.content.enemies[e.enemy]!.pattern;
  if (intent === null || pattern === null) return;
  let track = fight.scene;
  if (e !== undefined) {
    const live = fight.enemies.get(e.uid) ?? { enemy: e.enemy, track: { actions: new Map(), opened: new Map(), slot: BY_SLOT.test(e.origin), ruled: new Set<number>(), acted: [], shown: [], flags: fight.flags, pieces: fight.pieces } };
    fight.enemies.set(e.uid, live);
    track = live.track;
  }
  if (beforeOrder(cursor)) {
    const left = cursor.first?.length ?? 0;
    if (track.opened?.has(left) === false) track.opened.set(left, intent.action);
    return;
  }
  const at = cursor.taken - 1;
  const base = baseAction(pattern, cursor);
  const last = track.shown[track.shown.length - 1];
  // Steps only ever fill, so a look that changes nothing about the position adds nothing.
  const fresh = last === undefined || last.at !== at || last.action !== intent.action || last.filled.size !== filled.size;
  const ruled = fresh && e !== undefined && base !== null && base !== intent.action && mechFoeMove(encSim({ game: fight.game, state, log: createLog(false) }), e.uid, base) === intent.action;
  if (!track.actions.has(at)) {
    track.actions.set(at, intent.action);
    if (ruled) track.ruled?.add(at);
  }
  if (fresh) track.shown.push({ at, action: intent.action, base, filled, ...(ruled ? { ruled } : {}) });
}

/** Records what every actor shows after a step. */
function record(fight: Fight, state: GameState): void {
  if (state.screen.screen !== "encounter") return;
  const enc = state.screen.enc;
  const filled = filledSteps(enc);
  for (const e of enc.enemies) see(fight, state, enc, { actor: "enemy", uid: e.uid }, filled);
  see(fight, state, enc, { actor: "scene" }, filled);
}

/**
 * Records what each actor does as it acts: on a copy, ends the turn as
 * `action` will, and looks at each intent right before it runs. A step that
 * fills as the turn ends swaps an intent that no look after the step can see,
 * such as the Jungle's opening arrival (rule 139). A foe whose own rule puts a move in is read there too, before its
 * move and after it (`Track.acted`).
 */
function recordActing(fight: Fight, game: Game, state: GameState, action: Extract<Action, { readonly t: "endTurn" }>): void {
  const es = encSim({ game, state: cloneState(state), log: createLog(false) });
  const held = new Map<EnemyUid, ReturnType<Readings[string]> | null>();
  endTurnThroughEnemyTurn(es, action.payload, (at, actor, moment) => {
    if (moment === "runs") see(fight, at.state, at.enc, actor, filledSteps(at.enc));
    if (actor.actor !== "enemy") return;
    const { uid } = actor;
    const track = fight.enemies.get(uid)?.track;
    const e = at.enc.enemies.find((x) => x.uid === uid);
    const nameOf = (id: ActionId): string => fight.content.enemies[fight.enemies.get(uid)!.enemy]!.pattern.actions.find((m) => m.id === id)!.name;
    const says = track === undefined ? undefined : mechFoePuts(game, fight.enemies.get(uid)!.enemy)?.says;
    if (track?.acted === undefined || says === undefined || (e !== undefined && beforeOrder(e.cursor))) return;
    if (moment === "runs") held.set(uid, fight.readings[says]?.({ enc: at.enc, uid, made: track.acted.filter((a) => a.made || a.holds === "made").map((a) => nameOf(a.action)) }) ?? null);
    else if (moment !== "comes" && e?.intent != null) track.acted.push({ action: e.intent.action, base: baseAction(fight.content.enemies[e.enemy]!.pattern, e.cursor), made: moment === "ran", holds: held.get(uid) ?? null });
  });
}

/** Rule 193: the kinds a boss form's variant names as held, the book among them; null for a case no variant reads the kit for. */
function kitFor(game: Game, id: CaseId): PieceKind[] | null {
  for (const act of game.content.acts) {
    const v = bossesOf(act).flatMap((b) => b.variants).find((x) => x.case === id && x.when.some((c) => c.cond === "piece"));
    if (v !== undefined) return ["book", ...v.when.flatMap((c) => (c.cond === "piece" && c.held ? [c.kind] : []))];
  }
  return null;
}

/**
 * Plays every case (or the ones named) `seeds` times and returns every enemy's and every Scene's tracks. `readings`: the
 * game's own of its foes' sentences (own.ts). `strongDeck`: every fourth fight holds these cards, each upgraded, in place
 * of the starter deck, so that what only a strong turn brings out of a foe is seen too (own.ts `WikiOwn.strongDeck`).
 * The fights are Regular's, and every third is on Hard where a slot has opening moves of its own there (core `hardOpensWith`).
 */
export function simulateFights(game: Game, seeds = SEEDS, only?: readonly CaseId[], readings: Readings = {}, strongDeck: readonly CardId[] = []): Tracks {
  // Thousands of fights of a pack the gates have read: half of their time went to that comparison (2026-12-22).
  compareRiskWrites(false);
  try {
    return simulated(game, seeds, only, readings, strongDeck);
  } finally {
    compareRiskWrites(true);
  }
}

function simulated(game: Game, seeds: number, only: readonly CaseId[] | undefined, readings: Readings, strongDeck: readonly CardId[]): Tracks {
  const sim = simGame(game);
  const flagIds = Object.keys(game.content.flags) as FlagId[];
  const starter = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  const strong = strongDeck.map((card) => ({ card, upgraded: true }));
  const out = new Map<EnemyId, Track[]>();
  const sceneOut = new Map<CaseId, Track[]>();
  for (const id of only ?? sim.cases) {
    const def = sim.game.content.cases[id]!;
    const ownOnHard = [def.enemies, ...[...def.waves, ...(def.hardWaves ?? [])].map((w) => w.enemies)].some((all) => all.some((e) => e.hardOpensWith !== undefined));
    for (let s = 1; s <= seeds; s++) {
      const r = rand(s * 2654435761 + id.length);
      // Half the fights run with flags set, so flag swaps and flag-gated enemies show up: every flag on every fourth
      // seed, and on the others between them each flag at even odds, so two flag swaps on one action (the Ragman's
      // cufflink and his warning, tune-fights 2026-12-06; Ashworth's letter_found and letter_burned, which never both
      // hold in a run, run-whole.md R4) are each seen deciding without the other. The odds come from a generator, not a
      // hash of the flag's place: a hash of neighbouring places set Ashworth's two flags together on every seed.
      const odds = rand(Math.imul(s, 0x9e3779b1));
      const flags = s % 4 === 0 ? flagIds : s % 2 === 0 ? flagIds.filter(() => odds.chance(0.5)) : [];
      // The kit likewise (rules 189-193): a boss form chosen by the kit plays with the kit that chooses it, and any other
      // case's piece swaps are seen deciding and not with the kinds at even odds.
      const pieces = new Set<PieceKind>(kitFor(game, id) ?? (s % 4 === 0 ? KIT_KINDS : s % 2 === 0 ? KIT_KINDS.filter(() => odds.chance(0.5)) : []));
      const kit = [...pieces].map((kind) => ({ kind, name: kind }));
      const deck = strong.length > 0 && s % 4 === 1 ? strong : starter;
      let state = encounterState(sim.game, { caseId: id, difficulty: ownOnHard && s % 3 === 0 ? "hard" : "regular", soured: false, deck, relics: [], flags, hp: SIM_HP, byFists: s % 9, ...(kit.length === 0 ? {} : { kit }) }, s);
      const started = new Set(flags);
      const fight: Fight = { game: sim.game, content: sim.game.content, enemies: new Map(), scene: { actions: new Map(), shown: [], flags: started, pieces }, flags: started, pieces, readings };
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
  /** It speaks of turns past the last one these fights are played to, so nothing here holds it against anything. */
  readonly past?: true;
};

/**
 * Checks one claim over every track of its enemy or Scene. `swaps` maps an
 * action to the actions a pattern swap (rule 139) can show in its place, so a
 * swapped action counts as the one it replaced. `setByFight` are the moves the
 * fight itself sets (a hunter of Pelagic with nothing to eat): a turn that shows
 * one is passed over, for the pattern gave that turn another.
 */
export function checkClaim(claim: Claim, tracks: readonly Track[], swaps: ReadonlyMap<ActionId, readonly ActionId[]> = new Map(), caseSwaps: ReadonlyMap<ActionId, readonly ActionId[]> = new Map(), setByFight: readonly ActionId[] = []): ClaimResult {
  const is = (got: ActionId, want: ActionId) => got === want || (swaps.get(want)?.includes(got) ?? false);
  switch (claim.kind) {
    case "opens": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks)
        claim.actions.forEach((a, i) => {
          const got = t.actions.get(i);
          // One the game's own rule put there says nothing of the opening (2026-12-23, Only Skating: in one fight no Wright starts with his Seize).
          if (got === undefined || setByFight.includes(got) || t.ruled?.has(i) === true) return;
          seen++;
          if (!is(got, a)) bad++;
        });
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} of ${seen} differ` };
    }
    case "opensWith": {
      let seen = 0;
      let bad = 0;
      for (const t of tracks) {
        const opened = [...(t.opened?.values() ?? [])];
        if (opened.length === 0) continue;
        const on = Math.min(...t.actions.keys());
        seen++;
        // A fight that ends sooner shows the start of an opening.
        if (!claim.openings.some((o) => opened.every((got, i) => setByFight.includes(got) || (o.moves[i] !== undefined && is(got, o.moves[i]))) && (on === Infinity || on === o.from))) bad++;
      }
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} of ${seen} differ` };
    }
    case "starts": {
      const began = tracks.filter((t) => t.slot === true && (t.opened?.size ?? 0) === 0 && t.actions.size > 0).map((t) => Math.min(...t.actions.keys()));
      const bad = began.filter((at) => !claim.at.includes(at)).length;
      return { claim, ok: began.length > 0 && bad === 0, seen: began.length, measured: null, detail: began.length === 0 ? "never seen" : `${bad} of ${began.length} begin elsewhere` };
    }
    case "cycle": {
      // A long opener (a boss whose hits grow as the fight goes on) runs past the fights' last turn.
      if (claim.once.length > TURN_CAP) return { claim, ok: true, seen: 0, measured: null, detail: `begins after turn ${claim.once.length}`, past: true };
      let seen = 0;
      let bad = 0;
      const stands = (got: ActionId, want: ActionId): boolean => is(got, want) || (claim.sizes?.some((all) => all.includes(want) && all.some((x) => is(got, x))) ?? false);
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i < claim.once.length || setByFight.includes(got)) continue;
          // A move the game's own rule shows stands in the order's place, and the order runs on under it: one the rule
          // chose of the order's (`Track.ruled`), or one that no order holds (2026-12-22, Delve!'s Crawler over block 1).
          if (t.ruled?.has(i) === true || ![...claim.once, ...claim.order].some((want) => stands(got, want))) continue;
          seen++;
          if (!stands(got, claim.order[(i - claim.once.length) % claim.order.length]!)) bad++;
        }
      return { claim, ok: seen > 0 && bad === 0, seen, measured: null, detail: seen === 0 ? "never seen" : `${bad} of ${seen} out of order` };
    }
    case "odds": {
      let seen = 0;
      let hits = 0;
      for (const t of tracks)
        for (const [i, got] of t.actions) {
          if (i < claim.from || (claim.through !== null && i > claim.through) || setByFight.includes(got)) continue;
          seen++;
          if (is(got, claim.action)) hits++;
        }
      const measured = seen === 0 ? 0 : (100 * hits) / seen;
      const ok = seen > 0 && Math.abs(measured - claim.percent) <= TOLERANCE_POINTS;
      const which = claim.through === claim.from ? ` on action ${claim.from + 1}` : "";
      return { claim, ok, seen, measured, detail: `stated about ${claim.percent}%${which}, simulated ${measured.toFixed(1)}% over ${seen}` };
    }
    case "swap": {
      // Every look whose chain comes to `from`: it shows what the swaps give, tried in the engine's order with the first
      // that holds taking each action in turn (rule 139, intents.ts: the step swaps that hold, then the flag swaps), so
      // `to` while this swap holds and decides. The swap must be seen both deciding and not holding, or the sentence was
      // never tested. Act 3's Hale chains them (Recite, struck by a flag, then smashed by a step).
      const { from } = claim.swap;
      let seen = 0;
      let held = 0;
      let none = 0;
      let bad = 0;
      for (const t of tracks)
        for (const s of t.shown) {
          // A move the game's own rule shows says nothing of the swap: at Lot Thirty-One they swing once their three bids are made.
          if (s.base === null || s.ruled === true) continue;
          const live = (w: PatternSwap) => (w.when.swap === "flag" ? t.flags.has(w.when.flag) : w.when.swap === "piece" ? t.pieces.has(w.when.kind) : s.filled.has(w.when.step));
          const steps = claim.order.filter((w) => w.when.swap === "stepFilled" && live(w));
          const flagged = claim.order.filter((w) => w.when.swap !== "stepFilled" && live(w));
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
          if (!live(claim.swap)) none++;
          // A case's own swap (swaps: a swapAction on a step's fill) may change what shows on top of the pattern's.
          const fits = (a: ActionId) => s.action === a || (caseSwaps.get(a)?.includes(s.action as ActionId) ?? false);
          if (!chains.some((c) => fits(c.action))) bad++;
        }
      const ok = bad === 0 && held > 0 && none > 0;
      return { claim, ok, seen, measured: null, detail: `${bad} of ${seen} looks wrong; it held in ${held} of them` };
    }
    case "put": {
      // Every move the foe came to make: the one its rule puts in, made, exactly where its sentence holds, and its order's
      // elsewhere (made, or with something of its own in its place: a dog that sits does nothing). One it made in the
      // player's own turn is not made again in its own. One the fight itself set says nothing of the rule, as it says nothing
      // of the order: its page says when that one comes instead.
      const acted = tracks.flatMap((t) => t.acted ?? []).filter((a) => !setByFight.includes(a.action));
      const seen = acted.length;
      const held = acted.filter((a) => a.holds === true || a.holds === "made").length;
      const bad = acted.filter((a) => (a.holds === false ? a.action === claim.action || !is(a.action, a.base ?? a.action) : a.action !== claim.action || a.made === (a.holds === "made"))).length;
      if (acted.some((a) => a.holds === null)) return { claim, ok: false, seen, measured: null, detail: `the game's wiki has no reading of “${claim.says}”` };
      return { claim, ok: bad === 0 && held > 0 && held < seen, seen, measured: null, detail: `${bad} of ${seen} moves are not what “${claim.says}” says; it held for ${held} of them` };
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
