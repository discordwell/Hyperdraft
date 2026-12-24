import { describe, expect, it } from "vitest";
import type { Difficulty } from "../../../../packages/core/src/index.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import type { Shape } from "../engine.tsx";
import { stoodAt } from "../../../../packages/shell/src/session/stood.ts";
import { undoLine } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { placesAhead } from "../ahead.ts";
import client from "../index.tsx";

const begun = (difficulty: Difficulty, seed = 1): Session<Shape> =>
  Session.newRun<Shape>(client, { seed, difficulty, variant: null }, { mode: "fixture", store: null, profile: client.engine.profiles.fresh });
const keys = (s: Session<Shape>): string[] => s.legal().map((l) => l.key as string);
const press = (s: Session<Shape>, what: RegExp): void => {
  const key = keys(s).find((k) => what.test(k));
  expect(key === undefined ? `none of ${keys(s).join(" ")}` : s.act(key).ok, String(what)).toBe(true);
};
/** Sails and fights on by the first thing it may do, until `there`. */
function sailTo(s: Session<Shape>, there: (s: Session<Shape>) => boolean, most = 900): boolean {
  for (let n = 0; n < most && !there(s) && keys(s).length > 0; n++) {
    const all = keys(s), foe = all.find((k) => /^play:\d+:e/.test(k));
    if (!s.act(foe ?? all.find((k) => /^(takeRelic|takeCard|travel|play)/.test(k)) ?? all[0]!).ok) return false;
  }
  return there(s);
}
const at = (view: string) => (s: Session<Shape>): boolean => s.obs().screen.view === view;
/** A run that comes to a page, whichever start it takes. */
function reach(difficulty: Difficulty, there: (s: Session<Shape>) => boolean): Session<Shape> {
  for (let seed = 1; seed < 60; seed++) {
    const s = begun(difficulty, seed);
    if (sailTo(s, there)) return s;
  }
  throw new Error("no start leads there");
}

// The owner, 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet".
describe.each(["regular", "hard"] as const)("on %s", (difficulty) => {
  it("what a shop sold can be taken back on the chart too, and once Pip has sailed on Regular alone", () => {
    const s = reach(difficulty, (x) => at("fence")(x) && keys(x).some((k) => /^buy(Card|Relic)/.test(k)));
    const { gold, deck, relics } = s.obs().run, from = s.undoDepth();
    press(s, /^buy(Card|Relic)/);
    expect(s.obs().run.gold).toBeLessThan(gold);
    press(s, /^leaveFence/);
    expect(s.undoDepth()).toBe(from + 2);
    s.undo();
    expect(s.obs().screen.view).toBe("fence");
    s.undo();
    expect([s.obs().run.gold, s.obs().run.deck, s.obs().run.relics]).toEqual([gold, deck, relics]);
    press(s, /^leaveFence/);
    press(s, /^travel/);
    expect(s.undoDepth()).toBe(difficulty === "regular" ? from + 2 : 0);
  });

  it("a card taken after a fight can be put back from the chart", () => {
    const s = reach(difficulty, (x) => at("reward")(x) && keys(x).some((k) => /^takeCard/.test(k)) && x.obs().run.map?.at !== null && x.obs().run.map !== undefined);
    const { deck } = s.obs().run;
    press(s, /^takeCard/);
    expect(s.obs().run.deck).toHaveLength(deck.length + 1);
    expect(s.obs().screen.view).toBe("board");
    s.undo();
    expect(s.obs().run.deck).toEqual(deck);
    expect(s.obs().screen.view).toBe("reward");
  });
});

it("the first lantern can be taken back on Regular; on Hard it has shown the coast", () => {
  for (const [difficulty, depth] of [["regular", 1], ["hard", 0]] as const) {
    const s = begun(difficulty);
    press(s, /^takeRelic/);
    expect(s.undoDepth(), difficulty).toBe(depth);
  }
});

it("a rest at a cove and an answer in the dark water can be taken back", () => {
  for (const what of [/^offDuty/, /^mech:road:answer|^mech:wick:answer|^mech/]) {
    const s = reach("regular", (x) => at("board")(x) && keys(x).some((k) => what.test(k)) && (what.source !== "^offDuty" || x.obs().run.hp < x.obs().run.maxHp));
    const { road, run } = s.obs();
    press(s, what);
    expect(s.undoName()).not.toMatch(/ for |nothing/);
    s.undo();
    expect([s.obs().run, s.obs().road]).toEqual([run, road]);
  }
});

it("the place Undo leads back into stays ready till Pip sails", () => {
  const s = reach("regular", (x) => at("fence")(x)), shop = `shop-${s.obs().run.act}`;
  press(s, /^leaveFence/);
  expect(placesAhead(s.obs())).toContain(shop);
});

it("Undo says where it leads in the game's own words", () => {
  const says = (s: Session<Shape>): string => undoLine({ to: stoodAt(client, s.undoTo()!), before: s.undoName()! }, "yet");
  const cove = reach("regular", (x) => at("board")(x) && keys(x).includes("offDuty:study"));
  press(cove, /^offDuty:study/);
  expect(says(cove)).toBe("Back to the cove: before Practise.");
  const shop = reach("regular", at("fence"));
  // The stop one sailed from was a fight, and it said "Back to Harbour Seal: before Go to the Shop." (2026-12-24)
  expect(says(shop)).toMatch(/^Back to the map: before Go to the Shop/);
  press(shop, /^leaveFence/);
  expect(says(shop)).toBe("Back to the shop: before Leave the shop.");
});
