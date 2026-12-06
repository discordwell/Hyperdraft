// Top-up 2 copy of review/act1-art-B/scripts/content.ts (review/ is the owner's; not written). Writes content.json beside this file: what the contact sheets need to know about each case, card, relic and
// enemy, read from the game's content and the client's catalog (read only).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "../../../../../yard/packages/content-noir/src/index.ts";
import { buildCatalog } from "../../../../../yard/packages/client/src/shared/assets/catalog.ts";
import { artRows } from "../../../../../yard/tools/art/rows.ts";
import { PEOPLE } from "../../../../../yard/tools/art/people.ts";
import { PLATE_SCENES } from "../../../../../yard/tools/art/scenes.ts";
import { cardText, withVoice } from "../../../../../yard/packages/core/src/index.ts";

const c: any = noir.content;
// The art's rows (yard/tools/art/rows.ts), as style B paints them: a case with a scene of its own has its own plate, and the bystanders and Augie's force pose are rows.
const rows = artRows(buildCatalog(noir.content), (r) => PLATE_SCENES[r.key] !== undefined);
const tc = withVoice({ game: noir, combat: null } as any, "you");
const out = {
  cases: Object.fromEntries(Object.values(c.cases).map((k: any) => [k.id, { name: k.name, act: k.act, tier: k.tier, street: k.street, enemies: k.enemies.map((e: any) => e.enemy), summons: [...JSON.stringify(k.scene ?? {}).matchAll(/"enemy":"([a-z_]+)"/g)].map((m) => m[1]), scene: k.scene?.name ?? null }])),
  cards: {
    ...Object.fromEntries(Object.values(c.cards).map((k: any) => [k.id, { name: k.name, type: k.type, archetype: k.archetype, rarity: k.rarity, cost: k.type === "junk" ? null : k.base.cost, text: cardText(tc, k, false) }])),
    // Top-up 2: painted ahead of this worktree's content (tools/art/rows.ts EXTRA_CARDS), as yard-core2's cards/given.ts defines it.
    sneaky_pete: { name: "Sneaky Pete", type: "skill", archetype: "drink", rarity: "special", cost: 0, text: "Gain 2 energy. Drink 2. Exhaust." },
  },
  relics: Object.fromEntries(Object.values(c.relics).map((k: any) => [k.id, { name: k.name }])),
  enemies: Object.fromEntries(Object.values(c.enemies).map((k: any) => [k.id, { name: k.name, acts: k.acts, role: k.role }])),
  starterDeck: c.starterDeck,
  bands: Object.fromEntries(Object.entries(PLATE_SCENES).map(([k, sc]) => [k, sc.band.hex])),
  people: Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [id, { name: p.name, cases: p.cases, facing: p.facing }])),
  rows: rows.map((r) => ({ key: r.key, kind: r.kind, file: r.file, contentId: r.contentId, pose: r.pose, parent: r.parent, act: r.act, facing: r.facing })),
};
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "content.json"), JSON.stringify(out, null, 1));
console.log(Object.keys(out.cases).length, "cases,", Object.keys(out.cards).length, "cards,", Object.keys(out.relics).length, "relics,", out.rows.length, "rows");
