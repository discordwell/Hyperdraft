# The foes' voices (moth/sound), notes
- 15:00 merged origin/mothlight/main. 50 foes; plan: pens as functions in client/audio/voices.ts, VOICE_OF by foe id -> { sound, rate }, no weight fallback.
- before: 7 voices, 3.7 MB of takes; whole table 26.5 MB.
- 15:15 voices.ts rewritten (about 38 voices, VOICE_OF by foe id, `call` in cues.ts); measured with /tmp/snd/compare.ts (pairs) and tile.sh; next: tests in client/test/audio.test.tsx, draw time, bundle size, cue log in the browser (47907/47908), commit, push.
- 15:20 tests in, +3.4 kB gzip; driver on 47907/47908 (dist copy /tmp/snd/dist), /tmp/snd/play.sh STATE TURNS reads the cue log of /tmp/snd/states/*.json. Act 1 read and right. Next: 2-organ, 2-beacon, 3-beacon, 3-light, arrivals as a fight begins, then commit and push.
- 15:27 committed and pushed; driver on 47907 stopped. Done.
