// The board alone, on the toy's rules: ?fight=pikes|mortar|comb|warden&deck=plain|strong|wild&seed=1&her=0

import type { Fight } from "../seam.ts";
import { mount } from "../mount.ts";
import { lasts } from "../play.ts";
import { STARTER_BODY } from "../../start.ts";
import { boxPart, partsOf } from "../../her.ts";
import { createShip } from "../../ship.ts";
import type { Ship } from "../../ship.ts";
import { toy } from "./toy.ts";

const q = new URLSearchParams(location.search), $ = (id: string) => document.getElementById(id) as HTMLElement;
let see = toy.start({ seed: +(q.get("seed") ?? 2), fight: q.get("fight") ?? "pikes", deck: q.get("deck") ?? "plain" }) as Fight;
let ship: Ship | null = null, lifted: readonly string[] = [];
const body = { ...STARTER_BODY, containers: see.things.filter((t) => t.kind === "crate").length };
const parts = () => partsOf(body).map((p) => (lifted.includes(p.id) ? { ...p, hurt: 0.97 } : p));
if (q.get("her") !== "0") { ship = createShip($("her"), { quality: "high" }); void ship.set(parts()); ship.arms(false); const at = innerHeight * 0.66; ship.view({ from: "side", zoom: 0.8 / 0.86, x: 0, y: at / innerHeight - 0.5 }); }
const back: Fight[] = [];
let played: { n: number; key: string; events: readonly never[] } | null = null, began: number | null = null, before = see;
const board = mount($("layers"), $("page"), {
  rules: toy, calm: q.has("calm"), say: () => undefined,
  her: { place: (id) => { const p = ship?.place(id); return p === undefined || p.r === 0 ? null : p; }, wound: (r, how) => ship?.wound(r, how), hit: (at, how) => ship?.hit(at, how), boxes: () => (ship === null ? [] : Array.from({ length: body.containers }, (_, i) => boxPart(i))), lifted: (ids) => { lifted = ids; void ship?.set(parts()); } },
  act(key) {
    const r = toy.step(see, key), ms = lasts(r.events);
    before = see; if (key === "end") back.length = 0; else back.push(see);
    see = r.state;
    played = { n: (played?.n ?? 0) + 1, key, events: r.events as never };
    if (ms > 0) { began = performance.now(); show(before); setTimeout(() => { began = null; show(see); }, ms); } else show(see);
  },
});
const show = (at: Fight): void => board.show({ see: at, next: see, played, clock: () => (began === null ? null : performance.now() - began), legal: new Set(began === null ? toy.legal(see) : []) });
const size = (): void => board.size(innerWidth, innerHeight, innerWidth < 1000 ? 26 : 54 * (innerWidth / 1728), innerWidth < 1000);
addEventListener("resize", size); size(); show(see);
$("end").onclick = () => board.stage.end();
$("undo").onclick = () => { const b = back.pop(); if (b !== undefined && began === null) { see = b; played = null; show(see); } };
Object.assign(globalThis, { bench: { get see() { return see; }, get busy() { return began !== null; }, stage: board.stage, rules: toy, get ship() { return ship; } } });
