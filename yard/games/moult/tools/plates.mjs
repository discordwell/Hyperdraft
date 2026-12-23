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
/** The card's white, and the paper of a picture that runs out into its page (client/skin.tsx INK.flake, INK.vellum). */
const WHITE = [251, 252, 249];
const VELLUM = [236, 233, 226];
/** The pages painted narrower than a window, with bare paper at the left: carried on to that side until they fill one. */
const RUNS_OUT = new Set(["title.webp"]);

const [root] = process.argv.slice(2);
if (root === undefined) throw new Error("node games/moult/tools/plates.mjs <the painter's folder>");
const convert = (args, opts = {}) => execFileSync("convert", args, { maxBuffer: 1 << 28, ...opts });

/** A picture's pixels at another size, red, green and blue in turn. */
const pixels = (file, w, h) => convert([file, "-resize", `${w}x${h}!`, "-depth", "8", "rgb:-"]);

/** The colour most of the picture's edge has, a channel at a time. */
function groundOf(file, share = 0.6) {
  const w = 96;
  const h = 64;
  const px = pixels(file, w, h);
  const edge = [[], [], []];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 4 || x >= w - 4 || y < 4) for (const c of [0, 1, 2]) edge[c].push(px[(y * w + x) * 3 + c]);
  return edge.map((v) => v.sort((a, b) => a - b)[Math.floor(v.length * share)]);
}

/** The painter's paper as most of his cards have it, for a picture whose edge shows too little of it to measure. */
const PAPER = [231, 221, 203];
/** A card's paper: the bright end of its edge, or the usual where that is no paper. */
function paperOf(file) {
  const ground = groundOf(file, 0.75);
  const [r, g, b] = ground;
  return r > 205 && r >= g && g >= b && r - b < 60 ? ground : PAPER;
}

/** Makes a picture's own ground this colour, and the rest of it as much lighter. */
function groundTo(file, colour, ground = groundOf(file)) {
  const gain = ground.map((g, c) => (colour[c] / Math.max(150, g)).toFixed(4));
  return [..."RGB"].flatMap((c, i) => ["-channel", c, "-evaluate", "multiply", gain[i]]).concat("+channel");
}

/** How much bare paper a card's picture has at its left and at its right, in shares of its width: cut off, so that what is painted stands as large as it can; never more than a tenth a side. */
function bare(file) {
  const w = 200, h = 133, px = pixels(file, w, h), paper = paperOf(file);
  const blank = (x) => { let marked = 0; for (let y = 0; y < h; y++) if ([0, 1, 2].some((c) => paper[c] - px[(y * w + x) * 3 + c] > 30)) marked++; return marked < 3; };
  let left = 0, right = 0;
  while (left < w / 10 && blank(left)) left++;
  while (right < w / 10 && blank(w - 1 - right)) right++;
  return [Math.max(0, left - 2) / w, Math.max(0, right - 2) / w];
}
function card(from, to) {
  const [w, h] = convert([from, "-format", "%w %h", "info:"]).toString().split(" ").map(Number), [left, right] = bare(from);
  const wide = Math.round(w * (1 - left - right));
  convert([from, "-crop", `${wide}x${h}+${Math.round(w * left)}+0`, "+repage", "-resize", "640x", ...groundTo(from, WHITE, paperOf(from)), "-quality", "80", to]);
}

/** The paper of the picture's own upper left, laid to the left of it and run into it, until the whole is 1728 by 934. */
function carriedOn(from, to) {
  const [w, h] = convert([from, "-format", "%w %h", "info:"]).toString().split(" ").map(Number);
  const wide = Math.round((h * 1728) / 934);
  const more = wide - w;
  const into = Math.round(w * 0.11);
  const patch = `${Math.round(w * 0.31)}x${Math.round(h * 0.84)}+${Math.round(w * 0.09)}+${Math.round(h * 0.02)}`;
  const px = convert([from, "-crop", patch, "+repage", "-resize", "1x1!", "-depth", "8", "rgb:-"]);
  convert(["-size", `${wide}x${h}`, "xc:white",
    "(", from, "-crop", patch, "+repage", "-resize", `${more + into}x${h}!`, ")", "-geometry", "+0+0", "-composite",
    "(", from, "(", "-size", `${h}x${into}`, "gradient:black-white", "-rotate", "-90", "-background", "white", "-gravity", "west", "-extent", `${w}x${h}`, ")", "-alpha", "off", "-compose", "CopyOpacity", "-composite", ")",
    "-gravity", "northwest", "-compose", "over", "-geometry", `+${more}+0`, "-composite", ...groundTo(from, VELLUM, [...px]), "-quality", "82", to]);
}

const MAKE = {
  card,
  relic: (from, to) => convert([from, "-trim", "+repage", "-resize", "300x300", "-gravity", "center", "-background", "none", "-extent", "312x312", "-quality", "84", to]),
  page: (from, to) => (RUNS_OUT.has(basename(to)) ? carriedOn(from, to) : convert([from, "-resize", "1920x>", "-quality", "80", to])),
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
