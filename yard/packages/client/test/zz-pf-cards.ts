import { noir } from "@yard/content-noir";

for (const c of Object.values(noir.content.cards)) {
  const x = c as any;
  if (x.archetype !== undefined || x.rarity === "starter") {
    const s = JSON.stringify(x.base);
    console.log(x.id, "|", x.name, "|", x.rarity, x.type, x.archetype ?? "", "|", (x.symbols ?? []).join("+"), "|", s.slice(0, 260));
  }
}
