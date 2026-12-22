// BUILD.md N3: a generated brief names targets and ledger rows and restates no number. It opens with worker.md's
// first line and carries the late-notes lines. Every stage's briefs are generated here from the real ledger, the
// real targets and the real registry, for every round a stage can run.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Shape, STAGES, type Stage } from "../../graph.ts";
import { TARGETS } from "../../targets.ts";

const HARNESS_DIR = fileURLToPath(new URL("../..", import.meta.url));
import { DEFAULT_PLAN } from "../../run/bill.ts";
import { initState, nextRound, Tx } from "../../run/state.ts";
import { castOf, seatsOf, workOf } from "../cast.ts";
import { type BriefIndex, briefIndex, briefText, numbersIn, writeBriefs } from "../generate.ts";
import { homeRelative } from "../worker.ts";
import { gameScratch, seatScratch } from "../../run/scratch.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const AGENT_WORK = new Set(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);
const scratch = testDir("yard-n3-briefs-");
const worker = join(scratch, "poteto-mode");
const dir = join(scratch, "runs", "four-dollars");
let index: BriefIndex;

beforeAll(async () => {
  mkdirSync(worker, { recursive: true });
  writeFileSync(join(worker, "worker.md"), "You are working for the operator.\n");
  mkdirSync(dir, { recursive: true });
  index = await briefIndex();
}, 60_000);
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** Every round a stage can run, with the work run/state.ts gives it: [round role, part, shape]. */
const ROLES = ["first", "fix", "premise", "again", "following"];
function rounds(g: Stage): [string, number, Shape][] {
  return [...new Set(ROLES)].flatMap((role) => workOf(g.id, role).flatMap((w, part) => (AGENT_WORK.has(w) ? [[role, part, w as Shape] as [string, number, Shape]] : [])));
}

function everyBrief(): { readonly where: string; readonly text: string }[] {
  const out: { where: string; text: string }[] = [];
  for (const g of STAGES)
    for (const [role, part, shape] of rounds(g)) {
      const cast = castOf(g.id, shape, role);
      for (const seat of seatsOf(shape, cast))
        out.push({ where: `${g.id} ${role} p${part} ${shape} ${seat.name}`, text: briefText({ game: "four-dollars", dir, id: g.id, round: role === "first" ? 1 : 2, part, role, shape, index, worker }, cast, seat) });
    }
  return out;
}

describe("every brief of every stage", () => {
  let briefs: { readonly where: string; readonly text: string }[] = [];
  beforeAll(() => {
    briefs = everyBrief();
  });

  it("is generated for every seat of every round a stage can run", () => {
    expect(briefs.length).toBeGreaterThan(300);
  });

  it("opens with worker.md's first line", () => {
    // The brief writes the folder under the home folder as `~` (worker.ts homeRelative), wherever the temp folder is.
    for (const b of briefs) expect(b.text.split("\n")[0], b.where).toBe(`Read ${homeRelative(worker)}/worker.md before anything else.`);
  });

  it("restates no number", () => {
    const bad = briefs.map((b) => ({ where: b.where, numbers: numbersIn(b.text) })).filter((b) => b.numbers.length > 0);
    expect(bad).toEqual([]);
  });

  it("carries the late-notes lines: read before starting, at each append to the notes, before finishing; list each row as taken or not mine", () => {
    for (const b of briefs) {
      const flat = b.text.replace(/\s+/g, " ");
      expect(flat, b.where).toContain("Read `run/late-notes.md` before you start, at each append to your notes file, and before you finish.");
      expect(flat, b.where).toContain("Its rows outrank this brief where the two differ.");
      expect(flat, b.where).toContain("list every row id in it as `taken` (say how) or `not mine` (say why)");
      expect(flat, b.where).toMatch(/`late_notes`: every row id in `run\/late-notes\.md`, each `taken` \(and how\) or `not mine` \(and why\)/);
    }
  });

  // BRIEF 5.89: what holds the stage's work is one question; its checks are what its landing is read for.
  it("says the one thing that holds its stage's work, and that everything else advises", () => {
    for (const b of briefs) {
      expect(b.text, b.where).toContain("One thing holds this stage's work off the trunk: a game that cannot be played through");
      expect(b.text, b.where).toContain("`pnpm yard playable --game four-dollars`");
    }
  });

  it("names its stage's registered checks and the targets they read, never their numbers", () => {
    let named = 0;
    for (const g of STAGES) {
      const checks = index.checks[g.id] ?? [];
      const targets = [...new Set(checks.flatMap((c) => (c.target ? [c.target] : [])))];
      for (const b of briefs.filter((x) => x.where.startsWith(`${g.id} `))) {
        for (const c of checks) expect(b.text, b.where).toContain(`\`${c.id}\``);
        for (const t of targets) expect(b.text, b.where).toContain(`\`${t}\``);
        named += targets.length;
      }
    }
    expect(named).toBeGreaterThan(0);
    const fight = briefs.find((b) => b.where.startsWith("G4 first p1 look-fix looker-screen"))!;
    expect(fight.text).toContain("`screen.words-at-rest-fight` (owner, gate)");
    expect(numbersIn(fight.text)).not.toContain(String(TARGETS["screen.words-at-rest-fight"].value));
  });

  // The HN check (2026-12-10): the proposal gate read twelve columns of `run/changes.tsv` that no brief named, and a game
  // that drew its map without the shell's attributes left the golden rule of a branching map unchecked. A check says what
  // it reads of the game's work (`Check.needs`), and every brief of every stage it gates says it.
  it("says what each of its stage's checks reads that the game's work makes", () => {
    let said = 0;
    for (const g of STAGES)
      for (const c of (index.checks[g.id] ?? []).filter((x) => typeof x.needs === "string"))
        for (const b of briefs.filter((x) => x.where.startsWith(`${g.id} `))) {
          expect(b.text.replace(/\s+/g, " "), `${b.where} ${c.id}`).toContain(`\`${c.id}\`: ${c.needs!.replaceAll("<game>", "four-dollars")}`);
          said++;
        }
    for (const id of ["balance.proposal-gate", "screen.map-shows-ahead", "screen.intro-pictured", "content.fire-census"]) expect(Object.values(index.checks).flat().find((c) => c.id === id)?.needs, id).toEqual(expect.any(String));
    expect(said).toBeGreaterThan(0);
  });

  it("names the ledger rows bound to its stage by a check or an edge", () => {
    // A row of another game is in no brief of this one (the third game's first check-held rows, 2026-12-10: the test
    // asked the first game's briefs for them, and every stage end's loop failed on it).
    const mine = (scope: string) => scope === "every-game" || scope === "game:four-dollars";
    let others = 0;
    for (const r of index.rows) {
      const h = r.holder;
      const stages = h.kind === "edge" ? [h.from, h.to] : h.kind === "check" ? STAGES.filter((g) => (index.checks[g.id] ?? []).some((c) => c.id === h.id)).map((g) => g.id) : [];
      for (const s of stages)
        for (const b of briefs.filter((x) => x.where.startsWith(`${s} `))) {
          if (mine(r.scope)) expect(b.text, `${b.where} ${r.id}`).toContain(`\`${r.id}\``);
          else {
            others++;
            expect(b.text, `${b.where} ${r.id}`).not.toContain(`\`${r.id}\``);
          }
        }
    }
    expect(others, "a check-held row of another game, so the other half is tested").toBeGreaterThan(0);
    const t3 = briefs.find((b) => b.where.startsWith("T3 first"))!;
    expect(t3.text).toContain("`L13-story` (instruction, kept; held by the edge `T2` to `T3`)");
  });

  // HM (2026-12-10): two games' outside-model drafts shared the session's scratch folder and read each other's exit
  // file. Every brief, so every stage text a later unit writes, names the command that prints the seat's own folder.
  it("names its seat's own scratch folder, by game, stage, round, part and seat, and says every scratch file goes there", () => {
    for (const g of STAGES)
      for (const [role, part, shape] of rounds(g)) {
        const cast = castOf(g.id, shape, role);
        for (const seat of seatsOf(shape, cast)) {
          const round = role === "first" ? 1 : 2;
          const text = briefText({ game: "four-dollars", dir, id: g.id, round, part, role, shape, index, worker }, cast, seat).replace(/\s+/g, " ");
          const where = `${g.id} ${role} p${part} ${seat.name}`;
          expect(text, where).toContain(`\`pnpm yard stage scratch ${g.id} --game four-dollars --round r${round} --part p${part} --seat ${seat.fanned ? "<your name>" : seat.name}\` prints it`);
          expect(text, where).toContain("Every scratch file you write goes there and nowhere else");
        }
      }
  });

  it("says where a fanned seat finds its name, its paths and its report", () => {
    const unit = briefs.find((b) => b.where.endsWith("build unit"))!;
    expect(unit.text).toContain("You are a `unit` named on your prompt's second line, after `as`, the unit of stage");
    expect(unit.text).toContain("<your name>.md");
  });
});

describe("the work of a round", () => {
  it("is what run/state.ts gives a round of that role, for every stage (the briefs read state.ts's own workFor)", () => {
    const s = initState({ game: "x", theme: "x", stops: [], harness: "N3", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-07T00:00:00.000Z" }, "2026-12-07T00:00:00.000Z");
    for (const g of STAGES)
      for (const role of [...ROLES, "get-good", "tune", "step-back", "bold-lens", "after-halt"]) {
        nextRound(s, new Tx("2026-12-07T00:00:00.000Z"), g.id, role, "a test");
        expect(workOf(g.id, role), `${g.id} ${role}`).toEqual(s.stages[g.id]!.work);
      }
  });
});

// The referee of the stage texts (asks 4 and 10, 2026-12-08). G4's work was the look-fix shape alone: its fixer wired the
// art after the first look, so a gate passed in that round ended the stage with the wired screens seen by no looker; F1's
// last part was the same. And A3's fix rounds ran the author shape's fix seat, though the design gives them critics
// and a revision, whose cast and texts were never launched.
describe("the seats the graph gives the screens and the pool", () => {
  it("a wiring seat runs before the lookers of the screens on content and of the later acts", () => {
    for (const [id, part] of [["G4", 0], ["F1", 2]] as const) {
      const work = workOf(id, "first");
      expect(work.slice(part, part + 2), id).toEqual(["solo", "look-fix"]);
      const seats = seatsOf("solo", castOf(id, "solo", "first"));
      expect(seats.map((x) => [x.name, x.duty]), id).toEqual([["wire", "wire"]]);
      const brief = briefText({ game: "four-dollars", dir, id, round: 1, part, role: "first", shape: "solo", index, worker }, castOf(id, "solo", "first"), seats[0]!);
      expect(brief, id).toContain("You wire the round's screens before any looker sees them");
      expect(brief, id).toContain(id === "G4" ? "## Screens on content: the wiring" : "**The wiring**: `yard/harness/stages/G4.wire.md`");
    }
    // A fix round runs the fixer alone: no wiring seat, and no lookers.
    expect(workOf("G4", "fix")).toEqual(["look-fix"]);
    expect(seatsOf("look-fix", castOf("G4", "look-fix", "fix")).map((x) => `${x.role}:${x.duty}`)).toEqual(["fixer:fix"]);
    // Any other stage's solo seat is still `solo`.
    expect(seatsOf("solo", castOf("G5", "solo", "first")).map((x) => x.name)).toEqual(["solo"]);
  });

  // Ask A1-client-follows (2026-12-12): the second game's rules stage learnt at its end that its client could not play
  // the game it had made, and a note widened its lane by hand. A stage the client follows says so from its first round.
  it("a stage the client follows names the client's folder in its paths and has a unit bring the client along", () => {
    const brief = (id: "A1" | "A3", game: string) => {
      const seat = seatsOf("build", castOf(id, id === "A1" ? "build" : "author", "first"))[0]!;
      return briefText({ game, dir, id, round: 1, part: id === "A1" ? 0 : 1, role: "first", shape: id === "A1" ? "build" : "author", index, worker }, castOf(id, id === "A1" ? "build" : "author", "first"), seat).replace(/\s+/g, " ");
    };
    const a1 = brief("A1", "stub-frame");
    expect(a1).toContain("## The game's client");
    expect(a1).toContain("its lane holds the client's folder, `yard/games/stub-frame/client/`, beside its own paths. One unit of the round brings the client to the new view with the shell's own parts");
    expect(a1).toContain("and the game's client in `yard/games/stub-frame/client/`");
    expect(a1).toContain("The stage's end builds the client and plays it: a page your rules leave with no way on holds the stage off the trunk.");
    // Not for a stage the client does not follow, nor for a client that is an app of its own (the first game's).
    expect(brief("A3", "stub-frame")).not.toContain("## The game's client");
    expect(brief("A1", "four-dollars")).not.toContain("## The game's client");
  });

  // Ask A3-pool-draws (2026-12-18): the second game's pool added members its client draws by hand, its gate read every
  // card's pages, and its lane could not write the client. Where the client is the game's own, the pool holds it and is
  // told to draw what it adds; the screen's look stays the screen stages'.
  it("the pool names the client's folder in its paths and draws what it adds, where the client is the game's own", () => {
    const pool = (game: string) => {
      const cast = castOf("A3", "author", "first");
      const seat = seatsOf("author", cast)[0]!;
      return briefText({ game, dir, id: "A3", round: 1, part: 1, role: "first", shape: "author", index, worker }, cast, seat).replace(/\s+/g, " ");
    };
    const drawn = pool("stub-frame");
    expect(drawn).toContain("and the game's client in `yard/games/stub-frame/client/`");
    expect(drawn).toContain("since this game's client draws its cards by hand in `yard/games/stub-frame/client/`, which this stage holds, the card's own drawing there");
    expect(drawn).not.toContain("and no change to the client");
    expect(drawn).not.toContain("## The game's client");
    // The scaffold's own client (a test game's) is no game's to write; a client that is an app of its own is not drawn so.
    for (const game of ["stub", "four-dollars"]) {
      const other = pool(game);
      expect(other, game).toContain("one a card, and no change to the client.");
      expect(other, game).not.toContain("and the game's client in");
    }
  });

  // BRIEF 5.89: a fix round mends what a person cannot get past, so it draws no drafts and no critics.
  it("a fix round of a panel is a revision and its referee, and of the pool one author, its integrator and a fixer", () => {
    expect(workOf("A3", "fix")).toEqual(["author"]);
    expect(seatsOf("author", castOf("A3", "author", "fix")).map((x) => x.duty)).toEqual(["fix", "integrator", "fixer"]);
    const cast = castOf("A3", "several", "fix");
    const seats = seatsOf("several", cast);
    // The fixer and the second reader take the referee's findings of the gate's words in the round (harness unit HW).
    expect(seats.map((x) => x.name)).toEqual(["revise", "referee", "fixer", "confirm"]);
    const revise = briefText({ game: "four-dollars", dir, id: "A3", round: 2, part: 0, role: "fix", shape: "several", index, worker }, cast, seats.find((x) => x.name === "revise")!);
    expect(revise).toContain("## The pool, revised");
    expect(revise).toContain("No author follows you");
    expect(workOf("A4", "fix")).toEqual(["author"]);
  });
});

describe("restating a number is caught", () => {
  it("numbersIn finds a target's number, a percentage and a section number, and passes identifiers and paths", () => {
    expect(numbersIn("Hold words at rest to 30 on the fight screen")).toEqual(["30"]);
    expect(numbersIn("win 25% of runs (DESIGN 5.2)")).toEqual(["25", "5.2"]);
    expect(numbersIn("`T1` `L13-story` `r2` `run/notes/T1-r1p0-architect.md` `slots.sim-workers` ~/x/pstack/0.9.147/y Act 1, Acts 2 and 3")).toEqual([]);
  });

  it("a bound row whose rule holds a number, and a target whose line of what it measures holds one, are named by id only", () => {
    // L6 ("A card reward offers 3 or 4 cards") and L53 wait on checks not yet registered; bound, they reach briefs.
    const L6 = index.rows.find((r) => r.id === "L6")!;
    const toy: BriefIndex = {
      ...index,
      checks: { ...index.checks, A3: [{ id: "content.owner-numbers", cls: "gate", target: "toy.reward", rows: ["L6"] }] },
      targets: { ...index.targets, "toy.reward": { source: "owner", cls: "gate", what: "Cards a reward offers, 3 or 4" } },
      rows: [...index.rows.filter((r) => r.id !== "L6"), { ...L6, holder: { kind: "check", id: "content.owner-numbers" } }],
    };
    const cast = castOf("A3", "author", "first");
    const seat = seatsOf("author", cast)[0]!;
    const text = briefText({ game: "four-dollars", dir, id: "A3", round: 1, part: 1, role: "first", shape: "author", index: toy, worker }, cast, seat);
    expect(text).toContain("`L6` (owner-number, kept; held by the check `content.owner-numbers`): its rule names a number: read it in `yard/harness/ledger/rows.json`.");
    expect(text).toContain("- `toy.reward` (owner, gate)\n");
    expect(numbersIn(text)).toEqual([]);
  });

  it("a stage text that restates a target's number makes the brief restate it", () => {
    const h = join(scratch, "harness-plant");
    mkdirSync(join(h, "stages"), { recursive: true });
    cpSync(join(import.meta.dirname, "..", "..", "head.md"), join(h, "head.md"));
    writeFileSync(join(h, "stages", "G4.looker-screen.md"), `Hold words at rest to ${TARGETS["screen.words-at-rest-fight"].value} on the fight screen.\n`);
    const cast = castOf("G4", "look-fix", "first");
    const seat = seatsOf("look-fix", cast).find((s) => s.name === "looker-screen")!;
    const text = briefText({ game: "four-dollars", dir, id: "G4", round: 1, part: 0, role: "first", shape: "look-fix", index, worker, harness: h }, cast, seat);
    expect(text).toContain("Hold words at rest to");
    expect(numbersIn(text)).toEqual([String(TARGETS["screen.words-at-rest-fight"].value)]);
  });
});

// The integrator's plant (wave 3a): a brief that wrote worker.md's folder as it is passed every test above, whose
// worker.md lives in the temp folder. On a real machine it lives under the home folder, and briefs are tracked.
describe("a brief, which git tracks", () => {
  it("names worker.md under the home folder as ~, so no account name reaches the repository", () => {
    const inHome = join(homedir(), ".claude", "plugins", "cache", "market", "pstack", "1.0.0", "skills", "poteto-mode");
    const cast = castOf("T2", "several", "first");
    const seat = seatsOf("several", cast)[0]!;
    const text = briefText({ game: "four-dollars", dir, id: "T2", round: 1, part: 0, role: "first", shape: "several", index, worker: inHome }, cast, seat);
    expect(text.split("\n")[0]).toBe("Read ~/.claude/plugins/cache/market/pstack/1.0.0/skills/poteto-mode/worker.md before anything else.");
    expect(text).not.toContain(homedir());
  });
});

describe("writing a round's briefs", () => {
  it("writes one brief a seat and returns the launch line's agents; run twice, the same bytes", () => {
    const input = { game: "four-dollars", dir, id: "T2", round: 1, part: 0, role: "first", shape: "several" as const, index, worker };
    const a = writeBriefs(input);
    const bytes = a.files.map((f) => readFileSync(join(dir, f), "utf8"));
    const b = writeBriefs(input);
    expect(b.files).toEqual(a.files);
    expect(b.files.map((f) => readFileSync(join(dir, f), "utf8"))).toEqual(bytes);
    expect(a.files).toEqual(["draft-1", "draft-2", "draft-3", "draft-4", "draft-codex", "judge-rows", "judge-buildable", "judge-bold", "synthesis", "referee", "fixer", "confirm"].map((n) => `briefs/T2/r1/p0/${n}.md`));
    expect(Object.keys(a.agents)).toEqual(["draft", "judge", "synthesis", "referee", "fixer", "confirm"]);
  });

  it("asks the referee to mark each finding of the stage's words, of tuning or of the owner's readings, and no other seat", () => {
    // Regression (HS check, 2026-12-11): the runner read `of` on a referee's findings, and neither its brief nor the
    // shapes' result schema let it write one, so the lists were never apart.
    const a = writeBriefs({ game: "four-dollars", dir, id: "T2", round: 1, part: 0, role: "first", shape: "several" as const, index, worker });
    const text = (n: string) => readFileSync(join(dir, `briefs/T2/r1/p0/${n}.md`), "utf8");
    // Harness unit HW, gap 3: and of the owner's readings, and the stage a finding of tuning is for.
    expect(text("referee")).toContain('and `of`: "gate" when it fails the stage\'s own words (a fixer mends it in this round, and a second reader confirms it), "tuning" when it is data for a later stage, with that stage\'s id in `stage`');
    expect(text("referee")).toContain('or "owner" for each reading of an owner row he should see before it is built');
    expect(text("judge-rows")).not.toContain("`of`");
    // The fixer's and the second reader's briefs carry their whole task: no "no stage text" placeholder.
    expect(text("fixer")).toContain("The referee found faults against the stage's own words");
    expect(text("fixer")).not.toContain("No stage text exists yet");
    expect(text("confirm")).toContain("You are the second reader.");
    expect(a.files.length).toBeGreaterThan(0);
    expect(readFileSync(join(HARNESS_DIR, "brief", "common.js"), "utf8")).toContain("ask: STRS, of: { type: 'string', enum: ['gate', 'tuning', 'owner'] }, stage: STR }");
  });

  it("makes each named seat's scratch folder with its brief, the folder its brief's command prints", () => {
    const game = `hm-scratch-${process.pid}`;
    const root = gameScratch(null, game);
    try {
      writeBriefs({ game, dir, id: "T2", round: 1, part: 0, role: "first", shape: "several", index, worker, repo: null });
      for (const seat of ["draft-1", "draft-codex", "synthesis", "referee"]) {
        const folder = seatScratch(null, { game, stage: "T2", round: 1, part: 0, seat });
        expect(folder.startsWith(`${root}/`)).toBe(true);
        expect(existsSync(folder), seat).toBe(true);
      }
    } finally {
      rmSync(join(root, ".."), { recursive: true, force: true });
    }
  });
});
