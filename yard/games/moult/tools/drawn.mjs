// The cards nobody has painted yet: she as the pen has her (tools/figures.mjs, penned), in the pose of that card, bare
// vellum within her lines. A shell she has shed is painted, as in the fights. Which pose, and what of it is in the
// window: drawn.json, one or two figures a card, [pose, the point of it in the middle, its height in windows, where that
// point lies in the window, "turned"]. Once the painter sends a card it is left alone here.
//
//   node games/moult/tools/drawn.mjs            and then plates.mjs, which writes the table
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CLIENT = join(dirname(fileURLToPath(import.meta.url)), "../client"), FIGURES = join(CLIENT, "pictures/book"), OUT = join(CLIENT, "pages/pictures/card");
const VELLUM = "#efe0c4", INK = "#4a382b", W = 720, H = 488;
/** A card shows its picture's whole width, and of its height this much, from here: where it has many words, no more. */
const SEEN = 385, FROM = 22;
const run = (args) => execFileSync("convert", args, { maxBuffer: 1 << 28 });
const sizeOf = (file) => run([file, "-format", "%w %h", "info:"]).toString().split(" ").map(Number);

/** One figure as it is drawn here: its own picture where that is a drawing, a shell or a beast, else the pen's lines on vellum. */
function figure(name) {
  const own = (n) => join(FIGURES, `${n}.webp`);
  if (name.includes("/")) return { file: own(name), args: [own(name)] };
  if (name === "stand" || name === "fallen") return { file: own(`cast/${name}`), args: [own(`cast/${name}`)] };
  if (/^soft|^(out|free)$/.test(name)) return { file: own(`hero/${name}`), args: [own(`hero/${name}`)] };
  // The stage has her great arm apart from her as she stands; the pages have her whole.
  const file = name === "idle" ? join(CLIENT, "pages/pictures/page/her.webp") : own(`hero/${name}`);
  return { file, args: ["(", file, "-fill", VELLUM, "-colorize", "100", ")", "(", own(`hero/${name}.pen`), "-resize", `${sizeOf(file).join("x")}!`, "-colorspace", "gray", "-negate", "-level", "0%,70%", "-background", INK, "-alpha", "shape", ")", "-compose", "over", "-composite"] };
}

const painted = new Set(/PAINTED[^[]*\[([^\]]*)\]/.exec(readFileSync(join(CLIENT, "pages/pictures.ts"), "utf8"))[1].match(/[\w/-]+(?=")/g));
for (const [card, figures] of Object.entries(JSON.parse(readFileSync(new URL("./drawn.json", import.meta.url), "utf8")))) {
  if (painted.has(`card/${card}`)) continue;
  const args = ["-size", `${W}x${H}`, "xc:none"];
  for (const [name, px, py, high, [x, y] = [0.5, 0.5], turned] of figures) {
    const { file, args: one } = figure(name), [w, h] = sizeOf(file), k = (high * SEEN) / h, at = turned === undefined ? px : 1 - px;
    const left = Math.round(x * W - at * w * k), top = Math.round(FROM + y * SEEN - py * h * k), sign = (n) => (n < 0 ? `${n}` : `+${n}`);
    args.push("(", ...one, ...(turned === undefined ? [] : ["-flop"]), "-resize", `x${Math.round(high * SEEN)}`, ")", "-geometry", `${sign(left)}${sign(top)}`, "-compose", "over", "-composite");
  }
  run([...args, "-quality", "84", join(OUT, `${card}.webp`)]);
}
