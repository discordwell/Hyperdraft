// A card with a door of its own (A Hundred Days, Slam the Door) judges the dares that lie there: held, it says so on their
// signs, before it is played. Regression (a reader, 2026-12-25): the cell A Hundred Days shuts counted as his dare's next
// door, the dare was lost by it, and the page told him once it was. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/dare-by-card.test.tsx

import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, keyBy, plain, playIn } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

const [small, large] = [keyBy((nerve, push) => nerve <= 14 && push > 0), keyBy((nerve) => nerve >= 25)];
type Row = Parameters<typeof foeFight>[0];

/** A fight in which he has taken the dare on two, and holds one card more. */
function dared(row: Row, card: KindKey): FoeFight {
  const f = foeFight(row, ["last_to_leave", card], { bars: 60, pile: [] });
  return playIn({ ...f, s: plain(f.s) }, 0);
}

/** What the sign of his dare says on the page, with the card held or not. */
function sign(f: FoeFight, held: boolean, w: number, h: number): string | undefined {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.s as Shape["state"]);
  store.settleNow();
  if (held) store.send({ kind: "local", msg: { t: "aim", card: f.hand[1]! as unknown as number } });
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  return /data-dare-now="(\w+)"/.exec(markup)?.[1];
}

describe("a card whose own door judges his dare", () => {
  const two = [{ key: small, in: true }, { key: small, in: true }, large] as const satisfies Row, one = [{ key: small, in: true }] as const satisfies Row;
  const cases: readonly (readonly [string, Row, KindKey, "won" | "lost" | "open"])[] = [
    ["a cell of one", two, "hundred_days", "lost"],
    ["a door on two", two, "slam", "won"],
    ["a cell that ends the fight", one, "hundred_days", "lost"],
    ["no door", two, "duck", "open"],
  ];

  it.each(cases)("%s: his dare's sign says how it ends while the card is held, on the desk and on a phone", (_, row, card, end) => {
    const f = dared(row, card);
    for (const [w, h] of [[1728, 934], [844, 390]] as const) expect([sign(f, false, w, h), sign(f, true, w, h)]).toEqual(["open", end]);
  });

  it("END TURN says with it what the dare then costs or pays, as it does once the card is played", () => {
    for (const card of ["hundred_days", "slam"] as const) {
      const f = dared(two, card), said = (g: FoeFight) => turnOf(g.game, g.s)!.ends.map((e) => [e.payload, e.dare.lost, e.dare.won]);
      expect(turnOf(f.game, f.s)!.previews[`play:${f.hand[1]}`]!.ends!.map((e) => [e.payload, e.dare.lost, e.dare.won])).toEqual(said(playIn(f, 1)));
    }
  });
});
