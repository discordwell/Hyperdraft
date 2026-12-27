// `pnpm yard film seams NAME [URL] [PART]`: both sides of every break of a run, in the order a player meets them, and what a
// reader who knows nothing makes of them (../../tools/lead/cold.py): the title to the first turn of the first fight, the last
// blow at each act's boss to the road after it, the last blow of a run that is won and of one that is lost to the last page.
//
// A fight, a page and a picture are each made and looked at by themselves, on days of their own. Twelve games in twelve had a
// step missing before the first fight, and in ten the last enemy fell and was somewhere else on the next page (2026-12-27).

import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { seamsSubdir } from "../../loops/cache.ts";
import { type Step, runsOf } from "../../loops/moments.ts";
import { openUp } from "../../loops/page-up.ts";
import { needClient } from "../../loops/steps.ts";
import { UP_MS } from "../../loops/touch-state.ts";
import type { Page, Win } from "../../loops/whole.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { begin, still } from "../../packages/shell/gfx/drive.ts";
import { STRUCK_POSES } from "../../packages/shell/src/page.ts";
import { serveGame } from "../cmd/play.ts";

const YARD = fileURLToPath(new URL("../../", import.meta.url));
const SIZE = { width: 1500, height: 811 };
/** How long runs are played for one that is won, and one that is to be lost. */
const RUN_MS = 240_000;
const IDLE_MS = 60_000;
/** The most pages told in a row, and the most steps from a boss to the next road. */
const PAGES = 24;
const STEPS = 12;
/** The longest a fight's end plays, a page takes to come, and the next one to stand in its place; and how often it is looked at meanwhile. */
const PLAYS_MS = 15_000;
const COMES_MS = 60_000;
const TURNS_MS = 5_000;
/** So long nothing new is said on a page of the story once all of it is said. */
const SILENT_MS = 3_000;
const FRAME_MS = 200;
const STEP_MS = 50;
/** The page's time in every one of its frames, as slow.js gives it: `hold` it, let it go on `to`, `wake` it so far behind. */
type FilmClock = { hold(at: number): void; to(at: number): Promise<unknown>; wake(behind: number): void };

/** What a player sees in a row, from the first of these steps of a run to the last. `opens`: from the title, with a run of that seed. */
export type Stretch = { readonly name: string; readonly opens?: number; readonly steps: readonly Step[] };

const actOf = (x: Step): number => Number(/^act (\d+)/.exec(x.name)?.[1] ?? 0);
const fights = (x: Step): boolean => / fight( |$)/.test(x.name);
/** A step's page: a fight is one, however many turns it goes. */
const pageOf = (x: Step): string => x.name.replace(/ turn \d+$/, "");

/** The stretches round the breaks of the run of `seed`, and of what comes of its first boss with a hero who does nothing (`idle`). */
export function stretchesOf(seed: number, run: readonly Step[], idle: (from: Step) => readonly Step[]): readonly Stretch[] {
  const end = (steps: readonly Step[]): readonly Stretch[] => ((how) => (how == null ? [] : [{ name: `the end of a run that is ${how}`, steps: steps.slice(steps.findLastIndex(fights)) }]))(steps.at(-1)?.end);
  const last = run.findLastIndex(fights);
  const bosses = run.flatMap((x, i) => (fights(x) && i < last && !run.slice(i + 1).some((y) => fights(y) && actOf(y) === actOf(x)) ? [i] : []));
  const first = run[bosses[0] ?? last]!, lost = idle(run.find((x) => pageOf(x) === pageOf(first))!);
  return [
    { name: "the opening", opens: seed, steps: run.slice(0, run.findIndex(fights) + 1) },
    ...bosses.map((i) => {
      const after = run.slice(i, i + STEPS), road = after.findIndex((y) => actOf(y) > actOf(run[i]!) && (fights(y) || / (?:map|chart)$/.test(y.name)));
      return { name: `the end of act ${actOf(run[i]!)}`, steps: road < 0 ? after : after.slice(0, road + 1) };
    }),
    ...end(run),
    ...(lost.at(-1)?.end === "lost" ? end(lost) : []),
  ];
}

/** The ways on a page draws, and of them those that are no act of the run, skip nothing that is told and do not leave the run. */
const WAYS = "[data-move-on]:not([disabled])";
const ON = `${WAYS}:not([data-action-key])${["title", "new-run", "credits", "scene-skip", "intro-skip"].map((x) => `:not([data-move-on="${x}"])`).join("")}`;
/** What lies over the whole page, as a comic does: Enter goes on. */
const DIALOG = '[role="dialog"][aria-modal="true"]';
/** A painting whose file is still on its way, drawn as nothing or as a small copy (packages/shell/src/ui/Art.tsx). */
const COMING = '[data-art-coming], [data-art-status="coming"], [data-art-waits]';

type Camera = {
  /** Waits until all of the page is here and nothing on it is on its way to its place. */
  rest(): Promise<void>;
  /** `says`: the lines on a page of the story, which may be the one before it with a line more. `picture`: taken already. */
  take(what: string, o?: { readonly picture?: Buffer; readonly says?: readonly string[] }): Promise<void>;
  /** What one sees as these keys are pressed from that state on and the last of them ends the fight: as somebody is struck for the last time, and right before the page goes. */
  blow(state: unknown, keys: readonly string[]): Promise<Readonly<Record<string, Buffer>>>;
};

/** Goes through a stretch on the page, whose clock is held, and has a picture taken of each page of it. */
async function walk(page: Page, { opens, steps }: Stretch, { rest, take, blow }: Camera): Promise<void> {
  const yard = <R, A>(f: (y: Win["__yard"], a: A) => R, a: A): Promise<Awaited<R>> => page.evaluate(`(${f.toString()})(window.__yard, ${JSON.stringify(a ?? null)})`) as Promise<Awaited<R>>;
  const seen = (sel: string) => page.locator(sel).filter({ visible: true });
  const any = async (sel: string): Promise<boolean> => (await seen(sel).count()) > 0;
  const kind = (): Promise<string> => page.evaluate(() => document.body.getAttribute("data-page-kind") ?? "title");
  const over = (): Promise<string> => page.evaluate(() => document.body.getAttribute("data-page-over") ?? "");
  /** What stands there, as far as another page would show something else: its words and its pictures. */
  const shows = (): Promise<string> => page.evaluate(() => [document.body.innerText, ...[...document.images].filter((x) => x.checkVisibility()).map((x) => x.currentSrc)].join("|"));
  /** What is written on it but on no button, a line each. */
  const says = (): Promise<readonly string[]> =>
    page.evaluate(() => {
      const all: string[] = [], text = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = text.nextNode(); n !== null; n = text.nextNode()) if (n.nodeValue!.trim() !== "" && n.parentElement!.checkVisibility() && n.parentElement!.closest("button, [role=button], script, style") === null) all.push(n.nodeValue!.trim());
      return all;
    });
  /** Waits until it is so, with the page's clock going on: a press may set off what takes real time too, a file on its way or a game's own ship. */
  const until = async (so: () => Promise<boolean>, ms = COMES_MS): Promise<void> => {
    for (let t = 0; t < ms && !(await so()); t += FRAME_MS) await yard((y, ms) => y.clock.advance(ms), FRAME_MS), await page.waitForTimeout(FRAME_MS);
  };
  const turned = (was: string): Promise<void> => until(async () => (await shows()) !== was, TURNS_MS);
  // The mouse goes away again: a button under it is drawn lit.
  const press = async (sel: string, nth: number): Promise<void> => (await still(page), await seen(sel).nth(nth).click({ timeout: PLAYS_MS }), await page.mouse.move(1, SIZE.height - 1));
  const took = (r: { readonly ok: boolean; readonly reason?: string }, key: string): void => {
    if (!r.ok) throw new Error(`the page does not take ${key}: ${r.reason} A page built from other rules than this checkout's plays another run.`);
  };
  const act = async (key: string): Promise<void> => took(await yard((y, key) => y.act(key), key), key);

  /** What the page tells before it asks for the run's next act: each picture of it, gone on from as a player does. False where the last one led out of the run. */
  const told = async (): Promise<boolean> => {
    for (let i = 0; i < PAGES; i++) {
      await yard((y) => y.settle(), null);
      // A last page that offers nothing yet is still telling.
      await until(async () => (await kind()) !== "ending" || (await any(WAYS)) || (await any(DIALOG)), PLAYS_MS);
      await rest();
      const dialog = await any(DIALOG);
      if (!dialog && !(await any(ON))) return true;
      // It may say its lines one after the other, by the page's clock.
      let lines = await says();
      for (let t = 0, same = 0; t < COMES_MS && same < SILENT_MS; t += FRAME_MS) {
        await yard((y, ms) => y.clock.advance(ms), FRAME_MS);
        const now = await says();
        same = now.join() === lines.join() ? same + FRAME_MS : 0;
        lines = now;
      }
      await take(`${await kind()} ${dialog ? "dialog" : await over()}`.trim(), { says: lines });
      const [was, ended] = [await shows(), (await kind()) === "ending"];
      if (dialog) await page.keyboard.press("Enter");
      // It may have gone by itself meanwhile.
      else await press(ON, -1).catch(() => undefined);
      await turned(was);
      if (ended && (await kind()) !== "ending") return false;
    }
    return true;
  };

  if (opens !== undefined) {
    const begun = async (): Promise<boolean> => (await kind()) !== "title";
    await take("the title");
    await begin(page, { press: (at) => press(at, 0), saw: () => take("the page before a run") });
    await until(async () => (await begun()) || (await any(DIALOG)));
    await told();
    await until(begun);
  } else await yard((y, s) => y.loadSave(s), steps[0]!.state);

  for (const [i, x] of steps.entries()) {
    const keys = x.did.slice(x.after, steps[i + 1]?.after ?? x.after);
    const comes = (): Promise<void> => until(async () => !fights(x) || (await kind()) === "fight");
    if (opens === undefined && i === 0) {
      await comes();
      for (const key of keys.slice(0, -1)) await act(key);
      await take(`${pageOf(x)}, before the last move`);
      for (const [what, picture] of Object.entries(await blow(x.state, keys))) await take(what, { picture });
      await act(keys.at(-1)!);
      continue;
    }
    if (!(await told())) return;
    await comes();
    if (i === 0 || pageOf(x) !== pageOf(steps[i - 1]!)) await take(pageOf(x));
    const was = await shows();
    for (const key of keys) await act(key);
    if (keys.length > 0) await turned(was);
  }
}

/** How much of two pictures is not the same, from 0 to 1. */
const apart = (blank: Page, two: readonly Buffer[]): Promise<number> =>
  blank.evaluate(async (srcs) => {
    const [a, b] = await Promise.all(srcs.map(async (src) => {
      const picture = Object.assign(new Image(), { src }), g = Object.assign(document.createElement("canvas"), { width: 150, height: 81 }).getContext("2d")!;
      await picture.decode();
      g.drawImage(picture, 0, 0, 150, 81);
      return g.getImageData(0, 0, 150, 81).data;
    }));
    let n = 0;
    for (let i = 0; i < a!.length; i += 4) if ([0, 1, 2].some((c) => Math.abs(a![i + c]! - b![i + c]!) > 12)) n++;
    return n / (a!.length / 4);
  }, two.map((p) => `data:image/png;base64,${p.toString("base64")}`));
/** Under this share it is the page before it once more, whose movement a press has ended; under the next, of two pages told, the same picture with a line more. */
const SAME = 0.001;
const MORE = 0.12;
/** Under this share from one look to the next a page stands: what still moves on it breathes. */
const STANDS = 0.02;

/** Takes the pictures of these stretches on the page at `url` into `out`, numbered in their order, and says what each is. */
export async function pictures(stretches: readonly Stretch[], url: string, out: string): Promise<readonly string[]> {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const taken: { file: string; what: string; says: readonly string[] | undefined }[] = [];
  const browser = await launch();
  try {
    const blank = await browser.newPage(), seed = stretches.find((s) => s.opens !== undefined)?.opens ?? 1;
    /** The files on their way to the page, and since when: a picture taken before they are here lacks something. Of some no end is ever heard. */
    const coming = new Map<unknown, number>();
    const opened = async (query: string, script?: string): Promise<Page> => {
      const page = await browser.newPage({ viewport: SIZE });
      // A hosted page sends its runs to the site: this one is nobody's.
      await page.route("**/*", (r) => (r.request().method() === "GET" ? r.continue() : r.abort()));
      if (script !== undefined) await page.addInitScript({ path: script });
      page.on("request", (r) => !["media", "websocket", "ping"].includes(r.resourceType()) && coming.set(r, performance.now()));
      page.on("requestfinished", (r) => coming.delete(r));
      page.on("requestfailed", (r) => coming.delete(r));
      page.setDefaultNavigationTimeout(UP_MS);
      await openUp(page, new URL(`index.html?hooks=1&seed=${seed}${query}`, url).href, UP_MS);
      // A game may leave out for a test what it tells a player first: the address forgets that it asked for one.
      await page.evaluate(() => history.replaceState(null, "", location.pathname));
      return page;
    };
    const page = await opened("&frozen=1");
    let seen: Page | null = null, behind = 0;
    /**
     * On a page whose clock runs, for on a held one the shell waits for nothing and the words of a run's end never come
     * (app/fight-over.ts). Its whole time, timers and frames, is stepped from outside, as the film does it (slow.js).
     */
    const blow: Camera["blow"] = async (state, keys) => {
      const live = (seen ??= await opened("", fileURLToPath(new URL("slow.js", import.meta.url))));
      const everywhere = (does: (clock: FilmClock, at: number) => unknown, at: number): Promise<unknown> => Promise.all(live.frames().map((f) => f.evaluate(`(${does.toString()})(window.__filmClock, ${at})`).catch(() => null)));
      const here = (): Promise<string> => live.evaluate(() => `${document.body.getAttribute("data-page-kind")} ${document.body.getAttribute("data-page-over") ?? ""}`);
      /** Somebody is struck, or the blow that decides the fight has landed (app/Decided.tsx). */
      const struck = (): Promise<boolean> => live.evaluate((poses) => document.querySelector("[data-decided]") !== null || (window as unknown as Win).__yard.stage()?.figures.some((f) => poses.includes(f.pose)) === true, STRUCK_POSES);
      await live.evaluate(async ([state, keys]) => {
        const y = (window as unknown as Win).__yard;
        await y.loadSave(state);
        for (const key of keys) await y.act(key);
        await y.settled();
      }, [state, keys.slice(0, -1)] as const);
      await live.waitForFunction(() => ((y) => y.idle() && y.stage()?.moving !== true)((window as unknown as Win).__yard), null, { timeout: PLAYS_MS }).catch(() => undefined);
      const was = await here(), frames: Buffer[] = [];
      let at = Date.now() - behind, hit = -1, before = false;
      await everywhere((clock, at) => clock.hold(at), at);
      await live.evaluate((key) => void (window as unknown as Win).__yard.act(key), keys.at(-1)!);
      for (let t = 0; t < PLAYS_MS; t += FRAME_MS) {
        for (let i = 0; i < FRAME_MS; i += STEP_MS) await everywhere((clock, at) => clock.to(at), (at += STEP_MS));
        if ((await here()) !== was) break;
        const now = await struck();
        if (now && !before) hit = frames.length;
        before = now;
        frames.push(await live.screenshot());
      }
      await everywhere((clock, behind) => clock.wake(behind), (behind = Date.now() - at));
      return frames.length === 0 ? {} : { "the last move": frames[hit < 0 ? Math.floor(frames.length / 3) : hit]!, "the last one sees of that fight": frames.at(-1)! };
    };
    const rest = async (): Promise<void> => {
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      // Those on their way now: a game goes on fetching what comes later.
      const now = performance.now(), asked = [...coming].flatMap(([r, since]) => (now - since < PLAYS_MS ? [r] : []));
      for (let t = 0; t < PLAYS_MS && asked.some((r) => coming.has(r)); t += FRAME_MS) await page.waitForTimeout(FRAME_MS);
      await page.waitForFunction((coming) => ![...document.querySelectorAll(coming)].some((x) => x.checkVisibility()), COMING, { timeout: COMES_MS }).catch(() => undefined);
      // A page turns, and some by a clock of the game's own.
      let was = await page.screenshot();
      for (let t = 0; t < TURNS_MS; t += FRAME_MS) {
        await page.waitForTimeout(FRAME_MS);
        const is = await page.screenshot();
        if ((await apart(blank, [was, is])) < STANDS) return;
        was = is;
      }
    };
    let was: Buffer | null = null;
    for (const s of stretches) {
      const take: Camera["take"] = async (does, { picture, says } = {}) => {
        if (picture === undefined) await rest();
        const png = picture ?? (await page.screenshot()), what = `${s.name}: ${does}`, last = taken.at(-1);
        const other = was === null ? 1 : await apart(blank, [was, png]);
        if (other < SAME) return;
        if (last?.what === what && other < MORE && last.says?.every((line) => says?.includes(line))) taken.pop();
        was = png;
        taken.push({ file: join(out, `${String(taken.length + 1).padStart(2, "0")}.png`), what, says });
        writeFileSync(taken.at(-1)!.file, png);
      };
      await walk(page, s, { rest, take, blow });
    }
  } finally {
    await browser.close();
  }
  for (const [i, { what }] of taken.entries()) console.log(`${String(i + 1).padStart(3)}  ${what}`);
  return taken.map((t) => t.file);
}

/** What the reader is told of the pages: how they hang together, never what they should say. */
const ALSO =
  "They are parts of one game, in its order: how it opens, the end of each big fight with what comes after it, the end of the run, and last the end of another run. Between two parts lies play you do not see. " +
  "Of a fight's end you see its page up to three times: before the last move, during it, and the last one sees of that fight. Of each page answer the third question alone, in one sentence.";

/** The pictures of a game's seams, in the order of a run, and what the reader says of them. `part`: of those with this in their name alone. */
export async function filmSeams(game: string, { at, part = "" }: { readonly at?: string | undefined; readonly part?: string } = {}): Promise<number> {
  const m = readManifest(game), out = join(YARD, seamsSubdir(m.id), part.replace(/\W+/g, "-"));
  const no = (why: string): number => (console.error(why), 2);
  if (needClient(m, "film seams").kind !== "shell") return no(`${m.id} draws its pages without the shell, and nothing here can walk through them: \`pnpm yard film start ${m.id}\` takes the pictures by hand, for tools/lead/cold.py`);
  const url = at ?? (await serveGame(m)).url;
  console.log("A run is played by the rules, until one is won.");
  const runs = await runsOf(m), until = performance.now() + RUN_MS;
  let run: readonly Step[] = [], seed = 0;
  for (let n = 1; run.at(-1)?.end !== "won" && performance.now() < until; n++) {
    const next = runs.healed(n, until - performance.now());
    if (seed === 0 || next.at(-1)!.end === "won" || actOf(next.at(-1)!) > actOf(run.at(-1)!)) [run, seed] = [next, n];
  }
  if (run.at(-1)!.end !== "won") console.log(`None was in ${RUN_MS / 60_000} minutes: this one goes to act ${actOf(run.at(-1)!)}, and how a won run ends is not among the pictures.`);
  const all = stretchesOf(seed, run, (from) => runs.idle(from, IDLE_MS)), asked = all.filter((s) => s.name.includes(part));
  if (asked.length === 0) return no(`nothing is called "${part}": ${all.map((s) => s.name).join(", ")}`);
  const files = await pictures(asked, url, out);
  console.log(`They lie in ${out}. Now somebody looks at them who knows nothing: some minutes.\n`);
  const read = spawnSync("python3", [join(YARD, "tools/lead/cold.py"), ...files, "--also", ALSO], { encoding: "utf8", maxBuffer: 1 << 24, stdio: ["ignore", "pipe", "inherit"] });
  writeFileSync(join(out, "reader.md"), read.stdout);
  console.log(read.stdout);
  return read.status ?? 1;
}
