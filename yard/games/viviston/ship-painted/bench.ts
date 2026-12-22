// The bench: ?n=8&from=side&turn=0&zoom=1&t=3 for a still; without them, the panel.
import type { Part } from "../ship/index.ts";
import type { Reach } from "../client/fight/arms-types.ts";
import { HANDS, createArms } from "./arms.ts";
import { createShip } from "./index.ts";

const q = new URLSearchParams(location.search), num = (k: string, or: number): number => (q.has(k) ? Number(q.get(k)) : or), el = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
if (q.has("t")) document.body.classList.add("still");
const ship = createShip(el("ship"));
if (q.has("t")) ship.freeze(num("t", 0));
const KINDS = ["gland", "gun", "maw", "plate", "spine", "nerve", "gun", "lung", "claw", "eye", "battery", "sail", "tendril", "engine", "rib", "mast"];
/** Her as the pages would tell of her: ten that she set out with, `n` that joined, and containers in the bays they have not taken. */
export function herWith(n: number, level: number): Part[] {
  const at = (rack: number): number => 0.83 - (0.66 * (rack + 0.5)) / 16, order = [2, 7, 11, 14, 3, 6, 10, 15, 0, 5, 9, 12, 1, 4, 8, 13], taken = new Set(order.slice(0, n));
  return [...Array.from({ length: n < 12 ? 5 : n < 26 ? 6 : 7 }, (_, i): Part => ({ id: `arm:${i}`, kind: "arm", origin: "grown" })), ...Array.from({ length: 10 }, (_, i): Part => ({ id: `start${i}`, kind: "gland", origin: "grown" })), ...Array.from({ length: 16 }, (_, i) => i).filter((i) => !taken.has(i)).map((i): Part => ({ id: `box:${i}`, kind: "container", origin: "cargo", at: at(i) })),
    ...Array.from({ length: n }, (_, i): Part => ({ id: `p${i}`, kind: KINDS[i % KINDS.length] as string, origin: i % 3 === 1 ? "taken" : "grown", at: at(order[i] ?? order[i % 16] as number), size: 1 + ((i * 7) % 5) * 0.12, level }))];
}
const state = { n: num("n", 8), level: num("level", 0), from: (q.get("from") ?? "side") as "side", turn: num("turn", 0), zoom: num("zoom", 1), part: q.get("part") ?? undefined };
const tell = async (): Promise<void> => { el("n").textContent = String(state.n); ship.view({ from: state.from, turn: state.turn, zoom: state.zoom, x: num("x", 0), y: num("y", 0), ...(state.part === undefined ? {} : { part: state.part }) }); await ship.set(herWith(state.n, state.level)); };
for (const [i, w] of (q.get("wounds") ?? "").split(",").entries()) if (w !== "") { const [size, held] = w.split(":"); ship.wound(i, Number(size), Number(held ?? 0)); }
if (num("arms", 0) > 0) ship.arms(false);
(globalThis as { ready?: Promise<void> }).ready = tell().then(() => ship.draw());
(globalThis as { ship?: unknown }).ship = ship;
for (const [id, key] of [["far", "n"], ["level", "level"], ["turn", "turn"], ["zoom", "zoom"]] as const) { const input = el(id) as HTMLInputElement; input.value = String(state[key]); input.oninput = () => { state[key] = Number(input.value); void tell(); }; }
const button = (where: string, name: string, on: () => void): void => { const b = document.createElement("button"); b.textContent = name; b.onclick = on; el(where).append(b); };
for (const from of ["side", "bow", "stern", "above", "close"]) button("views", from, () => { state.from = from as "side"; state.part = from === "close" ? "p0" : undefined; void tell(); });
for (let i = 0; i < 5; i++) { let s = 0; button("wounds", String(i), () => { s = (s + 1) % 3; ship.wound(i, s === 0 ? 0 : 0.9, s === 2 ? 1 : 0); }); }
for (const what of ["fire", "reach", "bite", "flinch", "glow"] as const) button("acts", what, () => void ship.act(`p${state.n - 1}`, what));
{ let shown = true; button("acts", "arms", () => ship.arms((shown = !shown))); }
button("acts", "hit her", () => ship.hit({ part: `rib:${Math.floor(Math.random() * 5)}` }, 1));
setInterval(() => { el("facts").textContent = `${ship.facts.frame.toFixed(1)} ms of ours a frame, ${Math.round(ship.facts.triangles / 1000)}k triangles, stage ${ship.facts.stage.toFixed(2)}`; }, 500);

// Her arms: they follow the mouse, each to its own place round it. ?arms=5 shows them in a still; ?shut=0.5&tired=0..1&tremble=0..1.
const many = num("arms", q.has("t") ? 0 : 5), over = el("over") as HTMLCanvasElement, arms = many > 0 ? createArms(over) : null, mouse = { x: innerWidth * 0.6, y: innerHeight * 0.2, down: num("shut", 0) }, held = Array.from({ length: many }, (_, i) => ({ x: innerWidth * (0.3 + 0.1 * i), y: innerHeight * 0.3 }));
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }); addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest("#panel")) mouse.down = 1; }); addEventListener("pointerup", () => { mouse.down = 0; });
const dress = (): void => arms?.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio)); dress(); addEventListener("resize", dress);
const size = num("size", 32);
export function reaches(now: number): Reach[] {
  return held.map((p, i): Reach => {
    const root = ship.place(`rib:${i % 5}`), to = q.has("t") ? { x: innerWidth * (0.2 + 0.15 * i + 0.03 * Math.sin(now * 1.1 + i)), y: innerHeight * (0.24 + 0.1 * (i % 2) + 0.05 * Math.sin(now * 1.7 + i * 2)) } : { x: mouse.x + (i - many / 2) * 90, y: mouse.y + ((i * 37) % 60) };
    p.x += (to.x - p.x) * (q.has("t") ? 1 : 0.12); p.y += (to.y - p.y) * (q.has("t") ? 1 : 0.12);
    return { id: `arm${i}`, looks: q.get("hand") ?? (HANDS[i % HANDS.length] as string), metal: i === 3, root, palm: p, on: mouse.down > 0.5 ? { ...p, r: size } : null, size, shut: q.has("shuts") ? i / Math.max(1, many - 1) : mouse.down, tremble: i === 4 ? num("tremble", 0) : 0, tired: i === 4 ? num("tired", 0) : 0, limp: 0, lit: 0 };
  });
}
const strip = (now: number): void => { ship.draw(); for (let i = 30; i >= 0; i--) arms?.draw(reaches(now - i / 60), now - i / 60, false); };
(globalThis as { strip?: unknown }).strip = strip;
if (many > 0) { if (q.has("t")) (globalThis as { ready?: Promise<unknown> }).ready = tell().then(() => new Promise((r) => setTimeout(r, 2500))).then(() => strip(num("t", 0))); else { const run = (ms: number): void => { requestAnimationFrame(run); arms?.draw(reaches(ms / 1000), ms / 1000, false); }; requestAnimationFrame(run); } }
