// Command+Z did nothing in Harrow: the page let Ctrl+Z through and dropped every key held with Command (the owner,
// 2026-12-22: "Command+Z").

import { describe, expect, it } from "vitest";
import { undoes } from "../../src/shared/app/keys.ts";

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
});
