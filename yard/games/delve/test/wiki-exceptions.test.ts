// The wiki's pages that state a limit name every card and keepsake that breaks it, and no page names a foe the wiki hides.
// Regression (delve-wiki verify, 2026-12-21): the ask said Guard cannot be kept (Dig In keeps it), that wood cards cannot
// dig a harder seam (Auger and Hammer and Gad do), and that nothing digs a covered face (Follow the Vein and Hammer and
// Gad do): each page stated its limit with no exception. The Rise page named foes of the last act.

import { describe, expect, it } from "vitest";
import { dealsOf } from "../../../packages/core/src/index.ts";
import { shellAskFile, spoilerFoe } from "../../../packages/wiki/src/ask.ts";
import { game } from "../content/index.ts";
import { T, terms } from "../wiki/terms.ts";

const file = shellAskFile(game, "delve", "Delve!", terms);
const words = (id: string): string => file.pages.find((p) => p.id === `t:${id}`)!.text;
/** The cards and keepsakes whose own words match, by name. */
const saying = (re: RegExp): string[] => file.pages.filter((p) => (p.kind === "card" || p.kind === "trophy") && re.test(p.text)).map((p) => p.title);

describe("a page that states a limit", () => {
  it.each([
    [T.guard, /Guard stays to your next turn/],
    [T.metal, /seam of any metal|whatever its metal/],
    [T.seam, /seam of any metal|whatever its metal/],
    [T.seam, /even a covered one|all the ore left in the seam|leaves the face open/],
    [T.face, /seam of any metal/],
    [T.face, /even a covered one|all the ore left in the seam|leaves the face open/],
    [T.metal, /past the metal of the ore you pay/],
    [T.forge, /past the metal of the ore you pay|next raise costs no ore/],
    [T.reach, /every hit meets your walls before your Guard/],
    [T.work, /left in your hand stay there/],
    [T.mend, /\b[Mm]end \d+ health/],
  ] as const)("%s names what its words %s", (term, re) => {
    const names = saying(re);
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(words(term), n).toContain(n);
  });
});

describe("a foe the wiki hides until asked", () => {
  it("is named by no term's page", () => {
    const shown = new Set(Object.values(game.content.enemies).filter((d) => !spoilerFoe(game, d)).map((d) => d.name));
    const hidden = Object.values(game.content.enemies).filter((d) => spoilerFoe(game, d) && !shown.has(d.name)).map((d) => d.name);
    expect(hidden.length).toBeGreaterThan(0);
    // A wager's page says each wager's own name and face, as the new-run page lays them out, whoever they name.
    const wagers = new Set(dealsOf(game).map((d) => `${d.name}: ${d.face}`));
    for (const t of terms.terms) for (const n of hidden) expect([t.short, ...t.page.filter((l) => !wagers.has(l))].join("\n"), `${t.id} names ${n}`).not.toMatch(new RegExp(`(?<![\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u"));
  });
});
