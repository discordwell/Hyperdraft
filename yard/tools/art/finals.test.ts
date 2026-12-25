// The finals step (finals.ts) on a small game made up here, its pictures painted by Pillow: what a player sees of a figure when
// its pose changes, and no picture lost.
//   node_modules/.bin/vitest run --config tools/art/vitest.config.ts finals   (from yard/; needs python3 with Pillow and scipy)

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { Content, Game } from "../../packages/core/src/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { GameArt } from "./catalog.ts";
import { COUNTING_RECIPE, tablesFromData } from "./catalog.ts";
import { DETECTIVE_HEIGHT, SPRITE_PX_PER_UNIT, makeFinals, tableFromArt } from "./finals.ts";

const bite = { op: "damage", amount: 4, times: 1, target: { sel: "player" } };
const content = {
  name: "salt-deep",
  enemies: { eel: { id: "eel", name: "Salt Eel", acts: [1], role: "regular", hp: 12, pattern: { actions: [{ name: "Coil", effect: [bite] }] }, triggers: [] } },
  people: { smith: { id: "smith", name: "The smith" } },
  cards: { pick: { id: "pick", name: "Pick" } },
  relics: { pearl: { id: "pearl", name: "Shell pearl" } },
  cases: { fell: { id: "fell", act: 1, place: { plate: "bg/fell/ground" } }, salt: { id: "salt", act: 1, place: { plate: "bg/salt/ground" } } },
  leads: {},
  flags: {},
} as unknown as Content;
const right = (words: string) => `${words}, facing screen-right`;
const art: GameArt = {
  world: "a buried sun",
  game: "a deckbuilder of a digger",
  cast: {
    eel: { name: "Salt Eel", kind: "an eel of salt", look: "white", height: 0.5 },
    wren: { name: "Wren", kind: "the digger", look: "a lamp on her brow", hero: true, poses: { idle: right("standing"), attack: right("in the air"), lens: right("crouching"), hurt: right("fallen") }, lifts: { attack: 0.05 } },
  },
  people: { smith: { who: "the smith", look: "an apron", figure: { pose: "standing, facing screen-left", height: 0.95 } } },
  places: { "bg/fell/ground": { act: 1, scene: "a slate floor", raining: false }, "bg/salt/ground": { act: 1, scene: "a salt floor", raining: true } },
};

const root = testDir("yard-finals-"), raw = join(root, "raw", "print"), out = join(root, "final", "print");
const py = (code: string, ...args: string[]): unknown => {
  const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-c", `import json, sys\nimport numpy as np\nfrom PIL import Image, ImageDraw\nfrom scipy import ndimage\n${code}`, ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
// A figure is red on two green feet that stand left of its middle; `k` is the scale it is drawn at.
mkdirSync(raw, { recursive: true });
py(`
raw = sys.argv[1]
def figure(name, w, h, k=1, at=100, size=(600, 900)):
    im = Image.new("RGBA", size, (0, 0, 0, 0)); d = ImageDraw.Draw(im); floor = size[1] - 60
    d.rectangle((at, floor - h * k, at + w * k - 1, floor - 60 * k - 1), fill=(200, 30, 30, 255))
    d.rectangle((at + 10 * k, floor - 60 * k, at + 50 * k - 1, floor - 1), fill=(40, 200, 40, 255))
    return im, d
for name, w, h in (("char.eel.idle", 300, 600), ("char.eel.attack", 380, 560), ("char.eel.hit", 300, 520), ("char.wren.idle", 160, 700), ("char.wren.attack", 260, 640), ("person.smith", 220, 640)):
    figure(name, w, h)[0].save(f"{raw}/{name}.png")
figure("char.wren.lens", 160, 700, 0.5, 220)[0].save(f"{raw}/char.wren.lens.png")
im, d = figure("char.wren.hurt", 200, 400, 1, 300); im = im.transform(im.size, Image.AFFINE, (1, 0, 0, 0, 1, 80)); ImageDraw.Draw(im).rectangle((60, 800, 160, 850), fill=(240, 240, 200, 255)); im.save(f"{raw}/char.wren.hurt.png")
for name in ("bust.smith", "relic.pearl"): figure(name, 300, 400, 1, 300, (1024, 1024))[0].save(f"{raw}/{name}.png")
for name, size in (("card.pick", (1536, 512)), ("bg.fell.ground", (1672, 941)), ("bg.salt.ground", (1672, 941))): Image.new("RGB", size, (30, 60, 120)).save(f"{raw}/{name}.png")
print("0")
`, raw);

const table = { ...tableFromArt({ manifest: { id: "salt-deep", title: "Salt Deep", pack: { module: "unused.ts", export: "game" }, root }, game: { content, rules: {} } as unknown as Game, source: "this test", tables: (ctx) => tablesFromData(ctx, art), packet: () => COUNTING_RECIPE }, art), aliases: { old_eel: "eel" } };
const sha = (f: string): string => createHash("sha256").update(readFileSync(join(raw, `${f}.png`))).digest("hex").slice(0, 12);
const door = [[0.05, 0.4], [0.12, 0.4], [0.12, 0.85]] as const, window = { ways: { door }, why: "this test" };
const made = (lens: string, salt: string, from = raw, to = out) => makeFinals({ table, style: "print", from, out: to, j: 1, drawnScale: { "char/wren/lens": { ratio: 0.5, raw: lens, why: "painted at half the idle's scale" } }, cuts: { "bg/salt/ground": { raw: salt, ...window } } });
const report = made(sha("char.wren.lens"), sha("bg.salt.ground")), { manifest } = report;

type Seen = { readonly size: readonly number[]; readonly box: readonly [number, number, number, number]; readonly feet: number; readonly floor: number };
/** Of each figure: its canvas, what is painted of it, the middle of its green feet, and the lowest row of its largest piece. */
const seen = (dir: string, files: readonly string[]): Record<string, Seen> => py(`
def read(p):
    a = np.asarray(Image.open(p).convert("RGBA")).astype(int); solid = a[..., 3] > 127; lbl, n = ndimage.label(solid)
    big = lbl == int(np.argmax(ndimage.sum(solid, lbl, range(1, n + 1)))) + 1; ys, xs = np.nonzero(solid); green = np.nonzero(solid & (a[..., 1] > 150) & (a[..., 0] < 100))[1]
    return {"size": [a.shape[1], a.shape[0]], "box": [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], "feet": float(green.mean()) + 0.5 if len(green) else -1, "floor": int(np.nonzero(big.any(1))[0].max()) + 1}
print(json.dumps({p.split("/")[-1].rsplit(".", 1)[0]: read(p) for p in sys.argv[1:]}))
`, ...files.filter((f) => /^(char|person)\./.test(f)).map((f) => join(dir, f))) as Record<string, Seen>;
const shown = seen(out, report.written.map((w) => w.file)), tall = (s: Seen): number => s.box[3] - s.box[1];

/** A folder of raw images that holds only these. */
function some(style: string, ...files: readonly string[]): string {
  const dir = join(root, "raw", style);
  mkdirSync(dir);
  for (const f of files) copyFileSync(join(raw, `${f}.png`), join(dir, `${f}.png`));
  return dir;
}

it("every picture the game's tables ask for is made of its raw image, and one with none is listed", () => {
  const names = ["bg.fell.ground", "bg.salt.ground", "bust.smith", "card.pick", ...["eel", "old_eel"].flatMap((id) => ["attack", "hit", "idle"].map((p) => `char.${id}.${p}`)), ...["attack", "hurt", "idle", "lens"].map((p) => `char.wren.${p}`), "person.smith", "relic.pearl"];
  expect([report.written.map((w) => w.file.replace(/\.\w+$/, "")).sort(), report.missing, report.warnings]).toEqual([names, [], []]);
  expect(makeFinals({ table, style: "few", from: some("few", "card.pick"), out: join(root, "final", "few"), j: 1 }).missing.map((m) => m.key)).toEqual(expect.arrayContaining(["char/eel/attack", "bg/salt/ground"]));
});

// Two faults were met here: a pose that was painted at another scale made its figure grow as it changed, and one
// painted in the air stood on the floor (its height now goes to the stage by the manifest).
it("a figure keeps its feet where they are and its size when its pose changes, as tall as the game says", () => {
  for (const [id, share, poses] of [["eel", 0.5, ["idle", "attack", "hit"]], ["wren", 1, ["idle", "attack", "lens"]]] as const) {
    const c = manifest.characters[id]!, idle = shown[`char.${id}.idle`]!;
    expect(Math.abs(tall(idle) - share * DETECTIVE_HEIGHT * SPRITE_PX_PER_UNIT), id).toBeLessThanOrEqual(1);
    for (const pose of poses) {
      const s = shown[`char.${id}.${pose}`]!;
      expect([s.size, s.floor], `${id} ${pose}`).toEqual([c.canvas, c.baseline]);
      expect(Math.abs(s.feet - c.anchor), `${id} ${pose}`).toBeLessThanOrEqual(1.5);
    }
  }
  expect(Math.abs(tall(shown["char.wren.lens"]!) - tall(shown["char.wren.idle"]!))).toBeLessThanOrEqual(2);
  expect([manifest.characters["wren"]!.lifts, manifest.characters["eel"]!.facing, manifest.characters["wren"]!.facing, manifest.people["smith"]!.facing]).toEqual([{ attack: 0.05 }, "left", "right", "left"]);
});

// 2026-12-09: four men who fell floated up to 96 px over the ground, as what they had dropped lay lowest and was stood on it.
it("a man who falls lies on the ground, and what he dropped lies below him", () => {
  const { floor, box } = shown["char.wren.hurt"]!, ground = manifest.characters["wren"]!.baseline;
  expect(Math.abs(floor - ground)).toBeLessThanOrEqual(2);
  expect(box[3]).toBeGreaterThan(ground + 10);
});

// 2026-12-07: an enemy painted under a person's name had no picture of its own name, and counted as one that wears another's.
it("an enemy that is painted under another's name has the same pictures under its own", () => {
  for (const f of report.written.map((w) => w.file).filter((x) => x.startsWith("char.eel."))) expect(readFileSync(join(out, f.replace("eel", "old_eel"))).equals(readFileSync(join(out, f))), f).toBe(true);
  expect(manifest.characters["old_eel"]).toEqual(manifest.characters["eel"]);
});

it("what was measured on an earlier picture is not laid on a new one, and the report says so", () => {
  expect(manifest.backgrounds).toEqual({ "bg/fell/ground": { raining: false }, "bg/salt/ground": { raining: true, ways: { door } } });
  const to = join(root, "final", "later"), later = made("000000000000", "000000000000", some("later", "char.wren.idle", "char.wren.lens", "bg.salt.ground"), to), s = seen(to, later.written.map((w) => w.file));
  expect(later.manifest.backgrounds["bg/salt/ground"]).toEqual({ raining: true });
  expect(Math.abs(tall(s["char.wren.lens"]!) - tall(s["char.wren.idle"]!) / 2)).toBeLessThanOrEqual(2);
  expect(later.warnings).toEqual([expect.stringMatching(/^char\/wren\/lens: .*measure it again/), expect.stringMatching(/^bg\/salt\/ground: .*measure them again/)]);
});

// Ruling 5.45 and 2026-12-14: another hand had delivered 139 finished pictures of a game with no raw image, and the next run
// removed every one, as it removes one whose raw image a looker set aside.
it("a finished picture that came with no raw image is kept, and one whose raw image was set aside goes", () => {
  const from = some("handed", "relic.pearl"), to = join(root, "final", "handed"), aside = join(root, "rejected", "handed");
  for (const d of [to, aside]) mkdirSync(d, { recursive: true });
  for (const f of ["card.pick", "char.eel.attack"]) writeFileSync(join(to, `${f}.webp`), "painted elsewhere");
  writeFileSync(join(aside, "char.eel.attack.a1.png"), "");
  const r = makeFinals({ table, style: "handed", from, out: to, j: 1 });
  expect([r.removed, r.kept, existsSync(join(to, "char.eel.attack.webp")), readFileSync(join(to, "card.pick.webp"), "utf8")]).toEqual([["char.eel.attack.webp"], ["card.pick.webp"], false, "painted elsewhere"]);
});
