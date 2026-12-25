import { describe, expect, it } from "vitest";
import { words } from "../index.tsx";

describe("new run", () => {
  it("starts with a choice instead of a story overlay", () => {
    expect(words.intro).toBeUndefined();
  });
});

