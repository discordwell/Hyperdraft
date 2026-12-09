// The checker's dry run of every stage after the first stop, on a fixture game made by `yard new` in a scratch clone.
// The runner (`advance`), the briefs, the jobs' bills, the lanes, the checkpoints and every stage end are real. The
// workflows are stubs whose agents write the files each stage's text tells them to write. Gates are read twice: by
// advance against a scripted registry that passes (so the walk goes on), and by the real registry in the lane
// (`yard check --stage X`), recorded per stage. Stage-end loops are stubs (lanes.json), so an end is the guard.
//
//   GIT_CONFIG_GLOBAL=... node drive.ts <dry folder> [setup|walk]

import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const D = process.argv[2]!;
const mode = process.argv[3] ?? "walk";
const REPO = join(D, "repo");
const Y = join(REPO, "yard");
const H = join(Y, "harness");
const GAME = "wick";
const RUNS = join(Y, "runs");
const RUN = join(RUNS, GAME);
const LOG = join(D, "walk.log");
const imp = (p: string) => import(pathToFileURL(join(H, p)).href);

const log = (s: string) => {
  appendFileSync(LOG, `${s}\n`);
  console.log(s);
};

const START = Date.parse("2026-12-09T00:00:00.000Z");
let hours = 0;
const now = () => new Date(START + hours * 3_600_000).toISOString();

const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8" });

function write(root: string, path: string, text: string | Buffer): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
import { crc32, deflateSync } from "node:zlib";
/** A 4x4 PNG of one colour: each final its own bytes, so no two share a built file. */
function png(r: number, g2: number, b: number): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(4, 0);
  ihdr.writeUInt32BE(4, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), ...Array.from({ length: 4 }, () => Buffer.from([r, g2, b]))]);
  const raw = Buffer.concat(Array.from({ length: 4 }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
/** The finals of the fixture's one act, by the art catalog's names (the HD check's walk). */
const FINAL_NAMES = ["char.hero.idle", "char.scaffold_dummy.idle", "card.scaffold_strike", "card.scaffold_guard", "card.scaffold_brace", "bg.case.scaffold_first", "bg.case.scaffold_pair", "bg.case.scaffold_last"];
const finalsOf = (names: readonly string[]) => Object.fromEntries(names.map((n) => [`art-runs/yard-${GAME}/final/print/${n}.png`, png(40 + FINAL_NAMES.indexOf(n) * 20, 90, 160)]));
/** The template's art table with every final named, as G4.wire.md says. */
const wiredArt = (tag: string) =>
  `${tag}${readFileSync(join(H, "scaffold/client/art.tsx"), "utf8")
    .replace("const FINALS: Readonly<Record<string, string>> = {};", `const FINALS: Readonly<Record<string, string>> = {\n${FINAL_NAMES.map((n) => `  ${JSON.stringify(n)}: new URL("../../../../art-runs/yard-wick/final/print/${n}.png", import.meta.url).href,`).join("\n")}\n};`)
    .replace("const HERO_ART: string | null = null;", 'const HERO_ART: string | null = "hero";')}`;
/** The game's own intro, from its story's opening (G4.wire.md, since HE). */
const INTRO_TS = `import type { Intro } from "../../../packages/shell/src/game.ts";\n\nexport const INTRO: Intro = {\n  lines: ["You are Ada, the last lamplighter of the harbour.", "Walk the grid row by row before the wind takes the wicks. Beat what you meet, and win the last fight at the bottom to light the beacon."],\n  who: "Ada, the last lamplighter of the harbour",\n  doing: "walking the grid to win the last fight and light the beacon",\n};\n`;
const g = `yard/games/${GAME}`;
const art = `art-runs/yard-${GAME}`;

/** What each stage's text tells its agents to write, by stage and part (paths from the repository root). */
function workOf(stage: string, round: number, part: number, work: string): Record<string, string | Buffer> {
  const tag = `// ${stage} r${round} p${part} ${work}\n`;
  const W: Record<string, Record<string, string | Buffer>> = {
    A1: {
      [`${g}/bible/rules.json`]: JSON.stringify({ rules: [{ id: "r1", text: "A rule.", kind: "turn", examples: ["e1"] }] }),
      [`${g}/examples/index.ts`]: `${tag}export const examples = [];\n`,
      [`${g}/test/rules.test.ts`]: tag,
      [`${g}/mechanics/defining.ts`]: tag,
      [`yard/packages/core/src/dry-a1-engine.ts`]: tag,
    },
    A2: { [`${g}/test/pilot.test.ts`]: tag, [`${g}/players/run-policy.json`]: "{}\n", [`${g}/players/fit/split.json`]: "{}\n", [`yard/packages/sim/src/dry-a2-leaf.ts`]: tag, [`${g}/mechanics/search.ts`]: tag },
    A3: work === "several" ? {} : { [`${g}/content/cards.ts`]: tag, [`${g}/content/relics.ts`]: tag, [`${g}/content/statuses.ts`]: tag },
    A4: { [`${g}/content/act1.ts`]: tag, [`${g}/content/act2.ts`]: tag, [`${g}/content/act3.ts`]: tag, [`${g}/content/story.ts`]: tag, [`${g}/test/encounters.test.ts`]: tag },
    A5: { [`${g}/players/strategy.json`]: "{}\n", [`yard/packages/sim/src/dry-a5-drafter.ts`]: tag },
    A6: { [`${g}/content/cards.ts`]: `${tag}// tuned\n` },
    A7: { [`${g}/test/defect-a7.test.ts`]: tag },
    G1: {
      [`${g}/style/packet-print.md`]: "# packet\n",
      [`${g}/art/tables.ts`]: tag,
      [`${g}/art/subjects/cards.json`]: "[]\n",
      [`${g}/art/subjects/relics.json`]: "[]\n",
      [`${g}/style/poses.json`]: "{}\n",
      [`${art}/catalog/print/sheets.json`]: "[]\n",
      [`${art}/catalog/print/jobs.json`]: "[]\n",
      [`${art}/final/print/manifest.json`]: "{}\n",
      ...finalsOf(FINAL_NAMES.slice(0, 5)),
      [`${art}/final/print/screens/fight-1024x768.png`]: PNG,
      [`${art}/final/print/screens/masks/fight-1024x768.png`]: PNG,
    },
    G2: { [`${g}/client/facts.tsx`]: `${tag}${readFileSync(join(H, "scaffold/client/facts.tsx"), "utf8")}`, [`${g}/client/index.tsx`]: `${tag}${readFileSync(join(H, "scaffold/client/index.tsx"), "utf8")}` },
    G3: { [`${g}/art/amendments.json`]: "{}\n", [`${g}/art/tables.ts`]: `${tag}// staged\n`, ...finalsOf(FINAL_NAMES.slice(5)), [`${art}/final/print/screens/place-1440x900.png`]: PNG, [`${art}/final/print/screens/masks/place-1440x900.png`]: PNG },
    G4: { [`${g}/client/art.tsx`]: wiredArt(tag), [`${g}/client/facts.tsx`]: `${tag}// wired\n${readFileSync(join(H, "scaffold/client/facts.tsx"), "utf8")}`, [`${g}/client/intro.ts`]: INTRO_TS },
    G5: { [`${g}/audio/table.ts`]: tag, [`${g}/audio/beds/README.md`]: "beds\n" },
    W1: { [`${g}/wiki/index.ts`]: tag, [`${g}/wiki/glossary.json`]: "{}\n", [`${g}/wiki/front.md`]: "front\n" },
    J1: { [`${g}/test/join.test.ts`]: tag },
    F1:
      work === "author"
        ? { [`${g}/content/act2.ts`]: `${tag}// staged\n`, [`${g}/content/act3.ts`]: `${tag}// staged\n` }
        : work === "art-batch"
          ? { [`${g}/art/tables.ts`]: `${tag}// later acts\n`, [`${art}/final/print/screens/boss3-1440x900.png`]: PNG }
          : { [`${g}/client/art.tsx`]: `${wiredArt(tag)}// later acts\n` },
    F2: { [`${g}/players/strategy.json`]: `{"later": true}\n` },
    F3: { [`${g}/content/cards.ts`]: `${tag}// final\n` },
    F4: work === "solo" ? { [`${g}/variants/bolder.ts`]: tag, [`${g}/content/index.ts`]: `${readFileSync(join(H, "scaffold/content/index.ts"), "utf8")}${tag}` } : {},
    F5: { [`${g}/wiki/front.md`]: "front, final\n", [`yard/packages/wiki/src/dry-f5.ts`]: tag },
    F6: { [`${g}/test/integration.test.ts`]: tag },
    F7: {},
  };
  return W[stage] ?? {};
}

const probeLog = join(D, "gates.jsonl");
const jobLog = join(D, "jobs.jsonl");

/** One real step in a lane, logged with its exit, time and last lines. */
function realStep(cwd: string, what: string, cmd: string, args: readonly string[]): number | null {
  const t0 = Date.now();
  const r = spawnSync(cmd, [...args], { cwd, encoding: "utf8", timeout: 1_800_000, env: { ...process.env, YARD_GFX_PORT: "4872" } });
  const tail = `${r.stdout}${r.stderr}`.trim().split("\n").slice(-3).join(" | ").slice(0, 400);
  log(`    REAL ${what}: exit ${r.status}${r.signal ? ` ${r.signal}` : ""} in ${Math.round((Date.now() - t0) / 1000)} s; ${tail}`);
  appendFileSync(join(D, "real.jsonl"), `${JSON.stringify({ what, code: r.status, ms: Date.now() - t0, out: `${r.stdout}${r.stderr}`.slice(-8000) })}\n`);
  return r.status;
}

function realWork(y: string, stage: string): void {
  realStep(y, `${stage} install`, "pnpm", ["install", "--frozen-lockfile", "--offline"]);
  realStep(y, `${stage} gfx`, process.execPath, ["loops/gfx.ts", "--game", GAME]);
  realStep(y, `${stage} gfx:input`, process.execPath, ["loops/gfx-input.ts", "--game", GAME]);
  if (stage === "J1" || stage === "F6") realStep(y, `${stage} full`, process.execPath, ["loops/full.ts", "--game", GAME, "--stage", stage]);
  realStep(y, `${stage} readers first-look`, process.execPath, ["harness/readers/stage.ts", "--game", GAME]);
  realStep(y, `${stage} readers intro`, process.execPath, ["harness/readers/stage.ts", "--game", GAME, "--question", "intro"]);
  if (stage === "F6") realStep(y, `${stage} status --for final`, process.execPath, ["harness/bin/yard.ts", "status", "--for", "final", "--game", GAME]);
}

async function main(): Promise<void> {
  const { advance } = await imp("cmd/advance.ts");
  const { readState, writeState, Tx, leaveStop } = await imp("run/state.ts");
  const { appendJournal } = await imp("run/journal.ts");
  const { appendDecisions } = await imp("run/decisions.ts");
  const { whereStage } = await imp("run/stage.ts");
  const { STAGES } = await imp("graph.ts");
  const { scriptedHarness } = await imp("test/dryrun/registry.ts");
  const { readLateNotes } = await imp("brief/late-notes.ts");

  if (mode === "setup") {
    const { newGame } = await imp("cmd/new.ts");
    const { recordedJudge } = await imp("intake/judge.ts");
    const { testVolume, GiB } = await imp("run/disk.ts");
    const THEME = "A lamplighter's long night, told as a deckbuilder of wicks and wind.";
    const READING = {
      restate: ["A deckbuilder about a lamplighter's long night: wicks against wind."],
      remarks: [{ quote: THEME, rule: "The game's theme is a lamplighter's long night.", mark: "example", why: "a theme sentence", name: "fx-theme", gate: null, everyGame: false, instances: [], stages: ["T2"], conflicts: [] }],
    };
    const code = await newGame({
      sentence: THEME, id: GAME, title: "Wick", stops: null, message: THEME, judge: recordedJudge("dry", [[THEME, READING]]),
      repo: REPO, runs: RUNS, harness: H, inbox: join(D, "inbox"), lanes: join(D, "lanes"), trunk: "main", now: now(), workers: 1, skipLoop: true,
      volume: testVolume(D, 100 * GiB),
      prove: async () => [{ what: "the pack compiles", ok: true, evidence: "dry" }, { what: "the pack plays in the text game", ok: true, evidence: "dry" }, { what: "pnpm game passes", ok: true, evidence: "dry" }],
      say: (l: string) => log(`new: ${l}`),
    });
    log(`new exit ${code}`);
    return;
  }

  // ---- the walk ----
  const harness = scriptedHarness();
  const scriptFile = join(D, "script.json");
  writeFileSync(scriptFile, "{}\n");
  process.env["YARD_DRYRUN_STATE"] = join(RUN, "state.json");
  process.env["YARD_DRYRUN_SCRIPT"] = scriptFile;
  const claude = join(D, "claude");
  const session = join(claude, "-dry-project", "dry-session");
  const stopAt = process.env["DRY_STOP_AT"] ?? null;
  let launches = 0;
  const opts = (extra: Record<string, unknown> = {}) => ({ game: GAME, runs: RUNS, repo: REPO, harness: harness.dir, claude, now: now(), workers: 1, launched: [], resume: null, sent: [], blindDir: join(D, "blind"), artDisk: async () => ({ ok: true, lines: ["dry: disk stubbed"] }), ...extra });

  for (let step = 0; step < 400; step++) {
    const out = await advance(opts());
    log(`\n== step ${step} at ${now()}: ${out.standing}`);
    for (const l of out.lines) log(`  line: ${l}`);
    for (const n of out.notes) log(`  note: ${n}`);
    for (const j of out.judge) log(`  judge: ${j.line}`);
    if (out.halt) log(`  HALT: ${out.halt}`);
    if (out.standing === "finished") break;
    if (out.messages.length > 0) {
      for (const m of out.messages) log(`  message: ${m.message.slice(0, 200)}`);
      await advance(opts({ sent: out.messages.map((m: { key: string }) => m.key) }));
    }
    if (out.standing === "halted") {
      log("  the driver stops at a halt");
      break;
    }
    if (out.standing === "at a stop") {
      const s = readState(RUN);
      const n = ([1, 2, 3] as const).find((k) => s.stops[`${k}`].reached !== null && s.stops[`${k}`].left === null)!;
      const t = new Tx(now());
      leaveStop(s, t, n);
      appendJournal(RUN, t.rows);
      appendDecisions(RUN, t.decisions);
      writeState(RUN, s);
      log(`  left stop ${n}`);
      continue;
    }
    if (out.standing === "waiting" && out.launches.length === 0 && out.revive.length === 0) {
      log("  waiting with nothing to launch: stop");
      break;
    }
    const pairs: [string, string][] = [];
    const returns: (() => void)[] = [];
    // The agents read the late-notes file as they start, and list every row: none is theirs.
    const seen = readLateNotes(RUN).map((r: { id: string }) => r.id);
    for (const l of out.launches) {
      if (stopAt !== null && l.stage === stopAt) {
        log(`  stop at ${stopAt}`);
        return;
      }
      const st = readState(RUN).stages[l.stage];
      const last = l.part === st.work.length - 1;
      const lineText = typeof l.line === "string" ? l.line : JSON.stringify(l.line);
      log(`  launch ${l.stage} r${l.round} p${l.part} ${l.work} (${l.role}): ${lineText.slice(0, 400)}`);
      const folder = STAGES.find((x: { id: string }) => x.id === l.stage).lanes.length > 0 ? whereStage({ repo: REPO, game: GAME, stage: l.stage }) : null;
      if (l.work === "job") {
        // The job's bill, run as the line says, in the lane.
        const cmd = (l.line as string).replace(/^cd "([^"]+)" && /, "");
        const cwd = /^cd "([^"]+)"/.exec(l.line as string)?.[1] ?? Y;
        const args = cmd.split(" ").slice(1).concat(["--bill"]);
        const t0 = Date.now();
        const r = spawnSync("pnpm", args, { cwd, encoding: "utf8", timeout: 600_000 });
        appendFileSync(jobLog, `${JSON.stringify({ stage: l.stage, round: l.round, part: l.part, code: r.status, ms: Date.now() - t0, out: `${r.stdout}${r.stderr}`.slice(-6000) })}\n`);
        log(`    job bill: exit ${r.status} in ${Date.now() - t0} ms; ${`${r.stdout}${r.stderr}`.trim().split("\n").slice(-3).join(" | ").slice(0, 400)}`);
        pairs.push([l.stage, "job"]);
      } else if (l.work === "session" || l.work === "page") {
        // nothing
      } else {
        const wf = (l.line as { workflow: { scriptPath: string; args: { briefs: string; agents: unknown } } }).workflow;
        const okScript = existsSync(wf.scriptPath);
        const briefs = existsSync(wf.args.briefs) ? readdirSync(wf.args.briefs) : [];
        const keep = join(D, "briefs", `${l.stage}-r${l.round}-p${l.part}-${l.work}`);
        if (existsSync(wf.args.briefs)) cpSync(wf.args.briefs, keep, { recursive: true });
        const noText = briefs.filter((b) => readFileSync(join(wf.args.briefs, b), "utf8").includes("No stage text exists"));
        log(`    workflow: script ${okScript ? "exists" : "MISSING"} ${wf.scriptPath.split("/").slice(-2).join("/")}; ${briefs.length} briefs (${briefs.join(", ")})${noText.length ? `; NO STAGE TEXT: ${noText.join(", ")}` : ""}`);
        const id = `wf_${l.stage}-r${l.round}-p${l.part}-${++launches}`;
        pairs.push([l.stage, id]);
        returns.push(() => {
          mkdirSync(join(session, "workflows"), { recursive: true });
          mkdirSync(join(session, "subagents", "workflows", id), { recursive: true });
          const rows = [{ type: "launched" }, { type: "started", agentId: `a-${id}`, label: `${l.work}:${l.stage}` }, { type: "result", agentId: `a-${id}`, result: "{}" }];
          writeFileSync(join(session, "subagents", "workflows", id, "journal.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
          writeFileSync(join(session, "workflows", `${id}.json`), JSON.stringify({ runId: id, status: "completed", result: { report: `results/${l.stage}/r${l.round}/report.md`, agentHours: 1, stopped: [], ...(seen.length ? { late_notes: seen.map((id: string) => ({ id, status: "not mine" })) } : {}) }, durationMs: 3_600_000, agentCount: 3 }));
        });
      }
      // The agents' (or the job's) work in the lane, as the stage's text says.
      const files = workOf(l.stage, l.round, l.part, l.work);
      returns.push(() => {
        if (folder !== null) for (const [p, text] of Object.entries(files)) write(folder, p, text);
        if (l.work === "job" || l.work === "session") write(RUN, `results/${l.stage}/r${l.round}/p${l.part}.json`, "{}\n");
        if (folder !== null && Object.keys(files).length > 0) log(`    wrote ${Object.keys(files).length} files in ${folder.split("/").pop()}: ${Object.keys(files).join(", ")}`);
      });
      // The real gate, once the round's last part has written: run by the lane's own tree, on a copy of the run folder.
      if (last && folder !== null && process.env["DRY_REAL_GATES"] === "1")
        returns.push(() => {
          // The work G4.wire.md and the J1 and F6 jobs ask of the graphics lane, done for real (the HD check's walk):
          // the frames on one build, the resize record and input specs, the whole game held to the stage, the readers.
          if (["G4", "F1", "J1", "F6"].includes(l.stage) && process.env["DRY_REAL_WORK"] === "1") realWork(join(folder, "yard"), l.stage);
          const probeRuns = join(D, "probe-runs");
          rmSync(probeRuns, { recursive: true, force: true });
          cpSync(RUN, join(probeRuns, GAME), { recursive: true });
          const t0 = Date.now();
          const r = spawnSync(process.execPath, ["harness/bin/yard.ts", "check", "--stage", l.stage, "--game", GAME, "--runs", probeRuns, "--workers", "2"], { cwd: join(folder, "yard"), encoding: "utf8", timeout: 900_000 });
          const vf = join(probeRuns, GAME, "verdicts", `${l.stage}.json`);
          const v = existsSync(vf) ? JSON.parse(readFileSync(vf, "utf8")) : null;
          if (v !== null) {
            mkdirSync(join(D, "verdicts"), { recursive: true });
            writeFileSync(join(D, "verdicts", `${l.stage}-r${l.round}.json`), JSON.stringify(v, null, 1));
          }
          const states = v ? v.verdicts.map((x: { check: string; state: string; faults: { code: string }[] }) => `${x.check}=${x.state}${x.faults?.length ? `(${[...new Set(x.faults.map((f) => f.code))].slice(0, 3).join(",")})` : ""}`) : [];
          const refused = v ? v.refused : null;
          appendFileSync(probeLog, `${JSON.stringify({ stage: l.stage, round: l.round, code: r.status, signal: r.signal, ms: Date.now() - t0, states, refused, tail: `${r.stdout}${r.stderr}`.trim().split("\n").slice(-12) })}\n`);
          log(`    REAL GATE ${l.stage}: exit ${r.status}${r.signal ? ` ${r.signal}` : ""} in ${Math.round((Date.now() - t0) / 1000)} s: ${states.join(" ") || "(no verdicts)"}${refused?.length ? ` refused: ${JSON.stringify(refused).slice(0, 300)}` : ""}`);
        });
      // A7's blind pair, as the breakers would read it.
      if (l.work === "play") {
        const blind = join(RUN, "blind", l.stage, `r${l.round}`, "builds.md");
        log(`    blind: ${existsSync(blind) ? readFileSync(blind, "utf8").split("\n").slice(0, 6).join(" / ") : "no builds.md"}`);
      }
    }
    if (pairs.length > 0) await advance(opts({ launched: pairs }));
    hours += 1;
    for (const back of returns) back();
  }
}

await main();
