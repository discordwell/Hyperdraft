// The owner, 12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"

import { expect, test } from "vitest";
import { faceOf } from "../parts.tsx";
import { Key } from "../key.tsx";
import { drawn } from "./drawn.tsx";

test("a tuned key has a + right behind its name, in the hand, in a narrow one and on a page, and no other has", () => {
  for (const more of [{ zone: "hand" }, { zone: "hand", sight: 70 }, { zone: "peek" }] as const) for (const level of [0, 1]) {
    const html = drawn({ w: 1440, h: 800 }, "desk", () => <Key face={faceOf("shove", level, 1)} w={190} h={260} {...more} />);
    expect([level, /data-plus="true"[^>]*>\+</.test(html)]).toEqual([level, level === 1]);
  }
});
