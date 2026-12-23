// The Victualler's Men, one of the first fights of Act 2, came with the music of the Victualler, who is its boss: his part
// was looked for by how a foe's name begins (2026-12-23).

import { expect, it } from "vitest";
import { game } from "../content/index.ts";

type Beds = { at(obs: unknown): unknown; bed(page: string, at: unknown): readonly string[] };
// By its address: the client's types want a page's.
const { at, bed } = (await import(new URL("../client/audio/beds.ts", import.meta.url).href)) as Beds;
const PARTS = ["stag", "wallfish", "hornet", "nine", "robber", "victualler", "tongue", "dowager", "nineteen", "hauled"];

it("a boss brings a part of its own, and a common fight brings none", () => {
  const roles = game.content.enemies as Readonly<Record<string, { readonly role: string }>>;
  for (const c of Object.values(game.content.cases)) for (const { enemy } of c.enemies) {
    const { role } = roles[enemy]!, own = bed("fight", at({ run: { act: c.act, hp: 9, maxHp: 9, map: null }, screen: { view: "encounter", block: 5, enemies: [{ enemy, hp: 9, maxHp: 9 }] } })).filter((b) => PARTS.includes(b));
    if (role === "boss" || role === "regular") expect([enemy, own.length]).toEqual([enemy, role === "boss" ? 1 : 0]);
  }
});
