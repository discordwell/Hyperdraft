// The one question that holds a stage's work back (run/playable.ts): what each part's answer comes to, and that a finding
// counts only when it comes twice. The parts' own commands are scripted here; the walk is tested where it lives
// (packages/sim/test/walk.test.ts), the page sweep by its check's plant, and all of it together on the shell's stub in
// test/machine/playable-stub.test.ts.

import { writeFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import type { Carried } from "../../loops/carried.ts";
import type { PageRun } from "../../loops/page-run.ts";
import type { Touched } from "../../loops/touch-lines.ts";
import type { FirstPages } from "../run/first-pages.ts";
import { type Playable, type PlayableInput, playable, runsOf, typeFindings } from "../run/playable.ts";
import type { Timed } from "../run/push.ts";
import type { SiteBuilt } from "../run/site-copy.ts";

const stub = readManifest("stub");
const timed = (over: Partial<Timed> = {}): Timed => ({ code: 0, out: "", err: "", hung: false, ms: 1, ...over });
const outOf = (args: readonly string[]): string => args[args.indexOf("--out") + 1]!;
const json = (args: readonly string[], v: unknown, code = 0): Timed => (writeFileSync(outOf(args), JSON.stringify(v)), timed({ code }));

type Part = "types" | "walk" | "carry" | "build" | "pages" | "run" | "touch" | "sound" | "hand" | "slow" | "listen";
type Script = Partial<Record<Part, (args: readonly string[], nth: number) => Timed>>;

let calls: string[] = [];
afterEach(() => void (calls = []));

const good: Required<Script> = {
  types: () => timed(),
  walk: (a) => json(a, { said: "60 of 60 runs to an end at real health", findings: [] }),
  carry: (a) => json(a, { said: "80 stops of 2 runs carried into the next build, each as it was", differs: [] } satisfies Carried),
  build: () => timed(),
  pages: (a) => json(a, { pages: 10, kinds: 3, failed: [], threw: null, advice: [] } satisfies FirstPages),
  run: (a) => json(a, { game: "stub", seed: 1, said: "a run played in a browser: won in 9 actions", finding: null, logged: [], notes: [] } satisfies PageRun),
  touch: (a) => json(a, { game: "stub", said: "3 of 3 cards used once", lines: [], seconds: 2, laps: {} } satisfies Touched),
  sound: () => timed({ out: "45 s of play: -18 LUFS" }),
  hand: () => timed({ out: "hand stub: hands of 5, 10 cards, and 1 list (deck), looked at in 1728x934: 9 s\n  covered: hand of 10: the neighbours stand over a raised card\n  pictures: /tmp/sheet.jpg" }),
  slow: () => timed({ out: "stub, a first visit, 1728x934, new-regular pressed\n  On a slow line (130 KB a second, 350 ms): the title after 0.9 s (goal 3), the first whole page 6.1 s after the press (goal 5).\n  The first whole page waited for page.js 335 KB\n  title: 35 KB in 1 files" }),
  listen: () => timed({ out: "stub: silent 11 of 14 s on the title: sea has not begun\n  on the title: - - -30 dB each 0.7 s" }),
};

/** Asks the question of the stub with these parts' answers in place of the good ones. */
function ask(script: Script, changed: readonly string[] = [], manifest = stub, asked: Pick<PlayableInput, "sound" | "hand" | "slow" | "listen"> = {}): Promise<Playable> {
  const nth = new Map<string, number>();
  return playable({
    cards: true,
    ...asked,
    manifest,
    changed,
    commit: "abc",
    run: async (part, _cmd, args) => {
      const n = (nth.get(part) ?? 0) + 1;
      nth.set(part, n);
      calls.push(`${part}${args.includes("--run") ? ` ${args[args.indexOf("--run") + 1]}` : ""}`);
      return (script[part] ?? good[part])(args, n);
    },
  });
}

describe("whether a game can be played through", () => {
  it("is yes when every part comes back clean, each asked once", async () => {
    const p = await ask({});
    expect(p).toMatchObject({ game: "stub", commit: "abc", findings: [], advice: [], machine: null });
    expect(p.said).toBe("60 of 60 runs to an end at real health; its client builds; 80 stops of 2 runs carried into the next build, each as it was; a run played in a browser: won in 9 actions; 3 of 3 cards used once");
    expect([...calls].sort()).toEqual(["build", "carry", "pages", "run", "touch", "types", "types", "walk"]);
  });

  it("says what the next build would change of a run that waits, and holds nothing for it", async () => {
    const differs = [{ path: "run.gold", was: "6", is: "1", run: "seed 1", stop: "act 1 shop", stops: 39 }];
    const p = await ask({ carry: (a) => json(a, { said: "80 stops of 2 runs carried into the next build", differs } satisfies Carried, 1) });
    expect(p).toMatchObject({ findings: [], machine: null, advice: [{ message: expect.stringContaining("run.gold: 6 came back as 1 (seed 1, act 1 shop; 39 stops)") }] });
    expect((await ask({ carry: () => timed({ code: 1, err: "boom" }) }))).toMatchObject({ findings: [], machine: null, advice: [{ message: expect.stringContaining("was not tried: boom") }] });
  });

  it("says how the build sounds where asked, and holds nothing for it", async () => {
    const told = async (script: Script) => (({ findings, machine, advice }) => ({ findings, machine, said: advice.map((a) => a.message) }))(await ask(script, [], stub, { sound: true }));
    expect(await told({})).toEqual({ findings: [], machine: null, said: ["45 s of play: -18 LUFS"] });
    expect(await told({ sound: () => timed({ code: 1, err: "No place yet." }) })).toEqual({ findings: [], machine: null, said: ["how it sounds was not measured: No place yet."] });
  });

  it("says how long the first minute takes on a slow line where asked, and what it waited for past the goal, and holds nothing for it", async () => {
    const p = await ask({}, [], stub, { slow: true });
    expect(p).toMatchObject({ findings: [], machine: null });
    expect(p.advice.map((a) => a.message)).toEqual(["On a slow line (130 KB a second, 350 ms): the title after 0.9 s (goal 3), the first whole page 6.1 s after the press (goal 5).", "The first whole page waited for page.js 335 KB"]);
    expect(await ask({ slow: () => timed({ code: 75, err: "no browser could be started" }) }, [], stub, { slow: true })).toMatchObject({ findings: [], machine: null, advice: [{ message: "how long it takes on a slow line was not measured: no browser could be started" }] });
  });

  it("says how much of its title and first fight is silent where asked, in one line, and holds nothing for it", async () => {
    expect(await ask({}, [], stub, { listen: true })).toMatchObject({ findings: [], machine: null, advice: [{ message: "Listened to: silent 11 of 14 s on the title: sea has not begun" }] });
    expect(await ask({ listen: () => timed({ code: 75, err: "no browser could be started" }) }, [], stub, { listen: true })).toMatchObject({ findings: [], machine: null, advice: [{ message: "whether it is heard was not measured: no browser could be started" }] });
  });

  it("says how the hand and the lists of cards behave where asked, without the way to the pictures, and holds nothing for it", async () => {
    const p = await ask({}, [], stub, { hand: true });
    expect(p).toMatchObject({ findings: [], machine: null, advice: [{ code: "hand", message: "covered: hand of 10: the neighbours stand over a raised card" }] });
    expect(p.said).toContain("hands of 5, 10 cards");
    expect(await ask({ hand: () => timed({ code: 1, err: "no page came up" }) }, [], stub, { hand: true })).toMatchObject({ findings: [], machine: null, advice: [{ message: "how its hand of cards behaves was not looked at: no page came up" }] });
  });

  it("is no for a run that crashes, with the run to walk again, walked again alone before it counts", async () => {
    const crash = { kind: "crash", where: "The Boss, act 3, turn 2", what: "endTurn threw: boom", again: "pnpm sim:walk --game stub --run held:greedy:hard:1004" };
    const p = await ask({ walk: (a) => json(a, { said: "walked", findings: [crash] }, 1) });
    expect(p.findings).toEqual([crash]);
    expect(calls.filter((c) => c.startsWith("walk"))).toEqual(["walk", "walk held:greedy:hard:1004"]);
  });

  it("drops a finding that does not come twice", async () => {
    const crash = { kind: "crash", where: "a fight", what: "threw", again: "pnpm sim:walk --game stub --run real:greedy:hard:1004" };
    expect((await ask({ walk: (a, n) => json(a, { said: "walked", findings: n === 1 ? [crash] : [] }) })).findings).toEqual([]);
    expect((await ask({ build: (_a, n) => timed({ code: n === 1 ? 1 : 0, err: "killed" }) })).findings).toEqual([]);
    const stuck = { kind: "stuck", where: "the fight page", what: "no way on" } as const;
    const run = (finding: PageRun["finding"]): PageRun => ({ game: "stub", seed: 4, said: "played", finding, logged: [], notes: [] });
    expect((await ask({ run: (a, n) => json(a, run(n === 1 ? stuck : null)) })).findings).toEqual([]);
  });

  it("is no for a client that does not build, and opens no page of it", async () => {
    const p = await ask({ build: () => timed({ code: 1, err: "Could not resolve ./gone.ts" }) });
    expect(p.findings).toEqual([{ kind: "no-build", where: stub.client, what: "the client does not build: Could not resolve ./gone.ts", again: "pnpm client:build --game stub" }]);
    expect(calls.filter((c) => c === "pages" || c === "run" || c === "touch")).toEqual([]);
  });

  // A bundler prints its own stack after the error (2026-12-22): the line said `at async CAC.<anonymous>` and no reason.
  it("gives the error a build failed on, and the game's line it names, not the end of the bundler's stack", async () => {
    const err = `✗ Build failed in 22.73s
error during build:
Build failed with 1 error:

[plugin yard-pictures]
ReferenceError: window is not defined
    at eval (/w/yard/games/stub/client/fight.tsx:168:1)
    at async ModuleRunner.import (file:///w/yard/node_modules/vite/dist/node/module-runner.js:1436:69)
    at async CAC.<anonymous> (file:///w/yard/node_modules/vite/dist/node/cli.js:1032:3) {
  errors: [Getter/Setter]
}
 ELIFECYCLE  Command failed with exit code 1.`;
    const p = await ask({ build: () => timed({ code: 1, err }) });
    expect(p.findings.map((f) => f.what)).toEqual(["the client does not build: ReferenceError: window is not defined at eval (yard/games/stub/client/fight.tsx:168:1)"]);
  });

  // The site builds from a copy that is in no git (2026-12-22): what only this tree can build is played, and said first.
  it("plays the site's own build; where the site cannot build it, plays the tree's and says so", async () => {
    const told = (built: SiteBuilt) => (a: readonly string[]): Timed => (writeFileSync(a[a.indexOf("--report") + 1]!, JSON.stringify(built)), timed());
    const ran: (readonly string[])[] = [];
    const run = (a: readonly string[]): Timed => (ran.push(a), good.run(a, 1));
    const p = await ask({ build: told({ site: "/a/site", why: null, lacking: ["yard/games/stub/art/one.png"] }), run });
    expect(p.findings).toEqual([]);
    expect(ran[0]!.join(" ")).toContain("--site /a/site");
    expect(p.advice).toEqual([{ code: "site.lacks", path: "yard/games/stub", message: "git ignores files of the game, so the site never has them: no commit holds yard/games/stub/art/one.png" }]);
    const q = await ask({ build: told({ site: null, why: "shelf:build: Could not resolve ./art/one.png", lacking: [] }), run });
    expect(q.findings).toEqual([]);
    expect(ran[1]).not.toContain("--site");
    expect(q.advice[0]!.message).toMatch(/^THE SITE CANNOT BUILD IT, though this tree can: shelf:build: Could not resolve/);
  });

  it("is no for a page that throws or draws nothing with a card on it; a card left out is advice, and so is what the game's words or credits lack", async () => {
    const at = { place: "a", kind: "jab", size: "1024x768", step: null } as const;
    const failed: FirstPages["failed"] = [
      { ...at, how: "in hand", fault: "threw", message: "x is undefined" },
      { ...at, how: "laid", fault: "threw", message: "x is undefined" },
      { ...at, kind: "duck", how: "offered", fault: "card not drawn", message: "Duck is not drawn" },
    ];
    const lacks = { code: "credits", path: "its client", message: "no CREDITS button on the title" };
    const p = await ask({ pages: (a) => json(a, { pages: 9, kinds: 2, failed, threw: null, advice: [lacks] } satisfies FirstPages) });
    expect(p.findings).toEqual([{ kind: "crash", where: "the page with jab laid", what: "it throws: x is undefined", again: "cd yard && node harness/run/first-pages.ts --game stub --out /dev/stdout" }]);
    expect(p.advice).toEqual([{ code: "page.card-undrawn", path: "duck offered", message: "Duck is not drawn" }, lacks]);
  });

  it("is no for a page that would not take what it offers, with the seed; what the page logged and got past is advice", async () => {
    const finding = { kind: "refused", where: "the fight page, after 3 actions", what: "the page offers end and does not take it" } as const;
    const p = await ask({ run: (a) => json(a, { game: "stub", seed: 7, said: "not finished in 3 actions", finding, logged: ["a warning\nat x"], notes: [] }, 1) });
    expect(p.findings).toEqual([{ ...finding, again: "pnpm client:build --game stub && node loops/page-run.ts --game stub --seed 7" }]);
    expect(p.advice.map((f) => f.message)).toEqual(["a warning"]);
  });

  // A card whose question no page drew an answer to (2026-12-20): no run of `yard playable` had met it.
  it("is no for a card that asks what nothing drawn answers, tried again alone before it counts; every other line is advice", async () => {
    const see = "pnpm yard look --game stub";
    const lock: Touched["lines"][number] = { kind: "no-answer", on: ["Peek", "Peer"], cards: true, gesture: "played", what: "the game waits (scryPlace) and it draws no control at all", see };
    const dead: Touched["lines"][number] = { kind: "none-dead", on: ["Toss"], cards: true, gesture: "played, then nothing chosen", what: "nothing drawn does it", see };
    const told = (lines: Touched["lines"]): Touched => ({ game: "stub", said: "3 of 3 cards used once", lines, seconds: 2, laps: {} });
    const seen: string[] = [];
    const p = await ask({ touch: (a, n) => (seen.push(a.slice(a.indexOf("--out") + 2).join(" ")), json(a, told(n === 1 ? [lock, dead] : [lock]), 1)) });
    expect(p.findings).toEqual([{ kind: "stuck", where: "Peek, Peer, played", what: lock.what, again: 'pnpm client:build --game stub && pnpm yard touch --game stub --asks --card "Peek" --card "Peer"' }]);
    expect(p.advice).toEqual([{ code: "touch.none-dead", path: "Toss", message: "played, then nothing chosen: nothing drawn does it" }]);
    expect(seen).toEqual(["", "--card Peek --card Peer"]);
    expect((await ask({ touch: (a, n) => json(a, told(n === 1 ? [lock] : [])) })).findings).toEqual([]);
  });

  it("is not answered when the machine stops a part twice, and says nothing of the game", async () => {
    const cases: readonly Script[] = [{ walk: () => timed({ code: null, hung: true }) }, { build: () => timed({ code: 1, err: "ENOSPC: no space left on device, write" }) }, { run: () => timed({ code: 75, err: "page-run: no browser could be started" }) }, { types: () => timed({ code: null }) }];
    for (const script of cases) {
      const p = await ask(script);
      expect([p.findings, p.machine === null]).toEqual([[], false]);
    }
    expect((await ask({ walk: (a, n) => (n === 1 ? timed({ code: null, hung: true }) : good.walk(a, n)) })).machine).toBeNull();
  });

  it("is no when the game's own module does not load", async () => {
    const p = await ask({ walk: () => timed({ code: 1, err: "SyntaxError: gone is not exported" }) });
    expect(p.findings).toMatchObject([{ kind: "no-start", where: stub.pack.module, what: expect.stringContaining("gone is not exported") }]);
  });

  it("reads a game with no client yet by its rules alone", async () => {
    const { client: _none, ...text } = stub;
    const p = await ask({}, [], text as typeof stub);
    expect(p.findings).toEqual([]);
    expect(p.said).toContain("the text game");
    expect([...calls].sort()).toEqual(["types", "walk"]);
  });

  // It said NOT PLAYABLE of any such game, since each part read the pack as core's (2026-12-22, found on Student Driver).
  it("walks a game with rules of its own through its own engine, and draws none of its pages by core's", async () => {
    const own = { ...stub, client: "yard/games/stub-frame/client/index.tsx", rules: "own" } as typeof stub;
    let walked: readonly string[] = [];
    const p = await ask({ walk: (a) => ((walked = a), good.walk(a, 1)) }, [], own);
    expect(p.findings).toEqual([]);
    expect(walked[0]).toBe("loops/own-walk.ts");
    expect([...calls].sort()).toEqual(["build", "carry", "run", "types", "types", "walk"]);
  });

  it("names no folder of this machine", async () => {
    const p = await ask({ build: () => timed({ code: 1, err: `failed at ${stub.root}/yard/games/stub/x.ts` }) });
    expect(p.findings[0]!.what).toBe("the client does not build: failed at yard/games/stub/x.ts");
  });
});

describe("a type error", () => {
  const read = (out: string, changed: readonly string[] = []) => typeFindings(out, { game: "stub-frame", project: "games/stub-frame/client", runs: runsOf(readManifest("stub-frame")), changed });
  const line = (file: string) => `${file}(3,7): error TS2322: Type 'string' is not assignable to type 'number'.`;

  it("holds in a module the game runs, and in shared code the stage changed", () => {
    const own = read(line("games/stub-frame/client/skin.tsx"));
    expect(own.findings).toEqual([{ kind: "no-build", where: "yard/games/stub-frame/client/skin.tsx", what: "does not compile: line 3: error TS2322: Type 'string' is not assignable to type 'number'.", again: "cd yard && node_modules/.bin/tsc -p games/stub-frame/client" }]);
    expect(read(line("packages/core/src/rules.ts"), ["yard/packages/core/src/rules.ts"]).findings).toHaveLength(1);
    expect(read("error TS18003: No inputs were found in config file.").findings).toHaveLength(1);
  });

  // Met on the living lead's game, 2026-12-22: it said NOT PLAYABLE of a game it had just played to its ending.
  it("is advice too once the game was played through, and holds one that was not", async () => {
    const types = (): Timed => timed({ code: 2, out: line("games/stub-frame/client/skin.tsx") });
    const frame = readManifest("stub-frame");
    const played = await ask({ types }, [], frame);
    expect(played.findings).toEqual([]);
    expect(played.advice.map((a) => a.path)).toContain("yard/games/stub-frame/client/skin.tsx");
    const crash = { kind: "crash", where: "The Boss", what: "endTurn threw: boom", again: "pnpm sim:walk --game stub-frame --run held:greedy:hard:1004" };
    const not = await ask({ types, walk: (a) => json(a, { said: "walked", findings: [crash] }, 1) }, [], frame);
    expect(new Set(not.findings.map((f) => f.kind))).toEqual(new Set(["no-build", "crash"]));
  });

  it("is advice in a test, in a file the game does not run, and in shared code another stage changed", () => {
    for (const f of ["games/stub-frame/client/test/skin.test.tsx", "games/stub-frame/bible/plan.ts", "packages/core/src/rules.ts", "packages/wiki/src/pages.ts"]) {
      const r = read(line(f));
      expect([f, r.findings.length, r.advice.map((a) => a.path)]).toEqual([f, 0, [`yard/${f}`]]);
    }
  });
});
