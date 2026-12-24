// The wiki's pages that state a limit name every card and keepsake that breaks it, and no page names a foe the wiki hides.
// Regression (delve-wiki verify, 2026-12-21): the ask said Guard cannot be kept (Hunker Down keeps it), that wood cards cannot
// dig a harder seam (Deep Drill and Strip the Seam do), and that nothing digs a covered face (Follow the Vein and Strip the
// Seam do): each page stated its limit with no exception. The Rise page named foes of the last act.

import { describe, expect, it } from "vitest";
import { dealsOf } from "../../../packages/core/src/index.ts";
import { shellAskFile, spoilerFoe } from "../../../packages/wiki/src/ask.ts";
import { game } from "../content/index.ts";
import { T, terms } from "../wiki/terms.ts";

const file = shellAskFile(game, "delve", "Delve!", terms);
const words = (id: string): string => file.pages.find((p) => p.id === (id.includes(":") ? id : `t:${id}`))!.text;
/** The cards and keepsakes whose own words match, by name. */
const saying = (re: RegExp): string[] => file.pages.filter((p) => (p.kind === "card" || p.kind === "trophy") && re.test(p.text)).map((p) => p.title);

describe("a page that states a limit", () => {
  it.each([
    [T.guard, /Keep half your Guard/],
    [T.metal, /of any ore|[Aa]ll the ore that is left/],
    [T.seam, /of any ore|[Aa]ll the ore that is left/],
    [T.seam, /digs where it lies|[Aa]ll the ore that is left/],
    [T.face, /of any ore/],
    [T.face, /digs where it lies|[Aa]ll the ore that is left/],
    [T.metal, /past the level your ore stops at/],
    [T.forge, /past the level your ore stops at|next raise costs no ore/],
    [T.reach, /behind your walls|No hit passes/],
    [T.work, /left in your hand stay/],
    // What heals a wall says "left heals", and is the walls' page.
    ["u:run.healing", /(?<!\bleft )\b[Hh]eals? (?:\d+|last turn)/],
  ] as const)("%s names what its words %s", (term, re) => {
    const names = saying(re);
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(words(term), n).toContain(n);
  });
});

describe("a foe the wiki hides until asked", () => {
  // Regression (2026-12-23): the question of how a foe picks its next move named one of the last act.
  it("is named by no term's page, nor by a question on an open page", () => {
    const shown = new Set(Object.values(game.content.enemies).filter((d) => !spoilerFoe(game, d)).map((d) => d.name));
    const hidden = Object.values(game.content.enemies).filter((d) => spoilerFoe(game, d) && !shown.has(d.name)).map((d) => d.name);
    expect(hidden.length).toBeGreaterThan(0);
    // A wager's page says each wager's own name and face, as the new-run page lays them out, whoever they name.
    const wagers = new Set(dealsOf(game).map((d) => `${d.name}: ${d.face}`));
    const says = (n: string): RegExp => new RegExp(`(?<![\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u");
    // A hidden foe's own page is hidden with it, its questions too (packages/wiki/src/ask.ts `later`).
    const open = Object.entries(terms.questions ?? {}).filter(([page]) => file.pages.some((p) => p.id === page));
    for (const [page, qs] of open) for (const x of qs) for (const n of hidden) expect(`${x.q} ${x.a}`, `${page} names ${n}`).not.toMatch(says(n));
    for (const t of terms.terms) for (const n of hidden) expect([t.short, ...t.page.filter((l) => !wagers.has(l))].join("\n"), `${t.id} names ${n}`).not.toMatch(says(n));
  });
});
