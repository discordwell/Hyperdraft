// The music in a game's build for the site's shelf (site-beds.ts): made bed by bed from downloads kept once, each bed that
// cannot be made named with its reason while the rest are made. The whole build of a game with tracks, their files in
// the folder it writes, is tested in harness/test/shelf-build.test.ts.
//
// Run: pnpm exec vitest run --config tools/audio/vitest.config.ts (from yard/).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { clientOf, gameIds, readManifest } from "../../packages/core/node/manifest.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { AudioTable, Bed } from "./report.ts";
import { loadAudio } from "./report.ts";
import type { RunBuild } from "./site-beds.ts";
import { bedsLacking, makeBeds } from "./site-beds.ts";

const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
const bed = (id: string): Bed => ({ id, file: `the-${id}`, title: id, author: "Someone", licence: "CC0 1.0", evidence: `https://example.org/${id}`, source: `https://example.org/${id}.ogg`, sha256: sha(`${id}'s bytes`), bus: "music", seconds: 60 });

/** A copy of a made-up game out of git: nothing built and nothing downloaded; and its bed build, the network's part played by `net`. */
function copy(ids: readonly string[], net: (id: string) => string | null = (id) => `${id}'s bytes`) {
  const dir = testDir("yard-tracks-");
  const t: AudioTable = {
    cues: {},
    sounds: {},
    beds: ids.map(bed),
    targets: { busPeak: {}, momentaryUnderPeak: 12, bedLufs: { music: -18 }, truePeak: -1 },
    render: () => Promise.reject(new Error("no sound")),
    bedDir: join(dir, "built"),
    sourceDir: join(dir, "cache"),
    sourceFile: (b) => `${b.id}--${b.id}.ogg`,
    bedBuild: { offline: ["build", "--offline"], online: ["build"] },
  };
  const ran: string[] = [];
  const run: RunBuild = (cmd) => {
    ran.push(cmd.join(" "));
    const b = t.beds.find((x) => x.id === cmd.at(-1))!;
    const kept = join(t.sourceDir!, t.sourceFile(b));
    if (!cmd.includes("--offline")) {
      const got = net(b.id);
      if (got === null) return Promise.resolve({ code: 1, said: `reading ${b.evidence}\nrefused: ${b.id}: no answer` });
      mkdirSync(t.sourceDir!, { recursive: true });
      writeFileSync(kept, got);
    }
    mkdirSync(t.bedDir!, { recursive: true });
    for (const x of ["webm", "m4a"]) writeFileSync(join(t.bedDir!, `${b.file}.${x}`), `${readFileSync(kept, "utf8")} as ${x}`);
    return Promise.resolve({ code: 0, said: "" });
  };
  return { t, dir, ran, run };
}

describe("the tracks of a game's build for the site", () => {
  it("are downloaded once: a second copy of the game out of git makes every one from what the first kept", async () => {
    const cache = testDir("yard-track-cache-");
    const first = copy(["day", "night"]);
    expect([...(await makeBeds(first.t, first.dir, cache, first.run))]).toEqual([]);
    expect([...first.ran].sort()).toEqual(["build day", "build night"]);
    const second = copy(["day", "night"], () => null);
    expect([...(await makeBeds(second.t, second.dir, cache, second.run))]).toEqual([]);
    expect([...second.ran].sort()).toEqual(["build --offline day", "build --offline night"]);
    // Built already: nothing is run.
    expect([...(await makeBeds(second.t, second.dir, cache, () => Promise.reject(new Error("run again"))))]).toEqual([]);
  });

  it("hold nothing back: one that cannot be made is named with its reason, and the others are made", async () => {
    const g = copy(["day", "dusk", "night"], (id) => (id === "dusk" ? null : `${id}'s bytes`));
    const failed = await makeBeds(g.t, g.dir, testDir("yard-track-cache-"), g.run);
    expect([...failed.keys()]).toEqual(["dusk"]);
    expect(failed.get("dusk")).toContain("refused: dusk: no answer");
    expect(bedsLacking(g.t, g.dir).map((b) => b.id)).toEqual(["dusk"]);
  });

  it("are not made from a kept download whose bytes are not the pinned ones", async () => {
    const cache = testDir("yard-track-cache-");
    mkdirSync(join(cache, "by-sha256"));
    writeFileSync(join(cache, "by-sha256", bed("day").sha256), "cut short");
    const g = copy(["day"]);
    expect([...(await makeBeds(g.t, g.dir, cache, g.run))]).toEqual([]);
    expect(g.ran).toEqual(["build day"]);
  });

  // Regression (the site, 2026-12-23): a bed with no download has no hash, the cache's own folder was read as its file, and
  // three builds of a game that makes its music itself never reached the site.
  it("are made too where the game makes one itself and there is nothing to download, after those that are", async () => {
    const cache = testDir("yard-track-cache-");
    const g = copy(["won", "day", "night"]);
    const own: Bed = { ...bed("won"), licence: "made here", evidence: "", source: "", sha256: "" };
    const t: AudioTable = { ...g.t, beds: [own, bed("day"), bed("night")] };
    // The page's piece is cut from the day's: it needs that one whole.
    const run: RunBuild = (cmd, cwd) => (cmd.at(-1) === "won" && !existsSync(join(t.bedDir!, "the-day.webm")) ? Promise.resolve({ code: 1, said: "no day to cut it from" }) : g.run(cmd, cwd));
    expect([...(await makeBeds(t, g.dir, cache, run))]).toEqual([]);
    expect(g.ran.at(-1)).toBe("build won");
    expect(bedsLacking(t, t.bedDir!)).toEqual([]);
  });

  it("are read in the build by their bytes: one built here that the client left out is lacking", () => {
    const g = copy(["day", "night"]);
    mkdirSync(g.t.bedDir!);
    const site = testDir("yard-track-site-");
    mkdirSync(join(site, "assets"));
    for (const b of g.t.beds) for (const x of ["webm", "m4a"]) {
      writeFileSync(join(g.t.bedDir!, `${b.file}.${x}`), `${b.id} as ${x}`);
      if (b.id === "day" || x === "webm") writeFileSync(join(site, "assets", `${b.file}-Bx93.${x}`), `${b.id} as ${x}`);
    }
    expect(bedsLacking(g.t, site).map((b) => b.id)).toEqual(["night"]);
  });

  // The class of it: a game of the shell's that names tracks says how the site's build makes them.
  it("are made by the build every game the shell draws names for them", async () => {
    const drawn = gameIds().map(readManifest).filter((m) => clientOf(m)?.kind === "shell");
    const without: string[] = [];
    let named = 0;
    for (const m of drawn) {
      const t = await loadAudio(m);
      if (t === null || t.beds.length === 0) continue;
      named++;
      const script = t.bedBuild?.online[1];
      if (script === undefined || !existsSync(join(m.root, "yard", script))) without.push(m.id);
    }
    expect(named).toBeGreaterThan(2);
    expect(without).toEqual([]);
  });
});

/** A copy out of git of a game that plays its beds from scores of its own: its yard/, and which beds its build has played there. */
function player(over: Readonly<Record<string, string>> = {}) {
  const yard = join(testDir("yard-played-"), "yard"), audio = "games/sea/audio";
  const files = {
    [`${audio}/build.ts`]: `import type { Bed } from "../../../packages/kit/types.ts";\nimport { score } from "./scores.ts";\nimport { limit } from "../../../packages/kit/limit.ts";\n`,
    [`${audio}/scores.ts`]: "export const score = 1;\n",
    [`${audio}/cues.ts`]: "export const cues = 1;\n",
    [`${audio}/drop.pcm`]: "a drop",
    "packages/kit/limit.ts": "export const limit = 1;\n",
    "packages/kit/types.ts": "export type Bed = string;\n",
    ...over,
  };
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(yard, f)), { recursive: true });
    writeFileSync(join(yard, f), text);
  }
  const { t: base } = copy(["day", "night"]);
  const cmd = ["node", `${audio}/build.ts`], t: AudioTable = { ...base, bedDir: join(yard, audio, "built"), sourceDir: null, bedBuild: { offline: cmd, online: cmd } };
  const played: string[] = [];
  const run: RunBuild = (c) => {
    const b = t.beds.find((x) => x.id === c.at(-1))!;
    played.push(b.id);
    mkdirSync(t.bedDir!, { recursive: true });
    for (const x of ["webm", "m4a"]) writeFileSync(join(t.bedDir!, `${b.file}.${x}`), `${b.id} played, as ${x}`);
    return Promise.resolve({ code: 0, said: "" });
  };
  return { t, yard, played, make: async (cache: string) => [...(await makeBeds(t, yard, cache, run))] };
}

// Regression (2026-12-23): a game's 43 beds were played anew at every build, 5 to 7 minutes on the site's server each time.
describe("the beds a game plays from scores of its own", () => {
  it("are played once: a second build of the same commit takes every one from what the first kept", async () => {
    const cache = testDir("yard-track-cache-"), [first, second] = [player(), player()];
    expect(await first.make(cache)).toEqual([]);
    expect([...first.played].sort()).toEqual(["day", "night"]);
    expect(await second.make(cache)).toEqual([]);
    expect(second.played).toEqual([]);
    for (const x of ["webm", "m4a"]) expect(readFileSync(join(second.t.bedDir!, `the-night.${x}`), "utf8")).toBe(`night played, as ${x}`);
  });

  it("are played again where what makes them is another, and not for what does not: a type, or a file the build does not run", async () => {
    const again = async (over: Readonly<Record<string, string>>): Promise<number> => {
      const cache = testDir("yard-track-cache-"), other = player(over);
      await player().make(cache);
      await other.make(cache);
      return other.played.length;
    };
    expect(await again({ "games/sea/audio/scores.ts": "export const score = 2;\n" }), "a score").toBe(2);
    expect(await again({ "packages/kit/limit.ts": "export const limit = 2;\n" }), "a tool of another folder").toBe(2);
    expect(await again({ "games/sea/audio/drop.pcm": "two drops" }), "a sample beside the scores").toBe(2);
    expect(await again({ "games/sea/audio/cues.ts": "export const cues = 2;\n", "packages/kit/types.ts": "export type Bed = number;\n" }), "a cue and a type").toBe(0);
  });

  it("go once no build has taken them for thirty days, and stay while one does", async () => {
    const cache = testDir("yard-track-cache-"), long = new Date(Date.now() - 31 * 86_400_000), at = join(cache, "composed");
    await player().make(cache);
    writeFileSync(join(at, "gone-0123456789abcdef.webm"), "a bed no score plays any more");
    for (const f of readdirSync(at)) utimesSync(join(at, f), long, long);
    await player().make(cache);
    expect(readdirSync(at).map((f) => f.split("-")[0]).sort()).toEqual(["day", "day", "night", "night"]);
  });
});
