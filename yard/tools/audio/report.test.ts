// The audio report (DESIGN 7.6, L47) and the picker, on a game's audio table: made-up tables that each break one rule,
// the first game's table read through its manifest, and the stub, which has no audio.
//
// Run: pnpm exec vitest run --config tools/audio/vitest.config.ts (from yard/).

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { engineEvents, eventKinds } from "./events.ts";
import { familyOf, pickCues } from "./pick.ts";
import type { AudioTable, Bed, RunCommand } from "./report.ts";
import { NOT_BUILT, NOT_JUDGED, auditBeds, auditCues, auditEffects, audioReport, audioVerdict, effectProblems, formatReport, loadAudio } from "./report.ts";

const YARD = resolve(import.meta.dirname, "../..");
const RATE = 48_000;

/** A sine burst of `ms` at a peak of `db` dBFS. */
function burst(ms: number, db: number): Float32Array {
  const n = Math.round((RATE * ms) / 1000);
  const a = 10 ** (db / 20);
  return Float32Array.from({ length: n }, (_, i) => a * Math.sin((2 * Math.PI * 1000 * i) / RATE));
}

const sha = (b: Buffer | string): string => createHash("sha256").update(b).digest("hex");

/** A made-up game's audio: three events, two sounds, one bed whose source and built files are in a scratch folder. */
function table(over: Partial<AudioTable> = {}): { readonly t: AudioTable; readonly dir: string } {
  const dir = mkdtempSync(join(tmpdir(), "yard-audio-"));
  mkdirSync(join(dir, "beds"));
  mkdirSync(join(dir, "sources"));
  writeFileSync(join(dir, "sources", "river--river.ogg"), "the river's bytes");
  for (const x of ["webm", "m4a"]) writeFileSync(join(dir, "beds", `river.${x}`), "built");
  const bed: Bed = { id: "river", file: "river", title: "River", author: "Someone", licence: "CC0 1.0", evidence: "https://example.org/river", source: "https://example.org/river.ogg", sha256: sha("the river's bytes"), bus: "music", seconds: 60 };
  const t: AudioTable = {
    cues: { splash: ["oar.dip"], ring: ["bell.ring"], drift: "silent" },
    sounds: { "oar.dip": { bus: "effects", variants: 2, level: 0 }, "bell.ring": { bus: "effects", variants: 1, level: 0 } },
    beds: [bed],
    targets: { busPeak: { effects: -6 }, momentaryUnderPeak: 12, bedLufs: { music: -18 }, truePeak: -1 },
    render: async () => burst(5, -6),
    bedDir: join(dir, "beds"),
    sourceDir: join(dir, "sources"),
    sourceFile: (b) => `${b.id}--river.ogg`,
    ...over,
  };
  return { t, dir };
}
const EVENTS = ["drift", "ring", "splash"];
const fine = { loudness: () => ({ integrated: -18.2, truePeak: -1.3 }) };
const failing = (lines: readonly { readonly problems: readonly string[]; readonly what: string }[]) => lines.filter((l) => l.problems.length > 0).map((l) => `${l.what}: ${l.problems.join("; ")}`);

describe("the engine's event kinds", () => {
  it("are read from the GameEvent union's members", () => {
    expect(eventKinds('export type GameEvent =\n  // Cards\n  | { readonly e: "b"; readonly n: number }\n  | { readonly e: "a" }\n  | {\n  readonly e: "c" };\n\nexport type Other = { readonly e: "z" };')).toEqual(["a", "b", "c"]);
    const kinds = engineEvents();
    expect(kinds).toContain("hit");
    expect(kinds).toContain("cardMoved");
    expect(new Set(kinds).size).toBe(kinds.length);
  });
});

describe("the audio report on a made-up game", () => {
  it("passes a table that keeps every rule, and says the music is not judged", async () => {
    const { t } = table();
    const r = await audioReport("lantern-river", t, { events: EVENTS, ...fine });
    expect(failing(r.lines)).toEqual([]);
    expect(r.pass).toBe(true);
    expect(r.notes).toContain("silent by choice: drift");
    expect(formatReport(r)).toContain(NOT_JUDGED);
  });

  it("fails an event with no cue, a cue for no event, a cue whose sound has no patch, and a patch no cue plays", () => {
    const { t } = table();
    const lines = auditCues({ cues: { splash: ["oar.dip", "oar.lost"], ring: [], gone: "silent" }, sounds: { ...t.sounds, "horn.blow": { bus: "effects", variants: 1, level: 0 } } }, EVENTS);
    expect(failing(lines)).toEqual([
      'drift: no cue: give it a sound, or "silent"',
      'ring: an empty list: say "silent" when it is silent',
      "splash: plays oar.lost, which has no patch",
      "gone: a cue for no event of the engine",
      "bell.ring: no cue plays it",
      "horn.blow: no cue plays it",
    ]);
  });

  it("fails an effect that is silent, over its bus's peak, under its target, or late", async () => {
    expect(effectProblems({ peak: Number.NEGATIVE_INFINITY, momentary: Number.NEGATIVE_INFINITY, leadMs: 0 }, -6, 0, 12)).toEqual(["silent"]);
    expect(effectProblems({ peak: -5, momentary: -30, leadMs: 0 }, -6, 0, 12)).toEqual(["peak -5.0 over the bus peak -6"]);
    expect(effectProblems({ peak: -12, momentary: -30, leadMs: 0 }, -6, 0, 12)).toEqual(["under target: peak -12.0 < -6, momentary -30.0 < -18"]);
    expect(effectProblems({ peak: -6, momentary: -10, leadMs: 9 }, -6, 0, 12)).toEqual(["momentary -10.0 over -18", "starts 9.0 ms late"]);
    // Rendered and measured in memory: a short burst at the bus's peak passes, a full-scale one does not.
    expect(failing(await auditEffects(table().t))).toEqual([]);
    expect(failing(await auditEffects(table({ render: async () => burst(5, 0) }).t))).toHaveLength(3);
  });

  it("fails a bed that is not CC0, has no page or no pinned hash, whose source changed, or that is loud or not built", () => {
    const { t, dir } = table();
    const bed = t.beds[0]!;
    const at = (b: Bed, o = fine) => failing(auditBeds({ ...t, beds: [b] }, { bedDir: t.bedDir, sourceDir: t.sourceDir, ...o }))[0] ?? "";
    expect(at(bed)).toBe("");
    expect(at({ ...bed, licence: "CC BY 4.0" })).toContain('licence "CC BY 4.0" is not CC0');
    expect(at({ ...bed, evidence: "" })).toContain("no licence page");
    expect(at({ ...bed, sha256: "" })).toContain("no pinned sha256");
    writeFileSync(join(dir, "sources", "river--river.ogg"), "other bytes");
    expect(at(bed)).toContain(`the source's sha256 is not the pinned ${bed.sha256.slice(0, 12)}`);
    writeFileSync(join(dir, "sources", "river--river.ogg"), "the river's bytes");
    expect(at(bed, { loudness: () => ({ integrated: -14, truePeak: 0 }) })).toBe(
      `${bed.id} (music): "River" by Someone, CC0 1.0, https://example.org/river: webm integrated -14 LUFS, target -18; webm true peak 0 dBTP over -1; m4a integrated -14 LUFS, target -18; m4a true peak 0 dBTP over -1`,
    );
    expect(failing(auditBeds(t, { bedDir: null, sourceDir: null }))[0]).toContain("the downloaded source is not here: its pinned hash is not checked; not built here: its loudness is not measured");
  });
});

describe("the first game's audio, through its manifest", () => {
  it("covers every engine event with a cue or a chosen silence, and every patch is one its cues can play", async () => {
    const t = (await loadAudio(readManifest("four-dollars")))!;
    expect(t).not.toBeNull();
    expect(failing(auditCues(t, engineEvents()))).toEqual([]);
    expect(Object.keys(t.cues).sort()).toEqual([...engineEvents()]);
    // Three of its sounds, rendered as the client ships them and measured here (the whole set is the report's, about 15 s).
    const some = Object.fromEntries(Object.entries(t.sounds).slice(0, 3));
    expect(failing(await auditEffects({ ...t, sounds: some }))).toEqual([]);
    // Its beds' licences and pins hold; this checkout has not built or downloaded them, and the report says so.
    for (const l of auditBeds(t, { bedDir: null, sourceDir: null })) expect(l.problems).toEqual(["the downloaded source is not here: its pinned hash is not checked", "not built here: its loudness is not measured"]);
  });
});

// On the stub, a fixed game with no audio: the second game, which this read before, is live and gains its audio at its
// graphics stages (ask T6-pinned-tests).
describe("a game with no audio yet", () => {
  it("has no table, and the report says so and exits 2", async () => {
    expect(await loadAudio(readManifest("stub"))).toBeNull();
    const r = spawnSync(process.execPath, ["tools/audio/report.ts", "--game", "stub"], { cwd: YARD, encoding: "utf8" });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("stub has no audio yet");
  });
});

describe("the picker", () => {
  it("drafts a cue for each event: the game's own, the library's, the library's patches of the kind's family, or none", () => {
    const library = { cues: { splash: ["oar.dip"], ring: "silent" as const, hit: "picked" as const }, sounds: { "oar.dip": { bus: "effects", variants: 1, level: 0 }, "hit.oar": { bus: "effects", variants: 1, level: 0 } } };
    const picks = pickCues(["hit", "ring", "splash", "storm"], { cues: { splash: ["wave.slap"] } }, library);
    expect(picks).toEqual([
      { kind: "hit", cue: ["hit.oar"], from: "family" },
      { kind: "ring", cue: "silent", from: "library" },
      { kind: "splash", cue: ["wave.slap"], from: "game" },
      { kind: "storm", cue: null, from: "none" },
    ]);
    expect(familyOf("cardMoved")).toBe("card");
  });
});

describe("the audio tools name no game", () => {
  it("import no game's content or tables", () => {
    for (const f of ["events.ts", "report.ts", "pick.ts"]) expect(readFileSync(join(import.meta.dirname, f), "utf8"), f).not.toMatch(/from "[^"]*(content-noir|content-anchor|games\/|src\/audio|shared\/theme)[^"]*"/);
  });
});

describe("the verdict the registered check audio.report gives", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx = { gameId: "lantern-river", plan: { source: "test", counts: {} }, root: YARD, stamp, workers: 1, plant: null };
  // The made-up beds are not audio, so their loudness is given here rather than read by ffmpeg.
  const loudness = () => ({ integrated: -18, truePeak: -1.2 });

  it("passes a table that keeps every rule and fails the plant that drops one event's cue, naming it", async () => {
    const { t } = table();
    // The made-up table covers the engine's own kinds here, each played by the one sound.
    const whole: AudioTable = { ...t, cues: Object.fromEntries(engineEvents().map((e) => [e, ["oar.dip"]])), sounds: { "oar.dip": t.sounds["oar.dip"]! } };
    const pass = await audioVerdict({ ...ctx, audio: whole, loudness });
    expect([pass.state, pass.faults, pass.check]).toEqual(["pass", [], "audio.report"]);
    const planted = { ...whole, cues: Object.fromEntries(Object.entries(whole.cues).filter(([k]) => k !== "hit")) };
    const fail = await audioVerdict({ ...ctx, audio: planted, loudness });
    expect(fail.state).toBe("fail");
    expect(fail.faults).toEqual([{ code: "audio.cues", path: "hit", message: 'no cue: give it a sound, or "silent"', row: "L47", fix: null }]);
    expect(fail.evidence).toContain(NOT_JUDGED);
  });

  it("fails a game with no audio table, having examined nothing", async () => {
    const v = await audioVerdict({ ...ctx, gameId: "stub" });
    expect([v.state, v.examined]).toEqual(["fail", 0]);
  });
});

// Ask G5-bed-build (2026-12-12): the second game's beds are built by its own build into folders git ignores, so the
// gate passed in the lane that built them and failed in any other (its six beds: 6 of 6 in the audio lane, 0 of 6 on
// the trunk). The report builds what is not built here with the build the table names, offline from the kept
// downloads, else online; where neither builds here, the gate examined nothing and says the command.
describe("the beds, wherever the report runs", () => {
  /** A bed build that writes the built files, as a game's build does from its kept download. */
  const builds = (dir: string, calls: string[]): RunCommand => (cmd) => {
    calls.push(cmd.join(" "));
    for (const x of ["webm", "m4a"]) writeFileSync(join(dir, "beds", `river.${x}`), "built");
    return { code: 0, said: "river: built" };
  };
  const bedBuild = { offline: ["node", "build.ts", "--offline"], online: ["node", "build.ts"] };
  const unbuilt = (over: { readonly bedBuild?: AudioTable["bedBuild"] | null } = {}) => {
    const { bedBuild: given, ...rest } = over;
    const x = table(given === null ? rest : { bedBuild: given ?? bedBuild, ...rest });
    for (const f of ["webm", "m4a"]) rmSync(join(x.dir, "beds", `river.${f}`));
    return x;
  };

  it("builds a bed not built here from its kept download, then measures it", async () => {
    const { t, dir } = unbuilt();
    const calls: string[] = [];
    const r = await audioReport("lantern-river", t, { events: EVENTS, ...fine, yard: dir, run: builds(dir, calls) });
    expect([r.pass, calls, failing(r.lines)]).toEqual([true, ["node build.ts --offline"], []]);
    expect(r.notes).toContain("beds built here first: node build.ts --offline");
  });

  it("downloads first when the download is not kept here", async () => {
    const { t, dir } = unbuilt();
    rmSync(join(dir, "sources", "river--river.ogg"));
    const calls: string[] = [];
    await audioReport("lantern-river", t, { events: EVENTS, ...fine, yard: dir, run: (cmd, cwd) => builds(dir, calls)(cmd, cwd) });
    expect(calls).toEqual(["node build.ts"]);
  });

  it("holds the gate, naming the command, when the build cannot make a bed here", async () => {
    const { t, dir } = unbuilt();
    rmSync(join(dir, "sources", "river--river.ogg"));
    const offline: RunCommand = () => ({ code: 1, said: "refused: river: fetch failed (no network)" });
    const r = await audioReport("lantern-river", t, { events: EVENTS, ...fine, yard: dir, run: offline });
    expect(failing(r.lines)).toEqual([`river (music): "River" by Someone, CC0 1.0, https://example.org/river: the downloaded source is not here: its pinned hash is not checked; ${NOT_BUILT}: \`node build.ts\` builds it, and here it failed: river still not built (exit 1: refused: river: fetch failed (no network))`]);
    // Through the check, a bed it cannot build here is no lane's fault: nothing examined, with the command.
    const whole: AudioTable = { ...t, cues: Object.fromEntries(engineEvents().map((e) => [e, ["oar.dip"]])), sounds: { "oar.dip": t.sounds["oar.dip"]! }, sourceDir: join(dir, "sources") };
    writeFileSync(join(dir, "sources", "river--river.ogg"), "the river's bytes");
    const v = await audioVerdictAt(whole, dir, offline);
    expect([v.state, v.examined, v.faults?.map((f) => f.code)]).toEqual(["fail", 0, ["verdict.nothing-examined"]]);
    expect(v.faults![0]!.message).toBe("nothing examined: the beds river are not built here and could not be built here (`node build.ts --offline` builds it, and here it failed: river still not built (exit 1: refused: river: fetch failed (no network)))");
  });

  it("fails a bed not built here when the table names no build: the table is the lane's to mend", async () => {
    const { t, dir } = unbuilt({ bedBuild: null });
    const r = await audioReport("lantern-river", t, { events: EVENTS, ...fine, yard: dir, run: () => ({ code: 0, said: "" }) });
    expect(failing(r.lines)[0]).toContain(`${NOT_BUILT}, and the audio table names no \`bedBuild\` that builds it here`);
  });

  /** The registered check's verdict on a table, its bed build run from `yard`. */
  async function audioVerdictAt(t: AudioTable, yard: string, run: RunCommand) {
    const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
    return audioVerdict({ gameId: "lantern-river", plan: { source: "test", counts: {} }, root: YARD, stamp, workers: 1, plant: null, audio: t, loudness: fine.loudness, yard, run });
  }
});
