// What the dark does in each act: its sign beside the act's name on its map, which says it (table.tsx `darkLine`), and the
// act's own signs on each foe that stands in the dark there. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/dark-here.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { engine } from "../engine.tsx";
import { placeOfAct } from "../grid.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { foeFigure } from "../shape.tsx";
import { courseOf, darkLine, encounterOf, marksOf, playedGame } from "../table.tsx";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const FORMS: readonly { readonly form: "desk" | "phone"; readonly size: Size }[] = [
  { form: "desk", size: { w: 1024, h: 768 } },
  { form: "phone", size: { w: 750, h: 340 } },
];

function page(state: DelveState, { form, size }: (typeof FORMS)[number]): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  const b = boxFor(size, form);
  if (!b.ok) throw new Error(`no ${form} box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** The signs drawn in a stretch of markup, in order. */
const glyphs = (markup: string): string[] => [...markup.matchAll(/data-glyph="([^"]*)"/g)].map((m) => m[1]!);
/** The opening tag that holds an attribute. */
const tagOf = (markup: string, attr: string): string => ((i) => (i < 0 ? "" : markup.slice(markup.lastIndexOf("<", i), markup.indexOf(">", i) + 1)))(markup.indexOf(attr));
/** The markup of a foe's part from its opening tag to the next `</div>`. */
const partOf = (markup: string, attr: string, uid: number): string => markup.split(`${attr}="${foeFigure(uid)}"`)[1]?.split("</div>")[0] ?? "";

// Regression (a fresh player, 2026-12-23): "Light changes its meaning between the acts without a word."
describe("what the dark does here", () => {
  it("is said on each act's map by the dark's sign beside its name, and no sentence", () => {
    const base = frames.find((f) => f.id === "run")!.save as DelveState;
    const lines = ([1, 2, 3] as const).map((act) => {
      const s = structuredClone(base);
      Object.assign(s.inner.run, { act });
      const place = placeOfAct(act);
      const more = courseTuning(playedGame(engine.observe(s).inner)).ravenous;
      for (const at of FORMS) {
        const markup = page(s, at);
        const from = markup.indexOf("data-dark-here=");
        const head = markup.slice(from, markup.indexOf("</div>", from));
        expect(head.startsWith(`data-dark-here="${place}"`), `Act ${act}, ${at.form}`).toBe(true);
        expect(glyphs(head), `Act ${act}, ${at.form}`).toEqual(["dark"]);
        expect(head.slice(0, head.indexOf(">")), `Act ${act}, ${at.form}`).toContain(`aria-label="The dark. ${darkLine(place, more).replaceAll("'", "&#x27;")}"`);
        expect(head.replace(/^[^>]*>/, "").replace(/<[^>]*>/g, ""), `Act ${act}, ${at.form}`).toBe("");
      }
      return darkLine(place, more);
    });
    expect(new Set(lines).size).toBe(3);
  });

  // 2026-12-23, as asked: "in the act's first fight the sign on each foe in the dark is that act's own"; and of the same day,
  // bodies first: a hidden move is said over its head, and what the dark changes this turn stands under its feet, once.
  it("stands on every foe in the dark by that act's own sign, and never says a move is hidden that shows", () => {
    const seen = { fell: 0, salt: 0, hall: 0 };
    const wrong: string[] = [];
    for (const f of frames.filter((x) => x.save !== null && /^encounter-/.test(x.id))) {
      const s = f.save as DelveState;
      const o = engine.observe(s);
      const place = placeOfAct(o.inner.run.act);
      const stood = courseOf(o)?.foes ?? [];
      const onCourse = (uid: unknown) => stood.find((x) => x.uid === uid);
      const dark = (encounterOf(o.inner)?.enemies ?? []).filter((e) => onCourse(e.uid)?.lit === false);
      if (dark.length === 0) continue;
      const markup = page(s, FORMS[0]!);
      for (const e of dark) {
        const uid = e.uid as unknown as number;
        const line = partOf(markup, "data-marks-of", uid), head = partOf(markup, "data-head-of", uid);
        const under = line;
        const lists = (/<span[^>]*data-lists="([^"]*)"[^>]*>/.exec(tagOf(markup, `data-figure-tip="${foeFigure(uid)}"`))?.[1] ?? "");
        const say = (what: string) => wrong.push(`${f.id}: ${e.name} ${what}; its line reads ${glyphs(under).join(" ")} and lists ${lists}`);
        if (e.justIn) continue;
        if (glyphs(head).includes("unread") !== (e.intentHidden === true)) say("says over its head that its move is hidden where it shows, or not where it is");
        // 2026-12-23, as asked: "one sign, no star and no closed eye. The three small signs on his plate go behind the press."
        if (e.intentHidden === true && glyphs(head).length !== 1) say(`wears ${glyphs(head).join(" ")} over its head`);
        if (glyphs(under).some((g) => g === "unread" || g === "dark" || g === "reach")) say("says of the dark under its feet");
        if (place === "fell" && !lists.includes("In the dark")) say("does not say its hits pass her Guard");
        if (place === "salt" && onCourse(uid)!.night && !line.includes('data-status="ravenous"')) say("is not Ravenous");
        if (place !== "fell" && !lists.includes("In the d")) say("does not list the dark");
        seen[place]++;
      }
    }
    expect(wrong).toEqual([]);
    for (const [place, n] of Object.entries(seen)) expect(n, place).toBeGreaterThan(0);
  });

  // 2026-12-23, as asked: "On the page: an icon and its number. No sentence beside it, however short." and "Pointing at it
  // ... explains it, in one or two plain sentences".
  it("is told on the page by its sign alone, and in words under the pointer", () => {
    const f = frames.find((x) => x.save !== null && /^encounter-/.test(x.id) && placeOfAct((x.save as DelveState).inner.run.act) === "fell" && courseOf(engine.observe(x.save as DelveState))?.foes.some((e) => !e.lit));
    const s = f!.save as DelveState;
    for (const at of FORMS) {
      const read = page(s, at).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "\n");
      expect(read, at.form).not.toMatch(/can't see|only a wall|in the dark/i);
    }
    const foe = courseOf(engine.observe(s))!.foes.find((e) => !e.lit)!;
    expect(marksOf(foe, "fell").find((k) => k.glyph === "dark")!.tip.line).toBe("You can't see its next move, and only a wall stops its hits. A light you set down lights it.");
    // One explanation: the "?" over its head says what its plate's own mark says.
    expect(page(s, FORMS[0]!)).toContain(`aria-label="Hidden. You can&#x27;t see its next move, and only a wall stops its hits. A light you set down lights it."`);
    // Of a foe with a move that passes walls it is not said that a wall stops it.
    const past = marksOf(foe, "fell", null, false, { moves: [{ name: "Snatch", whole: true }], held: false });
    expect(past.find((k) => k.glyph === "dark")!.tip.line).toBe("You can't see its next move. A light you set down lights it.");
  });
});
