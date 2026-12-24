// A game's own look on its site (site/look.ts), and its own words for its foes (own.ts `foe`): what the pages of a game
// that states them have, and that the pages of a game that states none are the site's own. On the contract's fixture.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { enemyId } from "@yard/core";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { buildWiki } from "../src/build.ts";
import type { PackWikiData } from "../src/pack.ts";
import { packWiki } from "../src/pack.ts";
import { CSS } from "../src/site/assets.ts";
import type { WikiLook } from "../src/site/look.ts";

const ground = { fill: "#102030", text: "#f0f0f0", head: "#ffffff", mark: "#80ffc0", soft: "#c0d0e0", line: "#406080" };
const LOOK: WikiLook = {
  page: { ...ground, foot: "#081018" },
  box: ground,
  card: { ...ground, fill: "#f0f0f0", text: "#102030" },
  foe: "#ff9090",
  rarity: { uncommon: { ink: "#205080", name: "slate" }, rare: { ink: "#803020", name: "rust" } },
  behind: "#204060",
  shape: { card: "2 / 1", foe: "1 / 1" },
  faces: { display: "system-ui", text: "system-ui", label: "system-ui" },
  name: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 1"/>', shape: 4 },
  front: "hero",
  sheet: ".tile { border-radius: 0; }",
};
/** The fixture with a foe no fight sends. */
const dummy = fixture.content.enemies[enemyId("scaffold_dummy")]!;
const stray = { ...dummy, id: enemyId("stray"), name: "Stray" };
const game: Game = { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [stray.id]: stray } } };
const DIFFER: PackWikiData["differ"] = { lede: "Bouts are won by stacking stones.", standard: [], different: [] };
const site = (data: Partial<PackWikiData>) => buildWiki(packWiki({ title: "The Cairn", game }, { differ: DIFFER, ...data }), { seeds: 1 }).files;

describe("a game's own look", () => {
  const plain = site({});
  const own = site({ look: LOOK });

  it("is absent from the site of a game that states none", () => {
    expect(plain.get("assets/site.css")).toBe(CSS);
    expect(plain.get("index.html")).toContain("fonts.googleapis.com");
  });

  it("stands over the site's one stylesheet, and its pages fetch no face from the web", () => {
    const css = own.get("assets/site.css")!;
    expect(css.startsWith(CSS)).toBe(true);
    expect(css.slice(CSS.length)).toContain("--paper: #102030;");
    expect(css.endsWith(`}\n${LOOK.sheet}`)).toBe(true);
    for (const [path, body] of own) if (path.endsWith(".html")) expect([path, body.includes("fonts.googleapis.com")]).toEqual([path, false]);
  });

  it("puts who it names on the front page, and its colours' names in the rarity key", () => {
    expect(own.get("index.html")).toContain('data-art="hero"');
    expect(own.get("glossary.html")).toContain("a small slate corner");
    expect(plain.get("glossary.html")).toContain("a small blue corner");
  });
});

describe("a game that tells its foes itself", () => {
  const foe = { foe: () => ({ role: "Heap", line: "A heap of stones that will not fall." }), enemyParts: () => [{ title: "Turn by turn", place: "moves" as const, lines: ["It leans on you for 4."] }] };
  const page = "enemies/scaffold-dummy.html";

  it("has its kind of foe and its line, and none of the kit's chips or their key", () => {
    const files = site({ own: foe });
    for (const path of ["enemies/index.html", page, "glossary.html", "assets/tips.js"]) expect([path, /class="chip|intent icon|te-chips/i.exec(files.get(path)!)?.[0]]).toEqual([path, undefined]);
    expect(files.get("enemies/index.html")).toContain('<option value="Heap">Heap</option>');
    expect(files.get("assets/tips.js")).toContain("A heap of stones that will not fall.");
    expect(site({}).get("enemies/index.html")).toContain("te-chips");
  });

  it("has no page for one it says no fight sends", () => {
    const files = site({ own: { ...foe, foe: (id) => (id === stray.id ? null : foe.foe()) } });
    expect([files.has(page), files.has("enemies/stray.html"), site({}).has("enemies/stray.html")]).toEqual([true, false, true]);
  });
});
