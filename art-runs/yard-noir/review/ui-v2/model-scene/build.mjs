// Staging mocks for yard/notes/design-v2/model-scene.md. Builds one HTML page per
// scene spec from the finished B art and screenshots it with Chromium.
// Usage: node build.mjs <outDir>
import { chromium } from "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/node_modules/.pnpm/playwright-core@1.65.0/node_modules/playwright-core/index.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ART = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/final/B";
const manifest = JSON.parse(readFileSync(join(ART, "manifest.json"), "utf8"));
const glyph = JSON.parse(readFileSync(join(here, "glyphs.json"), "utf8"));
const outDir = process.argv[2];
mkdirSync(outDir, { recursive: true });

const W = 1440, TOP = 36, H = 810, FEET = manifest.stage.feet, PPU = manifest.stage.spritePxPerUnit;
const s = H / PPU;

// Intent and step glyphs not in the client yet, drawn for the mock only (24 by 24).
const extra = {
  fist: "M4 9.5Q4 7 6.5 7H18Q20.5 7 20.5 9.5V15.5Q20.5 21 15 21H9.5Q4 21 4 15.5z M3 6.5h4v4H3z",
  hook: "M8.6 22V8.5a5.4 5.4 0 0 1 10.8 0V11h-2.6V8.5a2.8 2.8 0 0 0-5.6 0V22z",
  bite: "M2 4h20l-3.3 6-3.3-6-3.4 6-3.3-6-3.4 6z M2 20h20l-3.3-6-3.3 6-3.4-6-3.3 6-3.4-6z",
  gun: "M1.5 6h18v4.5h-6.2l-1 3H9.6l1-3H8.2L6 21H1.8l2.4-10.5H1.5z",
  flame: "M12 1.5c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-3 1.6-4.6 2.6-6.4c.6 2 1.4 3 2.6 3.4C10.4 7.4 11 4 12 1.5z",
  link: "M9 15l6-6 M7.5 11.5l-2 2a3.5 3.5 0 0 0 5 5l2-2 M16.5 12.5l2-2a3.5 3.5 0 0 0-5-5l-2 2",
};
const svg = (d, size, color, stroke = false) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${d}" ${stroke ? `fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"` : `fill="${color}" fill-rule="evenodd"`}/></svg>`;
const sym = (k, size = 18, color = "#1d1a17") => svg(glyph[k], size, color);

const plateUrl = (id) => `file://${ART}/bg.case.${id}.webp`;
const charUrl = (id, pose) => `file://${ART}/char.${id}.${pose}.webp`;

/** A figure placed by the manifest: x is its mark, feet its floor line (fraction of the plate height). */
function figure({ id, pose = "idle", x, feet = FEET, scale = 1, mode = "fight", label = null }) {
  const c = manifest.characters[id];
  const k = s * scale;
  const w = c.canvas[0] * k, h = c.canvas[1] * k;
  const left = x * W - c.anchor * k;
  const top = TOP + feet * H - c.baseline * k;
  const filter = mode === "waiting" ? "brightness(0.32) saturate(0.3) contrast(1.1)" : mode === "lit" ? "brightness(0.75) saturate(0.6)" : "none";
  const shadow = mode === "fight" ? `<div class="floor" style="left:${x * W - 70 * scale}px;top:${TOP + feet * H - 10}px;width:${140 * scale}px"></div>` : "";
  return `${shadow}<img class="fig" src="${charUrl(id, pose)}" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px;filter:${filter}">` +
    (label ? `<div class="note" style="left:${x * W - 60}px;top:${top + h + 4}px">${label}</div>` : "");
}

/** A person with no art yet: a flat silhouette at a mark, drawn upstage. */
function newFigure({ x, feet = FEET - 0.03, scale = 0.85, label, crouch = false }) {
  const hgt = 0.42 * H * scale * (crouch ? 0.72 : 1), wid = hgt * 0.34;
  const left = x * W - wid / 2, top = TOP + feet * H - hgt;
  return `<svg class="fig sway" style="left:${left}px;top:${top}px" width="${wid}" height="${hgt}" viewBox="0 0 34 100" preserveAspectRatio="none">
    <ellipse cx="17" cy="9" rx="7" ry="8" fill="#7a6555"/><path d="M6 20Q17 15 28 20L31 62L27 100H7L3 62z" fill="#7a6555"/></svg>
    <div class="note" style="left:${x * W - 70}px;top:${TOP + feet * H + 6}px">${label}</div>`;
}

function intent(x, topY, glyphKey, num, extraHtml = "") {
  return `<div class="intent" style="left:${x * W - 34}px;top:${topY}px">${svg(extra[glyphKey] ?? glyph[glyphKey], 20, "#b3261e")}<b>${num}</b>${extraHtml}</div>`;
}
function enemyPlate(x, name, hp, max) {
  return `<div class="eplate" style="left:${x * W - 98}px"><div class="ename">${name}<span>${hp}/${max}</span></div><div class="bar"><i style="width:${(100 * hp) / max}%"></i></div><div class="sts"></div></div>`;
}

function stepCard(st) {
  const cls = st.state; // open | later | done
  const syms = st.syms ? st.syms.map((k) => sym(k, 17)).join('<span class="or">/</span>') : "";
  const head = st.head ? `<img class="head" src="${charUrl(st.head, "idle")}">` : "";
  const pips = st.count ? Array.from({ length: st.count }, (_, i) => `<i class="${i < (st.placed ?? 0) ? "on" : ""}"></i>`).join("") : "";
  const onfill = st.onfill ? `<span class="onfill">${st.onfill}</span>` : "";
  return `<div class="step ${cls}"><div class="sname">${st.name}</div><div class="srow">${head}${syms}${st.orHead ? `<span class="or">/</span><img class="head" src="${charUrl(st.orHead, "idle")}">` : ""}</div><div class="pips">${pips}</div>${onfill}</div>`;
}
function beatBox(b) {
  const joiner = b.order === "together" ? '<div class="join">‖</div>' : '<div class="join">›</div>';
  const cards = b.steps.map(stepCard).join(joiner);
  return `<div class="beat ${b.state}"><div class="cards">${cards}</div></div>`;
}

function page(spec) {
  const plate = `<div class="plate" style="background-image:url('${plateUrl(spec.plate)}');transform:${spec.mirror ? "scaleX(-1)" : "none"}"></div>`;
  const band = `<div class="band"><div class="cname">${spec.caseName}</div>${spec.beats.map(beatBox).join('<div class="bsep"></div>')}</div>`;
  const plaque = `<div class="plaque"><div class="pname">${spec.room}</div>${spec.roomIntent ?? ""}${(spec.toCome ?? [])
    .map((g) => `<div class="chip ${g.next ? "next" : ""}"><img src="${charUrl(g.id, "idle")}"><b>×${g.n}</b>${g.link ? svg(extra.link, 14, "#e9dcc2", true) : ""}</div>`)
    .join("")}</div>`;
  const augiePlate = `<div class="aplate"><div class="ename">AUGIE<span>${spec.hp}/70</span></div><div class="bar"><i style="width:${(100 * spec.hp) / 70}%"></i></div><div class="sts">${spec.augieStatuses ?? ""}</div></div>`;
  const line = spec.line ? `<div class="line" style="left:${spec.line.x * W}px;top:${spec.line.y}px">${spec.line.text}</div>` : "";
  const notes = (spec.notes ?? []).map((n) => `<div class="callout" style="left:${n.x}px;top:${n.y}px;width:${n.w ?? 260}px">${n.text}</div>`).join("");
  const hand = `<div class="hand">${Array.from({ length: 5 }, () => '<div class="card"></div>').join("")}<div class="endturn">END TURN</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;width:${W}px;height:900px;background:#14161c;overflow:hidden;font-family:"Helvetica Neue",Arial,sans-serif}
  .plate{position:absolute;left:0;top:${TOP}px;width:${W}px;height:${H}px;background-size:cover;background-position:center}
  .top{position:absolute;left:0;top:0;width:${W}px;height:${TOP}px;background:#1b2230;color:#e9dcc2;font:700 12px/36px "Helvetica Neue";letter-spacing:.06em;padding-left:14px}
  .fig{position:absolute}
  .floor{position:absolute;height:20px;border-radius:50%;background:rgba(0,0,0,.35)}
  .band{position:absolute;left:10px;top:${TOP + 6}px;display:flex;align-items:stretch;gap:8px}
  .cname{width:150px;color:#f1e6cf;font:800 21px/1.05 "Helvetica Neue";text-transform:uppercase;background:rgba(20,24,34,.9);padding:10px;border-radius:4px}
  .beat{display:flex;background:rgba(20,24,34,.9);padding:6px;border-radius:4px}
  .beat.done{opacity:.55}.beat.later{opacity:.5}
  .bsep{width:2px;background:#e9dcc2;opacity:.3;margin:8px 0}
  .cards{display:flex;align-items:center;gap:4px}
  .join{color:#e9dcc2;font:700 18px "Helvetica Neue";padding:0 2px}
  .step{width:150px;height:92px;border-radius:3px;padding:6px 8px;box-sizing:border-box;background:#3b4a63;color:#f1e6cf;position:relative}
  .step.open{background:#f3ead6;color:#1d1a17;outline:3px solid #e8b33a}
  .step.done{background:#2c3646;color:#9aa3b2}
  .step.done::after{content:"✓";position:absolute;right:8px;top:4px;font:800 18px "Helvetica Neue";color:#e8b33a}
  .sname{font:800 13px "Helvetica Neue";text-transform:uppercase;letter-spacing:.02em}
  .srow{display:flex;align-items:center;gap:3px;margin-top:8px;height:26px}
  .step:not(.open) svg path{fill:#f1e6cf}
  .or{opacity:.5;font-size:13px}
  .head{width:30px;height:30px;object-fit:cover;object-position:50% 2%;border-radius:50%;background:#2b2b2b}
  .pips{display:flex;gap:4px;margin-top:6px}.pips i{width:12px;height:12px;border:2px solid currentColor;border-radius:50%;display:block}.pips i.on{background:#b3261e;border-color:#b3261e}
  .onfill{position:absolute;right:6px;bottom:5px;font:700 11px "Helvetica Neue";opacity:.8}
  .plaque{position:absolute;left:390px;top:${TOP + 116}px;display:flex;align-items:center;gap:8px;background:rgba(20,24,34,.88);padding:5px 10px;border-radius:4px;color:#f1e6cf}
  .pname{font:800 13px "Helvetica Neue";text-transform:uppercase;margin-right:4px}
  .chip{display:flex;align-items:center;gap:3px;border:1px dashed #8a8f9c;border-radius:14px;padding:1px 8px 1px 2px;opacity:.6}
  .chip img{height:26px;filter:brightness(.25)}
  .chip.next{opacity:1;border:2px solid #e8b33a}
  .chip.next img{filter:brightness(.8)}
  .chip b{font:700 12px "Helvetica Neue"}
  .intent{position:absolute;display:flex;align-items:center;gap:4px;background:#f3ead6;border-radius:3px;padding:3px 8px;box-shadow:0 2px 0 rgba(0,0,0,.4)}
  .intent b{font:800 17px "Helvetica Neue";color:#1d1a17}
  .eplate,.aplate{position:absolute;top:${TOP + FEET * H + 18}px;width:196px;background:rgba(20,24,34,.88);border-radius:3px;padding:4px 6px;box-sizing:border-box}
  .aplate{left:40px;width:300px}
  .ename{display:flex;justify-content:space-between;color:#f1e6cf;font:800 11px "Helvetica Neue";text-transform:uppercase}
  .bar{height:7px;background:#3a1514;margin-top:3px}.bar i{display:block;height:100%;background:#d23b2e}
  .sts{display:flex;gap:4px;margin-top:4px;min-height:20px}
  .st{display:flex;align-items:center;gap:2px;background:#2b3444;border-radius:3px;padding:1px 5px;color:#f1e6cf;font:800 12px "Helvetica Neue"}
  .note{position:absolute;width:140px;text-align:center;font:italic 600 11px "Helvetica Neue";color:#ff7ad9;text-shadow:0 1px 2px #000}
  .callout{position:absolute;border:2px dashed #ff7ad9;background:rgba(30,10,30,.82);color:#ffd3f2;font:600 12px/1.35 "Helvetica Neue";padding:6px 8px;border-radius:4px}
  .line{position:absolute;max-width:300px;background:#fffaf0;color:#1d1a17;font:italic 600 15px "Georgia";padding:8px 12px;border-radius:12px;box-shadow:0 3px 0 rgba(0,0,0,.35)}
  .hand{position:absolute;left:0;top:${TOP + FEET * H + 70}px;width:${W}px;height:${900 - (TOP + FEET * H + 70)}px;background:#1b2230;display:flex;align-items:center;gap:12px;padding-left:260px;box-sizing:border-box}
  .card{width:140px;height:120px;background:#2c3646;border-radius:6px;opacity:.6}
  .endturn{margin-left:140px;color:#e8b33a;font:900 26px "Helvetica Neue";transform:rotate(-6deg)}
  </style></head><body>${plate}<div class="top">ACT 1 &nbsp; THE PRUITT GIRL &nbsp;&nbsp; DAY ■■■□□□□□□□□□ &nbsp;&nbsp; GOLD 99</div>
  ${spec.figures.join("")}${spec.intents.join("")}${spec.plates.join("")}${augiePlate}${band}${plaque}${line}${hand}${notes}</body></html>`;
}

const ragHead = "ragpicker";
const scenes = {
  "her-room-turn1": {
    plate: "somebodys_been_in_her_room", caseName: "Somebody's Been in Her Room", hp: 70, room: "Dot's Room",
    roomIntent: "", toCome: [{ id: "ragpicker", n: 1, next: true }, { id: "ragpicker", n: 2 }],
    beats: [
      { state: "open", order: "together", steps: [
        { state: "open", name: "Who sent you", syms: ["lips", "boot"], count: 1 },
        { state: "open", name: "The loose floorboard", syms: ["lens", "book"], count: 2 },
      ] },
      { state: "later", order: "inOrder", steps: [{ state: "later", name: "Down the stairs", syms: ["boot", "key"], count: 3 }] },
    ],
    figures: [
      newFigure({ x: 0.055, label: "the landlady (new figure), in the doorway, swaying" }),
      figure({ id: "augie", pose: "lips", x: 0.25 }),
      figure({ id: "ragpicker", x: 0.66 }),
      figure({ id: "ragpicker", x: 0.9, feet: FEET - 0.03, scale: 0.85, mode: "lit" }),
    ],
    intents: [intent(0.66, 300, "hook", "5")],
    plates: [enemyPlate(0.66, "Ragpicker", 14, 14)],
    notes: [
      { x: 1160, y: 560, w: 250, text: "Waiting at the window, lit: the room's intent says he comes in at the end of this enemy turn. No bar, not targetable." },
      { x: 640, y: 205, w: 330, text: "No turn track. The plaque shows who is still to come: one at the window (next, lit) and two more, dim. Never when." },
      { x: 160, y: 205, w: 290, text: "Beat 1 steps are open together (‖). The landlady's talk was the opening line, not a step." },
    ],
  },
  "wine-cellar-beat2": {
    plate: "wine_cellar", caseName: "Down in the Wine Cellar", hp: 68, room: "The Cellar",
    roomIntent: `<div class="chip next"><img src="${charUrl("sewer_rat", "idle")}"><b>×2</b></div>`, toCome: [{ id: "sewer_rat", n: 1 }],
    beats: [
      { state: "done", order: "inOrder", steps: [
        { state: "done", name: "Calm her", syms: ["lips"], count: 1, placed: 1 },
        { state: "done", name: "Find the bottle", syms: ["lens", "book"], count: 2, placed: 2 },
      ] },
      { state: "open", order: "inOrder", steps: [
        { state: "open", name: "The locked door", syms: ["key"], count: 2, placed: 2 },
        { state: "later", name: "Get her out", syms: ["boot", "lips"], count: 1 },
      ] },
    ],
    figures: [
      newFigure({ x: 0.36, label: "Bridget (new figure), following him" }),
      figure({ id: "augie", pose: "key", x: 0.52, feet: 0.6, scale: 0.8 }),
      figure({ id: "sewer_rat", x: 0.66 }),
      figure({ id: "sewer_rat", x: 0.79 }),
      figure({ id: "sewer_rat", x: 0.92 }),
    ],
    intents: [intent(0.66, 520, "bite", "1"), intent(0.79, 520, "bite", "2"), intent(0.92, 520, "bite", "2")],
    plates: [enemyPlate(0.66, "Sewer Rat", 5, 5), enemyPlate(0.79, "Sewer Rat", 5, 5), enemyPlate(0.92, "Sewer Rat", 5, 5)],
    notes: [
      { x: 560, y: 250, w: 300, text: "Beat 2 holds the picture and moves the people: Augie on the top step in the key pose, Bridget at the stair foot." },
      { x: 1120, y: 205, w: 290, text: "Plaque: two rats come up the drain this enemy turn (lit). The dim chip is the Big One: around turn 5, or at once if no rat is left." },
    ],
  },
  "big-sal-beat1": {
    plate: "big_sals_back_office", caseName: "Big Sal's Back Office", hp: 61, room: "The Back Office",
    toCome: [{ id: "big_sal", n: 1, link: true }],
    beats: [
      { state: "open", order: "inOrder", steps: [{ state: "open", name: "Talk terms", syms: ["lips", "key"], orHead: "goon", count: 3, placed: 2 }] },
      { state: "later", order: "together", steps: [
        { state: "later", name: "Defeat Big Sal", head: "big_sal" },
        { state: "later", name: "The ledger", syms: ["lens", "book"], count: 3 },
      ] },
    ],
    figures: [
      figure({ id: "big_sal", x: 0.5, feet: FEET - 0.07, scale: 0.85, mode: "lit" }),
      `<div style="position:absolute;left:${0.27 * W}px;top:${TOP + 0.585 * H}px;width:${0.455 * W}px;height:${0.29 * H}px;background-image:url('${plateUrl("big_sals_back_office")}');background-size:${W}px ${H}px;background-position:-${0.27 * W}px -${0.585 * H}px"></div>`,
      figure({ id: "augie", pose: "lips", x: 0.22 }),
      figure({ id: "goon", x: 0.77 }),
      figure({ id: "goon", x: 0.92 }),
    ],
    intents: [intent(0.77, 330, "fist", "5"), intent(0.92, 330, "fist", "2", '<span class="st" style="background:#b3261e">EXP 2</span>')],
    plates: [enemyPlate(0.77, "Goon", 14, 14), enemyPlate(0.92, "Goon", 14, 14)],
    augieStatuses: '<span class="st">EXP 1</span>',
    line: null,
    notes: [
      { x: 560, y: 205, w: 300, text: "Sal waits behind his desk: in the picture, lit, no bar, not a target. The desk is a cut of the plate drawn over him. He comes in when Talk terms fills, or when both boys are down." },
      { x: 40, y: 640, w: 300, text: "Talk terms: lips or key, or beat his boys (the Goon head). Beat 2 opens Defeat Big Sal and the ledger together (‖)." },
    ],
  },
  "ledger-cage-beat2": {
    plate: "the_ledger_cage", mirror: true, caseName: "The Ledger Cage", hp: 44, room: "The Ragman's Loft",
    toCome: [{ id: "ragpicker", n: 2, link: true }],
    beats: [
      { state: "done", order: "inOrder", steps: [{ state: "done", name: "Read the debts", syms: ["lips", "book"], count: 3, placed: 3 }] },
      { state: "open", order: "together", steps: [
        { state: "open", name: "Defeat the Ragman", head: "ragman" },
        { state: "open", name: "The wire cage", syms: ["key", "boot"], count: 3, placed: 1 },
      ] },
      { state: "later", order: "inOrder", steps: [
        { state: "later", name: "Dot's page", syms: ["lens", "book"], count: 3 },
        { state: "later", name: "Out the rag chute", syms: ["boot", "key"], count: 3 },
      ] },
    ],
    figures: [figure({ id: "augie", pose: "key", x: 0.26 }), figure({ id: "ragman", x: 0.72 })],
    intents: [intent(0.72, 300, "hook", "10")],
    plates: [enemyPlate(0.72, "The Ragman", 96, 140)],
    line: { x: 0.56, y: 250, text: "“Every name in there owes me.”" },
    notes: [
      { x: 470, y: 600, w: 320, text: "Reverse shot: the plate mirrored, so the wire cage is on Augie's side. He works the padlock (key pose) while the Ragman fights him." },
      { x: 1080, y: 205, w: 330, text: "Plaque: his pickers (×2) are linked to the Defeat step. They come up the ladder when he falls." },
    ],
  },
};

const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: 900 } });
for (const [name, spec] of Object.entries(scenes)) {
  const html = page(spec);
  const htmlPath = join(outDir, `${name}.html`);
  writeFileSync(htmlPath, html);
  await pg.goto(`file://${htmlPath}`);
  await pg.waitForLoadState("networkidle");
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: join(outDir, `${name}.png`) });
  console.log("wrote", name);
}
await browser.close();
