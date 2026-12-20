// The stage graph (DESIGN 2.2) as data. `yard advance` walks it; `yard ledger check` reads `stages` and `edges`
// from here, so a ledger row held by an edge (L13: T2>T3 and T6>T3) is held by a line of this file.
//
// A stage's `needs` are its edges. A failure follows the stage's fail column: fix rounds, then one premise attack,
// then its `end` (DESIGN 2.5): one step back along `back`, a halt, the degraded mode (2.7), or the variant dropped.
// Every ceiling and bound is read from LIMITS in targets.ts; none is written here.

import { LIMITS } from "./targets.ts";

export type StageId = string;
export type Phase = "theme" | "act1" | "finish";
export type Lane = "gameplay" | "graphics" | "words" | "harness";
/** The nine workflow shapes of DESIGN 2.1, in `harness/shapes/` (N3). */
export type Shape = "solo" | "several" | "build" | "author" | "look-fix" | "review" | "tune-round" | "play" | "art-batch";
/** What runs one part of a round: a shape, a measuring job, the session itself, or the stop page `advance` writes. */
export type Work = Shape | "job" | "session" | "page";
/** The loop a failing stage runs (2.5): fix rounds, getting good (A5, F2), or tuning (A6, F3). */
export type Loop = "fix" | "getting-good" | "tuning";
/** What follows the premise attack at the end of the fix loop (2.5, the stage's fail column). */
export type End = "back" | "halt" | "degraded" | "drop";

export type Stage = {
  readonly id: StageId;
  readonly title: string;
  readonly phase: Phase;
  /** The lanes it holds while it runs. Empty: the session's own work. */
  readonly lanes: readonly Lane[];
  readonly needs: readonly StageId[];
  /** The work of its first round, in order. */
  readonly work: readonly Work[];
  /** DESIGN 2.2's gate column. The checks are the ones registered with this stage. */
  readonly gate: string;
  readonly loop: Loop;
  /** The roles of its fix rounds, in order. Their count is its fix ceiling. */
  readonly fix: readonly string[];
  readonly end: End;
  /** Its fail edge, when a failure steps back. `bound`: how many times this edge may be taken in a run. */
  readonly back?: { readonly to: StageId; readonly bound: number };
  /** The stop whose page it writes. */
  readonly stop?: 1 | 2 | 3;
  /** May run while the stop before its phase waits (1.2). */
  readonly safeAcrossStop?: boolean;
  /**
   * Its work changes the view the game's client reads (the engine, the run layer, the mechanic's state). While the game
   * has a client the shell draws, the stage holds the client's folder beside its lanes' paths, its brief has a unit
   * bring the client to the new view with the shell's own parts (its look left to the next screen stage), and its gate
   * runs the client's suite (ask A1-client-follows, 2026-12-12: the second game's rules stage made the run a map,
   * passed its gate, and its end failed on 115 client tests its lane could not write).
   */
  readonly clientFollows?: true;
  /**
   * Its work adds what the game's client draws one by one (the pool's cards), and its gate reads the client's pages
   * (`page.every-card-renders`, `page.says-true`). Where the game's client is a module in the game's own folder, a client
   * that draws its members by hand (guard.ts `heldClient`), a member it adds may need a drawing of its own there, so the
   * stage holds the client's folder beside its lanes' paths, and its brief says to draw what it adds (ask A3-pool-draws,
   * 2026-12-18: the second game's pool wrote 12 client files and changed 18 so its gate's pages drew every new card, and
   * its end was refused on path.outside alone). Its rules do not change the view the client reads, so unlike
   * `clientFollows` its gate does not run the client's suite, and a step back's note does not go to it.
   */
  readonly clientDraws?: true;
  /**
   * Needs whose own rounds send this stage round only when they change the core mechanic: the plan's promises or the
   * modules' contract (LN381, 2026-12-14: "If you are changing a core mechanic, like in the Beast, you would have to
   * change the art. But if you're fine-tuning cards and creating more cards, then you just need art and animations for
   * those cards"). A step back to a stage before them sends it round as any later stage (`dependentsOf`); their own
   * round does so only when its end finds the contract changed (cmd/advance.ts, `contractFollows`).
   */
  readonly onContract?: readonly StageId[];
  /**
   * The one folder of the game's documents a theme stage writes when it runs beside another theme stage (T7 beside T5,
   * LN381): it amends the rest only for a finding, as a stage after the theme does (run/lanes.ts), so the two never
   * write one document at once.
   */
  readonly docs?: string;
};

const FIX: readonly string[] = Array.from({ length: LIMITS["rounds.fix"].value }, () => "fix");
const times = (role: string, n: number): readonly string[] => Array.from({ length: n }, () => role);
const LOOK = times("look-fix", LIMITS["rounds.look-fix"].value);
const AMEND = times("amend-packet", LIMITS["rounds.fix"].value);
const GAMEPLAY: readonly Lane[] = ["gameplay"];
const GRAPHICS: readonly Lane[] = ["graphics"];
const WORDS: readonly Lane[] = ["words"];
const EVERY: readonly Lane[] = ["gameplay", "graphics", "words"];

type Row = Omit<Stage, "loop" | "fix" | "end"> & Partial<Pick<Stage, "loop" | "fix" | "end">>;
const stage = (s: Row): Stage => ({ loop: "fix", fix: FIX, end: s.back ? "back" : "halt", ...s });

export const STAGES: readonly Stage[] = [
  // ---- THEME: in order. "The story and overall aesthetics come first." ---------------------------------------
  stage({ id: "T0", title: "intake", phase: "theme", lanes: [], needs: [], work: ["session"], gate: "selftest at data level; the scaffold's pack passes pnpm game; the disk plan fits; a test picture is an LFS pointer; the theme read against every-game rows", fix: times("harness-fix", LIMITS["rounds.fix"].value) }),
  stage({ id: "T1", title: "research", phase: "theme", lanes: WORDS, needs: ["T0"], work: ["build"], gate: "research.tags: every claim tagged read, counted, inferred or judged; every citation resolved and no source named by an address; the visual references measured, as many as the limit research.references, none failed", fix: ["gap-briefs"] }),
  stage({ id: "T2", title: "story, cast and world", phase: "theme", lanes: GAMEPLAY, needs: ["T1"], work: ["several"], gate: "the outline's story checks (6.2); the screen list against the parity table (6.6); no contradicted owner row", fix: ["revise", "revise", "new-drafts"] }),
  stage({ id: "T6", title: "style", phase: "theme", lanes: GRAPHICS, needs: ["T2"], work: ["several", "job"], gate: "the art checks of 7.3, floors included; the treatments differ in dominant hue", fix: AMEND }),
  stage({ id: "T3", title: "mechanic", phase: "theme", lanes: GAMEPLAY, needs: ["T2", "T6"], work: ["several"], gate: "the module's contract fits (6.1; docs/yard/harness/X4-contract.md); three or more growth systems (L9); the risk module writes none of the defining module's state (L62). The session reads the mechanic document against the contract here; mechanic.contract reads the plan and the modules at T4, which writes them", fix: ["revise", "revise", "new-drafts"] }),
  stage({ id: "T4", title: "mechanic in text", phase: "theme", lanes: GAMEPLAY, needs: ["T3"], work: ["build"], gate: "mechanic.contract (the plan in bible/plan.ts and the two modules fit the contract; L9, L62); pnpm game; tier 0; an example for every promise; every deliberate break caught", back: { to: "T3", bound: 1 }, clientFollows: true }),
  // The probes tune the content the slice draws, so the slice does not wait on them (LN381): T5 holds the gameplay lane
  // while T7 holds the graphics lane, and Act 1's first stage needs both. A probe that changes the core mechanic is a
  // step back to T3, which sends the slice round; a tuned or new card reaches the screen as content.
  stage({ id: "T5", title: "probes", phase: "theme", lanes: GAMEPLAY, needs: ["T4"], work: ["job", "play"], gate: "each fork has a named measure and direction; at most two forks stay open", back: { to: "T3", bound: 1 } }),
  stage({ id: "T7", title: "the slice", phase: "theme", lanes: GRAPHICS, needs: ["T4", "T6"], work: ["build", "look-fix"], gate: "pnpm gfx on the slice; the screen checks of 7.4", fix: LOOK, onContract: ["T4"], docs: "style" }),
  stage({ id: "T8", title: "page", phase: "theme", lanes: [], needs: ["T7"], work: ["page"], gate: "the page's links resolve and the play copy serves", stop: 1 }),

  // ---- ACT 1: three lanes side by side -------------------------------------------------------------------------
  stage({ id: "A1", title: "rules and engine", phase: "act1", lanes: GAMEPLAY, needs: ["T8", "T5"], work: ["build"], gate: "the engine and text groups (6.4)", back: { to: "T3", bound: 1 }, clientFollows: true }),
  stage({ id: "A2", title: "the pilot learns it", phase: "act1", lanes: GAMEPLAY, needs: ["A1"], work: ["job", "solo"], gate: "the pilot uses each mechanic action when it is plainly right; the 'used the wrong way' list is empty", back: { to: "A1", bound: 1 } }),
  // Its fix rounds are its critics and a revision (ROLE_SHAPE), not the author shape's fix seat.
  stage({ id: "A3", title: "the pool", phase: "act1", lanes: GAMEPLAY, needs: ["A2"], work: ["several", "author"], gate: "checkGame returns no gating fault; the fire census; caps removed by default (5.5)", fix: ["critics-revision", "critics-revision"], clientDraws: true }),
  stage({ id: "A4", title: "the acts, rough", phase: "act1", lanes: GAMEPLAY, needs: ["A3"], work: ["author"], gate: "the encounter and story checks (6.2, 6.5); whole runs complete for random and greedy on both difficulties", back: { to: "A3", bound: 1 }, clientFollows: true }),
  stage({ id: "A5", title: "get good", phase: "act1", lanes: GAMEPLAY, needs: ["A4"], work: ["job", "solo"], gate: "the certificate (4.4); the mechanic ablation", loop: "getting-good", end: "degraded", back: { to: "A3", bound: 1 } }),
  stage({ id: "A6", title: "tune Act 1 on Hard", phase: "act1", lanes: GAMEPLAY, needs: ["A5", "A4"], work: ["tune-round"], gate: "the Act 1 bands of 5.2", loop: "tuning" }),
  stage({ id: "A7", title: "players at the game", phase: "act1", lanes: GAMEPLAY, needs: ["A6"], work: ["play"], gate: "every defect has a test; the blind paired test (5.6); the challenger (4.5)" }),
  stage({ id: "G1", title: "cast and pilot", phase: "act1", lanes: GRAPHICS, needs: ["T8"], work: ["art-batch"], gate: "the art checks of 7.3 on the pilot", fix: AMEND }),
  stage({ id: "G2", title: "screens on fixtures", phase: "act1", lanes: GRAPHICS, needs: ["G1", "A1"], work: ["build", "look-fix"], gate: "the screen checks of 7.4 on fixtures", fix: LOOK }),
  stage({ id: "G3", title: "art batch", phase: "act1", lanes: GRAPHICS, needs: ["G1", "A4"], work: ["art-batch"], gate: "every content key has a picture; the art checks of 7.3", fix: AMEND }),
  // A wiring seat (`solo`, cast.ts's `wire`) before the lookers: the first look sees the wired screens, and a gate
  // passed in that round has been looked at.
  stage({ id: "G4", title: "screens on content", phase: "act1", lanes: GRAPHICS, needs: ["G2", "G3"], work: ["solo", "look-fix"], gate: "the screen checks of 7.4 over every Act 1 encounter", fix: LOOK }),
  stage({ id: "G5", title: "audio", phase: "act1", lanes: GRAPHICS, needs: ["A1"], work: ["solo"], gate: "the audio checks of 7.6" }),
  stage({ id: "W1", title: "wiki, manual", phase: "act1", lanes: WORDS, needs: ["A4"], work: ["solo", "look-fix"], gate: "the wiki checks of 6.7", fix: LOOK }),
  stage({ id: "J1", title: "join", phase: "act1", lanes: EVERY, needs: ["A7", "G4", "G5", "W1"], work: ["job", "look-fix"], gate: "every loop green at one trunk head; pnpm full; the intro's first-look read; no process left" }),
  stage({ id: "J2", title: "page", phase: "act1", lanes: [], needs: ["J1"], work: ["page"], gate: "the page's links resolve and the play copy serves", stop: 2 }),

  // ---- FINISH -----------------------------------------------------------------------------------------------------
  stage({ id: "F1", title: "Acts 2 and 3 to full", phase: "finish", lanes: ["gameplay", "graphics"], needs: ["J2"], work: ["author", "art-batch", "solo", "look-fix"], gate: "A4's and G3's gates over all three acts; the story checks of 6.2", back: { to: "A3", bound: 1 } }),
  stage({ id: "F2", title: "get good again", phase: "finish", lanes: GAMEPLAY, needs: ["F1"], work: ["job", "solo"], gate: "the certificate on the whole run", loop: "getting-good", end: "degraded", back: { to: "A3", bound: 1 } }),
  stage({ id: "F3", title: "tune the run on Hard", phase: "finish", lanes: GAMEPLAY, needs: ["F2"], work: ["tune-round"], gate: "the bands of 5.2; stable on confirm seeds, then one read on the frozen seeds", loop: "tuning" }),
  stage({ id: "F4", title: "variants", phase: "finish", lanes: GAMEPLAY, needs: ["F3"], work: ["solo", "job"], gate: "every loop green on each variant; 5.6", end: "drop" }),
  stage({ id: "F5", title: "words complete", phase: "finish", lanes: WORDS, needs: ["F3"], work: ["solo", "look-fix"], gate: "the wiki checks of 6.7", fix: LOOK }),
  stage({ id: "F6", title: "integration", phase: "finish", lanes: EVERY, needs: ["F4", "F5"], work: ["job", "play"], gate: "pnpm full; every gating check at one head" }),
  stage({ id: "F7", title: "shelf", phase: "finish", lanes: GAMEPLAY, needs: ["F6"], work: ["solo"], gate: "the container serves each variant and loads a save; the release pin waits for the owner's yes" }),
  stage({ id: "F8", title: "page", phase: "finish", lanes: [], needs: ["F7"], work: ["page"], gate: "ledger check; the grade", stop: 3 }),
];

/**
 * Fix roles that run one shape of their stage's work, not its last: a pool stage's critics and a revision run the
 * `several` shape's critics, a revise seat and the referee (DESIGN 2.2's fail column, "Critics and a revision, twice").
 * A role whose shape is not in its stage's work runs the last shape, as every other fix role does.
 */
export const ROLE_SHAPE: Readonly<Record<string, Shape>> = { "critics-revision": "several" };

/** Every edge as [from, to]: `to` needs `from`. `yard ledger check` reads this list. */
export const EDGES: readonly (readonly [StageId, StageId])[] = STAGES.flatMap((s) => s.needs.map((n) => [n, s.id] as const));

// The names `yard ledger check` looks for (harness/cmd/ledger.ts, readGraph).
export const stages = STAGES;
export const edges = EDGES;

const BY_ID: ReadonlyMap<StageId, Stage> = new Map(STAGES.map((s) => [s.id, s]));

export function stageOf(id: StageId): Stage {
  const s = BY_ID.get(id);
  if (s === undefined) throw new Error(`no stage '${id}' in harness/graph.ts`);
  return s;
}

export const PHASES: readonly Phase[] = ["theme", "act1", "finish"];

/** The stop that ends each phase, and the phase each stop's leaving opens. */
export const STOP_OF: Readonly<Record<Phase, 1 | 2 | 3>> = { theme: 1, act1: 2, finish: 3 };

/**
 * Every stage that needs `id`, directly or through others, in graph order. A stage that follows `id` only on a change of
 * the contract (`onContract`) is not among them; one reached through a stage before it is.
 */
export function dependentsOf(id: StageId): readonly StageId[] {
  const out = new Set<StageId>();
  let grew = true;
  while (grew) {
    grew = false;
    for (const s of STAGES)
      if (!out.has(s.id) && s.needs.some((n) => (n === id && !(s.onContract ?? []).includes(n)) || out.has(n))) {
        out.add(s.id);
        grew = true;
      }
  }
  return STAGES.filter((s) => out.has(s.id)).map((s) => s.id);
}

/** Every stage `id` needs, directly or through others. */
export function needsOf(id: StageId): ReadonlySet<StageId> {
  const out = new Set<StageId>();
  const walk = (s: StageId) => {
    for (const n of stageOf(s).needs) if (!out.has(n)) (out.add(n), walk(n));
  };
  walk(id);
  return out;
}

/**
 * The bounds a step back counts against besides its own edge (2.5): the pool from tuning, 2; the mechanic, 1;
 * the story, 1 a phase. Each key is counted in `state.steps`.
 */
export function stepBackBounds(from: StageId, to: StageId): readonly { readonly key: string; readonly what: string; readonly bound: number }[] {
  const [toPool, toMechanic, toStory] = LIMITS["rounds.step-back"].value;
  const f = stageOf(from);
  const out: { key: string; what: string; bound: number }[] = [{ key: `edge:${from}>${to}`, what: `the edge ${from} to ${to}`, bound: f.back?.to === to ? f.back.bound : 1 }];
  if (to === "A3" && f.loop === "tuning") out.push({ key: "class:tuning-to-pool", what: "tuning to the pool", bound: toPool });
  if (to === "T3") out.push({ key: "class:to-mechanic", what: "back to the mechanic", bound: toMechanic });
  if (to === "T2") out.push({ key: `class:to-story:${f.phase}`, what: `back to the story in the ${f.phase} phase`, bound: toStory });
  return out;
}

/** The getting-good stage that renews the certificate a stage of this phase reads (2.6, "untrusted"). */
export function certificateStageOf(id: StageId): StageId | null {
  const phase = stageOf(id).phase;
  return phase === "act1" ? "A5" : phase === "finish" ? "F2" : null;
}

/**
 * The acts a stage holds built: the maintainer's decision (2026-12-08), "a stage holds the whole-game test and its record
 * to the end of the acts the game's plan marks as built at that stage (the join: the first act; the integration: every
 * act)". A stage of the theme or act-1 phase holds the first act, a finishing stage every act, and no stage (a reading of
 * every check, `pnpm full` with no stage named) every act. A game's plan may mark more acts built by a phase's end
 * (`Plan.built`, checks/types.ts), never fewer than the first. The whole-game test and the wiring check read it.
 */
export function heldActs(stage: StageId | null, of: number, built?: Readonly<Partial<Record<Phase, number>>>): { readonly held: number; readonly why: string } {
  if (stage === null) return { held: of, why: "no stage named: every act" };
  const phase = stageOf(stage).phase;
  const marked = built?.[phase];
  const want = marked ?? (phase === "finish" ? of : 1);
  const held = Math.max(1, Math.min(of, want));
  const said = marked !== undefined ? `the plan marks ${marked} built by the ${phase} phase's end` : phase === "finish" ? "a finishing stage holds every act" : "a stage before the finish holds the first act";
  return { held, why: `${stage}: ${said}` };
}

/** Ids of the checks the runner itself asks for by name (Q4b registers them). */
export const PLAYER_CHECKS = { flatGame: "players.flat-game", goLine: "players.go" } as const;
