// The wiki's site (wiki/index.ts, built by packages/wiki), read off the pages it writes: every card, fitting and foe has
// its page, every question stands on its page, every step of an example is said in the game's words, and what waits in
// the last act is named only behind a press, or in the ask box's file among the pages held back.

import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { askFor } from "../../../packages/wiki/bin/ask.ts";
import { wikiFrom } from "../../../packages/wiki/bin/which-game.ts";
import { buildWiki, report } from "../../../packages/wiki/src/build.ts";
import { FOES } from "../content/foes.ts";
import { game } from "../content/index.ts";

const LAST = 3;
const manifest = readManifest("last-train");
// Few seeds: the foes' odds are the package's own tests'.
const site = buildWiki((await wikiFrom(manifest, "the site's test")).game, { seeds: 2 });

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
/** A page's words as a reader sees them. */
const read = (html: string): string => html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => ENTITIES[e]!).replace(/\s+/g, " ");
/** A page as it stands before anything on it is pressed: what is folded away left out, a list's hidden rows too. */
const atOnce = (html: string): string => {
  let out = html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<li class="g-item spoils"[\s\S]*?<\/li>/g, "");
  for (let at = out.indexOf('<details class="spoiler">'); at >= 0; at = out.indexOf('<details class="spoiler">')) {
    let [depth, end] = [0, at];
    for (const m of out.slice(at).matchAll(/<(\/?)details\b[^>]*>/g)) {
      depth += m[1] === "" ? 1 : -1;
      end = at + m.index + m[0].length;
      if (depth === 0) break;
    }
    out = out.slice(0, at) + out.slice(end);
  }
  return out;
};

describe("the site", () => {
  it("builds, every check of its own passing", () => {
    expect(site.ok, report(site)).toBe(true);
  });

  it("names a foe or a fight of the last act only behind a press, and in the ask box's file only on a page held back", async () => {
    const shown = new Set([...Object.values(FOES).filter((f) => f.act < LAST), ...Object.values(game.content.cases).filter((c) => c.act < LAST)].map((x) => x.name));
    const names = [...Object.values(FOES).filter((f) => f.act === LAST), ...Object.values(game.content.cases).filter((c) => c.act === LAST)].map((x) => x.name).filter((n) => !shown.has(n));
    expect(names.length).toBeGreaterThan(5);
    const named = (text: string, path: string): string[] => names.filter((n) => new RegExp(`(?<![a-z])${n}`, "i").test(text)).map((n) => `${path}: ${n}`);
    const ask = (await askFor(manifest))!;
    expect(ask.pages.flatMap((p) => named(`${p.title} ${p.text}`, p.id))).toEqual([]);
    expect([...site.files].filter(([p]) => p.endsWith(".html")).flatMap(([p, html]) => named(read(atOnce(html)), p))).toEqual([]);
  });
});
