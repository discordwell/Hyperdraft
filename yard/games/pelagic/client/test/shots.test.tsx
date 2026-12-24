// The followers' pictures that no first hand has come after the fight's part (later.tsx `SHOTS`): the hand does not wait for
// them, and a card of theirs never shows another picture first.
import { beforeEach, expect, it, vi } from "vitest";

let come = (): void => {};
beforeEach(() => {
  vi.resetModules();
  const gate = new Promise<void>((r) => (come = r));
  vi.doMock("../../skin/windows.ts", async (whole) => (await gate, await whole()));
});

it("draws a first hand before the other followers' pictures are here, and leaves such a card's frame bare until they are", async () => {
  const { DEEP, PICTURES, SHOTS } = await import("../later.tsx");
  const { art } = await import("../art.tsx");
  const { ART } = await import("../shape.tsx");
  const size = { w: 240, h: 120 };
  expect(await DEEP.want()).toBe(true);
  for (const id of ["rockfish", "goatfish", "nip", "source_glow"]) expect(art.standIn(ART.card(id))(size), id).toContain("<path");
  expect(PICTURES.now().it).not.toBeNull();

  ART.card("kit_freed");
  expect(PICTURES.now()).toEqual({ it: null, lost: false });
  const { cardWindowsLeft } = DEEP.now().it!;
  expect(cardWindowsLeft(["kit_freed"]).map((make) => make())).toEqual([false]);

  const told = vi.fn();
  PICTURES.subscribe(told);
  come();
  await SHOTS.want();
  expect(told).toHaveBeenCalled();
  expect(PICTURES.now().it).not.toBeNull();
  expect(cardWindowsLeft(["kit_freed"]).map((make) => make())).toEqual([true]);
});
