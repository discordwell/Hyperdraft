# T7 r10 p0: unit-10-words (words)

Paths: client/index.tsx, client/intro.ts, client/credits.ts, client/hard.ts, client/audio.ts, client/test/words.test.tsx, client/test/tips.test.tsx (client/ = yard/games/beast/client/ in the graphics lane).

- Read worker.md, the brief, the architect's report. Late notes: 115 rows, LN6 to LN383 (first read).
- Read: shape.tsx, round 1's index/intro/words.test (d6710594b), the template's credits/hard/audio, the credits check, licence.md 5, synthesis 2 and 5, cage counts/tuning/words, WORDS.md, VOICE.md.
- Plan: index.tsx exports `words` (round 1's shape) on the cage: keywords only where the shell marks them (card text, trophy text), numbers from cageTuning/dareTuning/cellPay, marks' tips from the module's MARKS; kinds keyed by the face's kind word (round 1's KIND_WORD: scare, skill, junk); block word; credits from the bible's credits/ strings + the SCP Wiki line + no-endorsement line; hard from hardLine with the junk card; gestures from gestures.tsx.
- rarityRoom is Skin.card's (skin.tsx, the look unit's path): not mine, said in the report.
- Intro: keep round 1's three screens as the fallback; the gameplay lane's content/intro.ts (yard/beast/T5) gives 3 and 4 lines a screen: ask to gameplay.
- Late notes re-read at this append: 115 rows, unchanged.
- Wrote client/index.tsx (`words`: keywords on the cage from cageTuning, cellPay, MARKS, STARSTRUCK_BPS; kinds scare/skill/junk; block; credits; hard), client/credits.ts (setting line + the bible's credits/ strings with the share-alike sentence and the entry's page + not-endorsed line), client/hard.ts (less healing after a boss; the junk card), client/intro.ts (comments; ROUND_ONE kept), client/test/words.test.tsx (new), client/test/tips.test.tsx (+ kind tag test).
- Filed asks T7-intro-lines and T7-name-five (to gameplay).
- The fight unit's table.tsx keeps KIND_WORD (attack -> scare): kinds keyed scare/skill/junk.
- Tests wait on the other units: views.tsx (DROP not defined) and gestures.tsx (absent) break the client's load now. Scratch config aliases gestures.tsx to a stub until it lands.
- Late notes re-read: 115 rows.
- words.test.tsx: 16 of 16 pass (scratch config with the gestures stub). The kinds test now reads aim from the faces' ops (target `chosen`), after Megaphone's text tripped a text match.
- tips.test.tsx waits on the fight unit (fight.tsx/table.tsx mid-edit: encounterOf on undefined). Polling.
- Report drafted at run/results/T7/r10/p0/unit-10-words.md. Late notes re-read: 115 rows.
- gestures.tsx landed; with the client's own vitest config, words.test.tsx and tips.test.tsx: 20 of 20 pass; tsc clean on my files in both projects.
- Mutation check: with the template's credits, kinds and hard line put back, 6 tests fail (the credits three, the kinds two, the hard line); restored after.
- Late notes re-read before finishing: 115 rows, LN6 to LN383, unchanged.
