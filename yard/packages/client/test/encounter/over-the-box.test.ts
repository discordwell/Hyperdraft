// A card in the air over the box that stops a man shows the stop and nothing of the play, and one raised for one man takes nobody's health.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { dragOf } from "../../src/encounter/drag.ts";
import type { Zone } from "../../src/encounter/places.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { end } from "../../../protocol/test/truth/helpers.ts";
import { sessionAt } from "../truth/held.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";

const HAND = { x: 700, y: 700, w: 150, h: 210 };
const fight = (id: string, day: number, card: string, hard = true): GameState => firstTurnState(noir, id, { ...(hard ? { hard } : {}), day, cards: Array<string>(12).fill(card) });

/** The page of `state`, and it again with the first card held over `zone` of a man. */
function on(state: GameState) {
  const { store, clock } = testStore();
  store.load(sessionAt(noir, state));
  clock.advance(400);
  const uidOf = (who: string): number => enc(store).enemies.find((e) => e.name === who)!.uid;
  const over = (who: string, zone: Zone): string => {
    dragOf(store).set({ uid: enc(store).hand[0]!.uid, from: "hand", x: 900, y: 300, took: HAND, home: HAND, zone, target: uidOf(who) as never });
    return render(store);
  };
  return { store, uidOf, over };
}

/** The chips of what he will do, from his row to the box behind them. */
const chipsOf = (markup: string, uid: number): string => ((row) => row.slice(0, row.indexOf("data-answer-of")))(markup.slice(markup.indexOf(`data-intent-of="${uid}"`)));

// The line from a card to the box reads where the box stands on the page.
beforeAll(async () => {
  vi.stubGlobal("document", { querySelector: () => null, querySelectorAll: () => [] });
  await assets();
});
afterAll(() => void vi.unstubAllGlobals());

describe("a card over the box that stops a man", () => {
  // Regression (a player's cases on Hard, 2026-12-24): the box showed the play as well as the stop. The sergeant's move is told a turn early, the bouncer's is this turn's.
  it.each([
    ["next", "ahead", "The Dry Squad Sergeant", () => fight("the_raid_wagon_act2", 14, "sweet_talk")],
    ["this", "answer", "Bouncer", () => end(noir, fight("last_call_at_the_gilded_bell", 14, "rough_up"))],
  ] as const)("shows the stop of %s turn's move and nothing of the play: no health falling, his ring open, his move struck", (when, box, who, state) => {
    const { uidOf, over } = on(state()), markup = over(who, box), chips = chipsOf(markup, uidOf(who));
    expect(tagsWith(markup, { "data-preview": "true" })).toEqual([]);
    expect(tagsWith(markup, { "data-aim-ring": String(uidOf(who)) })).toHaveLength(1);
    expect(markup).not.toContain('data-aim-solid="true"');
    expect(chips).toContain("data-struck");
    expect(chips).toContain(`aria-label="Stopped. ${who} does nothing ${when} turn."`);
  });

  // Regression (played on Hard, 2026-12-24): the glass in Stumpy Regan's hand keeps him from nothing, and the page struck out his swing.
  it("leaves the move whole of one who makes it all the same, and says who else is stopped by it", () => {
    const { store, uidOf, over } = on(end(noir, fight("mrs_abernathy_goes_in", 2, "duck"))), hers = uidOf("Mrs. Abernathy");
    expect(chipsOf(render(store), hers)).toContain("damage to you");
    const regan = over("Stumpy Regan", "answer");
    expect(regan).not.toContain('aria-label="Stopped.');
    expect(chipsOf(regan, uidOf("Stumpy Regan"))).toContain('aria-label="Swings Wide');
    // Mrs. Abernathy's hatchet goes with the glass.
    expect(chipsOf(regan, hers)).not.toContain("damage to you");
  });
});

// Regression (a phone at the Molly B., 2026-12-24): with a card for one man raised, both men's health fell at once until one was
// picked, as if it hit both.
it.each([["a desk", frameAt(1728, 934)], ["a phone", phoneFrame()]])("leaves everybody's health standing under a raised card for one man on %s, with what it would do to each, until one is picked", (_, frame) => {
  const { store } = on(fight("crates_off_the_molly_b", 14, "haymaker", false)), men = enc(store).enemies, { uid } = enc(store).hand[0]!;
  const said = (what: string) => render(store, frame).split(/(?=data-enemy-uid=")/).slice(1).map((x) => new RegExp(`data-hp-${what}="(\\w+)"`).exec(x)?.[1] ?? null);
  // The crate that hangs over the first of them, until he is asked about.
  const ends = said("cut");
  expect([ends[0] !== null, said("could")]).toEqual([true, [null, null]]);
  store.select(uid);
  const each = said("could").map(Number);
  expect(said("cut")).toEqual([null, null]);
  men.forEach((e, i) => expect(each[i]).toBeLessThan(e.hp));
  store.aim(uid);
  store.setAimAt(men[1]!.uid);
  expect([said("could"), said("cut")]).toEqual([[null, null], [ends[0], String(each[1])]]);
});
