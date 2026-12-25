// How a card is made better (the coordinator, 2026-12-23: "THE BLACK BAR COMES OFF"; black-bar.tsx): the bars lie over what
// is new on this card and nothing else, go one after another inside one stop's time, and what tells of it is there. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/black-bar.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BlackBars } from "../black-bar.tsx";

describe("what stays on a card made better", () => {
  it("is pulled by nobody off her page", () => {
    const [hers, alone] = [createElement(BlackBars, { w: 240, h: 340 }), createElement(BlackBars, { w: 50, h: 62, alone: true })].map((x) => renderToStaticMarkup(x));
    expect(hers).toContain('data-bar="hand"');
    expect(alone).not.toContain('data-bar="hand"');
    expect(alone).toContain('data-bar="face"');
  });
});

