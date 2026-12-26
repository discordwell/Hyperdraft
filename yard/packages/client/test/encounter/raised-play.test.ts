// A card plays by a press on it, then one on its target (the owner, 2026-12-12, BRIEF 5.99). Regression (2026-12-22): on
// the desk the arrow ran from the raised card to the man, and a click on that man opened his panel.

import { createElement } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { EncounterModel } from "../../src/encounter/model.ts";
import { raisedPlay, raisedPlayOn } from "../../src/encounter/targeting.ts";
import { Screen } from "../../src/shared/app/App.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { mounted } from "../mounted.ts";
import { assets, enc, frameAt, s1, uidOf } from "./helpers.ts";

beforeAll(assets);

const PLAYS = { 1: [{ key: "play:1:7", target: 7 }], 2: [{ key: "play:2", target: null }] } as Record<number, { key: string; target: number | null }[]>;
const model = (phone: boolean, staged = false) => ({ enc: { enemies: [] }, layout: { phone }, hand: [{ uid: 1, staged }, { uid: 2, staged }], playsOf: (uid: number) => PLAYS[uid] ?? [] }) as unknown as EncounterModel;

describe("a raised card", () => {
  it.each([false, true])("plays on the man pressed next, and a card with no one to pick is the room's to take (phone %s)", (phone) => {
    const m = model(phone);
    expect(raisedPlayOn(m, { selected: 1, aiming: null }, 7)).toBe("play:1:7");
    expect(raisedPlayOn(m, { selected: 1, aiming: null }, 8)).toBeNull();
    expect(raisedPlayOn(m, { selected: 2, aiming: null }, 7)).toBeNull();
    expect(raisedPlay(m, { selected: 2, aiming: null })).toEqual(PLAYS[2]);
  });

  it("plays nothing with none raised, while another is aimed, or once it is spent", () => {
    expect(raisedPlay(model(false), { selected: null, aiming: null })).toBeNull();
    expect(raisedPlay(model(false), { selected: 1, aiming: 1 })).toBeNull();
    expect(raisedPlay(model(false, true), { selected: 1, aiming: null })).toBeNull();
  });

  it("is played by a click on the man himself, and with none raised the click opens his panel", async () => {
    vi.stubGlobal("HTMLElement", class {});
    for (const frames of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(frames, () => 0);
    const { store } = s1(), [man] = enc(store).enemies;
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(Screen, { frame: frameAt(1728, 934) })));
    const click = async () => (await page.clicked("data-enemy-uid", {}), [enc(store).enemies[0]!.hp < man!.hp, store.getSnapshot().inspect !== null]);
    await page.after(() => store.select(uidOf(store, "Jab")));
    expect(await click()).toEqual([true, false]);
    expect(await click()).toEqual([true, true]);
  });
});
