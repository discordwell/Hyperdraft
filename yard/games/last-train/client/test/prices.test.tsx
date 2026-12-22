// What a card in the hand takes, and what holds a laid one where it is: the health a card costs beside its energy, and the
// line of a laid card that a card played has counted. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts games/last-train/client/test/prices.test.tsx

import { describe, expect, it } from "vitest";
import type { CardKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fightStart } from "../../players/record.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { costSays, handLine } from "../fight.tsx";
import client from "../index.tsx";
import { TAKE_BACK } from "../phone/words.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { encounterOf, presentedHand } from "../table.tsx";
import { esc, redraw, tagsWith } from "./page-at.tsx";

const DESK = { w: 1440, h: 900 };

/** A page on the first turn of a fight against the gang, with these cards the whole deck. */
function pageOn(deck: readonly CardKey[]): Store<Shape> {
  const inner = fightStart(game, { caseId: fight("a2_gang"), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: [], hp: 80, maxHp: 80, flatcars: 4, seed: 3 });
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner, seam: [] } satisfies LtState);
  store.settleNow();
  return store;
}
const modelOf = (store: Store<Shape>) => store.getSnapshot().model as unknown as Parameters<typeof presentedHand>[0] & Parameters<typeof encounterOf>[0];
const press = (store: Store<Shape>, key: string): void => {
  const refused = store.press(key as never);
  if (refused !== null) throw new Error(`${key}: ${refused}`);
  store.settleNow();
};

describe("a card that takes health for the energy she is short of", () => {
  it("says how much in its tooltip, whatever the hand is worked with", () => {
    const line = { plays: 1, target: "Yard Bull", lays: 0, highball: false, coupled: 0, aimed: false };
    expect(handLine({ ...line, health: 6 })).toContain("You're short of energy: playing it takes 6 health too.");
    expect(handLine({ ...line, health: 6, touch: true })).toContain("You're short of energy: playing it takes 6 health too.");
    expect(handLine(line)).not.toContain("health");
  });

  it("wears the price beside its cost, and its cost mark claims only the energy there is", () => {
    const store = pageOn(["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const held = presentedHand(modelOf(store))!.hand[0]!;
    expect(tagsWith(redraw(store, DESK, "desk").markup, { "data-costs-health": null })).toEqual([]);
    // As the fight tells the page of such a card: core's hand card carries `health`.
    const said = (store.getSnapshot().obs as { readonly inner: { readonly screen: { readonly hand: readonly { readonly uid: number; health?: number }[] } } }).inner.screen.hand.find((h) => h.uid === held.uid)!;
    said.health = 3;
    const marks = tagsWith(redraw(store, DESK, "desk").markup, { "data-costs-health": null });
    expect(marks).toHaveLength(1);
    expect(marks[0]).toContain('data-costs-health="3"');
    expect(costSays({ ...held, cost: 2, health: 3 }, [{ key: "play:1" as never }], 1)).toMatchObject({ what: "costs", of: "energy", n: 1 });
    expect(costSays({ ...held, cost: 2 }, [{ key: "play:1" as never }], 3)).toMatchObject({ n: 2 });
  });
});

describe("a card laid that a card played has counted", () => {
  it("stays: pressing it takes nothing back, and its tooltip says why", () => {
    const store = pageOn(["rivet_gun", "brace", "brace", "brace", "headbutt"]);
    const hand = presentedHand(modelOf(store))!.hand;
    const [gun, brace] = [hand.find((h) => h.name === "Rivet Gun")!, hand.find((h) => h.name === "Brace")!];
    press(store, `lay:${brace.uid}@1`);
    expect(redraw(store, DESK, "desk").markup).toContain(esc(TAKE_BACK.mouse));
    const foe = encounterOf(modelOf(store).obs)!.enemies[0]!;
    press(store, `play:${gun.uid}:e${foe.uid}`);
    const { markup } = redraw(store, DESK, "desk");
    expect(markup).toContain(esc("A card you played counted it, so it stays here."));
    expect(markup).not.toContain(esc(TAKE_BACK.mouse));
    expect(store.getSnapshot().legal.map((l) => l.key)).not.toContain(`lift:${brace.uid}`);
  });
});
