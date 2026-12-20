// The kept look, `vigil` (T6 r3, 2026-12-19; docs/yard/only-skating/style/packet-vigil.md): the look is code under
// `client/skin/`, so what the style stage promises of it is held here, where `pnpm gfx` runs it.
//
// - The pose plan (style/poses.json) is one the art check reads, paints an idle, an attack and a hit for every foe,
//   and lists every move the rig makes in code.
// - The cast answers every foe of the pack: a built figure for a built party, a plain stand-in for the rest, never a
//   throw (a throw sends the whole stage to its 2D fallback).
// - The look has two settings, the asked step and one step beyond (L138), and both plug into the shell's stage.
// - Nothing of the look is asked of the image tool: the art plan counts no picture to paint (LN526, LN527), and the
//   packet is in the one format the catalog reads.
// - The manifest names the kept style, and its packet and references are on disk.

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as T from "three";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { artPaths, artPlan, loadGame, packetFile } from "../../../../tools/art/catalog.ts";
import { parsePosePlan } from "../../../../tools/art/check/game.ts";
import { art } from "../../art/tables.ts";
import { game } from "../../content/index.ts";
import { aliases, makeCast, setPose } from "../skin/cast.ts";
import { heights } from "../skin/pictures.ts";
import { guardPoses, type Move, skaterPoses, timings } from "../skin/poses.ts";
import { vigil, vigilBeyond } from "../skin/theatre.tsx";
import { battles, icons, trickNames } from "../skin/ui.ts";

const ROOT = join(import.meta.dirname, "../../../../..");
const STYLE = "vigil";
const ENEMIES = Object.keys(game.content.enemies);
/** The parties the style stage built a figure for, by the cast's own names. */
const BUILT = ["scuff", "velvet", "wheels", "levy", "unbending", "attendant", "alabaster", "greedygut", "bailiff", "pay_wagon"];
/** The foes of the pack whose party is not built yet: each draws the plain stand-in (the packet's glance table). */
const STAND_INS = ["provost", "sister", "wright", "marshal", "shrine_walker", "crawler", "owing", "privateer", "huntsman", "swarm_mother", "mummer", "seer"];

/**
 * A canvas that draws nothing, for the look's run-time textures: the rigs are built in Node, where there is no page.
 * Every drawing call is a no-op; a read of pixels gives a clear image of the size asked.
 */
function blankCanvas(): unknown {
  const canvas = { width: 1, height: 1, style: {}, getContext: () => ctx, toDataURL: () => "data:," };
  const image = (w: number, h: number): unknown => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) });
  const made: Record<string, unknown> = {
    canvas,
    getImageData: (_x: number, _y: number, w: number, h: number) => image(w, h),
    createImageData: (w: number, h: number) => image(w, h),
    measureText: () => ({ width: 0 }),
  };
  const ctx: unknown = new Proxy(made, {
    get: (t, k: string) => (k in t ? t[k] : (t[k] = /^create/.test(k) ? () => ({ addColorStop: () => undefined }) : () => undefined)),
    set: () => true,
  });
  return canvas;
}

describe("the kept look, vigil", () => {
  beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));
  afterAll(() => void vi.unstubAllGlobals());

  it("is the style the manifest names, with its packet and its references on disk", () => {
    const m = readManifest("only-skating");
    expect(m.art?.style).toBe(STYLE);
    expect(packetFile(m, STYLE)).toBe(join(ROOT, "docs/yard/only-skating/style", `packet-${STYLE}.md`));
    expect(existsSync(join(ROOT, m.art!.references!))).toBe(true);
  });

  it("asks the image tool for nothing: every picture is rendered from the look's code", async () => {
    const m = readManifest("only-skating");
    const l = await loadGame(m);
    const recipe = l.packet(STYLE, packetFile(m, STYLE)!);
    const plan = artPlan(l, { style: STYLE, recipe, paths: artPaths(m, STYLE) });
    expect(plan.pictures).toBe(0);
    expect(plan.drawn.map((d) => d.what).sort()).toEqual(["card", "face", "figure", "panel", "place", "relic"]);
  });

  it("plans an idle, an attack and a hit for every foe, and every move the rig makes in code", () => {
    const plan = parsePosePlan(JSON.parse(readFileSync(join(ROOT, "yard/games/only-skating/style/poses.json"), "utf8")), "style/poses.json");
    expect(plan.painted).toEqual(["idle", "attack", "hit"]);
    const moves = new Set<string>([...skaterPoses, ...guardPoses, "flip", "sit", "march", ...Object.keys(timings).filter((k) => k !== "contact")]);
    for (const move of moves) expect(plan.painted.includes(move) || plan.code.includes(move), move).toBe(true);
  });

  it("answers every foe of the pack with a built figure or the plain stand-in, and never throws", () => {
    const named = (id: string): string => aliases[id] ?? id;
    for (const id of ENEMIES) expect(BUILT.includes(named(id)) || STAND_INS.includes(id), id).toBe(true);
    // A stand-in is told from a built figure, so a party that is built stops being listed here.
    for (const id of STAND_INS) expect(BUILT.includes(named(id)), id).toBe(false);
    for (const id of ENEMIES) {
      const rig = makeCast(`enemy/${id}`);
      rig.animate(1.5, 1, 0);
      rig.animate(1.5, 0, 1);
      let meshes = 0;
      rig.root.traverse((o) => void ((o as { isMesh?: boolean }).isMesh === true && meshes++));
      expect(meshes, id).toBeGreaterThan(0);
    }
  });

  it("has two settings, the asked step and one step beyond (L138), each a plug for the shell's stage", () => {
    expect(vigil.step).toBe("asked");
    expect(vigilBeyond.step).toBe("beyond");
    for (const c of [vigil, vigilBeyond]) {
      expect(typeof c.makeCast).toBe("function");
      expect(typeof c.makeWorld).toBe("function");
    }
  });
});

// The T6 r3 referee's findings, held (run/results/T6/r3/p0/referee.md, findings 1 to 5): the hero is a grown woman,
// Velvet a woman, a foe's want never wears a kind of trick's symbol, the dome keeps the story's painted noon and no
// war sky, and the packet quotes the research's belongs rows in their own words.

const PACKET = join(ROOT, "docs/yard/only-skating/style", `packet-${STYLE}.md`);
const TABLES = join(ROOT, "yard/games/only-skating/art/tables.ts");
const FINALS = join(ROOT, "art-runs/yard-only-skating/final", STYLE);
const MEASURE = join(ROOT, "yard/tools/art/check");
/** Words that make Scuff a child or give her a child's age. The owner's secret ending has her kiss Velvet (LN622). */
const CHILD = /\b(girl|girls|kid|kids|child|children|teen|teens|teenage|teenager|thirteen|fourteen|fifteen|sixteen|seventeen)\b/i;
const MAN = /\b(he|him|his|himself|man|gentleman|mr)\b/i;

/** The lines of a packet section, from its `## ` heading to the next. */
function section(text: string, heading: string): string[] {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith(`## ${heading}`));
  if (at < 0) throw new Error(`no section "${heading}"`);
  const end = lines.findIndex((l, i) => i > at && l.startsWith("## "));
  return lines.slice(at + 1, end < 0 ? undefined : end);
}

/** A figure's head size and its height to the crown above what it stands on, both at the stage's scale. */
function stature(key: string, moves: readonly Move[]): { head: number; height: number } {
  let best = { head: 0, height: 0 };
  for (const move of moves) {
    const rig = makeCast(key);
    setPose(rig, move);
    rig.root.updateMatrixWorld(true);
    const crown = rig.root.getObjectByName("crown")!;
    const board = rig.root.getObjectByName("board");
    const size = crown.getWorldScale(new T.Vector3()).y;
    const top = crown.getWorldPosition(new T.Vector3()).y;
    const under = board === undefined ? -0.5 : board.getWorldPosition(new T.Vector3()).y;
    const k = heights[key]!;
    if ((top - under) * k > best.height) best = { head: size * k, height: (top - under) * k };
  }
  return best;
}

describe("the cast, the places and the packet as the story and the research have them", () => {
  beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));
  afterAll(() => void vi.unstubAllGlobals());

  it("writes Scuff as a grown woman wherever the look describes her, never a child", () => {
    const packet = readFileSync(PACKET, "utf8");
    expect(packet.split("\n").filter((l) => CHILD.test(l))).toEqual([]);
    const rows = packet.split("\n").filter((l) => l.startsWith("| **Scuff**") || l.startsWith("- **Scuff**"));
    expect(rows.length).toBe(2);
    for (const row of rows) expect(row, row).toMatch(/\bwoman\b/);
    const tables = readFileSync(TABLES, "utf8");
    expect(tables.split("\n").filter((l) => CHILD.test(l))).toEqual([]);
    expect(art.cast?.["player"]?.look).toMatch(/\bwoman\b/);
  });

  it("writes Velvet as a woman wherever the look describes her (LN614, LN620, LN622)", () => {
    const packet = readFileSync(PACKET, "utf8");
    const rows = packet.split("\n").filter((l) => l.startsWith("| **Velvet**") || l.startsWith("- **Velvet**"));
    expect(rows.length).toBe(2);
    for (const row of rows) {
      expect(row, row).toMatch(/\bwoman\b/);
      expect(row, row).not.toMatch(MAN);
    }
    const velvet = art.cast?.["villain"];
    if (velvet === undefined) throw new Error("the art tables name no villain");
    for (const words of [velvet.kind, velvet.noun, velvet.look, ...Object.values(velvet.poses ?? {})]) {
      expect(words, words).not.toMatch(MAN);
    }
    expect(velvet.look).toMatch(/\bwoman\b/);
  });

  it("builds Scuff with a grown head for her height: no larger than the grown cast's", () => {
    // Her height is to the crown above her board in her most upright ride; theirs is to the crown above the ground.
    const ratio = ({ head, height }: { head: number; height: number }): number => head / height;
    const scuff = ratio(stature("player", ["idle", "roll", "grind"]));
    const grown = ["villain", "mentor", "trooper", "sergeant"].map((k) => ratio(stature(k, ["idle"])));
    expect(scuff).toBeLessThanOrEqual(Math.max(...grown));
  });

  it("gives each foe's want and intent a symbol that is no kind of trick's (LN617)", () => {
    const kinds: readonly string[] = [...Object.keys(trickNames), "grip"];
    for (const [id, , , , , , status, intent, , want] of battles.flat()) {
      for (const mark of [want, intent, status.split(" ")[0]]) {
        if (mark === undefined) continue;
        expect(icons[mark], `${id}: ${mark}`).toBeDefined();
        expect(kinds, `${id}: ${mark}`).not.toContain(mark);
      }
    }
    // One drawing, one meaning: no two symbols share a drawing.
    const drawings = Object.values(icons);
    expect(new Set(drawings).size).toBe(drawings.length);
  });

  it("keeps the war sky out of the dome: its painted noon is blue, with no rose between the ribs", () => {
    // The story: "a painted noon between the ribs, even, cold and shadowless, the only blue sky left" (5.2). The dome's
    // place alone, measured with the art check's own colour method on the top quarter of the frame, above the plinths.
    const script = [
      "import json, sys",
      "import numpy as np",
      "from PIL import Image",
      "sys.path.insert(0, sys.argv[2])",
      "import measure as M",
      "a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)",
      "top = a[: a.shape[0] // 4].reshape(-1, 3)",
      "L = M.lab(top)",
      "tinted = top[np.hypot(L[:, 1], L[:, 2]) >= 12]",
      "n = np.bincount(M.band_of(M.hsv_hue(tinted)), minlength=12) / max(1, len(tinted))",
      "print(json.dumps({'tinted': len(tinted), **{b: float(v) for b, v in zip(M.BANDS, n)}}))",
    ].join("\n");
    const run = spawnSync("python3", ["-c", script, join(FINALS, "bg.dome.pool.webp"), MEASURE], { encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
    const share = JSON.parse(run.stdout) as { tinted: number; rose: number; magenta: number; azure: number; blue: number };
    expect(share.tinted).toBeGreaterThan(0);
    expect(share.rose + share.magenta, "rose and magenta, of the dome's tinted pixels").toBeLessThan(0.05);
    expect(share.azure + share.blue, "azure and blue, of the dome's tinted pixels").toBeGreaterThan(0.5);
  });

  it("quotes every belongs row it cites in that row's own words", () => {
    const rows = new Map<string, { look?: string }>();
    const dir = join(ROOT, "docs/yard/only-skating/research/belongs");
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
      for (const r of (JSON.parse(readFileSync(join(dir, f), "utf8")) as { rows: { id: string; look?: string }[] }).rows) rows.set(r.id, r);
    }
    const table = section(readFileSync(PACKET, "utf8"), "Belongs to one work").filter((l) => l.startsWith("| ") && !/^\|\s*-/.test(l));
    const cited = table.slice(1).flatMap((l) => [...l.matchAll(/\b[a-z]+-\d+\b/g)].map((m) => ({ id: m[0], line: l })));
    expect(cited.length).toBeGreaterThan(0);
    for (const { id, line } of cited) {
      const row = rows.get(id);
      expect(row, `${id} is a belongs row`).toBeDefined();
      if (row?.look !== undefined) expect(line, id).toContain(`"${row.look}"`);
    }
  });
});
