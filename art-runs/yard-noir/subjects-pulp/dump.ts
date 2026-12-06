import { noir } from "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages/content-noir/src/index.ts";
const c: any = noir.content;
const cards = Object.values(c.cards).map((d: any) => ({ id: d.id, name: d.name, type: d.type, cost: d.base?.cost ?? null, rarity: d.rarity, arch: d.archetype, sym: d.symbols, drink: JSON.stringify(d).includes('"op":"drink"') }));
const relics = Object.values(c.relics).map((d: any) => ({ id: d.id, name: d.name, rarity: d.rarity, arch: d.archetype, pool: d.pool }));
console.log(JSON.stringify({ starter: c.starterDeck, hardJunk: c.hardJunk, cards, relics }, null, 0));
