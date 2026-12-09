// Lab script (one-tuning, 2026-12-08): every card's faces under loose and extra loose, side by side.
//   node notes/one-tuning-lab/cards.ts [--only-changed]
import { noir } from "../../packages/content-noir/src/index.ts";
import { withNamedTuning } from "../../packages/core/src/tunings.ts";
import { cardText } from "../../packages/core/src/text/render.ts";
import type { CardDef, Game } from "../../packages/core/src/index.ts";

const onlyChanged = process.argv.includes("--only-changed");
const xl: Game = withNamedTuning(noir, "extra-loose");
const lo: Game = withNamedTuning(noir, "loose");
const text = (g: Game, d: CardDef, up: boolean): string => cardText({ game: g, combat: null }, d, up);
const rows: string[] = [];
for (const id of Object.keys(xl.content.cards).sort()) {
  const x = xl.content.cards[id as keyof typeof xl.content.cards] as CardDef;
  const l = lo.content.cards[id as keyof typeof lo.content.cards] as CardDef;
  if (x.type === "junk") continue;
  const lt = l.type === "junk" ? "" : `${l.base.cost}: ${text(lo, l, false)} | +${l.upgraded.cost}: ${text(lo, l, true)}`;
  const xt = `${x.base.cost}: ${text(xl, x, false)} | +${x.upgraded.cost}: ${text(xl, x, true)}`;
  const changed = lt !== xt || l.rarity !== x.rarity;
  if (onlyChanged && !changed) continue;
  rows.push(`${x.id} [${x.archetype}/${x.rarity}${l.rarity !== x.rarity ? ` was ${l.rarity}` : ""}/${x.type}]${changed ? " *" : ""}\n  XL ${xt}${changed ? `\n  L  ${lt}` : ""}`);
}
console.log(rows.join("\n"));
