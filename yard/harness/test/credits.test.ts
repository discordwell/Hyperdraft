// What a game takes from elsewhere is credited as its licence asks (run/page-advice.ts), and `yard playable` says where not.

import { expect, it } from "vitest";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { type Source, creditsAdvice } from "../run/page-advice.ts";

const m = { id: "demo", root: "/", client: "yard/games/demo/client/index.tsx", wiki: "yard/games/demo/wiki/index.ts" } as unknown as Manifest;
const sources: readonly Source[] = [{ line: '"A Shed" by Moto, licensed under CC BY-SA 3.0. A foe is based on it.' }, { title: "Meadow Thoughts", author: "Écrivain", page: "https://example.org/meadow?a=1&b=2" }];
const button = '<button data-control="credits">CREDITS</button>', row = (html: string): string => `<p data-credit="" style="margin:0">${html}</p>`;
const whole = `${row("&quot;A Shed&quot; by Moto, licensed under CC BY-SA 3.0. A foe is based on it. What the game makes from it is shared under the same licence.")}${row('&quot;Meadow Thoughts&quot; by Écrivain. <a href="https://example.org/meadow?a=1&amp;b=2">Its page</a>')}`;

it("a credit that lacks its name, its link or its licence's words is told, and so is a title with no way to them", () => {
  const said = (page: string, title = button) => creditsAdvice(m, sources, { page, title, settings: button }, whole).map((f) => f.message);
  expect(said(whole)).toEqual([]);
  expect(said(whole.replace(/ What the game makes[^<]*/, ""))).toEqual([expect.stringContaining("share-alike licence")]);
  expect(said(whole.replace("Meadow", "Marsh"))).toEqual([expect.stringContaining('"Meadow Thoughts" by Écrivain is not named')]);
  expect(said(whole.replace("example.org", "elsewhere.org"))).toEqual([expect.stringContaining("has no link to its page")]);
  expect(creditsAdvice(m, sources, { page: "", title: "", settings: "" }, whole)).toHaveLength(1);
});
