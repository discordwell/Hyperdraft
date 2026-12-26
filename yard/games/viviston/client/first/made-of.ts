// What her still pictures were made of (`bake.mjs`), as one number that is written beside them: the paintings she is put together from, her measures, and what she sets out with. When it is another one she looks otherwise than her picture, and that is baked again (`test/first.test.tsx`).
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { FLANK } from "../../look/flank.ts";
import { styleA } from "../../look/dress.ts";
import { STARTER_BODY } from "../start.ts";

const END = styleA ? ".a.webp" : ".webp", ART = new URL("../../look/art/", import.meta.url);
export function madeOf(): string {
  const own = [FLANK.picture, FLANK.inside, FLANK.doors?.picture, FLANK.closed?.picture].flatMap((name) => (name === undefined ? [] : [`${name}${END}`])), hash = createHash("sha256");
  for (const file of readdirSync(ART).filter((f) => own.includes(f) || /^(?:box|jib|jib-hand)-\d$/.test(f.slice(0, -END.length)) && f.endsWith(END)).sort()) hash.update(file).update(readFileSync(new URL(file, ART)));
  const { containers, racks, arms } = STARTER_BODY;
  return hash.update(JSON.stringify([FLANK, containers, racks, arms])).digest("hex").slice(0, 16);
}
