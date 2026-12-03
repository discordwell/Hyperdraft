// Prints every card's and relic's rendered text (the text the wiki shows), one line each.
import { cardText, relicText, upgradeText, withVoice, inSymbolOrder } from "@yard/core";
import { noir } from "../../src/index.ts";
const tc = withVoice({ game: noir, combat: null }, "you");
for (const c of Object.values(noir.content.cards)) {
  const up = c.type === "junk" ? "" : upgradeText(tc, c);
  const sy = c.type === "junk" ? "" : inSymbolOrder(c.symbols).join(",");
  console.log(`C\t${c.id}\t${c.rarity}\t${(c as { archetype?: string }).archetype ?? ""}\t${c.type}\t${c.type === "junk" ? "" : c.base.cost}\t${sy}\t${cardText(tc, c, false)}\t${up}`);
}
for (const r of Object.values(noir.content.relics)) console.log(`R\t${r.id}\t${r.rarity}\t${relicText(tc, r)}`);
