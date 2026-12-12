// Every control delve draws anchors a tooltip (T7 r9 fixer, 2026-12-11; the verifier's finding 2: the slice's text asks
// for "a tooltip on everything", and with Work's tooltip removed every client test passed, while no screen check reads
// whether a control has one). Each scripted frame is loaded as the graphics loop loads it (packages/shell/src/hooks
// hooks.ts `loadSave`, `place`) and rendered at every size of the grid through the shell's own Page, with the game's
// drawer when one is open. A control is what the facts walker takes for one (packages/shell/gfx/facts.ts `CONTROL`, less
// the bare `[tabindex]` that a tooltip's own anchor carries), and it anchors a tooltip when it or an element around it
// carries `data-tip` (page.ts ATTR.tip): a hover there opens it. The shell's own title and new-run pages are the
// harness's, and are left to its check (ask T7-tip-every-control). Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/tips.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { INTRO_TAG, introScreenOf } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { CONTROL } from "../shape.tsx";

/** An element of rendered markup: its tag, its attributes, the element it stands in, and its own words. */
type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; text: string };

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** The elements of the markup React renders, each with its parent, in document order. */
function elements(markup: string): El[] {
  const out: El[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, text: "" };
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      for (let e: El | null = at; e !== null; e = e.parent) e.text += m[5];
      continue;
    }
    if (m[1] === "/") {
      at = at.parent ?? at;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = a[2] ?? "";
    const el: El = { tag: m[2]!.toLowerCase(), attrs, parent: at, text: "" };
    out.push(el);
    if (!VOID.has(el.tag) && m[4] !== "/") at = el;
  }
  return out;
}

/** A control, as the facts walker reads one (packages/shell/gfx/facts.ts `CONTROL`), less a tooltip's own anchor. */
const isControl = (e: El): boolean =>
  e.tag === "button" || "data-control" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag);

/** Whether a hover on the control opens a tooltip: it, or an element it stands in, carries `data-tip`. */
const anchorsTip = (e: El): boolean => {
  for (let x: El | null = e; x !== null; x = x.parent) if ("data-tip" in x.attrs) return true;
  return false;
};

/** How a sentence names a control. */
const nameOf = (e: El): string => e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["aria-label"] ?? e.text.trim().slice(0, 30);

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

/** The page the store is on at a size, with the game's drawer over it when one is open; null on a page the shell draws. */
function rendered(store: Store<Shape>, w: number, h: number): string | null {
  const shell = store.getSnapshot().shell;
  if ((shell.screen === "title" && client.views.title === undefined) || (shell.screen === "newRun" && client.views.newRun === undefined)) return null;
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const D = shell.drawer === null ? undefined : client.views.drawers[shell.drawer];
  const send = (i: Parameters<Store<Shape>["send"]>[0]) => store.send(i);
  return renderToStaticMarkup(
    createElement(
      StoreContext.Provider,
      { value: store as unknown as Store<GameShape> },
      createElement(Page, { box: b.box }),
      D === undefined ? null : createElement(D, { box: b.box, model: store.getSnapshot().model, send }),
    ),
  );
}

describe("every control delve draws", () => {
  const frames = script(null).frames;

  it("anchors a tooltip, on every scripted frame at every size of the grid", () => {
    const bare: string[] = [];
    let read = 0;
    for (const f of frames) {
      const store = loaded(f);
      for (const [w, h] of SIZE_GRID) {
        const page = rendered(store, w, h);
        if (page === null) continue;
        for (const e of elements(page).filter(isControl)) {
          read++;
          if (!anchorsTip(e)) bare.push(`${f.id} at ${w}x${h}: ${nameOf(e)}`);
        }
      }
    }
    expect(read).toBeGreaterThan(0);
    expect([...new Set(bare)]).toEqual([]);
  });

  it("reads the frames that hold the controls a player touches most: Work, a lay, a lift, the reward's take and skip, the forge, a way on and the ending", () => {
    const keys = new Set<string>();
    for (const f of frames) {
      const store = loaded(f);
      const page = rendered(store, 1440, 900);
      if (page === null) continue;
      for (const e of elements(page).filter(isControl)) keys.add((e.attrs["data-control"] ?? (e.attrs["data-action-key"] ?? "").split(":")[0]!).replace(/^stop-\w+$/, "stop"));
    }
    // A1 r2 (2026-12-12, LN162): a way on is a stop of the act's map (the shell's RunMap, `stop-<id>`), and the trader's
    // controls are read too. A scene's CONTINUE is the shell's panel over the page (App), with its own tooltip.
    for (const k of [CONTROL.work, CONTROL.toTitle, CONTROL.deck, "lay", "lift", "takeCard", "skipCard", "mech", "stop", "buyCard", "leaveFence"]) expect([...keys], k).toContain(k);
  });
});
