// A game with sound is heard (asks G5-shell-plays, G5-shell-audio-shape; L47 beside audio.report, which reads the table
// and the files and never the page): on the game's own page, as the shell installs its sound, read off a recording
// stand-in for Web Audio and not by ear (hear.tsx), nothing sounds before the player's first press; then every sound the
// game's table names for a cue of a step (the event's by its own values, else each beat's) is started from the table's
// own take and is heard, and the bed the table names for each page is laid under it. A client that gives no table while
// its game has one on disk (yard/games/<id>/audio/table.ts, which audio.report reads), or gives the table's first shape
// (a sound's name with no way to make it), fails, having examined nothing.

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Check, Fault, Verdict } from "../types.ts";
import { heardOf } from "./heard-of.ts";

const ROW = "L47";

const check: Check = {
  id: "audio.heard",
  rows: [ROW],
  level: "engine",
  cls: "gate",
  holds: { stage: false, why: "a sound not heard; the game plays" },
  stages: ["G5", "J1"],
  plants: ["audio.shell-deaf"],
  needs: "a client whose `audio` is the game's sound table as the shell plays it (packages/shell/src/game.ts GameAudio): its sounds and beds, and the rules that choose them",
  async run(game, ctx): Promise<Verdict> {
    const h = await heardOf(ctx, game.content.acts.length);
    if ("state" in h) return { check: check.id, state: h.state, examined: 0, stamp: ctx.stamp, evidence: h.why };
    const fault = (code: string, path: string, message: string, fix: string): Fault => ({ code, path, message, row: ROW, fix });
    const table = join(ctx.root, "games", ctx.gameId, "audio", "table.ts");
    const r = h.heard;
    if (r.kind === "none") {
      if (!existsSync(table)) return { check: check.id, state: "blind", examined: 0, stamp: ctx.stamp, evidence: `${ctx.gameId} has no sound: its client gives no table and yard/games/${ctx.gameId}/audio/table.ts does not exist` };
      return { check: check.id, state: "fail", examined: 0, stamp: ctx.stamp, faults: [fault("audio.unplayed", h.client, "the game has sound (its audio table) and its client gives the shell none, so no page plays it", "give the client's `audio` the game's sounds, beds and rules as a GameAudio (packages/shell/src/game.ts)")], evidence: "the client's audio is null" };
    }
    if (r.kind === "first-shape")
      return { check: check.id, state: "fail", examined: 0, stamp: ctx.stamp, faults: [fault("audio.first-shape", h.client, "the client gives the first shape of a sound table, a sound's name for each beat and a bed's for each page, with no way to make either, so the shell plays none of it", "give `audio` as a GameAudio: `sounds` (each drawn by the game's synth), `beds`, and `event`, `beat`, `at` and `bed`, the rules that choose them")], evidence: "the client's audio is the first shape" };
    const faults: Fault[] = [];
    for (const e of r.early) faults.push(fault("audio.before-press", h.client, e, "make the audio context on the player's first press, never before (packages/shell/src/audio/install.ts)"));
    for (const t of r.threw) faults.push(fault("audio.rule-threw", h.client, `the table's ${t}; the shell plays nothing for that cue`, "make the table's rules answer every event and beat the game emits, its own kinds among them: null where a cue has no sound"));
    const voiced = r.steps.filter((s) => s.asked.length > 0);
    for (const s of voiced) if (s.unheard.length > 0) faults.push(fault("audio.cue-unheard", `${s.frame} ${s.key}`, `the table names ${s.unheard.join(", ")} for this step's cues, and the page started no take of ${s.unheard.length === 1 ? "it" : "them"} that is heard`, "play the sound the table names for each cue as it lands, on its bus (packages/shell/src/audio)"));
    for (const p of r.pages) if (!p.heard) faults.push(fault("audio.bed-unlaid", `${p.frame} ${p.page}`, p.wants === null ? `the table names no bed for this page, and ${p.stray.join(", ")} still sounds` : `the table names the bed ${p.wants} for this page (act ${p.act ?? "none"}${p.boss ? ", a boss" : ""}), and the page lays ${p.stray.length === 0 ? "none" : p.stray.join(", ")}`, "lay the bed the table names for the page and where the run stands, crossfaded from the last"));
    if (voiced.length === 0) faults.push(fault("audio.none-voiced", h.client, `no step taken on the game's ${r.steps.length} fight frames has a cue its table names a sound for`, "name a sound for the moments of a fight in the table's `event` and `beat`"));
    const beats = voiced.reduce((n, s) => n + s.fromBeat, 0);
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: voiced.length + r.pages.length,
      stamp: ctx.stamp,
      faults: faults.slice(0, 100),
      evidence: `${voiced.length} steps whose cues the table voices (${beats} sounds named by a beat), ${r.pages.length} pages and their beds; ${r.early.length === 0 ? "nothing before the first press" : "sound before the first press"}`,
    };
  },
};

export default check;
