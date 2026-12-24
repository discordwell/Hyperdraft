// What the player meets next is fetched before it is needed (ADDENDUM of 2026-12-22: his line brings 60 to 90 KB a
// second, so a fight's pictures asked for as it opens take many seconds). Once the page's own pictures are in, the game's
// others come behind it, nearest first (game.ts `GameClient.nextPictures`), a few at a time (`LANES`). A picture the page
// itself asks for stops them: those on their way are let go, but the one the page now wants, and are asked for again when
// the page waits for nothing. The browser keeps each, so the page that draws it draws it at once.

import type { GameClient, GameShape } from "../game.ts";
import { AGAIN_MS } from "./again.ts";
import { LOOK_MS, QUIET_LOOKS, awaited, hasCome, hasLanded } from "./coming.ts";
import { filesOf } from "./resolve.ts";
import { chassisOf } from "../ui/sort.ts";

/** One picture on its way: whether it came, and a way to let it go. */
export type Fetching = { readonly done: Promise<boolean>; cancel(): void };

export type AheadDeps = {
  /** The pictures the page itself waits for now. */
  readonly awaited: () => readonly string[];
  readonly has: (url: string) => boolean;
  readonly get: (url: string) => Fetching;
};

/** Loads a picture into the browser's store at the lowest priority; nothing is decoded or kept here. */
function getQuietly(url: string): Fetching {
  const img = new Image();
  img.fetchPriority = "low";
  const done = new Promise<boolean>((resolve) => {
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
  });
  img.src = url;
  return {
    done,
    cancel: () => {
      img.onload = null;
      img.onerror = null;
      img.src = "";
    },
  };
}

const BROWSER: AheadDeps = { awaited, has: hasCome, get: getQuietly };

/** How often one that does not come is asked for: three in a row are a line that is down for some seconds, and one that is not there costs no more. */
const TRIES = 3;

/** An address as an `<img>` says it: whole, where a game's may start from the page's folder. */
const whole = (url: string): string => (typeof document === "undefined" ? url : new URL(url, document.baseURI).href);

/**
 * How many are on their way at once. One alone left the line idle for the whole way there and back before each: half of what
 * the owner's brings, 130 KB a second and 350 ms away (measured, 2026-12-24). More would only share it with those that come later.
 */
export const LANES = 3;

export class Ahead {
  private list: () => readonly (string | null)[] = () => [];
  /** Those of them a page is first seen by (`GameClient.firstPictures`); null in a game that names none. */
  private opens: (() => readonly string[]) | null = null;
  /** What the stage could do with before it is drawn, in the order it was asked for (`turn`): next after those. */
  private readonly soon = new Set<string>();
  /** What nothing else is begun before (`first`). */
  private only: (() => readonly string[]) | null = null;
  private readonly flying = new Map<string, Fetching>();
  /** How often each picture did not come. One that has not `TRIES` times is missing and is asked for here no more: the page that draws it asks for itself. */
  private readonly failed = new Map<string, number>();
  /** How many rests in a row brought nothing: the line may be down, so each is longer than the last, and until when this one lasts. */
  private dry = 0;
  private rests = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private calm = 0;
  /** Who waits for those on their way to be over (`between`). */
  private waiting: (() => void)[] = [];
  private readonly deps: AheadDeps;

  constructor(deps: AheadDeps = BROWSER) {
    this.deps = deps;
  }

  /** What the player meets next, nearest first, from now on: read again before each picture, so it may follow the run. `opens`: `GameClient.firstPictures`. */
  next(list: () => readonly (string | null)[], opens: (() => readonly string[]) | null = null): void {
    this.list = list;
    this.opens = opens;
    this.calm = 0;
    if (this.timer === null) this.later();
  }

  /** Whether any of these is on its way or still to come behind the page. */
  private comes(urls: readonly string[]): boolean {
    const left = urls.filter((url) => this.flying.has(url) || this.wants(url));
    if (left.length === 0) return false;
    const list = this.list();
    return left.some((url) => list.includes(url));
  }

  /** Resolves once none of those the page opens on is still to come. */
  async opened(): Promise<void> {
    while (this.opens !== null && this.comes(this.opens())) await new Promise((on) => setTimeout(on, LOOK_MS));
  }

  /**
   * Has a picture that the stage could do with, and nobody waits for yet, come right behind those the page opens on, and
   * resolves as it is here, or will not come: at once in a game that does not say what its pages open on. Regression (a first visit filmed on the owner's line, 2026-12-24): the stage asked for each blow's
   * picture itself, one after another, and each let go the land under the first fight, which came 24 s into it.
   */
  async turn(url: string): Promise<void> {
    if (this.opens === null || this.deps.has(url)) return;
    this.soon.add(url);
    if (this.timer === null) this.later();
    while (this.opens !== null && (this.flying.has(url) || this.wants(url))) await new Promise((on) => setTimeout(on, LOOK_MS));
    this.soon.delete(url);
  }

  /** All that is still to come, in the order it is fetched in. */
  private order(): readonly (string | null)[] {
    const list = this.list();
    if (this.opens === null || this.soon.size === 0) return list;
    const opens = new Set<string | null>(this.opens());
    const from = list.findLastIndex((url) => opens.has(url)) + 1;
    return [...list.slice(0, from), ...this.soon, ...list.slice(from)];
  }

  /** Resolves once those the page opens on and those the stage could do with are here and no picture is on its way, and none is begun until then: what nobody waits for yet is asked for between two, or those on their way would be let go for it and fetched twice. */
  async between(): Promise<void> {
    await this.opened();
    while (this.soon.size > 0) await new Promise((on) => setTimeout(on, LOOK_MS));
    return this.flying.size === 0 ? Promise.resolve() : new Promise((go) => this.waiting.push(go));
  }

  /** Resolves once none of these is still to come of what the player meets next. Until then nothing else of it is begun: whoever waits for that wants the line after them. */
  async first(urls: () => readonly string[]): Promise<void> {
    this.only = urls;
    while (this.comes(urls())) await new Promise((on) => setTimeout(on, LOOK_MS));
    if (this.only !== urls) return;
    this.only = null;
    if (this.timer === null) this.later();
  }

  /** Lets go of the pictures on their way and asks for no more. */
  stop(): void {
    this.list = () => [];
    this.opens = null;
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    for (const got of this.flying.values()) got.cancel();
    this.flying.clear();
    this.over();
  }

  /** Whether anyone waited for the last of those on their way to be over, here or let go. */
  private over(): boolean {
    if (this.flying.size > 0) return false;
    const go = this.waiting.splice(0);
    for (const f of go) f();
    return go.length > 0;
  }

  private later(): void {
    const rest = this.flying.size > 0 ? 0 : this.rests - performance.now();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.look();
    }, Math.max(LOOK_MS, rest));
  }

  private look(): void {
    const waits = this.deps.awaited().map(whole);
    // What the page waits for has the line: the others are let go, and asked for again. Not those it opens on. Regression
    // (a first visit filmed on the owner's line, 2026-12-24): a carriage of 37 KB let go the 190 KB its first foes run in, nearly here.
    const opens = waits.length === 0 ? [] : (this.opens?.() ?? []);
    for (const [url, got] of waits.length === 0 ? [] : this.flying) {
      if (waits.includes(whole(url)) || opens.includes(url)) continue;
      got.cancel();
      this.flying.delete(url);
    }
    this.over();
    this.calm = waits.length === 0 ? this.calm + 1 : 0;
    if (this.calm < QUIET_LOOKS) return this.later();
    this.fill();
  }

  private wants(url: string): boolean {
    return !this.deps.has(url) && !this.flying.has(url) && (this.failed.get(url) ?? 0) < TRIES;
  }

  /** Has as many on their way as there are lanes. With none left to come it looks no more until the run moves on (`next`). */
  private fill(): void {
    const rests = this.rests > performance.now(), nearest = this.only?.() ?? null;
    let left = false;
    for (const url of this.order()) {
      if (url === null || (nearest !== null && !nearest.includes(url)) || !this.wants(url)) continue;
      left = true;
      if (rests || this.waiting.length > 0 || this.flying.size >= LANES) break;
      this.fetch(url);
    }
    if ((left || this.flying.size > 0) && this.timer === null) this.later();
  }

  private fetch(url: string): void {
    const got = this.deps.get(url);
    this.flying.set(url, got);
    void got.done.then((came) => {
      if (this.flying.get(url) !== got) return;
      this.flying.delete(url);
      if (came) {
        hasLanded(url);
        this.dry = 0;
      } else {
        this.failed.set(url, (this.failed.get(url) ?? 0) + 1);
        const now = performance.now();
        // Those that were lost with it are the same rest's.
        if (this.rests <= now) this.rests = now + AGAIN_MS[Math.min(this.dry++, AGAIN_MS.length - 1)]!;
      }
      if (!this.over() && this.deps.awaited().length === 0) this.fill();
      else if (this.timer === null) this.later();
    });
  }
}

/** The page's own. */
export const ahead = new Ahead();

/** Whether the player's browser asks for as little as can be loaded (a phone's data saver). */
export const sparing = (): boolean => (globalThis.navigator as { readonly connection?: { readonly saveData?: boolean } } | undefined)?.connection?.saveData === true;

/** The cards of a run, as the chassis's observation has them; none in a game that has it otherwise. */
const deckIn = <G extends GameShape>(game: GameClient<G>, obs: G["obs"]): readonly string[] => [...new Set((chassisOf(game, obs) as { readonly run?: { readonly deck?: readonly { readonly card: string }[] } } | null)?.run?.deck?.map((c) => c.card))];

/** The cards each game's runs begin with, read off a run nobody plays. */
const starts = new WeakMap<object, readonly string[]>();
function startsWith<G extends GameShape>(game: GameClient<G>): readonly string[] {
  const { engine } = game, had = starts.get(engine);
  if (had !== undefined) return had;
  const deck = deckIn(game, engine.observe(engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh)));
  starts.set(engine, deck);
  return deck;
}

/**
 * What a game that says nothing of its own order has fetched ahead: its introduction's pictures and its lesson's last before a run, then the
 * cards he carries, or is to begin with (`obs` null: no run yet), then those of every card, trophy and foe its wiki has a page of
 * (`pages`, wiki/pages.ts), in the wiki's order. Regression (a first visit measured, 2026-12-24): thirteen cards nobody
 * held yet, 700 KB, had the line before two of the first hand's.
 */
export function plainOrder<G extends GameShape>(game: GameClient<G>, obs: G["obs"] | null, pages: Iterable<string>): readonly (string | null)[] {
  const end = game.coached?.end;
  const intro = obs !== null ? [] : [...(game.words.intro?.screens ?? []).map((s) => s.picture), ...(end === undefined ? [] : [end.picture])].flatMap((key) => filesOf(game.art, key));
  const deck = obs === null ? startsWith(game) : deckIn(game, obs);
  const things = Array.from([...deck.map((card) => `c:${card}`), ...pages], (page): readonly (string | null)[] => {
    const id = page.slice(2);
    if (page.startsWith("c:")) {
      const key = game.wiki?.cardFace?.(id)?.art ?? null;
      return key === null ? [] : [game.art.picture(key)];
    }
    if (page.startsWith("e:")) return game.stage.poses(`enemy/${id}`).map((pose) => game.art.figure(`enemy/${id}`, pose));
    return page.startsWith("r:") ? [game.art.picture(`relic/${id}`)] : [];
  });
  return [...intro, ...things.flat()];
}

/**
 * The pictures fetched behind the page now, nearest first. Before a run those of the title and the new-run page come
 * first (`near`: what the title that stood before the script left small copies of, app/early.ts `leftStills`), then those of
 * the introduction he is about to see (`story`), then the game's own order, else the plain one. Regression (a first visit on the owner's line, 2026-12-22): a new-run page asked
 * for its own pictures as it opened, and one game's hero came into it after 1.3 seconds.
 */
export function comesNext<G extends GameShape>(game: GameClient<G>, obs: G["obs"] | null, pages: Iterable<string>, near: readonly string[], story: readonly string[] = []): readonly (string | null)[] {
  return [...(obs === null ? near : []), ...story, ...(game.nextPictures?.(obs) ?? plainOrder(game, obs, pages))];
}
