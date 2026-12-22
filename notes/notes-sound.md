# notes: Pelagic's sound (branch pelagic/sound, worktree ~/wt/sound)
Goal: a soundtrack (3 act beds, 3 fight beds, 3 boss beds) and cues for FALL_EV + core events; only under yard/games/pelagic/audio/.
Decisions
- Do NOT add audio/table.ts: client/test/words.test.tsx:145 expects it absent. Client table = audio/index-like file; report says the lines.
- Shell player: no duck, no voice limit, 40 ms dedupe per id, limiter = mix.truePeak threshold. So the chain (ladder, gather, voice limit) lives in `event()` as a small conductor with a clock; duck = the limiter's threshold low + makeup compensated (check in Chromium).
- Media element loop may gap: each bed fades to nothing at both ends. An element restarts at 0 each time its bed is wanted: first 45 s of an act bed carry no tune.
- Beds composed by own DSP in Node (build only), encoded by ffmpeg to built/ (git-ignored, as beast/delve). Cues drawn by the shared Synth.
- Everything in D (minor pentatonic ladder D F G A C) so cues fit over beds. After rung 9 the drops are Shepard drops: they climb for ever.
- Needs from the engine: own.was on join (size), guard's own.was.toughness = what it had left, cloud with own.colour (one cloud per colour).
State (1): cues.ts, chain.ts, patches.ts, play.ts written and typecheck; lab at ~/coordinator/sound-lab (render-cues.ts, measure.py, sheet.py, chain.ts = real AudioPlayer offline, chains.py). Next: beds (compose.ts, build.ts), duck check with a bed, tests, browser page, client lines.
State (2): done and committed on pelagic/sound (7ff1aaa74, not pushed). Beds build with `node games/pelagic/audio/build.ts` (24k Opus, 5.6 MB for nine). Heavy cues have level > 0 so they drive the limiter: bed drops 4 dB under a heavy strike, back in half a second (Chromium). Node's offline player reads about 3 dB hot against Chromium; trust Chromium (sound-lab: `node drive.mjs ./t-off.mjs <scripts>`, ./t-live.mjs, ./t-seam.mjs, ./t-draw.mjs).
Client lines (typechecked in a scratch copy): import { pelagicAudio } from "../audio/play.ts"; import { bedAt } from "./audio.ts"; audio: pelagicAudio<Shape>(bedAt(game)),
Merged pelagic/contract (2f056cad1) into the branch; reaches mapped; guard death read from sink by a foe. Site shelf build and yard play only build beds named by audio/table.ts, so the hooking lane must run build.ts or add the table (words.test.tsx:145 forbids it today).
