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
import { looksLike } from "../../content/keys.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { depthAt as downBy } from "../../mechanics/line/deep-pool.ts";
import { rowOf } from "../../mechanics/line/spots.ts";
import { whoseBody } from "../bodies.ts";
import { aliases, makeCast, setPose } from "../skin/cast.ts";
import { BELOW_IDS, DIE, RISE } from "../skin/below/names.ts";
import { heights, panel } from "../skin/pictures.ts";
import { HOURS } from "../skin/hours.ts";
import { PAGES, faultOf, ringOn, signAt, stageOf } from "../skin/render/ring.ts";
import { fetchSet, setHere } from "../skin/sets.ts";
import { kit } from "../skin/spot.ts";
import type { SpotId } from "../spots.ts";
import { SPOTS, SPOT_IDS, spotOf, spotOfFight } from "../spots.ts";
import { trickFor, plays } from "../skin/plays.ts";
import { guardPoses, type Move, skaterPoses } from "../skin/poses.ts";
import { trickOf } from "../skin/tricks.ts";
import { PLATE, SET, countryOf, heroArt } from "../shape.tsx";
import { play, rest, run } from "../spot-play.ts";
import { HIS } from "../stands.ts";
import { vigil, vigilBeyond } from "../skin/theatre.tsx";
import { glyphs } from "../glyphs.tsx";
import { blankCanvas } from "./canvas.ts";
import { home, stash } from "../skin/home.ts";
import { mapPage } from "../skin/map.ts";
import { portraitDensity, portraitWindow, type Stage, stage } from "../skin/stage.ts";
import * as ui from "../skin/ui.ts";
import { actGods, type FightState, fight, fights, fightOverlay, godNames, icons, kicktail, lastPark, lineReadout, narration, type Offer, offers, overlayHeight, runs, type TrickMark, trickNames, violet } from "../skin/ui.ts";
import { makeWorld, places } from "../skin/world.ts";

const ROOT = join(import.meta.dirname, "../../../../..");
const STYLE = "vigil";
const ENEMIES = Object.keys(game.content.enemies);
/** Those a figure is built for in code, by the cast's own names; whoever has a body out of a file (bodies.ts) has none. */
const BUILT = ["scuff", "wheels", "levy", "attendant", "pay_wagon", "town_clock", "receiver", "prizefighter", "brother", "giant", ...BELOW_IDS];
/** The foes of the pack whose party is not built yet: each draws the plain stand-in (the packet's glance table). */
const STAND_INS = ["provost", "sister", "wright", "marshal", "shrine_walker", "bought", "privateer", "huntsman", "seer"];

/**
 * A test that measures a picture with the art check's own colour method, which is Python on numpy and Pillow. Where this
 * machine's Python has neither, the test is skipped and its name says what it needs.
 */
const MEASURES = spawnSync("python3", ["-c", "import numpy, PIL"]).status === 0;
const measured = (name: string, test: () => void): void => (MEASURES ? it(name, test) : it.skip(`${name} [skipped: python3 here has no numpy or no Pillow]`, test));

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
    const moves = new Set<string>([...skaterPoses, ...guardPoses, "flip", "sit", "march", "hang"]);
    for (const move of moves) expect(plan.painted.includes(move) || plan.code.includes(move), move).toBe(true);
  });

  it("answers every foe of the pack who has no body with a built figure or the plain stand-in, and never throws", () => {
    const named = (id: string): string => aliases[id] ?? id;
    // One who is another under a second name is drawn as him (content/keys.ts `looks`).
    const drawn = [...new Set(ENEMIES.map(looksLike))].filter((id) => whoseBody(id) === null);
    for (const id of drawn) expect(BUILT.includes(named(id)) || STAND_INS.includes(id), id).toBe(true);
    // A stand-in is told from a built figure, so a party that is built stops being listed here.
    for (const id of STAND_INS) expect(BUILT.includes(named(id)), id).toBe(false);
    for (const id of drawn) {
      const rig = makeCast(`enemy/${id}`);
      rig.animate(1.5, 1, 0);
      rig.animate(1.5, 0, 1);
      let meshes = 0;
      rig.root.traverse((o) => void ((o as { isMesh?: boolean }).isMesh === true && meshes++));
      expect(meshes, id).toBeGreaterThan(0);
    }
  });

  // 2026-12-24: the Prizefighter's cut-out for the map was his legs. The window was measured before his size was in it.
  it("takes the whole of a foe drawn in code into his portrait, as large as he is", () => {
    for (const id of ["prizefighter", "town_clock", "giant"]) expect(portraitWindow(id, ["idle", "attack", "hit"]).baseline, id).toBeGreaterThan(0.75 * heights[id]! * portraitDensity);
  });

  // A stranger's report (2026-12-24): he stood bent and harmless under a 56, and with both fists up under a small number.
  it("draws the Prizefighter as his next blow is, higher with every third of it and in one painting, however hurt he is", () => {
    const stands = (blow: number, hurt: number): readonly [high: number, paintings: number] => {
      play(HIS.blow, blow);
      play(HIS.hurt, hurt);
      const { root, animate } = makeCast("enemy/prizefighter");
      animate(0, 0, 0);
      root.updateMatrixWorld(true);
      const box = new T.Box3(), seen = new Set<string>();
      root.traverseVisible((o) => {
        if (!(o instanceof T.Mesh)) return;
        seen.add(o.name);
        box.expandByObject(o, true);
      });
      return [box.max.y, seen.size];
    };
    for (const hurt of [0, 0.9]) {
      const [loose, guard, raised] = [stands(0.1, hurt), stands(0.45, hurt), stands(0.8, hurt)];
      expect([loose[1], guard[1], raised[1]]).toEqual([1, 1, 1]);
      expect(guard[0]).toBeGreaterThan(loose[0] + 0.05);
      expect(raised[0]).toBeGreaterThan(guard[0] + 0.05);
    }
    rest();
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
    expect(scuff).toBeLessThanOrEqual(ratio(stature("mentor", ["idle"])));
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

  measured("keeps the war sky out of the dome: its painted noon is blue, with no rose between the ribs", () => {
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

  measured("lights Act 2's low sky white by flares and the far guns, with the camp's furnace fires its warm points (story 5.2)", () => {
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
    // Since T4 r4 most foes wear no status (the closing-in hit is the line's own count): some foe of the fights wears one.
    expect(fights.some((f) => f.foes.some((g) => g.chips.length > 0))).toBe(true);
    for (const f of fights) {
      for (const g of f.foes) {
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
      expect(gifts.map((g) => g.attrs["kind"]), `act ${f.act}`).toEqual([...new Set(f.gifts)]);
      for (const g of gifts) expect(g.inner).toContain(godMark!(g.attrs["kind"] as TrickMark));
    }
  });

  it("shows in the top bar what she owes the gods and the board parts she has (screens.json, Top bar)", () => {
    // A Bailiff comes in when a debt is due, so a fight with one in it is a fight where she owes.
    for (const f of fights) {
      const svg = overlayOf(f);
      const debts = marks(svg, "debts");
      expect(debts.length, `act ${f.act}`).toBe(1);
      expect(Number(debts[0]!.attrs["n"]), `act ${f.act}`).toBe(f.debts.length);
      if (f.foes.some((g) => g.key === "bailiff")) expect(f.debts.length, `act ${f.act}`).toBeGreaterThan(0);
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
    // move's word to the line by its own symbol (client/table.tsx).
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

  it("puts a cue of the far future in every act's place and on the Levy (LN258, LN519)", () => {
    for (const place of places.slice(0, 3)) {
      expect(named(makeWorld(place).root).filter((n) => n.startsWith("future:")), place).not.toEqual([]);
    }
    expect(named(makeCast("levy").root).filter((n) => n.startsWith("future:"))).not.toEqual([]);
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

// T6 r5 (2026-12-19): the look follows the story of T2 rounds 4 and 5 (docs/yard/only-skating/story/synthesis.md 3.2,
// 3.3, 5.2, 6.5, 7.4, 7.5 and its hand-off "To T6 and G1, the look"; LN577, LN612 to LN614, LN620 to LN622, LN624): four
// named gods, a blessing on her body and a debt in her board, the offer held out in long hands from the dark, Act 4's
// two places, Velvet as the last fight's foe and the Receiver, and the top bar on every screen.

/** The names of every object of a stage's two scenes. */
const inScene = (s: Stage): string[] => [...named(s.actors), ...named(s.sky)];
const meshesOf = (o: T.Object3D): number => {
  let n = 0;
  o.traverse((x) => void ((x as { isMesh?: boolean }).isMesh === true && n++));
  return n;
};
const COMPOSED: readonly FightState[] = [...fights, lastPark];
const count = (line: readonly TrickMark[], k: TrickMark): number => line.filter((x) => x === k).length;
/** How many more tricks a line needs to land a feat, by the screen's name for it (story 6.5; LN611, LN621). */
const need: Readonly<Record<string, (line: readonly TrickMark[]) => number>> = {
  Ultimate: (l) => 4 - Math.min(4, Math.max(...KINDS.map((k) => count(l, k)))),
  "Hat Trick": (l) => Math.max(0, 3 - KINDS.filter((k) => count(l, k) > 0).length),
  "4x4": (l) => Math.min(...KINDS.map((k) => Math.max(0, 4 - count(l, k)) + KINDS.filter((o) => o !== k && count(l, o) === 0).length)),
  "Emperor's Own Groove": (l) => KINDS.reduce((n, k) => n + Math.max(0, 4 - count(l, k)), 0),
  "8x4": (l) => KINDS.reduce((n, k) => n + Math.max(0, 8 - count(l, k)), 0),
};
/** The feats each act counts (story 6.5). */
const FEATS: readonly (readonly string[])[] = [["Ultimate", "Hat Trick"], ["4x4"], ["Emperor's Own Groove"], ["Emperor's Own Groove", "8x4"]];
type Bible = { readonly gods?: Readonly<Record<TrickMark, { readonly name: string }>>; readonly story?: { readonly strings?: readonly { readonly path: string; readonly text: string }[] } };
const bible = async (): Promise<Bible> => (await import("../../bible/story.ts")) as unknown as Bible;
/** The words a piece of markup draws, in order, with its tags taken out. */
const words = (inner: string): string => inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("the look as the story of T2 r5 has it: four gods, a blessing on her body, a debt in her board, and Act 4", () => {
  beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));
  afterAll(() => void vi.unstubAllGlobals());

  it("names the four gods as the story does, one a kind of trick, and gives each act its god (LN624; story 3.2)", async () => {
    expect(Object.keys(godNames).sort()).toEqual([...KINDS].sort());
    expect(new Set(Object.values(godNames)).size).toBe(4);
    expect([...actGods].sort()).toEqual([...KINDS].sort());
    // The story's table: the Carver in the city, the Kick on the front, the Scab in the dome, the Catch at Velvet's door.
    expect(actGods.map((k) => godNames[k])).toEqual(["the Carver", "the Kick", "the Scab", "the Catch"]);
    // The bible names them since T2 r4 (`gods`); the lane this round was drawn in held T2 r3's bible, which names none.
    const { gods } = await bible();
    if (gods !== undefined) for (const k of KINDS) expect(godNames[k], k).toBe(gods[k].name);
    const packet = readFileSync(PACKET, "utf8");
    for (const k of KINDS) expect(packet, godNames[k]).toContain(godNames[k]);
  });

  it("draws each debt as a crack in her board in the shape of its god's sign, and counts them (story 3.3; screens.json, Top bar)", () => {
    expect(fights.some((f) => f.debts.length > 1)).toBe(true);
    for (const f of COMPOSED) {
      const debts = marks(overlayOf(f), "debts");
      expect(debts.length, `act ${f.act}`).toBe(1);
      const each = marks(debts[0]!.inner, "debt");
      expect(each.map((d) => d.attrs["kind"]), `act ${f.act}`).toEqual([...f.debts]);
      for (const d of each) {
        expect(d.inner, d.attrs["kind"]).toContain(`d="${icons[d.attrs["kind"]!]}"`);
        expect(d.inner, d.attrs["kind"]).toContain(violet);
      }
    }
  });

  it("holds eight blessings in the top bar, each god's as its mark with how many of its blessings she holds (LN612)", () => {
    // 2026-12-19, LN612, the owner's number, built as given: up to eight blessings a run, two an act across four acts.
    expect(lastPark.gifts.length).toBe(8);
    for (const f of COMPOSED) {
      const gifts = marks(overlayOf(f), "gift");
      const gods = [...new Set(f.gifts)];
      expect(gifts.map((g) => g.attrs["kind"]), `act ${f.act}`).toEqual(gods);
      gifts.forEach((g, i) => {
        const n = count(f.gifts, gods[i]!);
        expect(Number(g.attrs["n"]), `act ${f.act}: ${gods[i]}`).toBe(n);
        expect(g.inner).toContain(ui.godMark(gods[i]!));
        if (n > 1) expect(g.inner, `act ${f.act}: ${gods[i]} says how many`).toContain(`>${n}<`);
      });
    }
  });

  it("says the act's feat by the screen's name and how many more tricks land it, and counts to eight of a kind in the Last Park (LN611, LN615, LN621)", async () => {
    const strings = (await bible()).story?.strings ?? [];
    const featNames = strings.filter((x) => x.path.startsWith("feat/")).map((x) => x.text);
    for (const f of COMPOSED) {
      expect(FEATS[f.act - 1], `act ${f.act}: ${f.feat.name}`).toContain(f.feat.name);
      // The bible holds the screen's words for the feats since T2 r4 (`feat/...`).
      if (featNames.length > 0) expect(featNames, f.feat.name).toContain(f.feat.name);
      expect(f.feat.more, `act ${f.act}: ${f.feat.name}`).toBe(need[f.feat.name]!(f.line));
      const feat = marks(overlayOf(f), "feat");
      expect(feat.length, `act ${f.act}`).toBe(1);
      expect(feat[0]!.attrs["name"]).toBe(f.feat.name);
      expect(Number(feat[0]!.attrs["more"])).toBe(f.feat.more);
      expect(feat[0]!.inner, `act ${f.act}`).toContain(`>${f.feat.name}<`);
      for (const g of marks(overlayOf(f), "kind").filter((x) => x.attrs["count"] !== undefined)) {
        expect(Number(g.attrs["of"]), `act ${f.act}: ${g.attrs["kind"]}`).toBe(f.feat.name === "8x4" ? 8 : 4);
        expect(Number(g.attrs["count"]), `act ${f.act}: ${g.attrs["kind"]}`).toBe(count(f.line, g.attrs["kind"] as TrickMark));
      }
    }
  });

  it("puts Skate with her beside the landing in the Last Park, and nowhere else (LN621, LN622; bible fight/redeem)", async () => {
    expect(lastPark.act).toBe(4);
    expect(lastPark.gifts.length).toBe(8);
    expect(lastPark.debts).toEqual([]);
    expect(lastPark.feat).toEqual({ name: "8x4", more: 0 });
    const velvet = lastPark.foes.find((g) => g.key === "velvet");
    expect(velvet?.hp, "Velvet stands at 1 health (LN620)").toBe(1);
    expect(lastPark.foes.filter((g) => g.key === "bailiff").length, "Bailiffs along the rails").toBeGreaterThan(0);
    expect([...lastPark.spotKinds].sort(), "the last park carries every kind (LN616)").toEqual([...KINDS].sort());
    const svg = overlayOf(lastPark);
    const also = marks(svg, "also");
    expect(also.length).toBe(1);
    expect(also[0]!.inner).toContain(`>${lastPark.also}<`);
    const redeem = (await bible()).story?.strings?.find((x) => x.path === "fight/redeem")?.text;
    if (redeem !== undefined) expect(lastPark.also).toBe(redeem);
    expect(marks(svg, "end-turn").length).toBe(1);
    for (const f of fights) expect(marks(overlayOf(f), "also"), `act ${f.act}`).toEqual([]);
    // The Bailiffs' moves are the pack's, as in every composed fight.
    for (const g of lastPark.foes.filter((x) => x.enemy !== null)) expect(actionsOf(g.enemy!).some((a) => a.id === g.move), `${g.key}: ${g.move}`).toBe(true);
  });

  it("changes her body by the blessings she holds, one change a god, with no god's sign drawn on her (LN577; story 3.3)", () => {
    const changes = (gods: readonly TrickMark[]): string[] => named(makeCast("hero", 0, "asked", false, gods).root).filter((n) => /^(change|sign):/.test(n)).sort();
    expect(changes([])).toEqual([]);
    for (const k of KINDS) {
      expect(changes([k]), k).toEqual([`change:${k}`]);
      expect(meshesOf(makeCast("hero", 0, "asked", false, [k]).root.getObjectByName(`change:${k}`)!), k).toBeGreaterThan(0);
    }
    expect(changes(["spin", "spin", "grind"]), "one change a god").toEqual(["change:grind", "change:spin"]);
    expect(changes(lastPark.gifts)).toEqual(KINDS.map((k) => `change:${k}`).sort());
    // In every composed fight she wears the changes of the blessings its bar says she holds.
    for (const f of COMPOSED) {
      const s = stage(1024, 768, "asked");
      fight(s, f.act, true, {});
      const scuff = s.actors.children.find((c) => c.name === "hero");
      expect(scuff, `act ${f.act}`).toBeDefined();
      expect(named(scuff!).filter((n) => n.startsWith("change:")).sort(), `act ${f.act}`).toEqual([...new Set(f.gifts)].map((k) => `change:${k}`).sort());
    }
  });

  it("sends a Bailiff for the god owed longest (story 6.5; the sign on his hook: bodies.test)", () => {
    // In a composed fight a Bailiff comes for the debt owed longest; in the Last Park, on Velvet's account, the Catch's.
    const withBailiffs = COMPOSED.filter((x) => x.foes.some((g) => g.key === "bailiff"));
    expect(withBailiffs.map((f) => f.act)).toEqual([2, 4]);
    for (const f of withBailiffs) {
      const owed = f.act === 4 ? "hands" : f.debts[0]!;
      for (const g of f.foes.filter((x) => x.key === "bailiff")) expect(g.owed, `act ${f.act}`).toBe(owed);
    }
  });

  it("gives each god a shape of its own in the dark (story 3.2)", async () => {
    const { godShape } = (await import("../skin/gods.ts")) as { godShape: (k: TrickMark) => T.Group };
    const shapes = Object.fromEntries(KINDS.map((k) => [k, godShape(k)])) as Record<TrickMark, T.Group>;
    for (const k of KINDS) {
      expect(shapes[k].name, k).toBe(`god:${k}`);
      expect(meshesOf(shapes[k]), k).toBeGreaterThan(0);
    }
    const parts = (k: TrickMark, part: string): number => named(shapes[k]).filter((n) => n === part).length;
    // "a long, thin shape with too many edges, like knives hung on a rack"
    expect(size(shapes.spin).y / size(shapes.spin).x, "the Carver: long and thin").toBeGreaterThan(1.8);
    expect(parts("spin", "edge"), "the Carver: too many edges").toBeGreaterThanOrEqual(6);
    // "a heavy, slow shape crusted like old plaster"
    expect(size(shapes.grind).x / size(shapes.grind).y, "the Scab: heavy").toBeGreaterThan(size(shapes.spin).x / size(shapes.spin).y);
    expect(parts("grind", "crust"), "the Scab: crusted").toBeGreaterThanOrEqual(3);
    // "a shape that never keeps still, all bright eyes"
    expect(parts("flip", "eye"), "the Kick: all eyes").toBeGreaterThanOrEqual(7);
    // "many long hands reaching out of the dark, each holding something out"
    expect(parts("hands", "hand"), "the Catch: many long hands").toBeGreaterThanOrEqual(5);
  });

  it("holds each blessing out in a long hand from the dark, wrapped in a torn page, under its own god's name and sign (LN577; story 3.3, 6.5)", async () => {
    const { offer } = (await import("../skin/offer.ts")) as { offer: (s: Stage, mask: boolean) => string };
    for (const x of [offers.home, offers.last]) {
      expect(x.god, `act ${x.act}`).toBe(actGods[x.act - 1]);
    }
    expect(offers.home.act).toBe(1);
    expect(offers.home.blessings.length, "the stash holds one wrapped thing").toBe(1);
    expect(offers.last.act).toBe(4);
    expect(offers.last.blessings.length, "the last two blessings (LN614)").toBe(2);

    const check = (svg: string, s: Stage, x: Offer, where: string): void => {
      const drawn = marks(svg, "blessing");
      expect(drawn.map((b) => b.attrs["kind"]), where).toEqual(x.blessings.map((b) => b.kind));
      drawn.forEach((b, i) => {
        const kind = x.blessings[i]!.kind;
        expect(b.attrs["god"], where).toBe(godNames[kind]);
        expect(b.inner, `${where}: its god's sign`).toContain(ui.godMark(kind));
        expect(b.inner, `${where}: its god's name`).toContain(`>${godNames[kind]}<`);
      });
      const scene = inScene(s);
      expect(scene, `${where}: the act's god past the light's reach`).toContain(`god:${x.god}`);
      expect(scene.filter((n) => n === "offering").length, `${where}: one long hand a blessing`).toBe(x.blessings.length);
      for (const root of [s.actors, s.sky]) {
        root.traverse((h) => {
          if (h.name !== "offering") return;
          const inside = named(h);
          expect(inside, `${where}: the hand`).toContain("hand");
          expect(inside, `${where}: the torn page`).toContain("page");
          expect(inside, `${where}: the crack through it`).toContain("crack");
          expect(inside.filter((n) => /bow|ribbon/i.test(n)), where).toEqual([]);
        });
      }
    };
    const rest = stage(1024, 768, "asked");
    const restSvg = offer(rest, false);
    check(restSvg, rest, offers.last, "the pump room");
    // The Rest's own choices stand beside the offer, and the offer can be walked past (screens.json, Rest site; LN597).
    expect(marks(restSvg, "choice").map((c) => c.attrs["kind"]).sort()).toEqual(["fix", "rest", "walk-on"]);
    const under = stage(1024, 768, "asked");
    check(home(under, false), under, offers.home, "the home");
  });

  measured("builds Act 4's two places as the story has them: the Last Park under its sheet and the pump room (story 5.2, 7.4)", () => {
    const park = named(makeWorld("last-park").root);
    for (const k of KINDS) expect(park.filter((n) => n === `sign:${k}`).length, `the ${k} god's sign in a corner`).toBe(1);
    for (const part of ["park:stairs", "park:rail", "park:bowl", "park:ramp", "dust-sheet"]) expect(park, part).toContain(part);
    const pump = named(makeWorld("pump-room").root);
    for (const part of ["pipes", "stove", "bed", "worn-board", "blot"]) expect(pump, part).toContain(part);
    // The Last Park has no light of its own: no war sky and no warm point. The pump room's stove is its one warm point.
    const script = [
      "import json, sys",
      "import numpy as np",
      "from PIL import Image",
      "sys.path.insert(0, sys.argv[1])",
      "import measure as M",
      "out = {}",
      "for f in sys.argv[2:]:",
      "    a = np.asarray(Image.open(f).convert('RGB')).astype(float).reshape(-1, 3)",
      "    L = M.lab(a); c = np.hypot(L[:, 1], L[:, 2]); band = M.band_of(M.hsv_hue(a))",
      "    tinted = band[c >= 12]",
      "    n = np.bincount(tinted, minlength=12) / max(1, len(tinted))",
      "    warm = float(((L[:, 0] >= 55) & (c >= 25) & np.isin(band, [1, 2])).mean())",
      "    out[f] = {'tinted': int(len(tinted)), 'war': float(n[0] + n[1] + n[11]), 'warm': warm, 'light': float(L[:, 0].mean())}",
      "print(json.dumps(out))",
    ].join("\n");
    const files = ["bg.park.last", "bg.park.pump"].map((n) => join(FINALS, `${n}.webp`));
    const run = spawnSync("python3", ["-c", script, MEASURE, ...files], { encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
    const read = JSON.parse(run.stdout) as Record<string, { tinted: number; war: number; warm: number; light: number }>;
    const [last, room] = files.map((f) => read[f]!);
    expect(last!.war, "red, orange and rose, of the Last Park's tinted pixels").toBeLessThan(0.1);
    expect(last!.warm, "bright warm points in the Last Park").toBeLessThan(0.0001);
    expect(last!.light, "the Last Park is dark").toBeLessThan(40);
    expect(room!.warm, "the stove, the pump room's warm point").toBeGreaterThan(0.0003);
    expect(room!.light, "the pump room is dark").toBeLessThan(40);
  });

  it("builds Velvet for the last fight, hanging where she cannot fall, and the Receiver as her shadow stood up (story 7.4; LN620)", () => {
    expect(aliases["holder"] ?? "holder").toBe("receiver");
    expect(heights["receiver"]!, "the true last boss stands over a Bailiff").toBeGreaterThan(heights["bailiff"]!);
    const receiver = makeCast("receiver");
    for (const move of ["idle", "attack", "hit"] as const) setPose(receiver, move);
    const parts = named(receiver.root);
    expect(parts, "horned").toContain("horns");
    expect(parts.filter((n) => n === "hooked-blade").length, "a hooked blade in one hand").toBe(1);
    expect(parts, "a shadow, stood up off the floor").toContain("shadow");
    // In the Last Park's composed fight she hangs at 1 health.
    const s = stage(1024, 768, "asked");
    fight(s, 4, true, {});
    expect(s.actors.children.some((c) => c.name === "velvet"), "Velvet, in the park").toBe(true);
  });

  it("draws the top bar on the run page, the home and the Rest too, with what she holds and owes (screens.json, Top bar: every screen)", async () => {
    const { offer } = (await import("../skin/offer.ts")) as { offer: (s: Stage, mask: boolean) => string };
    const pages = [
      ["the run page", mapPage(flat(1024 / 768), false), runs.page],
      ["the home", home(stage(1024, 768, "asked"), false), runs.home],
      ["the pump room", offer(stage(1024, 768, "asked"), false), runs.rest],
    ] as const;
    expect(runs.rest.debts.length, "a page that shows debts").toBeGreaterThan(0);
    expect(runs.rest.gifts).toEqual(lastPark.gifts.slice(0, 6));
    for (const [where, svg, state] of pages) {
      const debts = marks(svg, "debts");
      expect(debts.length, where).toBe(1);
      expect(Number(debts[0]!.attrs["n"]), where).toBe(state.debts.length);
      expect(marks(debts[0]!.inner, "debt").map((d) => d.attrs["kind"]), where).toEqual([...state.debts]);
      const parts = marks(svg, "parts");
      expect(parts.length, where).toBe(1);
      expect(Number(parts[0]!.attrs["n"]), where).toBe(state.parts.length);
      expect(marks(svg, "gift").map((g) => g.attrs["kind"]), where).toEqual([...new Set(state.gifts)]);
      expect(draws(svg, "heart"), `${where}: her health`).toBe(true);
      expect(svg, `${where}: her health`).toContain(`>${state.hp} / ${state.max}<`);
      expect(draws(svg, "coin"), `${where}: her coin`).toBe(true);
    }
  });

  it("crosses the sky with drop ships in the intro's first picture and over the front (story 5.2, 7.5)", () => {
    for (const place of ["procession", "no-mans-land"]) expect(named(makeWorld(place).root), place).toContain("future:drop-ship");
  });

  it("throws Velvet's shadow bigger than she is at the home (story 7.5: in pictures only)", () => {
    const s = stage(1024, 768, "asked");
    home(s, false);
    s.actors.updateMatrixWorld(true);
    const velvet = s.actors.children.find((c) => c.name === "velvet");
    const shade = s.actors.getObjectByName("velvet-shadow");
    expect(velvet).toBeDefined();
    expect(shade, "her shadow, a thing of its own").toBeDefined();
    const long = (o: T.Object3D): number => Math.max(...size(o).toArray());
    expect(long(shade!), "her shadow against her height").toBeGreaterThan(size(velvet!).y * 1.2);
  });

  it("holds the packet to the story's round: Act 4's places, both new figures, and the three glances of the hand-off (LN553)", () => {
    const packet = readFileSync(PACKET, "utf8");
    const places = section(packet, "4. The places").join("\n");
    expect(places).toMatch(/\| 4, \*Private Collection\*/);
    for (const key of ["bg.park.last", "bg.park.pump"]) expect(places, key).toContain(`\`${key}\``);
    const cast = section(packet, "5. The cast");
    expect(cast.some((l) => l.startsWith("| **The Receiver**")), "the Receiver's row").toBe(true);
    const row = (party: string): string => cast.find((l) => l.startsWith(`| ${party} |`)) ?? "";
    // The hand-off: "the Wrights in soot grey with no jointed arms, the Huntsman with a string of skate wheels and no
    // mask, net or trophy belt. The Bought wear the gods' changes."
    expect(row("The Wrights")).toMatch(/soot/);
    expect(row("The Wrights")).not.toMatch(/on (rigid )?jointed arms/);
    expect(row("The Huntsman")).toMatch(/string of skate wheels/);
    expect(row("The Huntsman").split("|")[2]!).not.toMatch(/\b(net|visor|belt)\b/);
    expect(row("The Bought")).toMatch(/changes/);
  });
});

/** The kept style's own folder: its composed screens with their figure masks, and the proofs beside the lineup. */
const VIGIL = join(ROOT, "art-runs/yard-only-skating/style/vigil");
/**
 * Whether this checkout holds the style's renders. Only the graphics lane checks that folder out: the trunk and the
 * other lanes keep `final/` alone. A test that measures a render runs where the look is made and changed, and is
 * skipped elsewhere, where the file it reads is not on disk and nothing can have moved it.
 */
const HAS_RENDERS = existsSync(join(VIGIL, "screens"));

describe("the look as the referee of T6 r5 read it: the Last Park's bare concrete, her changes in a fight, the Receiver's own outline", () => {
  beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));
  afterAll(() => void vi.unstubAllGlobals());

  measured("keeps the Last Park's concrete unmarked, so no line runs down its banks to end at a figure (story 5.2, 7.4; T6 r5 referee, finding 1)", () => {
    // The story: "white, unmarked concrete, perfectly smooth" (5.2), and Velvet beaten once "hanging in the air with her
    // head down ... and nothing holds her up" (7.4). The referee found the banks' joint lines ending at the heads of
    // Scuff, Velvet and a Bailiff, so they hung on wires. A wire here: a thin line (darker or lighter than both its sides
    // two pixels off, at 1024 wide) that runs near upright, unbroken, for 3.5% of the frame's height and ends within
    // five pixels above a figure of the screen's mask. Read on the Last Park's kept fight at both its sizes.
    const script = [
      "import json, sys",
      "import numpy as np",
      "from PIL import Image",
      "sys.path.insert(0, sys.argv[1])",
      "import measure as M",
      "def grow(b, n):",
      "    for _ in range(n):",
      "        g = b.copy(); g[1:] |= b[:-1]; g[:-1] |= b[1:]; g[:, 1:] |= b[:, :-1]; g[:, :-1] |= b[:, 1:]; b = g",
      "    return b",
      "out = {}",
      "for pair in sys.argv[2:]:",
      "    shot, mask = pair.split('::')",
      "    im = Image.open(shot).convert('RGB')",
      "    W, H = 1024, round(1024 * im.size[1] / im.size[0])",
      "    a = np.asarray(im.resize((W, H), Image.BOX)).astype(float)",
      "    m = np.asarray(Image.open(mask).convert('L').resize((W, H), Image.BOX)) > 127",
      "    L = M.lab(a.reshape(-1, 3))[:, 0].reshape(H, W)",
      "    left, mid, right = L[:, :-4], L[:, 2:-2], L[:, 4:]",
      "    d = mid - (left + right) / 2",
      "    thin = np.zeros((H, W), bool)",
      "    thin[:, 2:-2] = (np.abs(d) > 4) & (np.abs(left - right) < np.abs(d))",
      "    thin &= ~grow(m, 1)",
      "    near = grow(m, 4)",
      "    R = int(0.035 * H)",
      "    hits = []",
      "    ys = np.arange(H)",
      "    for s in np.linspace(-.25, .25, 26):",
      "        off = np.round(s * ys).astype(int)",
      "        sh = np.stack([np.roll(thin[y], -off[y]) for y in range(H)])",
      "        f = sh.copy(); f[:, 1:] |= sh[:, :-1]; f[:, :-1] |= sh[:, 1:]",
      "        r = np.zeros(W, int)",
      "        for y in range(H - 1):",
      "            r = (r + 1) * f[y]",
      "            for x in np.nonzero((r >= R) & ~f[y + 1])[0]:",
      "                xu = int(x + off[y]) % W",
      "                if near[y + 1:y + 6, max(0, xu - 1):xu + 2].any():",
      "                    hits.append([round(xu / W, 3), round(y / H, 3)])",
      "    out[shot] = hits",
      "print(json.dumps(out))",
    ].join("\n");
    const pairs = ["1024x768", "2560x1440"].map((size) => {
      const name = `9-the-last-park-fight.${size}.png`;
      return `${join(VIGIL, "screens", name)}::${join(VIGIL, "screens/masks", name)}`;
    });
    const run = spawnSync("python3", ["-c", script, MEASURE, ...pairs], { encoding: "utf8", maxBuffer: 1 << 26 });
    expect(run.status, run.stderr).toBe(0);
    const hits = JSON.parse(run.stdout) as Record<string, readonly (readonly [number, number])[]>;
    for (const [shot, at] of Object.entries(hits)) {
      const where = [...new Set(at.map(([x]) => Math.round(x * 50) / 50))];
      expect(where, `${shot.split("/").pop()}: thin lines ending at a figure, by the share of the frame's width`).toEqual([]);
    }
  });

  measured("shows each blessing's change on her at the size she stands in a fight at 1024 x 768, the cracks and the eyes in the gods' light (LN577; story 3.3; T6 r5 referee, finding 2)", async () => {
    // The story asks each change "small and clear" in every picture (3.3), LN577 that the bargain read as more sinister
    // in what it does to her, and LN526 (5) that every figure reads at the smallest size. The proof stands her as a
    // composed fight does at 1024 x 768 on the two grounds she is seen against (render/sizes.ts CHANGES_AT_FIGHT) and
    // compares each blessed figure with the unblessed one on its row, pixel by pixel (CIE76 in the art check's Lab).
    // A pixel of hers moves when it differs by 20 or more. At the referee's reading the crust moved 59 to 62 pixels and
    // read (as pads), and what was then a cut moved 45 and was "a faint line": each change must move 60. The cracks and the eyes are
    // the gods' dark light and must show it, 30 pixels of strong violet; the crust carries it in its cracks, 10, so it
    // is theirs and not a pad; the fingers, a joint too long, must change her outline by 30 pixels past it.
    const { CHANGES_AT_FIGHT: at } = (await import("../skin/render/sizes.ts")) as {
      CHANGES_AT_FIGHT: { id: string; pitch: number; grounds: readonly number[]; sets: readonly (readonly TrickMark[])[] };
    };
    const script = [
      "import json, sys",
      "import numpy as np",
      "from PIL import Image",
      "sys.path.insert(0, sys.argv[1])",
      "import measure as M",
      "a = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)",
      "pitch, n, rows = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])",
      "H, W = a.shape[:2]",
      "out = []",
      "for r in range(rows):",
      "    band = a[r * H // rows:(r + 1) * H // rows]",
      "    cells = [band[:, W // 2 + (i - (n - 1) // 2) * pitch - pitch // 2:W // 2 + (i - (n - 1) // 2) * pitch + pitch // 2].reshape(-1, 3) for i in range(n)]",
      "    lab = [M.lab(c) for c in cells]",
      "    hers = np.linalg.norm(lab[0] - np.median(lab[0], axis=0), axis=1) >= 10",
      "    row = []",
      "    for i in range(n):",
      "        moved = np.linalg.norm(lab[i] - lab[0], axis=1) >= 20",
      "        violet = moved & (M.band_of(M.hsv_hue(cells[i])) == M.BANDS.index('violet')) & (np.hypot(lab[i][:, 1], lab[i][:, 2]) >= 25)",
      "        row.append({'her': int(hers.sum()), 'moved': int(moved.sum()), 'violet': int(violet.sum()), 'outside': int((moved & ~hers).sum())})",
      "    out.append(row)",
      "print(json.dumps(out))",
    ].join("\n");
    const proof = join(VIGIL, "proof", `${at.id}.png`);
    expect(existsSync(proof), proof).toBe(true);
    const run = spawnSync("python3", ["-c", script, MEASURE, proof, String(at.pitch), String(at.sets.length), String(at.grounds.length)], { encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
    const rows = JSON.parse(run.stdout) as { her: number; moved: number; violet: number; outside: number }[][];
    expect(rows.length).toBe(2);
    const only = (k: TrickMark): number => at.sets.findIndex((g) => g.length === 1 && g[0] === k);
    const control = at.sets.findIndex((g, i) => i > 0 && g.length === 0);
    expect(at.sets[0], "the first figure of a row is unblessed").toEqual([]);
    expect(control, "an unblessed figure stands again in the row").toBeGreaterThan(0);
    for (const [r, row] of rows.entries()) {
      const ground = r === 0 ? "the fights' slate" : "the Last Park's concrete";
      expect(row[0]!.her, `${ground}: her pixels at a fight's size`).toBeGreaterThan(3000);
      // The measure's own check: the second unblessed figure, where the print darkens the frame most differently.
      expect(row[control]!.moved, `${ground}: the unblessed figure against itself`).toBeLessThanOrEqual(3);
      for (const k of KINDS) expect(row[only(k)]!.moved, `${ground}: pixels of hers the ${k} god's change moves`).toBeGreaterThanOrEqual(60);
      for (const k of ["spin", "flip"] as const) expect(row[only(k)]!.violet, `${ground}: the ${k} god's change in the gods' violet`).toBeGreaterThanOrEqual(30);
      expect(row[only("grind")]!.violet, `${ground}: the gods' light in the crust's cracks`).toBeGreaterThanOrEqual(10);
      expect(row[only("hands")]!.outside, `${ground}: her outline, changed by the fingers`).toBeGreaterThanOrEqual(30);
    }
  });

  measured("draws the Receiver as the collectors' kin, not a robed horned queen: a Bailiff's horns, a split coat over legs, the blade low and forward (story 7.4; T6 r5 referee, finding 3)", () => {
    // The referee read the Receiver's outline (tall horns curving up and in, a coat flared to the floor like a robe, the
    // hooked blade held upright like a staff) as an animated film's horned dark fairy. The story's words still hold: her
    // shadow stood up, horned, in a long coat, a hooked blade in one hand (7.4).
    const rigOf = (key: string): ReturnType<typeof makeCast> => {
      const rig = makeCast(key);
      setPose(rig, "idle");
      rig.root.updateMatrixWorld(true);
      return rig;
    };
    // Her horns are the Bailiffs' own: over the middle of her head they rise, in her head's own units, no higher than a
    // Bailiff's did over his as he was drawn in code, 28.57.
    const rise = (key: string): number => {
      const crown = rigOf(key).root.getObjectByName("crown")!;
      return (new T.Box3().setFromObject(crown).max.y - crown.getWorldPosition(new T.Vector3()).y) / crown.getWorldScale(new T.Vector3()).y;
    };
    expect(rise("receiver"), "her horns' rise over her head, in head units").toBeLessThanOrEqual(28.57 * 1.05);
    // The hooked blade is held low and forward as a blade: it rises no higher than the foot of her head, it lies longer
    // than it stands, and it is the front of her, toward the foe.
    const receiver = rigOf("receiver");
    const blade = new T.Box3().setFromObject(receiver.root.getObjectByName("hooked-blade")!);
    const head = new T.Box3().setFromObject(receiver.root.getObjectByName("crown")!);
    const whole = new T.Box3().setFromObject(receiver.root);
    expect(blade.max.y, "the blade's highest point, against the foot of her head").toBeLessThan(head.min.y);
    expect(blade.max.x - blade.min.x, "the blade lies along more than it stands").toBeGreaterThanOrEqual(blade.max.y - blade.min.y);
    expect(blade.min.x - whole.min.x, "the blade is the front of her").toBeLessThan(0.01);
    // A coat with a split hem over legs that run into the shadow, never a robe to the floor: in the low band of her
    // standing picture, from 8% to 30% of her height over its foot, the ground shows between her legs on most rows.
    const script = [
      "import json, sys",
      "import numpy as np",
      "from PIL import Image",
      "a = np.asarray(Image.open(sys.argv[1]))[:, :, 3] > 128",
      "ys = np.nonzero(a.any(1))[0]",
      "top, foot = int(ys.min()), int(ys.max())",
      "h = foot - top",
      "gap = max(2, int(0.005 * h))",
      "rows = range(int(foot - 0.30 * h), int(foot - 0.08 * h))",
      "split = sum(1 for y in rows if (np.diff(np.nonzero(a[y])[0]) > gap).any())",
      "print(json.dumps({'rows': len(rows), 'split': split}))",
    ].join("\n");
    const run = spawnSync("python3", ["-c", script, join(FINALS, "char.receiver.idle.webp")], { encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
    const legs = JSON.parse(run.stdout) as { rows: number; split: number };
    expect(legs.split / legs.rows, "rows of her low band with the ground between her legs").toBeGreaterThanOrEqual(0.4);
  });
});

// ---- the look in the played game (T7 r5, the look unit, 2026-12-20) -------------------------------------------------
//
// The Theatre is the played fight's renderer (LN369, LN527): the shell's 3D route makes its world once with the plate
// key the client hands it (shape.tsx `PLATE`, with slashes) and no aspect, and its cast by the figure's art key. Each
// case below is a fault the seat found in the Theatre's first renders on the client's layout, held so it stays mended.
describe("the look in the played game (T7 r5)", () => {
  beforeAll(async () => {
    vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() });
    await Promise.all(SPOT_IDS.map(fetchSet));
  });
  afterAll(() => void vi.unstubAllGlobals());

  /** The shell's sky camera for a stage of this aspect (packages/shell/src/cinema/scene.tsx `world`). */
  const skyCamera = (aspect: number): T.PerspectiveCamera => {
    const c = new T.PerspectiveCamera(53.13, aspect, 0.05, 250);
    c.position.z = 5;
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
    return c;
  };
  /** A world as the shell draws it at an aspect: its fitting runs on the first mesh drawn (world.ts `fitView`), and again for another. */
  function worldFor(plate: string): (aspect: number) => T.Object3D {
    const { root } = makeWorld(plate);
    let first: T.Object3D | null = null;
    root.traverse((o) => void (first ??= o instanceof T.Mesh ? o : null));
    return (aspect) => {
      first!.onBeforeRender(undefined as never, undefined as never, skyCamera(aspect), undefined as never, undefined as never, undefined as never);
      root.updateMatrixWorld(true);
      return root;
    };
  }
  /** How far the ray through a point of the stage (shares from its top left) runs before it meets the set, or Infinity. */
  function depthAt(root: T.Object3D, aspect: number, x: number, y: number): number {
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(2 * x - 1, 1 - 2 * y), skyCamera(aspect));
    return ray.intersectObject(root, true)[0]?.distance ?? Number.POSITIVE_INFINITY;
  }
  /**
   * Where the top edge of what stands at y meets the column through x: the surface the ray meets just under y (nearer
   * than what stands behind it), and the first share, scanning down from over y, where the ray meets it. Null when
   * nothing nearer than the place behind stands just under y.
   */
  function edgeAt(root: T.Object3D, aspect: number, x: number, y: number): number | null {
    const surface = depthAt(root, aspect, x, y + 0.012);
    if (!(surface < depthAt(root, aspect, x, y - 0.04) - 0.5)) return null;
    for (let v = y - 0.04; v <= y + 0.012; v += 0.0015) if (depthAt(root, aspect, x, v) <= surface + 0.3) return v;
    return null;
  }
  /** How near a top edge must stand to its level, as a share of the stage's height (about 3 px at 1024 x 768). */
  const NEAR_LEVEL = 0.008;
  const ASPECTS = [1.94, 2.18, 3, 3.8];
  /** Sets that are one painting from edge to edge: what she rides and what they stand on there has no top edge to be found, and is looked at on the page. */
  const ONE_PAINTING: readonly string[] = ["gate-clock"];

  // Regression: the world matched `last-park` and `bg.park.last` but not `bg/park/last`, so the played Last Park stood
  // on the Holy Stair; the front's drop ships came only for the dotted key.
  it("chooses the Theatre's world by the plate key the client hands it", () => {
    expect(makeWorld(PLATE["last-park"]).root.getObjectByName("dust-sheet"), "the sheet over the Last Park").toBeDefined();
    expect(makeWorld(PLATE["holy-ground"]).root.getObjectByName("dust-sheet"), "the Holy Stair is no park").toBeUndefined();
    expect(makeWorld(PLATE["no-mans-land"]).root.getObjectByName("future:drop-ship"), "the front's drop ships").toBeDefined();
  });

  // Regression: on the shell's camera her board floated over the set in Acts 1 to 3, the rail, the ramp's lip and the
  // coping built for the composed frame (packet section 1: "She skates in the fight").
  it("stands her board on what she rides, and the foes on their floor and perches, at every aspect", () => {
    for (const place of Object.keys(SET) as (keyof typeof SET)[]) {
      // A spot whose set is not drawn yet stands in its act's place, at its act's levels.
      if (place in SPOTS && setHere(place as SpotId) === null && SET[place].floor === SET[countryOf(place)].floor && SET[place].hero === SET[countryOf(place)].hero) continue;
      if (place in SPOTS && ONE_PAINTING.includes(spotOf(place as SpotId).set ?? place)) continue;
      const s = SET[place];
      const painted = place in SPOTS && spotOf(place as SpotId).painted === true;
      const floorXs = (painted ? [] : [0.45, 0.6, 0.75, 0.9]).filter((x) => s.perches.every((p) => Math.abs(p.x - x) > 0.13));
      const worldAt = worldFor(PLATE[place]);
      for (const aspect of ASPECTS) {
        // A spot's floors all stand on its deck (skin/spot.ts), so only that is looked at.
        const world = worldAt(aspect), root = world.getObjectByName("deck") ?? world;
        const at = `${place} at ${aspect}`;
        const near = (x: number, y: number, what: string): void => {
          const edge = edgeAt(root, aspect, x, y);
          expect(edge, `${at}: ${what} at ${x}`).not.toBeNull();
          expect(Math.abs(edge! - y), `${at}: ${what} at ${x}, its top at ${edge!.toFixed(4)} for ${y}`).toBeLessThan(NEAR_LEVEL);
        };
        for (const dx of [-0.012, 0, 0.012]) near(s.hero.x + dx, s.hero.y, "what she rides");
        for (const x of floorXs) near(x, s.floor, "the floor");
        for (const p of s.perches) near(p.x, p.y, "the perch");
      }
    }
  });

  // A fight's place of its own (../spots.ts): what the table says of a set is so, and it costs the page no
  // more than the heaviest of the acts' own places, which every phone that plays a run has to draw.
  it("stands each fight in one place, and its set moves what the table names and draws no more than the heaviest act's place", () => {
    const cases = new Set(Object.keys(game.content.cases).map((id) => id.replaceAll("_", "-")));
    const listed = SPOT_IDS.flatMap((id) => spotOf(id).fights);
    expect(listed.filter((f) => !cases.has(f)), "fights the story does not have").toEqual([]);
    expect(new Set(listed).size, "a fight in two places").toBe(listed.length);
    // The Last Park keeps the place it was built with (world.ts `park`).
    expect([...cases].filter((c) => !listed.includes(c)), "fights with no place of their own").toEqual(["a4-park"]);
    for (const country of new Set(SPOT_IDS.map((id) => spotOf(id).in))) {
      const rides = SPOT_IDS.filter((id) => spotOf(id).in === country && spotOf(id).set === undefined).map((id) => spotOf(id).rides);
      expect(new Set(rides).size, `${country}: two places with the same thing under her wheels`).toBe(rides.length);
    }
    const weight = (plate: string): { triangles: number; draws: number } => {
      const n = { triangles: 0, draws: 0 };
      makeWorld(plate).root.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        const g = o.geometry as T.BufferGeometry;
        n.draws++;
        n.triangles += (g.index?.count ?? g.getAttribute("position").count) / 3;
      });
      return n;
    };
    const acts = [...new Set(SPOT_IDS.map((id) => spotOf(id).in))].map((country) => weight(PLATE[country]));
    const most = { triangles: Math.max(...acts.map((a) => a.triangles)), draws: Math.max(...acts.map((a) => a.draws)) };
    const heavy: string[] = [];
    for (const id of SPOT_IDS) {
      const spot = spotOf(id), set = setHere(id);
      expect(spotOfFight(spot.fights[0]!), id).toBe(id);
      if (!set) continue;
      expect(Object.keys(HOURS), `${id}: its hour (skin/hours.ts)`).toContain(spot.hour);
      const { k } = kit(new T.Group(), id, spot, 1), made = set.build(k);
      expect(Object.keys(made.play ?? {}).sort(), `${id}: what moves`).toEqual([...spot.moves].sort());
      for (const move of Object.values(made.play ?? {})) for (const t of [0, 0.5, 1, 0]) move(t);
      const own = weight(PLATE[id]);
      for (const n of ["triangles", "draws"] as const) if (own[n] > most[n]) heavy.push(`${id}: ${own[n]} ${n}, the heaviest act's place ${most[n]}`);
    }
    expect(heavy, "places heavier than the heaviest act's own").toEqual([]);
  });

  // Regression (2026-12-24, seen on film): the tiles a landing throws off the Deep Pool's wall were baked into the set as one
  // tile, in a paint that draws no more than one, and behind the wall besides: nobody had seen them.
  it("draws what a set has many of at a time as many, and before the Deep Pool's wall", () => {
    const many = (root: T.Object3D): readonly T.InstancedMesh[] => { const all: T.InstancedMesh[] = []; root.traverse((o) => { if (o instanceof T.InstancedMesh) all.push(o); }); return all; };
    for (const id of SPOT_IDS) {
      const set = setHere(id);
      if (!set) continue;
      const root = new T.Group(), { k } = kit(root, id, spotOf(id), 1);
      set.build(k);
      const built = many(root);
      if (built.length === 0) continue;
      expect(many(makeWorld(PLATE[id]).root).length, `${id}: as many in the world as built`).toBeGreaterThanOrEqual(built.length);
      for (const { material } of built) if (material instanceof T.ShaderMaterial) expect(material.vertexShader, `${id}: its paint puts each in its place`).toContain("instanceMatrix");
    }
    const world = makeWorld(PLATE.deep), off = many(world.root)[0]!, m = new T.Matrix4(), at = new T.Vector3();
    /** Whether they are seen, how many, and where each is in the world. */
    const tiles = (time: number): { readonly up: boolean; readonly at: readonly T.Vector3[] } => {
      world.animate(time);
      world.root.updateWorldMatrix(true, true);
      return { up: off.visible, at: Array.from({ length: off.count }, (_, i) => { off.getMatrixAt(i, m); return at.setFromMatrixPosition(m).applyMatrix4(off.matrixWorld).clone(); }) };
    };
    try {
      play("deep", downBy(3));
      expect(tiles(1).up).toBe(false);
      play("deep", 0);
      run("boom", 1.1);
      tiles(2);
      const flying = tiles(2.3), lying = tiles(9);
      expect([flying.up, lying.up]).toEqual([true, true]);
      expect(lying.at.length).toBeGreaterThan(30);
      const wall = 2.4, stage = 3.2, floor = -(spotOf("deep").floor - 0.5) * (5 - stage);
      for (const p of [...flying.at, ...lying.at]) expect(p.z > wall && p.z < stage).toBe(true);
      for (const p of lying.at) expect(Math.abs(p.y - floor)).toBeLessThan(0.03);
      play("deep", downBy(1));
      expect(tiles(10).up).toBe(false);
    } finally {
      rest();
    }
  });

  // Regression (2026-12-23): Old No fell to pieces, got back up by the page's words, and lay there for the rest of the fight.
  it("stands one of the undercity up again once the stage has, by its own move or at once where a press skipped it", () => {
    for (const skipped of [false, true]) {
      const rig = makeCast("old_no"), stands = new T.Group();
      stands.add(rig.root);
      const at = (t: number, act: { name: string; at: number } | null, lean: number): number => {
        stands.rotation.z = lean;
        rig.animate(t, 0, 0, act);
        stands.updateMatrixWorld(true);
        const box = new T.Box3().setFromObject(rig.root.children[0]!, true);
        return box.max.y - box.min.y;
      };
      const tall = at(0, null, 0);
      at(1, { name: DIE, at: 0.5 }, 0);
      at(2, null, -1.4);
      stands.rotation.z = 0;
      if (!skipped) for (const [t, up] of [[2.2, 0.3], [2.4, 0.9]] as const) at(t, { name: RISE, at: up }, 0);
      at(3, null, 0);
      expect(at(3.1, null, 0), skipped ? "skipped" : "got up").toBeGreaterThan(tall * 0.9);
    }
  });

  // The mark is chalked on the thing its trick is done to (skin/chalk.ts). Regression (2026-12-23): it was held only to have
  // two fifths of itself on any surface, and in a third of the fights it lay broken over folds, half behind a foe, over a
  // word or on the bare wall beside the thing.
  it("lays each trick's mark whole on its thing, nobody before it, no letter and nothing of the page over it", async () => {
    const wrong: string[] = [];
    for (const fight of SPOT_IDS.flatMap((id) => spotOf(id).fights)) {
      for (const [w, h] of PAGES) {
        const stage = await stageOf(fight, w, h), at = rowOf(fight) === null ? null : signAt(stage), fault = at === null ? null : faultOf(ringOn(stage, at));
        if (fault !== null) wrong.push(`${fight} at ${w} by ${h}: ${fault}`);
      }
    }
    expect(wrong, "marks that cannot be seen whole").toEqual([]);
  }, 240_000);

  // Regression (2026-12-23): the foot of the ring ran over on to the plates under the pot it is chalked on, and a yellow
  // scrap of it stood on them once the pot had come down.
  it("chalks the pots' mark on the one pot alone, which takes it along as it falls", async () => {
    for (const [w, h] of PAGES) {
      const on: string[] = [];
      (await stageOf("a2-pots", w, h)).set.traverse((o) => void (o.name === "chalk" && on.push(o.parent!.uuid)));
      expect(on.length, `at ${w} by ${h}`).toBe(1);
    }
  });

  // Regression: `player~spin` was no key the cast knew, so a blessed Scuff drew as the plain stand-in.
  it("draws Scuff's gods on her from her key", () => {
    const names = (key: string): Set<string> => {
      const out = new Set<string>();
      makeCast(key).root.traverse((o) => void out.add(o.name));
      return out;
    };
    const plain = names("player");
    const blessed = names(heroArt(["spin", "hands"]));
    for (const k of KINDS) expect(plain.has(`change:${k}`), `unblessed: ${k}`).toBe(false);
    expect(blessed.has("change:spin") && blessed.has("change:hands")).toBe(true);
    expect(blessed.has("change:grind") || blessed.has("change:flip")).toBe(false);
  });

  // Regression: the shell lights its dust motes and Scuff's lamp in the setting's accent, and the blush drew 128 bright
  // pink points over every fight; the composed screens have none.
  it("leaves the shell's dust as dim ash", () => {
    const c = new T.Color(vigil.accent);
    expect(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b).toBeLessThan(0.05);
  });

  // Regression (the first players, 2026-12-21: "nobody skates"): the stage asked for one pose, so every card of the game
  // was played with the same small hop.
  it("plays every card of the pool with a trick that shows what it prints, and none with the plain hop", () => {
    const hop = trickOf("no such card", { spin: 0, flip: 0, hands: 0, grind: 0 });
    for (const [slug, c] of Object.entries(POOL)) {
      const t = trickFor(slug), print = c.symbols?.[0] ?? {};
      expect(plays(slug), slug).toBe(true);
      if (t.act !== "trick") continue;
      expect(t.turns !== 0 || t.flips !== 0 || t.shove !== 0 || t.grab !== null || t.grind !== null || slug === "ollie", `${slug} is the plain hop`).toBe(true);
      if ((print.grind ?? 0) > 0) expect(t.grind ?? t.grab, slug).not.toBeNull();
      if ((print.hands ?? 0) > 0 && t.grind === null) expect(t.grab, slug).not.toBeNull();
      if ((print.flip ?? 0) > 0 && t.grind === null) expect(t.flips !== 0 || t.shove !== 0 || t.turns !== 0, slug).toBe(true);
    }
    expect(hop.act, "a card that prints nothing and has no shape of its own").toBe("raise");
    expect(trickOf("no such card", { spin: 2, flip: 1, hands: 0, grind: 0 }), "a new card is played by its symbols").toMatchObject({ turns: 1, flips: 1 });
  });
});
