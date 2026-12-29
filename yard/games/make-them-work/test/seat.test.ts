/// <reference types="node" />
// Somebody pulled to another place in the row by hand (fight/seat.tsx).

import { createElement, useState } from "react";
import { afterEach, expect, it } from "vitest";
import { tips, useThing } from "../../../packages/shell/src/ui/Tip.tsx";
import { forgetPages, setPagesFile } from "../../../packages/shell/src/wiki/pages.ts";
import { mounted } from "../../../packages/shell/test/mounted.ts";
import { layOf, cellOf } from "../fight/lay.ts";
import { type Fight, seatKey, start } from "../fight/rules.ts";
import { type Takes, useLifted } from "../fight/seat.tsx";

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
