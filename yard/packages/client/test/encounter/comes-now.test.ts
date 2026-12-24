// Whoever waits for the end of the enemy turn comes at once into a room with nobody left standing (core waves.ts), and the
// page says so before it happens. Regression (2026-12-24, a first player: "comes in at the end of the enemy turn", and he
// stood there the moment the last man fell).

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { edit, enc, start } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc as shown, phoneFrame, render, tagsWith } from "./helpers.ts";

/** The first fight with its one man `hp` from falling, a hand that hits, and the next man told at the door. */
const room = (hp: number): GameState =>
  edit(start(noir, { case: "somebodys_been_in_her_room", deck: Array<string>(10).fill("jab"), hp: 200 }), (c) => {
    expect([enc(c).enemies.length, enc(c).waves.length > 0]).toEqual([1, true]);
    enc(c).enemies[0]!.hp = hp;
  });

async function held(hp: number, frame?: Parameters<typeof render>[1]) {
  await assets();
  const { store, clock } = testStore();
  store.load(new Session(noir, room(hp), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(400);
  const before = render(store, frame);
  store.select(shown(store).hand[0]!.uid);
  return { before, after: render(store, frame), store };
}
const comes = (page: string) => /data-tell-comes="(\w+)"/.exec(page)?.[1];
const words = (page: string) => page.slice(page.indexOf("data-tell-wave"));

describe("who waits at the door", () => {
  it("is said from the start to come at once when nobody is left standing", async () => {
    const { before } = await held(40);
    expect(comes(before)).toBe("either");
    expect(words(before)).toContain("At the end of the enemy turn, or at once when nobody is left standing. They act next turn.");
  });

  it("comes now while a card is held that would fell the last one, on the desk and on a phone, and he does come then", async () => {
    for (const frame of [undefined, phoneFrame()]) {
      const { before, after } = await held(1, frame);
      expect([comes(before), comes(after)]).toEqual(["either", "now"]);
      expect(tagsWith(after, { "data-chip-now": "true" })).toHaveLength(1);
    }
    const { store } = await held(1);
    const jab = shown(store).hand[0]!.uid;
    const told = shown(store).scene.tell!.arrivals.map((a) => a.enemy);
    const key = store.getSnapshot().obs!.legal!.find((l) => l.action.t === "play" && l.action.card === jab)!.key;
    expect(store.press(key)).toBeNull();
    expect(shown(store).enemies.map((e) => e.enemy)).toEqual(told);
  });

  it("stays as he is while the card held out leaves him standing", async () => {
    const { after } = await held(40);
    expect(comes(after)).toBe("either");
    expect(tagsWith(after, { "data-chip-now": "true" })).toEqual([]);
  });
});
