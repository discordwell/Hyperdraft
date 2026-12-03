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
- tools/audio/music.ts: 11 beds (8 music, 3 ambience) from audio.md's shortlist; licence read from
  each page (OGA license field; Freesound: every CC deed link is CC0), declared byte length (OGA),
  pinned sha256, clean ffmpeg decode; tracks trimmed of silence (Moil 1.75 s lead, Spy Loop 1.47 s
  tail, as audio.md measured); ambience baked into 34-40 s crossfaded loops from the steadiest
  stretch; -18 LUFS +-0.1, a look-ahead limiter at -2.5 dBFS where peaks need it; WebM Opus 96k/64k
  and AAC. measure.ts: 143 effect files and 22 bed files, 0 problems.
- 09e45b3a: first commit. Then: iOS unlock (touchend/pointerup, a pool of media elements loaded in
  the first press), a fault guard around onCue, the duck meter, Room 9 e2e, darker pen/pencil/grit/
  typewriter/sting patches (spectral centroids were 8-11 kHz), README commands.
- Verified in Chromium (dev server on 4471 and a scratch build served by e2e/serve.ts on 4472):
  context "none" and no audio request before the first press; a Shift key press unlocks; title
  beds play (meter about -20 dBFS); volume sliders reach the buses (music+ambience at 0 -> under
  -60 dBFS); 24 Normal actions + Fast to the board: 123 sounds asked for, 0 missing/silent/late,
  31 kinds, output peak about -9 dBFS, music ducked to -9.0 dB; Instant logs only "snap"; the Fence
  plays drunken-saloon + bar; a Hard loss cuts to room-tone alone; a skip leaves no voice.
  `pnpm client:e2e`: 15/15 passed with audio live in every spec.

## Departures from the spec (all reversible)
- No separate 25 ms scheduler: each cue plays a fixed 25 ms after the frame that delivered it,
  minus that frame's lateness, so frame jitter never moves it; delayed parts (glyph notes, meter
  boxes) are booked ahead on the audio clock. Same intent as SPEC §8.7.
- Variants rotate per sound, not by the session-wide event serial (which gave one sound the same
  variant in a fixed pattern every time).
- Scripts live in tools/audio/ (this run's paths), not scripts/.
- Freesound beds use the HQ preview MP3 (the original needs an account); same CC0 sound.
- Rain plays under the title and the office screens, the bar under the Fence (SPEC names the beds,
  not where). Ducks: -7 dB (token) for hits and step stamps; -9 for CASE CLOSED, a rival's banner,
  a boss's arrival and a won run. At most 2 copies of one sound (my choice).
- Music tracks loop with the media element's `loop`; they are tracks, so the wrap restarts them.

## Open
- Nobody has listened. Everything above is measurement; the patches need an ear.
- iOS Safari, desktop Safari before 17.5 (AAC fallback) and each browser's loop seams are untested.
- e2e/serve.ts (shared) has no .webm/.m4a types and no Range support; Chromium plays anyway.
- Drunk detune is unit-tested (cents) but no e2e reaches Drunk 3.
- Act 2 and 3 beds are chosen by act and built, but no Act 2/3 content exists to hear them.
