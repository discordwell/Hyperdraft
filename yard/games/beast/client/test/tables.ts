// The tables that are measured off the figures of the 3D cast and written down, for the cast itself comes behind the title (site.tsx):
//   skin/reach.ts (`CAST_REACH`, `CAST_RIGHT`), skin/cast-drawn.ts, skin/outlines.ts, skin/big/sheet-2006-lies.ts.
// After a figure has changed or a new one has come, one command writes them all anew, from yard/ (`COMMAND`):
//   TABLES=write node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/figures.test.tsx
// What a stale line does to a fight, figures.test.tsx sees. The sheet is never held against today's: the same cloth falls a
// little otherwise on another machine.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { game } from "../../content/index.ts";
import { keyOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { ROLE_ART, figureFeet, look } from "../art.tsx";
import { lies } from "../skin/big/scp_2006.ts";
import { packed } from "../skin/big/sheet_2006.ts";
import { shotsOf } from "../skin/body/film-files.ts";
import { foeOf } from "../skin/body/foes.ts";
import { figureOf, makeCast } from "../skin/cast.ts";
import { DOORMAN_READY, READY, type Stance, stanced } from "../skin/foe-acts.ts";
import { OUTLINES } from "../skin/outlines.ts";
import { CAST_REACH, FIRST_REACH } from "../skin/reach.ts";
import { wearBodies } from "./body-files.ts";
import { UNIT, drawnOf, pointsOf } from "./drawn.ts";
import { outlineOf } from "./outline-of.ts";

export const COMMAND = "TABLES=write node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/figures.test.tsx";
const SKIN = join(import.meta.dirname, "../skin");

const KEY = /^[a-z_]\w*$/i;
/** A row's value as the tables have it: a number, a list of them, or a line of named ones. */
const said = (it: unknown): string => (Array.isArray(it) ? `[${it.join(", ")}]` : typeof it === "object" && it !== null ? `{ ${Object.entries(it).map(([k, v]) => `${KEY.test(k) ? k : JSON.stringify(k)}: ${said(v)}`).join(", ")} }` : String(it));

/** Has the table `name` of skin/`file` hold these rows and no others, by their keys' order. */
function writeTable(file: string, name: string, rows: Readonly<Record<string, unknown>>): void {
  const path = join(SKIN, file), text = readFileSync(path, "utf8"), says = text.indexOf(`export const ${name}:`), from = text.indexOf(" = {\n", says), to = text.indexOf("\n};", from);
  if (says < 0 || from < 0 || to < 0) throw new Error(`${file} has no table ${name}`);
  const lines = Object.keys(rows).sort().map((key) => `  ${JSON.stringify(key)}: ${said(rows[key])},`);
  writeFileSync(path, `${text.slice(0, from)} = {\n${lines.join("\n")}${text.slice(to)}`);
}

/** Every figure's art key; the Extra Dog on its feet is one of its own (table.tsx `gotUp`). */
export const KEYS: readonly string[] = [...new Set(["hero", ...Object.keys(game.content.enemies), "beast_a3_extra_dog_up"].map((id) => (id === "hero" ? id : look.figureArt(id))))].sort();

/** How a thing stands in the row by its own rule (table.tsx `stanceOf`), beside how it stands before a blow (`READY`). */
export const BY_RULE: Readonly<Record<string, readonly Stance[]>> = {
  hands: ["holds"], clerk: ["snaps"], copy: ["apes"], vents: ["hides"], kennel_dog: ["listens"], head: ["order"], big_moth: ["leans"], spider: ["thins"],
  scp_2006: ["seen_it"], scp_1471: ["lays_by"], scp_939: ["hears"], scp_3199: ["egg", "tiny"], scp_096: ["sobs", "seen"], scp_173: ["watched"], scp_035: ["fell"], scp_049: ["writes"], scp_106: ["in_wall"], scp_914: ["ajar", "gapes", "fine", "veryFine", "rough", "coarse"],
  gate_one: Object.values(DOORMAN_READY), gate_two: Object.values(DOORMAN_READY), gate_chains: Object.values(DOORMAN_READY), gate_fire: Object.values(DOORMAN_READY),
};

const up2 = (n: number): number => Math.ceil(Math.round(n * 1e4) / 100) / 100 + 0;
/** The box of a figure's art key as `CAST_DRAWN` has it: rounded up, so no part is left out. */
const boxOf = (art: string): readonly [number, number, number] => {
  const { left, right, up } = drawnOf(art, true);
  return [up2(left), up2(right), up2(up)];
};

/** Whether it stands on the stage in photographs. */
const filmedAs = (key: string): boolean => shotsOf(foeOf(figureOf(key) ?? "") ?? figureOf(key) ?? "", 0) !== null;
/** How far each figure reaches at rest. */
function writeReach(): void {
  const keys = [...Object.keys(game.content.enemies).filter((id) => !staysIn(id)).map((id) => look.figureArt(id)), ...Object.values(ROLE_ART)];
  writeTable("reach.ts", "CAST_REACH", Object.fromEntries([...new Set([...Object.keys(CAST_REACH), ...keys.filter((key) => FIRST_REACH[key] === undefined)])].map((key) => {
    // Of one who is photographed the picture he stands in, and not the other two that are there unseen (2026-12-28: a row made room for all of them).
    const { root, animate } = makeCast(key), filmed = filmedAs(key);
    if (filmed) {
      animate(0, 0, 0);
      root.updateMatrixWorld(true);
    }
    const size = (filmed ? new THREE.Box3().setFromPoints(pointsOf(root, 2000)) : new THREE.Box3().setFromObject(root, true)).getSize(new THREE.Vector3());
    return [key, Math.round(((UNIT * size.x) / 2 / size.y) * 1000) / 1000];
  })));
}

/** How far right each is drawn, however it stands. */
function writeRight(): void {
  const measured = Object.keys(game.content.enemies).filter((id) => !staysIn(id)).map((id) => {
    const art = look.figureArt(id), ready = READY[keyOf(id)] ?? [];
    const ways = [...(typeof ready === "string" ? [ready] : Object.values(ready)), ...(BY_RULE[keyOf(id)] ?? [])];
    const right = Math.max(...[art, ...ways.map((so) => stanced(art, so)), stanced(art, ...ways.slice(0, 2))].map((key) => drawnOf(key, true).right));
    return [art, Math.ceil((right - figureFeet(art)) * 100) / 100] as const;
  });
  writeTable("reach.ts", "CAST_RIGHT", Object.fromEntries(measured));
}

/** How far round each boss is drawn, however it stands. */
function writeDrawn(): void {
  const measured: Record<string, Record<string, readonly [number, number, number]>> = {};
  for (const [id, def] of Object.entries(game.content.enemies)) {
    if (def.role !== "boss" || staysIn(id)) continue;
    const art = look.figureArt(id), ready = READY[keyOf(id)] ?? [], moves = typeof ready === "string" ? [ready] : Object.values(ready), rules = BY_RULE[keyOf(id)] ?? [];
    const boxes: Record<string, readonly [number, number, number]> = (measured[art] ??= { rest: boxOf(art) });
    for (const so of [...moves, ...rules, "sleeps" as const]) boxes[so] = boxOf(stanced(art, so));
    // Its rule and its move together, where that is more than both, or much less.
    for (const rule of rules) for (const move of moves) {
      const both = boxOf(stanced(art, rule, move)), past = both.map((n, i) => n - Math.max(boxes[rule]![i]!, boxes[move]![i]!));
      if (rule !== move && past.some((n) => n > 0.02 || n < -0.1)) boxes[`${rule}+${move}`] = both;
    }
  }
  writeTable("cast-drawn.ts", "CAST_DRAWN", measured);
}

async function writeOutlines(): Promise<void> {
  await wearBodies();
  // One who is photographed is a sheet with his picture on it: his outline would be the sheet's, so he keeps the one he had.
  const lines = KEYS.map((key) => { const had = OUTLINES[key], [frame, box, path] = had !== undefined && filmedAs(key) ? had : outlineOf(makeCast(key)); return `  "${key}": [[${frame.join(", ")}], [${box.join(", ")}], "${path}"],\n`; });
  writeFileSync(join(SKIN, "outlines.ts"), `// Never by hand. After a figure has changed or a new one has come, from yard/: ${COMMAND}
//
// The dark outline of every figure of the 3D cast, as the stage stands it, at rest: what stands in its place until its
// picture is there, and on a page that draws no 3D (outline.ts).

/**
 * In points, 320 to the figure's height, from the middle between its feet, down being more: the square its still is taken in
 * (its corner, its side); the box round the outline (left, top, right, bottom); the outline as an SVG path.
 */
export type Outline = readonly [frame: readonly [left: number, top: number, side: number], box: readonly [left: number, top: number, right: number, bottom: number], path: string];

export const OUTLINES: Readonly<Record<string, Outline>> = {
${lines.join("")}};
`);
}

export async function writeTables(): Promise<void> {
  writeReach();
  writeRight();
  writeDrawn();
  writeFileSync(join(SKIN, "big/sheet-2006-lies.ts"), `// Never by hand: how the sheet of SCP-2006 lies on it, worked out by \`lies\` (scp_2006.ts) and written by ${COMMAND}\nexport const LIES = "${packed(lies())}";\n`);
  await writeOutlines();
}
