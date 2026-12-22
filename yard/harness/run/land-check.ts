// `node harness/run/land-check.ts <ask.json> <answer.json>`: the check of a landing (land.ts), run inside the copy it is
// made of, which stands in no git. Everything at once:
//
//   types   the TypeScript projects of the game and of every other file that lands
//   tests   the game's own, but for the slow ones; they advise, so they are given up a little after the rest is done
//   walk, build, pages, run    the parts of `pnpm yard playable` (playable.ts), on the page built here
//   late    a fight of act 3 opened on that page by `pnpm yard look`, one picture of it, and all the page logged
//
// It stops for what does not build or cannot be played, and says the rest.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { tsProjects } from "../../loops/client.ts";
import { YARD } from "../../loops/steps.ts";
import { compile, typecheckProjects } from "../../loops/typecheck.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { browserHolders } from "../../packages/lock/src/index.ts";
import { serve } from "../../packages/shell/gfx/serve.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";
import { UNPLAYABLE } from "../checks/types.ts";
import { playable, typeErrorsIn } from "./playable.ts";
import { type Timed, runTimed } from "./push.ts";

/** All of it, types and build alone, or types alone. */
export type Much = "all" | "quick" | "types";
export type Ask = {
  readonly game: string;
  readonly much: Much;
  readonly commit: string;
  /** From the repository's root: what was asked to land, what of it stays as the branch has it, and the files that change. */
  readonly paths: readonly string[];
  readonly hold: readonly string[];
  readonly changed: readonly string[];
  /** Folders of this check alone: where the page is built, which is not there yet, and where its picture goes. */
  readonly site: string;
  readonly picture: string;
};
/** What stops a landing. `file`: from the repository's root, where one is to blame. */
export type Stop = { readonly file: string | null; readonly what: string; readonly again: string | null };
export type Checked = {
  readonly stops: readonly Stop[];
  /** What the page logged, the worst first. */
  readonly loud: readonly string[];
  readonly advice: readonly string[];
  /** Projects of tests, by name. */
  readonly notRun: readonly string[];
  readonly picture: { readonly file: string; readonly of: string } | null;
  /** Why something was not looked at: the machine's fault, or null. */
  readonly unanswered: string | null;
};

const MINUTE = 60_000;
/** The most any one part takes before it is stopped; the parts of `playable` have their own. */
const PART_MS = 10 * MINUTE;
/** How long the tests may still run when all that can stop a landing is done. */
const GRACE_MS = 15_000;
const TEST_WORKERS = 3;
const FAST = ["game", "game-isolated"];
const NAMED = 8;

export const under = (file: string, dirs: readonly string[]): boolean => dirs.some((d) => file === d || file.startsWith(`${d.replace(/\/$/, "")}/`));
const lines = (s: string): readonly string[] => s.split("\n").map((l) => l.trim()).filter(Boolean);
const some = (all: readonly string[]): string => `${all.slice(0, NAMED).join(", ")}${all.length > NAMED ? ` and ${all.length - NAMED} more` : ""}`;

/** The projects a file is compiled in, from yard/. */
const compiles = (project: string, file: string): boolean => (project === "tsconfig.test.json" ? /^yard\/packages\/(?!client\/|shell\/)[^/]+\/(?:test|bin)\//.test(file) : file.startsWith(`yard/${project}/`));

/** The worst first: what cannot be drawn, an error, a file that is not there, and then what the page only warns of. */
export const worstFirst = (logged: readonly string[]): readonly string[] => {
  const rank = (l: string): number => (/cannot be drawn/i.test(l) ? 0 : l.startsWith("page error") ? 1 : l.startsWith("warning") ? 3 : 2);
  return [...new Set(logged)].sort((a, b) => rank(a) - rank(b));
};

/** The test files a run that was stopped had finished, by the lines vitest prints as each ends. */
export function finishedIn(out: string): readonly { readonly file: string; readonly tests: number; readonly failed: number }[] {
  return out.split("\n").flatMap((l) => {
    const m = /^ *\S (?:\|[^|]+\| )?(\S+\.test\.tsx?) \((\d+) tests?(?: \| (\d+) failed)?/.exec(l);
    return m === null ? [] : [{ file: m[1]!, tests: Number(m[2]), failed: Number(m[3] ?? 0) }];
  });
}

/** Every test file and test config under a folder, from yard/. */
function testsUnder(dir: string): { readonly files: readonly string[]; readonly configs: readonly string[] } {
  const all = readdirSync(join(YARD, dir), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => relative(YARD, join(e.parentPath, e.name))).filter((f) => !f.includes("node_modules/"));
  return { files: all.filter((f) => /\.test\.tsx?$/.test(f)).sort(), configs: all.filter((f) => /\/vitest\.[\w.]*config\.ts$/.test(f)).sort() };
}

async function check(a: Ask): Promise<Checked> {
  const began = performance.now();
  const scratch = tempDir("yard-land-check-");
  const env = { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" };
  const bin = (name: string): string => join(YARD, "node_modules/.bin", name);
  const secs = (from: number): string => ((performance.now() - from) / 1000).toFixed(1);
  const say = (part: string, from: number, said: string): void => console.log(`  ${part.padEnd(6)} ${secs(from).padStart(6)} s  ${said}`);

  const stops: Stop[] = [];
  const loud: string[] = [];
  const advice: string[] = [];
  const notRun: string[] = [];
  const unanswered: string[] = [];
  let picture: Checked["picture"] = null;

  const everything = new AbortController();
  const theTests = new AbortController();
  const going = new Set<string>();
  const run = async (part: string, cmd: string, args: readonly string[], ms: number, stop: AbortSignal = everything.signal): Promise<Timed> => {
    going.add(part);
    try {
      return await runTimed(cmd, args, YARD, ms, env, undefined, stop);
    } finally {
      going.delete(part);
    }
  };
  // Each part is in a process group of its own, which a stopped landing would leave behind.
  process.stdout.on("error", () => undefined);
  for (const s of ["SIGINT", "SIGTERM"] as const)
    process.on(s, () => {
      everything.abort();
      theTests.abort();
      setTimeout(() => process.exit(1), 3000);
    });
  const beat = setInterval(() => {
    const held = going.has("run") ? browserHolders() : [];
    console.log(`  still going after ${Math.round((performance.now() - began) / MINUTE)} min: ${[...going].join(", ")}${held.length === 0 ? "" : ` (the machine's browser: ${held.map((h) => h.what).join(", ")})`}`);
  }, MINUTE);

  const types = async (): Promise<void> => {
    const from = performance.now();
    const own = tsProjects(`games/${a.game}`);
    const projects = [...new Set([...own, ...typecheckProjects().filter((p) => a.changed.some((f) => compiles(p, f)))])];
    const left = [...projects];
    const seen = new Set<string>();
    let red = 0;
    const lane = async (): Promise<void> => {
      for (let p = left.shift(); p !== undefined; p = left.shift()) {
        const r = await compile(p);
        const { byFile, loose } = typeErrorsIn(r.said);
        const again = `cd yard && node_modules/.bin/tsc -p ${p}`;
        for (const l of loose) stops.push({ file: `yard/${p}`, what: l, again }), red++;
        if (!r.ok && byFile.size + loose.length === 0) stops.push({ file: `yard/${p}`, what: `the compiler failed and named no file: ${lines(r.said).slice(-2).join(" / ")}`, again }), red++;
        for (const [file, e] of byFile) {
          if (seen.has(file)) continue;
          seen.add(file);
          const what = `line ${e.line}: ${e.first}${e.n > 1 ? ` (and ${e.n - 1} more in the file)` : ""}`;
          if (under(file, a.paths) && !under(file, a.hold)) stops.push({ file, what, again }), red++;
          else advice.push(`${file} does not compile, ${under(file, a.hold) ? "and is held" : "outside what lands"}: ${what}`);
        }
      }
    };
    await Promise.all(Array.from({ length: 4 }, lane));
    say("types", from, `${projects.length} projects, ${red === 0 ? "clean where it lands" : `RED in ${red} file${red === 1 ? "" : "s"}`}`);
    // Nothing that is still running could let this land.
    if (red > 0) everything.abort();
  };

  const tests = async (): Promise<void> => {
    const from = performance.now();
    const { files, configs } = testsUnder(`games/${a.game}`);
    // They advise, so they give way to the build and the page (`nice`), which all else waits for.
    // Outside the game no tests are run: said by the folder they are in.
    const outside = new Set(a.changed.filter((f) => f.startsWith("yard/") && !f.startsWith(`yard/games/${a.game}/`)).map((f) => /^yard\/(?:(?:packages|games|tools)\/[^/]+|[^/]+(?=\/))/.exec(f)?.[0] ?? null).filter((f) => f !== null));
    for (const d of outside) notRun.push(`those of ${d}, which lands too`);
    if (a.much === "quick") {
      if (files.length > 0) notRun.push(`all of the game's own, ${files.length} files (--quick)`);
      return;
    }
    if (files.length === 0) return void notRun.push("the game has no tests of its own");
    const listed = join(scratch, "listed.json");
    await run("tests", bin("vitest"), ["list", "--filesOnly", `--json=${listed}`, `games/${a.game}/`], PART_MS, theTests.signal);
    const inProject = new Map<string, string[]>();
    if (existsSync(listed)) for (const f of JSON.parse(readFileSync(listed, "utf8")) as readonly { readonly file: string; readonly projectName: string }[]) inProject.set(f.projectName, [...(inProject.get(f.projectName) ?? []), relative(YARD, f.file)]);
    const slow = (name: string): boolean => /soak/.test(name);
    const suites = [
      ...(FAST.some((p) => inProject.has(p)) ? [{ name: FAST.filter((p) => inProject.has(p)).join(" and "), root: "", files: FAST.flatMap((p) => inProject.get(p) ?? []), args: [...FAST.filter((p) => inProject.has(p)).flatMap((p) => ["--project", p]), "--tags-filter", "!sweep", `games/${a.game}/`] }] : []),
      ...configs.filter((c) => !slow(c)).map((c) => ({ name: c, root: dirname(c), files: files.filter((f) => f.startsWith(`${dirname(c)}/`)), args: ["--config", c] })),
    ];
    for (const [name, of] of inProject) if (!FAST.includes(name)) notRun.push(`${name} (${of.length} file${of.length === 1 ? "" : "s"})`);
    for (const c of configs.filter(slow)) notRun.push(c);
    const met = new Set([...inProject.values()].flat());
    let good = 0;
    let bad = 0;
    for (const [n, s] of suites.entries()) {
      const out = join(scratch, `tests-${n}.json`);
      const t = theTests.signal.aborted ? null : await run("tests", "nice", ["-n", "5", bin("vitest"), "run", ...s.args, "--passWithNoTests", `--maxWorkers=${TEST_WORKERS}`, "--reporter=default", "--reporter=json", `--outputFile=${out}`], PART_MS, theTests.signal);
      if (t === null || t.hung || !existsSync(out)) {
        const done = finishedIn(t?.out ?? "").map((f) => ({ ...f, file: join(s.root, f.file) }));
        for (const f of done) {
          good += f.tests - f.failed;
          bad += f.failed;
          if (f.failed > 0) advice.push(`red test, yard/${f.file}: ${f.failed} of ${f.tests}`);
        }
        const left = s.files.filter((f) => !done.some((d) => d.file === f));
        // Which of these a config of its own takes in is not known: none is called lost.
        for (const f of s.files) met.add(f);
        if (left.length > 0) notRun.push(`${s.name}, ${t !== null && !t.hung ? `which did not start: ${lines(`${t.out}\n${t.err}`).slice(-1).join("")}` : `${left.length} of ${s.files.length} files not finished when the rest was done: ${some(left)}`}`);
        continue;
      }
      const r = JSON.parse(readFileSync(out, "utf8")) as { readonly testResults: readonly { readonly name: string; readonly status: string; readonly message?: string; readonly assertionResults: readonly { readonly status: string; readonly fullName: string; readonly failureMessages?: readonly string[] | null }[] }[] };
      for (const f of r.testResults) {
        const file = relative(YARD, f.name);
        met.add(file);
        good += f.assertionResults.filter((x) => x.status === "passed").length;
        const red = f.assertionResults.filter((x) => x.status === "failed");
        bad += red.length;
        if (red.length > 0) advice.push(`red test, yard/${file}: ${red.length} of ${f.assertionResults.length}, the first "${red[0]!.fullName}": ${lines(red[0]!.failureMessages?.[0] ?? "")[0] ?? "no word why"}`);
        else if (f.status === "failed") bad++, advice.push(`red test, yard/${file} does not run: ${lines(f.message ?? "")[0] ?? "no word why"}`);
      }
    }
    const lost = files.filter((f) => !met.has(f));
    if (lost.length > 0) notRun.push(`in no project of tests, so nobody ever runs ${lost.length === 1 ? "it" : "them"}: ${some(lost)}`);
    if (good + bad === 0) return;
    say("tests", from, `${good} passed${bad === 0 ? "" : `, ${bad} RED (advice)`}`);
  };

  let builtNow: (ok: boolean) => void = () => undefined;
  const built = new Promise<boolean>((done) => (builtNow = done));

  const play = async (): Promise<void> => {
    const manifest = readManifest(a.game);
    const p = await playable({
      manifest,
      changed: [],
      commit: a.commit,
      parts: a.much === "quick" ? ["build"] : ["walk", "build", "pages", "run"],
      copy: { site: a.site, built: () => builtNow(true) },
      run: (part, cmd, args, ms) => run(part, cmd, args, ms),
      say: (l) => void (everything.signal.aborted || console.log(`  ${l.replace(/^(\S+) \((\S+) s\): /, (_, part: string, s: string) => `${part.padEnd(6)} ${s.padStart(6)} s  `)}`)),
    });
    builtNow(false);
    if (everything.signal.aborted) return;
    for (const f of p.findings) {
      const named = /\b(yard\/[\w./-]+\.\w+):\d+/.exec(f.what)?.[1] ?? f.where;
      stops.push({ file: existsSync(join(YARD, "..", named)) ? named : null, what: `${UNPLAYABLE[f.kind]}: ${f.where === named ? "" : `${f.where}: `}${f.what}`, again: f.again });
    }
    for (const x of p.advice) if (x.code === "page.logged" && !x.message.startsWith("played with no 3D")) loud.push(x.message);
      else advice.push(`${x.path}: ${x.message}`);
    // A page nobody saw built is no page to land; a run the machine did not let be played is said.
    if (p.machine !== null && manifest.client !== undefined && !existsSync(join(a.site, "index.html"))) stops.push({ file: null, what: `the page was not built: ${p.machine}`, again: `pnpm yard playable --game ${a.game}` });
    else if (p.machine !== null) unanswered.push(p.machine);
  };

  const late = async (): Promise<void> => {
    const found = join(scratch, "moment.json");
    // The walk to the fight goes on while the page is built.
    const noPage = new AbortController();
    const walked = run("late", process.execPath, ["loops/moments.ts", a.game, found, "act 3 fight", "last fight"], PART_MS, AbortSignal.any([everything.signal, noPage.signal]));
    if (!(await built)) return noPage.abort();
    const from = performance.now();
    const w = await walked;
    if (everything.signal.aborted) return;
    if (w.code !== 0) return void advice.push(`no late moment was looked at: ${lines(`${w.out}\n${w.err}`).slice(-1).join("")}`);
    const name = lines(w.out).at(-1)!;
    if (!name.startsWith("act 3")) advice.push(`the late moment is ${name}: ${lines(w.out)[0]}`);
    const server = await serve(0, a.site);
    try {
      mkdirSync(dirname(a.picture), { recursive: true });
      const look = (): Promise<Timed> => run("late", process.execPath, ["loops/look.ts", "--game", a.game, "--at", server.url, "--once", `run ${found}`, `picture ${a.picture}`, "logged"], PART_MS);
      let t = await look();
      if (t.code !== 0 && !everything.signal.aborted) t = await look();
      if (everything.signal.aborted) return;
      const said = lines(t.out);
      const no = said.findIndex((l) => l.startsWith("not done: "));
      const logged = said.slice(no >= 0 ? no + 1 : said.findLastIndex((l) => l.startsWith("picture: ")) + 1).filter((l) => l !== "the page logged nothing");
      loud.push(...logged);
      if (t.code === 0) {
        picture = { file: a.picture, of: name };
        if (/3D is not drawn/.test(t.out)) advice.push("the picture is without its 3D: this machine has no graphics card");
        say("late", from, `${name} comes up; the page logged ${logged.length === 0 ? "nothing" : `${logged.length} line${logged.length === 1 ? "" : "s"}`}`);
      } else if (no >= 0) {
        stops.push({ file: null, what: `a late fight does not come up on the page: ${said[no]!.slice(10)}`, again: `pnpm client:build --game ${a.game} && pnpm yard look --game ${a.game} "run ${name}"` });
        say("late", from, `${name} DOES NOT COME UP`);
      } else unanswered.push(`late: ${t.hung ? "the page was not opened in time" : lines(`${t.out}\n${t.err}`).slice(-1).join("")}`);
    } finally {
      server.close();
    }
  };

  try {
    if (a.much === "types") await types();
    else {
      const testing = tests();
      await Promise.all([types(), play(), ...(a.much === "all" ? [late()] : [])]);
      const grace = setTimeout(() => theTests.abort(), stops.length > 0 ? 0 : GRACE_MS);
      await testing;
      clearTimeout(grace);
    }
    return { stops, loud: worstFirst(loud), advice, notRun, picture, unanswered: unanswered.length === 0 ? null : unanswered.join("; ") };
  } finally {
    clearInterval(beat);
    removeDir(scratch);
  }
}

if (import.meta.main) {
  const [ask, answer] = process.argv.slice(2);
  if (ask === undefined || answer === undefined) throw new Error("usage: node harness/run/land-check.ts <ask.json> <answer.json>");
  writeFileSync(answer, JSON.stringify(await check(JSON.parse(readFileSync(ask, "utf8")) as Ask)));
  process.exit(0);
}
