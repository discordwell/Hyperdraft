// Last Train's runs as the browser remembers them (ran.ts; the shell's session/past.ts; the owner, 2026-12-22: "I want to
// try streaking on these runs."): the day a run got to and what beat her, what it did to his wins in a row, the next run
// one press away, and the line and the marks on the title's board.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameClient, GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { KEY, SAVE_REFUSED, storageKey } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { titleOf } from "../../../../packages/shell/src/app/early-draw.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import type { Past } from "../../../../packages/shell/src/session/past.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { client } from "../index.tsx";
import { AGAIN } from "../ran.ts";
import { ENDING_LINE_PX, phoneEndingLayout, phoneTitleLayout } from "../phone/pages.tsx";
import { PHONE_GRID, inside, least, meets, TAP } from "../phone/rect.tsx";
import type { Shape } from "../shape.tsx";
import { START_LINK } from "../start.tsx";
import { boxAt } from "./page-at.tsx";

const past = (runs: string): Past => [...runs].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST);

function page(kept: Past, save: string | null = null) {
  const storage = memoryStore();
  writePast(storage, client.ns, kept);
  if (save !== null) storage.setItem(storageKey(client.ns, KEY.save), save);
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return { store, clock };
}

function draw(store: Store<Shape>, size: Size, form: Form): string {
  const box = boxAt(size, form);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
}
const SIZES = [[{ w: 1440, h: 900 }, "desk"], [{ w: 750, h: 340 }, "phone"]] as const;

describe("his runs, remembered", () => {
  it("says on a lost run's ending what beat her and what it did to his wins in a row, and starts the next on its difficulty", () => {
    const { store, clock } = page(past("WWWWWLWWW"));
    store.newRun("hard", { seed: 1, intro: false });
    // The turn ended wherever it may be: no card laid, so a foe beats her.
    for (let i = 0; i < 400 && store.getSnapshot().legal.length > 0 && store.past.last.length === 9; i++) {
      const { legal } = store.getSnapshot();
      store.press((legal.find((l) => l.action.t === "inner" && l.action.action.t === "endTurn") ?? legal[0]!).key);
      clock.advance(1_000);
    }
    const run = store.past.last[0]!;
    expect(run).toMatchObject({ won: false, difficulty: "hard" });
    expect(run.where).toMatch(/^on day \d+ of act one$/);
    expect(run.by).not.toBeNull();
    for (const [size, form] of SIZES) {
      const m = draw(store, size, form);
      expect(m).toContain("Your 3 in a row ends here. Best 5.");
      // Regression (a player's three runs, 2026-12-23): the ticks and crosses stood there with no word of what they were.
      expect(m).toMatch(/data-region="last-runs"[^>]*><span[^>]*>Last runs</);
      expect(m).toContain(`aria-label="${run.by} beat you"`);
      expect(m).toMatch(new RegExp(`data-control="again"[^>]*>(?:<[^>]+>)*${AGAIN}(?:<!-- -->)?, on (?:<!-- -->)?Hard`));
      for (const c of ["choose-run", "to-title"]) expect(m).toContain(`data-control="${c}"`);
    }
  });

  it("says his wins in a row and marks his last runs on the title, and says it by the difficulty on the new-run page, which opens on the one he played last", () => {
    for (const [size, form] of SIZES) {
      const { store } = page(past("WWWWWLWWW"));
      const m = draw(store, size, form);
      expect(m).toContain("3 in a row on Hard. Best 5.");
      expect(m.split('data-past-run="').length - 1).toBe(form === "phone" ? 5 : 9);
      store.newRun("hard", { seed: 1, intro: false });
      store.toTitle();
      store.openNewRun();
      const n = draw(store, size, form);
      expect(n).toContain("3 in a row on Hard. Best 5.");
      expect(n).toContain('data-region="replaces-save"');
      expect(n).toMatch(/aria-checked="true"[^>]*data-setting="difficulty-hard"/);
    }
  });

  // Regression (2026-12-23): both titles drew a CONTINUE of their own, which over a run that is won stood first and only
  // played its ending again.
  it("goes back to a run that goes on, and over one that is won begins the next first, on both titles", () => {
    const buttons = (save: boolean | "won", size: Size, form: Form): string[] => {
      const html = titleOf(client as unknown as GameClient<GameShape>, { save, runs: 1, streak: save === "won", device: null })(boxAt(size, form));
      return [...html.matchAll(/<button\b[^>]*data-control="(?:continue|new-run|settings)"[^>]*>(.*?)<\/button>/gs)].map((m) => m[1]!.replace(/<small\b[^>]*>/g, ": ").replace(/<[^>]*>/g, "").trim());
    };
    for (const [size, form] of [...SIZES, [{ w: 712, h: 300 }, "phone"]] as const) {
      expect(buttons(true, size, form)).toEqual(["CONTINUE: Act 1, day 1, 80 health", "NEW RUN", "SETTINGS"]);
      expect(buttons("won", size, form)).toEqual(["NEW RUN", "SEE THE ENDING", "SETTINGS"]);
      expect(buttons(false, size, form)).toEqual(["NEW RUN", "SETTINGS"]);
    }
  });

  it("shows a browser that finished no run neither line nor marks", () => {
    for (const [size, form] of SIZES) {
      const m = draw(page(NO_PAST).store, size, form);
      expect(m).not.toContain('data-region="past"');
      expect(m).not.toContain("in a row");
    }
  });

  // Regression (2026-12-22): the phone's title said "Save not loaded: the save is of another build's content."
  it("says a save this build does not load in the player's words on every title, never the developer's reason", () => {
    for (const [size, form] of SIZES) {
      const m = draw(page(past("WWW"), "no save").store, size, form);
      expect(m).toContain(SAVE_REFUSED.unread.replaceAll("'", "&#x27;"));
      expect(m).not.toContain("Save not loaded");
      expect(m).toContain("3 in a row on Hard. Your best.");
    }
  });

  it("stands both endings and the title's marks whole on every phone, each control a finger tall and nothing over another", () => {
    const lines = [{ by: "The Devil", text: "Back in line, nine hundred and four." }, { by: "Daisy", text: "I'll take it again." }];
    for (const s of PHONE_GRID)
      for (const l of [phoneEndingLayout(s, { won: true, lines }), phoneEndingLayout(s, { won: false, lines }), phoneEndingLayout(s, { won: false, lines, asks: true }), phoneTitleLayout(s, { line: "You stole a locomotive from the Devil. He's noticed.", rows: [["CONTINUE", "NEW RUN", "SETTINGS", "CREDITS"]], marks: 5 }), phoneTitleLayout(s, { line: "You stole a locomotive from the Devil. He's noticed.", rows: [["NEW RUN", "SETTINGS", "CREDITS"]], notes: [SAVE_REFUSED.variant], marks: 5 }), phoneTitleLayout(s, { line: "You stole a locomotive from the Devil. He's noticed.", rows: [["CONTINUE", "NEW RUN", "SETTINGS", "CREDITS"]], marks: 5, link: START_LINK, stands: true }), phoneTitleLayout(s, { line: "You stole a locomotive from the Devil. He's noticed.", rows: [["NEW RUN", "SEE THE ENDING", "SETTINGS", "CREDITS"]], marks: 5, link: START_LINK })]) {
        const solid = l.parts.filter((p) => p.kind !== "area" && p.layer !== -1);
        for (const p of solid) {
          expect(inside(p.r, s), `${p.name} at ${s.w}x${s.h}`).toBe(true);
          if (p.kind === "control" || p.kind === "explain") expect(least(p.r), `${p.name} at ${s.w}x${s.h}`).toBeGreaterThanOrEqual(TAP);
          for (const q of solid) if (p !== q) expect(meets(p.r, q.r), `${p.name} over ${q.name} at ${s.w}x${s.h}`).toBe(false);
        }
        if ("board" in l) for (const r of l.buttons.flat()) expect(r.x >= l.board.x && r.x + r.w <= l.board.x + l.board.w, `a button of the board at ${s.w}x${s.h}`).toBe(true);
      }
    expect(ENDING_LINE_PX).toBeGreaterThanOrEqual(11);
  });
});
