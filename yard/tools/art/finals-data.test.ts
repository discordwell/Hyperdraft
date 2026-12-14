// The finals on a game whose art table is its content and data (ask T6-finals): the second game's kind of table, made
// up here, its pictures painted by Pillow. The finals tool reads the table the catalog plans (catalog.ts
// tablesFromData) through finals.ts tableFromArt, and finishes each picture as the first game's are: a figure's poses
// on one canvas at its height share, a bystander on its own, busts and relics on squares, cards, places and panels
// whole, each place's weather in the manifest. And on a game read through its manifest before it has art tables (the
// fixture game lamp-lit, and the stub through the command): the table is its content alone, and the tool runs.
//
// Run: pnpm exec vitest run --config tools/art/vitest.config.ts (from yard/). Needs python3 with Pillow and scipy.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { Content, Game } from "../../packages/core/src/index.ts";
import type { Manifest as GameManifest } from "../../packages/core/node/manifest.ts";
import { fixtureManifest } from "../../harness/test/fixtures/games.ts";
import type { GameArt, Loaded } from "./catalog.ts";
import { COUNTING_RECIPE, tablesFromData } from "./catalog.ts";
import type { Manifest } from "./finals.ts";
import { DETECTIVE_HEIGHT, MANIFEST, SPRITE_PX_PER_UNIT, loadFinalsTable, makeFinals, tableFromArt } from "./finals.ts";
import { SIZE } from "./jobs.ts";

const YARD = resolve(import.meta.dirname, "../..");
const attack = (amount: number) => ({ op: "damage", amount, times: 1, target: { sel: "player" } });

/** A game of the second game's kind: its enemies, a person, a card, a relic and two places in content; the rest in its data. */
const CONTENT = {
  name: "salt-deep",
  enemies: {
    eel: { id: "eel", name: "Salt Eel", acts: [1], role: "regular", hp: 12, pattern: { actions: [{ name: "Coil", effect: [attack(4)] }] }, triggers: [] },
    stone: { id: "stone", name: "Risen Stone", acts: [1], role: "regular", hp: 20, pattern: { actions: [{ name: "Fall", effect: [attack(6)] }] }, triggers: [] },
  },
  people: { smith: { id: "smith", name: "The smith" } },
  cards: { pick: { id: "pick", name: "Pick" } },
  relics: { pearl: { id: "pearl", name: "Shell pearl" } },
  cases: { fell: { id: "fell", act: 1, place: { plate: "bg/fell/ground" } }, salt: { id: "salt", act: 1, place: { plate: "bg/salt/ground" } } },
  leads: {},
  flags: {},
} as unknown as Content;
const GAME = { content: CONTENT, rules: {} } as unknown as Game;

const ART: GameArt = {
  world: "a buried sun",
  game: "a deckbuilder of a digger",
  cast: {
    eel: { name: "Salt Eel", kind: "an eel of salt", look: "white and cyan", height: 0.5, anchor: "body" },
    stone: { name: "Risen Stone", kind: "a stone that walks", look: "slate", height: 1.3 },
    wren: { name: "Wren", kind: "the digger, a girl", look: "a lamp on her brow", hero: true, poses: { idle: "standing ready, facing screen-right", attack: "swinging her pick, facing screen-right" }, lifts: { attack: 0.05, fly: 0.2 } },
  },
  people: { smith: { who: "the smith, a man", look: "a leather apron", figure: { pose: "standing by his anvil, three-quarter view facing screen-left", height: 0.95 } } },
  places: { "bg/fell/ground": { act: 1, scene: "a slate floor", raining: false }, "bg/salt/ground": { act: 1, scene: "a salt floor under dripping brine", raining: true } },
  panels: { well: { act: 1, scene: "the well at night" } },
};

function loaded(root: string): Loaded {
  const manifest: GameManifest = { id: "salt-deep", title: "Salt Deep", pack: { module: "unused.ts", export: "game" }, root };
  return { manifest, game: GAME, source: "the test's tables", tables: (ctx) => tablesFromData(ctx, ART), packet: () => COUNTING_RECIPE };
}

const py = (code: string, ...args: string[]): unknown => {
  const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-c", code, ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};

/** Figures on clear canvases (a red body, green feet), busts and a relic on clear grounds, flat card, places and a panel. */
const PAINT = `
import json, sys
from PIL import Image, ImageDraw
raw = sys.argv[1]
def figure(name, w, h, size=(600, 900)):
    im = Image.new("RGBA", size, (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x0 = (size[0] - w) // 2; y0 = size[1] - 60 - h
    d.rectangle((x0, y0, x0 + w, size[1] - 90), fill=(200, 30, 30, 255)); d.rectangle((x0 + w // 3, size[1] - 89, x0 + 2 * w // 3, size[1] - 60), fill=(40, 200, 40, 255))
    im.save(f"{raw}/{name}.png")
for pose, h in (("idle", 600), ("attack", 560), ("hit", 520)):
    figure(f"char.eel.{pose}", 300, h); figure(f"char.stone.{pose}", 200, h)
figure("char.wren.idle", 160, 700); figure("char.wren.attack", 240, 640)
figure("person.smith", 220, 640)
figure("bust.smith", 300, 400, (1024, 1024))
figure("relic.pearl", 200, 200, (1024, 1024))
Image.new("RGB", (1536, 512), (30, 60, 120)).save(f"{raw}/card.pick.png")
Image.new("RGB", (1672, 941), (40, 50, 70)).save(f"{raw}/bg.fell.ground.png")
Image.new("RGB", (1672, 941), (40, 90, 90)).save(f"{raw}/bg.salt.ground.png")
Image.new("RGB", (1672, 941), (20, 20, 40)).save(f"{raw}/panel.well.png")
print(json.dumps("ok"))
`;

/** Each final's size and alpha box. */
const READ = `
import json, sys
from PIL import Image
print(json.dumps({p.split("/")[-1]: {"size": list(Image.open(p).size), "box": Image.open(p).convert("RGBA").getchannel("A").getbbox()} for p in sys.argv[1:]}))
`;

describe("pnpm art:finals on a game whose table is its content and data", () => {
  const root = mkdtempSync(join(tmpdir(), "yard-finals-data-"));
  const raw = join(root, "art", "raw", "print");
  const out = join(root, "art", "final", "print");
  mkdirSync(raw, { recursive: true });
  py(PAINT, raw);
  const table = tableFromArt(loaded(root), ART);
  const rep = makeFinals({ table, style: "print", from: raw, out, j: 1 });
  const manifest = JSON.parse(readFileSync(join(out, MANIFEST), "utf8")) as Manifest;
  const files = rep.written.map((w) => w.file).sort();
  const seen = py(READ, ...files.map((f) => join(out, f))) as Record<string, { size: [number, number]; box: [number, number, number, number] | null }>;
  const at = (name: string) => seen[files.find((f) => f.startsWith(`${name}.`))!]!;

  it("finishes every picture the catalog plans that has a raw image, and lists the ones still to paint", () => {
    expect(files.map((f) => f.replace(/\.(webp|png)$/, ""))).toEqual(
      ["bg.fell.ground", "bg.salt.ground", "bust.smith", "card.pick", "char.eel.attack", "char.eel.hit", "char.eel.idle", "char.stone.attack", "char.stone.hit", "char.stone.idle", "char.wren.attack", "char.wren.idle", "panel.well", "person.smith", "relic.pearl"].sort(),
    );
    expect(rep.missing).toEqual([]);
    expect(rep.warnings).toEqual([]);
  });

  it("stands each figure's poses on one canvas, feet on one baseline, at its share of the hero's height, facing as its data says", () => {
    for (const [id, share, facing] of [["eel", 0.5, "left"], ["stone", 1.3, "left"], ["wren", 1, "right"]] as const) {
      const c = manifest.characters[id]!;
      expect(c.height, id).toBeCloseTo(share * DETECTIVE_HEIGHT, 4);
      expect(c.facing, id).toBe(facing);
      for (const pose of c.poses) {
        const f = at(`char.${id}.${pose}`);
        expect(f.size, `${id} ${pose}`).toEqual(c.canvas);
        expect(f.box![3], `${id} ${pose}`).toBe(c.baseline);
      }
      const idle = at(`char.${id}.idle`).box!;
      expect(Math.abs(idle[3] - idle[1] - share * DETECTIVE_HEIGHT * SPRITE_PX_PER_UNIT), id).toBeLessThanOrEqual(1);
    }
    expect(manifest.characters["eel"]!.poses).toEqual(["idle", "attack", "hit"]);
  });

  // Ask only-skating T6-pose-lift: a pose painted in the air stood on the floor, for every pose's lowest row stands on
  // the baseline. Its lift in stage units goes to the manifest, for a pose that has a final, and the stage raises it.
  it("gives each pose painted off the ground its lift in the manifest", () => {
    expect(manifest.characters["wren"]!.lifts).toEqual({ attack: 0.05 });
    expect(manifest.characters["eel"]!.lifts).toBeUndefined();
  });

  it("stands the bystander on its own canvas at its share, facing as its pose's words say; centres the bust and the relic on squares", () => {
    const p = manifest.people["smith"]!;
    expect(p.height).toBeCloseTo(0.95 * DETECTIVE_HEIGHT, 4);
    expect(p.facing).toBe("left");
    expect(at("person.smith").size).toEqual(p.canvas);
    expect(at("bust.smith").size).toEqual([SIZE.square[0], SIZE.square[0]]);
    expect(at("relic.pearl").size).toEqual([512, 512]);
  });

  it("keeps the card, the places and the panel whole at the catalog's size, and writes each place's weather", () => {
    expect(at("card.pick").size).toEqual([...SIZE.card]);
    expect(at("bg.salt.ground").size).toEqual([...SIZE.plate]);
    expect(at("panel.well").size).toEqual([...SIZE.plate]);
    expect(manifest.backgrounds).toEqual({ "bg/fell/ground": { raining: false }, "bg/salt/ground": { raining: true } });
    expect(manifest.casts).toEqual({});
    expect(manifest.hub).toBeUndefined();
  });

  it("lists a pose the plan paints and the raw folder lacks as missing, and keeps a second run's files the same", () => {
    const thin = join(root, "art", "raw", "thin");
    mkdirSync(thin, { recursive: true });
    for (const f of ["char.eel.idle", "char.wren.idle", "card.pick"]) writeFileSync(join(thin, `${f}.png`), readFileSync(join(raw, `${f}.png`)));
    const r = makeFinals({ table, style: "thin", from: thin, out: join(root, "art", "final", "thin"), j: 1 });
    expect(r.missing.map((m) => m.key)).toContain("char/eel/attack");
    expect(r.missing.map((m) => m.key)).toContain("bg/salt/ground");
  });

  // Regression (HY-c): another model painted 139 of the fourth game's pictures and delivered them as finals, with no raw
  // image (BRIEF 5.45, LN375); the next `pnpm art:finals` removed every one, as it removed a final whose raw a looker
  // had set aside. Now only the second goes: a final with no raw and none set aside is another hand's, kept and listed.
  it("keeps a final delivered with no raw image, and removes one whose raw was set aside", () => {
    const from = join(root, "art", "raw", "handed");
    const to = join(root, "art", "final", "handed");
    const rejected = join(root, "art", "rejected", "handed");
    for (const d of [from, to, rejected]) mkdirSync(d, { recursive: true });
    writeFileSync(join(from, "char.eel.idle.png"), readFileSync(join(raw, "char.eel.idle.png")));
    writeFileSync(join(to, "card.pick.webp"), "painted elsewhere");
    writeFileSync(join(to, "char.stone.idle.webp"), "painted elsewhere");
    writeFileSync(join(to, "char.eel.attack.webp"), "made from a raw since set aside");
    writeFileSync(join(rejected, "char.eel.attack.a1.png"), "");
    const r = makeFinals({ table, style: "handed", from, out: to, j: 1 });
    expect(r.removed).toEqual(["char.eel.attack.webp"]);
    expect(r.kept).toEqual(["card.pick.webp", "char.stone.idle.webp"]);
    expect(readFileSync(join(to, "card.pick.webp"), "utf8")).toBe("painted elsewhere");
    expect(existsSync(join(to, "char.eel.attack.webp"))).toBe(false);
  });
});

describe("a game read through its manifest", () => {
  // The fixture game lamp-lit (harness/test/fixtures): its style picked, its art tables not written yet.
  it("reads its table from its content alone, never the first game's", async () => {
    const { table, source } = await loadFinalsTable(fixtureManifest("lamp-lit"));
    expect(source).toBe("the content alone (yard/games/lamp-lit/art/tables.ts does not exist)");
    expect(table.styles).toBeNull();
    const root = mkdtempSync(join(tmpdir(), "yard-finals-lit-"));
    mkdirSync(join(root, "raw"), { recursive: true });
    const rep = makeFinals({ table, style: "print", from: join(root, "raw"), out: join(root, "out"), j: 1 });
    expect(rep.written).toEqual([]);
    expect(JSON.parse(readFileSync(join(root, "out", MANIFEST), "utf8"))).toMatchObject({ style: "print", characters: {}, people: {}, casts: {} });
  });

  it("runs the command on a game with no art tables and no art run, loading no first-game module", () => {
    const root = mkdtempSync(join(tmpdir(), "yard-finals-stub-"));
    mkdirSync(join(root, "raw"), { recursive: true });
    const trap = join(YARD, "packages/sim/test/fixtures/game-trap.ts");
    const r = spawnSync(process.execPath, ["--import", trap, "tools/art/finals.ts", "--game", "stub", "plain", "--from", join(root, "raw"), "--out", join(root, "out"), "-j", "1"], { cwd: YARD, encoding: "utf8", env: { ...process.env, YARD_GAME_TRAP: "content-noir,games/four-dollars,packages/client" } });
    expect(r.stderr).toBe("");
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/^stub, style plain: 0 finals .*\(table: the content alone/m);
  });
});
