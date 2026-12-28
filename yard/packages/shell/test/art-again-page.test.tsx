// A page that draws a picture by its address alone, as an `<img>` or as a ground, asks for it again too (art/use-again.ts).
// Bug (2026-12-28, played by hand while a new build was put up): eleven files were not there yet as a fight opened, and the
// face of who came next and the board under RIDE ON stayed gone for all of it.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { NOTHING, forgetComing } from "../src/art/coming.ts";
import { useAgain, useGround } from "../src/art/use-again.ts";
import { act } from "./acted.ts";
import { layLine } from "./fixture/line.ts";
import { mounted } from "./mounted.ts";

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

it("a face and a ground that did not come are drawn as soon as the line is back, however long that took", async () => {
  let torn = (): void => {};
  function Stop() {
    const face = useAgain("face.webp");
    torn = face.onError;
    return <img {...face} style={{ background: useGround("board.webp") }} />;
  }
  const page = await mounted(<Stop />), wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  const drawn = () => [page.of("img")[0]!["src"], page.styles("src")[0]!["background"]];
  await act(async () => torn());
  await wait(10 * 60_000);
  expect(drawn(), "nothing torn stands there meanwhile").toEqual([NOTHING, "none"]);
  line.down = false;
  await wait(60_000);
  expect(drawn()).toEqual(["face.webp", 'url("board.webp")']);
});
