// What the player meets next is fetched before it is needed (ADDENDUM of 2026-12-22: his line brings 60 to 90 KB a
// second, so a fight's pictures asked for as it opens take many seconds). Once the page's own pictures are in, the game's
// others come behind it, nearest first (game.ts `GameClient.nextPictures`), one at a time at the lowest priority. A
// picture the page itself asks for stops them: the one on its way is let go, unless it is the one the page now wants, and
// is asked for again when the page waits for nothing. The browser keeps each, so the page that draws it draws it at once.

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

export class Ahead {
  private list: () => readonly (string | null)[] = () => [];
  private flying: { readonly url: string; readonly got: Fetching } | null = null;
  /** How often each picture did not come. One that has not `TRIES` times is missing and is asked for here no more: the page that draws it asks for itself. */
  private readonly failed = new Map<string, number>();
  /** How many in a row did not come: the line may be down, so each such wait is longer than the last. */
  private dry = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private calm = 0;
  /** Who waits for the picture on its way to be over (`between`). */
  private waiting: (() => void)[] = [];
  private readonly deps: AheadDeps;

  constructor(deps: AheadDeps = BROWSER) {
    this.deps = deps;
  }

  /** What the player meets next, nearest first, from now on: read again before each picture, so it may follow the run. */
  next(list: () => readonly (string | null)[]): void {
    this.list = list;
    this.calm = 0;
    if (this.timer === null) this.later();
  }

  /** Resolves once no picture is on its way: what nobody waits for yet is asked for between two, or the one on its way would be let go for it and fetched twice. */
  between(): Promise<void> {
    return this.flying === null ? Promise.resolve() : new Promise((go) => this.waiting.push(go));
  }

  /** The picture on its way is over, here or let go: whether anyone waited for that. */
  private over(): boolean {
    this.flying = null;
    const go = this.waiting.splice(0);
    for (const f of go) f();
    return go.length > 0;
  }

  /** Lets go of the picture on its way and asks for no more. */
  stop(): void {
    this.list = () => [];
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.flying?.got.cancel();
    this.over();
  }

  private later(ms = LOOK_MS): void {
    this.timer = setTimeout(() => {
      this.timer = null;
      this.look();
    }, ms);
  }

  private look(): void {
    const waits = this.deps.awaited();
    if (this.flying !== null) {
      const mine = whole(this.flying.url);
      if (waits.length === 0 || waits.every((u) => whole(u) === mine)) return this.later();
      this.flying.got.cancel();
      this.over();
    }
    this.calm = waits.length === 0 ? this.calm + 1 : 0;
    if (this.calm < QUIET_LOOKS) return this.later();
    this.fetchNext();
  }

  private fetchNext(): void {
    const url = this.list().find((u): u is string => u !== null && !this.deps.has(u) && (this.failed.get(u) ?? 0) < TRIES);
    // All of them are here: nothing more to look for until the run moves on (`next`).
    if (url === undefined) return;
    const got = this.deps.get(url);
    this.flying = { url, got };
    void got.done.then((came) => {
      if (this.flying?.got !== got) return;
      const asked = this.over();
      if (!came) {
        this.failed.set(url, (this.failed.get(url) ?? 0) + 1);
        if (this.timer !== null) clearTimeout(this.timer);
        return this.later(AGAIN_MS[Math.min(this.dry++, AGAIN_MS.length - 1)]);
      }
      hasLanded(url);
      this.dry = 0;
      if (!asked && this.deps.awaited().length === 0) this.fetchNext();
      if (this.timer === null) this.later();
    });
    if (this.timer === null) this.later();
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
 * first (`near`: what the title that stood before the script left small copies of, app/early.ts `leftStills`), then the
 * game's own order, else the plain one. Regression (a first visit on the owner's line, 2026-12-22): a new-run page asked
 * for its own pictures as it opened, and one game's hero came into it after 1.3 seconds.
 */
export function comesNext<G extends GameShape>(game: GameClient<G>, obs: G["obs"] | null, pages: Iterable<string>, near: readonly string[]): readonly (string | null)[] {
  return [...(obs === null ? near : []), ...(game.nextPictures?.(obs) ?? plainOrder(game, obs, pages))];
}
