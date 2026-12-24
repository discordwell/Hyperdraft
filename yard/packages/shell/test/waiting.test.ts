// The page a game opens on before its script has come (node/waiting.ts).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { waitingPage, withWaitingPage } from "../node/waiting.ts";

const INKS = { ground: "#262a33", paper: "#f2eee4", onPaper: "#14161c", hot: "#b3332e", letters: '"Own Face", serif' } as const;
const PAGE = readFileSync(join(import.meta.dirname, "../index.html"), "utf8");

describe("the page before the game's script has come", () => {
  it("shows the game's name in its colours, inside the element the app's first draw empties", () => {
    const html = withWaitingPage(PAGE, "Everybody Back In", INKS);
    const root = html.slice(html.indexOf('<div id="root">'), html.indexOf("<script type=\"module\""));
    expect(root).toContain("<span>Everybody Back In</span>");
    expect(root).toContain(INKS.ground);
    expect(root).toContain(INKS.hot);
    expect(html).toContain('<script type="module" src="./src/main.tsx"></script>');
  });

  it("writes any title as text, a mark of the page's own and a pattern of replace's too", () => {
    for (const title of ['Slop & <b>"Mountain"</b>', "Cash $& Cow $1"]) {
      expect(withWaitingPage(PAGE, title, INKS)).toContain(renderToStaticMarkup(createElement("span", null, title)));
    }
  });

  // Asked by a game's lead, 2026-12-23: a game with a typeface of its own said its name in the device's.
  it("says it in the skin's letters, never thickened where the skin has one weight of them", () => {
    expect(waitingPage("Delve!", INKS)).toMatch(/font:700 [^;]*(?:"|&quot;)Own Face(?:"|&quot;), serif;font-synthesis:none/);
  });

  it("asks the network for nothing", () => {
    expect(waitingPage("Delve!", INKS)).not.toMatch(/url\(|src=|href=|@import/);
  });

  it("refuses a page it has no place in", () => {
    expect(() => withWaitingPage("<body></body>", "Delve!", INKS)).toThrow(/no <div id="root">/);
  });
});
