/// <reference types="node" />
// Somebody pulled to another place in the row by hand (fight/seat.tsx).

import { createElement, useState } from "react";
import { afterEach, expect, it } from "vitest";
import { tips, useThing } from "../../../packages/shell/src/ui/Tip.tsx";
import { forgetPages, setPagesFile } from "../../../packages/shell/src/wiki/pages.ts";
import { mounted } from "../../../packages/shell/test/mounted.ts";
import { layOf, cellOf } from "../fight/lay.ts";
import { type Fight, seatKey, start } from "../fight/rules.ts";
import { type Takes, placeAt, useLifted } from "../fight/seat.tsx";
import { placesOf, seatOf, useWho } from "../fight/board.tsx";

afterEach(() => forgetPages());

/** 2026-12-29, two players by hand, four times: with Relocation Package out whoever was set down went to work at once, and the click of that very press opened the rules at them. */
it("whoever is set down opens no page, though they are at work before the click of that press comes", async () => {
  setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: "e:vest", kind: "foe", title: "Team Lead", text: "", links: [] }] });
  const opened: string[] = [], done: string[] = [];
  tips.setWiki((page) => void opened.push(page));
  const f: Fight = start({ seed: 1, group: "study", deck: [], rules: { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, energy: 3, cards: 0, on: 1 }, patience: 45, most: 45, along: ["lawyer", "vest"] }), l = layOf(1440, 800, 36, false), [, , vest] = f.crew;
  const Man = ({ takes }: { readonly takes: Takes | null }) => createElement("div", { ...(takes === null ? {} : takes(vest!.id, 0)), "data-man": "vest" }, createElement("div", { ...useThing("e:vest", { title: "Team Lead", line: "" }), "data-in": "" }));
  const Row = () => {
    const [works, work] = useState(false), { takes } = useLifted({ f, l, can: !works, give: (key) => (done.push(key), work(true)) });
    return createElement(Man, { takes: works ? null : takes });
  };
  const at = await mounted(createElement(Row)), from = cellOf(l, 0, 2, 3), to = cellOf(l, 0, 0, 3);
  const mouse = (r: typeof from) => ({ pointerType: "mouse", pointerId: 1, isPrimary: true, button: 0, clientX: r.x + r.w / 2, clientY: r.y + r.h / 2, timeStamp: 1 });
  /** A click, which the page's window hears before anything on the page. */
  const click = async (): Promise<void> => {
    let stopped = false;
    await at.tells("click", { type: "click", preventDefault() {}, stopImmediatePropagation: () => void (stopped = true) });
    if (!stopped) await at.click(mouse(to));
  };
  await at.point("data-in", "", mouse(from));
  await at.press("data-in", "", { ...mouse(from), down: true });
  await at.tells("pointermove", mouse(to));
  await at.tells("pointerup", mouse(to));
  await click();
  expect([done, opened]).toEqual([[seatKey(vest!.id, 0)], []]);
  // And a press that pulls at nobody is the press it was.
  await at.press("data-in", "", { ...mouse(from), down: true });
  await click();
  expect(opened).toEqual(["e:vest"]);
});

/** 2026-12-30, two players by hand: a card let go just left of the Senior Partner landed left of Doug, and somebody of his own let go between two sat before the left one of them. */
it("whoever is let go between two people sits between them, off a card and out of the row", () => {
  const f: Fight = start({ seed: 1, group: "study", deck: [], rules: { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, energy: 3, cards: 0, on: 1 }, patience: 45, most: 45, along: ["lawyer", "vest", "poster"] }), n = f.crew.length;
  for (const l of [layOf(1440, 800, 36, false), layOf(844, 390, 30, true)]) {
    const places = placesOf(f, l, "seat"), under = (x: number): string | undefined => places.find(({ rect: r }) => x >= r.x && x <= r.x + r.w)?.name;
    f.crew.forEach((_, i) => {
      const r = cellOf(l, 0, i, n + 1), middle = r.x + r.w / 2;
      expect([under(middle - r.w * 0.2), under(middle + r.w * 0.2)]).toEqual([seatOf(i), seatOf(i + 1)]);
    });
  }
  // Out of the row: from the first place to between the third and the fourth, and back from the last to between the first two; and onto somebody it is that one's place, as ever.
  expect([placeAt(3, 0), placeAt(1, n - 1), placeAt(2.5, 0), placeAt(0.5, n - 1)]).toEqual([2, 1, 2, 0]);
});

/** 2026-12-28, a player by hand: they pressed whoever was first already, only to be sure, and the rules opened over the fight. On 2026-12-30 it came back: the wiki finds people by their name. */
it("a press on whoever goes first already opens no page, and the wiki still knows who it is", async () => {
  setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: "e:vest", kind: "foe", title: "Team Lead", text: "", links: [] }] });
  const opened: string[] = [];
  tips.setWiki((page) => void opened.push(page));
  const One = ({ first }: { readonly first: boolean }) => createElement("div", { ...useWho({ title: "Team Lead", line: "" }, "vest", first), "data-one": "" });
  const mouse = { pointerType: "mouse", pointerId: 1, isPrimary: true, button: 0, clientX: 5, clientY: 5, timeStamp: 1 };
  for (const [first, opens] of [[true, []], [false, ["e:vest"]]] as const) {
    const at = await mounted(createElement(One, { first }));
    await at.point("data-one", "", mouse);
    await at.press("data-one", "", mouse);
    await at.click(mouse);
    expect(opened).toEqual(opens);
    expect(at.of("div").at(-1)?.["data-thing"]).toBe("e:vest");
  }
});
