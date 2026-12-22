import { NAMED_CARDS } from "./tree/yard/games/pelagic/content/cards.ts";
import { FOE_DEFS } from "./tree/yard/games/pelagic/content/foes.ts";
import { writeFileSync } from "node:fs";
const cards = Object.fromEntries(Object.entries(NAMED_CARDS).map(([k, c]: any) => [k, { step: c.step ?? 0, kind: c.data.kind, colours: c.data.colours, faces: c.data.faces }]));
const kin = Object.fromEntries(FOE_DEFS.filter((e: any) => e.mech.fall.role === "kin").map((e: any) => [e.id, { power: e.mech.fall.power, hp: e.hp, threads: e.mech.fall.threads ?? 0, shell: e.mech.fall.shell ?? 0 }]));
writeFileSync(new URL("./cards.json", import.meta.url), JSON.stringify({ cards, kin }, null, 1));
