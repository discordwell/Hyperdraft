// Regression, 2026-12-24: TEXT stood among the settings at Normal, Large and Largest, and changed no word of this game's own
// pages, whose sizes are reckoned in its own sheets.
import { expect, it } from "vitest";
import { roadStyle } from "../road/skin/look.ts";
import { grows } from "../skin/grows.ts";
import { harbourStyle } from "../skin/harbour.ts";
import { lampRoomStyle } from "../skin/lamp-room.ts";
import { lessonStyle } from "../skin/lesson.ts";
import { PAGE_CSS } from "../skin/pages.ts";

it("lets the words of every page follow the player's size", () => {
  for (const [i, css] of [PAGE_CSS, harbourStyle, lessonStyle, lampRoomStyle, roadStyle].entries()) {
    const sizes = [...grows(css).matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(([, on]) => !/card|ph-cost|harbour \.name|quay-n|lights-n/.test(on!)).flatMap(([, , says]) => [...says!.matchAll(/font-size: ?([^;]+)/g)].map((m) => m[1]!));
    expect(sizes.length, `sheet ${i}`).toBeGreaterThan(0);
    expect(sizes.filter((s) => !/--text-more|--fs-|em\b|%|inherit/.test(s))).toEqual([]);
  }
});
