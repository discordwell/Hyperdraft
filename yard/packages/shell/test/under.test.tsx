// The page under a story that covers it is painted a strip with each picture, and is whole the moment the story goes.
// Regression (the owner's Mac, 2026-12-25): "At the press on HARD on the title: 2.3 seconds in which no picture is drawn",
// for the first fight's page was painted whole in the picture its story came with.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Under } from "../src/app/Under.tsx";
import { mounted } from "./mounted.ts";

const PICTURE = 16, SIZE = { w: 1000, h: 600 };
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (frame: (at: number) => void) => setTimeout(() => frame(performance.now()), PICTURE));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
});
afterEach(() => void vi.useRealTimers());

it.each([["from its foot", undefined], ["from its left edge", "left"]] as const)("a page under a story is painted %s, a little with each picture, and is whole as the story goes", async (_, from) => {
  const under = (covered: boolean) => <Under covered={covered} size={SIZE} from={from} inert={covered}>A fight</Under>;
  /** How much of the page the browser has to paint. */
  const shows = (page: Awaited<ReturnType<typeof mounted>>): number => {
    const [, top, right] = /^rect\((\S+) (\S+) /.exec(page.of("div")[0]!["style clip"] ?? "rect(0px auto ") ?? [];
    return (1 - Number.parseFloat(top!) / SIZE.h) * (right === "auto" ? 1 : Number.parseFloat(right!) / SIZE.w);
  };
  const page = await mounted(under(true)), share = [shows(page)];
  await page.after(() => { while (share.length < 400) vi.advanceTimersByTime(PICTURE), share.push(shows(page)); });
  expect([share[0], share.at(-1)]).toEqual([0, 1]);
  expect(Math.max(...share.map((s, i) => s - (share[i - 1] ?? 0)))).toBeLessThan(0.1);
  // He leads on before it is all there.
  const hurried = await mounted(under(true));
  await hurried.after(() => vi.advanceTimersByTime(1000));
  expect(shows(hurried)).toBeLessThan(1);
  await hurried.after(() => hurried.draw(under(false)));
  expect(shows(hurried)).toBe(1);
});
