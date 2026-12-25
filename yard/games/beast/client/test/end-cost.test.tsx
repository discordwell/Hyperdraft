// What each end of the turn says it costs is one number of health, the same mark under END TURN and HOLD DOOR, and it is
// what the press then takes (`EndOffer.costs`, cage.tsx `CostUnder`, phone/play.tsx `EndMarks`; 2026-12-22). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-cost.test.tsx

import { type ReactElement, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { game as pack } from "../../content/index.ts";
import client from "../index.tsx";
import type { EndOffer, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";
import { Ends } from "../cage.tsx";
import { widthOf } from "../letters.ts";
import { UNDER_ROOM, endTurnColumn } from "../table.tsx";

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

/** The page, with a card of the hand in the air where one is named; or one `part` of it alone. */
function page(s: GameState, w: number, h: number, held: number | null = null, text: TextSize = "normal", part?: ReactElement): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", text });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: held } });
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, part ?? createElement(Page, { box: b.box })));
}

/** The three moths on their second turn, two of them hitting. */
const moths = end(given(room("moths"), { block: 300 }));
const pressed = (s: GameState): readonly EndOffer[] => turnOf(pack, s)!.ends;

describe("what an end of the turn costs", () => {
  // Regression (1728 by 934 and 1280 by 720, 2026-12-24): with the words at their largest "2 get out" and "-10 bars" took a
  // row each under END TURN, and the price in the third stood off the page's foot.
  it("grows with the player's words, and what the door does over it keeps to one row", () => {
    const sizes = (text: TextSize, block: number) => {
      const markup = page(given(moths, { caged: [1], bars: 2, block }), 1728, 934, null, text);
      const from = markup.indexOf('<span data-end-under="press"');
      const at = (sign: string) => Number(/font-size:([\d.]+)px/.exec(markup.slice(markup.indexOf(sign, from)))![1]);
      return { door: [at("data-door-does"), at("data-door-breaks")], price: block > 0 ? 0 : at('data-costs="press"') };
    };
    expect(sizes("largest", 0).door).toEqual(sizes("normal", 0).door);
    expect(sizes("largest", 0).price).toBeGreaterThan(sizes("normal", 0).price);
    // With no price under them there is room for two rows of them.
    expect(sizes("largest", 300).door[0]).toBeGreaterThan(sizes("normal", 300).door[0]!);
  });
});

/**
 * How large what stands under an end is, by its own styles and the widths of the letters, as a browser lays it out: its rows,
 * each a width and a height, in a column `w` wide.
 */
function rowsUnder(markup: string, payload: string, w: number): readonly { readonly w: number; readonly h: number }[] {
  type Node = { readonly css: Readonly<Record<string, string>>; readonly svg: number | null; readonly kids: (Node | string)[] };
  const root: Node = { css: {}, svg: null, kids: [] }, open = [root];
  for (const [, shut, tag, attrs, text] of markup.slice(markup.indexOf(`<span data-end-under="${payload}"`)).matchAll(/<(\/?)(\w+)([^>]*)>|([^<]+)/g)) {
    if (tag === undefined) open.at(-1)!.kids.push(text!);
    else if (shut === "/") open.pop();
    else {
      const css = Object.fromEntries((/ style="([^"]*)"/.exec(attrs!)?.[1] ?? "").split(";").map((x) => x.split(/:(.*)/) as [string, string]));
      const node: Node = { css, svg: tag === "svg" ? Number(/ width="([\d.]+)"/.exec(attrs!)![1]) : null, kids: [] };
      open.at(-1)!.kids.push(node);
      if (!attrs!.endsWith("/")) open.push(node);
    }
    if (open.length === 1) break;
  }
  const px = (x: string | undefined): number => Number.parseFloat(x ?? "0");
  const flat = (n: Node): readonly (Node | string)[] => n.kids.flatMap((k) => (typeof k !== "string" && k.css["display"] === "contents" ? flat(k) : [k]));
  const size = (n: Node | string, letters: number): { readonly w: number; readonly h: number } => {
    if (typeof n === "string") return { w: widthOf(n.replace(/\u00a0|&nbsp;/g, " "), letters, "loud"), h: letters };
    if (n.svg !== null) return { w: n.svg, h: n.svg };
    const at = n.css["font-size"] === undefined ? letters : px(n.css["font-size"]), kids = flat(n).map((k) => size(k, at));
    const [top = 0, right = top, bottom = top, left = right] = (n.css["padding"] ?? "0").split(" ").map(px), border = 2 * px(n.css["border"]);
    const down = n.css["flex-direction"] === "column", sum = (of: "w" | "h") => kids.reduce((a, k) => a + k[of], 0), most = (of: "w" | "h") => Math.max(0, ...kids.map((k) => k[of]));
    return { w: (down ? most("w") : sum("w") + px(n.css["gap"]) * Math.max(0, kids.length - 1)) + (n.css["padding-left"] === undefined ? left : px(n.css["padding-left"])) + right + border, h: Math.max(px(n.css["min-height"]), (down ? sum("h") : most("h")) + top + bottom + border) };
  };
  const rows: { w: number; h: number }[] = [];
  for (const k of flat(root.kids[0] as Node).map((x) => size(x, 16))) {
    const last = rows.at(-1);
    if (last === undefined || last.w + 6 + k.w > w) rows.push({ ...k });
    else Object.assign(last, { w: last.w + 6 + k.w, h: Math.max(last.h, k.h) });
  }
  return rows;
}

// Regression (1728 by 934, 2026-12-24): under a turn that ended the run the skull took a row of its own, and "-175 HEALTH" lost
// its foot at the page's edge; with a cage short of bars it stood off the page.
describe("a price under an end, on a desk", () => {
  const [press, hold] = (["press", "hold"] as const).map((p) => pressed(given(moths, { caged: [1], bars: 2 })).find((o) => o.payload === p)!) as [EndOffer, EndOffer];
  const none = { does: "none", out: [], hits: { total: 9, bars: 0, afterBlock: 9, unknown: false } } as const, breaks = { total: 99, bars: 60, afterBlock: 39, unknown: false } as const;
  const SIGNS: Readonly<Record<string, Partial<EndOffer>>> = {
    "nothing over it": none,
    "a cage that bursts": { does: "burst", out: [1, 2], hits: breaks },
    "a cage that bursts under Stampede": { does: "burst", out: [1, 2], hits: breaks, tramples: 12 },
    "a hidden move": { ...none, hits: { ...none.hits, unknown: true } },
    "the Doorman's own door": { does: "burst", out: [1], hits: { ...breaks, bars: 4 }, doors: { ...press.doors, swings: 8, shuts: false, back: false } as NonNullable<EndOffer["doors"]> },
    "a card that SCP-106 takes": { ...none, sinks: { card: 1, name: "One More Crisp" } },
    "a card that SCP-106 takes, and the cage bursts": { does: "burst", out: [1], hits: breaks, sinks: { card: 1, name: "One More Crisp" } },
  };
  /** What it takes, and what he has. */
  const TAKES = { "a little": [4, 70, false], "half": [54, 70, false], "all he has": [175, 70, true] } as const;

  it.each([[1728, 934], [1440, 900], [1024, 768]].flatMap(([w, h]) => (["normal", "largest"] as const).map((text) => [w!, h!, text] as const)))("ends above the page's foot, and beside the other end's, at %i by %i with the words %s", (w, h, text) => {
    const s = given(moths, { caged: [1], bars: 2 }), whole = page(s, w, h, null, text);
    const [, left, top, bw, bh] = /data-region="ends"[^>]*?left:([\d.]+)px;top:([\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/.exec(whole)!.map(Number) as [number, number, number, number, number];
    const b = boxFor({ w, h });
    // The room is what the page has: from the ends' foot to its own.
    expect(b.ok && b.box.size.h - (top + bh) + 44).toBe(UNDER_ROOM);
    const box = { x: left, y: top, w: bw, h: bh }, column = endTurnColumn(box), other = bw - column - 6;
    for (const [over, signs] of Object.entries(SIGNS))
      for (const [much, [costs, hp, endsRun]] of Object.entries(TAKES)) {
        const ends = [{ ...press, ...signs, costs, endsRun }, { ...hold, costs, endsRun }] as const;
        const markup = page(s, w, h, null, text, createElement(Ends, { ends, free: null, hp, box, disabled: false } as never));
        const under = rowsUnder(markup, "press", column), beside = rowsUnder(markup, "hold", other), at = `${over}, ${much}`;
        const high = (rows: typeof under) => rows.reduce((sum, r) => sum + r.h, rows.length - 1);
        expect(Math.max(high(under), high(beside)), at).toBeLessThanOrEqual(UNDER_ROOM);
        // Each stands in the middle of its own column, and the two never touch; under Stampede, which no run is dealt any more, they may at 1024 wide.
        if (signs.tramples === undefined || w > 1024) under.slice(0, beside.length).forEach((r, i) => expect((r.w + beside[i]!.w) / 2, `${at}, row ${i}`).toBeLessThan((column + other) / 2 + 6));
      }
  });
});

