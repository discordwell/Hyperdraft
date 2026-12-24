// A4 r2 (author-act-one, 2026-12-18): the light on the fight page. LN444 (the owner: "how many lights do you have going
// at any given turn ... show this on the left"): the one count of light, the lights lit, on Wren's plate at the page's
// left. LN442 fault 1 ("because it moves to the side it only activates once per battle"): Light the Room beside the
// course said in its hover that it grew and hit every foe for 0 times its number, a card it no longer was, and nothing
// said it stayed lit and lifted at every Work. Both tests failed before their mends (game side: test/pool/lights-lit.test.ts).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { EncounterView } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { besideWords } from "../course.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { KEY, foeFigure } from "../shape.tsx";
import { LIGHTS_TITLE, heroPlate, lightFired, lightsChip, marksHere, rowLights } from "../table.tsx";
import { glyphs } from "../glyphs.tsx";
import { countGlyph } from "../ops/counts.tsx";

/** What a pointer resting on a thing or a finger held on it opens, whole, on that thing: its title, its sentence and the list under them. */
vi.mock("../../../../packages/shell/src/ui/Tip.tsx", async (real) => {
  const tip = await real<typeof import("../../../../packages/shell/src/ui/Tip.tsx")>();
  const useTip: typeof tip.useTip = (words, opts) => ({ ...tip.useTip(words, opts), "data-opens": [words.title, words.line, words.extra?.key ?? ""].join("\n") });
  return { ...tip, useTip };
});

function render(state: DelveState, form: "desk" | "phone" = "desk"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = form === "desk" ? boxFor({ w: 1440, h: 900 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}
/** A sentence as the page writes it in an attribute. */
const text = (s: string): string => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
/** What foe `uid` opens under the pointer or a held finger: on him, and on the sign over his head. */
const opened = (page: string, uid: number) => {
  const words = (part: string): string => /data-opens="([^"]*)"/.exec(part)?.[1] ?? "", fig = foeFigure(uid);
  return { him: words(new RegExp(`<[^>]*data-figure-tip="${fig}"[^>]*>`).exec(page)?.[0] ?? ""), head: words(page.slice(page.indexOf(`data-head-of="${fig}"`)).slice(0, 4000)) };
};

/** The Old Country's first fight's first turn, the first hand card made `kind`. */
function withCard(kind: KindKey): { readonly s: DelveState; readonly uid: number } {
  const deck = STARTER.map((k) => ({ card: kindId(k), upgraded: false }));
  const inner = encounterState(game, { caseId: fightId(16), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3);
  if (inner.screen.screen !== "encounter") throw new Error("no fight");
  const uid = inner.screen.enc.piles.hand[0]!.uid;
  const made = { ...inner, run: { ...inner.run, deck: { ...inner.run.deck, [uid]: { ...inner.run.deck[uid]!, card: kindId(kind) } } } };
  return { s: { inner: made, row: [] }, uid: uid as unknown as number };
}

/** The lights lit as Wren's plate draws them: the count of the lamp chip under her plate, or null with none. */
const plateLights = (page: string): string | null => {
  const at = page.indexOf('data-status-of="hero" data-status="lamp"');
  if (at < 0) return null;
  const chip = page.slice(at, at + 600);
  return /aria-label="Lights lit (\d+)\. \d+ lights? (?:is|are) lit/.exec(chip)?.[1] ?? null;
};

describe("LN444: the fight page shows the lights lit on its left, on Wren's plate", () => {
  it("Wren's plate carries the count, at 0 too, as the lamp the cards' faces count lights by", () => {
    const plate = heroPlate(70, 70, {} as never, 0, 2);
    expect(plate.statuses.map((c) => [c.glyph, c.n])).toEqual([["lamp", 2]]);
    expect(heroPlate(70, 70, {} as never, 0, 0).statuses.map((c) => [c.glyph, c.n])).toEqual([["lamp", 0]]);
    expect(lightsChip(1).tip).toBe("1 light is lit, so every foe is lit. Every card that counts lights counts these.");
    expect(lightsChip(0).tip).toBe("0 lights are lit, so a light you set lights every foe. Every card that counts lights counts these.");
  });

  it("the rendered fight shows 0 lights lit before a light is set, and 1 once Light the Room is set and stands beside the course", () => {
    const { s, uid } = withCard("lightroom");
    expect(plateLights(render(s))).toBe("0");
    const laid = engine.step(s, KEY.lay(uid, 0));
    if (!laid.ok) throw new Error(laid.reason);
    const w = engine.step(laid.state, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    const course = engine.observe(w.state).turn!.course;
    expect([course.beside.some((b) => b.uid === uid), course.lights]).toEqual([true, 1]);
    expect(plateLights(render(w.state))).toBe("1");
  });
});

// ADDENDUM 10 item 5 (A4 carry, 2026-12-19): the Mac's browser pass saw the lights count's tooltip titled "Lampstone"
// with no Lampstone in hand. The chip took its glyph's name, and the lamp the count is drawn by was named for the one card.
describe("ADDENDUM 10 item 5: the lights count is titled for what it counts", () => {
  it("with no Lampstone in the deck, the count on Wren's plate is titled Lights lit, and the lamp a face counts lights by is a light", () => {
    const deck = STARTER.filter((k) => k !== "lamp").map((k) => ({ card: kindId(k), upgraded: false }));
    expect(deck.length).toBeGreaterThan(5);
    const inner = encounterState(game, { caseId: fightId(16), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3);
    const page = render({ inner, row: [] });
    const at = page.indexOf('data-status-of="hero" data-status="lamp"');
    expect(at).toBeGreaterThan(-1);
    const chip = page.slice(page.lastIndexOf("<", at), page.indexOf(">", at) + 1);
    expect(chip).toContain('aria-label="Lights lit 0. 0 lights are lit');
    expect(chip).not.toContain("Lampstone");
    expect(lightsChip(2).title).toBe(LIGHTS_TITLE);
    expect(LIGHTS_TITLE).toBe("Lights lit");
    expect(glyphs[countGlyph("light")].title).toBe("Light");
  });
});

// A4 r3 fixer (2026-12-19; LN444, LN468): a Lamp Niche's walls are lights, counted in the one count. The page asked
// whether a card with the op `light` was laid (`rowLights`) or had fired (`lightFired`), so with a niche and a wall laid
// in the Old Country's dark a foe's mark said nothing of the light, and the foes stood dark through the Work.
describe("LN444: the light a Lamp Niche's wall holds is a light on the fight page", () => {
  it("a dark foe's mark says the light on the course lights it, and the Work lights the foes once the wall stands", () => {
    const { s } = withCard("niche");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const [niche, wall] = s.inner.screen.enc.piles.hand.map((h) => h.uid as unknown as number);
    const inner = { ...s.inner, run: { ...s.inner.run, deck: { ...s.inner.run.deck, [wall!]: { ...s.inner.run.deck[wall as never]!, card: kindId("wall") } } } };
    const both = [KEY.lay(niche!, 0), KEY.lay(wall!, 1)].reduce<DelveState>((st, k) => {
      const r = engine.step(st, k);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    }, { inner, row: [] });
    const o = engine.observe(both);
    expect(o.turn!.course.foes.some((f) => !f.lit), "a foe stands dark before the Work").toBe(true);
    expect(o.turn!.lit.at(-1)).toBe(1);
    expect(rowLights(o)).toBe(true);
    const at = (fired: number) => ({ obs: o, shown: o, view: { ...engine.present(both), fired }, legal: o.legal, aim: null, dug: [], shell: {} }) as unknown as Model;
    expect([lightFired(at(0)), lightFired(at(o.turn!.fires.length))]).toEqual([false, true]);
    // Regression (2026-12-24): the dark's sign is no longer under a foe, and its words were nowhere on a desk where a foe's
    // own rule had used up his 45. What the pointer and a held finger open on him says the light laid, and with none laid
    // what the dark hides is said there or on the "?" over his head.
    // Who tells his move in the dark too (the Miner at his pick) has nothing hidden for a light to show.
    // One that has just come in does nothing this turn, and says that he hides what comes after.
    const before = engine.observe({ inner, row: [] }), hidden = (before.inner.screen as EncounterView).enemies.filter((e) => e.intentHidden === true).map((e) => e.uid as unknown as number);
    const hides = (uid: number, said: string): boolean => [marksHere(before, { uid, enemy: "" }, null).find((x) => x.glyph === "dark")!.tip.line, "from where you stand you can't see what comes after."].some((line) => said.includes(text(line)));
    expect(hidden.length, "a foe hides his move").toBeGreaterThan(0);
    for (const form of ["desk", "phone"] as const) for (const uid of hidden) {
      const bare = opened(render({ inner, row: [] }, form), uid), laid = opened(render(both, form), uid);
      expect(hides(uid, `${bare.him}\n${bare.head}`), `${form}: ${bare.him}`).toBe(true);
      for (const words of [laid.him, laid.head]) expect(words, form).toContain("he light on your blocks lights it when it activates.");
    }
  });
});

describe("LN442 fault 1: Light the Room beside the course says what it does", () => {
  it("its hover says it is still lit, one of the lights lit, and lifts the cards laid at each Work; never that it grows and hits", () => {
    const said = besideWords({ name: "Light the Room", look: "light-room", n: null }, null);
    expect(said.title).toBe("Light the Room");
    expect(said.line).toContain("still lit for the rest of the fight");
    expect(said.line).toContain("one of the lights lit");
    expect(said.line).toContain("As each Work starts it lifts the card on your first block, and with three lights or more every card you lay");
    expect(said.line).not.toMatch(/grows by one|hits every foe/);
  });
});
