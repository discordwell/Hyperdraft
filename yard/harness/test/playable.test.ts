// Whether a game can be played through (run/playable.ts): what holds it, what is only advice, and that nothing holds it that
// did not happen twice. The parts' own commands are scripted here; all of it together on the shell's stub is
// machine/playable-stub.test.ts.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, onTestFinished } from "vitest";
import type { Carried } from "../../loops/carried.ts";
import type { PageRun } from "../../loops/page-run.ts";
import type { Touched } from "../../loops/touch-lines.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { FirstPages } from "../run/first-pages.ts";
import { type Playable, type PlayableInput, playable } from "../run/playable.ts";
import type { Timed } from "../run/push.ts";
import type { SiteBuilt } from "../run/site-copy.ts";

const stub = readManifest("stub");
const timed = (over: Partial<Timed> = {}): Timed => ({ code: 0, out: "", err: "", hung: false, ms: 1, ...over });
const json = (args: readonly string[], v: unknown, code = 0): Timed => (writeFileSync(args[args.indexOf("--out") + 1]!, JSON.stringify(v)), timed({ code }));

type Part = "types" | "walk" | "carry" | "build" | "pages" | "run" | "touch" | "sound" | "hand" | "slow" | "listen";
/** What a part answers the first time it is asked, and the times after. */
type Script = Partial<Record<Part, (args: readonly string[], first: boolean) => Timed>>;
const pageRun = (over: Partial<PageRun> = {}): PageRun => ({ game: "stub", seed: 7, said: "a run played in a browser", finding: null, logged: [], notes: [], ...over });
const good: Script = {
  walk: (a) => json(a, { said: "60 of 60 runs to an end", findings: [] }),
  carry: (a) => json(a, { said: "80 stops carried", differs: [] } satisfies Carried),
  pages: (a) => json(a, { pages: 10, kinds: 3, failed: [], threw: null, advice: [] } satisfies FirstPages),
  run: (a) => json(a, pageRun()),
  touch: (a) => json(a, { game: "stub", said: "3 of 3 cards used", lines: [], seconds: 2, laps: {} } satisfies Touched),
};

let calls: string[];
beforeEach(() => void (calls = []));
/** Asks the question of the stub with these parts' answers in place of the good ones. */
const ask = (script: Script, over: Partial<PlayableInput> = {}): Promise<Playable> =>
  playable({ cards: true, manifest: stub, changed: [], commit: "abc", run: async (part, _cmd, args) => {
    const first = !calls.includes(part);
    calls.push(part);
    return (script[part as Part] ?? good[part as Part] ?? (() => timed()))(args, first);
  }, ...over });
const holds = async (script: Script, over: Partial<PlayableInput> = {}) => (await ask(script, over)).findings.map((f) => `${f.kind}: ${f.where}`);

const boom = { kind: "crash", where: "The Boss, act 3", what: "endTurn threw: boom", again: "pnpm sim:walk --game stub --run held:greedy:hard:1004" };
const stuck = { kind: "stuck", where: "the fight page", what: "no way on" } as const;
const asks: Touched["lines"][number] = { kind: "no-answer", on: ["Peek"], cards: true, gesture: "played", what: "the game waits and it draws no control at all", see: "" };
const touched = (lines: Touched["lines"]): Touched => ({ game: "stub", said: "", lines, seconds: 2, laps: {} });
const threw = { place: "a", kind: "jab", size: "1024x768", step: null, how: "laid", fault: "threw", message: "x is undefined" } as const;

describe("a game", () => {
  it("that every part finds whole can be played through", async () => {
    expect(await ask({})).toMatchObject({ findings: [], advice: [], machine: null });
  });

  // The touch line: a card whose question no page drew an answer to (2026-12-20), which no whole run had met.
  it.each<[string, string, Script]>([
    ["a run of its rules crashes", "crash: The Boss, act 3", { walk: (a, first) => json(a, { said: "", findings: first ? [boom] : [boom] }, 1) }],
    ["its client does not build", `no-build: ${stub.client}`, { build: () => timed({ code: 1, err: "Could not resolve ./gone.ts" }) }],
    ["its page takes nothing it offers", "stuck: the fight page", { run: (a) => json(a, pageRun({ finding: stuck }), 1) }],
    ["a card asks what nothing drawn answers", "stuck: Peek, played", { touch: (a) => json(a, touched([asks]), 1) }],
    ["a page throws with a card on it", "crash: the page with jab laid", { pages: (a) => json(a, { pages: 9, kinds: 2, failed: [threw], threw: null, advice: [] } satisfies FirstPages) }],
    ["its own module does not load", `no-start: ${stub.pack.module}`, { walk: () => timed({ code: 1, err: "SyntaxError: gone is not exported" }) }],
  ])("cannot where %s", async (_why, finding, script) => expect(await holds(script)).toEqual([finding]));

  it("is not held by what did not happen twice", async () => {
    expect(await holds({ walk: (a, first) => json(a, { said: "", findings: first ? [boom] : [] }) })).toEqual([]);
    expect(await holds({ build: (_a, first) => timed({ code: first ? 1 : 0, err: "killed" }) })).toEqual([]);
    expect(await holds({ run: (a, first) => json(a, pageRun({ finding: first ? stuck : null })) })).toEqual([]);
    expect(await holds({ touch: (a, first) => json(a, touched(first ? [asks] : [])) })).toEqual([]);
  });

  it("is not judged where the machine stops a part twice", async () => {
    const cases: readonly Script[] = [{ walk: () => timed({ code: null, hung: true }) }, { build: () => timed({ code: 1, err: "ENOSPC: no space left on device, write" }) }, { run: () => timed({ code: 75, err: "page-run: no browser could be started" }) }];
    for (const script of cases) expect(await ask(script)).toMatchObject({ findings: [], machine: expect.anything() });
  });

  // The owner, 2026-12-21: "The gate should be advice."
  it("is only advised of how it sounds, how long it takes, how its hand behaves, and what a run in the next build would lose", async () => {
    const broken = () => timed({ code: 1, err: "it broke" }), all = { sound: true, hand: true, slow: true, listen: true };
    const p = await ask({ sound: broken, hand: broken, slow: broken, listen: broken, carry: (a) => json(a, { said: "", differs: [{ path: "run.gold", was: "6", is: "1", run: "seed 1", stop: "act 1 shop", stops: 39 }] } satisfies Carried, 1) }, all);
    expect([p.findings, p.machine, p.advice.length]).toEqual([[], null, 5]);
  });

  // 2026-12-22: it said NOT PLAYABLE of any game with rules of its own, as each part read the pack as core's.
  it("with rules of its own is walked by its own engine, and none of its pages is drawn by core's", async () => {
    let walked = "";
    expect(await holds({ walk: (a, first) => ((walked = a[0]!), good.walk!(a, first)) }, { manifest: { ...stub, client: "yard/games/stub-frame/client/index.tsx", rules: "own" } as typeof stub })).toEqual([]);
    expect(walked).toBe("loops/own-walk.ts");
    expect(calls).not.toContain("pages");
  });

  // 2026-12-22: it said NOT PLAYABLE of a game it had just played to its ending, for a type error.
  it("that was played to its end is not held by a type error, and one that was not is", async () => {
    const manifest = readManifest("stub-frame"), types = (): Timed => timed({ code: 2, out: "games/stub-frame/client/skin.tsx(3,7): error TS2322: Type 'string' is not assignable to type 'number'." });
    expect(await holds({ types }, { manifest })).toEqual([]);
    expect(await holds({ types, walk: (a) => json(a, { said: "", findings: [boom] }, 1) }, { manifest })).toContain("no-build: yard/games/stub-frame/client/skin.tsx");
  });

  // 2026-12-22: the site builds from a copy that is in no git, so what only this tree could build came out without its pictures.
  it("is played as the site builds it, and says first where the site cannot", async () => {
    const played: string[] = [];
    const built = (b: SiteBuilt): Script => ({ build: (a) => (writeFileSync(a[a.indexOf("--report") + 1]!, JSON.stringify(b)), timed()), run: (a) => (played.push(a.join(" ")), json(a, pageRun())) });
    await ask(built({ site: "/a/site", why: null, lacking: [] }));
    expect(played[0]).toContain("--site /a/site");
    const p = await ask(built({ site: null, why: "shelf:build: Could not resolve ./art/one.png", lacking: [] }));
    expect([p.findings, p.advice[0]!.message]).toEqual([[], expect.stringMatching(/^THE SITE CANNOT BUILD IT.*Could not resolve/)]);
    // 2026-12-25: a game whose wiki cannot be made. One line in the middle of a long build was all that said so.
    const without = await ask(built({ site: "/a/site", why: null, lacking: [] }), { manifest: readManifest("moult") });
    expect([without.findings, without.advice.map((a) => a.code)]).toEqual([[], ["site.no-wiki"]]);
    // 2026-12-25: Santa Claude's wiki was built with every frame empty, and nothing said so.
    const site = testDir("yard-bare-wiki-"), frames = (n: number) => Array.from({ length: n }, (_, i) => `<img data-art="card/${i}" alt="">`).join("");
    onTestFinished(() => rmSync(site, { recursive: true, force: true }));
    mkdirSync(join(site, "wiki"));
    for (const f of ["entries.json", "index.html"]) writeFileSync(join(site, "wiki", f), `<img src="art/one.webp" data-art="card/one">${frames(f === "index.html" ? 6 : 0)}`);
    const bare = await ask(built({ site, why: null, lacking: [] }), { manifest: readManifest("moult") });
    expect([bare.findings, bare.advice.map((a) => [a.code, a.message])]).toEqual([[], [["site.wiki-bare", expect.stringContaining("6 of the 7 pictures")]]]);
  });
});

// Two bugs, 2026-12-22: the line ended in the bundler's own stack and gave no reason; and of a file that does not parse it said
// "Transform failed with 1 error:" and no more.
it.each([
  ["it throws", "✗ Build failed in 22.73s\nerror during build:\nBuild failed with 1 error:\n\n[plugin yard-pictures]\nReferenceError: window is not defined\n    at eval (/w/yard/games/stub/client/fight.tsx:168:1)\n    at async ModuleRunner.import (file:///w/yard/node_modules/vite/dist/node/module-runner.js:1436:69)\n ELIFECYCLE  Command failed with exit code 1.", "ReferenceError: window is not defined at eval (yard/games/stub/client/fight.tsx:168:1)"],
  ["it does not parse", "[INEFFECTIVE_DYNAMIC_IMPORT] a warning of the build\nerror during build:\nBuild failed with 1 error:\n\n[plugin yard-pictures] /w/yard/games/x/client/fight.tsx\nError: Transform failed with 1 error:\n\n[PARSE_ERROR] Unexpected token\n     ╭─[ ../../games/x/client/fight.tsx:244:11 ]\n 244 │ const x = ;\n    at transformWithOxc (file:///w/yard/node_modules/vite/dist/node/chunks/node.js:7061:19)", "[PARSE_ERROR] Unexpected token yard/games/x/client/fight.tsx:244:11"],
])("a build that fails as %s is told by its reason and the game's own line", async (_how, err, reason) => {
  expect((await ask({ build: () => timed({ code: 1, err }) })).findings[0]!.what).toBe(`the client does not build: ${reason}`);
});
