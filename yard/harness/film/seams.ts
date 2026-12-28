// `pnpm yard film seams NAME [URL] [PART]`: both sides of every break of a run, in the order a player meets them, and what a
// reader who knows nothing makes of them (../../tools/lead/cold.py): the title to the first turn of the first fight, the last
// blow at each act's boss to the road after it, who comes into a run's last fight late, and the last blow of a run that is won and of
// one that is lost to the last page.
//
// A fight, a page and a picture are each made and looked at by themselves, on days of their own. Twelve games in twelve had a
// step missing before the first fight, and in ten the last enemy fell and was somewhere else on the next page (2026-12-27).

import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { seamsSubdir } from "../../loops/cache.ts";
import { type Runs, type Step, runsOf } from "../../loops/moments.ts";
import { openUp } from "../../loops/page-up.ts";
import { needClient } from "../../loops/steps.ts";
import { UP_MS } from "../../loops/touch-state.ts";
import type { Page, Win } from "../../loops/whole.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { begin, still } from "../../packages/shell/gfx/drive.ts";
import { STRUCK_POSES } from "../../packages/shell/src/page.ts";
import { serveGame } from "../cmd/play.ts";
import { filmBefore } from "./before.ts";

const YARD = fileURLToPath(new URL("../../", import.meta.url));
const SIZE = { width: 1500, height: 811 };
/** How long runs are played for one that is won, and one that is to be lost. */
const RUN_MS = 240_000;
const IDLE_MS = 60_000;
/** The most pages told in a row, and the most steps from a boss to the next road. */
const PAGES = 24;
const STEPS = 12;
/** The longest a move plays, a page takes to come or a fight's last turn to its next one, and a page to stand in the place of another; and how often it is looked at meanwhile. */
const PLAYS_MS = 15_000;
const COMES_MS = 60_000;
const TURNS_MS = 5_000;
/** So long nothing new is said on a page of the story once all of it is said. */
const SILENT_MS = 3_000;
const FRAME_MS = 200;
const STEP_MS = 50;
/** The page's time in every one of its frames, as slow.js gives it: `hold` it, let it go on `to`, `wake` it so far behind. */
type FilmClock = { hold(at: number): void; to(at: number): Promise<unknown>; wake(behind: number): void };

/** What a player sees in a row, from the first of these steps of a run to the last. `opens`: from the title, with a run of that seed. `told`: only what the page tells there, and before it the fight's end and the page behind it. `whole`: each page as one comes to it, and what is played there is gone past, but for the turn on which somebody comes late into its last fight. */
export type Stretch = { readonly name: string; readonly opens?: number; readonly told?: true; readonly whole?: true; /** Before them, the turn on which the one who is beaten last came into that fight, and the one after it. */ readonly comes?: readonly [Step, Step]; readonly steps: readonly Step[] };

const actOf = (x: Step): number => Number(/^act (\d+)/.exec(x.name)?.[1] ?? 0);
const fights = (x: Step): boolean => / fight( |$)/.test(x.name);
/** A step's page: a fight is one, however many turns it goes. */
const pageOf = (x: Step): string => x.name.replace(/ turn \d+$/, "");

/** The road of the next act. */
const onward = (x: Step, act: number): boolean => actOf(x) > act && (fights(x) || / (?:map|chart)$/.test(x.name));
/** Where in a run each act's last fight ends: its last step. */
const bossesIn = (run: readonly Step[]): readonly number[] => run.flatMap((x, i) => (fights(x) && !run.slice(i + 1).some((y) => fights(y) && actOf(y) === actOf(x)) ? [i] : []));

/** Who stands in a step's fight; nobody where a game has rules of its own. */
const standing = (x: Step): readonly number[] => (x.state as { readonly screen?: { readonly enc?: { readonly enemies?: readonly { readonly uid: number; readonly hp: number }[] } } }).screen?.enc?.enemies?.flatMap((e) => (e.hp > 0 ? [e.uid] : [])) ?? [];
/**
 * The turn of a fight that ends at step `last` on which somebody came who stands to its end, and the turn after it. Of a run's
 * last fight a reader saw the end alone, and took what had come out of Only Skating's Velvet for a stranger (2026-12-28).
 */
function comesLate(steps: readonly Step[], last: number): readonly [Step, Step] | null {
  const there = standing(steps[last]!);
  for (let i = last - 1; i >= 0 && pageOf(steps[i]!) === pageOf(steps[last]!); i--) if (there.some((uid) => !standing(steps[i]!).includes(uid))) return [steps[i]!, steps[i + 1]!];
  return null;
}

/** The stretches round the breaks of the run of `seed`, and the end of a run that is `lost`. */
export function stretchesOf(seed: number, run: readonly Step[], lost: readonly Step[] | null): readonly Stretch[] {
  const end = (steps: readonly Step[]): readonly Stretch[] => ((how) => (how == null ? [] : ((last, comes) => [{ name: `the end of a run that is ${how}`, ...(comes === null ? {} : { comes }), steps: steps.slice(last) }])(steps.findLastIndex(fights), comesLate(steps, steps.findLastIndex(fights)))))(steps.at(-1)?.end);
  const last = run.findLastIndex(fights), bosses = bossesIn(run).filter((i) => i < last);
  return [
    { name: "the opening", opens: seed, steps: run.slice(0, run.findIndex(fights) + 1) },
    ...bosses.map((i) => ({ name: `the end of act ${actOf(run[i]!)}`, steps: pastIt(run, i) })),
    ...end(run),
    ...(lost === null ? [] : end(lost)),
  ];
}

/** From an act's last fight, which ends at step `i`, to the next road or the run's end. */
const pastIt = (run: readonly Step[], i: number): readonly Step[] => {
  const after = run.slice(i, i + STEPS), road = after.findIndex((y) => onward(y, actOf(run[i]!)));
  return road < 0 ? after : after.slice(0, road + 1);
};

/**
 * What a game tells after each of those who may end an act, for a run meets one of them. Two of Pelagic's four first bosses had
 * another's page behind them, and four of Moult's ten had none (2026-12-27). A game with rules of its own does not say who may
 * end an act: there it is whoever ends one in the runs of two minutes.
 */
export function afterEach(runs: Runs, seed: number, run: readonly Step[]): readonly Stretch[] {
  const met = new Map<string, Stretch>();
  const meets = (walk: readonly Step[], i: number): void => void met.set(pageOf(walk[i]!), { name: `after ${pageOf(walk[i]!)}`, told: true, steps: pastIt(walk, i) });
  for (const end of bossesIn(run))
    for (const walks of runs.against(run[run.findIndex((x) => pageOf(x) === pageOf(run[end]!)) - 1]!, seed)) {
      let who = "";
      const beaten = walks.some((walk) => {
        const until = performance.now() + IDLE_MS, steps: Step[] = [];
        for (const x of walk) if (steps.push(x), onward(x, actOf(run[end]!)) || performance.now() > until) break;
        const fell = steps.findIndex((x, i) => i > 0 && fights(steps[i - 1]!) && !fights(x)) - 1;
        who = pageOf(steps.find(fights) ?? steps[0]!);
        return fell >= 0 && steps.at(-1)!.end !== "lost" && (meets(steps, fell), true);
      });
      if (!beaten) console.log(`${who}: none of our players beats him, and what is told after him is not among the pictures.`);
    }
  if (met.size === 0) for (let [n, until] = [1, performance.now() + 2 * IDLE_MS]; performance.now() < until; n++) ((walk) => bossesIn(walk).forEach((i) => walk[i + 1]?.end !== "lost" && i < walk.length - 1 && meets(walk, i)))(runs.healed(n, until - performance.now()));
  return [...met.values()].sort((x, y) => actOf(x.steps[0]!) - actOf(y.steps[0]!));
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
  /** What one sees as these keys are pressed from that state on and the last of them ends the fight: the blow, what becomes of whoever falls, and the page right before it goes. */
  blow(state: unknown, keys: readonly string[]): Promise<Readonly<Record<string, Buffer>>>;
};

/** Goes through a stretch on the page, whose clock is held, and has a picture taken of each page of it. */
async function walk(page: Page, { opens, told: brief, whole, comes: late, steps }: Stretch, { rest, take, blow }: Camera): Promise<void> {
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

  /** The turn on which somebody comes into a fight, played from where the page stands. */
  const comesInto = async (x: Step, keys: readonly string[]): Promise<void> => {
    for (const key of keys) await act(key);
    await take(`${pageOf(x)}, somebody comes into it`);
  };
  if (late !== undefined) {
    const [before, then] = late;
    await yard((y, s) => y.loadSave(s), before.state);
    await comesInto(before, before.did.slice(before.after, then.after));
  }
  if (opens !== undefined) {
    const begun = async (): Promise<boolean> => (await kind()) !== "title";
    await take("the title");
    await begin(page, { press: (at) => press(at, 0), saw: () => take("the page before a run") });
    await until(async () => (await begun()) || (await any(DIALOG)));
    await told();
    await until(begun);
  } else await yard((y, s) => y.loadSave(s), steps[0]!.state);

  let past = false;
  const last = steps.findLastIndex(fights), came = whole === true && last >= 0 ? comesLate(steps, last)?.[0] : undefined;
  for (const [i, x] of steps.entries()) {
    const keys = x.did.slice(x.after, steps[i + 1]?.after ?? x.after), arrives = i === 0 || pageOf(x) !== pageOf(steps[i - 1]!), goes = steps[i + 1] === undefined || pageOf(steps[i + 1]!) !== pageOf(x);
    const comes = (): Promise<void> => until(async () => !fights(x) || (await kind()) === "fight");
    if (opens === undefined && i === 0) {
      await comes();
      for (const key of keys.slice(0, -1)) await act(key);
      await take(`${pageOf(x)}, before the last move`);
      for (const [what, picture] of Object.entries(await blow(x.state, keys)).slice(brief === true ? 1 : 0)) await take(what, { picture });
      await act(keys.at(-1)!);
      continue;
    }
    if (whole === true && !arrives && !goes && x !== came) {
      past = true;
      continue;
    }
    if (past) await yard((y, s) => y.loadSave(s), x.state);
    else if (!(await told())) return;
    past = false;
    await comes();
    // The page behind the fight is the other side of the break: Pelagic's hunters fall on it, and whom they held swims home there.
    if (arrives && (brief !== true || x.end !== null || i === 1)) await take(pageOf(x));
    if (x === came) await comesInto(x, keys);
    if (whole === true && !goes) {
      past = true;
      continue;
    }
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
/** Of a whole run a page of these is seen once an act, whatever cards or roads are on it; and any other one again only where more than this share of it is new. */
const ONCE = / (?:map|chart|shop|rest|reward\b.*)$/;
const AGAIN = 0.4;
/** This far from the blow that decides a fight to the page after it, whoever falls is down. */
const FALLEN = 0.4;
/** Under this share from one look to the next a page stands: what still moves on it breathes. */
const STANDS = 0.02;

/** Takes the pictures of these stretches on the page at `url` into `out`, numbered in their order, and says what each is. */
export async function pictures(stretches: readonly Stretch[], url: string, out: string): Promise<readonly string[]> {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const taken: { file: string; what: string; says: readonly string[] | undefined; holes: readonly string[] }[] = [];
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
      /** Whether the blow that decides the fight has landed (app/Decided.tsx), or somebody is struck by any. */
      const struck = (): Promise<"last" | "one" | null> => live.evaluate((poses) => (document.querySelector("[data-decided]") !== null ? "last" : (window as unknown as Win).__yard.stage()?.figures.some((f) => poses.includes(f.pose)) === true ? "one" : null), STRUCK_POSES);
      await live.evaluate(async ([state, keys]) => {
        const y = (window as unknown as Win).__yard;
        await y.loadSave(state);
        for (const key of keys) await y.act(key);
        await y.settled();
      }, [state, keys.slice(0, -1)] as const);
      await live.waitForFunction(() => ((y) => y.idle() && y.stage()?.moving !== true)((window as unknown as Win).__yard), null, { timeout: PLAYS_MS }).catch(() => undefined);
      const was = await here();
      /** What is seen from the last blow on. */
      let frames: Buffer[] = [], blows = 0, goes = false, before: Awaited<ReturnType<typeof struck>> = null, at = Date.now() - behind;
      await everywhere((clock, at) => clock.hold(at), at);
      await live.evaluate((key) => void (window as unknown as Win).__yard.act(key), keys.at(-1)!);
      for (let t = 0; t < COMES_MS; t += FRAME_MS) {
        for (let i = 0; i < FRAME_MS; i += STEP_MS) await everywhere((clock, at) => clock.to(at), (at += STEP_MS));
        if ((goes = (await here()) !== was)) break;
        const now = await struck();
        if (now !== null && now !== before && before !== "last") [frames, blows] = [[], blows + 1];
        before = now;
        frames.push(await live.screenshot());
      }
      await everywhere((clock, behind) => clock.wake(behind), (behind = Date.now() - at));
      if (!goes) console.log(`After ${COMES_MS / 1000} s the page of a fight that is over still stands: its last picture is not the last one sees of it.`);
      if (frames.length === 0) return {};
      // Whoever falls may be gone before the page goes: Delve!'s King sits in his ruin, and then his hall is empty under the words that he won't come up again.
      const last = frames.length - 1, blow = blows === 0 ? Math.floor(last / 3) : 0, falls = blow + Math.floor((last - blow) * FALLEN);
      return { "the last move": frames[blow]!, ...((await apart(blank, [frames[falls]!, frames[last]!])) < STANDS ? {} : { "what comes of it": frames[falls]! }), "the last one sees of that fight": frames[last]! };
    };
    const rest = async (): Promise<void> => {
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      // Those on their way now: a game goes on fetching what comes later.
      const now = performance.now(), asked = [...coming].flatMap(([r, since]) => (now - since < PLAYS_MS ? [r] : []));
      for (let t = 0; t < PLAYS_MS && asked.some((r) => coming.has(r)); t += FRAME_MS) await page.waitForTimeout(FRAME_MS);
      await page.waitForFunction((coming) => ![...document.querySelectorAll(coming)].some((x) => x.checkVisibility()) && [...document.images].every((x) => x.complete || x.loading === "lazy" || !x.checkVisibility()), COMING, { timeout: COMES_MS }).catch(() => undefined);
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
    const had = new Map<string, Buffer>();
    for (const s of stretches) {
      const take: Camera["take"] = async (does, { picture, says } = {}) => {
        if (picture === undefined) await rest();
        // A picture whose file never came is a hole on the page: said here, or the reader's empty cart is taken for the game's (Moult, 2026-12-27).
        const holes = picture !== undefined ? [] : await page.evaluate(() => [...document.images].filter((x) => x.complete && x.naturalWidth === 0 && x.src !== "" && x.checkVisibility()).map((x) => x.src.split("/").at(-1)!));
        const png = picture ?? (await page.screenshot()), what = `${s.name}: ${does}`, last = taken.at(-1);
        const other = was === null ? 1 : await apart(blank, [was, png]), before = s.whole === true && says === undefined ? had.get(does) : undefined;
        if (other < SAME || (before !== undefined && (ONCE.test(does) || (await apart(blank, [before, png])) < AGAIN))) return;
        had.set(does, png);
        if (last?.what === what && other < MORE && last.says?.every((line) => says?.includes(line))) taken.pop();
        was = png;
        taken.push({ file: join(out, `${String(taken.length + 1).padStart(2, "0")}.png`), what, says, holes });
        writeFileSync(taken.at(-1)!.file, png);
      };
      await walk(page, s, { rest, take, blow });
    }
  } finally {
    await browser.close();
  }
  for (const [i, { what, holes }] of taken.entries()) console.log(`${String(i + 1).padStart(3)}  ${what}${holes.length === 0 ? "" : `   A HOLE IN IT, the file did not come: ${[...new Set(holes)].join(", ")}`}`);
  return taken.map((t) => t.file);
}

/** What the reader is told of the pages: how they hang together, never what they should say. */
const AFTER_EACH =
  "They are how one game opens, and then the ends of its big fights, each out of a run of its own, one after the other: the fight before its last move and after it, the page behind it, and what is told then. Of each page answer the third question alone, in one sentence.";
const ALSO =
  "They are parts of one game, in its order: how it opens, the end of each big fight with what comes after it, the end of the run, and last, where there is one, the end of another run. Between two parts lies play you do not see. " +
  "Of a fight's end you see its page up to four times: before the last move, during it, and twice after it. Of each page answer the third question alone, in one sentence.";

const WHOLE =
  "This is one whole run of a game, from its title to its end: each place and each fight as one comes to it, and each page of the story, in their order. Between two pages lies play you do not see. " +
  "Of each page answer the first three questions together, in one or two sentences. Then say which two pages cannot both be true, who or what looks other from one page to the next, and what you could not place.";

/** The pictures of a game's seams, in the order of a run, and what the reader says of them. `part`: of those with this in their name alone; "bosses": what is told after every one of them; "run": all of it, page by page. */
export async function filmSeams(game: string, { at, part = "" }: { readonly at?: string | undefined; readonly part?: string } = {}): Promise<number> {
  const m = readManifest(game), out = join(YARD, seamsSubdir(m.id), part.replace(/\W+/g, "-"));
  const no = (why: string): number => (console.error(why), 2);
  if (needClient(m, "film seams").kind !== "shell") return no(`${m.id} draws its pages without the shell, and nothing here can walk through them: \`pnpm yard film start ${m.id}\` takes the pictures by hand, for tools/lead/cold.py`);
  const url = at ?? (await serveGame(m)).url;
  console.log("A run is played by the rules, until one is won.");
  const runs = await runsOf(m), until = performance.now() + RUN_MS;
  let run: readonly Step[] = [], seed = 0, lost: readonly Step[] | null = null;
  for (let n = 1; run.at(-1)?.end !== "won" && performance.now() < until; n++) {
    const next = runs.healed(n, until - performance.now());
    if (next.at(-1)!.end === "lost") lost ??= next;
    if (seed === 0 || next.at(-1)!.end === "won" || actOf(next.at(-1)!) > actOf(run.at(-1)!)) [run, seed] = [next, n];
  }
  if (run.at(-1)!.end !== "won") console.log(`None was in ${RUN_MS / 60_000} minutes: this one goes to act ${actOf(run.at(-1)!)}, and how a won run ends is not among the pictures.`);
  // A hero who does nothing loses to his first boss, where the foes do not go by themselves.
  const boss = pageOf(run[bossesIn(run)[0]!]!), idle = runs.idle(run.find((x) => pageOf(x) === boss)!, IDLE_MS);
  if (idle.at(-1)!.end === "lost") lost = idle;
  if (lost === null) console.log("No run was lost, and how a lost one ends is not among the pictures.");
  const each = part === "bosses", whole = part === "run", [opening, ...ends] = stretchesOf(seed, run, lost), asked = whole ? [] : each ? afterEach(runs, seed, run) : ends.filter((s) => s.name.includes(part));
  if (asked.length === 0 && !whole && !opening!.name.includes(part)) return no(`nothing is called "${part}": ${[opening!, ...ends].map((s) => s.name).join(", ")}`);
  // Without the opening the reader does not know whom he plays: he took Delve!'s miner for a thief in the King's hall.
  const files = await pictures(whole ? [{ name: "the run", opens: seed, whole: true, steps: run }] : [opening!, ...asked], url, out);
  console.log(`They lie in ${out}. Now somebody looks at them who knows nothing: some minutes.\n`);
  const reader = spawn("python3", [join(YARD, "tools/lead/cold.py"), ...files, "--also", whole ? WHOLE : each ? AFTER_EACH : ALSO], { stdio: ["ignore", "pipe", "inherit"] });
  let said = "";
  reader.stdout.setEncoding("utf8").on("data", (x: string) => (said += x));
  const read = new Promise<number>((done) => reader.on("close", (code) => done(code ?? 1)));
  // Meanwhile: the same opening on a slow line, where the game's script is not here yet.
  if (!whole && !each && opening!.name.includes(part)) await filmBefore(m.id, url).catch((e: unknown) => console.error(`How it opens before its script was not seen: ${String(e).split("\n")[0]}`));
  const status = await read;
  writeFileSync(join(out, "reader.md"), said);
  console.log(`\n${said}`);
  return status;
}
