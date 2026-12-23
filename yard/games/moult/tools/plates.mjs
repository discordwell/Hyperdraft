// Brings the painter's pictures that are not figures to the size the pages draw them at, and writes the table of them
// (client/pages/pictures.ts): cards, relics, jars, people and the grounds of the pages.
//
//   node games/moult/tools/plates.mjs <the painter's folder>
//
// A card's picture is painted on vellum and lies on a white card. Its own ground is measured at its edge and made the
// card's white, all of the picture with it, so it lies on the card with no box round it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../client/pages/pictures");
const TABLE = join(HERE, "../client/pages/pictures.ts");
/** The card's white and the page's chalk (client/skin.tsx INK.flake, INK.chalk). */
const WHITE = [251, 252, 249];
const CHALK = [232, 235, 230];
/** The pages whose picture runs out into the page's own ground. */
const RUNS_OUT = new Set(["title.webp"]);

const [root] = process.argv.slice(2);
if (root === undefined) throw new Error("node games/moult/tools/plates.mjs <the painter's folder>");
const convert = (args, opts = {}) => execFileSync("convert", args, { maxBuffer: 1 << 28, ...opts });

/** The colour most of the picture's edge has, a channel at a time. */
function groundOf(file) {
  const w = 96;
  const h = 64;
  const px = convert([file, "-resize", `${w}x${h}!`, "-depth", "8", "rgb:-"]);
  const edge = [[], [], []];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 4 || x >= w - 4 || y < 4) for (const c of [0, 1, 2]) edge[c].push(px[(y * w + x) * 3 + c]);
  return edge.map((v) => v.sort((a, b) => a - b)[Math.floor(v.length * 0.6)]);
}

/** Makes a picture's own ground this colour, and the rest of it as much lighter. */
function groundTo(file, colour) {
  const gain = groundOf(file).map((g, c) => (colour[c] / Math.max(150, g)).toFixed(4));
  return [..."RGB"].flatMap((c, i) => ["-channel", c, "-evaluate", "multiply", gain[i]]).concat("+channel");
}

const MAKE = {
  card: (from, to) => convert([from, "-resize", "640x", ...groundTo(from, WHITE), "-quality", "80", to]),
  relic: (from, to) => convert([from, "-trim", "+repage", "-resize", "300x300", "-gravity", "center", "-background", "none", "-extent", "312x312", "-quality", "84", to]),
  page: (from, to) => convert([from, "-resize", "1920x", ...(RUNS_OUT.has(basename(to)) ? groundTo(from, CHALK) : []), "-quality", "80", to]),
};
MAKE.jar = MAKE.relic;
MAKE.scene = MAKE.event = MAKE.page;
MAKE.person = (from, to) => convert([from, "-trim", "+repage", "-resize", "x1100", "-quality", "84", to]);

const rows = [];
for (const kind of ["card", "relic", "jar", "page", "scene", "event", "person"]) {
  const dir = join(root, kind);
  mkdirSync(join(OUT, kind), { recursive: true });
  for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => /\.(webp|png)$/.test(x)).sort() : []) {
    const to = join(OUT, kind, f.replace(/\.\w+$/, ".webp"));
    if (!existsSync(to) || statSync(to).mtimeMs < statSync(join(dir, f)).mtimeMs) {
      MAKE[kind](join(dir, f), to);
      console.log(`${kind}/${f}`);
    }
  }
  for (const f of readdirSync(join(OUT, kind)).sort()) rows.push(`  "${kind}/${f.replace(/\.webp$/, "")}": new URL("./pictures/${kind}/${f}", import.meta.url).href,`);
}
writeFileSync(TABLE, `// Made by tools/plates.mjs from the painter's pictures. Do not edit.\n\n/** The pictures the pages draw, by the art table's key: \`card/<id>\`, \`relic/<id>\`, \`jar/<id>\`, \`page/<name>\`, \`scene/<id>\`, \`event/<id>\`, \`person/<id>\`. */\nexport const PLATES: Readonly<Record<string, string>> = {\n${rows.join("\n")}\n};\n`);
