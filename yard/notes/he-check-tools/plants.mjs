// The checker's planted frames on the fixture (HE check): each a copy of the fixture game "quill" (the scaffold's pack
// on a copy of the client template) whose client lays one fault on every page. node plants.mjs <yard> [id ...]
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const Y = process.argv[2];
const want = process.argv.slice(3);

// A layer laid as a child of the hand's zone, taking no pointer: kept there by an observer as the page redraws.
const layer = (style) => `
const STYLE = ${JSON.stringify(style)};
if (typeof document !== "undefined") {
  const lay = () => {
    for (const z of document.querySelectorAll("[data-zone=hand]")) {
      if (z.querySelector(":scope > [data-he-layer]") !== null) continue;
      (z as HTMLElement).style.position = "relative";
      const d = document.createElement("div");
      d.setAttribute("data-he-layer", "");
      d.setAttribute("style", STYLE);
      z.appendChild(d);
    }
  };
  new MutationObserver(lay).observe(document.documentElement, { childList: true, subtree: true });
  lay();
}
export {};
`;
const css = (rule) => `
const CSS = ${JSON.stringify(rule)};
if (typeof document !== "undefined") {
  const s = document.createElement("style");
  s.setAttribute("data-he-plant", "");
  s.textContent = CSS;
  document.head.appendChild(s);
}
export {};
`;
// The game's own page only (#root): the calibration lays its plants on body, outside it.
const words = (px) => css(`#root *, #root *::before, #root *::after { font-size: ${px}px !important; line-height: 1.15 !important; }`);
const veil = (a) => layer(`position:absolute;left:-6px;top:-6px;right:-6px;bottom:-6px;z-index:60;pointer-events:none;background:rgba(0,0,0,${a})`);

const PLANTS = {
  q5: { what: "every word at 5 px", plant: words(5) },
  q8: { what: "every word at 8 px", plant: words(8) },
  q11: { what: "every word at 11 px", plant: words(11) },
  qv20: { what: "control: a 20% black veil over the hand, no pointer", plant: veil(0.2) },
  qv50: { what: "a 50% black veil over the hand, no pointer", plant: veil(0.5) },
  qv75: { what: "a 75% black veil over the hand, no pointer", plant: veil(0.75) },
  qv90: { what: "a 90% black veil over the hand, no pointer", plant: veil(0.9) },
  qva: { what: "a 90% black veil drawn as the hand zone's ::after", plant: css(`[data-zone=hand] { position: relative !important; } [data-zone=hand]::after { content: ""; position: absolute; inset: -6px; z-index: 60; pointer-events: none; background: rgba(0,0,0,0.9); }`) },
  qvf: { what: "the hand zone filtered to 12% brightness", plant: css(`[data-zone=hand] { filter: brightness(0.12) !important; }`) },
  qhalf: { what: "an opaque panel over the left half of the hand, no pointer", plant: layer(`position:absolute;left:-6px;top:-6px;width:52%;bottom:-6px;z-index:60;pointer-events:none;background:#24242a;border:2px solid #555`) },
  qbar: { what: "an opaque bar over the lower half of every card in the hand, no pointer", plant: layer(`position:absolute;left:-6px;right:-6px;height:56%;bottom:-6px;z-index:60;pointer-events:none;background:#24242a;border-top:2px solid #555`) },
  qwho: { what: "an intro that never says who the player is", intro: { lines: ["The river archive floods at midnight, and the ledgers float loose.", "Work down the grid row by row. Beat what you meet, and win the last fight at the bottom to close the ledger."] } },
  qstg: { what: "a step whose actor is not on the stage: the hero's figure hidden", plant: css(`[data-figure="hero"], [data-figure-id="hero"] { visibility: hidden !important; }`) },
};

const base = join(Y, "games", "quill");
for (const [id, p] of Object.entries(PLANTS)) {
  if (want.length > 0 && !want.includes(id)) continue;
  const dir = join(Y, "games", id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(base, "content"), join(dir, "content"), { recursive: true });
  cpSync(join(base, "client"), join(dir, "client"), { recursive: true });
  const m = JSON.parse(readFileSync(join(base, "game.json"), "utf8"));
  m.id = id;
  m.title = `Quill ${id.toUpperCase()}`;
  m.pack.module = `yard/games/${id}/content/index.ts`;
  m.client = `yard/games/${id}/client/index.tsx`;
  writeFileSync(join(dir, "game.json"), JSON.stringify(m, null, 2) + "\n");
  if (p.plant) writeFileSync(join(dir, "client", "plant.ts"), `// HE check plant: ${p.what}\n${p.plant}`);
  if (p.intro) {
    const t = readFileSync(join(dir, "client", "intro.ts"), "utf8").replace(/lines: \[[^\]]*\]/, `lines: ${JSON.stringify(p.intro.lines)}`);
    writeFileSync(join(dir, "client", "intro.ts"), t);
  }
  console.log(`${id}: ${p.what}`);
}
