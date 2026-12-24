// Whether the music can be told apart, since whoever writes it cannot hear it: lays what the page would play in each state of the
// game (beds.ts), three minutes of each, and measures it. From yard/:
//
//   node games/moult/client/audio/told.ts OUT [states that begin so, with commas between]
//
// For each: what plays, its loudness (LUFS, with the music's own gain on), the loudest and the quietest three seconds, and
// where its energy lies. Then every ten seconds of each is held against what the others sound like on the whole (level by
// band, how that moves, how many strokes a second), and the table says how often it is taken for itself: "told". A WAV of each
// is left in OUT.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ObsOf } from "../../../../packages/shell/src/game.ts";
import type { PageKind } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import type { BedName } from "./beds.ts";
import { BEDS, at, bed } from "./beds.ts";
import { Filter, db } from "./matter.ts";
import { LEVELS } from "./mix.ts";
import { r128, round, shares, wav } from "./render.ts";

const RATE = 16_000, LONG = 180;
type State = { readonly name: string; readonly act: 1 | 2 | 3; readonly page?: PageKind; readonly foe?: string; readonly shell?: number; readonly hp?: number; readonly low?: boolean; readonly won?: boolean; readonly pairs?: number };
const hard = (act: number): string => Object.values(game.content.cases).find((c) => c.act === act && (game.content.enemies as Readonly<Record<string, { readonly role: string }>>)[c.enemies[0]!.enemy]?.role === "elite")!.enemies[0]!.enemy;
const plain = (act: number): string => Object.values(game.content.cases).find((c) => c.act === act && c.enemies.every((e) => (game.content.enemies as Readonly<Record<string, { readonly role: string }>>)[e.enemy]?.role === undefined || !["elite", "boss"].includes((game.content.enemies as Readonly<Record<string, { readonly role: string }>>)[e.enemy]!.role)))!.enemies[0]!.enemy;
const BOSSES = { 1: ["stag", "wallfish", "hornet", "dor"], 2: ["number_nine", "robber", "victualler", "upholsterer", "porter"], 3: ["kings_tongue", "dowager_1", "king_at_nineteen"] } as const;
const STATES: readonly State[] = [
  { name: "title", act: 1, page: "title" },
  ...([1, 2, 3] as const).flatMap((act): State[] => [
    { name: `${act} map`, act, page: "run" }, { name: `${act} fight`, act, foe: plain(act) }, { name: `${act} fight, bare`, act, foe: plain(act), shell: 0 }, { name: `${act} fight, thick`, act, foe: plain(act), shell: 30 }, { name: `${act} fight, dying`, act, foe: plain(act), hp: 0.1 },
    { name: `${act} hard`, act, foe: hard(act) }, ...BOSSES[act].map((b): State => ({ name: `${act} boss ${b}`, act, foe: b })), ...(act === 1 ? [15, 9, 4].map((pairs): State => ({ name: `1 boss forty_legs, ${pairs}`, act, foe: "forty_legs", pairs })) : []), { name: `${act} lost`, act, page: "ending" },
  ]),
  ...["king", "robber", "hornet", "dor", "forty_legs", "upholsterer", "porter", "her", "open"].map((s): State => ({ name: `loy ${s}`, act: 3, foe: `loy_${s}`, pairs: 15 })), { name: "loy sits", act: 3, foe: "loy" },
  { name: "won", act: 3, page: "ending", won: true },
];
/** What the page would play, asked as the page asks it. */
function wants({ act, page, foe, shell = 12, hp = 0.9, low = false, won = false, pairs = 0 }: State): readonly BedName[] {
  const run = { act, hp: 100 * hp, maxHp: 100, map: null };
  const screen = foe === undefined ? { view: won || page === "ending" ? "over" : "map", result: won ? "won" : "lost" } : { view: "encounter", block: shell, enemies: [{ enemy: foe, hp: low ? 10 : 100, maxHp: 100, traits: [{ id: "pairsLeft", n: pairs }] }] };
  return bed(page ?? "fight", at({ run, screen } as unknown as ObsOf<Shape>));
}

const drawn = new Map<BedName, { readonly l: Float32Array; readonly r: Float32Array; readonly rate: number }>();
async function mixed(names: readonly BedName[]): Promise<readonly [Float32Array, Float32Array]> {
  const out = [new Float32Array(LONG * RATE), new Float32Array(LONG * RATE)] as const, gain = db(LEVELS.gain.music);
  for (const name of names) {
    if (!drawn.has(name)) drawn.set(name, await round(BEDS[name]));
    const { l, r, rate } = drawn.get(name)!;
    for (const [to, from] of [[out[0], l], [out[1], r]] as const) for (let i = 0; i < to.length; i++) {
      const p = ((i * rate) / RATE) % from.length, a = Math.floor(p);
      to[i]! += gain * (from[a]! + (p - a) * (from[(a + 1) % from.length]! - from[a]!));
    }
  }
  return out;
}

const BANDS = [60, 120, 240, 480, 960, 1920, 3840] as const, HOP = RATE / 20;
/** Level by band every 50 ms, dB. */
function frames(x: Float32Array): readonly Float32Array[] {
  return BANDS.map((f) => {
    const one = new Filter(RATE), e = new Float32Array(Math.floor(x.length / HOP));
    for (let i = 0; i < e.length * HOP; i++) (one.step(x[i]!, f, 1.4), (e[Math.floor(i / HOP)]! += one.band ** 2));
    return e.map((v) => 10 * Math.log10(v / HOP + 1e-9));
  });
}
/** What ten seconds from `from` on sound like. */
function features(bands: readonly Float32Array[], from: number): readonly number[] {
  const n = 200, mean = (v: ArrayLike<number>): number => Array.from(v).reduce((s, x) => s + x, 0) / v.length;
  return bands.flatMap((b) => {
    const w = b.subarray(from, from + n), m = mean(w), strokes = Array.from(w).filter((v, i) => i > 1 && v - w[i - 2]! > 6 && v > m).length;
    return [m, Math.sqrt(mean(w.map((v) => (v - m) ** 2))) * 1.5, strokes * 0.6];
  });
}

const [, , out = "/tmp/moult-told", only = ""] = process.argv;
mkdirSync(out, { recursive: true });
const n = (v: number, w = 6): string => v.toFixed(1).padStart(w), all: { readonly name: string; readonly of: readonly (readonly number[])[] }[] = [];
console.log("state                      LUFS   3s+   3s- | <120 <480  <2k  >2k | plays");
for (const s of STATES.filter((x) => only.split(",").some((o) => x.name.startsWith(o)))) {
  const names = wants(s), [l, r] = await mixed(names), file = join(out, `${s.name.replace(/[ ,]+/g, "-")}.wav`);
  writeFileSync(file, wav([l, r], RATE));
  const mono = l.map((v, i) => (v + r[i]!) / 2), bands = frames(mono);
  const threes = Array.from({ length: LONG / 3 }, (_, k) => 10 * Math.log10(mono.subarray(k * 3 * RATE, (k + 1) * 3 * RATE).reduce((p, v) => p + v * v, 0) / (3 * RATE) + 1e-9));
  console.log(`${s.name.padEnd(25)} ${n(r128(file).lufs, 5)} ${n(Math.max(...threes), 5)} ${n(Math.min(...threes), 5)} | ${shares(mono, RATE, [120, 480, 2000]).map((v) => n(v, 4).replace(/\.\d$/, "").padStart(4)).join(" ")} | ${names.join(" ")}`);
  all.push({ name: s.name, of: Array.from({ length: LONG / 5 - 1 }, (_, k) => features(bands, k * 100)) });
}
const middle = (xs: readonly (readonly number[])[]): readonly number[] => xs[0]!.map((_, i) => xs.reduce((p, x) => p + x[i]!, 0) / xs.length);
// The act, and in it: the road, a fight, a hard one, a boss (Loy is one, and a sitter), an end.
const kindOf = (name: string): string => (name.startsWith("loy") ? (name === "loy sits" ? name : "3 boss") : name.replace(/^(\d \w+).*/, "$1"));
const kinds = new Map<string, { right: number; all: number }>();
console.log("\ntold in ten seconds, among all of these; what it is taken for else");
for (const a of all) {
  const taken = new Map<string, number>();
  for (const [k, w] of a.of.entries()) {
    const nearest = all.map((b) => ({ name: b.name, far: middle(b === a ? b.of.filter((_, j) => Math.abs(j - k) > 1) : b.of).reduce((p, v, i) => p + (v - w[i]!) ** 2, 0) })).reduce((p, q) => (q.far < p.far ? q : p)).name;
    taken.set(nearest, (taken.get(nearest) ?? 0) + 1);
    const kind = kinds.get(kindOf(a.name)) ?? { right: 0, all: 0 };
    kinds.set(kindOf(a.name), { right: kind.right + Number(kindOf(nearest) === kindOf(a.name)), all: kind.all + 1 });
  }
  const share = (x: number): string => `${Math.round((100 * x) / a.of.length)}%`;
  console.log(`${a.name.padEnd(25)} ${share(taken.get(a.name) ?? 0).padStart(5)}   ${[...taken].filter(([b]) => b !== a.name).sort((p, q) => q[1] - p[1]).slice(0, 3).map(([b, x]) => `${b} ${share(x)}`).join(", ")}`);
}
console.log(`\nthe act and the kind of page told: ${[...kinds].map(([k, { right, all: of }]) => `${k} ${Math.round((100 * right) / of)}%`).join(", ")}`);
const short = Object.entries(BEDS).filter(([, b]) => b.seconds < 90).map(([id, b]) => `${id} ${b.seconds}`);
console.log(short.length === 0 ? "no loop under 90 s" : `under 90 s: ${short.join(", ")}`);
