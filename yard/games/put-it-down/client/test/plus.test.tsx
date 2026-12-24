// The owner, 12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"

import { type ComponentType, createElement } from "react";
import { expect, it, test } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { words } from "../../content/words.ts";
import type { Shape } from "../engine.ts";
import client from "../index.tsx";
import { faceOf } from "../parts.tsx";
import { Key } from "../key.tsx";
import { PLAIN, RUN, TUNED, drawn } from "./drawn.tsx";

test("a tuned key has a + right behind its name, in the hand, in a narrow one and on a page, and no other has", () => {
  for (const more of [{ zone: "hand" }, { zone: "hand", sight: 70 }, { zone: "peek" }] as const) for (const level of [0, 1]) {
    const html = drawn({ w: 1440, h: 800 }, "desk", () => <Key face={faceOf("shove", level, 1)} w={190} h={260} {...more} />);
    expect([level, /data-plus="true"[^>]*>\+</.test(html)]).toEqual([level, level === 1]);
  }
});

const { views } = client;
type Page = ComponentType<ViewProps<Shape>>;
const WINDOWS = [["desk", { w: 1440, h: 800 }], ["phone", { w: 844, h: 390 }]] as const;
/** Every page and drawer that shows keys. In the fight the piles hold what the hand does not. */
const SHOWN: readonly (readonly [string, () => Shape["state"], Page])[] = [
  ["an offer", RUN.offer, views.reward!], ["an open door", RUN.shop, views.services["shop"]!], ["taking one out", RUN.remove, views.services["pick"]!], ["tuning one", RUN.tune, views.services["pick"]!],
  ["the hand", RUN.fight, views.fight!], ["the draw pile", RUN.fight, views.drawers["draw"]!], ["the deck", RUN.chart, views.drawers["deck"]!],
];
/** The keys on a page, each with whether it is tuned and what stands behind its name. */
const keysOf = (html: string): readonly { readonly tuned: boolean; readonly behind: string }[] => [
  ...html.split(/(?= data-card=")/).slice(1).map((key) => ({ tuned: key.includes('data-upgraded="true"'), behind: /data-plus="true"[^>]*>(\++)</.exec(key)?.[1] ?? "" })),
  // On a phone the deck a key is picked out of is lines of the shell's, which say a name with its + in one.
  ...[...html.matchAll(/data-card-line="([^"]*)"(.*?)data-words="rules"/gs)].map(([, name, line]) => ((after) => ({ tuned: after === "+", behind: after }))(line!.split(name!)[1]!.startsWith("+") ? "+" : "")),
];

it.each(WINDOWS)("on a %s of %o every tuned key has its + wherever keys are shown, and no other key has one", (form, size) => {
  for (const [name, run, page] of SHOWN) {
    const keys = keysOf(drawn(size, form, (p) => createElement(page, p), {}, run()));
    expect([name, keys.some((k) => k.tuned), keys.some((k) => !k.tuned)]).toEqual([name, true, true]);
    for (const k of keys) expect([name, k.behind]).toEqual([name, k.tuned ? "+" : ""]);
  }
});

/** What pointing at the keys that are offered or sold says first. */
const said = (html: string): readonly (string | undefined)[] => [...html.matchAll(/<button[^>]*data-at="(?:card|buy):[^>]*>/g)].map(([tag]) => /data-tip="([^"]+)"/.exec(tag)?.[1]);
test("pointed at, a tuned key that is offered or sold is called by its name with the +, and one that is not tuned without", () => {
  for (const [verb, run, page] of [["Take", RUN.offer, views.reward!], ["Buy", RUN.shop, views.services["shop"]!]] as const)
    expect(said(drawn({ w: 1440, h: 800 }, "desk", (p) => createElement(page, p), {}, run()))).toEqual([`${verb} ${words.name(TUNED)}+`, `${verb} ${words.name(PLAIN)}`]);
});
