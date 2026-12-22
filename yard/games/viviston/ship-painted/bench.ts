// The bench: ?n=8&from=side&turn=0&zoom=1&t=3 for a still; without them, the panel.
import type { Part } from "../ship/index.ts";
import { createShip } from "./index.ts";

const q = new URLSearchParams(location.search), num = (k: string, or: number): number => (q.has(k) ? Number(q.get(k)) : or), el = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
if (q.has("t")) document.body.classList.add("still");
const ship = createShip(el("ship"));
const KINDS = ["gland", "gun", "maw", "plate", "spine", "nerve", "gun", "lung", "claw", "eye", "battery", "sail", "tendril", "engine", "rib", "mast"];
/** Her as the pages would tell of her: ten that she set out with, `n` that joined, and containers in the bays they have not taken. */
export function herWith(n: number, level: number): Part[] {
  const at = (rack: number): number => 0.83 - (0.66 * (rack + 0.5)) / 16, order = [2, 7, 11, 14, 3, 6, 10, 15, 0, 5, 9, 12, 1, 4, 8, 13], taken = new Set(order.slice(0, n));
  return [...Array.from({ length: 10 }, (_, i): Part => ({ id: `start${i}`, kind: "gland", origin: "grown" })), ...Array.from({ length: 16 }, (_, i) => i).filter((i) => !taken.has(i)).map((i): Part => ({ id: `box:${i}`, kind: "container", origin: "cargo", at: at(i) })),
    ...Array.from({ length: n }, (_, i): Part => ({ id: `p${i}`, kind: KINDS[i % KINDS.length] as string, origin: i % 3 === 1 ? "taken" : "grown", at: at(order[i] ?? order[i % 16] as number), size: 1 + ((i * 7) % 5) * 0.12, level }))];
}
const state = { n: num("n", 8), level: num("level", 0), from: (q.get("from") ?? "side") as "side", turn: num("turn", 0), zoom: num("zoom", 1), part: q.get("part") ?? undefined };
const tell = async (): Promise<void> => { el("n").textContent = String(state.n); ship.view({ from: state.from, turn: state.turn, zoom: state.zoom, x: num("x", 0), y: num("y", 0), ...(state.part === undefined ? {} : { part: state.part }) }); await ship.set(herWith(state.n, state.level)); };
for (const [i, w] of (q.get("wounds") ?? "").split(",").entries()) if (w !== "") { const [size, held] = w.split(":"); ship.wound(i, Number(size), Number(held ?? 0)); }
if (q.has("t")) ship.freeze(num("t", 0));
(globalThis as { ready?: Promise<void> }).ready = tell().then(() => ship.draw());
(globalThis as { ship?: unknown }).ship = ship;
for (const [id, key] of [["far", "n"], ["level", "level"], ["turn", "turn"], ["zoom", "zoom"]] as const) { const input = el(id) as HTMLInputElement; input.value = String(state[key]); input.oninput = () => { state[key] = Number(input.value); void tell(); }; }
const button = (where: string, name: string, on: () => void): void => { const b = document.createElement("button"); b.textContent = name; b.onclick = on; el(where).append(b); };
for (const from of ["side", "bow", "stern", "above", "close"]) button("views", from, () => { state.from = from as "side"; state.part = from === "close" ? "p0" : undefined; void tell(); });
for (let i = 0; i < 5; i++) { let s = 0; button("wounds", String(i), () => { s = (s + 1) % 3; ship.wound(i, s === 0 ? 0 : 0.9, s === 2 ? 1 : 0); }); }
for (const what of ["fire", "reach", "bite", "flinch", "glow"] as const) button("acts", what, () => void ship.act(`p${state.n - 1}`, what));
button("acts", "hit her", () => ship.hit({ part: `rib:${Math.floor(Math.random() * 5)}` }, 1));
setInterval(() => { el("facts").textContent = `${ship.facts.frame.toFixed(1)} ms of ours a frame, ${Math.round(ship.facts.triangles / 1000)}k triangles, stage ${ship.facts.stage.toFixed(2)}`; }, 500);
