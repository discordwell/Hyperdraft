// How a game's pages lie (packages/shell/gfx/laid.ts): words over words, a thing over what one reads or presses, and what
// runs off the page, at a desk, on a small laptop and on a phone held across. page-run.ts asks it beside the run it plays,
// of the title, of every different page that run comes to, and then of the pages the game's client scripts for its checks
// (`__yard.frames()`), which hold what one run seldom has: a hand of fifteen, the longest event, both endings.
//
// Of each it asks too whether the switch for all sound is there to be pressed (the owner, 2026-12-27: "if you're adding
// sound, it needs to have a mute button"): the one check of that over all games and every kind of page.
//
// It advises: a line for each thing, once, however many pages have it, and a picture of the first of them. A page is read
// at rest, with motion off and nothing taken up: what a held card covers is not asked.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Laid } from "../packages/shell/gfx/laid.ts";
import { laidWrong, speakerHere } from "../packages/shell/gfx/laid.ts";
import type { GameState } from "../packages/core/src/index.ts";
import { MOMENT_TAG } from "../packages/shell/src/page.ts";
import { coreIn } from "./heads.ts";
import { no3d } from "./no-3d.ts";
import type { E, S } from "./own-player.ts";
import { fightOf, legalOf } from "./own-player.ts";
import { hooked, openUp } from "./page-up.ts";
import type { Browser, Page } from "./whole.ts";

const SIZES = [{ width: 1728, height: 934 }, { width: 1280, height: 720 }, { width: 844, height: 390 }];
/** The phones a title is looked at on. */
const PHONES = [{ width: 667, height: 331 }, { width: 750, height: 342 }, { width: 844, height: 390 }, { width: 932, height: 430 }];
/** Less high than this is a phone, and is played by a finger. */
const PHONE = 500;
/** How long is looked at the least, however soon the run beside it ends; past that and the run's end nothing more is opened. */
const LEAST_MS = 180_000;
/** One page that does not come to rest in this time is left. */
const PAGE_MS = 40_000;
/** What is wrong on a page is looked at again after so long. */
const AGAIN_MS = 500;
/** The most things named, and the most pages named for one. */
const MOST = 12, PAGES = 3;

/** What a player who comes back has here: a run to go on with, finished ones, or both. */
export type Behind = "saved" | "finished" | "both";
/** A page to open: a state of the run (null: the title), and what is opened on it (page.ts tags). */
export type Opened = { readonly name: string; readonly state: unknown; readonly tags: readonly string[] };
export type Looks = {
  /** A page there is to look at, should none of its name have come before. */
  readonly comes: (page: Opened) => void;
  /** No more come. What there is to say, a line for each. */
  readonly end: () => Promise<readonly string[]>;
};

/** The page of a run a state stands on: a fight by who it is with, a choice by what it is of, any other by what can be done there. */
export function pageNamed(e: E, s: S): string {
  const at = coreIn(e, s);
  const does = (): string => [...new Set(legalOf(e, s).map((k) => k.split(":").slice(0, k.startsWith("mech:") ? 3 : 1).join(" ").replace(/\d+/g, "")))].sort().join(", ");
  if (at !== null) return ofCore(at, does);
  if (fightOf(s) !== null) return `a fight (${does()})`;
  const { place } = s as { readonly place?: string | { readonly at?: string } };
  return `${(typeof place === "string" ? place : place?.at) ?? "a page"} (${does()})`;
}
/** The same of a state on core. */
export function ofCore({ run, screen }: GameState, does: () => string): string {
  switch (screen.screen) {
    case "encounter":
      return screen.enc.pending === null ? `the fight ${screen.enc.caseId}` : `a choice in a fight (${screen.enc.pending.choice.choice})`;
    case "reward":
      return `the reward ${screen.queue[0]?.choice ?? "taken"}`;
    case "over":
      return `the end, ${screen.result}`;
    case "fence":
      return "the shop";
    default:
      return `act ${run.act}, ${does()}`;
  }
}

type Win = { __yard: { loadSave(s: unknown): Promise<void>; place(tags: readonly string[]): Promise<void>; settled(): Promise<void>; frames?(): readonly { readonly id: string; readonly tags: readonly string[]; readonly save: unknown }[] } };

/** What a client says of a page with a card taken up, in its tags. */
const TAKEN_UP = /^(?:aim|pick(?:ed)?):/;
/** The pages the client scripts, but one held in the middle of a step and one with a card taken up. */
const scripted = (page: Page): Promise<readonly Opened[]> =>
  page
    .evaluate(() => (window as unknown as Win).__yard.frames?.().map(({ id, tags, save }) => ({ name: id, tags, state: save })) ?? [])
    .then((all) => all.filter(({ tags }) => !tags.some((t) => t.startsWith(`${MOMENT_TAG}:`) || TAKEN_UP.test(t))));

/** A page with no way to turn the sound off. */
const UNHEARD: Laid = { what: "no speaker to press, which turns all sound off", at: [0, 0, 0, 0] };
/** What stands in the place of a page whose drawing threw (packages/shell/src/app/stopped.tsx). */
const STOPPED = '[data-region="stopped"]';
/** What is read over a page and put away with one press may lie on it: the credits, and a card held up on a phone. */
const silent = (page: Page): Promise<boolean> => page.evaluate(() => document.body.dataset["pageOver"] === "drawer:credits" || document.querySelector('[data-region="sheet"][role="dialog"]') !== null);

type Said = { readonly what: string; readonly on: Map<string, Set<string>>; readonly picture: string };

/**
 * Begins to look at the game at `url`, on three pages side by side. `flat`: no 3D is drawn. `back`: lays in a page what it
 * keeps for a player who comes back, his run and the runs behind him. `pictures`: the folder the pictures go to, with a list
 * of all that was said; `called`: how a line names it.
 */
export function beginLooks(browser: Browser, url: string, o: { readonly flat: boolean; readonly back: (page: Page, has: Behind) => Promise<void>; readonly pictures: string; readonly called: string }): Looks {
  const from = performance.now();
  rmSync(o.pictures, { recursive: true, force: true });
  mkdirSync(o.pictures, { recursive: true });
  const run: Opened[] = [], more: Opened[] = [], names = new Set<string>(), said = new Map<string, Said>(), missed = new Map<string, string>(), stops = new Map<string, Set<string>>();
  let over = false, looked = 0, left = 0;

  /**
   * Whether the game has stopped on this page: it stands so until it is opened anew.
   * Regression (2026-12-31): three pages of an ending stopped Only Skating on a phone, and all that was said of them, and of the 131 looked at after them, was that they had no speaker.
   */
  const stopped = async (page: Page, name: string, size: string): Promise<boolean> => {
    if ((await page.locator(STOPPED).count()) === 0) return false;
    stops.set(name, (stops.get(name) ?? new Set()).add(size));
    return true;
  };
  /** `speaks` only: the wiki's pages are laid out by themselves, and are asked for the speaker alone. */
  const read = async (page: Page, name: string, size: string, asks: "all" | "speaks" = "all"): Promise<void> => {
    if (await stopped(page, name, size)) return;
    // Ponderous has a page of its own in the shell's.
    const look = async (): Promise<readonly Laid[]> => {
      const all = page.frames(), speaks = await Promise.all(all.map((f) => f.evaluate(speakerHere).catch(() => false)));
      return [...(asks === "speaks" ? [] : (await Promise.all(all.map((f) => f.evaluate(laidWrong).catch(() => [])))).flat()), ...(speaks.includes(true) || (await silent(page)) ? [] : [UNHEARD])];
    };
    // A page opened without a pointer gives a card the keys' focus, and it stands up as for whoever plays by them.
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
    let wrong = await look();
    // What comes over a page while it opens is gone a moment later, as Last Train's ring is: only what still stands is said.
    if (wrong.length > 0) {
      await page.waitForTimeout(AGAIN_MS);
      const still = new Set((await look()).map((l) => l.what));
      wrong = wrong.filter((l) => still.has(l.what));
    }
    looked++;
    let picture: string | null = null;
    for (const { what } of wrong) {
      // The same thing with another count on it, or by a px more, is said once.
      const key = what.replace(/\d+/g, "#"), had = said.get(key);
      if (had !== undefined) {
        had.on.set(name, (had.on.get(name) ?? new Set()).add(size));
        continue;
      }
      picture ??= `${name.replace(/[^\w-]+/g, "_").slice(0, 60)}-${size}.png`;
      said.set(key, { what, on: new Map([[name, new Set([size])]]), picture });
    }
    if (picture !== null) await page.screenshot({ path: join(o.pictures, picture), timeout: PAGE_MS }).catch(() => undefined);
  };

  /** One size, from the title to the last page there is time for. */
  const at = async (viewport: (typeof SIZES)[number]): Promise<void> => {
    const phone = viewport.height < PHONE, size = `${viewport.width}x${viewport.height}`;
    const ctx = await browser.newContext({ viewport, hasTouch: phone, isMobile: phone });
    ctx.setDefaultTimeout(PAGE_MS);
    try {
      const page = await ctx.newPage(), settled = () => page.evaluate(() => (window as unknown as Win).__yard.settled()), opens = () => openUp(page, `${url}index.html?hooks=1&frozen=1&motion=off`, PAGE_MS * 2);
      /**
       * The title as this player has it, on a phone at every size of PHONES: what stands in its rows goes by what he has behind him.
       * Regression (2026-12-27): with one button more and a run behind him, Pelagic's wiki stood off the page at 844 px.
       */
      const title = async (has: Behind | null, name: string): Promise<void> => {
        if (has !== null) {
          await page.evaluate(() => localStorage.clear());
          await o.back(page, has);
          await page.reload();
          await hooked(page, PAGE_MS * 2);
        }
        for (const v of phone ? PHONES : []) {
          await page.setViewportSize(v);
          await settled();
          await read(page, name, `${v.width}x${v.height}`);
        }
        if (phone) return page.setViewportSize(viewport);
        await settled();
        await read(page, name, size);
      };
      if (o.flat) await page.addInitScript(no3d);
      await opens();
      await title(null, "the title");
      // The wiki lies over all of a page, and the music goes on under it.
      const wiki = page.locator('[data-control="rules"]:visible').first();
      if ((await wiki.count()) > 0) {
        await wiki.click();
        await page.waitForSelector('[data-region="wiki"] input');
        await read(page, "the wiki over the title", size, "speaks");
      }
      await title("saved", "the title with a run to go on with");
      await title("finished", "the title with runs behind the player");
      await title("both", "the title with a run to go on with and runs behind the player");
      await page.evaluate(() => localStorage.clear());
      // The client's own are asked for once, of the page that is first here: some play each anew.
      if (!names.has("")) names.add(""), void scripted(page).then((all) => more.push(...all), () => undefined);
      let [i, j] = [0, 0];
      for (;;) {
        const late = performance.now() - from > LEAST_MS && over, next = i < run.length ? run[i++]! : j < more.length ? more[j++]! : null;
        if (late) return void (left += (next === null ? 0 : 1) + run.length - i + more.length - j);
        if (next === null) {
          if (over && (more.length > 0 || performance.now() - from > PAGE_MS)) return;
          await page.waitForTimeout(100);
          continue;
        }
        let bell: NodeJS.Timeout | undefined;
        const opened = page.evaluate(async ([state, tags]) => {
          const y = (window as unknown as Win).__yard;
          await y.loadSave(state);
          await y.place(tags);
          await y.settled();
        }, [next.state, next.tags] as const);
        const why = await Promise.race([opened.then(() => null, (x: unknown) => (x instanceof Error ? x.message : String(x)).split("\n")[0]!), new Promise<string>((on) => (bell = setTimeout(on, PAGE_MS, `it did not come to rest in ${PAGE_MS / 1000} s`)))]);
        clearTimeout(bell);
        if (await stopped(page, next.name, size)) await opens();
        else if (why !== null) missed.set(next.name, why);
        else await read(page, next.name, size);
      }
    } finally {
      await ctx.close();
    }
  };
  const all = Promise.all(SIZES.map((v) => at(v).catch((x: unknown) => void missed.set(`${v.width}x${v.height}`, (x instanceof Error ? x.message : String(x)).split("\n")[0]!))));

  return {
    comes: (page) => {
      if (names.has(page.name)) return;
      names.add(page.name);
      run.push(page);
    },
    end: async () => {
      over = true;
      await all;
      const lines = [...said.values()].sort((a, b) => b.on.size - a.on.size).map(({ what, on, picture }) => {
        const pages = [...on.keys()], sizes = [...new Set([...on.values()].flatMap((s) => [...s]))];
        return `${what}: at ${sizes.join(", ")}, on ${pages.slice(0, PAGES).join(", ")}${pages.length > PAGES ? ` and ${pages.length - PAGES} more` : ""} (${picture})`;
      });
      const stand = [...stops].map(([name, sizes]) => `THE GAME STOPS on ${name}, at ${[...sizes].join(", ")}: drawing it threw, and a player sees "The page stopped."`);
      writeFileSync(join(o.pictures, "said.txt"), `${[...stand, ...lines, ...[...missed].map(([name, why]) => `not looked at: ${name}: ${why}`)].join("\n")}\n`);
      const [first] = missed;
      return [
        `how its pages lie, at ${SIZES.map((s) => `${s.width}x${s.height}`).join(", ")} (${looked} looked at${left > 0 ? `, the time was up before ${left} more` : ""}${first === undefined ? "" : `, ${missed.size} did not open: ${first[0]}, ${first[1]}`}): ${lines.length === 0 ? "nothing over another, nothing off the edge" : `${lines.length} to look at, their pictures in ${o.called}`}`,
        ...stand,
        ...lines.slice(0, MOST),
        ...(lines.length > MOST ? [`and ${lines.length - MOST} more, in said.txt there`] : []),
      ];
    },
  };
}
