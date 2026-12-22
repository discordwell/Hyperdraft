// Frames for the graphics loop (loops-game, 2026-12-05; loops/README.md's contract): states from real play by the
// named skills, each with tags from the README's vocabulary, so the graphics loop can draw them without playing.
// `scanRuns` plays runs and tags every state they pass through, keeping only where each is (skill, seed, action
// index); `framesOf` plays the same runs again to take the chosen states. loops/frames.ts chooses which.

import type { CaseId, Difficulty, FindDef, Game, GameEvent, GameState, LogEntry, Observation } from "@yard/core";
import { bossesOf, caseDef, caseId, casesOfBoss, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import type { EncounterSetup } from "./bot.ts";
import { encounterState, rand, randomEncounterSetup } from "./bot.ts";
import { publicModel } from "./model.ts";
import type { SkillName } from "./cli.ts";
import { SKILLS, parseFlags, splitFlags } from "./cli.ts";
import type { GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

/** A frame as the contract has it: JSON lines of these. */
export type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: GameState };

/** What only the step into a state shows: a turn starting, a wave coming in, a rest taken. */
/** `actCard`: the act whose card the step into this state showed (run-whole.md R8: `actStarted`), or null. */
/** `meterDown`: the step into this state took boxes off the rival's meter (rule 60's drain: the water falling). */
/** `found`: the step into this state put a case's find in the kit (`in`) or refused it for gold (`refused`), rule 190. */
export type Moment = { readonly turnStart: boolean; readonly waveIn: boolean; readonly rested: boolean; readonly actCard: number | null; readonly meterDown: boolean; readonly found?: "in" | "refused" | null };

const NO_MOMENT: Moment = { turnStart: false, waveIn: false, rested: false, actCard: null, meterDown: false, found: null };

/**
 * A state of real play: a whole run (skill, seed, difficulty) or a sampled encounter (any case, a random deck,
 * relics and flags, as the fire census draws them from `seed`; its difficulty is the draw's), and how many actions in.
 */
/**
 * A state of real play: a run's, or a sampled encounter's (a random deck, relics, HP and flags, as the fire census draws
 * them). `case`: a sampled encounter of that case alone, for a beat real play seldom reaches (the trunk, 2026-12-07:
 * with three acts' cases sampled, the Roofs came up about eight times in 600, and its last beat about one fight in
 * fourteen).
 */
export type Where = { readonly kind: "run" | "encounter"; readonly skill: SkillName; readonly seed: number; readonly difficulty: Difficulty; readonly at: number; readonly case?: string };

/** Actions a sampled encounter is played for at most. */
const ENCOUNTER_CAP = 400;
/**
 * A whole run's scan stops in a fight past this turn (the join, 2026-12-07). The expert (T2) will not fill a step whose
 * filling turns the room against it and kills a returning last wave for ever (the Spur's lamp, Ashworth's Mirrors:
 * notes/trunk.notes.md, the trace), to the 20,000-action cap; the rest of such a run is the same turn again, and one
 * took an hour of a frames round.
 */
const FIGHT_TURN_CAP = 60;

/** A frame's id: where it comes from. */
export function frameId(w: Where): string {
  return w.kind === "run" ? `run/${w.skill}/${w.difficulty}/${w.seed}/${w.at}` : `encounter/${w.skill}/${w.case === undefined ? "" : `${w.case}/`}${w.seed}/${w.at}`;
}

/** A state's tags, and `first` for a turn start that is the first of its beat in its fight (a later turn's is not). */
export type Tagged = { readonly where: Where; readonly tags: readonly string[]; readonly first: boolean };

/**
 * A state's tags (loops/README.md's vocabulary, as this builder settles it):
 * - in an encounter: `case:<id>`, `beat:<n>` (the open beat, 1-based; the last once every step is filled),
 *   `tier:<tier>`, `turn-start` (a player turn has just started: nothing played yet), `tell` (a wave's tell shows:
 *   the Scene's, or a waiting enemy due next turn), `wave-in` (a wave came in at the end of the last enemy turn),
 *   `just-in` (an enemy came in during this turn and will not act in the coming enemy turn, rule 54),
 *   `choice:<kind>` (a scry to place, or cards to put on top or Exhaust), `drunk:<n>`, `hand:<n>`, `enemies:<n>`,
 *   `dying` (the coming enemy turn, after Block, takes all of Augie's HP); with a rival, `meter:<n>` (its boxes filled)
 *   and `meter-down` (the step into this state took boxes off it: rule 60's drain); `people:<n>` (the bystanders
 *   standing in the picture: rule 184's leaving, the strikers out of the water); `foe:<id>` for each kind standing in
 *   the fight; with the kit's pieces on a beat's steps (rule 193, the last boss's rite), `rite:<n>` (the open beat's
 *   steps that wear a piece) and `set:<n>` (those filled, each piece set at its mark); `started-by` (a step started with
 *   symbols from flags or a piece, named under its pointer: rules 141, 193); `stands:<figure>` for each bystander's
 *   figure (a person's own id, or the pose the stage names: `stands:dot` once Dot is out of the Ragman's vault, loft or
 *   cage, `stands:dot_vault` while she is in it); `line:<who>` while a line shows (a person's id, `augie`, or an
 *   enemy's id: Ashworth's face beside his lines at the Ball is `line:ashworth`);
 * - between fights: `screen:office` (the board, drawn as Augie's office) and `leads:<n>`, `tip` (the board holds the hot
 *   tip's elite, open today only: rule 187), `forced:<rule>` (a lead must be followed today: rule 120 or 132),
 *   `find` (a lead's case would give a piece today: rule 190), `last:<case>` (the case the day's close tells), `screen:rest` (the board as a
 *   rest has just healed: the client plays its rest beat over it), `screen:study`, `screen:shop` (the Fence), `screen:reward` with `choice:card`,
 *   `screen:relic` with `choice:eliteRelic` or `choice:bossRelic`, `screen:won`, `screen:lost`;
 *   with `found:in` or `found:refused` on the reward the step into which dealt the case's find (rule 190);
 * - always `day:<n>` and `act:<n>`; `act-card:<n>` on the first state of a later act, the step into it having shown that
 *   act's card (run-whole.md R8); `kit:<n>` in the act that keeps a kit (rule 189: the pieces in it, the book's too).
 */
export function frameTags(game: Game, obs: Observation, moment: Moment, lastCase: string | null = null): string[] {
  const s = obs.screen;
  const tags: string[] = [];
  switch (s.view) {
    case "encounter": {
      const open = s.beats.findIndex((b) => b.state === "open");
      tags.push(`case:${s.case.id}`, `beat:${open < 0 ? s.beats.length : open + 1}`, `tier:${caseDef(game.content, s.case.id).tier}`);
      if (moment.turnStart) tags.push("turn-start");
      if (s.scene.tell !== null || s.stage.waiting.some((w) => w.due)) tags.push("tell");
      if (moment.waveIn) tags.push("wave-in");
      // Rule 54 (2026-12-06, BRIEF 5.8): someone came in during this turn and sits the coming enemy turn out.
      if (s.enemies.some((e) => e.justIn)) tags.push("just-in");
      if (s.pending !== null) tags.push(`choice:${s.pending.choice}`);
      tags.push(`drunk:${s.drunk}`, `hand:${s.hand.length}`, `enemies:${s.enemies.length}`);
      if (s.incoming.afterBlock >= obs.run.hp) tags.push("dying");
      // Her Mark 4b (K5): the water's level and its fall, and who still stands in the picture.
      if (s.meter !== null) tags.push(`meter:${s.meter.filled}`);
      if (moment.meterDown) tags.push("meter-down");
      tags.push(`people:${s.stage.people.length}`);
      // Her Mark 4c (K4, W13): who stands in the fight; the rite's pieces on the open beat and how many are set.
      for (const id of new Set(s.enemies.map((e) => e.enemy))) tags.push(`foe:${id}`);
      // A step is the rite's when its content names the piece it is worked with (CaseStepDef.piece), the kit's or not.
      const def = caseDef(game.content, s.case.id);
      const worn = new Set(def.beats.flatMap((b) => b.steps).filter((x) => "piece" in x && x.piece !== undefined).map((x) => x.key as string));
      const rite = s.beats.flatMap((b) => b.steps).filter((x) => worn.has(x.key));
      const riteOpen = (s.beats[open < 0 ? s.beats.length - 1 : open]?.steps ?? []).filter((x) => worn.has(x.key));
      if (riteOpen.length > 0) tags.push(`rite:${riteOpen.length}`, `set:${riteOpen.filter((x) => x.filled).length}`);
      else if (rite.length > 0) tags.push(`set:${rite.filter((x) => x.filled).length}`);
      if (s.beats.some((b) => b.steps.some((x) => (x.startedBy ?? []).length > 0))) tags.push("started-by");
      // Her Mark 4d: who stands on which figure (Dot's step-out, C1), and whose line shows (a face beside it: Ashworth's).
      for (const fig of new Set(s.stage.people.map((p) => (p.figure ?? p.who).replace(/^person\./, "")))) tags.push(`stands:${fig}`);
      const said = s.stage.line?.who;
      if (said !== undefined) tags.push(`line:${said.by === "augie" ? "augie" : said.by === "person" ? said.person : said.enemy}`);
      break;
    }
    case "board":
      // Between cases the board is the office (office-and-city.md §2); its map and districts are drawn from it (loops/frames.ts).
      tags.push(moment.rested ? "screen:rest" : "screen:office", `leads:${s.leads.length}`);
      if (s.leads.some((l) => l.tip === true)) tags.push("tip");
      // Her Mark 4c: a forced day (item 4), a lead's find (K4), the case the day's close tells (Down Number Nine's two).
      if (s.mustFollow !== null) tags.push(`forced:${s.mustFollow.rule}`);
      if (s.leads.some((l) => l.find !== undefined)) tags.push("find");
      if (lastCase !== null) tags.push(`last:${lastCase}`);
      break;
    case "reward":
      tags.push(s.choice.choice === "card" ? "screen:reward" : "screen:relic", `choice:${s.choice.choice}`);
      if (moment.found != null) tags.push(`found:${moment.found}`);
      break;
    case "over":
      tags.push(s.result === "won" ? "screen:won" : "screen:lost");
      break;
    case "study":
      tags.push("screen:study");
      break;
    case "fence":
      tags.push("screen:shop");
      break;
  }
  tags.push(`day:${obs.run.day}`, `act:${obs.run.act}`);
  if (moment.actCard !== null) tags.push(`act-card:${moment.actCard}`);
  if (obs.run.kit !== undefined) tags.push(`kit:${obs.run.kit.length}`);
  return tags;
}

function events(entries: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] {
  for (const x of entries) {
    if ("block" in x) events(x.children, out);
    else out.push(x);
  }
  return out;
}

/** What the step into `after` showed (Moment), from its events. */
function momentOf(after: GameState, log: readonly LogEntry[], rested: boolean): Moment {
  const es = events(log);
  const inPlay = after.screen.screen === "encounter" && after.screen.enc.phase === "player" && after.screen.enc.turnState.played === 0;
  const card = es.find((e): e is Extract<GameEvent, { e: "actStarted" }> => e.e === "actStarted");
  const found = es.some((e) => e.e === "piece" && typeof e.piece.from === "string" && e.piece.from !== "carried" && e.piece.from !== "topUp") ? "in" : es.some((e) => e.e === "pieceRefused") ? "refused" : null;
  return { turnStart: inPlay && es.some((e) => e.e === "turnStarted"), waveIn: inPlay && es.some((e) => e.e === "waveIn"), rested, actCard: card === undefined ? null : card.act, meterDown: es.some((e) => e.e === "meter" && e.delta < 0), found };
}

/**
 * The kit a boss form is reached by (rules 107, 193; Her Mark 4c): the book and each kind its `when` holds, named by the
 * act's top-up, so a sampled encounter of that form wears its pieces and its answered actions as a run's does; null for
 * a case no form names by its pieces.
 */
export function formKit(game: Game, id: CaseId): FindDef[] | null {
  for (const act of game.content.acts) {
    const boss = bossesOf(act).find((b) => casesOfBoss(b).includes(id));
    const form = boss?.variants.find((v) => v.case === id);
    const held = (form?.when ?? []).flatMap((c) => (c.cond === "piece" && c.held ? [c.kind] : []));
    if (form === undefined || held.length === 0) continue;
    const book = Object.values(game.content.cases).find((c) => c.find?.kind === "book")?.find ?? { kind: "book" as const, name: "book" };
    return [book, ...held.map((kind) => ({ kind, name: boss?.topUp?.[kind as Exclude<typeof kind, "book">] ?? kind }))];
  }
  return null;
}

/** The case a board's close tells: the run's last encounter's, on the board (`last:<case>`). */
const lastOf = (state: GameState): string | null => (state.screen.screen === "board" ? (state.run.lastEncounter?.case ?? null) : null);

const botOf = (game: Game, skill: SkillName): Bot => makeBot(game, parseFlags(splitFlags(SKILLS[skill].flags)).spec);

/**
 * Plays the run `w` (its `at` ignored) to its end, calling `visit` with each state it passes through, the first
 * (`at` 0, a cold open is a turn start) to the last (the run's summary), with its observation and Moment.
 */
function playRun(game: Game, w: Where, visit: (at: number, state: GameState, obs: Observation, m: Moment) => boolean | void): void {
  const sampled = w.kind === "encounter";
  const setup = (): EncounterSetup => {
    const drawn = randomEncounterSetup(game, rand(w.seed));
    if (w.case === undefined) return drawn;
    const kit = formKit(game, caseId(w.case));
    return { ...drawn, caseId: caseId(w.case), ...(kit === null ? {} : { kit }) };
  };
  let state = sampled ? encounterState(game, setup(), w.seed) : newRun(game, { seed: seed(w.seed), difficulty: w.difficulty });
  const bot = botOf(game, w.skill);
  bot.reset();
  let moment: Moment = { ...NO_MOMENT, turnStart: state.screen.screen === "encounter" };
  for (let at = 0; at < (sampled ? ENCOUNTER_CAP : 20_000); at++) {
    // A sampled encounter's states are its fight's: what follows it is no run's.
    if (sampled && state.screen.screen !== "encounter") return;
    if (!sampled && state.screen.screen === "encounter" && state.screen.enc.turn > FIGHT_TURN_CAP) return;
    const obs = observe(game, state);
    if (visit(at, state, obs, moment) === true || state.screen.screen === "over") return;
    const key = bot.decide(obs, publicModel(game, state)).key;
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`frames: ${w.skill} chose ${key}, which is not legal`);
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error("frames: a legal action was rejected");
    moment = momentOf(r.state, r.events, legal.action.t === "offDuty" && legal.action.what === "rest");
    state = r.state;
  }
}

/** Every state of each run, tagged. */
export function scanRuns(game: Game, runs: readonly Where[]): Tagged[] {
  const out: Tagged[] = [];
  for (const w of runs) {
    let fight = "";
    const seen = new Set<string>();
    playRun(game, w, (at, state, obs, m) => {
      const tags = frameTags(game, obs, m, lastOf(state));
      let first = false;
      if (state.screen.screen === "encounter" && m.turnStart) {
        if (state.screen.enc.key !== fight) {
          fight = state.screen.enc.key;
          seen.clear();
        }
        const beat = tags.find((t) => t.startsWith("beat:"))!;
        first = !seen.has(beat);
        seen.add(beat);
      }
      out.push({ where: { ...w, at }, tags, first });
    });
  }
  return out;
}

/** The states asked for of one run or encounter (played once, as far as the last), as frames in the order asked. */
export function framesOf(game: Game, wanted: readonly Where[]): Frame[] {
  if (wanted.length === 0) return [];
  const ats = new Set(wanted.map((w) => w.at));
  const last = Math.max(...ats);
  const got = new Map<number, Frame>();
  playRun(game, wanted[0]!, (at, state, obs, m) => {
    if (ats.has(at)) got.set(at, { id: frameId({ ...wanted[0]!, at }), tags: frameTags(game, obs, m, lastOf(state)), save: state });
    return at >= last;
  });
  return wanted.map((w) => {
    const f = got.get(w.at);
    if (f === undefined) throw new Error(`frames: ${frameId(w)} was not reached`);
    return f;
  });
}

/** Every `every`-th state of one run (and its last), as frames: the graphics loop draws whatever real play reaches. */
export function everyFrames(game: Game, w: Omit<Where, "at">, every: number): Frame[] {
  const out: Frame[] = [];
  playRun(game, { ...w, at: 0 }, (at, state, obs, m) => {
    if (at % every === 0 || state.screen.screen === "over") out.push({ id: frameId({ ...w, at }), tags: frameTags(game, obs, m, lastOf(state)), save: state });
  });
  return out;
}

export type FrameScanJob = { readonly game: GameRef; readonly runs: readonly Where[] };
export type FrameTakeJob = { readonly game: GameRef; readonly wanted: readonly Where[] };

export async function frameScanJob(job: FrameScanJob): Promise<Tagged[]> {
  return scanRuns(await loadGame(job.game), job.runs);
}

export async function frameTakeJob(job: FrameTakeJob): Promise<Frame[]> {
  return framesOf(await loadGame(job.game), job.wanted);
}
