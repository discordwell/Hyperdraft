// words.ts: every relic and card of Harrow as a player reads it, one a line. Run in yard/: node tools/pairs/words.ts [relics|cards]
import { cardText, relicText } from "../../packages/core/src/text/render.ts";
import { withVoice } from "../../packages/core/src/text/grammar.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
const { content } = noir;
const tc = withVoice({ game: noir, combat: null }, "you");
const what = process.argv[2];
if (what !== "cards") for (const r of Object.values(content.relics)) console.log(`${r.id} | ${r.name} | ${r.rarity}${r.place === undefined ? "" : `@${r.place.at}`}${r.acts === undefined ? "" : ` acts ${r.acts.join(",")}`} | ${relicText(tc, r)}`);
if (what !== "relics") for (const c of Object.values(content.cards)) if (c.type !== "junk") console.log(`${c.id} | ${c.name} | ${c.rarity} ${c.archetype} ${c.type} ${c.base.cost} [${c.symbols.join("+")}] | ${cardText(tc, c, false).replaceAll("\n", " ")}`);
