// What the loops run for a game (client.ts, steps.ts), read as a list, and what they leave behind them. From yard/:
//   node_modules/.bin/vitest run --project 'game*' loops/client

import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { clientOf, readManifest } from "../packages/core/node/manifest.ts";
import { PLAY_PLAN_ENV, derivePlan } from "../packages/shell/gfx/input/plan.ts";
import { testDir } from "../packages/tmp/src/test.ts";
import type { LoopPlan, LoopStep } from "./client.ts";
import { gfxInputPlan, gfxPlan, graphicsOf, phoneOf, planLines, runPlan } from "./client.ts";
import { YARD, clientSteps, forGame, needClient } from "./steps.ts";

const FOLDER = "games/probe/client", first = readManifest("four-dollars"), game: Manifest = { ...readManifest("probe"), client: `yard/${FOLDER}/index.ts` };
const firstG = graphicsOf(first, clientOf(first)!), g = graphicsOf(game, clientOf(game)!), all = (p: LoopPlan): readonly LoopStep[] => [...p.first, ...p.lanes.flat()];
afterEach(() => void (vi.unstubAllEnvs(), vi.restoreAllMocks()));

// 2026-12-09 and 2026-12-11: no loop ran a game's own client's types and tests, and a change of the rules broke 39 of them unseen.
it("a game is drawn by its own client, whose types and tests run with it", () => {
  const lines = planLines(gfxPlan(g, [], (f) => f.endsWith(`${FOLDER}/vitest.config.ts`), (d) => (d === FOLDER ? [FOLDER, `${FOLDER}/test`] : []))).join("\n");
  for (const does of [`tsc -p ${FOLDER}\n`, `tsc -p ${FOLDER}/test\n`, `vitest run --config ${FOLDER}/vitest.config.ts`, "packages/shell/bin/build.ts --game probe", "packages/shell/gfx/run.ts --game probe", "loops/facts.ts --game probe"]) expect(lines).toContain(does);
  expect(clientSteps(readManifest("stub-frame"), () => true).map((s) => s.args.at(-1))).toEqual(["client", "client/test", "client/vitest.config.ts"].map((f) => `games/stub-frame/${f}`));
});

it("a game with no client is drawn by no other's, and a step whose part it lacks is named", () => {
  const said = vi.spyOn(console, "log").mockImplementation(() => undefined);
  expect(() => needClient(readManifest("probe"), "pnpm gfx")).toThrow("probe has no client");
  expect(() => needClient({ ...game, client: "yard/packages/client" }, "pnpm gfx")).toThrow("which four-dollars names too");
  expect(forGame([{ name: "wiki:check", cmd: "node", args: [], needs: "wiki" }], readManifest("probe")).map((s) => s.name)).not.toContain("wiki:check");
  expect(said).toHaveBeenCalledWith(expect.stringMatching(/^not run wiki:check: probe has no wiki/));
});

// 2026-12-19: in a folder with "phone-" in its path the phone's run played every spec there is.
it("a game made for a phone is played by a finger, by the phone's specs alone, wherever the checkout stands", () => {
  const played = all(gfxPlan(g, [], () => false, () => [], true)).at(-1)!, only = new RegExp(played.args.at(-1)!);
  const specs = readdirSync(join(YARD, "packages/shell/gfx/input")).filter((f) => f.endsWith(".touch.spec.ts")), phone = specs.filter((f) => f.startsWith("phone-"));
  expect([phone.length > 0, played.args.filter((a) => a.startsWith("--project="))]).toEqual([true, ["--project=touch-chromium", "--project=touch-webkit"]]);
  for (const root of ["/w/yard", "/w/phone-lab/yard"]) expect(specs.filter((f) => only.test(`${root}/packages/shell/gfx/input/${f}`))).toEqual(phone);
  expect(all(gfxPlan(g, [], () => false, () => [], false)).map((s) => s.args.at(-1))).not.toContain(played.args.at(-1));
});

// 2026-12-19, twice: a client that did not load stopped the loop with a stack trace before its types could say why; and a copied
// checkout went on reading the original's files, so a game made for a phone in the copy was played on none.
it("what a client is made for is read again once it has changed, in a copied checkout too; one that does not load is played on a phone", async () => {
  const top = testDir("yard-forms-"), view = (root: string): string => join(root, FOLDER, "view.tsx"), made = (root: string, forms: string): void => (mkdirSync(dirname(view(root)), { recursive: true }), writeFileSync(view(root), forms));
  let loads = 0;
  const phone = async (root: string): Promise<boolean> => (await phoneOf({ ...game, root }, async (m) => (loads++, { forms: readFileSync(view(m.root), "utf8").split(" "), files: [view(m.root)] }), join(root, "forms.json"))).phone;
  const [a, b] = [join(top, "a"), join(top, "b")];
  made(a, "desk");
  expect([await phone(a), await phone(a), loads]).toEqual([false, false, 1]);
  cpSync(a, b, { recursive: true, preserveTimestamps: true });
  made(b, "desk phone");
  expect([await phone(b), await phone(a)]).toEqual([true, false]);
  made(a, "desk phone");
  expect(await phone(a)).toBe(true);
  expect(await phoneOf({ ...game, client: `yard/${FOLDER}/gone.ts` }, undefined, null)).toEqual({ phone: true, note: expect.stringMatching(/^probe's client did not load .*$/) });
});

// 2026-12-20: the run a spec plays was sought inside each spec, ten minutes each time, and the phone's ran out of time at the title.
it("the run that the specs play is found once, before them, and is this game's", () => {
  for (const steps of [all(gfxPlan(g, [], () => false, () => [], true)), all(gfxInputPlan(g, [], () => true))]) expect([steps.at(-2)!.label, steps.at(-2)!.gate, steps.at(-1)!.env?.[PLAY_PLAN_ENV]]).toEqual(["play plan", true, steps.at(-2)!.args.at(-1)]);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  const file = join(testDir("yard-plan-"), "play-plan.json"), run = { seed: 3, firstFight: "won", result: "lost", actions: 40 }, plan = { game: "no-such-game", player: "a stub", rule: "a rule", tried: [run], runs: [{ ...run, keys: ["k"] }] };
  vi.stubEnv(PLAY_PLAN_ENV, relative(YARD, file));
  writeFileSync(file, JSON.stringify(plan));
  expect(derivePlan("no-such-game")).toEqual(plan);
  writeFileSync(file, JSON.stringify({ ...plan, game: "another-game" }));
  expect(() => derivePlan("no-such-game")).toThrow(/^the play plan of no-such-game failed/);
});

/** A step that runs this line of JavaScript. */
const step = (label: string, js: string, more: Partial<LoopStep> = {}): LoopStep => ({ label, cmd: process.execPath, args: ["-e", js], quiet: true, ...more });

// 2026-12-08: a stage ended with two files changed that the first game's build writes anew.
it("a loop leaves the files its build writes as it found them, passed or failed", async () => {
  const file = join(testDir("yard-keeps-"), "CREDITS.md"), rewrite = (code: number) => step("build", `require("node:fs").writeFileSync(${JSON.stringify(file)}, "anew"); process.exit(${code})`);
  writeFileSync(file, "as committed");
  for (const code of [0, 1]) expect([await runPlan("a loop", { first: [rewrite(code)], lanes: [], keeps: [file] }), readFileSync(file, "utf8")]).toEqual([code === 0, "as committed"]);
  expect([gfxPlan(firstG, [], () => true).keeps?.length, gfxInputPlan(firstG, [], () => true).keeps?.length]).toEqual([2, 2]);
});

// 2026-12-08: a fresh checkout has no recorded frames of the first game, and the loop stopped there; then a recording that took too long
// stopped all the rest.
it("the frames a loop reads are recorded first where there are none, and one that takes too long holds back only what reads them", async () => {
  expect([gfxPlan(firstG, [], () => false).first[0]!.args[0], gfxPlan(firstG, [], () => true).first.some((s) => s.args[0] === "loops/frames.ts")]).toEqual(["loops/frames.ts", false]);
  const ran = join(testDir("yard-own-"), "ran"), mark = (label: string, more?: Partial<LoopStep>) => step(label, `require("node:fs").appendFileSync(${JSON.stringify(ran)}, "${label} ")`, more);
  const plan = (record: LoopStep): LoopPlan => ({ first: [record], lanes: [[mark("build"), mark("frames", { needsFrames: true })]] });
  expect([await runPlan("a loop", plan(step("record", "setTimeout(() => {}, 60000)", { gate: true, own: { budgetMs: 400 } }))), readFileSync(ran, "utf8")]).toEqual([true, "build "]);
  expect(await runPlan("a loop", plan(step("record", "process.exit(1)", { gate: true, own: { budgetMs: 60_000 } })))).toBe(false);
});
