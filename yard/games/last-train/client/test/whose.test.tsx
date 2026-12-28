// Whose carriage a place is, on the page: each rider's own has its sign and says its sentence, and a plain one has neither.

import { expect, it } from "vitest";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { game } from "../../content/index.ts";
import { RIDERS } from "../../content/riders.ts";
import { carriageWords, ownersName, whoseSaid } from "../../mechanics/road/terms.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { NAMES, RIDER_STARTS, TRIAL_STARTS, wayIn } from "../trial.tsx";
import { attr, esc, redraw, tagsWith } from "./page-at.tsx";

/** The fight a start goes into, by the way the page takes, and after it the first of these acts that is legal. */
function fightOf(name: string, kind: Parameters<typeof wayIn>[1]): LtState {
  const s = TRIAL_STARTS[name]!(1);
  const r = engine.step(s, wayIn(engine.observe(s).inner.run.map!, kind));
  if (!r.ok) throw new Error(`${name} does not open: ${r.reason}`);
  return r.state;
}

function pageOf(state: LtState, form: "desk" | "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  return redraw(store, form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form).markup;
}

/** The places the page signs, each with what the carriage says there when it is pointed at. */
function signed(markup: string, says: string): readonly (readonly [string, boolean])[] {
  return tagsWith(markup, { "data-whose-sign": null }).map((t) => {
    const at = attr(t, "data-whose-sign")!;
    const said = [{ "data-free-flatcar": at }, { "data-carriage-said": at }].flatMap((a) => tagsWith(markup, a)).map((x) => attr(x, "data-tip-line") ?? "");
    return [at, said.length > 0 && said.every((line) => line.includes(esc(says)))];
  });
}

it("each rider's own carriage has one sign and says its sentence, empty and with a card laid on it", () => {
  for (const [name, rider] of RIDER_STARTS) {
    const says = carriageWords(game, rider)!;
    const state = fightOf(name, "hard");
    const place = engine.observe(state).fight!.train.flatcars.find((f) => f.whose !== undefined)!.flatcar;
    const lay = engine.legal(engine.observe(state)).find((l) => l.action.t === "lay" && l.action.flatcar === place)!;
    const laid = engine.step(state, lay.key);
    if (!laid.ok) throw new Error(`${name}: ${laid.reason}`);
    for (const form of ["desk", "phone"] as const) {
      expect([name, form, signed(pageOf(state, form), says)]).toEqual([name, form, [[String(place), true]]]);
      expect([name, form, "laid", signed(pageOf(laid.state, form), whoseSaid(`${ownersName(RIDERS[rider].name)} carriage`, says))]).toEqual([name, form, "laid", [[String(place), true]]]);
    }
  }
});

it("no plain carriage has a sign", () => {
  expect(tagsWith(pageOf(fightOf(NAMES[0]![0], "last"), "desk"), { "data-whose-sign": null })).toEqual([]);
});
