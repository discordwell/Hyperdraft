# Client audio notes

Run: client audio (packages/client/src/audio, tools/audio, public/audio), 2026-12-03.
Brief: docs/yard/research/audio.md; spec: docs/yard/noir/ui/SPEC.md §8.5, §8.7, §8.8, §9.7, §7.11.

## Plan
1. tools/audio/patches.ts: every §8.7 cue as a seeded Web Audio patch; render-sfx.ts moves from
   scripts/ to tools/audio/ (package.json sfx/dev/build point there).
2. Engine: pure mixer policy (voices, 40 ms dedupe, duck, snap) + Web Audio plumbing; beds per
   screen with a 700 ms crossfade; settings live; unlock on first press; a log for e2e.
3. tools/audio/music.ts: download the shortlist, check the licence page says CC0, check integrity,
   trim, loudness-normalize to -18 LUFS / -1 dBTP, encode WebM Opus + AAC, write CREDITS.md and
   src/audio/manifest.gen.ts.
4. tools/audio/measure.ts: peak, loudness, length per file, with checks.
5. test/audio/ (vitest) and e2e/audio.spec.ts (every cue that fired a sound; a silent cue or a
   missing file fails).
6. See it work in Chromium: dev server, Playwright, shots at 1440x900 and 1024x768.

## Progress
- tools/audio/{synth,patches,loudness,paths,render-sfx,measure}.ts: 54 cues, 143 files (3 variants;
  1 for the stings, 2 for the typewriter), rendered in ~320 ms, byte-identical across runs.
  Normalized in float to the bus sample peak (-10 effects, -16 ui) + the patch level, capped by a
  momentary-loudness ceiling 12 dB under it. measure.ts: 0 problems.
- src/audio: cues.ts (event -> Sound[] with gain/detune/delay/duck/stopMusic, busOf, rankOf),
  mixer.ts (VoicePolicy: 3+1 voices, 2 copies, 40 ms dedupe, steal by rank; mergeDuck; drunkCents),
  beds.ts (screen -> beds), files.ts (index + manifest types), engine.ts, install.ts.
- Shared edits (additive): timeline.playRate() getter; main.tsx calls installAudio; client
  tsconfig includes tools/**.
