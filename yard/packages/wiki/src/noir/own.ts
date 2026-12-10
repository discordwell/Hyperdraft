// Her Mark's own words on its wiki's pages (own.ts `WikiOwn`): how its relics are offered, what its lead board hides,
// the rules its pages cite, its decks' names, its five symbols and Drunk's table. The builder prints them where any
// game's lines go; another game's are its own.

import { drunkChances, drunkFree } from "@yard/core";
import type { Model } from "../model.ts";
import type { WikiOwn } from "../own.ts";
import { noirManual } from "./manual.ts";

/** Rule 165, which gives Drunk its chances: its section's page states them as a table, from the tuning the game runs on. */
const DRUNK_RULE = 165;

function drunkTable(model: Model): string {
  const t = model.game.content.tuning;
  const rows: string[] = [];
  for (let d = drunkFree(t) + 1; d <= t.drunkCap; d++) {
    const c = drunkChances(d, t);
    rows.push(`<tr><td>${d}</td><td>${c.miss / 100}%</td><td>${c.dead / 100}%</td></tr>`);
  }
  return `<table class="mini"><caption>Drunk as your turn starts</caption><thead><tr><th>Drunk</th><th>Attack misses</th><th>Symbols dead</th></tr></thead><tbody><tr><td>0 to ${drunkFree(t)}</td><td>0%</td><td>0%</td></tr>${rows.join("")}</tbody></table>`;
}

export const noirOwn: WikiOwn = {
  manual: noirManual,
  lines: {
    relics: " Boss relics are offered after a boss; Fence relics are sold only at the Fence. Relics are the same on Regular and Hard.",
    cards: " Cards are the same on Regular and Hard.",
    // The legend of the rarity corners (the owner, 2026-12-06, BRIEF 5.14: "card rarity should have a visual indication").
    rarity: (c) => ` A card reward offers commons, uncommons and rares (rule ${c.refs([123])}); a boss offers only rares (rule ${c.refs([101])}).`,
    intents: (c) => `Numbers before statuses; in a fight the intent shows the hit as it will land (${c.rule(47)}). `,
    drawnAs: (c) => `In a fight it wears the figure of the person it is shown as (${c.rule(146)}).`,
    cases: (c) => `Every case: its place, people, enemies, steps, Scene, rival and reward, and the leads that reach it. The lead board shows only a hint (${c.rule(112)}), so each case's page is folded away, and Act 3 is hidden until you ask.`,
    caseFold: (act) => `This page shows an Act ${act} case: its place, people, enemies, steps and how you reach it. The game's lead board does not show these.`,
    people: "The people of the story: who stands in the picture, who speaks, and whose name and face a fight shows over an enemy. Nothing targets them unless they fight. Act 3 is hidden until you ask.",
    examples: "Fights, days and rewards played move by move, every random result stated, each showing a few rules at work.",
  },
  deckNames: { starter: "Starter", bruiser: "Bruiser (boot)", legwork: "Legwork (lens)", grifter: "Grifter (lips)", fixer: "Fixer (key)", scholar: "Scholar (book)", bridge: "Bridges", drink: "Drinks", neutral: "Neutral", junk: "Junk" },
  symbols: ["boot", "lens", "lips", "key", "book"],
  ruleTables: { [DRUNK_RULE]: drunkTable },
  flagsRule: 103,
};
