// One act of a whole run on the real page, every action by its own gesture and the page read against a copy in Node after
// each (play.ts), in ten minutes and not the hours a run takes. The run is played in Node first, in seconds (legs.ts),
// and the page opens on the act as a run saved there and continued:
//
//   YARD_FLAT=1 YARD_ACT=3 YARD_RUN=hard:5 YARD_SIZE=1280x720 YARD_E2E_PORT=9908 pnpm --filter @yard/client e2e acts.spec
//
// YARD_RUN    regular:7, hard:7, hard:7:dot (told by a witness); find-run.ts lists how each goes
// YARD_ACT    1, 2 or 3. An act ends on the next one's first morning; the last, on what follows the run: the pictures of a
//             won one, the page it ends on, and the run begun from there (the next witness's), played on for some actions
// YARD_FROM   the action of the act to begin at (0). YARD_MINUTES: how long it may play (12); it says where to go on
// YARD_SIZE   1728x934. YARD_TOUCH=1: by a finger.
// YARD_FIDGET a number: before about every third move he does something else, as people do (fidget.ts says what), and the
//             number settles what, so that a fault comes again
//
// A line for each action goes to test-results/acts/<run>-act<n>-<size>.txt as it is pressed, so a run that is cut off has
// said what it saw. A fault is written there and the play goes on past it, with the state it stood in and a picture
// beside the file; the test fails at the end by the faults it met.

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { GameState } from "@yard/core";
import { SAVE_KEY } from "../src/shared/session/keys.ts";
import { byFinger, perform, press, twice, waitIdle } from "./drive.ts";
import { Fidgets, comesBack, pressSoon, takesBack } from "./fidget.ts";
import { hooks, screenKind } from "./helpers.ts";
import { ByKeys, legOf, nameOf, parseRun, playOn, runOf } from "./legs.ts";
import { check, followOn, freshPage, playOne, soundProblems } from "./play.ts";
import { Saves } from "./saves.ts";

const RUN = process.env["YARD_RUN"];
const ACT = Number(process.env["YARD_ACT"] ?? 1);
const FROM = Number(process.env["YARD_FROM"] ?? 0);
const MINUTES = Number(process.env["YARD_MINUTES"] ?? 12);
const FIDGET = process.env["YARD_FIDGET"] ? new Fidgets(Number(process.env["YARD_FIDGET"])) : null;
const TOUCH = process.env["YARD_TOUCH"] === "1";
const [WIDTH, HEIGHT] = (process.env["YARD_SIZE"] ?? "1728x934").split("x").map(Number) as [number, number];
/** Actions played in the run that begins from the last page. */
const THEN = 25;

const OUT = new URL("../test-results/acts/", import.meta.url).pathname;

// A trace keeps every page of hundreds of actions and takes longer than they do; the lines and the pictures say it here.
test.use({ viewport: { width: WIDTH, height: HEIGHT }, trace: "off", actionTimeout: 30_000, ...(TOUCH ? { hasTouch: true, isMobile: true } : {}) });

test("one act of a run, every action clicked", async ({ page }) => {
  test.skip(RUN === undefined, "asked for by name: YARD_RUN and YARD_ACT");
  test.setTimeout((MINUTES + 5) * 60_000);
  const run = runOf(parseRun(RUN!));
  const leg = legOf(run, ACT);
  const book = new Book(page, `${nameOf(leg.run).replaceAll(":", "-")}-act${ACT}-${WIDTH}x${HEIGHT}${TOUCH ? "-finger" : ""}${FIDGET === null ? "" : `-fidget${FIDGET.seed}`}`);
  const copy = new ByKeys(leg.state, leg.keys);
  const from = run.acts.find((a) => a.act === ACT)!.at;
  const saves = new Saves(run, from);
  book.saved = (at, state) => saves.before(from + at, state);
  while (copy.at < FROM) copy.apply(copy.next().action);
  book.say(`${nameOf(leg.run)}, Act ${ACT}, ${leg.keys.length} actions from ${copy.at}: the run is ${leg.run.result} in ${leg.run.last.case} on day ${leg.run.last.day}`);

  const errors = await freshPage(page);
  if (TOUCH) await byFinger(page);
  await hooks(page, (y) => y.setSpeed("fast"));
  await book.open(copy);
  await followOn(page, copy, book.plays(copy));
  await book.reads(copy, errors, "at the start");

  const until = Date.now() + MINUTES * 60_000;
  while (!copy.done() && Date.now() < until) await book.play(copy, errors);
  if (!copy.done()) book.say(`STOPPED after ${MINUTES} minutes: go on with YARD_FROM=${copy.at}`);
  else if (leg.ends) await afterTheRun(page, book, errors, leg.run.result === "won");
  book.say(`${copy.done() ? "PLAYED" : "CUT"} ${copy.at} of ${leg.keys.length} actions, ${FIDGET === null ? "" : `${book.did.length} fidgets, `}${book.faults.length} faults`);
  expect(book.faults).toEqual([]);
});

/** What follows a run: a won one's pictures, each gone through by a press, the page it ends on, and the run begun from there. */
async function afterTheRun(page: Page, book: Book, errors: string[], won: boolean): Promise<void> {
  const scene = page.locator("[data-region=cutscene]");
  for (let i = 0; i < 20 && (await scene.count()) > 0; i++) {
    const panel = await scene.getAttribute("data-panel-id");
    await book.picture(`ending-${panel}`);
    book.say(`the ending: ${panel}`);
    await press(page, scene);
    await waitIdle(page);
  }
  await expect(page.locator("body")).toHaveAttribute("data-screen", won ? "over" : "room9");
  await book.picture(won ? "won" : "room9");
  const witness = page.locator("[data-control=witness]");
  const again = (await witness.count()) > 0 ? ((await witness.and(page.locator("[data-first]")).count()) > 0 ? witness.and(page.locator("[data-first]")) : witness.first()) : page.locator(won ? "[data-control=hard]" : "[data-control=again]");
  book.say(`the last page: ${(await page.locator("[data-control]").evaluateAll((xs) => xs.map((x) => [x.getAttribute("data-control"), x.getAttribute("data-witness")].filter((s) => s !== null).join(" ")))).join(", ")}`);
  const who = (await again.getAttribute("data-witness")) ?? (await again.getAttribute("data-control"));
  await press(page, again);
  await expect(page.locator("body")).not.toHaveAttribute("data-screen", won ? "over" : "room9");
  await waitIdle(page);
  // The run is the page's own, on a seed of its own: its copy begins from what the page saved of it.
  const state = await page.evaluate((k) => (JSON.parse(localStorage.getItem(k) ?? "null") as { readonly state: GameState } | null)?.state ?? null, SAVE_KEY);
  if (state === null) return book.fault("the run after", "nothing is saved of the run begun from the last page");
  const copy = new ByKeys(state, playOn(state, THEN));
  book.saved = null;
  book.say(`begun from the last page by ${who}: ${state.run.difficulty}, ${state.run.tuning ?? "told by Augie"}, Act ${state.run.act}`);
  await followOn(page, copy, (kind) => book.picture(kind));
  await book.reads(copy, errors, "at the start of the run after");
  await book.picture("after");
  while (!copy.done()) await book.play(copy, errors);
}

/** What an act's play writes down as it goes: a line an action, each fault, and a picture of each kind of page. */
class Book {
  readonly faults: string[] = [];
  private readonly page: Page;
  private readonly name: string;
  private readonly seen = new Set<string>();
  private last = Date.now();
  /** Errors the page had already told of: each is told once. */
  private told = 0;
  /** What he did between the moves, the last of it with each fault. */
  readonly did: string[] = [];
  /** The page's own save of the run before one of the copy's actions; null for a run that has none in Node. */
  saved: ((at: number, state: GameState) => string) | null = null;
  constructor(page: Page, name: string) {
    this.page = page;
    this.name = name;
    mkdirSync(OUT, { recursive: true });
    writeFileSync(`${OUT}${name}.txt`, "");
  }

  say(line: string): void {
    const now = Date.now();
    appendFileSync(`${OUT}${this.name}.txt`, `${new Date(now).toISOString().slice(11, 19)} ${String(now - this.last).padStart(6)} ms  ${line}\n`);
    this.last = now;
  }

  async picture(kind: string): Promise<void> {
    if (this.seen.has(kind)) return;
    this.seen.add(kind);
    await this.page.screenshot({ path: `${OUT}${this.name}-${kind}.png` });
  }

  async fault(at: string, what: string, state?: GameState): Promise<void> {
    this.faults.push(`${at}: ${what}`);
    const n = this.faults.length;
    this.say(`FAULT ${n} ${at}${this.did.length === 0 ? "" : `; before it he ${this.did.at(-1)}`}\n${what}`);
    if (state !== undefined) writeFileSync(`${OUT}${this.name}-fault${n}.json`, JSON.stringify(state));
    await this.page.screenshot({ path: `${OUT}${this.name}-fault${n}.png` }).catch(() => undefined);
  }

  /** Goes on through what the page plays between two moves, a picture of each kind; he fidgets in the middle of it too. */
  readonly plays = (copy: ByKeys) => async (kind: string): Promise<void> => {
    await this.picture(kind);
    const did = (await FIDGET?.between(this.page, copy)) ?? null;
    if (did === null) return;
    if (did.anew) this.told = 0;
    this.did.push(`${did.did}, in the middle of the ${kind}`);
    this.say(`  ~ ${this.did.at(-1)}`);
  };

  /** What he does between two moves, and whether the page says and shows after it what the copy does; what is left to do with the move itself. */
  private async fidget(copy: ByKeys, errors: string[]): Promise<"twice" | "hasty" | null> {
    const plan = FIDGET?.plan(copy) ?? null;
    if (plan === null) return null;
    const { state, at } = copy;
    let doing = "";
    try {
      const did = await FIDGET!.before(this.page, copy, plan, (name) => (doing = name));
      if (did === null || typeof did === "string") return did;
      if (did.anew) this.told = 0;
      this.did.push(did.did);
      this.say(`  ~ ${did.did}`);
    } catch (e) {
      await this.fault(`before ${at}, ${doing}`, `FIDGET: ${said(e)}`, state);
      if (copy.at !== at) copy.standAt(at, state);
      await this.standAt(copy);
      return null;
    }
    // What he took back is made again from there.
    if (!(await this.reads(copy, errors, `before ${at}, after he ${this.did.at(-1)}`, state))) await this.standAt(copy);
    return null;
  }

  /** The next action, and the one after it pressed while the first still moves: the page takes it, or it only hurried what moved. */
  private async hasty(copy: ByKeys): Promise<string> {
    const one = copy.next();
    await perform(this.page, one.key, one.action);
    copy.apply(one.action);
    const { state, at } = copy;
    if (copy.done() || copy.obs().screen.view !== "encounter") {
      await waitIdle(this.page);
      await followOn(this.page, copy, this.plays(copy));
      return `${one.key}`;
    }
    const two = copy.next();
    const soon = await pressSoon(this.page, two.key, two.action);
    await waitIdle(this.page);
    // A press the page takes a moment after what moved has come to rest is taken too.
    for (let i = 0; i < 6 && soon === "meant" && (await this.stands(copy)); i++) {
      await this.page.waitForTimeout(250);
      await waitIdle(this.page);
    }
    let took = false;
    let came = soon === "nothing" ? "nothing to press yet" : typeof soon === "string" ? "it only hurried" : `card ${soon.card} had come under the hand, which had lain still for ${soon.ms} ms`;
    if (!(await this.stands(copy))) {
      copy.apply(two.action);
      took = await this.stands(copy);
      if (!took) copy.standAt(at, state);
      if (took) came = "taken";
      else if (typeof soon !== "string" && (await takesBack(this.page))) {
        // The card of the hand that lay there by then was played: that is his own haste, and UNDO has it back.
        await waitIdle(this.page);
        came += ", was played and taken back";
      }
    }
    this.did.push(`pressed ${two.key} while ${one.key} still moved: ${came}`);
    this.say(`  ~ ${this.did.at(-1)}`);
    await followOn(this.page, copy, (kind) => this.picture(kind));
    return took ? `${one.key} ${two.key}` : one.key;
  }

  /** One action. Where the page does not take it, that is a fault, and the page is opened again on what follows it. */
  async play(copy: ByKeys, errors: string[]): Promise<void> {
    const withIt = await this.fidget(copy, errors);
    const o = copy.obs();
    const { state, at } = copy;
    const where = `${at} Act ${o.run.act} day ${o.run.day} ${o.screen.view}${o.screen.view === "encounter" ? ` ${o.screen.case.id} turn ${o.screen.turn}` : ""} hp ${o.run.hp}`;
    const key = copy.next().key;
    await this.picture(await screenKind(this.page));
    let pressed = key;
    try {
      if (withIt === "twice") {
        twice(this.page, true);
        this.did.push(`pressed ${key} twice`);
        this.say(`  ~ pressed ${key} twice`);
      }
      if (withIt === "hasty") pressed = await this.hasty(copy);
      else await playOne(this.page, copy, this.plays(copy));
    } catch (e) {
      await this.fault(`${where} ${key}`, `NOT TAKEN: ${said(e)}`, state);
      if (copy.state === state) copy.apply(copy.next().action);
      await this.standAt(copy);
    }
    twice(this.page, false);
    this.say(`${where} ${pressed}`);
    if (!(await this.reads(copy, errors, `${where} after ${pressed}`, state)) && !(await this.stands(copy))) await this.standAt(copy);
  }

  /** Whether the page's run stands where the copy does. */
  private stands = async (copy: ByKeys): Promise<boolean> => JSON.stringify(await hooks(this.page, (y) => y.observation())) === JSON.stringify(copy.obs());

  /** Opens the page where the copy stands as a player's own run, saved there and gone on with. */
  async open(copy: ByKeys): Promise<void> {
    if (this.saved === null) await this.page.evaluate((s) => (window as unknown as { __yard: { loadSave(x: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, { save: true }), copy.state as unknown);
    else {
      await this.page.evaluate(([k, s]) => localStorage.setItem(k, s), [SAVE_KEY, this.saved(copy.at, copy.state)] as const);
      await comesBack(this.page);
      this.told = 0;
    }
    await waitIdle(this.page);
  }

  /** Opens it there after a gesture it did not take. */
  private async standAt(copy: ByKeys): Promise<void> {
    await this.open(copy);
    await followOn(this.page, copy, (kind) => this.picture(kind));
  }

  /** The page against the copy; what differs is a fault, and what the page had said before is not said again. */
  async reads(copy: ByKeys, errors: string[], at: string, before?: GameState): Promise<boolean> {
    try {
      await check(this.page, copy, errors, at, true, this.told);
      return true;
    } catch (e) {
      await this.fault(at, said(e), before ?? copy.state);
      errors.length = 0;
      soundProblems.length = 0;
      this.told = (await hooks(this.page, (y) => y.errors())).length;
      return false;
    }
  }
}

/** An error's own words, without the colours and the call log. */
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e)).replace(/\u001b\[[0-9;]*m/g, "").split("\n").slice(0, 60).join("\n");
