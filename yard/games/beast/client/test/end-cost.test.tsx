// What each end of the turn says it costs is one number of health, the same mark under END TURN and HOLD DOOR, and it is
// what the press then takes (`EndOffer.costs`, cage.tsx `CostUnder`, phone/play.tsx `EndMarks`; 2026-12-22). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-cost.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { edit, putIn, read } from "../../test/helpers/cage-fixture.ts";
import { game as pack } from "../../content/index.ts";
import client from "../index.tsx";
import type { EndOffer, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";
import { costTip, endLine } from "../cage.tsx";

const deck = ["duck", "duck", "duck", "duck", "duck"].map((k) => ({ card: `beast_${k}`, upgraded: false, tier: 0 as const }));
const room = (key: string, difficulty: "regular" | "hard" = "hard"): GameState => encounterState(pack, { caseId: `beast_${key}` as CaseId, difficulty, soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1);
type Setup = { readonly block?: number; readonly bars?: number; readonly hp?: number; /** The places on the board of those in the cage. */ readonly caged?: readonly number[] };
const given = (s: GameState, x: Setup): GameState =>
  edit(s, (es, cage) => {
    es.run.hp = x.hp ?? es.run.maxHp;
    es.enc.player.block = x.block ?? 0;
    for (const i of x.caged ?? []) putIn(es, cage, es.enc.enemies[i]!.uid);
    cage.bars = x.bars ?? 0;
  }, pack);
const end = (s: GameState, payload = "press"): GameState => {
  const r = step(pack, s, { t: "endTurn", payload }, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};
/** The Doorman's second form, on a turn he hits. */
const two = ((): GameState => {
  let s = end(given(room("a3_gate"), { caged: [0], bars: 200 }));
  for (let i = 0; i < 8 && !((read(s, pack).enc.mech!["cage"] as unknown as { gate?: { hits?: boolean } }).gate?.hits === true && read(s, pack).enc.enemies.length > 1); i++) s = end(given(s, { block: 300 }));
  return s;
})();

function page(s: GameState, w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The row under one end's control: the pictures in it, in order, and each number with its sign. */
function row(markup: string, payload: string): { readonly glyphs: readonly string[]; readonly text: string } {
  const from = markup.indexOf(`<span data-end-under="${payload}"`);
  if (from < 0) return { glyphs: [], text: "" };
  let depth = 0;
  let to = from;
  for (const m of markup.slice(from).matchAll(/<(\/?)span\b[^>]*>/g)) {
    depth += m[1] === "/" ? -1 : 1;
    to = from + m.index + m[0].length;
    if (depth === 0) break;
  }
  const mine = markup.slice(from, to);
  return { glyphs: [...mine.matchAll(/data-glyph="(\w+)"/g)].map((m) => m[1]!), text: mine.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, "") };
}

/** The three moths on their second turn, two of them hitting. */
const moths = end(given(room("moths"), { block: 300 }));
const gate = room("a3_gate");
const SCENES: readonly (readonly [string, GameState])[] = [
  ["nothing stops the hits", given(moths, {})],
  ["his Block takes some", given(moths, { block: 3 })],
  ["his Block stops them all", given(moths, { block: 300 })],
  ["the cage bursts", given(moths, { caged: [1], bars: 2 })],
  ["the cage bursts, and Block takes some", given(moths, { caged: [1], bars: 2, block: 3 })],
  ["the cage bursts, and all is stopped", given(moths, { caged: [1], bars: 2, block: 300 })],
  ["the door shuts", given(moths, { caged: [1], bars: 100 })],
  ["the door shuts on them all", given(moths, { caged: read(moths, pack).enc.enemies.map((_, i) => i), bars: 200 })],
  ["the Doorman", given(gate, {})],
  ["the Doorman, his hit stopped", given(gate, { block: 300 })],
  ["the Doorman in a cage too short", given(gate, { caged: [0], bars: 4 })],
  ["the Doorman Unlocked", given(two, {})],
  ["the Doorman Unlocked, his hit stopped", given(two, { block: 300 })],
  ["the Doorman Unlocked, a guest in a cage too short", given(two, { caged: [1], bars: 4, block: 5 })],
];
const pressed = (s: GameState): readonly EndOffer[] => turnOf(pack, s)!.ends;

describe("what an end of the turn costs", () => {
  // Regression (a fresh player, three times, 2026-12-22): END TURN said "12" and "−8" side by side, and whether the turn
  // cost 12, 8 or 20 was not plain; HOLD DOOR beside it left out the hits that still came.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("is one number under its control, and what the press takes, on %s", (_, w, h) => {
    const seen = new Set<string>();
    for (const [name, s] of SCENES) {
      const markup = page(s, w, h);
      for (const o of pressed(s)) {
        const at = `${name}: ${o.key}`;
        const took = s.run.hp - end(s, o.payload).run.hp;
        expect([at, o.costs]).toEqual([at, took]);
        const { glyphs, text } = row(markup, o.payload);
        // In words, with no cross before the minus: it read as "plus minus four" (as asked, 2026-12-23).
        expect([at, text.split("HEALTH").length - 1, glyphs.includes("health"), glyphs.includes("hit")]).toEqual([at, took > 0 ? 1 : 0, false, false]);
        // The price stands last, after the bars that break and, on a desk, what the door does.
        if (took > 0) expect([at, text.endsWith(`−${took}HEALTH`)]).toEqual([at, true]);
        // A phone's says what the end costs and no more: what the door does is on the cage's plate (2026-12-23).
        if (h < 500) expect([at, /data-door-does|data-bars-stay/.test(markup), glyphs.includes("block")]).toEqual([at, false, false]);
        else if (took === 0 && !o.clears && o.hits.total > 0) expect([at, glyphs.at(-1)]).toEqual([at, o.hits.bars === o.hits.total ? "bars" : "block"]);
        seen.add(`${o.payload}, ${o.does}, ${took === 0 ? "nothing" : o.hits.afterBlock === 0 ? "the door" : o.takes === 0 ? "the hits" : "both"}`);
      }
    }
    expect([...seen].sort()).toEqual(expect.arrayContaining(["hold, shut, both", "hold, shut, the door", "press, burst, nothing", "press, burst, the hits", "press, none, nothing", "press, none, the hits", "press, shut, nothing", "press, shut, the hits"]));
  });

  it("is split in its words: the hits, what the bars and his Block take of them, and the door", () => {
    const s = given(moths, { caged: [1], bars: 2, block: 3 });
    const [press, hold] = (["press", "hold"] as const).map((p) => pressed(s).find((o) => o.payload === p)!) as [EndOffer, EndOffer];
    const h = press.hits;
    expect(costTip(press)).toMatchObject({ title: `Ending the turn takes ${press.costs} health` });
    expect(costTip(press).line).toContain(`they hit you for ${h.total}: the bars take ${h.bars}, your Block takes 3, and ${press.costs} reaches you.`);
    expect(costTip(hold)).toMatchObject({ title: `Holding the door takes ${hold.costs} health` });
    for (const words of [costTip(hold).line, endLine(hold)]) {
      expect(words).toContain(String(hold.takes));
      expect(words).toContain(`${hold.hits.afterBlock} reaches you.`);
    }
  });

  // Regression (a fresh player on Hard, 2026-12-23): a burst door with a 1 stood beside the health lost, and pointing there told of the health alone.
  it("says what the door beside it does", () => {
    const [burst] = pressed(given(moths, { caged: [0], bars: 0 })) as [EndOffer];
    expect(row(page(given(moths, { caged: [0], bars: 0 }), 1728, 934), "press").glyphs).toContain("burst");
    // A line for each.
    expect(costTip(burst).line).toMatch(/^The cage bursts and one gets out\.\nThen they hit you for \d+/);
    const [shut] = pressed(given(moths, { caged: [0], bars: 60 })) as [EndOffer];
    expect(costTip(shut).line).toMatch(/^The door shuts on one\.\nThen the rest hit you for \d+/);
    // With nothing in the cage there is no door to tell of.
    expect(costTip(pressed(given(moths, {}))[0]!).line).toMatch(/^When the turn ends, they hit you for \d+/);
  });

  // Regression (a stranger's run on Hard, 2026-12-24): the hand played out and the cage four bars short, END TURN was lit, which
  // would have let the cage burst, and HOLD DOOR beside it was not.
  it("is lit once nothing else is left to press, and never beside a door he can hold", () => {
    const spent = (x: Setup): GameState => edit(given(moths, x), (es) => void es.enc.piles.discard.push(...es.enc.piles.hand.splice(0).map((h) => h.uid)), pack);
    const lit = (s: GameState, w: number, h: number): boolean => page(s, w, h).includes("data-nothing-left");
    const held = spent({ caged: [1], bars: 100 }), short = spent({ caged: [1], bars: 2 });
    expect([pressed(held), pressed(short)].map((ends) => ends.map((o) => o.payload))).toEqual([["press"], ["press", "hold"]]);
    for (const [w, h] of [[1728, 934], [750, 340]] as const) expect([lit(given(moths, { caged: [1], bars: 100 }), w, h), lit(held, w, h), lit(short, w, h)]).toEqual([false, true, false]);
  });

  it("has a mark of its own where it ends the run", () => {
    for (const [w, h] of [[1728, 934], [750, 340]] as const) {
      const costs = pressed(given(moths, {}))[0]!.costs;
      expect(row(page(given(moths, { hp: costs }), w, h), "press").glyphs).toContain("runEnds");
      expect(row(page(given(moths, { hp: costs + 1 }), w, h), "press").glyphs).not.toContain("runEnds");
    }
  });

  it("says a hidden move may add to it", () => {
    const s = given(room("coat_rack", "regular"), {});
    const o = pressed(s)[0]!;
    expect(o.hits.unknown).toBe(true);
    for (const [w, h] of [[1728, 934], [750, 340]] as const) expect(row(page(s, w, h), "press").text).toBe(o.costs === 0 ? "−?HEALTH" : `−${o.costs}+?HEALTH`);
    expect(costTip(o).line).toContain("it may be more");
  });
});
