// The states `yard touch` and `yard look` open a page on: any card of a game's pool in the hand of a real fight. A fight
// comes from the page itself, one of its scripted frames (page.ts `ShellHooks.frames`), so its shape is that build's, and
// the card takes the place of the first of its hand. So nothing is played up to, and a build of weeks ago is read as well.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { type TouchPage, touchPage } from "../packages/shell/gfx/touch-page.ts";
import { drawsSlowly, no3d } from "./no-3d.ts";
import type { Browser, Page, Win } from "./whole.ts";

export type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };
export type PoolCard = { readonly id: string; readonly name: string; /** Whether the rules never let it be played. */ readonly junk: boolean };

type Instance = { uid: number; card: string; tier: number };
/** The parts of core's state this reads and writes (packages/core/src/state.ts), as far back as the pages it is pointed at. */
type State = {
  run: { act: number; deck: Record<string, Instance> };
  screen: { screen: string; enc?: { phase: string; pending: unknown; enemies: { uid: number; hp: number; maxHp: number }[]; player: { energy: number }; piles: { hand: { uid: number }[]; discard: number[] } } };
};
const isState = (x: unknown): x is State => typeof x === "object" && x !== null && "run" in x && "screen" in x;
/** Core's state in a save: the save itself, or inside it where a game keeps a table of its own beside it. */
const stateIn = (save: unknown): State | null => (isState(save) ? save : typeof save === "object" && save !== null ? (Object.values(save).find(isState) ?? null) : null);

/** A frame of a page as it stands: nothing drawn over it and nothing in motion. */
const AT_REST = (t: string): boolean => !/^(?:moment|names|drawer|intro|intro-screen|scene|scene-past|staging|motion|deals)(?::|$)/.test(t);

export type Fight = { readonly id: string; readonly act: number; readonly foes: number; readonly save: unknown };

/** Whether each card is in one pile: a frame made by hand to draw a full hand may hold one twice, and no game comes to that. */
const oneEach = (piles: object): boolean => {
  const uids = Object.values(piles).flatMap((p: unknown) => (Array.isArray(p) ? p.map((c: number | { readonly uid: number }) => (typeof c === "number" ? c : c.uid)) : []));
  return new Set(uids).size === uids.length;
};

/** The fights a card can be put into, each state once, the first acts first. */
export function fightsOf(frames: readonly Frame[]): readonly Fight[] {
  const seen = new Set<string>();
  return frames
    .flatMap((f): Fight[] => {
      const s = stateIn(f.save);
      const enc = s?.screen.enc;
      if (s === null || enc === undefined || enc.phase !== "player" || (enc.pending ?? null) !== null || enc.piles.hand.length === 0 || !oneEach(enc.piles) || !f.tags.every(AT_REST)) return [];
      const k = JSON.stringify(f.save);
      if (seen.has(k)) return [];
      seen.add(k);
      return [{ id: f.id, act: s.run.act, foes: enc.enemies.length, save: f.save }];
    })
    .sort((a, b) => a.act - b.act);
}

/** One frame of each kind of choice the page has a frame of: a question a card may ask only where no fight here lets it. */
export function askingOf(frames: readonly Frame[]): readonly Frame[] {
  const seen = new Set<unknown>();
  return frames.filter((f) => {
    const pending = stateIn(f.save)?.screen.enc?.pending as { readonly choice?: { readonly choice?: string } } | null | undefined;
    if (pending === null || pending === undefined || !f.tags.every(AT_REST)) return false;
    const kind = pending.choice?.choice ?? "a choice";
    return seen.has(kind) ? false : (seen.add(kind), true);
  });
}

/** One frame of each kind of page that is no fight, by what the page tag and the state's screen say it is, and the title. */
export function pagesOf(frames: readonly Frame[]): readonly Frame[] {
  const seen = new Set<string>();
  return frames.filter((f) => {
    const s = stateIn(f.save);
    const page = f.tags.find((t) => t.startsWith("page:"));
    if (page === "page:fight" || s?.screen.enc !== undefined || f.tags.some((t) => /^(?:moment|names|intro|intro-screen|scene|scene-past|staging|motion|deals)(?::|$)/.test(t))) return false;
    const queue = (s?.screen as { readonly queue?: readonly { readonly choice?: string }[] } | undefined)?.queue?.[0]?.choice;
    const k = [page, f.tags.find((t) => t.startsWith("drawer:")), s?.screen.screen, queue].join();
    return seen.has(k) ? false : (seen.add(k), true);
  });
}

/** Enough to pay for any card and no more than a page draws. */
const ENERGY = 5;
/** The hand: the cards tried, and one or two of the fight's own for a card that asks for others. */
const HAND = 4;

/** The least a deck's cards are grown in these fights: what a card is before it is upgraded. */
export const baseTier = (fights: readonly Fight[]): number => Math.min(...fights.flatMap((f) => Object.values(stateIn(f.save)!.run.deck).map((c) => c.tier)), 1);

/**
 * `fight` with `cards` in its hand, first and in this order, and energy to pay where the game has energy. `uids` are
 * theirs, in the same order. `well`: its foes stand at full health, so a hit ends no fight; else they stand as the fight
 * has them, for a card that needs a foe already hurt.
 */
export function withCards(fight: Fight, cards: readonly string[], o: { readonly tier: number; readonly pays: boolean; readonly well: boolean }): { readonly save: unknown; readonly uids: readonly number[] } {
  const save = structuredClone(fight.save);
  const s = stateIn(save)!;
  const enc = s.screen.enc!;
  const all = enc.piles.hand;
  const own = all.slice(cards.length, Math.max(HAND, cards.length + 1));
  const uids = cards.map((card, i) => {
    let uid = all[i]?.uid;
    if (uid === undefined) {
      uid = Math.max(...Object.keys(s.run.deck).map(Number)) + 1;
      const next = s.run as { nextCardUid?: number };
      if (next.nextCardUid !== undefined) next.nextCardUid = uid + 1;
    }
    s.run.deck[uid] = { uid, card, tier: o.tier, lifetime: "run", origin: String(uid) } as Instance;
    return uid;
  });
  enc.piles.discard.push(...all.slice(cards.length + own.length).map((c) => c.uid));
  enc.piles.hand = [...uids.map((uid) => ({ ...all[0]!, uid })), ...own];
  if (o.pays) enc.player.energy = Math.max(enc.player.energy, ENERGY);
  if (o.well) for (const e of enc.enemies) e.hp = Math.max(e.hp, e.maxHp);
  return { save, uids };
}

/** Whether the game has energy at all: one with none keeps it at 0 in every fight. */
export const hasEnergy = (fights: readonly Fight[]): boolean => fights.some((f) => stateIn(f.save)!.screen.enc!.player.energy > 0);

/** Every card of the game's pack, and every card its page's frames hold that the pack no longer has. */
export async function poolOf(m: Manifest, frames: readonly Frame[], tree: string | null): Promise<readonly PoolCard[]> {
  const root = tree === null ? m.root : resolve(tree);
  const pack = ((await import(pathToFileURL(join(root, m.pack.module)).href)) as Readonly<Record<string, { readonly content?: { readonly cards?: Readonly<Record<string, { readonly id: string; readonly name: string; readonly type?: string }>> } }>>)[m.pack.export];
  const cards = Object.values(pack?.content?.cards ?? {}).map((c) => ({ id: c.id, name: c.name, junk: c.type === "junk" }));
  const known = new Set(cards.map((c) => c.id));
  for (const f of frames) for (const c of Object.values(stateIn(f.save)?.run.deck ?? {})) if (!known.has(c.card)) known.add(c.card), cards.push({ id: c.card, name: c.card, junk: false });
  return cards;
}

/** The card a person means by a name or an id; the ones it could be, where it is none or several. */
export function cardNamed(pool: readonly PoolCard[], name: string): PoolCard | readonly PoolCard[] {
  const want = name.trim().toLowerCase();
  const exact = pool.filter((c) => c.name.toLowerCase() === want || c.id.toLowerCase() === want);
  if (exact.length > 0) return exact[0]!;
  const near = pool.filter((c) => c.name.toLowerCase().includes(want));
  return near.length === 1 ? near[0]! : near;
}

/** Where the loops keep what they made of a game, a folder each; out of git. */
export const CACHE = fileURLToPath(new URL("./.cache/", import.meta.url));

/** The page's scripted frames, kept by its build: a page plays its games through to make them, which takes up to half a minute. */
export async function framesOf(game: string, url: string, page: Page): Promise<readonly Frame[]> {
  const build = createHash("sha256").update(await (await fetch(url)).text()).digest("hex").slice(0, 16);
  const dir = join(CACHE, game, "touch");
  const file = join(dir, `frames-${build}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as Frame[];
  const frames = (await page.evaluate(() => (window as unknown as Win).__yard.frames())) as readonly Frame[];
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir).filter((f) => f.startsWith("frames-")).slice(0, -5)) rmSync(join(dir, f));
  writeFileSync(file, JSON.stringify(frames));
  return frames;
}

export const SIZE = { width: 1728, height: 934 };

/** A page of the build at `url`, its hooks on, read by `touchPage`. `held`: its clock stands still until it is moved. */
export async function openPage(browser: Browser, url: string, o: { readonly held: boolean; readonly flat: boolean; readonly plant?: (() => void) | null }): Promise<Page> {
  const ctx = await browser.newContext({ viewport: SIZE });
  const page = await ctx.newPage();
  await page.addInitScript(touchPage);
  if (o.plant) await page.addInitScript(o.plant);
  if (o.flat) await page.addInitScript(no3d);
  await page.goto(`${url.replace(/[^/]*$/, "")}index.html?hooks=1${o.held ? "&frozen=1" : ""}`);
  await hooked(page);
  return page;
}
/** Waits for a page's hooks, and until it answers them: with other work on the machine, one page took over a minute to come up. */
export async function hooked(page: Page): Promise<void> {
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 240_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}
export { drawsSlowly };

/**
 * Waits for the page's words, its pictures and a frame. Not the page's own `settled()`: that waits up to five seconds for
 * a fight's stage, and where no 3D is drawn (no-3d.ts) some games' stage never says it stands.
 */
export async function landed(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let i = 0; i < 100 && ![...document.images].every((im) => im.complete); i++) await new Promise((r) => setTimeout(r, 10));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

/** Waits, on a page whose clock runs, until what moves to its place has come there, and its controls take a press: a hand being dealt is not where it will be. */
export async function still(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const moving = (): boolean => (window as unknown as Win).__yard.pressable?.() === false || document.getAnimations().some((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity);
    for (let i = 0; i < 100 && moving(); i++) await new Promise((r) => setTimeout(r, 20));
  });
}

/** Opens a save on the page, everything landed. */
export async function loadSave(page: Page, save: unknown, tags: readonly string[] = []): Promise<void> {
  await page.evaluate(
    async ([save, tags]) => {
      const y = (window as unknown as Win).__yard;
      await y.loadSave(save);
      if (tags.length > 0) await y.place(tags);
    },
    [save, tags] as const,
  );
  await landed(page);
}

/** The fights with foes to choose between that are asked whether a card tells them apart. */
const PAIRS = 8;

/**
 * A fight where the rules give another outcome for each of two foes this card is played at: there alone can it be seen
 * whether the page plays it at the foe it is let go on. Beside a guard that takes every hit, both come to the same.
 */
export async function tellingFight(page: Page, pairs: readonly Fight[], card: string, o: { readonly tier: number; readonly pays: boolean }): Promise<Fight | null> {
  for (const fight of pairs.slice(0, PAIRS)) {
    const { save, uids } = withCards(fight, [card], { ...o, well: false });
    const ends = new Set<string | null>();
    let n = 0;
    for (const at of [0, -1]) {
      await loadSave(page, save);
      const end = await page.evaluate(async ([uid, at]) => {
        const w = window as unknown as Win & { __touch: TouchPage };
        const foes = w.__touch.ways(uid).filter((x) => x.to === "foe");
        if (foes.length < 2) return null;
        await w.__yard.act(foes.at(at)!.key);
        return { here: w.__yard.here() };
      }, [uids[0]!, at] as const);
      if (end === null) break;
      n++;
      ends.add(end.here);
    }
    if (n === 2 && ends.size === 2) return fight;
  }
  return null;
}

/** The fight a card is tried in: of the first few that hold one foe (or `foes`), the one where most of its own hand can be played. */
export async function plainFight(page: Page, fights: readonly Fight[], foes = 1): Promise<Fight | null> {
  let best: { fight: Fight; plays: number } | null = null;
  for (const fight of fights.filter((f) => f.foes === foes).slice(0, 4)) {
    await loadSave(page, fight.save);
    const at = await page.evaluate(() => (window as unknown as { __touch: TouchPage }).__touch.now());
    const plays = at.kind === "fight" && at.over === null && at.pending === null ? at.legal.filter((k) => !k.startsWith("endTurn")).length : 0;
    if (plays > (best?.plays ?? 0)) best = { fight, plays };
  }
  return best?.fight ?? (foes < 3 ? plainFight(page, fights, foes + 1) : null);
}
