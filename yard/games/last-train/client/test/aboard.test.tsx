// Who rides with her and what the Devil will take are on the train as it fights, as they are between fights: a rider was
// gone from it the moment a fight began, and a card with his bill of sale on it was played, laid and lost like any other.

import { describe, expect, it } from "vitest";
import type { EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { runTrain } from "../../test/helpers/chart-walk.ts";
import { between, inFight } from "../../test/helpers/road-stops.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { aspectOf } from "../art.tsx";
import client from "../index.tsx";
import { BAR_H, INTENT } from "../layout.tsx";
import { sceneOf } from "../scene.tsx";
import type { Model, Shape } from "../shape.tsx";
import { ART, FIG, pageObs } from "../shape.tsx";
import { carsNumbered, enemyPlate } from "../table.tsx";
import { attr, boxOf, redraw, tagsWith } from "./page-at.tsx";

const SIZES = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;

/** A fight with a Buckshot on carriage 1 and a Steam Hammer in the hand, or other `cards`, his bill on both, and these riders; the Devil is about to fall from his horse. */
function fought(riders: readonly string[], billed: boolean, taken = false, fight: "a1_rustlers" | "a3_devil" = "a1_rustlers", cards: readonly ["buckshot" | "steam_hammer", "steam_hammer" | "headbutt"] = ["buckshot", "steam_hammer"]): Store<Shape> {
  const s = between({ cards });
  const uid = (key: string): number => Number(Object.entries(s.run.deck).find(([, c]) => String(c!.card) === key)![0]);
  const [laid, held] = [uid(cards[0]), uid(cards[1])];
  const train = runTrain(s);
  s.run.mech = { ...s.run.mech, [TRAIN]: { ...train, ...(taken ? { backCar: "taken" as const } : {}), riders: riders as never, road: { ...train.road, bills: billed ? [laid, held] : [] } } };
  const inner: GameState = edit(inFight(s, fight), (es, t) => {
    const { piles } = es.enc;
    piles.hand = [{ uid: held as never, paired: false }];
    piles.unseen = [];
    piles.window = [];
    piles.exhausted = [laid as never];
    t.cars = { [at(1)]: laid };
    t.order = [laid];
    if (fight === "a3_devil") es.enc.enemies[0]!.hp = 3;
  }, game);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner, lays: [], seam: [] } as never);
  store.settleNow();
  return store;
}

describe("the train as it fights", () => {
  it("carries who rides with her, those with no seat of their own side by side on the caboose", () => {
    const store = fought(["mabel", "ezra", "cow_on_the_line"], false);
    for (const [form, size] of SIZES) {
      const { model, box } = redraw(store, size, form);
      const { figures } = sceneOf(model as Model, box, aspectOf)!;
      const riders = figures.filter((f) => f.id.startsWith("rider:"));
      expect(riders.map((f) => f.id).sort(), form).toEqual(["rider:cow_on_the_line", "rider:ezra", "rider:mabel"]);
      const caboose = figures.find((f) => f.id === FIG.caboose)!;
      const roof = riders.filter((f) => f.id !== "rider:cow_on_the_line").map((f) => f.feet.x - caboose.feet.x);
      for (const x of roof) expect(Math.abs(x), form).toBeLessThan(caboose.height);
      expect(Math.abs(roof[0]! - roof[1]!), form).toBeGreaterThan(10);
    }
  });

  // Regression (a player's look, 2026-12-24): in a fight a rider said nothing under the pointer or a finger, while the
  // bar between fights said her name and what she does.
  it("says who each rider is and what she does where she stands, each at a place of her own", () => {
    for (const [form, size] of SIZES) {
      const { markup, model } = redraw(fought(["mabel", "ezra", "cow_on_the_line"], false), size, form);
      const said = tagsWith(markup, { "data-figure-said": null }).filter((t) => attr(t, "data-figure-said")!.startsWith("rider:"));
      const aboard = pageObs(model as Model)!.aboard!;
      expect(said.map((t) => attr(t, "data-figure-said")).sort(), form).toEqual(["rider:cow_on_the_line", "rider:ezra", "rider:mabel"]);
      for (const r of aboard) {
        const t = said.find((x) => attr(x, "data-figure-said") === `rider:${r.key}`)!;
        expect([attr(t, "data-tip"), attr(t, "data-tip-line")?.replaceAll("&#x27;", "'")], `${form} ${r.key}`).toEqual([r.name, r.text]);
      }
      const at = new Set(said.map((t) => JSON.stringify(boxOf(t))));
      expect(at.size, form).toBe(3);
    }
  });

  // Regression (played, 2026-12-24): the Devil on a Steam Hammer's carriage wore his hourglass half under the bar.
  it("keeps the hourglass of one who came aboard this turn clear of the bar, on the tallest carriage", () => {
    const store = fought([], false, false, "a3_devil", ["steam_hammer", "headbutt"]);
    const play = store.getSnapshot().legal.find((l) => String(l.key).startsWith("play:"))!;
    store.press(play.key as ActionKey);
    store.settleNow();
    const { markup, model, box } = redraw(store, SIZES[0][1], "desk");
    expect(sceneOf(model as Model, box, aspectOf)!.figures.filter((f) => f.rides === FIG.car(1)).map((f) => f.art)).toEqual([ART.foe("devil_aboard")]);
    const [foot] = [...markup.matchAll(/<div style="([^"]*)"><span[^>]*data-later=""/g)].map((x) => Number(/top:([\d.]+)px/.exec(x[1]!)![1]));
    expect(foot! - INTENT.h - 22).toBeGreaterThanOrEqual(BAR_H);
  });

  it("shows each foe's move after the next one while the Lookout rides with her, and only then", () => {
    for (const [form, size] of SIZES)
      for (const riders of [["lookout"], ["mabel"]]) {
        const page = redraw(fought(riders, false), size, form);
        expect(tagsWith(page.markup, { "data-then-act": null }).length, `${form} ${riders[0]}`).toBe(riders[0] === "lookout" ? 2 : 0);
      }
  });

  // Regression (a player's run on Hard, 2026-12-23): Mabel's stop gave a carriage, the fight after it had as many as the one
  // before, and nothing in the fight said why: the Hangman had one.
  it("says on the caboose, at an empty carriage and at a carriage's number how many carriages there are and can be, and that the Hangman has one while he does", () => {
    for (const [form, size] of SIZES)
      for (const taken of [true, false]) {
        const store = fought(["mabel"], false, taken);
        const { model, markup } = redraw(store, size, form);
        const { count } = pageObs(model as Model)!;
        expect(count).toMatchObject({ most: 8, why: taken ? [{ by: "hangman" }] : [] });
        const words = `${count!.has} of 8 carriages.${taken ? " The Hangman has one of yours until you beat him." : ""}`;
        const said = (attrs: Readonly<Record<string, string | null>>): string[] => tagsWith(markup, attrs).map((t) => attr(t, "data-tip-line") ?? "");
        const [caboose] = said({ "data-figure-said": "caboose" });
        const free = said({ "data-free-flatcar": null });
        const numbers = said({ "data-flatcar-number": null });
        expect(free.length, form).toBeGreaterThan(0);
        for (const line of [caboose!, ...free, ...numbers]) expect(line.endsWith(`\n${words}`), `${form} ${taken}: ${line}`).toBe(true);
      }
  });

  it("names the decoy where a foe's words name a carriage, and the carriage itself where there is no decoy", () => {
    // A Rustler climbs onto the carriage coupled last.
    const said = (front: "cowlossus" | "buckshot"): string => {
      const s = between({ cards: [front, "steam_hammer"] });
      const uids = [front, "steam_hammer"].map((key) => Number(Object.entries(s.run.deck).find(([, c]) => String(c!.card) === key)![0]));
      const inner = edit(inFight(s, "a1_rustlers"), (es, t) => {
        es.enc.piles.exhausted = uids as never;
        t.cars = { [at(1)]: uids[0]!, [at(2)]: uids[1]! };
        t.order = uids;
      }, game);
      const { screen, ...o } = client.engine.observe({ inner, seam: [] }).inner;
      if (screen.view !== "encounter") throw new Error(`no fight: ${o.run.day}`);
      const fight = client.engine.observe({ inner, seam: [] }).fight!;
      return screen.enemies.map((e) => carsNumbered(enemyPlate(e, null, false), fight)).flatMap((p) => [p.tip, ...p.intent!.chips.map((c) => c.tip)]).join(" ");
    };
    expect(said("cowlossus")).toContain("your decoy (no. 1)");
    expect(said("cowlossus")).not.toContain("the carriage you coupled last");
    expect(said("buckshot")).toContain("the carriage you coupled last");
  });

  it("numbers the third carriage where the third with a card isn't carriage 3", () => {
    const cards = ["buckshot", "steam_hammer", "brace"] as const;
    const said = (...places: number[]): string => {
      const s = between({ cards });
      const uids = cards.map((key) => Number(Object.entries(s.run.deck).find(([, c]) => String(c!.card) === key)![0]));
      const inner = edit(inFight(s, "a1_rustlers"), (es, t) => {
        es.enc.piles.exhausted = uids as never;
        t.flatcars = 6;
        t.cars = Object.fromEntries(places.map((f, i) => [at(f), uids[i]!]));
        t.order = uids.slice(0, places.length);
      }, game);
      const papers = { uid: 1, enemy: "repo_man", name: "Repossessor", hp: 40, maxHp: 40, block: 0, statuses: {}, intent: { name: "Serve Papers", text: "Serve Papers: climbs aboard your third carriage", parts: [{ part: "mech", id: "train", ev: "board:third", n: 0, text: "climbs aboard your third carriage" }] } } as unknown as EnemyView;
      return carsNumbered(enemyPlate(papers, null, false), client.engine.observe({ inner, seam: [] }).fight!).intent!.chips[0]!.tip;
    };
    const words = "Serve Papers: climbs aboard your third carriage";
    expect([said(1, 2, 3), said(1, 4, 6), said(2)]).toEqual([`${words}.`, `${words} (no. 6).`, `${words} (no. 2).`]);
  });

  it("wears the Devil's bill on the carriage of each card it is on, and on the card in the hand, and none where he has none", () => {
    for (const [form, size] of SIZES)
      for (const billed of [true, false]) {
        const { model, box, markup } = redraw(fought([], billed), size, form);
        const { figures } = sceneOf(model as Model, box, aspectOf)!;
        expect(figures.filter((f) => f.id.startsWith("bill:")).map((f) => f.id), form).toEqual(billed ? ["bill:1"] : []);
        expect(tagsWith(markup, { "data-bill": null }).length > 0, form).toBe(billed);
      }
  });
});
