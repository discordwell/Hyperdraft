// The model pilot in the browser (DESIGN 2.2's J1 row: "one model pilot on the first 20 minutes in the browser"; J1.md:
// "the intro, the home, three fights, a shop"). A model plays the served build from the title as a newcomer would: at
// each moment it is shown the page's picture and the actions legal there, by their names, and picks one; the pilot makes
// it by the game's own gesture (packages/shell/gfx/drive.ts `perform`) and goes on, until the minutes run out or the
// run ends. It plays the shell's build only: a client with a build of its own plays its own e2e.
//
//   pnpm pilot --game <id> [--minutes 20] [--model claude-sonnet-5-5] [--out <file.json>] [--dist <dir>]
//
// The model is called through the signed-in claude CLI, as the readers are (harness/readers/models.ts): the picture
// and the words, no tools, no settings. It is told nothing of the game but what the page shows. What the pilot keeps
// (--out): each action with the page it was made on and the model's line on what it thinks is happening, the pages it
// reached, the console errors and refused gestures. It is a reading for the round's lookers, and fails (exit 1) only
// on what is broken: an error on the page, a gesture the page refused, or a run that never left the title. Exit 2 on
// misuse; 3 when the model did not answer.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { launch } from "../packages/shell/gfx/browser.ts";
import { perform, still } from "../packages/shell/gfx/drive.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import type { ShellHooks } from "../packages/shell/src/page.ts";
import { ManifestError } from "../packages/core/node/manifest.ts";
import { runTool } from "../harness/readers/models.ts";
import { graphicsOf } from "./client.ts";
import { loopGame, needClient } from "./steps.ts";

type Win = { __yard: ShellHooks };
type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;

const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);
/** The pilot's default model: a newcomer's eyes at a reader's price. */
export const PILOT_MODEL = "claude-sonnet-5-5";
/** The minutes the row names. */
export const PILOT_MINUTES = 20;
/** The most actions one pilot makes, whatever the minutes. */
const MAX_ACTIONS = 400;

export type PilotStep = { readonly at: number; readonly page: string; readonly over: string | null; readonly action: string; readonly note: string; readonly refused: string | null };
export type PilotRecord = {
  readonly game: string;
  readonly model: string;
  readonly minutes: number;
  readonly actions: number;
  /** Pages reached, by kind, and how many fights and services were entered. */
  readonly pages: Readonly<Record<string, number>>;
  readonly fights: number;
  readonly services: number;
  readonly intro: boolean;
  readonly ended: string | null;
  readonly errors: readonly string[];
  readonly refused: number;
  readonly steps: readonly PilotStep[];
};

/** What the model is asked at one moment: the picture, and the legal actions by number and name. */
export function promptAt(legal: readonly { readonly name: string }[]): string {
  return [
    "You are playing this game for the first time. This screenshot is what you see now. You may take one of these actions:",
    ...legal.map((l, i) => `${i + 1}. ${l.name}`),
    "",
    "Play to win, as a new player would from what the screen shows. Reply with a JSON object only: `pick`, the number of the action you take, and `note`, one short sentence on what you think is happening and why you pick it.",
  ].join("\n");
}

const SCHEMA = (n: number) => JSON.stringify({ type: "object", properties: { pick: { type: "integer", minimum: 1, maximum: n }, note: { type: "string" } }, required: ["pick", "note"], additionalProperties: false });

/** One model call: the picture and the legal actions; the pick (1-based) and its line, or why there is none. */
async function ask(model: string, png: Buffer, legal: readonly { readonly name: string }[]): Promise<{ readonly pick: number; readonly note: string } | { readonly fault: string }> {
  const dir = mkdtempSync(join(tmpdir(), "yard-pilot-"));
  try {
    const msg = { type: "user", message: { role: "user", content: [{ type: "image", source: { type: "base64", media_type: "image/png", data: png.toString("base64") } }, { type: "text", text: promptAt(legal) }] } };
    const args = ["-p", "--model", model, "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--tools", "", "--system-prompt", "You play a video game from its screen alone.", "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--json-schema", SCHEMA(legal.length)];
    const r = await runTool("claude", args, { cwd: dir, stdin: `${JSON.stringify(msg)}\n`, limitMs: 240_000 });
    if (r.missing) return { fault: "the claude CLI is not on this machine's path" };
    const result = r.out.split("\n").flatMap((l) => {
      try {
        const o = JSON.parse(l) as Record<string, unknown>;
        return o["type"] === "result" ? [o] : [];
      } catch {
        return [];
      }
    }).at(-1);
    const out = (result?.["structured_output"] ?? null) as { pick?: unknown; note?: unknown } | null;
    if (out === null || typeof out.pick !== "number" || out.pick < 1 || out.pick > legal.length) return { fault: `no pick: ${(r.err || r.out).trim().split("\n").slice(-2).join(" ").slice(0, 200)}` };
    return { pick: out.pick, note: typeof out.note === "string" ? out.note.slice(0, 200) : "" };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const kindOf = (page: Page): Promise<string> => page.evaluate(() => document.body.getAttribute("data-page-kind") ?? "title");
const overOf = (page: Page): Promise<string | null> => page.evaluate(() => document.body.getAttribute("data-page-over"));

/** Plays from the title for `minutes`, the model picking each action. */
export async function pilot(o: { readonly url: string; readonly game: string; readonly model: string; readonly minutes: number; readonly log?: (l: string) => void }): Promise<PilotRecord | { readonly fault: string }> {
  const log = o.log ?? (() => {});
  const browser = await launch();
  const steps: PilotStep[] = [];
  const pages: Record<string, number> = {};
  let fights = 0;
  let services = 0;
  let intro = false;
  let refused = 0;
  let ended: string | null = null;
  const t0 = Date.now();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(`${o.url}index.html?hooks=1`);
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    // The shell's own title and new-run pages, by their controls: the newcomer's first press.
    await page.locator('[data-control="new-run"]').click();
    await page.locator('[data-setting="difficulty-regular"]').click();
    await page.locator('[data-control="start"]').click();
    await still(page);
    let last = "";
    while (Date.now() - t0 < o.minutes * 60_000 && steps.length < MAX_ACTIONS) {
      await still(page);
      const kind = await kindOf(page);
      const over = await overOf(page);
      pages[kind] = (pages[kind] ?? 0) + 1;
      if (kind !== last && kind === "fight") fights++;
      if (kind !== last && kind === "service") services++;
      last = kind;
      if (kind === "ending") {
        ended = await page.evaluate(() => document.querySelector("[data-region=ending] h1")?.textContent ?? "ended");
        break;
      }
      // A panel over the page (the intro, a card between acts) is read like any page, and pressed to go on.
      if (over !== null && !over.startsWith("drawer:")) {
        if (over === "intro") intro = true;
        // The panel is drawn after the page it stands over: its own control is the last that moves on.
        await page.locator("[data-move-on]:not([disabled])").last().click();
        steps.push({ at: Date.now() - t0, page: kind, over, action: `pressed past ${over}`, note: "", refused: null });
        continue;
      }
      const legal = await page.evaluate(() => (window as unknown as Win).__yard.legal());
      if (legal.length === 0) {
        const own = page.locator("[data-move-on]:not([disabled])");
        if ((await own.count()) === 0) break;
        await own.first().click();
        steps.push({ at: Date.now() - t0, page: kind, over, action: "pressed on (no choice here)", note: "", refused: null });
        continue;
      }
      const got = await ask(o.model, await page.screenshot(), legal);
      if ("fault" in got) return { fault: got.fault };
      const l = legal[got.pick - 1]!;
      const before = await page.evaluate(() => (window as unknown as Win).__yard.revision());
      let why: string | null = null;
      try {
        await perform(page as never, l.key);
        await still(page);
        if ((await page.evaluate(() => (window as unknown as Win).__yard.revision())) === before && (await kindOf(page)) === kind) why = "the page took no step";
      } catch (e) {
        why = e instanceof Error ? e.message.split("\n")[0]! : String(e);
      }
      if (why !== null) refused++;
      steps.push({ at: Date.now() - t0, page: kind, over, action: l.name, note: got.note, refused: why });
      log(`  ${String(steps.length).padStart(3)} ${kind.padEnd(8)} ${l.name}${why === null ? "" : ` (refused: ${why})`}: ${got.note}`);
    }
    const errors = await page.evaluate(() => (window as unknown as Win).__yard.errors());
    return { game: o.game, model: o.model, minutes: Math.round((Date.now() - t0) / 600) / 100, actions: steps.length, pages, fights, services, intro, ended, errors, refused, steps };
  } finally {
    await browser.close();
  }
}

/** What fails a pilot: an error on the page, a refused gesture, a run that never left the title. */
export function pilotFaults(r: PilotRecord): readonly string[] {
  const out: string[] = [];
  if (r.errors.length > 0) out.push(`${r.errors.length} errors on the page: ${r.errors.slice(0, 3).join("; ")}`);
  if (r.refused > 0) out.push(`${r.refused} actions the page did not take: ${r.steps.filter((s) => s.refused !== null).slice(0, 3).map((s) => `${s.action} (${s.refused})`).join("; ")}`);
  if (r.actions === 0) out.push("the run never left the title");
  return out;
}

async function main(argv: readonly string[]): Promise<number> {
  const m = loopGame(argv);
  const c = needClient(m, "pnpm pilot");
  if (c.kind !== "shell") throw new ManifestError(`${m.id}'s client has a build of its own; the pilot plays a shell game's build`);
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  const minutes = Number(flag("--minutes") ?? PILOT_MINUTES);
  if (!(minutes > 0)) {
    console.error("usage: pnpm pilot --game <id> [--minutes 20] [--model <claude model>] [--out <file.json>] [--dist <dir>]");
    return 2;
  }
  const dist = flag("--dist") === undefined ? graphicsOf(m, c).dist : `${resolve(flag("--dist")!)}/`;
  try {
    readFileSync(join(dist, "index.html"));
  } catch {
    console.error(`pnpm pilot: no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
    return 2;
  }
  const model = flag("--model") ?? PILOT_MODEL;
  const server = await serve(PORT, dist);
  try {
    console.log(`pnpm pilot: ${m.id}, ${model} plays the served build for up to ${minutes} minutes`);
    const r = await pilot({ url: server.url, game: m.id, model, minutes, log: (l) => console.log(l) });
    if ("fault" in r) {
      console.log(`FAIL pilot: the model did not answer: ${r.fault}`);
      return 3;
    }
    const out = flag("--out");
    if (out !== undefined) writeFileSync(out, `${JSON.stringify(r, null, 1)}\n`);
    const faults = pilotFaults(r);
    console.log(`pnpm pilot: ${r.actions} actions in ${r.minutes} min; the intro ${r.intro ? "read" : "not shown"}; ${r.fights} fights, ${r.services} services; pages ${Object.entries(r.pages).map(([k, v]) => `${k} ${v}`).join(", ")}; ${r.ended === null ? "the run goes on" : `the run ended: ${r.ended}`}`);
    for (const f of faults) console.log(`FAIL pilot: ${f}`);
    return faults.length === 0 ? 0 : 1;
  } finally {
    server.close();
  }
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
