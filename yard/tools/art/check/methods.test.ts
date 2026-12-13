// A recorded reading is good only for the measure that made it (gap HW-6, ask T6-stale-anchors). f7384e48c added a
// function to screen.py, which moved its method, and every recorded block kept the old one; the test that measures
// them again is skipped where the pictures are not checked out, so nothing failed until a branch that has them merged.
//
// Here, with no picture: every method a references file records is the measure's current one; the method moves only
// when what is measured can move; and restamp.ts measures a block again on its own pictures and writes the new method
// only where every other field is the same.
//
//   node_modules/.bin/vitest run --config tools/art/check/vitest.config.ts methods   (from yard/)

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { REPO, referencesPath } from "./game.ts";
import { type MeasureCode, PICTURE_CODE, SCREEN_CODE, isCurrent, readsMethod } from "./pixels.ts";
import { recordOutlineOf, recordScreens, recordStyleScenes } from "./record.ts";
import { restamp, SCREEN_BLOCKS } from "./restamp.ts";

const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));
const scratch = (): string => {
  const d = mkdtempSync(join(tmpdir(), "yard-methods-"));
  made.push(d);
  return d;
};

/** Every references file the art check reads: the harness's, and each game's own style file. */
function referencesFiles(): string[] {
  const harness = readdirSync(referencesPath("")).filter((f) => f.endsWith(".json") && !f.endsWith(".accepted.json")).map((f) => referencesPath(f));
  const docs = join(REPO, "docs/yard");
  const games = existsSync(docs) ? readdirSync(docs).map((g) => join(docs, g, "style/references.json")).filter((f) => existsSync(f)) : [];
  return [...harness, ...games];
}

/** Each recorded method that is not its measure's current one: the file, the block and the command that mends it. */
function staleMethods(): string[] {
  const out: string[] = [];
  for (const file of referencesFiles()) {
    const shown = relative(REPO, file);
    const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, Record<string, Record<string, unknown> | undefined> | string | undefined>;
    if (typeof raw["method"] === "string" && !isCurrent(raw["method"], PICTURE_CODE))
      out.push(`${shown} (its own measures): measured by measure.py ${raw["method"]}, now ${readsMethod(PICTURE_CODE)}; record them again (tools/research/refs.py, then node tools/art/check/record.ts --game <id> --from <its files>; the first game's: record.ts --runs)`);
    for (const block of SCREEN_BLOCKS) {
      const [part, key] = block.split(".") as [string, string];
      const holder = raw[part];
      const m = typeof holder === "object" && holder !== null ? holder[key]?.["method"] : undefined;
      if (typeof m === "string" && !isCurrent(m, SCREEN_CODE))
        out.push(`${shown} ${block}: measured by screen.py ${m}, now ${readsMethod(SCREEN_CODE)}; from yard/: node tools/art/check/restamp.ts --refs ${shown} (where the pictures are checked out, or with --pictures <a checkout that holds them>)`);
    }
  }
  return out;
}

describe("every recorded method", () => {
  it("is the measure's current one, in the harness's references and in each game's style file", () => {
    expect(referencesFiles().length).toBeGreaterThan(0);
    expect(staleMethods()).toEqual([]);
  });
});

/** Copies of measure.py and screen.py, and their codes, to change and hash. */
function copies(): { readonly dir: string; readonly picture: MeasureCode; readonly screen: MeasureCode; readonly edit: (f: "measure.py" | "screen.py", from: string | RegExp, to: string) => void } {
  const dir = scratch();
  for (const f of ["measure.py", "screen.py"]) copyFileSync(join(import.meta.dirname, f), join(dir, f));
  const py = join(dir, "measure.py");
  const sc = join(dir, "screen.py");
  return {
    dir,
    picture: { main: py, entry: "measure", aliases: {}, whole: [py] },
    screen: { main: sc, entry: "measure", aliases: { M: py }, whole: [py, sc] },
    edit: (f, from, to) => {
      const p = join(dir, f);
      const was = readFileSync(p, "utf8");
      const now = was.replace(from, to);
      if (now === was) throw new Error(`the edit found nothing in ${f}`);
      writeFileSync(p, now);
    },
  };
}

describe("the method moves only when what is measured can move", () => {
  it("is the same over copies of the measures as over the measures", () => {
    const c = copies();
    expect(readsMethod(c.screen)).toBe(readsMethod(SCREEN_CODE));
    expect(readsMethod(c.picture)).toBe(readsMethod(PICTURE_CODE));
    expect(readsMethod(SCREEN_CODE)).toMatch(/^reads:[0-9a-f]{12}$/);
  });

  it("stays when a function is added beside the measure, as f7384e48c's could have been, and when comments and docstrings change", () => {
    const c = copies();
    const [screen, picture] = [readsMethod(c.screen), readsMethod(c.picture)];
    c.edit("screen.py", "\ndef measure(job):", '\ndef beside(im):\n    """Read nowhere."""\n    return im.size\n\n\ndef measure(job):');
    c.edit("screen.py", "RING = 4  # px: the rings", "RING = 4  # pixels: the rings");
    c.edit("screen.py", '"""One figure\'s edge on its ground', '"""One figure\'s edge against its ground');
    c.edit("measure.py", "\ndef main(argv=None):", "\ndef unused_reading(px):\n    return px.mean()\n\n\ndef main(argv=None):");
    c.edit("measure.py", /def likeness\(items\):\n/, "def likeness(items):\n    items = list(items)\n");
    expect([readsMethod(c.screen), readsMethod(c.picture)]).toEqual([screen, picture]);
  });

  it("moves when a line the measure runs changes, in its own file or in a function it reads of the other", () => {
    const c = copies();
    const [screen, picture] = [readsMethod(c.screen), readsMethod(c.picture)];
    c.edit("screen.py", "RING = 4  #", "RING = 5  #");
    expect(readsMethod(c.screen)).not.toBe(screen);
    const c2 = copies();
    c2.edit("measure.py", "SOBEL_T = 80", "SOBEL_T = 81");
    expect([readsMethod(c2.screen) === screen, readsMethod(c2.picture) === picture]).toEqual([false, false]);
    const c3 = copies();
    c3.edit("screen.py", 'out["band"] = band_split(im, feet)', 'out["band"] = band_split(im, feet + 1)');
    expect(readsMethod(c3.screen)).not.toBe(screen);
  });

  it("hashes a file whole where a function the measure reaches looks a name up at run time", () => {
    const c = copies();
    c.edit("screen.py", "def hues(colour):\n", 'def hues(colour):\n    getattr(M, "BANDS")\n');
    const before = readsMethod(c.screen);
    c.edit("screen.py", "\ndef measure(job):", "\ndef beside(im):\n    return im.size\n\n\ndef measure(job):");
    expect(readsMethod(c.screen)).not.toBe(before);
  });

  it("counts a method of the old form (a hash of the whole files) current only while those files are unchanged", () => {
    const c = copies();
    const whole = (code: MeasureCode) => spawnSync("python3", ["-I", "-c", `import hashlib,sys;h=hashlib.sha256()\nfor f in sys.argv[1:]: h.update(open(f,'rb').read())\nprint(h.hexdigest()[:12])`, ...code.whole], { encoding: "utf8" }).stdout.trim();
    const old = whole(c.screen);
    expect(isCurrent(old, c.screen)).toBe(true);
    c.edit("screen.py", "\ndef measure(job):", "\ndef beside(im):\n    return im.size\n\n\ndef measure(job):");
    expect([isCurrent(old, c.screen), isCurrent(readsMethod(c.screen), c.screen)]).toEqual([false, true]);
  });
});

/** Writes a small seeded picture (and its figure mask) under a checkout's root, in Python, as the measures read it. */
function picture(root: string, rel: string, seed: number, mask = false): void {
  const at = join(root, rel);
  mkdirSync(join(at, ".."), { recursive: true });
  const code = [
    "import sys, numpy as np",
    "from PIL import Image",
    "rng = np.random.default_rng(int(sys.argv[2]))",
    "a = (rng.random((180, 320, 3)) * 255).astype('uint8')",
    "a[60:150, 120:200] = [200, 40, 30]",
    "Image.fromarray(a).save(sys.argv[1])",
    "if sys.argv[3] == '1':",
    "    import os; os.makedirs(os.path.join(os.path.dirname(sys.argv[1]), 'masks'), exist_ok=True)",
    "    m = np.zeros((180, 320), 'uint8'); m[60:150, 120:200] = 255",
    "    Image.fromarray(m).save(os.path.join(os.path.dirname(sys.argv[1]), 'masks', os.path.basename(sys.argv[1])))",
  ].join("\n");
  const r = spawnSync("python3", ["-I", "-c", code, at, String(seed), mask ? "1" : "0"], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
}

describe("restamp.ts", () => {
  const root = scratch();
  const shots = ["art-runs/toy/screens/a.png", "art-runs/toy/screens/b.png"];
  shots.forEach((f, i) => picture(root, f, i + 1, true));
  picture(root, "art-runs/toy/scenes/s.png", 9);
  const shown = (f: string) => relative(root, f);
  const abs = (fs: readonly string[]) => fs.map((f) => join(root, f));
  const old = (b: object) => ({ ...b, method: "07185bdac267" });
  const recorded = () => ({
    game: "toy",
    method: readsMethod(PICTURE_CODE),
    accepted: {
      screens: old(recordScreens(abs(shots), [1024, 1440], "toy screens", 1, shown)),
      outline: old(recordOutlineOf(abs(shots).map((path) => ({ path, mask: join(path, "../masks", path.split("/").pop()!) })), "toy outline", 1, 10, shown)),
      scenes: old(recordScreens(abs(["art-runs/toy/scenes/s.png"]), [1024], "toy scenes", 1, shown)),
    },
    picked: { scenes: old(recordStyleScenes(abs(["art-runs/toy/scenes/s.png"]), "toy style scenes", 1, shown)) },
  });

  it("writes the current method into a block that measures the same, and changes nothing else", () => {
    const raw = recorded();
    const { raw: next, results } = restamp(raw, [root], 1);
    expect(results.map((r) => [r.block, r.state])).toEqual([
      ["picked.scenes", "restamped"],
      ["accepted.screens", "restamped"],
      ["accepted.scenes", "restamped"],
      ["accepted.outline", "restamped"],
    ]);
    const now = readsMethod(SCREEN_CODE);
    expect(next).toEqual({ ...raw, accepted: { screens: { ...raw.accepted.screens, method: now }, outline: { ...raw.accepted.outline, method: now }, scenes: { ...raw.accepted.scenes, method: now } }, picked: { scenes: { ...raw.picked.scenes, method: now } } });
    expect(restamp(next, [root], 1).results.every((r) => r.state === "current")).toBe(true);
  });

  it("keeps a block whose pictures measure otherwise, naming each field that moved", () => {
    const raw = recorded();
    picture(root, shots[1]!, 7, true);
    try {
      const { raw: next, results } = restamp(raw, [root], 1);
      const screens = results.find((r) => r.block === "accepted.screens")!;
      expect(screens.state).toBe("moved");
      expect(screens.state === "moved" && screens.moved.join("\n")).toMatch(/files\[1\]\.sha256: /);
      expect((next["accepted"] as { screens: unknown }).screens).toEqual(raw.accepted.screens);
      expect(results.find((r) => r.block === "accepted.scenes")?.state).toBe("restamped");
    } finally {
      picture(root, shots[1]!, 2, true);
    }
  });

  it("names the folder to materialize where a block's pictures are not checked out, and measures nothing", () => {
    const raw = recorded();
    const bare = scratch();
    mkdirSync(join(bare, "art-runs/toy/scenes"), { recursive: true });
    writeFileSync(join(bare, "art-runs/toy/scenes/s.png"), "version https://git-lfs.github.com/spec/v1\noid sha256:0\nsize 1\n");
    const { raw: next, results } = restamp(raw, [bare], 1);
    expect(results.find((r) => r.block === "accepted.scenes")).toEqual({ block: "accepted.scenes", state: "absent", missing: 1, folders: ["art-runs/toy/scenes"] });
    expect(results.find((r) => r.block === "accepted.screens")).toMatchObject({ state: "absent", folders: ["art-runs/toy/screens"] });
    expect(next).toEqual(raw);
  });
});
