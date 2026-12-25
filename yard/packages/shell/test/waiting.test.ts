// The page a game opens on before its script has come, where its title is not drawn without that (node/waiting.ts).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { withWaitingPage } from "../node/waiting.ts";

// Asked by a game's lead, 2026-12-23: a game with a typeface of its own said its name in the device's.
it("a game says its name there in its own letters, whatever signs are in it, and asks the network for nothing", () => {
  const inks = { ground: "#262a33", paper: "#f2eee4", onPaper: "#14161c", hot: "#b3332e", letters: '"Own Face", serif' } as const;
  const html = withWaitingPage(readFileSync(join(import.meta.dirname, "../index.html"), "utf8"), "Slop & <b>Cash $& Cow</b>", inks);
  const page = html.slice(html.indexOf('<div id="root">'), html.indexOf('<script type="module"'));
  expect(page).toContain("<span>Slop &amp; &lt;b&gt;Cash $&amp; Cow&lt;/b&gt;</span>");
  expect(page).toMatch(/font:[^>]*Own Face/);
  expect(page).not.toMatch(/url\(|src=|href=|@import/);
});
