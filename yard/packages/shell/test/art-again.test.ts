// A picture that did not come is asked for again until it has (art/again.ts). Bug (2026-12-23, on the owner's line, whose
// gateway refuses new connections for seconds or minutes): a hand drawn in such a moment kept the browser's torn pictures
// for the rest of the fight, though the line was back after twelve seconds.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { again, everyPicture } from "../src/art/again.ts";
import { NOTHING, forgetComing } from "../src/art/coming.ts";
import { layLine } from "./fixture/line.ts";

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
let line: ReturnType<typeof layLine>;
beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
  line = layLine();
  line.down = true;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("comes to every part of the page that wants it once the line is back, however long that took, and is asked for no more", async () => {
  const told: string[] = [];
  again("ram.webp", () => told.push("a card"));
  again("ram.webp", () => told.push("its page"));
  await wait(10 * 60_000);
  expect(told).toEqual([]);
  line.down = false;
  await wait(60_000);
  expect(told).toEqual(["a card", "its page"]);
  const asked = line.asked.length;
  await wait(10 * 60_000);
  expect(line.asked).toHaveLength(asked);
});

it("comes at once as the browser says the line is back", async () => {
  const came = vi.fn();
  again("ram.webp", came);
  await wait(10 * 60_000);
  line.down = false;
  line.online();
  await wait(100);
  expect(came).toHaveBeenCalledTimes(1);
});

it("is asked for no more once no part of the page wants it", async () => {
  again("ram.webp", () => {})();
  await wait(60_000);
  expect(line.asked).toEqual([]);
});

// Bug (a run of Moult, 2026-12-27): the shell asked again for the pictures it draws itself, and one that a game's own page
// draws, the cart that fetches a beaten beast, stood empty to the end, though the line was back.
it("comes back into a picture that a game's own page draws, with nothing in its place till then, and is asked for no more once that has left the page", async () => {
  const cart = "https://yard.test/cart.webp", [stands, left] = [new Image(), new Image()], said = (img: EventTarget, what: string) => {
    const heard = vi.fn(), e = Object.defineProperty(new Event(what, { cancelable: true }), "target", { value: img });
    e.stopPropagation = heard;
    document.dispatchEvent(e);
    return heard.mock.calls.length > 0;
  };
  everyPicture(document);
  for (const img of [stands, left]) {
    img.src = cart;
    said(img, "error");
  }
  await wait(60_000);
  expect([stands.src, left.src]).toEqual([NOTHING, NOTHING]);
  expect(said(stands, "load"), "its page is told that nothing is here").toBe(true);
  line.down = false;
  await wait(60_000);
  expect(stands.src).toBe(cart);
  expect(said(stands, "load"), "its page hears that it is here").toBe(false);

  line.down = true;
  said(stands, "error");
  Object.assign(stands, { isConnected: false });
  Object.assign(left, { isConnected: false });
  await wait(60_000);
  const asked = line.asked.length;
  await wait(10 * 60_000);
  expect(line.asked).toHaveLength(asked);
});
