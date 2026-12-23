// Every mark on a game's pages that a click takes to its wiki, read from pages drawn in Node: each frame the game
// scripts for the graphics loop (game.ts `FrameSource`), its drawers, and a run played through its own engine, with what
// stands over each page. Loaded beside the game's client (node/load.ts `loadClientWith`) by test/marks.test.ts, so both
// draw with one React.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Page } from "../../src/app/App.tsx";
import { BoxContext } from "../../src/app/box.ts";
import { StoreContext } from "../../src/app/context.tsx";
import { setInputKind } from "../../src/app/input.ts";
import { SETTINGS_DRAWER, Store, sendOf } from "../../src/app/store.ts";
import type { DesignBox, GameClient, GameShape } from "../../src/game.ts";
import { boxOf } from "../../src/layout/screens.ts";
import { dealsDrawn } from "../../src/page.ts";
import { CREDITS_DRAWER } from "../../src/ui/Credits.tsx";
import { pageOfOpen } from "../../src/ui/Tip.tsx";
import { setGameTerms, setThingPages } from "../../src/wiki/pages.ts";
import { ManualClock, fakeReplayer } from "./replayer.ts";

type Game = GameClient<GameShape>;

/** A page of the wiki a mark leads to: what the mark says, where it first stood, and whether a run was played there or a frame scripted. */
export type Mark = { readonly says: string; readonly page: string; readonly where: string; readonly played: boolean };

const plain = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** An anchor as the tooltip layer reads one, from its opening tag. A card it holds is read from its own tag. */
function anchorOf(tag: string): HTMLElement {
  const attrs = new Map([...tag.matchAll(/ ([a-z-]+)="([^"]*)"/g)].map((m) => [m[1]!, plain(m[2]!)]));
  return { getAttribute: (n: string) => attrs.get(n) ?? null, querySelectorAll: () => [] } as unknown as HTMLElement;
}

/** What the marks in a page's markup lead to, as a click on each is read (ui/Tip.tsx `pageOfOpen`), a link's own page beside it. */
export function marksIn(markup: string): { readonly says: string; readonly page: string }[] {
  return [...markup.matchAll(/<[a-z][^>]* data-(?:tip|thing|term|term-of|wiki-link)="[^>]*>/g)].flatMap(([tag]) => {
    const el = anchorOf(tag);
    const title = el.getAttribute("data-tip") ?? el.getAttribute("data-card") ?? el.getAttribute("data-keyword") ?? "";
    const page = el.getAttribute("data-wiki-link") ?? pageOfOpen({ el, words: { title, line: "" } });
    return page === null ? [] : [{ says: title, page }];
  });
}

/** The windows a page is drawn in: a desk's, and an iPhone's in Safari held sideways for a game with a phone's form. */
export type Window = { readonly w: number; readonly h: number; readonly form: "desk" | "phone"; readonly by: "mouse" | "touch" };
export const DESK: Window = { w: 1440, h: 900, form: "desk", by: "mouse" };
export const PHONE: Window = { w: 750, h: 340, form: "phone", by: "touch" };

/**
 * A game's pages as drawn, each handed to `see` with its window and where it stood: every frame the game scripts, every
 * drawer over a run's first page, and a run of `steps` random actions, in the windows `windows` gives for a kind of page.
 */
export function drawPages(game: Game, steps: number, windows: (kind: string) => readonly Window[], see: (markup: string, at: Window, where: string, played: boolean) => void): void {
  // As the page's tooltip layer hands them in (ui/Tip.tsx `TipLayer`).
  setGameTerms(game.words.terms, game.words.title);
  setThingPages(game.wiki?.thingPage);
  const markupOf = (store: Store<GameShape>, box: DesignBox): string => {
    const { model, shell } = store.getSnapshot();
    const send = sendOf(store);
    const over = game.views.over?.(model) ?? null;
    const drawer = shell.drawer === null || shell.drawer === SETTINGS_DRAWER || shell.drawer === CREDITS_DRAWER ? undefined : game.views.drawers[shell.drawer];
    const layers = [
      createElement(Page, { key: "page", box }),
      over === null ? null : createElement(over.view, { key: "over", box, model, send }),
      drawer === undefined ? null : createElement(drawer, { key: "drawer", box, model, send }),
    ];
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(BoxContext.Provider, { value: box }, ...layers)));
  };
  const draw = (store: Store<GameShape>, kind: string, where: string, played: boolean): void => {
    for (const at of windows(kind)) {
      const fit = boxOf({ w: at.w, h: at.h }, game.forms ?? ["desk"], undefined, game.fillsWindow === true);
      if (!fit.ok || (fit.box.form ?? "desk") !== at.form) continue;
      setInputKind(at.by, undefined);
      see(markupOf(store, fit.box), at, where, played);
    }
  };
  const opened = (): Store<GameShape> => {
    const store = new Store<GameShape>({ randomSeed: () => 1, strict: false, game, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    return store;
  };

  // As the graphics loop places a frame (hooks/hooks.ts `loadSave`, `place`).
  for (const f of game.frames.scripted(null)) {
    const store = opened();
    if (f.save === null) store.toTitle();
    else store.loadFixture(f.save);
    store.settleNow();
    const tag = (name: string) => f.tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);
    store.openDeals(dealsDrawn(f.tags));
    if (tag("page") === "newRun") store.openNewRun();
    if (tag("drawer") !== undefined) store.openDrawer(tag("drawer")!);
    game.frames.place(f.tags, sendOf(store));
    draw(store, `${tag("page") ?? f.id}, ${tag("drawer") ?? "none"}`, `frame ${f.id}`, false);
  }
  const started = (): Store<GameShape> => {
    const store = opened();
    store.newRun("regular", { seed: 1 });
    store.closeIntro();
    store.settleNow();
    return store;
  };
  for (const name of Object.keys(game.views.drawers)) {
    const store = started();
    store.openDrawer(name);
    draw(store, `drawer ${name}`, `drawer ${name}`, true);
  }
  const store = started();
  let x = 1;
  for (let i = 0; i < steps; i++) {
    const { legal } = store.getSnapshot();
    if (legal.length === 0) break;
    draw(store, `step ${Math.floor(i / 10)}`, `a run after ${i} actions`, true);
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    store.press(legal[Math.floor((x / 4294967296) * legal.length)]!.key);
    store.settleNow();
  }
}

/**
 * The marks on a game's pages, the first place each page is named from: every page drawn on the desk (`drawPages`), and
 * the first of each kind on a phone too.
 */
export function marksOf(game: Game, steps: number): { readonly marks: readonly Mark[]; readonly drawn: number } {
  const marks = new Map<string, Mark>();
  let drawn = 0;
  const onPhone = new Set<string>();
  const windows = (kind: string): readonly Window[] => (onPhone.has(kind) ? [DESK] : (onPhone.add(kind), [DESK, PHONE]));
  drawPages(game, steps, windows, (markup, { form }, where, played) => {
    drawn++;
    for (const m of marksIn(markup)) {
      const had = marks.get(m.page);
      if (had === undefined || (played && !had.played)) marks.set(m.page, { ...m, where: `${where}, ${form}`, played });
    }
  });
  return { marks: [...marks.values()], drawn };
}
