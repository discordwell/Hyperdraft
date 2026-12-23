// A relic with no written words is shown in the words its module makes from its data. The observation and the wiki once
// rendered such a relic from its passives, which said nothing, so the module's words reached no screen.

import { describe, expect, it } from "vitest";
import type { Game, Mechanic, RelicDef, RelicId } from "../../src/index.ts";
import { moduleRelicText, relicText } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const RATION = "iron_ration" as RelicId;
const ration = { id: RATION, name: "Iron Ration", rarity: "common", passives: { triggers: [], statics: [] }, mech: { heal: 6 } } as unknown as RelicDef;
const defining: Mechanic = { ...scaffold.rules.mechanics.defining, relicText: (_g, r) => (r.id === RATION ? `A rest mends ${(r.mech as { heal: number }).heal} more.` : null) };
const game: Game = { ...scaffold, content: { ...scaffold.content, relics: { ...scaffold.content.relics, [RATION]: ration } }, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining } } };

describe("a relic's words from its data", () => {
  it("are its module's where the pack writes none, and the pack's where it does", () => {
    expect(moduleRelicText(game, ration)).toBe("A rest mends 6 more.");
    expect(relicText({ game, combat: null }, ration)).toBe("A rest mends 6 more.");
    expect(relicText({ game, combat: null }, { ...ration, says: "Written." })).toBe("Written.");
  });
});
