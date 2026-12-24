// Regression, 2026-12-24: TEXT stood among the settings at Normal, Large and Largest, and changed no word of this game's own
// pages, whose sizes are reckoned in its own sheets.
import { expect, it } from "vitest";
import { roadStyle } from "../road/skin/look.ts";
import { BOARD_CSS, BUTTON_CSS } from "../skin/boards.ts";
import { grows } from "../skin/grows.ts";
import { harbourStyle } from "../skin/harbour.ts";
import { lampRoomStyle } from "../skin/lamp-room.ts";
import { lessonStyle } from "../skin/lesson.ts";
import { PAGE_CSS } from "../skin/pages.ts";

it("lets the words of every page follow the player's size", () => {
  for (const css of [PAGE_CSS, BOARD_CSS, BUTTON_CSS, harbourStyle, lessonStyle, lampRoomStyle, roadStyle]) {
    const sizes = [...grows(css).matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(([, on]) => !/card|ph-cost|harbour \.name|quay-n|lights-n/.test(on!)).flatMap(([, , says]) => [...says!.matchAll(/font-size: ?([^;]+)/g)].map((m) => m[1]!));
    expect(sizes.length).toBeGreaterThan(0);
    expect(sizes.filter((s) => !/--text-more|--fs-|em\b|%|inherit/.test(s))).toEqual([]);
  }
});

it("grows a size by no more than 16 px grow, and leaves a card's own words to the card", () => {
  expect(grows(".a { font-size: max(17px, calc(27 * var(--u))); } .b { font: 600 18px/1.2 serif; } .c { font-size: 21px !important; }")).toBe(
    ".a { font-size: calc(max(17px, calc(27 * var(--u))) + min(max(17px, calc(27 * var(--u))), 16px) * var(--text-more, 0)); } .b { font: 600 calc(18px + min(18px, 16px) * var(--text-more, 0))/1.2 serif; } .c { font-size: calc(21px + min(21px, 16px) * var(--text-more, 0)) !important; }");
  expect(grows(".card .t { font-size: 12px; } .ph-name { font-size: 13px; }")).toBe(".card .t { font-size: 12px; } .ph-name { font-size: 13px; }");
});
