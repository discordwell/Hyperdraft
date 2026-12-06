// The "glyphs" design's mock encounter screens (yard/notes/design-v2/ui-glyphs.md): static HTML and SVG drawn from
// the specs in mocks.mjs with the real finished art (art-runs/yard-noir/final/B) by file path, photographed with
// Playwright at 1440 by 900 and 1024 by 768. Then, per mock:
//   - the words on it at rest, counted as tools/count-words.mjs counts today's screen (every visible text node
//     except a card's own rules text, [data-fit-text]; an open tooltip, [data-tip], is left out), into mock-words.json;
//   - a second photograph with the art hidden (tools/ui-only-*.png), which tools/palette.py measures by hue;
//   - for M4, a side-by-side with today's B-encounter-1440x900.png.
//
//   node art-runs/yard-noir/review/ui-v2/glyphs/tools/build.mjs

import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GLYPHS, HAT, PAL, SYMBOLS } from "./glyphs.mjs";
import { MOCKS } from "./mocks.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, "..");
const ROOT = resolve(HERE, "../../../../../..");
const require = createRequire(resolve(ROOT, "yard/packages/client/package.json"));
const { chromium } = require("@playwright/test");

const ART = "../../../final/B";
const FONTS = "../../../../../yard/packages/client/dist/assets";
const MAN = JSON.parse(readFileSync(resolve(OUT, "../../../final/B/manifest.json"), "utf8"));
const HEADS = JSON.parse(readFileSync(resolve(HERE, "heads.json"), "utf8"));

const SIZES = {
  "1440x900": { W: 1440, H: 900, bar: 36, bgTop: -74, handTop: 662, k: 1, card: { w: 146, h: 205, y: 682, x0: 262, step: 164 }, clipX: 1086 },
  "1024x768": { W: 1024, H: 768, bar: 30, bgTop: -4, handTop: 560, k: 0.84, card: { w: 112, h: 182, y: 574, x0: 160, step: 122 }, clipX: 770 },
};

// ---------------------------------------------------------------------------------------------------------------
// Small parts

const svgIcon = (svg, px, color, off = 1.6) =>
  `<svg class="g" width="${px}" height="${px}" viewBox="-1 -1 26 26" aria-hidden="true"><g style="color:${PAL.CHARCOAL}" transform="translate(${off} ${off})">${svg}</g><g style="color:${color}">${svg}</g></svg>`;
const glyph = (id, px, color, off) => svgIcon(id === "hat" ? HAT : (GLYPHS[id]?.svg ?? SYMBOLS[id]), px, color, off);

/** A round crop of a figure's head (heads.json), for arrival chips, Defeat tiles and on-fill tabs. */
function head(kind, d, opts = {}) {
  const ch = MAN.characters[kind];
  const [cx, cy, r] = HEADS[kind];
  const s = d / (2 * r);
  const file = `${ART}/char.${ch.shows ?? kind}.idle.webp`;
  const ring = opts.ring ?? PAL.INK;
  return `<span class="head" style="width:${d}px;height:${d}px;border-color:${ring};background-image:url(${file});background-size:${(ch.canvas[0] * s).toFixed(1)}px ${(ch.canvas[1] * s).toFixed(1)}px;background-position:${(-(cx * s - d / 2)).toFixed(1)}px ${(-(cy * s - d / 2)).toFixed(1)}px${opts.dim ? ";filter:grayscale(.6) brightness(.8)" : ""}"></span>`;
}

const STATUS_KIND = { exposed: "debuff", shaken: "debuff", bleeding: "debuff", grit: "buff", block: "buff" };

/** A status chip under a character: the glyph and its count (or a chance). */
function stat(id, n, k, extra = "") {
  const kind = id === "drunk" ? (n > 2 ? "drunk billed" : "drunk") : id === "miss" || id === "dead" ? "debuff pct" : STATUS_KIND[id];
  const color = kind.startsWith("debuff") ? PAL.RED : kind.startsWith("drunk") ? PAL.DEEP_RED : PAL.CREAM;
  const num = id === "miss" || id === "dead" ? `${n}<small>%</small>` : `${n}`;
  return `<span class="stat ${kind}" data-status="${id}" ${extra}>${glyph(id, Math.round(21 * k), color, 1.3)}<b>${num}</b></span>`;
}

/**
 * Drunk under the third drinking design (BRIEF 5.3): one chip, the glass and the drinks in you, and while either
 * chance is above zero both chances the next turn's draw rolls: swing wide (each Attack misses) and dead symbols.
 */
function drunkChip(n, bill, k) {
  const parts = bill.map(([s, pct]) => `<i class="sep"></i>${glyph(s, Math.round(19 * k), PAL.RED, 1.2)}<b>${pct}<small>%</small></b>`).join("");
  return `<span class="stat drunk${bill.length > 0 ? " billed" : ""}" data-status="drunk">${glyph("drunk", Math.round(21 * k), PAL.DEEP_RED, 1.3)}<b>${n}</b>${parts}</span>`;
}

// ---------------------------------------------------------------------------------------------------------------
// Intents: a chip per part, coloured by whom it touches (red: you; slate: itself; paper: who arrives; yellow: the case)

function part(p, k) {
  const big = Math.round(28 * k);
  switch (p.k) {
    case "hit": {
      const mult = p.hits > 1 ? `<span class="mult">${p.hits}×</span>` : "";
      const riders = (p.riders ?? []).map(([s, n]) => stat(s, n, k * 1.18, 'data-rider="true"')).join("");
      const bythen = p.byThen ? `<span class="bythen">${glyph(p.byThen, Math.round(13 * k), PAL.CREAM, 1)}</span>` : "";
      return `<span class="chip harm">${glyph(p.w, big, PAL.CREAM)}${mult}<b>${p.n}</b>${bythen}</span>${riders}`;
    }
    case "harm":
      return `<span class="chip harm">${glyph(p.el, big, PAL.CREAM)}<b>${p.n}</b></span>`;
    case "status":
      return stat(p.s, p.n, k * 1.15, 'data-rider="true"');
    case "self":
      return `<span class="chip self">${p.parts.map(([g, n]) => `${glyph(g, big, PAL.CREAM)}<b>${n}</b>`).join('<i class="sep"></i>')}</span>`;
    case "arrive": {
      const pips = p.upTo ? `<span class="pips">${Array.from({ length: p.upTo }, (_, i) => glyph("hat", Math.round(15 * k), p.inert ? (i < p.onBoard ? PAL.CREAM : `${PAL.CREAM}55`) : i < p.onBoard ? PAL.INK : `${PAL.INK}55`, 0.8)).join("")}</span>` : "";
      return `<span class="chip board${p.inert ? " inert" : ""}">${glyph("arrive", big, p.inert ? PAL.CREAM : PAL.INK)}${head(p.kind, Math.round(32 * k))}<b>${p.n}</b>${pips}</span>`;
    }
    case "flee":
      return `<span class="chip case">${glyph("flee", big, PAL.SLATE_DARK)}</span>`;
    case "junk":
      return `<span class="chip harm">${glyph("junk", big, PAL.CREAM)}<b>${p.n ?? 1}</b></span>`;
    case "advance":
      return `<span class="chip case">${glyph("advance", big, PAL.SLATE_DARK)}<b>${p.n}</b></span>`;
    case "rewrite":
      return `<span class="chip case">${glyph("rewrite", big, PAL.SLATE_DARK)}<b>${p.step}</b></span>`;
    case "pour":
      return `<span class="chip harm">${glyph("drunk", big, PAL.CREAM)}<b>+${p.n}</b></span>`;
    case "hesitate":
      return `<span class="chip idle">${glyph("hesitate", big, PAL.CREAM)}</span>`;
    default:
      throw new Error(`unknown part ${p.k}`);
  }
}
const intent = (parts, k) => `<span class="intent">${parts.map((p) => part(p, k)).join("")}</span>`;

// ---------------------------------------------------------------------------------------------------------------
// The stage

function figure(L, kind, pose, x, opts = {}) {
  const ch = MAN.characters[kind];
  const bgH = (L.W * 941) / 1672;
  const s = (bgH / MAN.stage.spritePxPerUnit) * (opts.scale ?? 1);
  const feet = L.bgTop + MAN.stage.feet * bgH - (opts.lift ?? 0) * L.k;
  const w = ch.canvas[0] * s;
  const h = ch.canvas[1] * s;
  const left = x - ch.anchor * s;
  const top = feet - ch.baseline * s;
  const file = `${ART}/char.${ch.shows ?? kind}.${pose}.webp`;
  const cls = opts.cls ?? "fig";
  const html = `<img class="${cls}" src="${file}" style="left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px${opts.flip ? ";transform:scaleX(-1)" : ""}" alt="">`;
  const hd = HEADS[kind];
  const headX = hd ? left + hd[0] * s : x;
  const headR = hd ? hd[2] * s : 30;
  const headTop = hd ? top + (hd[1] - hd[2]) * s : feet - ch.height * bgH * (opts.scale ?? 1);
  return { html, headTop, headX, headR, feet, x };
}

function hpBar(hp, max, w, k, opts = {}) {
  const cut = opts.cutTo ?? hp;
  const block = opts.block ? `<span class="stat buff onbar">${glyph("block", Math.round(18 * k), PAL.CREAM, 1.3)}<b>${opts.block}</b></span>` : "";
  return `<span class="hp" style="width:${w}px">${block}<span class="hpn">${hp}<small>/${max}</small></span><span class="bar"><i style="width:${((100 * cut) / max).toFixed(1)}%"></i>${cut < hp ? `<u style="left:${((100 * cut) / max).toFixed(1)}%;width:${((100 * (hp - cut)) / max).toFixed(1)}%"></u>` : ""}</span>${opts.tag ?? ""}</span>`;
}

function incomingTag(a, k) {
  if (a.incoming.total === 0) return "";
  if (a.incoming.afterBlock === 0) return `<span class="chip blocked">${glyph("block", Math.round(18 * k), PAL.CREAM, 1.2)}${glyph("check", Math.round(14 * k), PAL.YELLOW, 1)}</span>`;
  return `<span class="chip harm loss">${glyph("heart", Math.round(18 * k), PAL.CREAM, 1.2)}<b>−${a.incoming.afterBlock}</b>${a.incoming.more ? "<sup>?</sup>" : ""}</span>`;
}

// ---------------------------------------------------------------------------------------------------------------
// The case band: lanes of tiles. Tiles in a lane go in order (chevrons); lanes are open together (a bracket to the
// closed folder).

function symTile(st, k) {
  const g = Math.round(22 * k);
  const color = st.state === "now" ? PAL.INK : st.state === "done" ? `${PAL.SLATE_DARK}88` : PAL.CREAM;
  const syms = st.sym.map((s) => glyph(s, g, color, 1.2)).join(`<i class="slash" style="background:${color}"></i>`);
  const pips = Array.from({ length: st.n }, (_, i) => `<i class="pip${i < (st.placed ?? 0) ? " on" : ""}"></i>`).join("");
  return `<span class="syms">${syms}</span><span class="pips">${pips}</span>`;
}

function koTile(st, k) {
  const color = st.state === "now" ? PAL.RED : st.state === "done" ? `${PAL.SLATE_DARK}88` : PAL.CREAM;
  const who = st.ko === "all"
    ? `<span class="hats">${Array.from({ length: st.hats }, () => glyph("hat", Math.round(15 * k), st.state === "now" ? PAL.CREAM : PAL.INK, 0.8)).join("")}</span>`
    : head(st.ko, Math.round(28 * k), { ring: st.state === "now" ? PAL.INK : PAL.CREAM });
  return `<span class="ko">${glyph("ko", Math.round(40 * k), color, 1.6)}<span class="who">${who}</span></span>`;
}

function tile(st, i, k) {
  let body;
  let wide = false;
  if (st.or) {
    wide = true;
    body = `<span class="half">${koTile({ ...st.or[0], state: st.state }, k)}</span><i class="orline"></i><span class="half">${symTile({ ...st.or[1], state: st.state }, k)}</span>`;
  } else if (st.ko) body = koTile(st, k);
  else if (st.survive) body = `<span class="syms">${glyph("survive", Math.round(22 * k), st.state === "now" ? PAL.INK : st.state === "done" ? `${PAL.SLATE_DARK}88` : PAL.CREAM, 1.2)}</span><span class="pips">${Array.from({ length: st.survive }, (_, j) => `<i class="pip${j < (st.placed ?? 0) ? " on" : ""}"></i>`).join("")}</span>`;
  else body = symTile(st, k);
  const stamp = st.state === "done" ? `<span class="stamp">${glyph("check", Math.round(34 * k), PAL.SLATE_DARK, 1.4)}</span>` : "";
  if (st.state === "done") body = "";
  const tab = st.onFill ? `<span class="fill-tab">${st.onFill.map((p) => (p.k === "flee" ? glyph("flee", Math.round(15 * k), PAL.INK, 1) + head(p.kind, Math.round(17 * k)) + (p.all ? `<span class="allhats">${glyph("hat", Math.round(12 * k), PAL.INK, 0.6)}${glyph("hat", Math.round(12 * k), PAL.INK, 0.6)}</span>` : "") : glyph("rewrite", Math.round(15 * k), PAL.INK, 1) + head(p.kind, Math.round(17 * k)))).join('<i class="sep"></i>')}</span>` : "";
  return `<span class="tile ${st.state}${wide ? " wide" : ""}" data-step="${i + 1}"${st.tipId ? ` id="${st.tipId}"` : ""}><span class="idx">${i + 1}</span>${body}${stamp}${tab}</span>`;
}

const chevron = (k) => `<span class="chev">${svgIcon('<path fill="currentColor" d="M7 4l9 8-9 8z"/>', Math.round(16 * k), PAL.CREAM, 1.2)}</span>`;

function band(spec, k) {
  let n = 0;
  const lanes = spec.lanes.map((lane) => `<span class="lane">${lane.map((st) => tile(st, n++, k)).join(chevron(k))}</span>`);
  if (spec.lanes.length === 1) return `<div class="band" data-region="case">${lanes[0]}</div>`;
  return `<div class="band" data-region="case"><span class="lanes">${lanes.join("")}</span><span class="bracket"></span><span class="tile wait closed">${glyph("closed", Math.round(26 * k), PAL.CREAM, 1.4)}</span></div>`;
}

function optional(o, k) {
  return `<div class="optional" data-region="optional"><span class="tile opt"><span class="syms">${o.sym.map((s) => glyph(s, Math.round(22 * k), PAL.CREAM, 1.2)).join("")}</span><span class="pips">${Array.from({ length: o.n }, () => `<i class="pip"></i>`).join("")}</span></span><span class="reward">${glyph(o.reward, Math.round(20 * k), PAL.YELLOW, 1.2)}<b>+${o.amount}</b></span><button class="first" aria-label="Fill the optional step first (O)">${glyph("first", Math.round(18 * k), PAL.CREAM, 1.2)}</button></div>`;
}

// ---------------------------------------------------------------------------------------------------------------
// The table: hand, energy, piles, the spend clip, END TURN

function card(c, x, L, slot) {
  const { w, h, y } = L.card;
  const k = L.k;
  const band = c.type === "attack" ? PAL.RED : PAL.SLATE;
  const syms = c.symbols.map((s) => glyph(s, Math.round(18 * k), c.dead ? `${PAL.CREAM}55` : PAL.CREAM, 1)).join("");
  const dead = c.dead ? `<span class="deadmark">${glyph("dead", Math.round(18 * k), PAL.RED, 1)}</span>` : "";
  const link = c.paired ? `<span class="linktab">${glyph("link", Math.round(18 * k), PAL.SLATE_DARK, 0.8)}</span>` : "";
  const miss = c.misses ? `<span class="missstamp">${glyph("miss", Math.round(30 * k), PAL.CREAM, 1.4)}</span>` : "";
  const both = c.rarity ? `<svg class="rarity" width="${10 * k}" height="${10 * k}" viewBox="0 0 10 10"><path d="M5 .8L9.2 5 5 9.2.8 5z" fill="${c.rarity === "rare" ? PAL.CREAM : "none"}" stroke="${PAL.CREAM}" stroke-width="1.5"/></svg>` : "";
  return `<div class="card${c.dim ? " dim" : ""}" data-card style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">
    <span class="slotno">${slot}</span>
    <span class="cost${c.dim ? " short" : ""}">${c.cost}</span>
    <span class="cname" style="background:${band}${c.name.length > 14 ? `;font-size:${Math.round(16 * k)}px` : ""}">${c.name}${c.plus ? "+" : ""}${both}</span>
    <span class="art"><img src="${ART}/card.${c.id}.webp" alt="">${miss}<span class="ctype" style="background:${band}">${c.type}</span></span>
    <span class="ctext" data-fit-text="true">${c.text}</span>
    <span class="cband">${syms}${dead}${link}</span>
  </div>`;
}

function burst(e, per, k) {
  const R = 40 * k;
  const pts = [];
  for (let i = 0; i < 32; i++) {
    const r = i % 2 === 0 ? R : R * 0.74;
    const a = (Math.PI * 2 * i) / 32 - Math.PI / 2;
    pts.push(`${(R + 4 + r * Math.cos(a)).toFixed(1)},${(R + 4 + r * Math.sin(a)).toFixed(1)}`);
  }
  const size = 2 * R + 10;
  return `<svg class="burst" width="${size}" height="${size}" aria-label="Energy ${e} of ${per}"><polygon points="${pts.join(" ")}" fill="${PAL.CHARCOAL}" transform="translate(3 3)"/><polygon points="${pts.join(" ")}" fill="${PAL.YELLOW}" stroke="${PAL.RED}" stroke-width="${4 * k}"/>
  <text x="${R * 0.62}" y="${R * 1.38}" class="bn" style="font-size:${52 * k}px" fill="${PAL.CHARCOAL}" transform="translate(3 3)">${e}</text><text x="${R * 0.62}" y="${R * 1.38}" class="bn" style="font-size:${52 * k}px" fill="${PAL.RED}" stroke="${PAL.PAPER}" stroke-width="${3 * k}" paint-order="stroke">${e}</text>
  <text x="${R * 1.18}" y="${R * 1.62}" class="bn" style="font-size:${24 * k}px" fill="${PAL.RED}" stroke="${PAL.PAPER}" stroke-width="${2.4 * k}" paint-order="stroke">/${per}</text></svg>`;
}

function pennant(L) {
  const w = (L.W < 1200 ? 196 : 220) * L.k;
  const h = 64 * L.k;
  const pts = `0,${h * 0.18} ${w},0 ${w * 0.93},${h * 0.5} ${w},${h} 0,${h * 0.82} ${w * 0.07},${h * 0.5}`;
  return `<svg class="pennant" width="${w + 8}" height="${h + 8}" aria-hidden="true"><polygon points="${pts}" fill="${PAL.CHARCOAL}" transform="translate(5 5)"/><polygon points="${pts}" fill="${PAL.RED}"/></svg>`;
}

function table(m, L) {
  const k = L.k;
  const cards = m.hand.map((c, i) => card(c, L.card.x0 + i * L.card.step, L, i + 1)).join("");
  const win = m.window && m.window > 0 ? `<span class="pile">${glyph("eye", Math.round(20 * k), PAL.CREAM, 1.2)}<b>${m.window}</b></span>` : "";
  const slots = Array.from({ length: m.spendLimit ?? 2 }, () => `<span class="slot">${glyph("spend", Math.round(26 * k), `${PAL.CREAM}aa`, 1.2)}</span>`).join("");
  const line = [
    m.end.fills > 0 ? `<span class="el">${glyph("check", Math.round(22 * k), PAL.YELLOW, 1.2)}<b>${m.end.fills}</b></span>` : "",
    m.end.blocked ? `<span class="el">${glyph("block", Math.round(22 * k), PAL.CREAM, 1.2)}${glyph("check", Math.round(18 * k), PAL.YELLOW, 1)}</span>` : `<span class="el">${glyph("heart", Math.round(22 * k), PAL.RED, 1.2)}<b>−${m.end.hp}</b>${m.end.more ? "<sup>?</sup>" : ""}</span>`,
    ...(m.end.statuses ?? []).map(([s, n]) => `<span class="el">${glyph(s, Math.round(22 * k), PAL.RED, 1.2)}<b>+${n}</b></span>`),
  ].join("");
  return `<div class="tablepanel" style="top:${L.handTop}px"></div>
  <div class="leftcol" style="top:${L.handTop + 6 * k}px">${burst(m.energy[0], m.energy[1], k)}${win}
    <span class="piles"><span class="pile" aria-label="Draw pile">${glyph("deck", Math.round(22 * k), PAL.CREAM, 1.2)}<b>${m.piles[0]}</b></span><span class="pile" aria-label="Discard pile">${glyph("discard", Math.round(22 * k), PAL.CREAM, 1.2)}<b>${m.piles[1]}</b></span></span></div>
  ${cards}
  <div class="clip" style="left:${L.clipX}px;top:${L.handTop + 10 * k}px">${slots}</div>
  <div class="endrow" style="left:${L.clipX}px;top:${L.handTop + 128 * k}px"><button class="undo" aria-label="Undo (Z)">${glyph("undo", Math.round(26 * k), PAL.CREAM, 1.3)}</button>
    <span class="endturn">${pennant(L)}<span class="endlabel">END TURN</span></span></div>
  <div class="endline" style="left:${L.clipX + 96 * k}px;top:${L.handTop + 200 * k}px">${line}</div>`;
}

function runbar(m, L) {
  const days = Array.from({ length: 12 }, (_, i) => `<i class="${i < m.run.day - 1 ? "past" : i === m.run.day - 1 ? "today" : ""}"></i>`).join("");
  return `<div class="runbar" style="height:${L.bar}px"><span><b>ACT 1</b> <em>THE PRUITT GIRL</em></span><span class="days">DAY ${days}</span><span>GOLD ${m.run.gold}</span><span class="grow"></span><button>DECK ${m.run.deck}</button><button>CASEBOOK</button><button>LOG</button><button>≡</button></div>`;
}

// ---------------------------------------------------------------------------------------------------------------

function render(m, sizeKey, opts = {}) {
  const L = SIZES[sizeKey];
  const k = L.k;
  const bgH = (L.W * 941) / 1672;
  const out = [];
  out.push(`<img class="bg art" src="${ART}/${m.bg}" style="top:${L.bgTop}px;width:${L.W}px;height:${bgH.toFixed(1)}px" alt="">`);
  if (m.rain) {
    let lines = "";
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 160; i++) {
      const x = rnd() * L.W;
      const y = rnd() * L.handTop;
      const len = 18 + rnd() * 26;
      lines += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - len * 0.18).toFixed(0)}" y2="${(y + len).toFixed(0)}"/>`;
    }
    out.push(`<svg class="rain art" width="${L.W}" height="${L.handTop}" aria-hidden="true"><g stroke="#ECE8DC" stroke-opacity=".42" stroke-width="1.3">${lines}</g></svg>`);
  }
  // Bystanders: in the picture, behind cover, breathing; no plate, no ring, no intent.
  for (const b of m.bystanders ?? []) {
    const d = b.size * k;
    const x = b.x * L.W;
    const y = L.bgTop + b.y * bgH;
    out.push(`<img class="bystander art" src="${ART}/bust.${b.bust}.webp" style="left:${(x - d / 2).toFixed(0)}px;top:${y.toFixed(0)}px;width:${d.toFixed(0)}px;height:${d.toFixed(0)}px" alt="">`);
    if (b.cover) {
      const [cx, cy, rx, ry] = b.cover.map((v, i) => (i % 2 === 0 ? v * L.W : i === 1 ? L.bgTop + v * bgH : v * bgH));
      out.push(`<div class="cover art" style="top:${L.bgTop}px;height:${bgH.toFixed(1)}px;width:${L.W}px;background-image:url(${ART}/${m.bg});background-size:${L.W}px ${bgH.toFixed(1)}px;clip-path:ellipse(${rx.toFixed(0)}px ${ry.toFixed(0)}px at ${cx.toFixed(0)}px ${(cy - L.bgTop).toFixed(0)}px)"></div>`);
    }
    if (b.goal) {
      out.push(`<div class="goal" style="left:${x.toFixed(0)}px;top:${(y + 4 * k).toFixed(0)}px"><span class="tile now mini">${symTile({ sym: b.goal.sym, n: b.goal.n, placed: b.goal.placed ?? 0, state: "now" }, k)}</span><span class="cap">${b.goal.caption}</span></div>`);
    }
  }
  // Someone about to arrive: a dark figure where they will come in, and the Scene's chip over them.
  for (const a of m.arriving ?? []) {
    const f = figure(L, a.kind, "idle", a.x * L.W, { scale: a.scale ?? 0.92, lift: a.lift ?? 10, cls: "fig arriving art" });
    out.push(f.html);
  }
  const augie = figure(L, "augie", m.augie.pose ?? "idle", 0.17 * L.W);
  out.push(augie.html.replace('class="fig"', 'class="fig art"'));
  const enemies = m.enemies.map((e) => ({ e, f: figure(L, e.kind, e.pose ?? "idle", e.x * L.W) }));
  for (const { f } of enemies) out.push(f.html.replace('class="fig"', 'class="fig art"'));

  // Intents over heads; a figure too tall for the lane gets its chip beside the head instead.
  const bandBottom = L.bar + (m.bandRows ?? 1) * 76 * k + 10;
  for (const { e, f } of enemies) {
    if (!e.intent) continue;
    let top = f.headTop - 42 * k;
    let left = f.headX;
    let side = false;
    if (top < L.bar + 8 * k) {
      top = f.headTop + f.headR * 0.6;
      left = f.headX - f.headR - 6 * k;
      side = true;
    }
    out.push(`<div class="intentwrap${side ? " side" : ""}" data-intent="${e.kind}" ${e.tipId ? `id="${e.tipId}"` : ""} style="left:${left.toFixed(0)}px;top:${top.toFixed(0)}px">${intent(e.intent, k)}</div>`);
  }
  if (m.scene) {
    const x = m.scene.x * L.W;
    const y = L.bgTop + m.scene.y * bgH;
    out.push(`<div class="intentwrap scene" data-intent="scene" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px">${intent(m.scene.parts, k)}</div>`);
  }

  // Plates: HP bar and the status row under each character, fighting-game style.
  const plateTop = augie.feet + 8 * k;
  const a = m.augie;
  const aStats = [...(a.statuses ?? []).map(([s, n]) => stat(s, n, k)), ...(a.drunk ? [drunkChip(a.drunk, a.bill ?? [], k)] : []), ...(a.next ?? []).map(([g, n]) => `<span class="stat buff">${glyph(g, Math.round(18 * k), PAL.CREAM, 1.2)}<b>+${n}</b><span class="nextc">${glyph("next", Math.round(11 * k), PAL.YELLOW, 0.8)}</span></span>`)].join("");
  out.push(`<div class="plate you" data-region="player-plate" style="left:${(augie.x - 150 * k).toFixed(0)}px;top:${plateTop.toFixed(0)}px;width:${(300 * k).toFixed(0)}px">${hpBar(a.hp, a.max, 300 * k, k, { cutTo: a.hp - a.incoming.afterBlock, block: a.block, tag: incomingTag(a, k) })}<span class="stats">${aStats}</span></div>`);
  const gap = enemies.length > 1 ? Math.abs(enemies[1].f.x - enemies[0].f.x) : 220 * k;
  for (const { e, f } of enemies) {
    const w = Math.min(gap - 14 * k, 190 * k);
    const sts = (e.statuses ?? []).map(([s, n]) => stat(s, n, k)).join("");
    out.push(`<div class="plate" data-enemy="${e.kind}" style="left:${(f.x - w / 2).toFixed(0)}px;top:${plateTop.toFixed(0)}px;width:${w.toFixed(0)}px">${hpBar(e.hp, e.max, w, k, { block: e.block })}<span class="stats">${sts}</span></div>`);
  }

  out.push(`<div class="bandwrap" style="left:${12 * k}px;top:${L.bar + 8 * k}px">${band(m.steps, k)}${m.optional ? optional(m.optional, k) : ""}</div>`);
  out.push(table(m, L));
  out.push(runbar(m, L));
  if (opts.tips !== false) for (const t of m.tips ?? []) out.push(`<div class="tip" data-tip="true" style="left:${(L.W < 1200 && t.x1024 !== undefined ? t.x1024 : t.x) * L.W}px;top:${(L.W < 1200 && t.y1024 !== undefined ? t.y1024 : t.y) * L.H}px"><b>${t.title}</b><span>${t.line}</span>${t.more ? `<em>${t.more}</em>` : ""}</div>`);
  return page(m.title, L, out.join("\n"));
}

function page(title, L, body) {
  const k = L.k;
  const css = `
@font-face { font-family: "League Gothic"; src: url(${FONTS}/league-gothic-latin-400-normal-BQfHUhlb.woff2); }
@font-face { font-family: "Source Serif 4"; src: url(${FONTS}/source-serif-4-latin-400-normal-DJ5YJwmz.woff2); }
@font-face { font-family: "Source Serif 4"; font-weight: 600; src: url(${FONTS}/source-serif-4-latin-600-normal-DouSKlru.woff2); }
* { box-sizing: border-box; }
html, body { margin: 0; width: ${L.W}px; height: ${L.H}px; overflow: hidden; background: ${PAL.CHARCOAL}; font-family: "Source Serif 4", Georgia, serif; color: ${PAL.CREAM}; }
body > * { position: absolute; }
b, .bn, .cname, .endlabel, .runbar, .stat, .chip, .hpn, .cost, .ctype, .idx, .cap, .tip b, .pile b, .el b { font-family: "League Gothic", "Arial Narrow", sans-serif; font-weight: 400; letter-spacing: .03em; }
.g { display: block; overflow: visible; flex: none; }
.bg { left: 0; }
.rain { left: 0; top: 0; pointer-events: none; }
.fig { position: absolute; }
.fig.arriving { filter: brightness(.16) saturate(0); opacity: .82; }
.bystander { filter: saturate(.7) brightness(.78); animation: breathe 3.2s ease-in-out infinite; }
@keyframes breathe { 50% { transform: translateY(-2px) rotate(-.4deg); } }
.cover { left: 0; }
.head { display: inline-block; flex: none; border-radius: 50%; border: ${2 * k}px solid; background-repeat: no-repeat; background-color: ${PAL.SLATE}; box-shadow: 1.5px 1.5px 0 ${PAL.CHARCOAL}; }
.intentwrap { transform: translateX(-50%); }
.intentwrap.side { transform: translateX(-100%); }
.intent { display: inline-flex; align-items: center; gap: ${4 * k}px; filter: drop-shadow(0 0 0 transparent); }
.chip { display: inline-flex; align-items: center; gap: ${5 * k}px; height: ${44 * k}px; padding: 0 ${10 * k}px 0 ${7 * k}px; border-radius: ${8 * k}px; border: 2px solid ${PAL.CREAM}96; box-shadow: 3px 3px 0 ${PAL.CHARCOAL}; font-size: ${36 * k}px; line-height: 1; }
.chip b { padding-top: 2px; }
.chip.harm { background: ${PAL.RED}; color: ${PAL.CREAM}; }
.chip.self { background: ${PAL.SLATE}; color: ${PAL.CREAM}; }
.chip.board { background: ${PAL.PAPER}; color: ${PAL.INK}; border-color: ${PAL.INK}; }
.chip.board.inert { background: transparent; color: ${PAL.CREAM}; border: 2px dashed ${PAL.CREAM}; box-shadow: none; opacity: .8; }
.chip.case { background: ${PAL.YELLOW}; color: ${PAL.SLATE_DARK}; }
.chip.idle { background: transparent; border: 2px dashed ${PAL.CREAM}; box-shadow: none; }
.chip .mult { font-size: ${22 * k}px; padding-top: ${8 * k}px; margin-right: -${2 * k}px; font-family: "League Gothic"; }
.chip .sep { width: 2px; height: 60%; background: ${PAL.CREAM}66; margin: 0 ${2 * k}px; }
.chip .pips { display: inline-flex; gap: 1px; margin-left: ${2 * k}px; }
.chip .bythen { margin-left: -${2 * k}px; align-self: flex-start; margin-top: ${3 * k}px; }
.chip sup { font-size: .6em; }
.chip.loss { height: ${26 * k}px; font-size: ${22 * k}px; margin-left: ${6 * k}px; }
.chip.blocked { height: ${26 * k}px; background: ${PAL.SLATE}; margin-left: ${6 * k}px; gap: 2px; }
.stat { display: inline-flex; align-items: center; gap: ${3 * k}px; height: ${29 * k}px; padding: 0 ${6 * k}px 0 ${4 * k}px; border-radius: ${5 * k}px; font-size: ${23 * k}px; line-height: 1; box-shadow: 2px 2px 0 ${PAL.CHARCOAL}; position: relative; }
.stat b { padding-top: 2px; }
.stat small { font-size: .62em; }
.stat.debuff { background: ${PAL.PAPER}; color: ${PAL.INK}; border: 2px solid ${PAL.RED}; }
.stat.buff { background: ${PAL.SLATE}; color: ${PAL.CREAM}; border: 1.5px solid ${PAL.CREAM}96; }
.stat.drunk { background: ${PAL.PAPER}; color: ${PAL.INK}; border: 1.5px solid ${PAL.SLATE}; }
.stat.drunk.billed { border: 2px solid ${PAL.RED}; }
.stat .sep { width: 1.5px; height: 70%; background: ${PAL.INK}44; margin: 0 ${3 * k}px; }
.stat[data-rider] { margin-left: -${4 * k}px; height: ${34 * k}px; font-size: ${27 * k}px; }
.stat .nextc { position: absolute; right: -${5 * k}px; top: -${6 * k}px; }
.plate { display: flex; flex-direction: column; gap: ${5 * k}px; }
.plate .stats { display: flex; flex-wrap: wrap; gap: ${4 * k}px; }
.plate.you .stats { padding-left: 0; }
.hp { display: flex; align-items: center; gap: ${4 * k}px; }
.hpn { flex: none; font-size: ${21 * k}px; color: ${PAL.CREAM}; text-shadow: 2px 2px 0 ${PAL.CHARCOAL}; min-width: ${44 * k}px; }
.hpn small { font-size: .62em; opacity: .85; }
.bar { position: relative; flex: 1; height: ${11 * k}px; background: ${PAL.CHARCOAL}; border: 1.5px solid ${PAL.CREAM}96; border-radius: 4px; box-shadow: 2px 2px 0 ${PAL.CHARCOAL}; }
.bar i { position: absolute; left: 0; top: 0; bottom: 0; background: ${PAL.RED}; border-radius: 3px 0 0 3px; }
.bar u { position: absolute; top: 1px; bottom: 1px; border: 1.5px dashed ${PAL.CREAM}; }
.stat.onbar { flex: none; }
.bandwrap { display: flex; gap: ${16 * k}px; align-items: flex-start; }
.band { display: flex; align-items: center; gap: ${8 * k}px; padding: ${10 * k}px; background: ${PAL.SLATE_DARK}e6; border: 1.5px solid ${PAL.CREAM}96; border-radius: ${8 * k}px; box-shadow: 3px 3px 0 ${PAL.CHARCOAL}; }
.lanes { display: flex; flex-direction: column; gap: ${10 * k}px; }
.lane { display: flex; align-items: center; gap: ${5 * k}px; }
.bracket { align-self: stretch; width: ${10 * k}px; border: 2px solid ${PAL.CREAM}; border-left: none; border-radius: 0 6px 6px 0; margin: ${26 * k}px 0; }
.chev { display: inline-flex; }
.tile { position: relative; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: ${6 * k}px; min-width: ${78 * k}px; height: ${60 * k}px; padding: 0 ${8 * k}px; border-radius: ${7 * k}px; box-shadow: 3px 3px 0 ${PAL.CHARCOAL}; }
.tile.wide { flex-direction: row; gap: ${6 * k}px; }
.tile .half { display: inline-flex; flex-direction: column; align-items: center; gap: ${6 * k}px; }
.tile .orline { width: 2px; align-self: stretch; margin: ${8 * k}px 0; transform: rotate(14deg); background: currentColor; opacity: .6; }
.tile.now { background: ${PAL.CREAM}; color: ${PAL.INK}; border: ${3 * k}px solid ${PAL.RED}; box-shadow: 0 0 0 ${3 * k}px ${PAL.YELLOW}, 4px 4px 0 ${3 * k}px ${PAL.CHARCOAL}; }
.tile.wait { background: ${PAL.SLATE}; color: ${PAL.CREAM}; border: 1.5px solid ${PAL.CREAM}96; }
.tile.done { background: ${PAL.YELLOW}; color: ${PAL.SLATE_DARK}; border: 1.5px solid ${PAL.SLATE_DARK}; min-width: ${56 * k}px; }
.tile.opt { background: transparent; border: 2px dashed ${PAL.CREAM}; box-shadow: none; }
.tile.closed { min-width: ${46 * k}px; padding: 0 ${6 * k}px; }
.tile .idx { position: absolute; left: ${4 * k}px; top: ${2 * k}px; font-size: ${12 * k}px; opacity: .75; }
.tile .syms { display: inline-flex; align-items: center; gap: ${3 * k}px; }
.tile .slash { width: 2px; height: ${18 * k}px; transform: rotate(18deg); opacity: .7; }
.tile .pips { display: inline-flex; gap: ${3 * k}px; }
.tile .pip { width: ${11 * k}px; height: ${11 * k}px; border-radius: 50%; border: 2px solid currentColor; }
.tile .pip.on { background: ${PAL.YELLOW}; border-color: ${PAL.INK}; }
.tile.done .pip { border-color: ${PAL.SLATE_DARK}88; }
.tile .stamp { position: absolute; inset: 0; display: grid; place-items: center; transform: rotate(-8deg); }
.tile .ko { position: relative; display: grid; place-items: center; }
.tile .ko .who { position: absolute; inset: 0; display: grid; place-items: center; }
.tile .hats { display: inline-flex; gap: 0; }
.fill-tab { position: absolute; top: 100%; margin-top: ${7 * k}px; left: 50%; transform: translateX(-50%); display: inline-flex; align-items: center; gap: ${3 * k}px; padding: ${2 * k}px ${5 * k}px; background: ${PAL.PAPER}; color: ${PAL.INK}; border: 1.5px solid ${PAL.INK}; border-radius: 5px; box-shadow: 2px 2px 0 ${PAL.CHARCOAL}; white-space: nowrap; }
.fill-tab::before { content: ""; position: absolute; left: 50%; top: -${8 * k}px; height: ${7 * k}px; border-left: 2px solid ${PAL.CREAM}; }
.fill-tab b { font-size: ${15 * k}px; }
.fill-tab .sep { width: 1px; height: 14px; background: ${PAL.INK}55; }
.optional { display: flex; align-items: center; gap: ${8 * k}px; padding: ${6 * k}px; border-radius: ${8 * k}px; background: ${PAL.SLATE_DARK}cc; border: 1.5px dashed ${PAL.CREAM}96; }
.optional .reward { display: inline-flex; align-items: center; gap: 3px; color: ${PAL.YELLOW}; font-size: ${24 * k}px; }
.optional .first { background: ${PAL.SLATE}; border: 1.5px solid ${PAL.CREAM}96; border-radius: 5px; padding: ${4 * k}px; box-shadow: 2px 2px 0 ${PAL.CHARCOAL}; }
.goal { transform: translate(-50%, -100%); display: flex; flex-direction: column; align-items: center; gap: ${3 * k}px; }
.goal .tile.mini { height: ${48 * k}px; min-width: ${50 * k}px; gap: ${4 * k}px; }
.goal .cap { font-size: ${17 * k}px; color: ${PAL.CREAM}; text-shadow: 2px 2px 0 ${PAL.CHARCOAL}, 0 0 6px ${PAL.CHARCOAL}; letter-spacing: .05em; text-transform: uppercase; }
.goal::after { content: ""; width: 0; height: 0; border: ${7 * k}px solid transparent; border-top-color: ${PAL.RED}; margin-top: -${3 * k}px; }
.goal .cap { order: -1; }
.tablepanel { left: 0; right: 0; bottom: 0; background: ${PAL.SLATE_DARK}; border-top: 1.5px solid ${PAL.CREAM}96; }
.leftcol { left: ${12 * k}px; width: ${200 * k}px; display: flex; flex-direction: column; gap: ${8 * k}px; }
.leftcol .piles { display: flex; gap: ${10 * k}px; margin-top: ${28 * k}px; }
.pile { display: inline-flex; align-items: center; gap: ${5 * k}px; padding: ${5 * k}px ${10 * k}px ${5 * k}px ${7 * k}px; background: ${PAL.SLATE}; border: 1.5px solid ${PAL.CREAM}96; border-radius: 6px; box-shadow: 2px 2px 0 ${PAL.CHARCOAL}; }
.pile b { font-size: ${22 * k}px; }
.card { background: ${PAL.CREAM}; border: ${3 * k}px solid ${PAL.SLATE_DARK}; border-radius: 9px; box-shadow: 3px 3px 0 ${PAL.CHARCOAL}; color: ${PAL.INK}; display: flex; flex-direction: column; overflow: visible; }
.card.dim { filter: saturate(.55) brightness(.82); }
.card .slotno { position: absolute; left: -${6 * k}px; top: -${16 * k}px; font: ${12 * k}px "League Gothic"; background: ${PAL.CREAM}; color: ${PAL.INK}; padding: 0 ${4 * k}px; border-radius: 3px; border: 1px solid ${PAL.SLATE_DARK}; }
.card .cost { position: absolute; left: -${5 * k}px; top: -${5 * k}px; width: ${27 * k}px; height: ${27 * k}px; border-radius: 50%; background: ${PAL.YELLOW}; border: 2px solid ${PAL.SLATE_DARK}; color: ${PAL.SLATE_DARK}; font-size: ${20 * k}px; display: grid; place-items: center; z-index: 2; padding-top: 2px; }
.card .cost.short { background: ${PAL.GREY}; }
.card .cname { height: ${26 * k}px; color: ${PAL.CREAM}; font-size: ${19 * k}px; padding: ${3 * k}px ${6 * k}px 0 ${26 * k}px; border-radius: 5px 5px 0 0; white-space: nowrap; overflow: hidden; display: flex; align-items: center; justify-content: space-between; text-transform: uppercase; }
.card .art { position: relative; height: ${72 * k}px; margin: ${3 * k}px ${3 * k}px 0; }
.card .art img { width: 100%; height: 100%; object-fit: cover; border: 1px solid ${PAL.SLATE_DARK}; }
.card .ctype { position: absolute; left: 50%; bottom: -${7 * k}px; transform: translateX(-50%); font-size: ${10 * k}px; color: ${PAL.CREAM}; padding: ${1 * k}px ${6 * k}px 0; text-transform: uppercase; letter-spacing: .08em; }
.card .ctext { flex: 1; font-size: ${13.5 * k}px; line-height: 1.2; text-align: center; padding: ${12 * k}px ${7 * k}px 0; }
.card .cband { height: ${30 * k}px; background: ${PAL.SLATE_DARK}; display: flex; align-items: center; gap: ${4 * k}px; padding: 0 ${8 * k}px; }
.card .deadmark { margin-left: auto; }
.card .linktab { margin-left: auto; background: ${PAL.CREAM}; border-radius: 4px; padding: ${1 * k}px ${4 * k}px; }
.card .deadmark + .linktab { margin-left: ${4 * k}px; }
.allhats { display: inline-flex; margin-left: -${3 * k}px; }
.card .missstamp { position: absolute; right: ${6 * k}px; top: ${6 * k}px; width: ${44 * k}px; height: ${44 * k}px; border-radius: 50%; background: ${PAL.RED}; border: 2px solid ${PAL.CREAM}; display: grid; place-items: center; transform: rotate(-12deg); box-shadow: 2px 2px 0 ${PAL.CHARCOAL}; }
.card .bothmark { margin-left: 4px; }
.clip { display: flex; gap: ${12 * k}px; }
.clip .slot { width: ${100 * k}px; height: ${104 * k}px; border: 2px dashed ${PAL.CREAM}aa; border-radius: 8px; display: grid; place-items: center; }
.endrow { display: flex; align-items: center; gap: ${14 * k}px; }
.undo { width: ${52 * k}px; height: ${58 * k}px; border-radius: 8px; border: 2px dashed ${PAL.CREAM}aa; background: transparent; display: grid; place-items: center; }
.endturn { position: relative; display: grid; place-items: center; transform: rotate(-7deg); }
.endturn .pennant { display: block; }
.endlabel { position: absolute; inset: 0; display: grid; place-items: center; font-size: ${34 * k}px; color: ${PAL.YELLOW}; text-shadow: 3px 3px 0 ${PAL.CHARCOAL}; padding-right: 8px; }
.endline { display: flex; gap: ${14 * k}px; font-size: ${26 * k}px; }
.el { display: inline-flex; align-items: center; gap: 3px; }
.el sup { font: 12px "League Gothic"; }
.runbar { left: 0; right: 0; top: 0; display: flex; align-items: center; gap: ${18 * k}px; padding: 0 ${10 * k}px; background: ${PAL.SLATE_DARK}; border-bottom: 1.5px solid ${PAL.CREAM}96; font-size: ${15 * k}px; color: ${PAL.CREAM}; }
.runbar em { font-style: normal; color: ${PAL.YELLOW}; }
.runbar .days { display: inline-flex; align-items: center; gap: 2px; }
.runbar .days i { display: inline-block; width: ${13 * k}px; height: ${13 * k}px; border: 1.5px solid ${PAL.CREAM}; margin-left: 1px; }
.runbar .days i.past { background: ${PAL.CREAM}; }
.runbar .days i.today { background: ${PAL.YELLOW}; }
.runbar .grow { flex: 1; }
.runbar button { font: inherit; color: inherit; background: ${PAL.SLATE_DARK}; border: 1.5px solid ${PAL.CREAM}96; border-radius: 5px; padding: ${4 * k}px ${8 * k}px; }
.tip { width: ${300 * k}px; padding: ${8 * k}px ${10 * k}px; background: ${PAL.PAPER}; color: ${PAL.INK}; border: 2px solid ${PAL.INK}; border-radius: 6px; box-shadow: 4px 4px 0 ${PAL.CHARCOAL}; display: flex; flex-direction: column; gap: 3px; z-index: 10; }
.tip b { font-size: ${21 * k}px; }
.tip span { font-size: ${14 * k}px; line-height: 1.3; }
.tip em { font-size: ${12 * k}px; font-style: normal; color: ${PAL.SLATE}; }
body.ui-only .art, body.ui-only .card .art img, body.ui-only .head { visibility: hidden; }
body.ui-only { background: #808080; }
`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${css}</style></head><body>${body}</body></html>`;
}

// ---------------------------------------------------------------------------------------------------------------

/** The page's visible words at rest: today's counting rule (tools/count-words.mjs), an open tooltip left out. */
function harvest() {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.replace(/\s+/g, " ").trim();
    if (t === "") continue;
    const el = n.parentElement;
    if (!el || el.closest("[data-fit-text], [data-tip], style, title")) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) continue;
    out.push({ text: t, card: el.closest("[data-card]") !== null });
  }
  return out;
}
const tokens = (s) => s.split(/[\s·]+/).filter((t) => t !== "" && /[\p{L}\p{N}]/u.test(t));
const isWord = (t) => /\p{L}/u.test(t);

const browser = await chromium.launch();
const words = {};
const shots = [];
for (const m of MOCKS) {
  for (const sizeKey of Object.keys(SIZES)) {
    const L = SIZES[sizeKey];
    const file = resolve(OUT, `${m.name}-${sizeKey}.html`);
    writeFileSync(file, render(m, sizeKey));
    const page = await browser.newPage({ viewport: { width: L.W, height: L.H } });
    await page.goto(`file://${file}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(OUT, `${m.name}-${sizeKey}.png`) });
    shots.push(`${m.name}-${sizeKey}.png`);
    if (sizeKey === "1440x900") {
      const nodes = await page.evaluate(harvest);
      const tally = { screenWords: 0, screenNumbers: 0, cardWords: 0, cardNumbers: 0, words: [] };
      for (const nd of nodes) for (const t of tokens(nd.text)) {
        const w = isWord(t);
        tally[nd.card ? (w ? "cardWords" : "cardNumbers") : w ? "screenWords" : "screenNumbers"]++;
        if (w) tally.words.push(nd.card ? `card: ${t}` : t);
      }
      words[m.name] = tally;
      // The interface alone, for the palette measure.
      await page.evaluate(() => document.body.classList.add("ui-only"));
      await page.evaluate(() => document.querySelectorAll("[data-tip]").forEach((e) => e.remove()));
      await page.screenshot({ path: resolve(HERE, `ui-only-${m.name}.png`) });
    }
    await page.close();
  }
  if (m.sideBySide) {
    const page = await browser.newPage({ viewport: { width: 2900, height: 980 } });
    const sbs = resolve(OUT, `${m.name}-side-by-side.html`);
    writeFileSync(sbs, `<!doctype html><meta charset="utf-8"><title>Today and glyphs</title><body style="margin:0;background:${PAL.CHARCOAL};display:flex;gap:20px;font:30px 'Arial Narrow',sans-serif;color:${PAL.CREAM}"><figure style="margin:0"><figcaption style="padding:14px 18px">TODAY · ${m.todayWords} words</figcaption><img src="../../../../../yard/packages/client/shots/skin-b/B-encounter-1440x900.png" width="1440"></figure><figure style="margin:0"><figcaption style="padding:14px 18px">GLYPHS · ${words[m.name].screenWords + words[m.name].cardWords} words</figcaption><img src="${m.name}-1440x900.png" width="1440"></figure></body>`);
    await page.goto(`file://${sbs}`);
    await page.waitForTimeout(300);
    await page.screenshot({ path: resolve(OUT, `${m.name}-side-by-side.png`) });
    await page.close();
  }
}
await browser.close();
writeFileSync(resolve(OUT, "mock-words.json"), JSON.stringify(words, null, 1));
for (const [n, t] of Object.entries(words)) console.log(n.padEnd(34), `screen ${t.screenWords} words, ${t.screenNumbers} numbers; cards ${t.cardWords} words`);
