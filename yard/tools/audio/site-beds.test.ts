// The music in a game's build for the site's shelf (site-beds.ts), on made-up games. From yard/:
//   node_modules/.bin/vitest run --config tools/audio/vitest.config.ts site-beds

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { clientOf, gameIds, readManifest } from "../../packages/core/node/manifest.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { AudioTable, Bed } from "./report.ts";
import { loadAudio } from "./report.ts";
import type { RunBuild } from "./site-beds.ts";
import { bedsLacking, makeBeds } from "./site-beds.ts";

const FORMATS = ["webm", "m4a"], bytes = (id: string): string => `${id}'s bytes`;
const bed = (id: string): Bed => ({ id, file: `the-${id}`, title: id, author: "Someone", licence: "CC0 1.0", evidence: `https://example.org/${id}`, source: `https://example.org/${id}.ogg`, sha256: createHash("sha256").update(bytes(id)).digest("hex"), bus: "music", seconds: 60 });
const own = (id: string): Bed => ({ ...bed(id), licence: "made here", evidence: "", source: "", sha256: "" });

/** A copy of a game out of git, nothing built and nothing downloaded; `net` is what the network answers for a bed. */
function copy(beds: readonly Bed[], net: (id: string) => string | null = bytes) {
  const dir = testDir("yard-tracks-"), ran: string[] = [];
  const t: AudioTable = { cues: {}, sounds: {}, beds, targets: { busPeak: {}, momentaryUnderPeak: 12, bedLufs: { music: -18 }, truePeak: -1 }, render: () => Promise.reject(new Error("no sound")), bedDir: join(dir, "built"), sourceDir: join(dir, "cache"), sourceFile: (b) => `${b.id}.ogg`, bedBuild: { offline: ["build", "--offline"], online: ["build"] } };
  const run: RunBuild = async (cmd) => {
    ran.push(cmd.join(" "));
    const b = beds.find((x) => x.id === cmd.at(-1))!, kept = join(t.sourceDir!, t.sourceFile(b)), got = cmd.includes("--offline") ? readFileSync(kept, "utf8") : net(b.id);
    if (got === null) return { code: 1, said: `refused: ${b.id}: no answer` };
    for (const d of [t.sourceDir!, t.bedDir!]) mkdirSync(d, { recursive: true });
    if (b.sha256 !== "") writeFileSync(kept, got);
    for (const x of FORMATS) writeFileSync(join(t.bedDir!, `${b.file}.${x}`), `${got} as ${x}`);
    return { code: 0, said: "" };
  };
  return { t, ran, make: async (cache: string) => [...(await makeBeds(t, dir, cache, run))] };
}

it("a track is downloaded once for every build, and anew where what was kept is cut short", async () => {
  const cache = testDir("yard-track-cache-"), [first, second] = [copy([bed("day"), bed("night")]), copy([bed("day"), bed("night")], () => null)];
  expect([await first.make(cache), await second.make(cache), first.ran.toSorted(), second.ran.toSorted()]).toEqual([[], [], ["build day", "build night"], ["build --offline day", "build --offline night"]]);
  writeFileSync(join(cache, "by-sha256", bed("day").sha256), "cut short");
  const third = copy([bed("day")]), fourth = copy([bed("day")], () => null);
  expect([await third.make(cache), third.ran, await fourth.make(cache)]).toEqual([[], ["build day"], []]);
});

// 2026-12-23: a piece that a game makes itself has no download, the folder of downloads was read as its file, and three builds
// of that game never reached the site.
it("a track that cannot be had holds nothing back, nor does one the game makes itself", async () => {
  const g = copy([own("won"), bed("day"), bed("dusk")], (id) => (id === "dusk" ? null : bytes(id)));
  expect(await g.make(testDir("yard-track-cache-"))).toEqual([["dusk", expect.stringContaining("refused: dusk: no answer")]]);
  expect(bedsLacking(g.t, g.t.bedDir!).map((b) => b.id)).toEqual(["dusk"]);
});

// 2026-12-23: a game's 43 tracks were played anew at every build, five to seven minutes on the site's server each time.
it("music a game plays from scores of its own is played once, and again when a score has changed", async () => {
  const played = async (cache: string, over: Readonly<Record<string, string>> = {}): Promise<number> => {
    const yard = join(testDir("yard-played-"), "yard"), audio = join(yard, "games/sea/audio"), cmd = ["node", "games/sea/audio/build.ts"];
    const files = { "games/sea/audio/build.ts": 'import { score } from "./scores.ts";\nimport { limit } from "../../../packages/kit/limit.ts";\n', "games/sea/audio/scores.ts": "export const score = 1;\n", "games/sea/audio/cues.ts": "export const cues = 1;\n", "packages/kit/limit.ts": "export const limit = 1;\n", ...over };
    for (const [f, text] of Object.entries(files)) mkdirSync(dirname(join(yard, f)), { recursive: true }), writeFileSync(join(yard, f), text);
    let n = 0;
    const t: AudioTable = { ...copy([bed("day"), bed("night")]).t, bedDir: join(audio, "built"), sourceDir: null, bedBuild: { offline: cmd, online: cmd } };
    const failed = await makeBeds(t, yard, cache, async (c) => {
      n++;
      mkdirSync(t.bedDir!, { recursive: true });
      for (const x of FORMATS) writeFileSync(join(t.bedDir!, `the-${c.at(-1)}.${x}`), "played");
      return { code: 0, said: "" };
    });
    expect([[...failed], bedsLacking(t, t.bedDir!)]).toEqual([[], []]);
    return n;
  };
  const cache = testDir("yard-track-cache-");
  expect([await played(cache), await played(cache)]).toEqual([2, 0]);
  expect([await played(cache, { "games/sea/audio/cues.ts": "export const cues = 2;\n" }), await played(cache, { "games/sea/audio/scores.ts": "export const score = 2;\n" }), await played(cache, { "packages/kit/limit.ts": "export const limit = 2;\n" })]).toEqual([0, 2, 2]);
});

it("every game of the shell's that has tracks says how the site makes them", { timeout: 120_000 }, async () => {
  const without: string[] = [];
  let named = 0;
  for (const m of gameIds().map(readManifest).filter((g) => clientOf(g)?.kind === "shell")) {
    const t = await loadAudio(m), script = t?.bedBuild?.online[1];
    if (t === null || t.beds.length === 0) continue;
    named++;
    if (script === undefined || !existsSync(join(m.root, "yard", script))) without.push(m.id);
  }
  expect([named > 2, without]).toEqual([true, []]);
});
