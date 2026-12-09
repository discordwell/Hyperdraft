// The fixture's G4 state, as the walk's stand-in agents write it (the HE check's walk-drive.ts): the art run's finals
// (each a small PNG of its own colour), the template's art table naming them, and the game's own intro.
//   node wire.ts <repo> <game> [final=r,g,b ...]   (an override recolours one final: "swap a picture")
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { crc32, deflateSync } from "node:zlib";
const [REPO, GAME, ...over] = process.argv.slice(2) as [string, string, ...string[]];
const H = join(REPO, "yard/harness");
function png(r: number, g: number, b: number, n = 16): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(n, 0); ihdr.writeUInt32BE(n, 4); ihdr[8] = 8; ihdr[9] = 2;
  // A picture with a lighter diagonal band, so it is not one flat colour.
  const rows = Array.from({ length: n }, (_, y) => Buffer.concat([Buffer.from([0]), ...Array.from({ length: n }, (_, x) => (Math.abs(x - y) < 3 ? Buffer.from([Math.min(255, r + 60), Math.min(255, g + 60), Math.min(255, b + 60)]) : Buffer.from([r, g, b])))]));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
}
const FINAL_NAMES = ["char.hero.idle", "char.scaffold_dummy.idle", "card.scaffold_strike", "card.scaffold_guard", "card.scaffold_brace", "bg.case.scaffold_first", "bg.case.scaffold_pair", "bg.case.scaffold_last"];
const colour = new Map(over.map((o) => { const [k, v] = o.split("="); return [k!, v!.split(",").map(Number) as [number, number, number]]; }));
for (const [i, n] of FINAL_NAMES.entries()) {
  const f = join(REPO, `art-runs/yard-${GAME}/final/print/${n}.png`);
  mkdirSync(dirname(f), { recursive: true });
  const [r, g, b] = colour.get(n) ?? [40 + i * 20, 90, 160];
  writeFileSync(f, png(r, g, b));
}
const art = readFileSync(join(H, "scaffold/client/art.tsx"), "utf8")
  .replace("const FINALS: Readonly<Record<string, string>> = {};", `const FINALS: Readonly<Record<string, string>> = {\n${FINAL_NAMES.map((n) => `  ${JSON.stringify(n)}: new URL("../../../../art-runs/yard-${GAME}/final/print/${n}.png", import.meta.url).href,`).join("\n")}\n};`)
  .replace("const HERO_ART: string | null = null;", 'const HERO_ART: string | null = "hero";');
writeFileSync(join(REPO, `yard/games/${GAME}/client/art.tsx`), art);
writeFileSync(join(REPO, `yard/games/${GAME}/client/intro.ts`), `import type { Intro } from "../../../packages/shell/src/game.ts";\n\nexport const INTRO: Intro = {\n  lines: ["You are Ada, the last lamplighter of the harbour.", "Walk the grid row by row before the wind takes the wicks. Beat what you meet, and win the last fight at the bottom to light the beacon."],\n  who: "Ada, the last lamplighter of the harbour",\n  doing: "walking the grid to win the last fight and light the beacon",\n};\n`);
console.log(`wired ${GAME}: ${FINAL_NAMES.length} finals${over.length ? `, ${over.join(" ")}` : ""}`);
