// Can this game be played through? The one question that holds a build back (the owner, 2026-12-21,
// BRIEF 5.89), answered in about a minute for the tree it stands in: `pnpm yard playable`. Five parts, and a sixth when asked (`--cards`), each a process of its own
// under a time limit:
//
//   types   the pack's and the client's TypeScript projects compile, where the files that run are concerned: advice, once
//           the other parts have played the game to its end all the same
//   walk    whole runs by weak players, by the rules alone (packages/sim/bin/walk-run.ts)
//   build   the page and the wiki build as the site builds them, from a copy out of git (site-copy.ts); where only the tree
//           itself builds, that is said and its own build is played
//   pages   the first pages of the page sweep draw (first-pages.ts); with them, as advice, what the game's words, credits
//           lack (page-advice.ts)
//   run     one run is played in a browser to an ending (loops/page-run.ts); beside it every page it comes to, and those the
//           client scripts, is looked at in three sizes, and as advice the lines say what lies over what and what runs off
//           the page (loops/laid.ts)
//   touch   each card is played once in a browser, and what it asks is answered (loops/touch.ts --asks): a run meets a
//           few of a game's cards, and one whose question the page never draws ends the game of whoever plays it
//   sound   when asked (`sound`), one line of advice: how loud the game is, the longest hole in its music, and the pages that
//           change in one frame, from a while of play in real time (harness/film/check.ts)
//   hand    when asked (`hand`), a few lines of advice: what is covered, cut, too small or jumps where a pointer goes along
//           a hand of cards and the lists of them (harness/cmd/hand.ts)
//   slow    when asked (`slow`), one line of advice: how long the title and the first whole page take on the owner's line,
//           and, past the goal, what they waited for (harness/cmd/slow.ts)
//   listen  when asked (`listen`), one line of advice: how many seconds of the title and of the first fight are silent, by
//           what goes to the loudspeakers (harness/cmd/listen.ts); `sound` takes the page's word for its music
//
// The first three run side by side, then the others, once there is a build. A game with no client yet is read
// by its rules alone. One with rules of its own is walked through its client's engine (loops/own-walk.ts), and its pages,
// which are its own too, are looked at by the run in the browser alone.
//
// A finding counts only when it comes twice, the second time with nothing else of ours running: the runs are seeded, so a
// fault of the game's repeats, and one of a loaded machine's does not. A part that runs out of time twice, or whose
// failure is the machine's (no disk, no browser, a signal), says nothing of the game: the test is not answered
// (`machine`), and is asked again.
//
// Before a build goes out, one thing is asked that only the next one would show: whether a run of today is carried into it as
// it stands (`carry`, loops/carried.ts). What differs is advice.

import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative } from "node:path";
import { type Manifest, clientOf } from "../../packages/core/node/manifest.ts";
import { MACHINE_EXIT, projectOf } from "../../loops/steps.ts";
import { type Touched, holds } from "../../loops/touch-lines.ts";
import { type Carried, carriedSaid } from "../../loops/carried.ts";
import type { PageRun } from "../../loops/page-run.ts";
import { parseWalk } from "../../packages/sim/bin/walk-run.ts";
import type { WalkFinding } from "../../packages/sim/bin/walk-run.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";
import { LIMITS } from "../targets.ts";
import type { FirstPages } from "./first-pages.ts";
import { typeErrorsIn } from "./land-asks.ts";
import { MODULE, moduleGraph } from "./modules.ts";
import { type Timed, runTimed } from "./push.ts";
import { reasonOf } from "./reason.ts";
import { type SiteBuilt, wikiBare, wikiLacking } from "./site-copy.ts";

/** What a person cannot get past. A lost fight, a red test, a word or a missing picture is advice. */
export const UNPLAYABLE = {
  "no-build": "the game does not build",
  "no-start": "a new run does not start",
  crash: "the rules or a page throw",
  refused: "the game refuses an action it offers",
  stuck: "a state or a page with no way on",
  "no-end": "a run that cannot end",
} as const;
export type Unplayable = keyof typeof UNPLAYABLE;

/** A line of advice: what kind it is, where, and what is wrong there. */
export type Fault = { readonly code: string; readonly path: string; readonly message: string };

/** One thing a person cannot get past. `what`: in words a builder can act on; `again`: the command that shows it once more. */
export type Finding = { readonly kind: Unplayable; readonly where: string; readonly what: string; readonly again: string };

export type Playable = {
  readonly game: string;
  readonly commit: string;
  readonly seconds: number;
  /** Empty: the game can be played through, as far as the test plays it. */
  readonly findings: readonly Finding[];
  /** What was tried, in one line. */
  readonly said: string;
  /** What was seen on the way and holds nothing: a type error elsewhere, an error the page logged and got past. */
  readonly advice: readonly Fault[];
  /** Why the question could not be answered: the machine's fault, or null. */
  readonly machine: string | null;
};

export type PartName = "types" | "walk" | "carry" | "build" | "pages" | "run" | "touch" | "sound" | "hand" | "slow" | "listen";
type PartOut = { readonly findings: readonly Finding[]; readonly said: string | null; readonly advice: readonly Fault[] } | { readonly machine: string };
const nothing = (said: string | null = null): PartOut => ({ findings: [], said, advice: [] });

export type PlayableInput = {
  readonly manifest: Manifest;
  /** The files the work changed, from the repository's root: a type error in shared code holds only the work that made it. */
  readonly changed: readonly string[];
  readonly commit: string;
  /** Whether each card is played once too (the part `touch`), which takes some minutes. */
  readonly cards?: boolean;
  /** Whether the build says how it sounds and turns its pages (the part `sound`). */
  readonly sound?: boolean;
  /** Whether the hand and the lists of cards are gone along with a pointer (the part `hand`). */
  readonly hand?: boolean;
  /** Whether its first minute is measured on a slow line (the part `slow`). */
  readonly slow?: boolean;
  /** Whether its title and its first fight are listened to (the part `listen`). */
  readonly listen?: boolean;
  /** The parts to ask, where not all of them. */
  readonly parts?: readonly PartName[];
  /** For a tree that is itself a copy out of git (land-check.ts): the page is built from it as it stands, into this folder, and left there; `built` is told once it is. */
  readonly copy?: { readonly site: string; readonly built: () => void };
  readonly say?: (line: string) => void;
  /** Told once the page is built and only its drawing is to come, which asks the least of the processor: what else is to be read goes beside that. */
  readonly drawing?: () => void;
  /** Runs a part's process; a test gives its own. */
  readonly run?: (part: PartName, cmd: string, args: readonly string[], limitMs: number) => Promise<Timed>;
};

/** A failure that says nothing of the game: the volume is full, or the process was killed from outside. */
const machines = (t: Timed): string | null => {
  const said = /ENOSPC|no space left on device|ENOMEM|EMFILE|too many open files/i.exec(`${t.err}\n${t.out}`)?.[0];
  return said !== undefined ? said : t.code === null && !t.hung ? "its process was killed by a signal" : t.code === MACHINE_EXIT ? lastLines(t, 1) : null;
};
const lastLines = (t: Timed, n: number): string => `${t.out}\n${t.err}`.split("\n").map((l) => l.trim()).filter(Boolean).slice(-n).join(" / ");
/** Why a part that is no fault of the machine's failed. */
const whyOf = (t: Timed, n: number): string => reasonOf(`${t.err}\n${t.out}`, n);

/** Whether a file is a test or a test's fixture. */
export const isTest = (path: string): boolean => /(?:^|\/)(?:test|tests|fixtures)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/.test(path);

/** Every module the game runs: its pack's and its client's own, by relative import, from the repository's root. */
export function runsOf(m: Manifest): ReadonlySet<string> {
  const client = m.client;
  return moduleGraph(m.root, [m.pack.module, ...(client !== undefined && MODULE.test(client) ? [client] : [])]).files;
}

/**
 * The type errors of a compile, sorted: one in a module the game runs holds when it is the game's own, or shared code this
 * work changed; any other is advice. A project that will not compile at all (its config, a missing file) holds.
 */
function typeFindings(out: string, o: { readonly game: string; readonly project: string; readonly runs: ReadonlySet<string>; readonly changed: readonly string[] }): { readonly findings: readonly Finding[]; readonly advice: readonly Fault[] } {
  const again = `cd yard && node_modules/.bin/tsc -p ${o.project}`;
  const own = `yard/games/${o.game}/`;
  const changed = new Set(o.changed);
  const { byFile, loose } = typeErrorsIn(out);
  const findings: Finding[] = loose.slice(0, 1).map((l) => ({ kind: "no-build", where: `yard/${o.project}`, what: `the project does not compile: ${l}`, again }));
  const advice: Fault[] = [];
  for (const [file, e] of byFile) {
    const what = `line ${e.line}: ${e.first}${e.n > 1 ? ` (and ${e.n - 1} more in the file)` : ""}`;
    const plays = !isTest(file) && (file.startsWith(own) ? o.runs.has(file) : changed.has(file));
    if (plays) findings.push({ kind: "no-build", where: file, what: `does not compile: ${what}`, again });
    else advice.push({ code: "types", path: file, message: what });
  }
  return { findings, advice };
}

/** Answers for the tree `manifest` was read from. */
export async function playable(i: PlayableInput): Promise<Playable> {
  const { manifest: m } = i;
  const yard = join(m.root, "yard");
  const own = m.rules === "own";
  const t0 = performance.now();
  const say = i.say ?? (() => undefined);
  const scratch = tempDir("yard-playable-");
  const limitMs = LIMITS["playable.part-minutes"].value * 60_000;
  const real = realpathSync(m.root);
  // What is found is written in the run's record, which a public repository tracks: no folder of this machine.
  const plain = (s: string): string => [`${real}/`, `${m.root}/`].reduce((t, p) => t.split(p).join(""), s).split(homedir()).join("~").slice(0, 400);
  const runPart = i.run ?? ((_part, cmd, args, ms) => runTimed(cmd, args, yard, ms, { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" }));
  const took = new Map<PartName, number>();
  const run: typeof runPart = async (part, cmd, args, ms) => {
    const t = performance.now();
    const r = await runPart(part, cmd, args, ms);
    took.set(part, (took.get(part) ?? 0) + (performance.now() - t) / 1000);
    return r;
  };
  const outFile = (part: string): string => join(scratch, `${part}.json`);
  const read = <T>(part: string): T | null => {
    try {
      return JSON.parse(readFileSync(outFile(part), "utf8")) as T;
    } catch {
      return null;
    }
  };
  const node = process.execPath;

  const types = async (): Promise<PartOut> => {
    const runs = runsOf(m);
    const client = m.client === undefined ? null : MODULE.test(m.client) ? projectOf(join(m.root, m.client)) : relative(yard, join(m.root, m.client));
    const projects = [...new Set([projectOf(join(m.root, m.pack.module)), ...(client === null ? [] : [client])])].filter((p) => existsSync(join(yard, p, "tsconfig.json")));
    const found = { findings: [] as Finding[], advice: [] as Fault[] };
    for (const project of projects) {
      const t = await run("types", join(yard, "node_modules", ".bin", "tsc"), ["-p", project, "--noEmit", "--pretty", "false"], limitMs);
      const broke = machines(t) ?? (t.hung ? `it ran past ${LIMITS["playable.part-minutes"].value} minutes` : null);
      if (broke !== null) return { machine: broke };
      const f = typeFindings(t.out, { game: m.id, project, runs, changed: i.changed });
      if (t.code !== 0 && f.findings.length + f.advice.length === 0) return { machine: `the compiler failed on ${project} and named no file: ${lastLines(t, 2)}` };
      found.findings.push(...f.findings);
      found.advice.push(...f.advice);
    }
    return { ...found, said: null };
  };

  const walk = async (only?: string): Promise<PartOut> => {
    rmSync(outFile("walk"), { force: true });
    const t = await run("walk", node, [own ? "loops/own-walk.ts" : "packages/sim/bin/walk.ts", "--game", m.id, "--out", outFile("walk"), ...(only === undefined ? [] : ["--run", only])], limitMs);
    if (t.hung) return { machine: `the walk ran past ${LIMITS["playable.part-minutes"].value} minutes` };
    const broke = machines(t);
    if (broke !== null) return { machine: broke };
    const r = read<{ said: string; findings: readonly (WalkFinding & { readonly again: string })[] }>("walk");
    // The walk's own command failed before it wrote: the pack does not load.
    if (r === null) return { findings: [{ kind: "no-start", where: m.pack.module, what: `the game does not load: ${whyOf(t, 3)}`, again: `${own ? "node loops/own-walk.ts" : "pnpm sim:walk"} --game ${m.id}` }], said: null, advice: [] };
    return { findings: r.findings.map((f) => ({ kind: f.kind, where: f.where, what: f.what, again: f.again })), said: r.said, advice: [] };
  };

  const carry = async (): Promise<PartOut> => {
    const t = await run("carry", node, ["loops/carried.ts", "--game", m.id, "--out", outFile("carry")], limitMs);
    const r = read<Carried>("carry");
    if (r === null) return { ...nothing(), advice: [{ code: "carry.unread", path: m.client!, message: `whether a waiting run outlives the next build was not tried: ${t.hung ? "it took too long" : whyOf(t, 2)}` }] };
    return { ...nothing(r.said || null), advice: r.differs.slice(0, MOST_ASKED).map((d) => ({ code: "carry.differs", path: m.client!, message: `THE NEXT BUILD CHANGES A RUN THAT WAITS: ${carriedSaid(d)}. See it: node loops/carried.ts --game ${m.id} (games/README.md, "A run that outlives its build")` })) };
  };

  /** The site's own build of the game, once there is one. */
  let site: string | null = null;
  const build = async (): Promise<PartOut> => {
    const drawnByShell = MODULE.test(m.client!);
    const t = await run("build", node, drawnByShell ? ["harness/run/site-copy.ts", "--game", m.id, "--out", i.copy?.site ?? join(scratch, "site"), "--report", outFile("build"), ...(i.copy === undefined ? [] : ["--here"])] : ["packages/shell/bin/build.ts", "--game", m.id], limitMs);
    if (t.hung) return { machine: `the client's build ran past ${LIMITS["playable.part-minutes"].value} minutes` };
    const broke = machines(t);
    if (broke !== null) return { machine: broke };
    const built = t.code === 0 ? read<SiteBuilt>("build") : null;
    if (built !== null) {
      site = built.site;
      i.copy?.built();
      const lacking = built.lacking.length === 0 ? "" : `no commit holds ${built.lacking.slice(0, 5).join(", ")}${built.lacking.length > 5 ? ` and ${built.lacking.length - 5} more` : ""}`;
      if (site === null) return { ...nothing("its client builds in this tree, and the site cannot build it"), advice: [{ code: "site.no-build", path: m.client!, message: `THE SITE CANNOT BUILD IT, though this tree can: ${[built.why, lacking].filter(Boolean).join("; ")}` }] };
      // A wiki that cannot be made holds no build back (cmd/shelf-build.ts), and why it could not stands among the bundler's lines.
      const wikiless = wikiLacking(m, site), inGame = wikiless.includes("wiki/entries.json"), bare = m.wiki === undefined ? null : wikiBare(site);
      return {
        ...nothing(`its client${m.wiki === undefined || wikiless.length > 0 ? "" : " and its wiki"} built as the site builds`),
        advice: [
          ...(wikiless.length === 0 ? [] : [{ code: "site.no-wiki", path: inGame ? `yard/games/${m.id}/wiki/entries.ts` : m.wiki!, message: `ITS WIKI CANNOT BE MADE${inGame ? ", and whoever presses WIKI in the game is told that it did not come" : ""}: the build has no ${wikiless.join(" and no ")}. See why: node packages/wiki/bin/${inGame ? "entries" : "build"}.ts --game ${m.id}` }]),
          ...(bare === null ? [] : [{ code: "site.wiki-bare", path: m.wiki!, message: `ITS WIKI STANDS FULL OF EMPTY FRAMES: it has no file for ${bare}. Its wiki module hands them over (\`files\`, \`pictures\` and \`drawn\` in packages/wiki/src/pack.ts), or the art run they come from is not in this checkout` }]),
          ...(lacking === "" ? [] : [{ code: "site.lacks", path: `yard/games/${m.id}`, message: `git ignores files of the game, so the site never has them: ${lacking}` }]),
        ],
      };
    }
    return t.code === 0 ? nothing("its client builds") : { findings: [{ kind: "no-build", where: m.client!, what: `the client does not build: ${whyOf(t, 4)}`, again: `pnpm client:build --game ${m.id}` }], said: null, advice: [] };
  };

  const pages = async (): Promise<PartOut> => {
    rmSync(outFile("pages"), { force: true });
    const again = `cd yard && node harness/run/first-pages.ts --game ${m.id} --out /dev/stdout`;
    const t = await run("pages", node, ["harness/run/first-pages.ts", "--game", m.id, "--out", outFile("pages")], limitMs);
    if (t.hung) return { machine: `the first pages were not drawn in ${LIMITS["playable.part-minutes"].value} minutes` };
    const broke = machines(t);
    if (broke !== null) return { machine: broke };
    const r = read<FirstPages>("pages");
    if (r === null || r.threw !== null) return { findings: [{ kind: "crash", where: m.client!, what: `the client's module throws before a page is drawn: ${r?.threw ?? whyOf(t, 3)}`, again }], said: null, advice: [] };
    // One finding a card and fault: a kind that throws everywhere is one line.
    const met = new Map(r.failed.filter((f) => f.fault !== "card not drawn").map((f) => [`${f.kind}|${f.fault}|${f.message}`, f]));
    const undrawn = new Map(r.failed.filter((f) => f.fault === "card not drawn").map((f) => [f.kind, f]));
    return {
      findings: [...met.values()].map((f) => ({ kind: "crash" as const, where: `the page with ${f.kind} ${f.how}`, what: `${f.fault === "threw" ? "it throws" : "it draws nothing"}: ${f.message}`, again })),
      said: null,
      advice: [...[...undrawn.values()].map((f) => ({ code: "page.card-undrawn", path: `${f.kind} ${f.how}`, message: f.message })), ...r.advice],
    };
  };

  const browser = async (seed?: number): Promise<PartOut> => {
    rmSync(outFile("run"), { force: true });
    const t = await run("run", node, ["loops/page-run.ts", "--game", m.id, "--out", outFile("run"), ...(site === null ? [] : ["--site", site]), ...(seed === undefined ? [] : ["--seed", String(seed)])], limitMs);
    if (t.hung) return { machine: `the run in a browser went past ${LIMITS["playable.part-minutes"].value} minutes` };
    const broke = machines(t);
    if (broke !== null) return { machine: broke };
    const r = read<PageRun>("run");
    if (r === null) return { machine: `the run in a browser failed before it began: ${whyOf(t, 2)}` };
    return {
      findings: r.finding === null ? [] : [{ ...r.finding, again: `pnpm client:build --game ${m.id} && node loops/page-run.ts --game ${m.id} --seed ${r.seed}` }],
      said: r.said,
      advice: [["page.logged", r.logged], ["page.note", r.notes]].flatMap(([code, said]) => [...new Set(said)].map((l) => ({ code: code as string, path: m.client!, message: l.split("\n")[0]! }))),
    };
  };

  const sound = async (): Promise<PartOut> => {
    const t = await run("sound", node, ["harness/film/check.ts", "--game", m.id, ...(site === null ? [] : ["--site", site])], limitMs);
    return { findings: [], said: null, advice: [{ code: "film.check", path: m.client!, message: t.code === 0 ? lastLines(t, 1) : `how it sounds was not measured: ${whyOf(t, 1)}` }] };
  };

  /** How the hand and the lists of cards behave under a pointer (harness/cmd/hand.ts), in one window: `yard hand` looks at three. */
  const manners = async (): Promise<PartOut> => {
    const t = await run("hand", node, ["harness/bin/yard.ts", "hand", "--game", m.id, "--window", "1728x934", "--cards", "5,10"], limitMs);
    const [first = "", ...lines] = t.out.split("\n").filter((l) => l.trim() !== "");
    if (t.hung || t.code !== 0 || !first.startsWith("hand ")) return { ...nothing(), advice: [{ code: "hand.unread", path: m.client!, message: `how its hand of cards behaves was not looked at: ${t.hung ? "it took too long" : whyOf(t, 1)}` }] };
    return { ...nothing(first), advice: lines.map((l) => l.trim()).filter((l) => !/^(?:pictures:|nothing is )/.test(l)).slice(0, MOST_SAID).map((l) => ({ code: "hand", path: "hand", message: l })) };
  };

  /** Whether it is heard, on the build there is. */
  const heardIn = async (): Promise<PartOut> => {
    const t = await run("listen", node, ["harness/bin/yard.ts", "listen", "--game", m.id, "--site", site ?? join(m.root, clientOf(m)!.dist), "--beside"], limitMs);
    const said = t.out.split("\n").find((l) => l.startsWith(`${m.id}: `))?.slice(m.id.length + 2);
    if (t.hung || t.code !== 0 || said === undefined) return { ...nothing(), advice: [{ code: "listen.unread", path: m.client!, message: `whether it is heard was not measured: ${t.hung ? "it took too long" : whyOf(t, 1)}` }] };
    return { ...nothing(), advice: [{ code: "listen", path: m.client!, message: `Listened to: ${said}` }] };
  };

  /** How long its first minute takes on a slow line, on the build there is. */
  const line = async (): Promise<PartOut> => {
    const t = await run("slow", node, ["harness/bin/yard.ts", "slow", "--game", m.id, "--site", site ?? join(m.root, clientOf(m)!.dist), "--beside"], limitMs);
    const said = t.out.split("\n").map((l) => l.trim()).filter((l) => /^(?:On a slow line|The (?:title|first whole page) waited|The numbers are too good)\b/.test(l));
    if (t.hung || t.code !== 0 || said.length === 0) return { ...nothing(), advice: [{ code: "slow.unread", path: m.client!, message: `how long it takes on a slow line was not measured: ${t.hung ? "it took too long" : whyOf(t, 1)}` }] };
    return { ...nothing(), advice: said.map((message) => ({ code: "slow", path: m.client!, message })) };
  };

  const touch = async (cards: readonly string[] = []): Promise<PartOut> => {
    rmSync(outFile("touch"), { force: true });
    const only = cards.flatMap((c) => ["--card", c]);
    const t = await run("touch", node, ["loops/touch.ts", "--game", m.id, "--asks", "--out", outFile("touch"), ...only], limitMs);
    if (t.hung) return { machine: `the cards were not all played in ${LIMITS["playable.part-minutes"].value} minutes` };
    const broke = machines(t);
    if (broke !== null) return { machine: broke };
    const r = read<Touched>("touch");
    // It holds a build for what it saw alone: a page it could not read is no finding of its own.
    if (r === null) return { ...nothing(), advice: [{ code: "touch.unread", path: m.client!, message: `no card was tried on the page: ${whyOf(t, 2)}` }] };
    return {
      findings: r.lines.filter(holds).map((l) => ({ kind: "stuck" as const, where: `${l.on.join(", ")}, ${l.gesture}`, what: l.what, again: `pnpm client:build --game ${m.id} && pnpm yard touch --game ${m.id} --asks${l.cards ? l.on.map((c) => ` --card "${c}"`).join("") : ""}` })),
      said: r.said,
      advice: r.lines.filter((l) => !holds(l)).map((l) => ({ code: `touch.${l.kind}`, path: l.on.join(", "), message: `${l.gesture}: ${l.what}` })),
    };
  };

  /**
   * A part's answer, a finding or a failure of the machine's asked again before it counts. `again`: how each finding is
   * asked again alone, where that is cheaper than the whole part.
   */
  const twice = async (name: PartName, part: () => Promise<PartOut>, again?: (f: Finding) => Promise<PartOut>): Promise<PartOut> => {
    const one = await part();
    if ("machine" in one) {
      say(`${name}: ${one.machine}; asked again`);
      return part();
    }
    if (one.findings.length === 0) return one;
    say(`${name}: ${one.findings.length} finding${one.findings.length === 1 ? "" : "s"} (${plain(one.findings[0]!.what).slice(0, 160)}); asked again`);
    if (again !== undefined) {
      const kept: Finding[] = [];
      for (const f of one.findings.slice(0, MOST_ASKED)) {
        const two = await again(f);
        if ("machine" in two) return two;
        kept.push(...two.findings.filter((x) => x.kind === f.kind));
      }
      return { ...one, findings: kept };
    }
    const two = await part();
    if ("machine" in two) return two;
    const met = new Set(one.findings.map((f) => `${f.kind}|${f.where}`));
    return { ...two, findings: two.findings.filter((f) => met.has(`${f.kind}|${f.where}`)) };
  };

  const asks = (name: PartName): boolean => i.parts?.includes(name) !== false;
  const told = new Set<PartName>();
  const tell = (name: PartName, out: PartOut): void => {
    if (told.has(name) || !asks(name)) return;
    told.add(name);
    say(`${name} (${(took.get(name) ?? 0).toFixed(1)} s): ${"machine" in out ? `not answered: ${plain(out.machine)}` : out.findings.length === 0 ? (out.said ?? "nothing found") : `${out.findings.length} finding${out.findings.length === 1 ? "" : "s"}`}`);
  };
  /** A part whose first answer stands, with nothing to ask again, is told as it ends: another may take minutes more. */
  const early = async (name: PartName, asked: Promise<PartOut>): Promise<PartOut> => {
    const out = await asked;
    if (!("machine" in out) && out.findings.length === 0) tell(name, out);
    return out;
  };

  try {
    const drawn = m.client !== undefined;
    const shell = drawn && MODULE.test(m.client!);
    // Side by side first, each asked once; what needs a second asking is asked after, alone.
    const typed = asks("types") ? early("types", types()) : Promise.resolve(nothing());
    // After the types and beside the walk, which takes longer than both.
    const carries = shell && asks("carry") ? typed.then(() => early("carry", carry())) : null;
    const builds = asks("build") ? early("build", drawn ? build() : Promise.resolve(nothing("the text game: it names no client yet"))) : Promise.resolve(nothing());
    // A client that is an app of its own is looked at by no other part, so this goes beside the walk.
    const alone = drawn && !shell && i.slow === true ? builds.then((b) => ("machine" in b || b.findings.length > 0 ? null : early("slow", line()))) : null;
    const aloneHeard = drawn && !shell && i.listen === true ? Promise.all([builds, alone]).then(([b]) => ("machine" in b || b.findings.length > 0 ? null : early("listen", heardIn()))) : null;
    const first = await Promise.all([typed, asks("walk") ? early("walk", walk()) : nothing(), builds]);
    /** The part, whose first answer is in already. */
    const asked = (one: PartOut, part: () => Promise<PartOut>): (() => Promise<PartOut>) => {
      let given = false;
      return () => {
        if (given) return part();
        given = true;
        return Promise.resolve(one);
      };
    };
    const outs: { readonly name: PartName; readonly out: PartOut }[] = [
      // The compiler's answer is the same twice.
      { name: "types", out: "machine" in first[0] ? await twice("types", asked(first[0], types)) : first[0] },
      {
        name: "walk",
        out: await twice("walk", asked(first[1], walk), (f) => {
          const name = /--run (\S+)$/.exec(f.again)?.[1];
          return walk(name !== undefined && (own || parseWalk(name) !== null) ? name : undefined);
        }),
      },
      { name: "build", out: await twice("build", asked(first[2], build)) },
      ...(carries === null ? [] : [{ name: "carry" as const, out: await carries }]),
    ];
    const built = outs[2]!.out;
    if (shell && !("machine" in built) && built.findings.length === 0) {
      i.drawing?.();
      const plays = asks("run") ? early("run", browser()) : null;
      const sounds = i.sound === true ? early("sound", sound()) : null;
      const slows = i.slow === true ? Promise.resolve(sounds).then(() => early("slow", line())) : null;
      const [drew, ran, used, heard, felt, slow, listened] = await Promise.all([own || !asks("pages") ? null : early("pages", pages()), plays, own || i.cards !== true ? null : early("touch", touch()), sounds, /* After the run, so that no more browsers stand open at once than before. */ i.hand === true ? Promise.resolve(plays).then(() => early("hand", manners())) : null, /* These two after the sound, one after the other, for the same reason. */ slows, i.listen === true ? Promise.all([sounds, slows]).then(() => early("listen", heardIn())) : null]);
      if (heard !== null) outs.push({ name: "sound", out: heard });
      if (felt !== null) outs.push({ name: "hand", out: felt });
      if (slow !== null) outs.push({ name: "slow", out: slow });
      if (listened !== null) outs.push({ name: "listen", out: listened });
      if (drew !== null) outs.push({ name: "pages", out: await twice("pages", asked(drew, pages)) });
      if (ran !== null) outs.push({ name: "run", out: await twice("run", asked(ran, browser), (f) => browser(Number(/--seed (\d+)$/.exec(f.again)?.[1] ?? 1))) });
      if (used !== null) outs.push({ name: "touch", out: await twice("touch", asked(used, touch), (f) => touch([...f.again.matchAll(/--card "([^"]+)"/g)].map((c) => c[1]!))) });
    }
    const measured = await alone;
    if (measured !== null) outs.push({ name: "slow", out: measured });
    const measuredHeard = await aloneHeard;
    if (measuredHeard !== null) outs.push({ name: "listen", out: measuredHeard });
    // A type error stops nobody from playing (the owner, 2026-12-21: the gate is advice): it holds only a game that the
    // other parts did not play through.
    const types0 = outs[0]!;
    if (!("machine" in types0.out) && outs.slice(1).every((o) => !("machine" in o.out) && o.out.findings.length === 0)) {
      const told = types0.out.findings.map((f): Fault => ({ code: "types", path: f.where, message: `${f.what}. The game plays all the same. See it: ${f.again}` }));
      outs[0] = { name: "types", out: { said: told.length === 0 ? types0.out.said : `type errors in ${told.length} file${told.length === 1 ? "" : "s"} it runs`, findings: [], advice: [...told, ...types0.out.advice] } };
    }
    const answered = outs.flatMap((o) => ("machine" in o.out ? [] : [o.out]));
    const stopped = outs.flatMap((o) => ("machine" in o.out ? [`${o.name}: ${plain(o.out.machine)}`] : []));
    for (const o of outs) tell(o.name, o.out);
    return {
      game: m.id,
      commit: i.commit,
      seconds: Math.round((performance.now() - t0) / 100) / 10,
      findings: answered.flatMap((o) => o.findings).map((f) => ({ ...f, where: plain(f.where), what: plain(f.what) })),
      said: answered.flatMap((o) => (o.said === null ? [] : [o.said])).join("; "),
      advice: answered.flatMap((o) => o.advice).map((f) => ({ ...f, path: plain(f.path), message: plain(f.message) })),
      machine: stopped.length === 0 ? null : stopped.join("; "),
    };
  } finally {
    removeDir(scratch);
  }
}

/** The most lines the hand's manners are said in: `yard hand` says them all, with pictures. */
const MOST_SAID = 6;
/** The most findings of one part asked again: a pack that throws everywhere is as unplayable at five as at fifty. */
const MOST_ASKED = 5;

/** Writes the answer whole, for a command to read. */
export function writePlayable(file: string, p: Playable): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(p, null, 2)}\n`);
}
