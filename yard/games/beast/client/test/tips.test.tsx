// Every control this client draws anchors a tooltip that says what it does (the owner, BRIEF 5.4: "Then you can hover
// over and it gives a slight tooltip"; ask T7-tip-every-control: with a control's tooltip removed every client test passed,
// while no check read whether a control had one). Each scripted frame is loaded as the graphics loop loads it
// (packages/shell/src/hooks/hooks.ts `loadSave`, `place`) and drawn at every size of the grid: the page, the shell's own
// title and new-run pages, the run's introduction, a panel over the page and an open drawer. A control is what the facts
// walker takes for one (packages/shell/gfx/facts.ts `CONTROL`), less a bare `[tabindex]`, which is a tooltip's own
// anchor; it anchors one when it, an element round it, or an element inside it carries `data-tip` with a title. The gate
// over the recorded pages is `screen.tip-every-control`. From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/tips.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { introScreenOf, INTRO_TAG } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER, Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { Settings } from "../../../../packages/shell/src/ui/Settings.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { script } from "./scripted.ts";

/** An element of rendered markup: its tag, its attributes, the element it stands in, and its own words. */
type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; readonly kids: El[]; text: string };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);

/** The elements of the markup React renders, each with its parent and children, in document order. */
function elements(markup: string): El[] {
  const out: El[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, kids: [], text: "" };
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      for (let e: El | null = at; e !== null; e = e.parent) e.text += m[5];
      continue;
    }
    if (m[1] === "/") {
      // React closes an svg leaf (`<path ...></path>`), which opened nothing: its close pops nothing (ask T7-tips-parser:
      // popping it stood a card's later parts beside the button that holds the card, so a control read as bare).
      if (!VOID.has(m[2]!.toLowerCase())) at = at.parent ?? at;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = a[2] ?? "";
    const el: El = { tag: m[2]!.toLowerCase(), attrs, parent: at, kids: [], text: "" };
    at.kids.push(el);
    out.push(el);
    if (!VOID.has(el.tag) && m[4] !== "/") at = el;
  }
  return out;
}

/** A control, as the facts walker reads one, less a tooltip's own anchor. */
const isControl = (e: El): boolean =>
  e.tag === "button" || "data-control" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag);

const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "";

/** Whether a hover on the control opens a tooltip with words: it or an element round it carries one, or the element filling it. */
function anchorsTip(e: El): boolean {
  for (let x: El | null = e; x !== null; x = x.parent) if (tipped(x)) return true;
  // Inside it over its middle: in markup, the one element it holds (a card's face filling the button that plays it).
  for (let x: El | undefined = e.kids.length === 1 ? e.kids[0] : undefined; x !== undefined; x = x.kids.length === 1 ? x.kids[0] : undefined) if (tipped(x)) return true;
  return false;
}

/** How a sentence names a control. */
const nameOf = (e: El): string => e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["aria-label"] ?? e.text.trim().slice(0, 30);

/** A frame loaded as the graphics loop loads it: its save (or the title), then its tags placed. */
function loaded(f: { readonly tags: readonly string[]; readonly save: unknown }): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save as Shape["state"]);
  store.settleNow();
  const tag = (k: string): string | undefined => f.tags.find((t) => t.startsWith(`${k}:`))?.slice(k.length + 1);
  if (tag("page") === "newRun") store.openNewRun();
  const drawer = tag("drawer");
  if (drawer !== undefined) store.openDrawer(drawer);
  if (f.tags.includes(INTRO_TAG)) store.openIntro(introScreenOf(f.tags));
  client.frames.place(f.tags, (i) => store.send(i));
  store.settleNow();
  return store;
}

/** The page the store is on at a size, with what stands over it: the introduction, a panel, an open drawer. */
function rendered(store: Store<Shape>, w: number, h: number): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const snap = store.getSnapshot();
  const s = snap.shell;
  const send = sendOf(store as unknown as Store<GameShape>);
  const over = s.screen === "game" ? client.views.over(snap.model) : null;
  const intro = s.screen === "game" && s.intro ? (client.words.intro ?? null) : null;
  const frame = client.frame === undefined ? null : { rect: client.frame.window(b.box), radius: client.frame.radius };
  const D = s.drawer === null || s.drawer === SETTINGS_DRAWER ? undefined : client.views.drawers[s.drawer];
  const layers: ReactNode[] = [
    createElement(Page, { key: "page", box: b.box }),
    over === null ? null : createElement(over.view, { key: "over", box: b.box, model: snap.model, send }),
    intro === null ? null : createElement(IntroPanel, { key: "intro", intro, at: s.introAt, box: b.box, level: "off", frame, onGo: () => {}, onSkip: () => {} }),
    s.drawer === SETTINGS_DRAWER ? createElement(Settings, { key: "drawer" }) : D === undefined ? null : createElement(Drawer, { key: "drawer", title: s.drawer!, kind: s.drawer!, children: createElement(D, { box: b.box, model: snap.model, send }) }),
  ];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, ...layers));
}

describe("the tips test's reading of markup", () => {
  it("keeps a part after an svg leaf React closed inside the control that holds it", () => {
    const els = elements('<button data-tip="Play"><svg><path d="M0 0"></path><circle r="1"></circle></svg><span>Loud</span></button>');
    expect(els.find((e) => e.tag === "span")!.parent!.tag).toBe("button");
  });
});

describe("every control this client draws", () => {
  const frames = script().frames;

  it("anchors a tooltip with words, on every scripted frame at every size of the grid", () => {
    const bare: string[] = [];
    let read = 0;
    for (const f of frames) {
      const store = loaded(f);
      for (const [w, h] of SIZE_GRID) {
        for (const e of elements(rendered(store, w, h)).filter(isControl)) {
          read++;
          if (!anchorsTip(e)) bare.push(`${f.id} at ${w}x${h}: ${nameOf(e)}`);
        }
      }
    }
    expect(read).toBeGreaterThan(0);
    expect([...new Set(bare)]).toEqual([]);
  });

  it("reads the shell's own title, settings and new-run pages and the introduction", () => {
    const ids = new Set(frames.filter((f) => f.save === null || f.tags.includes(INTRO_TAG)).map((f) => f.id));
    expect(ids.size).toBeGreaterThan(2);
  });
});

// LN160 (ask T7-kind-tip; the first-timer, T7 r1 p1: the kind tag's tooltip said "SKILL / Megaphone", the card's name
// again). The shell draws a kind tag's tooltip only where the game's words give the kind a meaning (GameWords.kinds), by
// the word the face shows; a face whose word has none draws a bare tag. Not a control, so the test above never reads it.
describe("every card's kind tag", () => {
  it("says what its kind means, on every scripted frame that draws a card", () => {
    const [w, h] = SIZE_GRID[0]!;
    const bare: string[] = [];
    let read = 0;
    for (const f of script().frames) {
      for (const e of elements(rendered(loaded(f), w, h)).filter((x) => (x.attrs["class"] ?? "").split(/\s+/).includes("card-kind"))) {
        read++;
        if ((e.attrs["data-tip-line"] ?? "").trim() === "") bare.push(`${f.id}: ${e.text.trim()}`);
      }
    }
    expect(read).toBeGreaterThan(0);
    expect([...new Set(bare)]).toEqual([]);
  });
});
