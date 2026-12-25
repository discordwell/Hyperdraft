// Command+Z did nothing in Harrow: the page let Ctrl+Z through and dropped every key held with Command (the owner,
// 2026-12-22: "Command+Z").

import { beforeAll, describe, expect, it, onTestFinished, vi } from "vitest";
import { undoes } from "../../src/shared/app/keys.ts";
import { pageKey } from "../../src/shared/app/page-keys.ts";
import { assets, enc, s1, uidOf } from "./helpers.ts";

beforeAll(assets);

const held = (key: string, on: { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean }) => undoes({ key, ctrlKey: false, metaKey: false, shiftKey: false, ...on });

describe("undo's keys", () => {
  it("are Ctrl+Z and Command+Z, Caps Lock on or off", () => {
    for (const key of ["z", "Z"]) {
      expect(held(key, { ctrlKey: true })).toBe(true);
      expect(held(key, { metaKey: true })).toBe(true);
    }
  });

  it("are not redo's, nor any other key held with Command", () => {
    expect(held("z", { metaKey: true, shiftKey: true })).toBe(false);
    expect(held("r", { metaKey: true })).toBe(false);
    expect(held("e", { ctrlKey: true })).toBe(false);
  });

  it("take the last card back on the page", () => {
    for (const kind of ["HTMLInputElement", "HTMLTextAreaElement"]) vi.stubGlobal(kind, class {});
    onTestFinished(() => void vi.unstubAllGlobals());
    const { store } = s1(), whole = enc(store).enemies[0]!.hp;
    for (const on of [{ ctrlKey: true }, { metaKey: true }]) {
      store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card === uidOf(store, "Jab"))!.key);
      expect(enc(store).enemies[0]!.hp).toBeLessThan(whole);
      pageKey({ key: "z", target: null, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, repeat: false, preventDefault() {}, ...on } as unknown as KeyboardEvent, store);
      expect(enc(store).enemies[0]!.hp, JSON.stringify(on)).toBe(whole);
    }
  });
});
