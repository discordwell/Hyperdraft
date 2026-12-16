// Who runs in one round of a shape: the seats, by role, in the shape's order. The shape script runs them; the brief
// generator writes one brief a seat. A seat's name is its label in the workflow's journal, so names are unique in a
// round and never end like a retry (`-try2`), which `wf_revive.py` would read as another attempt.
//
// The sizes and lenses a stage asks for are DESIGN 2.2's (T2: five drafts and three judges, raised from two on 2026-12-08 after the owner called the first game's hook weak: the story is the one thing everything else is built on; T3: three drafts; A3:
// three set designs and the critics' lenses; T5: four model players and two first-timers; A7: challengers,
// breakers, first-timers). Every other stage takes its shape's default.

import { type Shape, type StageId, stageOf } from "../graph.ts";

export type Seat = {
  readonly role: string;
  readonly name: string;
  /** The brief's file name, without `.md`. A seat the shape fans out at run time (a unit, an author) shares one. */
  readonly brief: string;
  /** Its duty in roles.ts. */
  readonly duty: string;
  /** What it looks through, for a judge, a looker, a reviewer or a player. */
  readonly lens?: string;
  readonly model?: string;
  /** A template the shape fans out from an architect's or a contract's split. */
  readonly fanned?: boolean;
  /** The seat whose stage text it reads, when not its own: a critic reads the stage's words for its judges. */
  readonly text?: string;
};

export type Cast = Readonly<Record<string, readonly Seat[]>>;

/** Each shape's roles, in the order it runs them. */
export const ORDER: Readonly<Record<Shape, readonly string[]>> = {
  solo: ["solo"],
  several: ["draft", "judge", "synthesis", "referee", "fixer", "confirm"],
  build: ["architect", "unit", "integrator", "verifier", "fixer"],
  author: ["contract", "author", "integrator", "fixer"],
  "look-fix": ["looker", "fixer"],
  review: ["reviewer", "investigator", "fixer"],
  "tune-round": ["diagnosis", "refuter", "builder", "mid-check"],
  play: ["player", "triage", "fixer"],
  "art-batch": ["pilot", "batch", "looker", "finals"],
};

/** The model a premise attack runs on (DESIGN 2.5: "one agent on the strongest model"), and the judgment seats of the
 * judgment stages (JUDGMENT). Every other seat runs on the session's model. */
export const STRONGEST = "fable";

/**
 * L139: "the coordinating session and judgment stages run on the strongest model". The stages whose result is a
 * judgment (the story, the style, the mechanic) and the seats in them that judge: the judges, the synthesis (and the
 * revise that takes its place in a fix round) and the referee. Both of T6's referees found these seats on the
 * session's model (ask T6-strongest). The drafts stay blind and varied on their own models.
 */
export const JUDGMENT: { readonly stages: ReadonlySet<StageId>; readonly roles: ReadonlySet<string> } = {
  stages: new Set(["T2", "T6", "T3"]),
  roles: new Set(["judge", "synthesis", "referee"]),
};

const seat = (role: string, name: string, duty = role, over: Partial<Seat> = {}): Seat => ({ role, name, brief: name, duty, ...over });
const lensed = (role: string, duty: string, lenses: readonly (readonly [string, string])[]): Seat[] => lenses.map(([word, lens]) => seat(role, `${role}-${word}`, duty, { lens }));

/** Blind drafts: the last one by another model family. */
const drafts = (n: number): Seat[] => [...Array.from({ length: n - 1 }, (_, i) => seat("draft", `draft-${i + 1}`, "draft")), seat("draft", "draft-codex", "draft-codex")];

const JUDGES: readonly (readonly [string, string])[] = [
  ["rows", "the owner's rows this brief names, and the stage's checks"],
  ["buildable", "whether it can be built in this engine and proved by its checks"],
  ["bold", "whether it is bold: a big payoff with a steep cost of its own, nothing averaged down"],
];
const LOOKERS: readonly (readonly [string, string])[] = [
  ["rules", "the rules and the owner's rows: does it do what they say"],
  ["screen", "the screen at every size of the size grid: every control and every state shown"],
  ["first-timer", "a first-time player who has read nothing: what is unclear, what is hidden"],
];
const REVIEWERS: readonly (readonly [string, string])[] = [
  ["engine", "the engine and the rules"],
  ["content", "the content and its text"],
  ["client", "the client and the screens"],
  ["tests", "the tests: what they miss, and what passes without exercising the behaviour"],
];
const PLAYERS: readonly (readonly [string, string])[] = [
  ["model-a", "a model player with the engine's tools, playing to win"],
  ["model-b", "a model player with the engine's tools, playing to win"],
  ["model-c", "a model player with the engine's tools, playing to win"],
  ["model-d", "a model player with the engine's tools, playing to win"],
  ["first-timer-a", "a first-timer who has read only the front page"],
  ["first-timer-b", "a first-timer who has read only the front page"],
];
const ART_LOOKERS: readonly (readonly [string, string])[] = [
  ["faces", "faces and likeness: no two people share a face, every enemy and person has a picture of its own"],
  ["packet", "the style packet: palette, light and line as the packet says"],
  ["staging", "staging: facing, scale and who stands where"],
  ["size", "legible at size: each picture read at the size the screen shows it"],
  ["own", "its own game: a kind of look is anyone's, and nothing is taken that belongs to one game, its creatures, characters, textures, interface or names (the packet's list)"],
];

/** What DESIGN 2.2 asks of a stage beyond its shape's default. */
type Over = { drafts?: number; judges?: readonly (readonly [string, string])[]; players?: readonly (readonly [string, string])[]; contract?: boolean; authors?: readonly string[]; wire?: boolean };
const STAGE: Readonly<Record<StageId, Over>> = {
  T2: { drafts: 5 },
  // Five, raised from three on 2026-12-08 (the maintainer): the mechanic is the game, and three blind drafts from one
  // brief converge; a late note may give each seat a different scarce thing to start from.
  T3: { drafts: 5 },
  A3: {
    drafts: 3,
    judges: [
      ["sameness", "sameness: cards, relics and statuses that do one thing under two names"],
      ["bold", "bold: what could go off, and what is capped for no reason"],
      ["buildable", "buildable: what the engine can express and the checks can prove"],
      ["true-text", "true text: every card does what its text says, read from its effects"],
    ],
    contract: true,
  },
  A4: { authors: ["act-one", "act-two", "act-three"] },
  // The screens on content, and the later acts' screens: a wiring seat before the lookers (graph.ts), so the first look
  // sees the wired screens.
  G4: { wire: true },
  F1: { authors: ["act-two", "act-three"], wire: true },
  T5: { players: PLAYERS },
  A7: {
    players: [
      ["challenger", "the challenger: plays its own lines against the reference's, from the given build"],
      ["breaker-a", "a breaker: chases the most broken run, and says whether it felt like breaking the game a little or like solving it"],
      ["breaker-b", "a breaker: chases the most broken run, and says whether it felt like breaking the game a little or like solving it"],
      ["first-timer-a", "a first-timer who has read only the front page"],
      ["first-timer-b", "a first-timer who has read only the front page"],
    ],
  },
  F6: {
    players: [
      ["held-out-a", "a held-out expert: plays blind, and your results feed no change"],
      ["held-out-b", "a held-out expert: plays blind, and your results feed no change"],
    ],
  },
};

/**
 * The seats that mend a several round's referee findings of the gate's own words before the round returns (harness unit
 * HW, gap 3; shapes/several.js runs them only when the referee found such a finding): a fixer in the lane, and a second
 * reader who confirms each. Every several round has them, the revise, the critics' revision and the following round too.
 */
const GATE_FIX: Cast = { fixer: [seat("fixer", "fixer", "gate-fixer")], confirm: [seat("confirm", "confirm")] };

/** The full cast of a shape for a stage: its first round. */
function full(id: StageId, shape: Shape): Record<string, Seat[]> {
  const o = STAGE[id] ?? {};
  switch (shape) {
    case "solo":
      return { solo: [o.wire ? seat("solo", "wire", "wire") : seat("solo", "solo")] };
    case "several":
      return { draft: drafts(o.drafts ?? 3), judge: lensed("judge", "judge", o.judges ?? JUDGES), synthesis: [seat("synthesis", "synthesis")], referee: [seat("referee", "referee")], ...GATE_FIX };
    case "build":
      return { architect: [seat("architect", "architect")], unit: [seat("unit", "unit", "unit", { fanned: true })], integrator: [seat("integrator", "integrator")], verifier: [seat("verifier", "verifier")], fixer: [seat("fixer", "fixer")] };
    case "author":
      return {
        ...(o.contract ? { contract: [seat("contract", "contract")] } : {}),
        author: o.authors && !o.contract ? o.authors.map((a) => seat("author", `author-${a}`, "author", { lens: a.replace(/-/g, " ") })) : [seat("author", "author", "author", { fanned: true })],
        integrator: [seat("integrator", "integrator")],
        fixer: [seat("fixer", "fixer")],
      };
    case "look-fix":
      return { looker: lensed("looker", "looker", LOOKERS), fixer: [seat("fixer", "fixer")] };
    case "review":
      return { reviewer: lensed("reviewer", "reviewer", REVIEWERS), investigator: [seat("investigator", "investigator")], fixer: [seat("fixer", "fixer")] };
    case "tune-round":
      return { diagnosis: [seat("diagnosis", "diagnosis-a", "diagnosis"), seat("diagnosis", "diagnosis-b", "diagnosis")], refuter: [seat("refuter", "refuter")], builder: [seat("builder", "builder")], "mid-check": [seat("mid-check", "mid-check")] };
    case "play":
      return { player: lensed("player", "player", o.players ?? PLAYERS), triage: [seat("triage", "triage")], fixer: [seat("fixer", "fixer")] };
    case "art-batch":
      return { pilot: [seat("pilot", "pilot")], batch: [seat("batch", "batch")], looker: lensed("looker", "art-looker", ART_LOOKERS), finals: [seat("finals", "finals")] };
  }
}

/** The seats of one round. `role` is the round's role in state.json: "first", "fix", "premise", "redo", ... */
export function castOf(id: StageId, shape: Shape, role: string): Cast {
  const cast = seatsFor(id, shape, role);
  if (!JUDGMENT.stages.has(id)) return cast;
  return Object.fromEntries(Object.entries(cast).map(([r, seats]) => [r, seats.map((s) => (JUDGMENT.roles.has(s.role) ? { ...s, model: STRONGEST } : s))]));
}

function seatsFor(id: StageId, shape: Shape, role: string): Cast {
  const all = full(id, shape);
  if (role === "premise") return { solo: [seat("solo", "premise", "premise", { model: STRONGEST })] };
  if (shape === "art-batch" && role === "redo") return { batch: [seat("batch", "redo", "redo")], looker: all["looker"]!, finals: all["finals"]! };
  if (shape === "art-batch" && role === "amend-packet") return { ...all, pilot: [seat("pilot", "amend-packet", "amend-packet")] };
  if (shape === "several" && role === "new-drafts") return all;
  if (shape === "several" && role === "critics-revision") return { judge: all["judge"]!, synthesis: [seat("synthesis", "revise", "revise")], referee: all["referee"]!, ...GATE_FIX };
  // A panel that follows a stage the owner sent back (`yard back`) draws no drafts: its synthesis seat revises the
  // standing synthesis, and its critics, the judges' lenses seated after it, read the revision with the referee.
  if (shape === "several" && role === "following")
    return {
      synthesis: [seat("synthesis", "revise", "follow")],
      referee: [...all["judge"]!.map((j) => ({ ...j, role: "referee", name: j.name.replace(/^judge-/, "critic-"), brief: j.brief.replace(/^judge-/, "critic-"), duty: "critic", text: "judge" })), ...all["referee"]!],
      ...GATE_FIX,
    };
  if (shape === "build" && role === "gap-briefs") return { ...all, architect: [seat("architect", "gap-briefs", "gap-briefs")] };
  // A following round of any other shape mends its own last result (LN384): the fix seats, never the first round's.
  const fixing = role === "band" || role === "harness-fix" || role === "following" || (stageOf(id).fix.includes(role) && role !== "look-fix");
  if (!fixing) return all;
  const fix = seat(ORDER[shape][0]!, "fix", role === "harness-fix" ? "harness-fix" : role === "following" ? "mend" : "fix");
  switch (shape) {
    case "several":
      return { synthesis: [seat("synthesis", "revise", "revise")], referee: all["referee"]!, ...GATE_FIX };
    case "build":
      return { unit: [{ ...fix, role: "unit" }], verifier: all["verifier"]!, fixer: all["fixer"]! };
    case "author":
      return { author: [{ ...fix, role: "author" }], integrator: all["integrator"]!, fixer: all["fixer"]! };
    case "review":
    case "play":
      return { fixer: [{ ...fix, role: "fixer" }] };
    case "solo":
      return { solo: [{ ...fix, role: "solo" }] };
    default:
      return all;
  }
}

/** Every seat of a cast, in the shape's order. */
export const seatsOf = (shape: Shape, cast: Cast): readonly Seat[] => ORDER[shape].flatMap((r) => cast[r] ?? []);

/** The launch line's `agents`: role to [{ role, name, brief, as?, model? }], what a shape script reads. */
export function agentsOf(shape: Shape, cast: Cast): Record<string, { role: string; name: string; brief: string; model?: string }[]> {
  const out: Record<string, { role: string; name: string; brief: string; model?: string }[]> = {};
  for (const r of ORDER[shape]) {
    const seats = cast[r];
    if (!seats?.length) continue;
    out[r] = seats.map((s) => ({ role: s.role, name: s.name, brief: s.brief, ...(s.model ? { model: s.model } : {}) }));
  }
  return out;
}

/** The work of a round by its role: run/state.ts's, the one the runner gives the round. */
export { workFor as workOf } from "../run/state.ts";
