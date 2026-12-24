// Every control delve draws anchors a tooltip (T7 r9 fixer, 2026-12-11; the verifier's finding 2: the slice's text asks
// for "a tooltip on everything", and with Work's tooltip removed every client test passed, while no screen check reads
// whether a control has one). Each scripted frame is loaded as the graphics loop loads it (packages/shell/src/hooks
// hooks.ts `loadSave`, `place`) and drawn at every size of the grid, as the client template's test draws it: the page,
// the title and the wagers' page, the run's introduction, a panel over the page and an open drawer, the
// shell's settings among them. A control is what the facts walker takes for one (packages/shell/gfx/facts.ts `CONTROL`,
// less the bare `[tabindex]` that a tooltip's own anchor carries), and it anchors a tooltip when it, an element around it,
// or the one element filling it carries `data-tip` with words (page.ts ATTR.tip): a hover there opens it.
//
// G2 (2026-12-12, LN158): the title and the wagers' page carry tooltips now (harness HU-c), so this test reads them
// too, where it left them to the harness's check before (ask T7-tip-every-control). The gate over the recorded pages is
// `screen.tip-every-control`. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/tips.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { INTRO_TAG, introScreenOf } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER, Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { CONTROL, DRAWER, FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

/** An element of rendered markup: its tag, its attributes, the element it stands in, its children, and its own words. */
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
      // A shape's closing tag closes nothing: it was never gone into.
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

/** A control, as the facts walker reads one (packages/shell/gfx/facts.ts `CONTROL`), less a tooltip's own anchor. */
const isControl = (e: El): boolean =>
  e.tag === "button" || "data-control" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag);

/** A card in a list says all it does on its own face, and stands large beside the list when it is pointed at (2026-12-23, listed.tsx): a label for a reader, and no tooltip. */
const saidInAList = (e: El): boolean => "data-listed" in e.attrs && (e.attrs["aria-label"] ?? "").trim() !== "";
const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "";

/** Whether a hover on the control opens a tooltip with words: it or an element round it carries one, or the element filling it. */
function anchorsTip(e: El): boolean {
  for (let x: El | null = e; x !== null; x = x.parent) if (tipped(x)) return true;
  // Inside it over its middle: in markup, the one element it holds (a card's face filling the button that plays it).
  for (let x: El | undefined = e.kids.length === 1 ? e.kids[0] : undefined; x !== undefined; x = x.kids.length === 1 ? x.kids[0] : undefined) if (tipped(x)) return true;
  return false;
}

/** How a sentence names a control. */
const nameOf = (e: El): string => e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["data-goods"] ?? e.attrs["aria-label"] ?? e.text.trim().slice(0, 30);

/** A frame loaded as the graphics loop loads it: its save (or the title), then its tags placed. */
function loaded(f: { readonly tags: readonly string[]; readonly save: unknown }): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save as DelveState);
  store.settleNow();
  const tag = (k: string): string | undefined => f.tags.find((t) => t.startsWith(`${k}:`))?.slice(k.length + 1);
  if (tag("page") === "newRun") store.openNewRun();
  const drawer = tag("drawer");
  if (drawer !== undefined) store.openDrawer(drawer);
  if (f.tags.includes(INTRO_TAG)) store.openIntro(introScreenOf(f.tags));
  if (tag("names") === "on") store.setSettings({ labels: true });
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
  const over = s.screen === "game" && snap.model !== null ? client.views.over(snap.model) : null;
  const intro = s.screen === "game" && s.intro ? (client.words.intro ?? null) : null;
  const frame = client.frame === undefined ? null : { rect: client.frame.window(b.box), radius: client.frame.radius };
  const D = s.drawer === null || s.drawer === SETTINGS_DRAWER ? undefined : client.views.drawers[s.drawer];
  const layers: ReactNode[] = [
    createElement(Page, { key: "page", box: b.box }),
    over === null ? null : createElement(over.view, { key: "over", box: b.box, model: snap.model!, send }),
    intro === null ? null : createElement(IntroPanel, { key: "intro", intro, at: s.introAt, box: b.box, level: "off", frame, onGo: () => {}, onSkip: () => {} }),
    s.drawer === SETTINGS_DRAWER ? createElement(client.views.settings!, { key: "drawer", box: b.box, model: snap.model!, send }) : D === undefined ? null : createElement(Drawer, { key: "drawer", title: s.drawer!, kind: s.drawer!, children: createElement(D, { box: b.box, model: snap.model!, send }) }),
  ];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, ...layers));
}

const frames = script(null).frames;

/** A use of the root 'work' for anything but the Work: "worked", "working", "works" in lower case, a lower "work". */
const other = (text: string): string[] =>
  [...text.replace(/\b(?:Works?|WORKS?)\b/g, "").matchAll(/.{0,40}\bwork(?:ed|s|ing|er|ers)?\b.{0,40}/gi)].map((m) => m[0].replace(/\s+/g, " ").trim());

// Every scripted frame at every size of the grid, drawn once; the tests below read what it drew (2026-12-23). `controls`
// and `keys` by frame, and `work` ("work" said of anything but the Work), are of the pages at 1440 by 900.
const drawn = { read: 0, untipped: [] as string[], controls: new Map<string, number>(), keys: new Set<string>(), work: new Set<string>() };
beforeAll(() => {
  for (const f of frames) {
    const store = loaded(f);
    for (const [w, h] of SIZE_GRID) {
      const markup = rendered(store, w, h);
      const els = elements(markup), controls = els.filter(isControl);
      drawn.read += controls.length;
      for (const e of controls) if (!anchorsTip(e) && !saidInAList(e)) drawn.untipped.push(`${f.id} at ${w}x${h}: ${nameOf(e)}`);
      if (w !== 1440) continue;
      drawn.controls.set(f.id, controls.length);
      for (const e of controls) drawn.keys.add((e.attrs["data-control"] ?? (e.attrs["data-action-key"] ?? e.attrs["data-goods"] ?? "").split(":")[0]!).replace(/^stop-\w+$/, "stop"));
      for (const e of els)
        for (const [k, v] of Object.entries(e.attrs)) if (k.startsWith("data-tip") || k === "aria-label" || k === "title") for (const x of other(v)) drawn.work.add(`${k}: ${x}`);
      for (const x of other(markup.replace(/<[^>]*>/g, " "))) drawn.work.add(`text: ${x}`);
    }
  }
}, 600_000);

describe("every control delve draws", () => {
  it("anchors a tooltip with words, or is a listed card that says them itself, on every scripted frame at every size of the grid", () => {
    expect(drawn.read).toBeGreaterThan(0);
    expect([...new Set(drawn.untipped)]).toEqual([]);
  });

  // LN158: the shell's own pages are read with the game's: the title, its settings, the wagers' page, and the settings
  // drawer over the run page (the pause). Block world has no introduction (the owner's ask, 2026-12-13, through Codex).
  it("reads the title, its settings, the wagers' page and the pause", () => {
    const ids = new Set(frames.filter((f) => f.save === null || f.tags.includes(INTRO_TAG)).map((f) => f.id));
    for (const id of ["title", "title-settings", "new-run-deals"]) expect([...ids], id).toContain(id);
    expect([...ids].filter((id) => id.startsWith("intro"))).toEqual([]);
    for (const id of ["title", "title-settings", "new-run-deals", FRAME.pause]) expect(drawn.controls.get(id), id).toBeGreaterThan(0);
  });

  it("reads the frames that hold the controls a player touches most: Work, a lay, a lift, the reward's take and skip, the forge, a way on and the ending", () => {
    // A1 r2 (2026-12-12, LN162): a way on is a stop of the act's map (the shell's RunMap, `stop-<id>`), and the trader's
    // controls are read too. A scene's CONTINUE is the shell's panel over the page (App), with its own tooltip. G2
    // (2026-12-12): the run bar's button to the run's counts.
    for (const k of [CONTROL.work, CONTROL.toTitle, CONTROL.pack, CONTROL.stats, "lay", "lift", "takeCard", "skipCard", "takeRelic", "mech", "stop", "buyCard", "leaveFence"]) expect([...drawn.keys], k).toContain(k);
    expect(Object.keys(client.views.drawers)).toContain(DRAWER.stats);
  });
});

// A4 r3 fixer (2026-12-19; LN449, LN450, LN451, the owner: "We are overloading the word 'work'"): 'Work' keeps one
// meaning, the turn's act. A4 r2's words test reads the keywords and the glyphs' titles; the discard pile's tooltip still
// said "Cards laid and Worked". Here every scripted frame is read whole, its words and every tooltip and label on it.
describe("every word a frame draws, its tooltips and labels among them", () => {
  it("says 'work' for the Work alone (LN449)", () => {
    expect([...drawn.work]).toEqual([]);
  });
});
