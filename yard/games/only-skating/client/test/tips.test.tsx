// Every control says what it does (the owner, 2026-12-04, BRIEF 5.4: "Then you can hover over and it gives a slight
// tooltip"): on every page the client scripts, the title, the settings and the introduction among them, at a desk and on a
// phone; and a word that has a page of the wiki opens it.

import { afterEach, expect, it, vi } from "vitest";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { position } from "../lesson.ts";
import { TERM } from "../shape.tsx";
import type { El } from "./page.tsx";
import { FORMS, boxAt, elements, live, opened, scripted, storeAt, upFrom, whole } from "./page.tsx";

// Somebody who has played no card yet: whoever knows how it is done is not told it any more.
vi.mock("../played.ts", () => ({ knowsPlaying: () => false, played: () => {} }));

const isControl = ({ tag, attrs }: El): boolean =>
  ["button", "input", "select", "textarea", "summary"].includes(tag) || (tag === "a" && "href" in attrs) || ["data-control", "data-move-on"].some((k) => k in attrs) || attrs["role"] === "button";
/** What fills it: the one element in it, and the one in that. */
const filling = (e: El): readonly El[] => (e.kids.length === 1 ? [e.kids[0]!, ...filling(e.kids[0]!)] : []);

it.each(FORMS)("every control on every page has words under the pointer (%s)", (form) => {
  const bare = new Set<string>(), box = boxAt(form);
  let read = 0;
  for (const f of scripted()) for (const e of elements(whole(opened(f), box)).filter(isControl)) {
    read++;
    if (![...upFrom(e), ...filling(e)].some((x) => (x.attrs["data-tip"] ?? "").trim() !== "")) bare.add(`${f.id}: ${e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["aria-label"] ?? e.text.slice(0, 30)}`);
  }
  expect(read).toBeGreaterThan(500);
  expect([...bare]).toEqual([]);
});

// LN496 (2026-12-19): a word opens its page. Regression: a press that went off it, came back and went up there opened it too.
it("what the line comes to opens its page of the wiki at a mouse's click, and at no press that went off it and came back", async () => {
  const on = await live(storeAt(position({ line: ["ollie_flip"], energy: 2 })), "desk"), mouse = { pointerType: "mouse", pointerId: 1, isPrimary: true, button: 0, buttons: 1, clientX: 5, clientY: 5, timeStamp: 1 };
  const at = ["data-term-of", TERM.line] as const, opens = async (between: () => Promise<unknown>) => {
    await on.point(...at, mouse);
    await on.press(...at, mouse);
    await between();
    await on.click(mouse);
    return wiki.get()?.stack ?? [];
  };
  expect(await opens(async () => { await on.point("data-nothing", "", mouse); await on.point(...at, mouse); })).toEqual([]);
  expect(await opens(async () => undefined)).toEqual([`t:${TERM.line}`]);
});
afterEach(() => wiki.close());
