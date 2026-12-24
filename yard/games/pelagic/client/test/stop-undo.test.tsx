// What she chose at a stop is taken back until she sets out for the next one, on Regular and on Hard. Regression (the owner,
// 2026-12-24, of every roguelike): "It should also let you undo shopping decisions and choices when you haven't moved on
// yet". A practice, a rest, a pass, a keepsake, a way of an Unknown and the page left all stood for good, and what was
// bought before one of them stood with it. Between two hunts UNDO was on no page. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/stop-undo.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { tagsWith } from "../../../../packages/shell/test/helpers.ts";
import { STOP } from "../../content/keys.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { putBack } from "../shelf.ts";
import type { PgState, Shape } from "../shape.tsx";
import { layoutOf } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { farWords, undoFace } from "../undo.tsx";
import { EACH_PAGE, come } from "./stood.ts";

const stateOf = (inner: GameState): PgState => ({ inner, draft: NO_DRAFT, spending: false });
const HARD = (inner: GameState): GameState => ({ ...inner, run: { ...inner.run, difficulty: "hard" } });

function storeOf(inner: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(stateOf(inner));
  store.settleNow();
  return store;
}

const keys = (store: Store<Shape>): readonly string[] => store.getSnapshot().legal.map((l) => l.key as string);
function press(store: Store<Shape>, key: string): void {
  expect(store.press(key as ActionKey), key).toBeNull();
  store.settleNow();
}
function undo(store: Store<Shape>): void {
  expect(store.send({ kind: "undo" })).toBeNull();
  store.settleNow();
}

const boxOn = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
};
const DESK = boxOn(1728, 934, "desk"), PHONE = boxOn(844, 390, "phone");
const undoOn = (store: Store<Shape>, box: DesignBox): string | undefined =>
  tagsWith(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(CornerLayer, { box, fight: false, panel: null, inert: false })))), { "data-control": "undo" })[0];

const { "a hunt": _hunt, ...STOPS } = EACH_PAGE;

describe("what she chose at a stop", () => {
  it.each(Object.entries(STOPS).flatMap(([what, state]) => [["Regular", state], ["Hard", () => HARD(state())]].map(([on, s]) => [what, on, s] as [string, string, () => GameState])))("%s, on %s: every step can be taken back, but the way on and the next act's first sight", (_what, _on, state) => {
    const seen = new Set<string>(), kept = new Set<string>();
    const go = (s: PgState, left: number): void => {
      const o = engine.observe(s);
      for (const { key } of engine.legal(o)) {
        const kind = (key as string).replace(/\d+/g, "#");
        if (seen.has(`${left}${kind}`)) continue;
        seen.add(`${left}${kind}`);
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(`${key}: ${r.reason}`);
        const opens = r.state.inner.run.act !== s.inner.run.act;
        if (!engine.undoable(r.action, r.log, s)) kept.add(opens ? "opens an act" : (key as string).split(":")[0]!);
        else if (left > 0) go(r.state, left - 1);
      }
    };
    go(stateOf(state()), 3);
    expect([...kept].filter((k) => k !== "travel" && k !== "opens an act")).toEqual([]);
    expect(kept.size).toBeGreaterThan(0);
  });

  it.each([["Regular", 3], ["Hard", 0]] as const)("on %s is given back one press a step after the page is left, and %i steps once she has set out", (on, left) => {
    const store = storeOf(on === "Hard" ? HARD(come(STOP.shop)) : come(STOP.shop));
    const was = [store.obs()];
    const buy = keys(store).find((k) => k.startsWith("buyCard:"))!;
    for (const key of [buy, keys(store).find((k) => k.startsWith("mech:fall:practice:"))!, "leaveFence"]) {
      press(store, key);
      was.push(store.obs());
    }
    expect(store.obs()!.screen.view).toBe("board");
    for (const o of was.slice(0, -1).reverse()) {
      undo(store);
      expect(store.obs()).toEqual(o);
    }
    // Dimmed, and held it leads forward again.
    expect(undoOn(store, DESK)).toContain('aria-haspopup="menu"');
    press(store, buy);
    press(store, "leaveFence");
    press(store, keys(store).find((k) => k.startsWith("travel:"))!);
    expect(store.getSnapshot().shell.undoDepth).toBe(left);
  });

  it("puts one thing bought back on its shelf, and leaves a practice with the card it was paid for", () => {
    const store = storeOf(come(STOP.shop));
    const [first, second] = keys(store).filter((k) => k.startsWith("buyCard:"));
    const gold = store.obs()!.run.gold;
    const hers = () => new Map(store.obs()!.run.deck.map((c) => [c.uid as number, c]));
    const bought = (key: string): number => {
      const had = hers();
      press(store, key);
      return [...hers().keys()].find((uid) => !had.has(uid) && hers().get(uid)!.card === key.split(":")[1])!;
    };
    const one = bought(first!), two = bought(second!);
    // Each practised, the one that goes back and the one that stays.
    for (const uid of [one, two]) if (keys(store).includes(`mech:fall:practice:${uid}`)) press(store, `mech:fall:practice:${uid}`);
    const tier = hers().get(two)!.tier;
    expect(tier + hers().get(one)!.tier).toBeGreaterThan(0);
    putBack(store, first as ActionKey);
    store.settleNow();
    const cards = [...hers().values()].map((c) => `${c.card}:${c.tier}`);
    expect(cards).toContain(`${second!.split(":")[1]}:${tier}`);
    expect(cards.filter((c) => c.startsWith(`${first!.split(":")[1]}:`) && !c.endsWith(":0"))).toEqual([]);
    expect(keys(store)).toContain(first);
    // Paid now: what the other cost, and its practice at the price of a first one.
    const alone = storeOf(come(STOP.shop));
    press(alone, second!);
    const uid = alone.obs()!.run.deck.filter((c) => c.card === second!.split(":")[1]).at(-1)!.uid as number;
    if (tier > 0) press(alone, `mech:fall:practice:${uid}`);
    expect(store.obs()!.run.gold).toBe(alone.obs()!.run.gold);
    expect(store.obs()!.run.gold).toBeLessThan(gold);
  });
});

describe("UNDO between two hunts", () => {
  it("stands where a hunt has it, on the stop's page and on the map after it, once something was done there", () => {
    for (const box of [DESK, PHONE]) {
      const store = storeOf(come(STOP.rest));
      expect(undoOn(store, box)).toBeUndefined();
      press(store, "offDuty:rest");
      const tag = undoOn(store, box)!;
      expect(tag, box.form).toBeDefined();
      const n = (k: string): number => Number(new RegExp(`(?:^|[;"])${k}:(-?[0-9.]+)px`).exec(tag)![1]);
      expect([n("width"), n("height")].every((x) => x >= (box.form === "phone" ? 44 : 46))).toBe(true);
      if (box.form === "desk") expect(n("top")).toBe(layoutOf(box).undo.y);
      undo(store);
      expect(undoOn(store, box)).toContain('aria-haspopup="menu"');
    }
  });

  it("names what it takes back by the card or the keepsake, or by what she did", () => {
    const said = (key: string, name: string) => undoFace(key, name).who;
    expect([
      said("buyCard:leatherback", "Buy Leatherback for 75"),
      said("buyRelic:divers_weight", "Buy Diver's Weight for 300"),
      said("takeCard:king_crab", "Take King Crab"),
      said("skipCard", "Skip the card for 4 health and 15 catch"),
      said("mech:fall:practice:7", "Practise Bosun, for 75 catch, the next 100"),
      said("mech:fall:give:7", "Give up Rockfish, for one of the three"),
      said("setting:fall:home:7", "Leave Bosun at home"),
      said("mech:fall:way:a1-lanterns:0", "Lead them a while, for 50 catch"),
      said("leaveFence", "Leave the cleaners"),
      said("offDuty:rest", "Rest"),
    ]).toEqual(["Leatherback", "Diver's Weight", "King Crab", "Pass", "Bosun", "Rockfish", "Bosun", "Your choice", "Leave", "Rest"]);
    expect(undoFace("mech:fall:practice:7", "Practise Bosun, for 75 catch, the next 100").did).toBe("practise");
  });

  it("on Regular says in few words what a turn that was ended and a way that was taken lead back to", () => {
    const turn = { turn: 3, fight: "First Slime" }, name = "End turn: Bosun 5 strikes, Krill 7 guards the first strike";
    expect([undoFace("endTurn:5:s;7:g", name, turn).who, undoFace("travel:1a", "Go to the shop", { stop: "the map" }).who]).toEqual(["Turn 3", "The map"]);
    expect(farWords({ to: turn, before: name }, "endTurn:5:s;7:g", "yet")).toBe("Back to turn 3, before you ended it.");
    expect(farWords({ to: { stop: "the map" }, before: "Go to the shop" }, "travel:1a", "yet")).toBe("Back to the map, before you chose where to go.");
    expect(farWords({ to: turn, before: "Play Krill" }, "play:7", "yet")).toBe("Back to turn 3: before Play Krill.");
    expect(farWords(null, null, "boss")).toMatch(/last boss stays beaten/);
  });

  it("right after a boss on Regular stands dimmed and says why, and is on no page where nothing was done yet", () => {
    const store = storeOf(EACH_PAGE["a boss's keepsakes"]());
    expect(undoOn(store, DESK)).toBeUndefined();
    store.nothingToUndo = () => "boss";
    expect(undoOn(store, DESK)).toMatch(/ disabled=/);
  });
});

// The owner, 2026-12-24 (the way back): "a page that plays a film as it opens must not play it again on the way back."
// Regression: the cards of a hunt that was won rose again, and their animals swam out of the hunter once more.
describe("a page she went back to", () => {
  it.each(["a boss's keepsakes", "three cards to take"] as const)("%s: all of it is in its place", (what) => {
    const store = storeOf(EACH_PAGE[what]());
    store.setSettings({ speed: "normal" });
    const snap = store.getSnapshot(), Page = client.views.reward;
    const still = (back: boolean): boolean => {
      const model = { ...snap.model, shell: { ...snap.model.shell, back } };
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: DESK }, createElement(Page, { model, box: DESK, send: () => null }))));
      return tagsWith(html, { "data-won-page": "" })[0]!.includes("data-still");
    };
    expect([still(false), still(true)]).toEqual([false, true]);
  });
});
