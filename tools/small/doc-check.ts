// The game's words against the tables of docs/yard/mothlight/cards.md. `--write` puts the game's words into the tables.
import { readFileSync, writeFileSync } from "node:fs";
const root = process.env["CHECKOUT"] ?? `${process.env["HOME"]}/w/cards`;
const { game } = await import(`${root}/yard/games/mothlight/content/index.ts`);
const { cardTextAt } = await import(`${root}/yard/packages/core/src/index.ts`);
const doc = `${root}/docs/yard/mothlight/cards.md`;
const lines = readFileSync(doc, "utf8").split("\n");
let bad = 0;
const seen = new Set<string>();
const out = lines.map((line) => {
  const m = /^\| \*\*(.+?)\*\* `(\w+)`/.exec(line);
  if (m === null) return line;
  const key = `moth_${m[2]}`;
  const cells = line.split(" | ");
  const card = game.content.cards[key], relic = game.content.relics[key];
  const isCard = card !== undefined && card.name === m[1];
  seen.add(isCard ? `card ${key}` : `relic ${key}`);
  const say = (at: number, want: string) => { if (cells[at] !== want) { bad++; console.log(`${m[1]} [${at}]\n  doc  ${cells[at]}\n  game ${want}`); cells[at] = want; } };
  if (isCard) {
    const text = (tier: number) => cardTextAt({ game, combat: null }, card, tier);
    const cost = card.base.cost === card.upgraded.cost ? (card.base.keywords.includes("unplayable") ? "none" : String(card.base.cost)) : `${card.base.cost}, ${card.upgraded.cost} upgraded`;
    say(1, cost);
    const at = cells[2] === card.rarity ? 3 : 2;
    if (at === 2 && card.rarity !== "starter") console.log("rarity", m[1], cells[2], card.rarity);
    say(at, text(0)); say(at + 1, text(1));
  } else if (relic !== undefined) {
    const at = ["common", "uncommon", "rare"].includes(cells[1]!) ? 2 : 1;
    if (at === 2) say(1, relic.rarity);
    say(at, relic.says);
  } else console.log("no such thing:", key);
  return cells.join(" | ");
});
for (const c of Object.values(game.content.cards) as any[]) if (!seen.has(`card ${c.id}`)) console.log("not in the tables:", c.id);
for (const c of Object.values(game.content.relics) as any[]) if (!seen.has(`relic ${c.id}`)) console.log("not in the tables:", c.id);
console.log(bad, "cells differ");
if (process.argv.includes("--write")) writeFileSync(doc, out.join("\n"));
