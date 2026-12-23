// The bench: their ships above, her side below, her arms between. By itself it is alive; ?t=3 with ?scene=fleet|caught|grab|break|rest|hands|stops|rubs stands still; &palm: chalk on them, the palm towards us; &grip=0..1: how firmly they are held in caught; &how=0..1 and &lights=n: how far on the ships are with what they do; &again: as in a second fight; &worn=0: the kinds of arm.
import type { Reach } from "../client/fight/arms-types.ts";
import { metalOf } from "../client/fight/metal.ts";
import type { Hull } from "../client/fight/hulls-types.ts";
import { peopleOf } from "../client/peoples.ts";
import { ready, takeArms, takeHulls } from "./ahead.ts";
import { HANDS } from "./arms.ts";
import { hullPicture } from "./hulls.ts";
import type { Blow, Shield } from "./shield.ts";
import { fieldOfPicture, meets } from "./shield.ts";
import type { Weapon } from "../client/weapons.ts";
import { BLOWS, mark } from "../client/fight/blows.ts";
import { Strikes } from "../client/fight/strikes.ts";

const q = new URLSearchParams(location.search), num = (k: string, or: number): number => (q.has(k) ? Number(q.get(k)) : or), el = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
const scene = q.get("scene") ?? "fleet", fixed = q.has("t"), W = innerWidth, H = innerHeight, k = W / 1728; if (fixed) document.body.classList.add("still"); if (q.get("arms") === "0") document.body.classList.add("bare");
let hulls = takeHulls(el("stage"), "hulls"), arms = takeArms(el("stage"), "arms", () => null); const fit = (): void => { for (const c of [hulls, arms]) c.size(W, H, Math.min(2, devicePixelRatio)); }; fit();
const KINDS = (q.get("kinds") ?? "picket,kettle,bosun,wrecker").split(","), count = KINDS.length, size = num("size", 32 * k), mouse = { x: W / 2, y: H * 0.3, down: false }, hurt = KINDS.map((_, i) => (q.has("hurt") ? num("hurt", 0) : fixed && scene === "fleet" ? i / Math.max(1, count - 1) : 0));
const place = (i: number): { x: number; y: number } => ({ x: W * (0.12 + (0.76 * (i + 0.5)) / count), y: H * (num("y", 0.17) + 0.05 * (i % 2)) }), radius = num("r", 92 * k);
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }); addEventListener("pointerdown", () => { mouse.down = true; }); addEventListener("pointerup", () => { mouse.down = false; });
addEventListener("keydown", (e) => { const i = Number(e.key) - 1; if (hurt[i] !== undefined) hurt[i] = Math.min(1, (hurt[i] as number) + 0.2); });
const broken = new Map<number, number>();
function ships(now: number): Hull[] {
  return KINDS.map((kind, i): Hull => {
    const at = place(i), held = fixed ? scene === "caught" && (q.has("all") || i % 2 === 1) : mouse.down && Math.hypot(at.x - mouse.x, at.y - mouse.y) < radius * 1.4, since = broken.get(i), wreck = since !== undefined, go = wreck ? Math.min(1, (now - since) * 0.8) : 0;
    const fight = held ? (fixed ? num("grip", 1) : 0.9) : scene === "caught" && fixed ? 0.5 * Number(i % 4 === 2) : 0;
    return { id: wreck ? `w${i}` : `f${i}`, kind, wreck, at: { x: at.x, y: at.y + go * H * 0.06 }, r: radius * (wreck ? 1 - 0.35 * go : 1), lean: 0, number: { x: at.x - 0.56 * radius, y: at.y - 0.66 * radius }, hurt: hurt[i] as number, gripped: fight, hands: held ? [{ x: at.x - radius * 0.7, y: at.y + radius * 0.5 }, { x: at.x + radius * 0.75, y: at.y + radius * 0.35 }] : [], aims: i % 3 === 0 && !wreck ? { x: W * 0.5, y: H * 0.6 } : null, shake: 0, lit: num("lit", -1) === i ? 1 : 0, alpha: 1, ...(q.has("how") ? { how: num("how", 0) } : {}), marks: Array.from({ length: 12 }, (_, n) => (n < num("lights", 0) ? 1 : 0)) };
  });
}
function reaches(now: number): Reach[] {
  if ((["fleet", "break", "stops", "rubs"].includes(scene) && fixed) || q.get("arms") === "0") return [];
  const some = scene === "hands" ? HANDS.slice(num("from", 0), num("from", 0) + 8) : ["plain", "coil", "fist", "seam", "plain"], n = some.length;
  return some.map((looks, i): Reach => {
    // her side is an ellipse here: the lowest of it at this x, and the way out
    const X = W * (0.21 + (0.60 * i) / (n - 1)), dx = (X - W * 0.51) / (W * 0.39), dy = Math.sqrt(1 - dx * dx), l = Math.hypot(dx / (W * 0.39), dy / (H * 0.095)), root = { x: X, y: H * (0.615 + 0.095 * dy) - 4 }, out = { x: dx / (W * 0.39) / l, y: dy / (H * 0.095) / l }, low = { x: W * (0.2 + (0.6 * i) / (n - 1)), y: H * 0.87 }, foe = place([1, 1, 3, 3, 5][i] ?? 1), t0 = num("t", 0), go = Math.min(1, Math.max(0, (now - t0 - i * 0.07) / 0.32)), ease = go * go * (3 - 2 * go), up = scene === "caught" || (scene === "grab" && go > 0) || (!fixed && mouse.down);
    const palm = scene === "hands" ? { x: W * (0.12 + (0.76 * i) / (n - 1)), y: H * (0.3 + 0.03 * Math.sin(now + i)) } : up ? (fixed ? { x: foe.x + (i % 2 === 0 ? -0.7 : 0.75) * radius, y: foe.y + (i % 2 === 0 ? 0.5 : 0.35) * radius } : { x: mouse.x + (i - 2) * 50 * k, y: mouse.y + Math.abs(i - 2) * 24 * k }) : low;
    if (scene === "grab") { palm.x = low.x + (palm.x - low.x) * ease; palm.y = low.y + (palm.y - low.y) * ease; }
    return { id: `a${i}`, looks, metal: q.has("metal") || (i === 2 && !q.has("palm")), ...(q.has("palm") ? { chalk: true, palmOut: true } : {}), root, out, palm, on: up && (scene !== "grab" || go >= 1) ? { ...(fixed ? foe : mouse), r: radius } : null, size, shut: scene === "hands" ? num("shut", 0) : scene === "grab" ? Math.min(1, Math.max(0, (now - t0 - 0.3 - i * 0.07) / 0.2)) : up ? 1 : 0, tremble: i === 4 ? 1 : 0, tired: i === 4 ? 0.9 : i === 3 ? 0.45 : 0, limp: num("limp", 0), tone: num("tone", 0), ...(q.has("worn") ? { arm: ["davit", "shyOne", "nightWatch", "backDoor", "redArm", "crane"][i + num("worn", 0)] as string } : {}), lit: scene === "hands" || up ? 1 * num("litarm", 0) : 0 };
  });
}
/** Her side is an ellipse here, and so is what is held round it. */
const side = document.createElement("canvas"); side.width = W; side.height = H; { const g = side.getContext("2d") as CanvasRenderingContext2D; g.beginPath(); g.ellipse(W * 0.51, H * 0.615, W * 0.39, H * 0.095, 0, 0, 7); g.fill(); }
const seat = { field: fieldOfPicture(side, 0.28), at: { x: W / 2, y: H / 2 }, R: W / 2, turn: 0 }, blows: (Omit<Blow, "age"> & { readonly t: number })[] = [], below = (i: number): { x: number; y: number } => ({ x: W * (0.24 + (0.52 * i) / Math.max(1, count - 1)), y: H * 0.6 });
const hers = (now: number): Shield => ({ ...seat, id: "her", whose: "ours", touches: [], pressed: 0, pressing: 0, out: null, alpha: 1, seed: 0.3, blows: blows.slice(-8).map(({ t, ...b }) => ({ ...b, age: now - t })) });
/** Something fast at each of them and at her; a turn's end. */
const stops = (now: number): void => { for (const i of KINDS.keys()) { hulls.struck?.(`f${i}`, { x: place(i).x + radius * 0.5, y: H * 0.7 }, "stops", "ours", 1, 0); const hit = meets(seat, place(i), below(i)); if (hit !== null) blows.push({ ...hit, what: "stops", by: "melk", t: now, hard: 1 }); } };
const rubs = (now: number): void => { for (const [i, kind] of KINDS.entries()) { hulls.struck?.(`f${i}`, below(i), "rubs", "ours", 0.8, 0); const hit = meets(seat, place(i), below(i)); if (hit !== null) blows.push({ ...hit, what: "rubs", by: peopleOf(kind) ?? "melk", t: now, hard: 1 }); } };
const draw = (now: number): void => { hulls.draw(ships(now), now, false); arms.draw(reaches(now), now, false, q.get("shield") === "0" ? [] : [...(hulls.shields?.() ?? []), hers(now)]); };
/** A still at a time: the seconds before it are played first, so that what follows has followed. */
const strip = (t: number): void => {
  const t0 = num("t", 0); broken.clear(); for (let s = Math.max(0, t0 - 0.6); s < t0; s += 1 / 20) arms.draw(reaches(s), s, false); hulls.draw(ships(t0 - 0.05), t0 - 0.05, false);
  if (scene === "stops" || scene === "rubs") { hulls.draw(ships(t0), t0, false); (scene === "stops" ? stops : rubs)(t0); }
  if (scene === "break") for (const i of [1, 3]) { hurt[i] = 0.95; hulls.draw(ships(t0), t0, false); hulls.breaks(`f${i}`, `w${i}`); broken.set(i, t0); }
  for (let s = t0; s < t; s += 1 / 20) draw(s); draw(t);
};
Object.assign(globalThis, { strip, ship: { freeze: () => undefined, draw: () => undefined, facts: {} }, hullPicture });
/** ?scene=blows&weapons=ram,saw: how each strikes, a row each, from the moment it is held ready to its way home. */
if (scene === "blows") {
  document.getElementById("side")?.remove(); document.getElementById("stage")?.remove(); const all = (q.get("weapons") ?? Object.keys(BLOWS).join()).split(",") as Weapon[], times = [-9, -0.5, -0.3, -0.12, 0, 0.2, 0.45, 0.8, 1.1], z = num("z", 0.56), cw = W / times.length, ch = num("h", 215), c = document.createElement("canvas"), dpr = devicePixelRatio; c.width = W * dpr; c.height = ch * all.length * dpr; c.style.cssText = `position:static;width:${W}px;height:${ch * all.length}px`; document.body.style.overflow = "auto"; document.body.prepend(c);
  const g = c.getContext("2d") as CanvasRenderingContext2D; g.scale(dpr, dpr);
  // Twice: their metal comes from pictures that the first time asks for.
  const show = (): void => all.forEach((weapon, i) => times.forEach((t, j) => {
    g.save(); g.beginPath(); g.rect(j * cw, i * ch, cw - 3, ch - 3); g.clip(); g.fillStyle = "#07090c"; g.fillRect(j * cw, i * ch, cw, ch); g.translate(j * cw, i * ch); g.fillStyle = "#b08d92"; g.beginPath(); g.ellipse(cw / 2, ch + 20, cw * 0.9, 90, 0, 0, 7); g.fill();
    const it = new Strikes(), home = { x: cw * 0.62, y: 52 }, to = { x: cw * 0.42, y: ch - 44 }, fixed = q.has("fixed"), aim = { id: "f", weapon, to, bow: { x: -36, y: 24 }, size: 1, fixed }; it.ready([aim], 9); if (t > -5) it.add(aim, 0, 1); it.ready([aim], 9); const away = it.away(t + 1, () => home, z), a = away.get("f"), at = { x: home.x + (a?.x ?? 0), y: home.y + (a?.y ?? 0) };
    it.draw(g, t + 1, t + 1, () => at, away, z, () => 1, () => metalOf(q.get("of") ?? "picket")); g.translate(at.x, at.y); g.rotate(a?.lean ?? 0); g.beginPath(); for (const [x, y] of [[-40, 27], [-14, -14], [40, -30], [48, -18], [20, 22]] as const) g.lineTo(x, y); g.closePath(); g.fillStyle = "#0d1114"; g.fill(); g.strokeStyle = "#7e8d99"; g.lineWidth = 1; g.stroke(); g.restore();
    g.fillStyle = "#c8d2da"; g.fillText(j === 0 ? weapon : `${t}`, j * cw + 6, i * ch + 14); g.fillStyle = "#ff8b78"; g.fillRect(j * cw + to.x - 2, i * ch + to.y - 2, 4, 4); if (j === 0) mark(g, weapon, j * cw + 24, i * ch + 34, 26, "#ffc9bd");
  }));
  show(); (globalThis as { ready?: Promise<unknown> }).ready = new Promise((r) => setTimeout(r, 1500)).then(show);
} else if (scene === "pictures") { document.getElementById("side")?.remove(); (globalThis as { ready?: Promise<unknown> }).ready = (async () => { for (const [i, kind] of KINDS.entries()) for (const [j, wreck] of [false, true, true].entries()) { const im = new Image(); im.src = await hullPicture({ kind, id: j === 2 ? `other${i}` : `w${i}`, wreck, hurt: wreck ? 1 : 0 }, 260, 260); im.style.cssText = `position:absolute;left:${20 + i * 280}px;top:${20 + j * 290}px`; document.body.append(im); await im.decode(); } })(); }
else if (fixed) { draw(0); (globalThis as { ready?: Promise<unknown> }).ready = (async () => {
  const cast = { hands: scene === "hands" ? [...HANDS] : ["plain", "coil", "fist", "seam", "plain"], foes: KINDS }, t0 = performance.now(); await ready(cast, 60000); if (!q.has("again")) return;
  const t1 = performance.now(); draw(0); hulls.dispose(); arms.dispose(); await new Promise((r) => setTimeout(r, 4000)); const t = performance.now(); await ready(cast); const t2 = performance.now(); hulls = takeHulls(el("stage"), "hulls"); arms = takeArms(el("stage"), "arms", () => null); fit(); document.body.classList.remove("still"); el("facts").textContent = `first ${(t1 - t0).toFixed(0)} ms, again ${(t2 - t).toFixed(1)} ms, taken in ${(performance.now() - t2).toFixed(1)} ms, ${document.querySelectorAll("canvas").length} canvases`;
})().then(() => strip(num("t", 0) + num("after", 0))); } else {
  let spent = 0; const loop = (ms: number): void => { requestAnimationFrame(loop); const t0 = performance.now(); draw(ms / 1000); spent = spent * 0.95 + (performance.now() - t0) * 0.05; }; requestAnimationFrame(loop); setInterval(() => { el("facts").textContent = `${spent.toFixed(2)} ms of ours a frame`; }, 500);
  const button = (name: string, on: () => void): void => { const b = document.createElement("button"); b.textContent = name; b.onclick = on; el("acts").append(b); };
  button("something fast", () => stops(performance.now() / 1000)); button("the turn ends", () => rubs(performance.now() / 1000)); button("break one", () => { const i = KINDS.findIndex((_, n) => !broken.has(n)); if (i < 0) return; hulls.breaks(`f${i}`, `w${i}`); broken.set(i, performance.now() / 1000); });
}
