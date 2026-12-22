// The check record (DESIGN 3.1). One registry, `harness/checks/`: a check is the default export of
// `checks/<group>/<name>.check.ts` and its id is `<group>.<name>`. A plant is the default export of
// `plants/<group>/<name>.plant.ts` with the id `<group>.<name>`. Nothing else lists them (registry.ts finds them).
//
// A check module is imported whenever the registry loads, including by `yard ledger check` in `pnpm game`, so a
// heavy import (the sim, the lab) goes inside `run`, not at the top of the file.

import type { Game } from "../../packages/core/src/index.ts";
import type { On, TargetId } from "../targets.ts";
import type { RowId } from "../ledger/schema.ts";

export type { Population, Target, TargetId } from "../targets.ts";
export type { RowId } from "../ledger/schema.ts";
export type { Game };

export type CheckId = string;
export type PlantId = string;
/** A stage of the graph (DESIGN 2.2): "T3", "A1". `harness/graph.ts` (N1) holds the list. */
export type StageId = string;
/** A rung of the players' ladder, named as targets.ts names who a target is read on. */
export type Rung = On["player"];

export type CheckClass = "gate" | "band" | "advisory";

/**
 * What a person cannot get past, and the only findings that hold a stage's work back (the owner, 2026-12-21, BRIEF
 * 5.89: a gate advises and never blocks, "unless there's, like a bug where half way through it just crashes so it's
 * unplayable"). A lost fight, a red test, a word, a band or a missing picture is advice.
 */
export const UNPLAYABLE = {
  "no-build": "the game does not build",
  "no-start": "a new run does not start",
  crash: "the rules or a page throw",
  refused: "the game refuses an action it offers",
  stuck: "a state or a page with no way on",
  "no-end": "a run that cannot end",
} as const;
export type Unplayable = keyof typeof UNPLAYABLE;

/**
 * Which side of that line a check's failures fall on, with why in a few words.
 * - unplayable: `codes` names each fault code that means it, and its kind. Every other fault of the check is advice, a
 *   check that threw or read too little among them, so a fault of the harness holds no stage.
 * - private: what must never reach the public repository.
 * - advice: everything else. `beforeHosting`: a failure to settle before the game is hosted, any of them or those with
 *   these codes. It holds no landing; the line that says a build is ready to host names it while it is open.
 */
export type Side =
  | { readonly is: "unplayable"; readonly codes: Readonly<Record<string, Unplayable>>; readonly why: string }
  | { readonly is: "private"; readonly why: string }
  | { readonly is: "advice"; readonly why: string; readonly beforeHosting?: true | readonly string[] };

/** What one failure of a check is, once its side is read against its fault codes (registry.ts `sideOf`). */
export type Falls = "unplayable" | "private" | "before hosting" | "advice";

/**
 * The long measures a check reads, in the order a reading makes them: the player's reading first, then the census before
 * the growth measure that reads it (ask T5-growth-table).
 */
export const MEASURES = ["player-cause", "strength", "strength-tiers", "census", "pool-seen", "growth", "boss", "fight-ends"] as const;
export type MeasureId = (typeof MEASURES)[number];

export type CheckLevel = "data" | "engine" | "lab" | "reference" | "reader";

/**
 * A record a check reads of the game's client: the frame facts (`pnpm gfx`), the resize sweep (`pnpm gfx:input`) and the
 * whole-game record (`pnpm full`), each in `loops/.cache/<game>/`, and the composed screens (the game's own screens tool,
 * into its art run). A gate makes again any of them that is not the gated tree's before its checks read them
 * (harness/run/records.ts).
 */
export type RecordKind = "facts" | "resize" | "whole" | "screens";

/** Who a play-level check reads: the player, the difficulty, and the acts from and to. */
export type CheckOn = { readonly player: Rung; readonly difficulty: "hard" | "regular"; readonly acts: readonly [number, number] };

/**
 * What a game's plan promises (DESIGN 2.6, 6.1): counts a check's `least` reads, and the mechanic's parts the contract
 * check reads. Its one place is `yard/games/<id>/bible/plan.ts` (export `plan`), which T4 writes from the mechanic
 * document's plan section; until then the counts are derived from the content and the rest is absent.
 */
export type Plan = {
  /** `games/<id>/bible/plan.ts` (cmd/check.ts `planPath`), or counts derived from the content until the game has one. */
  readonly source: string;
  readonly counts: Readonly<Record<string, number>>;
  /** The game's modules by id (core mechanic.ts): its defining one and its risk one. */
  readonly mechanics?: { readonly defining: string; readonly risk?: string };
  /** The growth systems that multiply (ledger L9), by name. */
  readonly growth?: readonly string[];
  /**
   * How a card's own words say each count it grows with (harness unit HR-C, `mechanic.scales-said`): for each count the
   * defining or the risk module's `scales` names, in the words `scales` gives it ("course:ore dug this fight", "turns"), the words of
   * a card's text that say the card grows with it, as a phrase read in any case ("for each ore dug this fight") or a
   * pattern (/goes up by \d+ each time it fires/). A card whose words say a count states it, and states no other.
   */
  readonly scalesSaid?: Readonly<Record<string, string | RegExp>>;
  /** The rest DESIGN 6.1 puts in the plan, by name, for the stages that read them: the archetypes, the hub's places, the promises. */
  readonly archetypes?: readonly string[];
  readonly hub?: readonly string[];
  readonly promises?: readonly string[];
  /**
   * A card, relic or habit no player fires in whole runs, by id, with why (P6: a card is done when a player fires it in
   * play): the fire census (`content.fire-census`) lists every other one as a fault.
   */
  readonly unfired?: Readonly<Record<string, string>>;
  /**
   * The cards an owner's kept row holds as built, by id, each with its row's id (ask delve A3-kept-verdict: LN80, "Struck
   * Lode stays as it is"): a band check that reads cards lists a fault on such a card apart, with the row, and fails only
   * on the others (bold/kept.ts). A row that is no kept row of this game holds nothing, and is a fault itself.
   */
  readonly kept?: Readonly<Record<string, string>>;
  /**
   * A core mechanic's floors overruled (`content.core-share`, row LN177), by the name its counts give it
   * (`CountDef.mechanic`), each with its reason: the share document's section 8 floors are the maintainer's proposal from
   * the reference's counts, and a game may set its own beside them. The check prints the floor and the reason.
   */
  readonly shareFloors?: Readonly<Record<string, { readonly strict?: number; readonly cards?: number; readonly relics?: number; readonly because: string }>>;
  /**
   * The cards and trophies a reader judges lean on or bear each core mechanic, by its name (the research's "wide":
   * leans and bears are a judgement, so they are listed beside the engine's count and fail nothing; DESIGN 3.5).
   */
  readonly leans?: Readonly<Record<string, readonly string[]>>;
  /**
   * The acts built by each phase's end, where the plan marks them (graph.ts `heldActs`): absent, the first act by the
   * join and every act by the integration. The whole-game test and the wiring check hold a stage to these acts.
   */
  readonly built?: Readonly<Partial<Record<"theme" | "act1" | "finish", number>>>;
};

export type Check = {
  readonly id: CheckId; // "bold.spike-proved"
  readonly rows: readonly RowId[]; // the ledger rows it holds
  /**
   * It holds every row of a game's own (scope `game:<id>`) whose holder names it: the registry adds them to `rows`. A
   * check for any game cannot list one game's rows (the harness names no game), and a row a game's note binds to it
   * (`yard note --bind`) would otherwise wait on a check nobody may write (the third game's T1, 2026-12-10).
   */
  readonly gameRows?: boolean;
  readonly level: CheckLevel;
  /** advisory: a census, a list and nothing else (3.2). */
  readonly cls: CheckClass;
  /** Which side of the line its failures fall on. Its class says how a finding is read and ordered, and holds nothing. */
  readonly side: Side;
  /** The certificate of the players (4.4): what a getting-good stage works for, and what opens the reference level (2.7). */
  readonly certificate?: true;
  /** The long measures it reads, and makes in line when they are not the tree's (harness/jobs/gate.ts makes them first). */
  readonly measures?: readonly MeasureId[];
  readonly stages: readonly StageId[];
  readonly on?: CheckOn;
  /** Its band, in targets.ts; never a literal here. */
  readonly target?: TargetId;
  readonly bill?: { readonly arms: number; readonly seeds: number; readonly interval: number };
  /** At least one. */
  readonly plants: readonly PlantId[];
  /** The fewest things it must examine. Under it the verdict is `fail`, whatever it found. */
  readonly least?: (plan: Plan) => number;
  /**
   * What a stage it gates writes or declares for it to read, in a sentence a seat can act on: the brief's gate section
   * prints it (brief/generate.ts). A gate whose input a stage must make (a file, a column, a field) and that does not say
   * so in the brief fails a round before the seat learns it; one that asks nothing of a game lacking the thing (a map,
   * a wiki) passes silently on a game that built it its own way. None for a check that reads only what the engine, the
   * harness or the loops make. It states no number (a brief restates none).
   */
  readonly needs?: string;
  /**
   * The records it reads. When one is not the tree's and cannot be made for it, the check is not run: its verdict is
   * "nothing examined", which is the harness's to mend and never the stage's defect.
   */
  readonly reads?: readonly RecordKind[];
  run(game: Game, ctx: Ctx): Promise<Verdict>;
};

export type VerdictState = "pass" | "fail" | "blind" | "undecided" | "untrusted";

/** What ran, and on what. A table without its stamps is not a result (3.1). */
export type Stamp = {
  readonly player: string;
  readonly difficulty: string;
  readonly acts: string;
  readonly seeds: string;
  readonly mechanicsHash: string;
  readonly contentHash: string;
  readonly commit: string;
  readonly load: number;
};

export type Fault = {
  readonly code: string;
  readonly path: string;
  readonly message: string;
  readonly row: RowId | null;
  readonly fix: string | null;
};

export type Verdict = {
  readonly check: CheckId;
  readonly state: VerdictState;
  readonly value?: number;
  readonly interval?: readonly [number, number];
  /** How many things it looked at (2.6). */
  readonly examined: number;
  readonly stamp: Stamp;
  readonly faults?: readonly Fault[];
  /** An advisory check's list; no reasons. */
  readonly entries?: readonly { readonly path: string }[];
  readonly evidence: string;
};

/** What a check is given beside the game. */
export type Ctx = {
  /** The game's id: "four-dollars", "anchor", "probe". */
  readonly gameId: string;
  readonly plan: Plan;
  /** The yard/ folder. */
  readonly root: string;
  /** The stamp the runner fills for this check: spread it into the verdict and change what the check knows better. */
  readonly stamp: Stamp;
  /** Worker threads a check may start for sims or the lab. */
  readonly workers: number;
  /** The plant this run is on, or null for the game itself. */
  readonly plant: PlantId | null;
  /** The stage whose gate this run reads (`yard check --stage`), or none: a check holding a stage's acts holds every act without one. */
  readonly stage?: StageId | null;
  /** The runs folder (`yard check --runs`, default `<root>/runs`): where a check that reads a stage's job result finds it. */
  readonly runs?: string;
};

/** A defect made on purpose that a check must catch (3.3). */
export type Plant = {
  readonly id: PlantId;
  /** The ledger rows whose correction it plants. */
  readonly rows: readonly RowId[];
  /** The defect, in a line. */
  readonly what: string;
  /** The planted input. A check that passes on it has not caught it. */
  make(game: Game, ctx: Ctx): Promise<{ readonly game: Game; readonly ctx: Ctx }>;
};
