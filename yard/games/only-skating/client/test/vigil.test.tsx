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
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { artPaths, artPlan, loadGame, packetFile } from "../../../../tools/art/catalog.ts";
import { parsePosePlan } from "../../../../tools/art/check/game.ts";
import { art } from "../../art/tables.ts";
import { game } from "../../content/index.ts";
import { aliases, makeCast, setPose } from "../skin/cast.ts";
import { heights, panel } from "../skin/pictures.ts";
import { guardPoses, type Move, skaterPoses, timings } from "../skin/poses.ts";
import { vigil, vigilBeyond } from "../skin/theatre.tsx";
import { glyphs } from "../glyphs.tsx";
import { stash } from "../skin/home.ts";
import { mapPage } from "../skin/map.ts";
import { type Stage, stage } from "../skin/stage.ts";
import * as ui from "../skin/ui.ts";
import { type FightState, fights, fightOverlay, icons, kicktail, lineReadout, narration, overlayHeight, type TrickMark, trickNames, violet } from "../skin/ui.ts";
import { makeWorld, places } from "../skin/world.ts";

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
    for (const { key, intent, chips } of fights.flatMap((f) => f.foes)) {
      for (const mark of [...intent.map(([s]) => s), ...chips.map(([s]) => s)]) {
        expect(icons[mark], `${key}: ${mark}`).toBeDefined();
        expect(kinds, `${key}: ${mark}`).not.toContain(mark);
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

// The T6 r4 lookers' findings, held (run/results/T6/r4/p0/looker-rules.md, looker-screen.md, looker-first-timer.md):
// what each composed screen draws, read from its markup (`data-mark` tags every mark, drawing nothing), and the places
// and figures read from the look's own code.

/** Each group the markup tags `data-mark="<what>"`: its data attributes, and what it draws inside. */
function marks(svg: string, what: string): { attrs: Record<string, string>; inner: string }[] {
  const out: { attrs: Record<string, string>; inner: string }[] = [];
  for (const m of svg.matchAll(new RegExp(`<g data-mark="${what}"([^>]*)>`, "g"))) {
    const attrs: Record<string, string> = {};
    for (const a of m[1]!.matchAll(/data-([a-z-]+)="([^"]*)"/g)) attrs[a[1]!] = a[2]!;
    const start = m.index + m[0].length;
    const tag = /<g\b|<\/g>/g;
    tag.lastIndex = start;
    let depth = 1;
    let t: RegExpExecArray | null = null;
    while (depth > 0 && (t = tag.exec(svg)) !== null) depth += t[0] === "</g>" ? -1 : 1;
    out.push({ attrs, inner: svg.slice(start, t === null ? svg.length : t.index) });
  }
  return out;
}
const draws = (inner: string, symbol: string): boolean => icons[symbol] !== undefined && inner.includes(`d="${icons[symbol]}"`);
/** A composed fight drawn at 1024 x 768 with its figures stood in a row. */
const overlayOf = (f: FightState): string =>
  fightOverlay(f, 1024, 768, [f.hero, ...f.foes].map((_, i) => ({ x: 170 + i * 240, top: 150, foot: 400 })), {});
const flat = (aspect: number): Stage => ({ aspect }) as unknown as Stage;
const KINDS = Object.keys(trickNames) as TrickMark[];
type Op = { readonly op: string; readonly flags?: readonly string[]; readonly ev?: string };
const actionsOf = (enemy: string): readonly { readonly id: string; readonly effect: readonly Op[] }[] =>
  (game.content.enemies as unknown as Record<string, { pattern: { actions: { id: string; effect: Op[] }[] } }>)[enemy]!.pattern.actions;
/** The names in a group of the look's scene graph. */
const named = (o: T.Object3D): string[] => {
  const n: string[] = [];
  o.traverse((x) => void n.push(x.name));
  return n;
};
const size = (o: T.Object3D): T.Vector3 => new T.Box3().setFromObject(o).getSize(new T.Vector3());

describe("the composed screens as the lookers of T6 r4 read them", () => {
  beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));
  afterAll(() => void vi.unstubAllGlobals());

  it("lights Act 2's low sky white by flares and the far guns, with the camp's furnace fires its warm points (story 5.2)", () => {
    // "a low sky lit white by flares and the far guns; the camp's furnace fires the only warm points"
    // (docs/yard/only-skating/story/synthesis.md 5.2). Measured with the art check's colour method: the top quarter's
    // tinted pixels, the top half's white light, and the bright warm points over the whole place.
    const script = [
      "import json, sys",
      "import numpy as np",
      "from PIL import Image",
      "sys.path.insert(0, sys.argv[2])",
      "import measure as M",
      "a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)",
      "h = a.shape[0]",
      "top = a[: h // 4].reshape(-1, 3); L = M.lab(top)",
      "tinted = top[np.hypot(L[:, 1], L[:, 2]) >= 12]",
      "n = np.bincount(M.band_of(M.hsv_hue(tinted)), minlength=12) / max(1, len(tinted))",
      "up = a[: h // 2].reshape(-1, 3); U = M.lab(up)",
      "white = float(((U[:, 0] >= 60) & (np.hypot(U[:, 1], U[:, 2]) < 15)).mean())",
      "al = a.reshape(-1, 3); A = M.lab(al); band = M.band_of(M.hsv_hue(al))",
      "warm = int(((A[:, 0] >= 55) & (np.hypot(A[:, 1], A[:, 2]) >= 25) & np.isin(band, [1, 2])).sum())",
      "print(json.dumps({'roseMagenta': float(n[10] + n[11]), 'white': white, 'warm': warm, 'pixels': len(al)}))",
    ].join("\n");
    const run = spawnSync("python3", ["-c", script, join(FINALS, "bg.front.trench.webp"), MEASURE], { encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
    const sky = JSON.parse(run.stdout) as { roseMagenta: number; white: number; warm: number; pixels: number };
    expect(sky.roseMagenta, "rose and magenta, of the low sky's tinted pixels").toBeLessThan(0.25);
    expect(sky.white, "white light, of the top half's pixels").toBeGreaterThan(0.015);
    // Act 1's candles are 5,327 such pixels of 3.7 million; the camp's fires are small points too.
    expect(sky.warm, "bright warm points: the camp's furnace fires").toBeGreaterThan(sky.pixels * 0.0003);
  });

  it("puts only the pack's own statuses under a foe, each in a drawing no intent, want, Block or kind of trick wears", () => {
    const statuses = new Set((game.statuses ?? []).map((d) => String(d.id)));
    const meant = new Set<string>(["shield", "grip", ...KINDS, ...fights.flatMap((f) => f.foes.flatMap((g) => g.intent.map(([s]) => s)))]);
    for (const f of fights) {
      for (const g of f.foes) {
        expect(g.chips.length, g.key).toBeGreaterThan(0);
        for (const [s] of g.chips) {
          expect(statuses.has(s), `${g.key}: ${s} is a status of the pack`).toBe(true);
          expect(meant.has(s), `${g.key}: ${s} already means something else`).toBe(false);
        }
      }
      for (const [s] of f.hero.chips) expect(meant.has(s), `Scuff: ${s} already means something else`).toBe(false);
      const chips = marks(overlayOf(f), "chip");
      for (const c of chips) expect(draws(c.inner, c.attrs["status"]!), c.attrs["status"]).toBe(true);
    }
  });

  it("draws a Bailiff's Dues as the gods' crack, edged in their violet, never in the gold of spin's arrow", () => {
    const f = fights.find((x) => x.foes.some((g) => g.key === "bailiff"))!;
    const bailiff = f.foes.find((g) => g.key === "bailiff")!;
    expect(bailiff.chips.map(([s]) => s)).toContain("dues");
    const dues = marks(overlayOf(f), "chip").find((c) => c.attrs["status"] === "dues")!;
    expect(dues.inner).toContain(violet);
    expect(dues.inner).not.toContain(ui.gold);
  });

  it("counts the line by kind toward each kind's Ultimate at four, for a line of any length, and names no 720 (LN509, LN523)", () => {
    // 2026-12-19, LN509: "A line that lands four tricks of one kind is an Ultimate".
    const long: TrickMark[] = ["spin", "spin", "flip", "grind", "hands", "spin", "flip", "flip", "grind"];
    const svg = lineReadout(1024, { ...fights[0]!, line: long });
    expect(svg).not.toMatch(/720/);
    for (const kind of KINDS) {
      const at = marks(svg, "kind").filter((g) => g.attrs["kind"] === kind);
      expect(at.length, kind).toBe(1);
      expect(Number(at[0]!.attrs["count"]), kind).toBe(long.filter((k) => k === kind).length);
      expect(Number(at[0]!.attrs["of"]), kind).toBe(4);
      expect(draws(at[0]!.inner, kind), kind).toBe(true);
    }
  });

  it("gives each dark god a mark of its own, its kind's symbol cut as the gods' crack, and shows her gifts by them (LN624)", () => {
    const godMark = (ui as Record<string, unknown>)["godMark"] as ((k: TrickMark) => string) | undefined;
    expect(typeof godMark).toBe("function");
    const drawn = KINDS.map((k) => godMark!(k));
    expect(new Set(drawn).size).toBe(4);
    KINDS.forEach((k, i) => {
      expect(drawn[i], k).toContain(`d="${icons[k]}"`);
      expect(drawn[i], k).toContain(violet);
    });
    expect(fights.some((f) => f.gifts.length > 0)).toBe(true);
    for (const f of fights) {
      const gifts = marks(overlayOf(f), "gift");
      expect(gifts.map((g) => g.attrs["kind"]), `act ${f.act}`).toEqual([...f.gifts]);
      for (const g of gifts) expect(g.inner).toContain(godMark!(g.attrs["kind"] as TrickMark));
    }
  });

  it("shows in the top bar what she owes the gods and the board parts she has (screens.json, Top bar)", () => {
    // A Bailiff comes in when a debt is due, so a fight with one in it is a fight where she owes.
    for (const f of fights) {
      const svg = overlayOf(f);
      const debts = marks(svg, "debts");
      expect(debts.length, `act ${f.act}`).toBe(1);
      expect(Number(debts[0]!.attrs["n"]), `act ${f.act}`).toBe(f.debts);
      if (f.foes.some((g) => g.key === "bailiff")) expect(f.debts, `act ${f.act}`).toBeGreaterThan(0);
      const parts = marks(svg, "parts");
      expect(parts.length, `act ${f.act}`).toBe(1);
      expect(Number(parts[0]!.attrs["n"]), `act ${f.act}`).toBe(f.parts.length);
    }
  });

  it("names the spot's kinds of trick beside its name in the fight's bar (LN616, LN617)", () => {
    for (const f of fights) {
      expect(f.spotKinds.length, `act ${f.act}`).toBeGreaterThan(0);
      const at = marks(overlayOf(f), "spot-kind");
      expect(at.map((g) => g.attrs["kind"]), `act ${f.act}`).toEqual([...f.spotKinds]);
      for (const g of at) expect(draws(g.inner, g.attrs["kind"]!), g.attrs["kind"]).toBe(true);
    }
  });

  it("draws both ends of a turn with the line open: a land ring at each foe's feet with what it deals, and the ride on END TURN", () => {
    for (const f of fights) {
      expect(f.line.length, `act ${f.act}`).toBeGreaterThan(0);
      expect(f.lands.length, `act ${f.act}`).toBe(f.foes.length);
      const svg = overlayOf(f);
      const lands = marks(svg, "land");
      expect(lands.map((g) => Number(g.attrs["n"])), `act ${f.act}`).toEqual([...f.lands]);
      lands.forEach((g, i) => expect(g.inner, `act ${f.act}`).toContain(`>${f.lands[i]}<`));
      const end = marks(svg, "end-turn");
      expect(end.length).toBe(1);
      expect(end[0]!.inner).toContain(">END TURN<");
      expect(marks(end[0]!.inner, "ride").length, "the ride's glyph on the kicktail").toBe(1);
    }
    // Its words are the game's, whatever the line: "End turn", the bible's fight/end-turn (client/line.tsx).
    expect(kicktail(1024)).not.toMatch(/>(Continue|Land)</);
  });

  it("draws a want's mark only on a move that acts on it, as the pack's move has it", () => {
    // A hit is a blade; the sack only on a hit that takes coin, the jaw only on a bite that eats, Block a shield, and a
    // move's word to the line by its own symbol (T7's split: `sack` and `sack_hit`, client/table.tsx).
    const expected = (effect: readonly Op[]): string[] => {
      const s = new Set<string>();
      for (const e of effect) {
        if (e.op === "attack") {
          s.add("sword");
          if (e.flags?.includes("loot") === true) s.add("sack");
        } else if (e.op === "gainBlock") s.add("shield");
        else if (e.op === "mend") s.add("jaw");
        else if (e.op === "mech") s.add(e.ev!);
        else if (e.op === "summon") s.add("arrive");
        else s.add(e.op);
      }
      return [...s].sort();
    };
    for (const g of fights.flatMap((f) => f.foes)) {
      expect(g.move, g.key).not.toBeNull();
      const action = actionsOf(g.enemy!).find((a) => a.id === g.move);
      expect(action, `${g.key}: ${g.move} is a move of ${g.enemy}`).toBeDefined();
      expect(g.intent.map(([s]) => s).sort(), `${g.key}: ${g.move}`).toEqual(expected(action!.effect));
      for (const [s] of g.intent) expect(icons[s], `${g.key}: ${s}`).toBeDefined();
    }
    expect(fights.flatMap((f) => f.foes).some((g) => g.intent.some(([s]) => s === "sack"))).toBe(true);
    expect(fights[0]!.foes.some((g) => g.intent.every(([s]) => s !== "sack")), "a Levy hit that takes no coin").toBe(true);
  });

  it("draws the hand's states: a card too dear for the energy left, one held with the foes it can go to marked, and every rarity", () => {
    const cards = fights.flatMap((f) => f.hand);
    expect(new Set(cards.map((c) => c.tier))).toEqual(new Set([0, 1, 2]));
    expect(fights.some((f) => f.hand.some((c) => c.cost > f.energy))).toBe(true);
    const f = fights.find((x) => x.hand.some((c) => c.held === true));
    expect(f, "a fight with a card held up").toBeDefined();
    const svg = overlayOf(f!);
    expect(marks(svg, "card").filter((c) => c.attrs["state"] === "held").length).toBe(1);
    expect(marks(svg, "target").length, "each foe the held card can go to").toBe(f!.foes.length);
  });

  it("keeps the art tables in the kept look's words: nobody in rose, and none of the retired style's inks (L58)", () => {
    const tables = readFileSync(TABLES, "utf8");
    const RETIRED = /\b(hot[ -]rose|rose parka|fluorescent rose|cobalt|plum|lemon|bare paper|cyan-teal)\b/i;
    // A figure's look there is its shape; its colours are the packet's ("Character colours"), where rose is no one's.
    expect(tables.split("\n").filter((l) => RETIRED.test(l))).toEqual([]);
  });

  it("wraps the home's gift as the gods' bargain: a page tied with string, the crack showing through it, no bow (LN577)", () => {
    const gift = new T.Group();
    stash(gift, 3);
    const names = named(gift);
    expect(names, "the gods' crack in the wrapped one").toContain("crack");
    expect(names.filter((n) => /bow|ribbon/i.test(n))).toEqual([]);
  });

  it("puts a cue of the far future in every act's place and on the Levy, the knights and the metal dead (LN258, LN519)", () => {
    for (const place of places.slice(0, 3)) {
      expect(named(makeWorld(place).root).filter((n) => n.startsWith("future:")), place).not.toEqual([]);
    }
    for (const key of ["trooper", "knight", "attendant"]) {
      expect(named(makeCast(key).root).filter((n) => n.startsWith("future:")), key).not.toEqual([]);
    }
  });

  it("draws no stop of the run page as a cross, and keys every mark and face the page draws (B5.27-run-page)", () => {
    const page = mapPage(flat(1024 / 768), false);
    const stops = marks(page, "stop");
    expect(stops.length).toBeGreaterThan(10);
    const keyed = new Set(marks(page, "key").map((g) => g.attrs["kind"]));
    for (const s of stops) {
      expect(keyed.has(s.attrs["kind"]), `the key names ${s.attrs["kind"]}`).toBe(true);
      if (s.attrs["face"] !== undefined) expect(keyed.has(`face:${s.attrs["face"]}`), `the key names the face ${s.attrs["face"]}`).toBe(true);
    }
    // A cross: two straight strokes of a symbol that cut each other. A stop struck out is drawn so; no stop's own mark is.
    const segments = (inner: string): [number, number, number, number][] => {
      const out: [number, number, number, number][] = [];
      for (const d of inner.matchAll(/ d="([^"]*)"/g)) {
        const cmds = d[1]!.match(/[A-Za-z][^A-Za-z]*/g) ?? [];
        if (cmds.some((c) => !/^[ML]/.test(c))) continue;
        let at: [number, number] | null = null;
        for (const c of cmds) {
          const [x, y] = (c.slice(1).match(/-?\d*\.?\d+/g) ?? []).map(Number) as [number, number];
          if (c[0] === "L" && at !== null) out.push([at[0], at[1], x, y]);
          at = [x, y];
        }
      }
      return out;
    };
    const cross = (a: [number, number, number, number], b: [number, number, number, number]): boolean => {
      const side = (p: [number, number, number, number], x: number, y: number) => Math.sign((p[2] - p[0]) * (y - p[1]) - (p[3] - p[1]) * (x - p[0]));
      return side(a, b[0], b[1]) * side(a, b[2], b[3]) < 0 && side(b, a[0], a[1]) * side(b, a[2], a[3]) < 0;
    };
    for (const s of stops.filter((x) => x.attrs["kind"] === "stash")) {
      const seg = segments(marks(s.inner, "symbol")[0]?.inner ?? s.inner);
      const crossed = seg.some((a, i) => seg.some((b, j) => j > i && cross(a, b)));
      expect(crossed, "the Stash drawn as a cross").toBe(false);
    }
  });

  it("renders the composed fights at the size of the grid where their words are smallest (LN526 (5))", async () => {
    const { SCREEN_SIZES } = (await import("../skin/render/sizes.ts")) as { SCREEN_SIZES: readonly (readonly [number, number])[] };
    const scale = ([w, h]: readonly [number, number]): number => h / overlayHeight(w / h);
    const least = [...SIZE_GRID].sort((a, b) => scale(a) - scale(b))[0]!;
    const has = (s: readonly [number, number]): boolean => SCREEN_SIZES.some(([w, h]) => w === s[0] && h === s[1]);
    expect(has(least), `${least[0]}x${least[1]}`).toBe(true);
    expect(has(SIZE_GRID[0]) && has(SIZE_GRID[SIZE_GRID.length - 1]!)).toBe(true);
  });

  it("puts both speakers of the wagon scene in its picture, with Velvet small, skating off past the wagon (story a1-boss)", () => {
    const s = stage(1024, 768, "asked");
    panel(s, false);
    s.actors.updateMatrixWorld(true);
    const at = (...keys: string[]): T.Object3D | undefined => s.actors.children.find((c) => keys.includes(c.name));
    expect(at("hero", "player"), "Scuff, who asks").toBeDefined();
    expect(at("mentor", "wheels"), "Wheels, who answers").toBeDefined();
    const velvet = at("velvet", "villain"), wagon = at("pay_wagon");
    expect(velvet).toBeDefined();
    expect(wagon).toBeDefined();
    expect(size(velvet!).y, "Velvet against the wagon").toBeLessThan(size(wagon!).y * 0.5);
  });

  it("builds Wheels as an old woman taller than she is wide, her cart apart from her (packet, the cast)", () => {
    const rig = makeCast("mentor");
    setPose(rig, "idle");
    rig.root.updateMatrixWorld(true);
    const cart = rig.root.getObjectByName("cart");
    expect(cart, "her cart, a part of its own").toBeDefined();
    cart!.visible = false;
    const box = new T.Box3();
    rig.root.traverseVisible((o) => void ((o as { isMesh?: boolean }).isMesh === true && box.expandByObject(o)));
    const s = box.getSize(new T.Vector3());
    expect(s.x / s.y, "her width for her height").toBeLessThan(0.95);
  });

  it("draws each kind of trick in one ink everywhere it shows, never the gods' violet nor Scuff's verdigris (LN617)", () => {
    const kindInk = (ui as Record<string, unknown>)["kindInk"] as Record<TrickMark, string> | undefined;
    expect(kindInk).toBeDefined();
    for (const k of KINDS) expect([violet, ui.sea], k).not.toContain(kindInk![k]);
    const svg = overlayOf(fights[0]!);
    for (const g of marks(svg, "kind")) expect(g.inner, `the line: ${g.attrs["kind"]}`).toContain(kindInk![g.attrs["kind"] as TrickMark]);
    for (const c of marks(svg, "card").filter((x) => KINDS.includes(x.attrs["kind"] as TrickMark))) {
      expect(c.inner, `a card: ${c.attrs["kind"]}`).toContain(kindInk![c.attrs["kind"] as TrickMark]);
    }
    for (const g of marks(mapPage(flat(1024 / 768), false), "kind")) expect(g.inner, `the map: ${g.attrs["kind"]}`).toContain(kindInk![g.attrs["kind"] as TrickMark]);
  });

  it("draws the way on from a scene, the shell's Continue, in the look's own hand", () => {
    for (const intro of [true, false]) {
      const go = marks(narration(flat(1024 / 768), intro), "go-on");
      expect(go.length, intro ? "the intro" : "the wagon").toBe(1);
      expect(go[0]!.inner).toContain(">Continue<");
    }
  });

  it("maps every symbol of the look to the client's glyph it stands for, so the slice draws one symbol a kind (LN617)", () => {
    const rows = section(readFileSync(PACKET, "utf8"), "14. The look's symbols in the client").filter((l) => l.startsWith("| `"));
    const mapped = new Map(rows.map((l) => [...l.matchAll(/`([a-z_A-Z]+)`/g)].map((m) => m[1]!)).map(([a, b]) => [a!, b!]));
    const used = new Set<string>([...KINDS, "grip", ...fights.flatMap((f) => [...f.foes, f.hero].flatMap((g) => [...g.chips.map(([s]) => s), ...g.intent.map(([s]) => s)]))]);
    for (const s of used) {
      expect(mapped.has(s), `the packet maps ${s}`).toBe(true);
      expect(icons[s], s).toBeDefined();
      expect(Object.keys(glyphs), `${s} to ${mapped.get(s)}`).toContain(mapped.get(s));
    }
  });
});
