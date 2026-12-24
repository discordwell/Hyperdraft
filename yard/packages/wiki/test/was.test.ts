// A thing with a new name is still found by its old one (own.ts `Was`; 2026-12-24, as asked: "the old name still finds the
// thing in the wiki's search"): whoever knew a card by it is told what it is called now, and nobody else ever reads it.

import { describe, expect, it } from "vitest";
import { cardId } from "@yard/core";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { buildWiki } from "../src/build.ts";
import type { Was } from "../src/own.ts";
import type { PackWikiData } from "../src/pack.ts";
import { packWiki } from "../src/pack.ts";
import { fakePage } from "./fake-dom.ts";

const DIFFER: PackWikiData["differ"] = { lede: "Bouts are won by stacking stones.", standard: ["You draw a hand each turn."], different: [{ title: "The cairn", text: "Cards are stacked, not played.", rules: [1] }] };
const site = (was?: Was) => buildWiki(packWiki({ title: "The Cairn", game: fixture }, { differ: DIFFER, ...(was === undefined ? {} : { own: { was } }) }), { fights: false });
const id = cardId("scaffold_strike"), { name } = fixture.content.cards[id]!;

/** What the search of a site lists for `q`, first to last. */
function found(built: ReturnType<typeof site>, q: string): string[] {
  const page = fakePage(), input = page.body.appendChild(page.make("input")), list = page.body.appendChild(page.make("ul"));
  input.id = "q";
  list.id = "results";
  for (const f of ["assets/search-index.js", "assets/site.js"]) page.run(built.files.get(f)!);
  input.value = q;
  input.fire("input");
  return [...list.innerHTML.matchAll(/<\/span>([^<]*)/g)].map((m) => m[1]!).filter((x) => x !== "");
}

describe("the old name of a thing", () => {
  const built = site({ cards: { [id]: "Dolmen" } }), check = (was: Was) => site(was).checks.find((c) => c.id === "was")!;

  it("finds it in the search and says the new one, and the new one finds the thing alone", () => {
    expect(found(built, "dolmen")).toEqual([`Dolmen: now ${name}`]);
    expect(found(built, name)).toContain(name);
    expect(found(built, name).join()).not.toContain("Dolmen");
  });

  it("stands on no page", () => {
    expect([...built.files].filter(([, text]) => text.includes("Dolmen")).map(([path]) => path)).toEqual(["assets/search-index.js"]);
  });

  it("fails the check where it is of nothing the game has, or is what something else is called today", () => {
    expect(check({ cards: { [id]: "Dolmen" } })).toMatchObject({ ok: true });
    expect(check({ relics: { nothing: "Dolmen" } }).details).toEqual(["Dolmen was the name of nothing, which is none of the relics"]);
    expect(check({ cards: { [id]: name.toUpperCase() } }).ok).toBe(false);
    expect(site().checks.some((c) => c.id === "was")).toBe(false);
  });
});
