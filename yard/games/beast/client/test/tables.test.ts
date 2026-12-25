// The tables that are measured off the figures of the 3D cast and written down, for the cast itself comes behind the title (site.tsx):
//   skin/reach.ts (`CAST_REACH`, `CAST_RIGHT`), skin/cast-drawn.ts, skin/outlines.ts, skin/big/sheet-2006-lies.ts.
// After a figure has changed or a new one has come, this file writes them all anew, from yard/:
//   TABLES=write node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/tables.test.ts
// Here the outlines are held against the figures as they are today; what a stale line of reach.ts or cast-drawn.ts does to a fight
// whole-row.test.tsx sees. The sheet is never held against today's: the same cloth falls a little otherwise on another machine.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { roomOf } from "../../mechanics/cage/data.ts";
import { keyOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { ROLE_ART, figureFeet, figureScale, look } from "../art.tsx";
import { lies } from "../skin/big/scp_2006.ts";
import { packed } from "../skin/big/sheet_2006.ts";
import { makeCast } from "../skin/cast.ts";
import { DOORMAN_READY, READY, type Stance, stanced } from "../skin/foe-acts.ts";
import { pictureOr } from "../skin/outline.ts";
import { OUTLINES } from "../skin/outlines.ts";
import { CAST_REACH, FIRST_REACH } from "../skin/reach.ts";
import { wearBodies } from "./body-files.ts";
import { UNIT, drawnOf } from "./drawn.ts";
import { FINE, alike, covered, maskOf, outlineOf } from "./outline-of.ts";

const WRITES = process.env["TABLES"] === "write";
const COMMAND = "TABLES=write node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/tables.test.ts";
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

/** How a thing stands in the row by its own rule (table.tsx `stanceOf`), beside how it stands before a blow (`READY`). */
const BY_RULE: Readonly<Record<string, readonly Stance[]>> = {
  hands: ["holds"], clerk: ["snaps"], copy: ["apes"], vents: ["hides"], kennel_dog: ["listens"], head: ["order"], big_moth: ["leans"], spider: ["thins"],
  scp_2006: ["seen_it"], scp_1471: ["lays_by"], scp_939: ["hears"], scp_3199: ["egg", "tiny"], scp_096: ["sobs", "seen"], scp_173: ["watched"], scp_035: ["fell"], scp_049: ["writes"], scp_106: ["in_wall"], scp_914: ["ajar", "gapes", "fine", "veryFine", "rough", "coarse"],
  gate_one: Object.values(DOORMAN_READY), gate_two: Object.values(DOORMAN_READY), gate_chains: Object.values(DOORMAN_READY), gate_fire: Object.values(DOORMAN_READY),
};

const up2 = (n: number): number => Math.ceil(Math.round(n * 1e4) / 100) / 100 + 0;
/** The box of a figure's art key as `CAST_DRAWN` has it: rounded up, so no part is left out. */
const boxOf = (art: string): readonly [number, number, number] => {
  const { left, right, up } = drawnOf(art);
  return [up2(left), up2(right), up2(up)];
};

describe.runIf(WRITES)("written anew", () => {
  it("how far each figure reaches at rest", () => {
    const keys = [...Object.keys(game.content.enemies).filter((id) => !staysIn(id)).map((id) => look.figureArt(id)), ...Object.values(ROLE_ART)];
    writeTable("reach.ts", "CAST_REACH", Object.fromEntries([...new Set([...Object.keys(CAST_REACH), ...keys.filter((key) => FIRST_REACH[key] === undefined)])].map((key) => {
      const size = new THREE.Box3().setFromObject(makeCast(key).root, true).getSize(new THREE.Vector3());
      return [key, Math.round(((UNIT * size.x) / 2 / size.y) * 1000) / 1000];
    })));
  });

  it("how far right each is drawn, however it stands", () => {
    const measured = Object.keys(game.content.enemies).filter((id) => !staysIn(id)).map((id) => {
      const art = look.figureArt(id), ready = READY[keyOf(id)] ?? [];
      const ways = [...(typeof ready === "string" ? [ready] : Object.values(ready)), ...(BY_RULE[keyOf(id)] ?? [])];
      const right = Math.max(...[art, ...ways.map((so) => stanced(art, so)), stanced(art, ...ways.slice(0, 2))].map((key) => drawnOf(key).right));
      return [art, Math.ceil((right - figureFeet(art)) * 100) / 100] as const;
    });
    writeTable("reach.ts", "CAST_RIGHT", Object.fromEntries(measured));
  }, 120_000);

  it("how far round each boss is drawn, however it stands", () => {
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
  }, 120_000);

  it("how the sheet of SCP-2006 lies on it", () => writeFileSync(join(SKIN, "big/sheet-2006-lies.ts"), `// Never by hand: how the sheet of SCP-2006 lies on it, worked out by \`lies\` (scp_2006.ts) and written by ${COMMAND}\nexport const LIES = "${packed(lies())}";\n`));

  it("the outline of every figure", async () => {
    await wearBodies();
    const lines = KEYS.map((key) => { const [frame, box, path] = outlineOf(makeCast(key)); return `  "${key}": [[${frame.join(", ")}], [${box.join(", ")}], "${path}"],\n`; });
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
  }, 120_000);
});

/** The Extra Dog on its feet is a figure of its own (table.tsx `gotUp`). */
const KEYS = [...new Set(["hero", ...Object.keys(game.content.enemies), "beast_a3_extra_dog_up"].map((id) => (id === "hero" ? id : look.figureArt(id))))].sort();
/** Those the kept file has. */
const HAVE = KEYS.filter((key) => OUTLINES[key] !== undefined);

describe.skipIf(WRITES)("the outlines", () => {
  // Whoever stands in a body out of a file is measured by that, not by the man drawn in code under it, whom nobody sees.
  beforeAll(wearBodies);

  it("are the figures as they stand today, in the square a still fills", () => {
    const off = HAVE.flatMap((key) => {
      const figure = makeCast(key), kept = OUTLINES[key]!, today = outlineOf(figure);
      // Against the outline that would be written now: one drawn in thin lines (the Quiet Thing) loses a twentieth of itself as its corners are left out, though nothing of it has changed.
      const same = alike(covered(today), covered(kept)), traced = alike(maskOf(figure), covered(today), 1 / FINE), moved = Math.max(...today[0].map((x, i) => Math.abs(x - kept[0][i]!)));
      return same < 0.95 || traced < 0.9 || moved > 4 ? [`${key} ${same.toFixed(3)} ${traced.toFixed(3)} ${moved}`] : [];
    });
    expect(off, `these figures have changed: in yard/, ${COMMAND}`).toEqual([]);
  });

  // Regression (filmed on a slow line, 2026-12-24): the boss's paper on the plan stood empty for eight seconds, and a thing's
  // place in the Site's book and on the last page with it. "A figure that comes takes its place at once."
  it("stand in a figure's place on a page until its picture is there, in the square that fills", () => {
    for (const key of HAVE) {
      const [[x, y, side]] = OUTLINES[key]!, page = decodeURIComponent(pictureOr("waiting", key));
      expect(page, key).toContain(`viewBox="${x} ${y} ${side} ${side}"`);
      expect(page, key).toMatch(/<path d="M[^"]{40}/);
      expect(pictureOr("none", key), key).toBe(pictureOr("waiting", key));
      expect(pictureOr({ url: "blob:it" }, key)).toBe("blob:it");
    }
  });

  // As asked for (2026-12-24): "every outline is told apart from every other of the same room at the size of the stage".
  it("of two that meet in a room are never one shape at the size they stand there", () => {
    const masks = new Map(HAVE.map((key) => [key, covered(OUTLINES[key]!)]));
    const pairs = new Set<string>();
    for (const id of Object.keys(game.content.cases)) {
      const there = [...new Set(["hero", ...roomOf(game, game.content.cases[id as CaseId]!).map(look.figureArt)])].filter((key) => masks.has(key)).sort();
      there.forEach((a, i) => there.slice(i + 1).forEach((b) => pairs.add(`${a} ${b}`)));
    }
    const like = [...pairs].map((pair) => { const [a, b] = pair.split(" ") as [string, string]; return { pair, k: alike(masks.get(a)!, masks.get(b)!, figureScale(b) / figureScale(a)) }; });
    // Two people standing come nearest, Dr. Gears and a Forget-Me-Not, 0.81 of one shape: a bare head beside a pack at the shoulder.
    expect(like.filter((x) => x.k > 0.82)).toEqual([]);
  });
});
