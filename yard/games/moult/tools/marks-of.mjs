// Every mark a foe can carry in a fight, found by playing: each fight of the three acts is opened and played on by chance, with
// any card in hand, and what stands on its foes, over them and on her is taken down through the page's own functions
// (client/table.tsx). For the sheet of the outlines, and for its --check (outlines.mjs).
import { createRequire, registerHooks } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { legalActions, newRun, observe, seed, startEncounter, createLog, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

process.removeAllListeners("warning");
// Node takes the types out of a .ts by itself, but reads no JSX: that is done by what builds the page.
const CLIENT = new URL("../../../packages/client/package.json", import.meta.url).href, vite = createRequire(CLIENT).resolve("vite/package.json");
const { transformSync } = await import(pathToFileURL(createRequire(vite).resolve("rolldown/utils")).href);
const made = (source) => ({ format: "module", shortCircuit: true, source });
registerHooks({ resolve: (name, on, next) => next(name, /^react(\/|$)/.test(name) ? { ...on, parentURL: CLIENT } : on), load: (url, on, next) => {
  const { pathname } = new URL(url);
  if (pathname.endsWith(".tsx")) return made(transformSync(pathname, readFileSync(new URL(url), "utf8")).code);
  // A letter or a picture is its address.
  return /\.(woff2|webp|png|svg|css)$/.test(pathname) ? made(`export default ${JSON.stringify(url)};`) : next(url, on);
} });
const { enemyPlate, heroPlate } = await import("../client/table.tsx");
const { glyphs } = await import("../client/glyphs.tsx");
const MECH = join(dirname(fileURLToPath(import.meta.url)), "../mechanics");

/** What any foe can have on it: every one's, and what her cards do to it. The sheet leaves them out. */
const COMMON = new Set(["smells_moult", "drags", "busy", "shutIn", "inFront", "turned"]);
/** By foe (and "she"): each mark by its id, with the glyph it is drawn by, and whether it stands under it or over it. */
const found = new Map();
/** Ids and words that have no glyph of their own, and where. */
const bare = new Map();
const none = (what, where) => bare.set(what, (bare.get(what) ?? new Set()).add(where));
function note(who, id, chip, over = false, own = over) {
  const all = found.get(who) ?? new Map();
  found.set(who, all);
  if (!all.has(id)) all.set(id, { glyph: chip.glyph, title: chip.title ?? glyphs[chip.glyph]?.title ?? id, over, own: who === "she" || own });
  if (chip.glyph === "act" || !(chip.glyph in glyphs)) none(id, who);
}

/** What the page shows of this moment. */
function look(state) {
  const o = observe(game, state), enc = o.screen;
  if (enc.view !== "encounter") return;
  for (const e of enc.enemies) {
    const plate = enemyPlate(e, null, false, [], enc);
    for (const t of e.traits ?? []) if (!(t.id in glyphs)) none(t.id, e.enemy);
    for (const c of plate.statuses) { const t = (e.traits ?? []).find((x) => x.name === c.title); note(e.enemy, t?.id ?? c.glyph, c, false, t !== undefined && !COMMON.has(t.id)); }
    for (const p of e.intent?.parts ?? []) if (p.part === "mech" && !(p.ev in glyphs)) none(p.ev, e.enemy);
    (plate.intent?.chips ?? []).forEach((c, i) => { const p = e.intent.parts[i]; note(e.enemy, p?.part === "mech" ? p.ev : (p?.part ?? c.glyph), c, true); });
  }
  for (const c of heroPlate(o, enc, null, state.run.hp).statuses) note("she", c.glyph, c);
}

const rand = (n) => { let a = n >>> 0; return (below) => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) % below; }; };
function fight(caseId, n) {
  const roll = rand(n * 7919 + caseId.length), cards = Object.values(game.content.cards).filter((c) => c.pool !== "none"), relics = Object.keys(game.content.relics);
  const deck = [...["cut", "cut", "plate", "plate", "crusher"].map((card) => ({ card, upgraded: false })), ...Array.from({ length: 9 }, () => ({ card: cards[roll(cards.length)].id, upgraded: roll(3) === 0 }))];
  let state = newRun(game, { seed: seed(n + 1), difficulty: "hard", deck });
  state.run.act = game.content.cases[caseId].act;
  state.run.relics = [relics[roll(relics.length)]];
  startEncounter({ game, state, log: createLog(false) }, { caseId, soured: false, street: null });
  for (let k = 0; k < 160 && state.screen.screen === "encounter"; k++) {
    state.run.hp = Math.max(state.run.hp, 40 + roll(30));
    // Some of them are worn down at once, so that what comes after a shell, a size or a death is seen too.
    const foes = state.screen.enc.enemies;
    if (roll(24) === 0 && foes.length > 0) { const e = foes[roll(foes.length)]; e.hp = Math.min(e.hp, 3); e.block = 0; }
    look(state);
    const ways = legalActions(game, state), plays = ways.filter((w) => !w.key.startsWith("endTurn"));
    if (ways.length === 0) return;
    const pick = plays.length > 0 && roll(6) > 0 ? plays[roll(plays.length)] : (ways.find((w) => w.key.startsWith("endTurn")) ?? ways[roll(ways.length)]);
    const next = step(game, state, pick.action);
    if (!next.ok) return;
    state = next.state;
  }
}

/** Plays each fight `times` times. */
export function playAll(times = 12) {
  let fights = 0;
  for (const id of Object.keys(game.content.cases)) for (let n = 0; n < times; n++) { fight(id, n); fights++; }
  return fights;
}

/** Goes over every foe, played and as it is written, and says what has no mark, and which marks are drawn alike. */
export function check(times) {
  const fights = playAll(times), foes = Object.values(game.content.enemies), met = foes.filter((e) => found.has(e.id));
  const rules = new Set(), states = new Set(), moves = new Set();
  const walk = (o, who) => { if (o === null || typeof o !== "object") return; if (o.op === "mech") { moves.add(o.ev); if (!(o.ev in glyphs)) none(o.ev, who); } Object.values(o).forEach((v) => walk(v, who)); };
  for (const e of foes) { walk(e.pattern, e.id); for (const t of e.traits ?? []) { rules.add(t.id); if (!(t.id in glyphs)) none(t.id, e.id); } }
  // What the rules can put on one, met or not.
  for (const f of ["moult.ts", "beasts.ts", ...readdirSync(join(MECH, "beasts")).map((x) => `beasts/${x}`)]) for (const [, id] of readFileSync(join(MECH, f), "utf8").matchAll(/\{ id: "(\w+)", name:/g)) { states.add(id); if (!(id in glyphs)) none(id, f); }
  const seen = new Set([...found.values()].flatMap((m) => [...m.keys()]));
  console.log(`${foes.length} foes, ${met.length} of them met in ${fights} fights; ${rules.size} rules, ${states.size} states, ${moves.size} quiet moves, ${found.get("she")?.size ?? 0} marks on her.`);
  console.log(`Not met: ${foes.filter((e) => !found.has(e.id)).map((e) => e.id).join(", ") || "none"}. States not met: ${[...states].filter((x) => !seen.has(x)).join(", ") || "none"}.`);
  const alike = new Map();
  for (const id of new Set([...rules, ...states, ...moves, ...seen])) if (id in glyphs) alike.set(glyphs[id].svg, [...(alike.get(glyphs[id].svg) ?? []), id]);
  console.log(`Drawn alike: ${[...alike.values()].filter((x) => x.length > 1).map((x) => x.join(" = ")).join("; ")}.`);
  // A state and a move by one name have one glyph: right only where they say the same, or the state is shown as its rule's number (table.tsx COUNTS_OF).
  console.log(`A state and a move by one name: ${[...states].filter((x) => moves.has(x)).join(", ") || "none"}.`);
  for (const [id, where] of bare) console.log(`NO MARK: ${id} (${[...where].join(", ")})`);
  console.log(bare.size === 0 ? "Every one has a mark." : `${bare.size} without a mark.`);
  return bare.size;
}

const svg = (id, px) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24">${glyphs[id]?.svg ?? ""}</svg>`;
export const STYLE = ".n{height:120px!important}.m{display:flex;flex-flow:column wrap;height:88px;gap:2px 12px;margin-top:6px;font:500 11px sans-serif;align-content:flex-start}.m span{display:flex;gap:5px;align-items:center;white-space:nowrap}.m .o{opacity:.62}";
/** The marks under one outline: what stands on it, then its quiet moves, fainter. */
export function marksUnder(key) {
  if (found.size === 0) playAll();
  const [id, pose] = key.split("/"), foe = id.replaceAll("-", "_");
  // One no fight came to has its rules as they are written.
  const all = pose !== undefined ? [] : found.has(foe) ? [...found.get(foe)] : (game.content.enemies[foe]?.traits ?? []).filter((t) => !COMMON.has(t.id)).map((t) => [t.id, { glyph: t.id, title: t.name, own: true }]);
  const own = all.filter(([k, m]) => m.own && !(m.over && ["hit", "block", "status"].includes(k)));
  return `<div class="m">${own.sort((a, b) => Number(a[1].over ?? 0) - Number(b[1].over ?? 0)).map(([k, m]) => `<span class="${m.over ? "o" : ""}">${svg(m.glyph, 20)}${m.over ? k : m.title}</span>`).join("")}</div>`;
}
/** All the marks there are, large and at the size they have. */
export const allMarks = (ids) => ids.map((id) => `<div class="g">${svg(id, 64)}${svg(id, 20)}<b>${id}</b><i>${glyphs[id].title}</i></div>`).join("");
export { glyphs };
