// The board alone: on the toy's rules, ?fight=pikes|mortar|comb|warden&deck=plain|strong|wild&seed=1, or on the fight's own (real.ts). &her=0: without her.

import { PARTS } from "../../../content/cards.ts";
import { NAMES, NAMES_PHONE, fold, named, pitch, under, whole } from "../ink.ts";
import type { Ev, Fight, Hand } from "../seam.ts";
import { mount } from "../mount.ts";
import { beats, lasts } from "../play.ts";
import { rules } from "../rules.ts";
import { speak } from "../speak.ts";
import { painted } from "../../art.ts";
import { STARTER_BODY } from "../../start.ts";
import { boxPart, partsOf } from "../../her.ts";
import { createShip } from "../../ship.ts";
import type { Ship } from "../../ship.ts";
import { realFight } from "./real.ts";
import { toy } from "./toy.ts";

const q = new URLSearchParams(location.search), $ = (id: string) => document.getElementById(id) as HTMLElement;
const game = q.has("real") ? realFight(q) : toyFight();
function toyFight(): ReturnType<typeof realFight> {
  let s = toy.start({ seed: +(q.get("seed") ?? 2), fight: q.get("fight") ?? "pikes", deck: q.get("deck") ?? "plain" }) as Fight;
  const before: Fight[] = [];
  return { see: () => s, legal: () => toy.legal(s), crates: s.things.filter((t) => t.kind === "crate").length, act(key) { const r = toy.step(s, key); if (key === "end") before.length = 0; else before.push(s); s = r.state; return r.events as readonly Ev[]; }, back() { const b = before.pop(); if (b === undefined) return false; s = b; return true; } };
}
let see = game.see(), ship: Ship | null = null, lifted: readonly string[] = [];
const body = { ...STARTER_BODY, containers: game.crates, racks: 16 };
const parts = () => partsOf(body).map((p) => (lifted.includes(p.id) ? { ...p, hurt: 0.97 } : p));
const phone = (): boolean => innerWidth < 1000;
if (q.get("her") !== "0") { ship = createShip($("her"), { quality: "high", still: q.has("still") }); void ship.set(parts()); ship.arms(false); ship.view({ from: "side", zoom: 0.8 / 0.86, x: 0, y: (phone() ? 0.54 : 0.57) - 0.5 }); }
let played: { n: number; key: string; events: readonly Ev[] } | null = null, began: number | null = null, before = see;
const board = mount($("layers"), $("page"), {
  rules: q.has("real") ? rules : toy, calm: q.has("still"), say: () => undefined, ...(q.has("real") ? { speak, said: new Set<string>() } : {}), city: painted("sky/viviston-far"),
  her: { coming: () => document.querySelector<HTMLElement>("canvas[data-her]")?.dataset["her"] === "coming", place: (id) => { const p = ship?.place(id); return p === undefined || p.r === 0 ? null : p; }, wound: (r, how) => ship?.wound(r, how), hit: (at, how) => ship?.hit(at, how), boxes: () => (ship === null ? [] : Array.from({ length: body.containers }, (_, i) => boxPart(i))), paint: (id) => ship?.paint(id) ?? null, canvas: () => document.querySelector("canvas[data-her]"), under: (x) => ship?.under(x) ?? null, lifted: (ids) => { lifted = ids; void ship?.set(parts()); } },
  act(key) {
    before = see;
    const events = game.act(key), ms = lasts(events);
    see = game.see();
    played = { n: (played?.n ?? 0) + 1, key, events };
    if (ms > 0) { began = performance.now(); show(before); setTimeout(() => { began = null; show(see); }, ms); } else show(see);
  },
});
const show = (at: Fight): void => board.show({ see: at, next: see, played, clock: () => (began === null ? null : performance.now() - began), legal: new Set(began === null ? game.legal() : []) });
const size = (): void => board.size(innerWidth, innerHeight, phone() ? 40 : 54 * (innerWidth / 1728), phone());
addEventListener("resize", () => { ship?.view({}); size(); }); size(); show(see);
see.wounds.forEach((w, r) => ship?.wound(r, w.n === 0 ? 0 : Math.min(1, 0.28 + w.n / 22)));
$("end").onclick = () => board.stage.end();
$("undo").onclick = () => { if (began === null && game.back()) { see = game.see(); played = null; show(see); } };
/** Every part grown every way, as its words stand under one of so many hands in this window: those not said whole, and those of which not one sentence has room. */
function cut(hands: number): { readonly parts: number; readonly short: readonly string[]; readonly none: readonly string[]; /** Names too wide for their place. */ readonly wider: readonly string[] } {
  const g = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D, z = Math.min(innerWidth / 1728, innerHeight / 934), small = phone(), room = pitch(innerWidth, small ? z * 1.42 : z, hands, small), wide = room.words, short: string[] = [], none: string[] = [], wider = new Set<string>();
  let parts = 0;
  for (const card of Object.keys(PARTS)) for (const way of [null, "own", "metal", "both"]) {
    const text = rules.words(see, { card, way } as unknown as Hand), it = whole(text, under(96, z), (x, px) => fold(g, x, wide, px * z)), shown = it.lines.join(" ");
    parts++;
    const name = rules.name({ card, way } as unknown as Hand);
    if (!(small ? named(g, name, room.name, NAMES_PHONE, 1) : named(g, name, room.name, NAMES, z)).fits) wider.add(name);
    if (it.more) (it.lines.length === 0 ? none : short).push(`${card} ${way}: ${shown}`);
  }
  return { parts, short, none, wider: [...wider] };
}
Object.assign(globalThis, { bench: { get see() { return see; }, get busy() { return began !== null; }, /** What happened last, and when: `[ms, event]`. */ get beats() { return beats(played?.events ?? []).list.map((b) => [Math.round(b.at), b.e]); }, stage: board.stage, get ship() { return ship; }, cut } });
