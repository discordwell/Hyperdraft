# T7 r1 p0: unit-8-words (notes)

Unit "words" of the architect's plan. Paths: client/index.tsx, client/intro.ts, client/dress.tsx, client/credits.ts,
client/audio.ts, client/hard.ts, client/test/words.test.tsx (client/ = yard/games/only-skating/client/).

- Read late notes at start: LN257 to LN373 (53 rows).
- Read: architect report, shape.tsx, recipe, WORDS.md, VOICE.md, shell GameWords / keywords.ts / Card.tsx / NewRun.tsx,
  page.credits-shown check, cold read (readers/words.ts, voice.ts).
- Probe (scratch texts.ts): every card text at both tiers, parts, statuses. Keywords are marked only in RulesText
  (cards, ThingOffer), case-insensitive with a plural s. So a mark's or chip's word (Grabbed, Roped, Whistled, Winded,
  sand, seized) never shows as a keyword: left to the chips. "Hold" would mark "you hold" (Owe It, Cracked Deck) and
  "the line holds" (Wind Up): left out, explained on "grab"; ask to gameplay to reword.
- Hard in this pack changes no fight and no healing: it only adds the Pebble (core new-run). The template's hardLine
  says "Harder fights." here: untrue. hard.ts reads the pack's junk card and every Hard field.
- No bible credits/ strings, no audio table: CREDITS made from the bible's strings, empty now.
- Late notes re-read: 53 rows, unchanged.
- Written: client/hard.ts (reads every Hard field and names the junk), client/credits.ts (creditsOf the bible's
  credits/ strings; empty now), client/dress.tsx (DRESS null, Model from shape.tsx), client/index.tsx (wiring,
  gestures from gestures.tsx, keywordsOf(game) from the pack's tuning, kinds, block, drawers), test/words.test.tsx.
- intro.ts and audio.ts: the template's, unchanged.
- Asks filed: T7-hold-word (gameplay), T7-hard-junk (harness).
- tsc: my files clean but for './gestures.tsx' (the fight unit's, not written yet). words.test: 12 pass, run with a
  scratch config aliasing gestures.tsx to a stub. The regression (HARD) fails on the template's hardLine ("Harder fights.").
- Late notes re-read: 53 rows, unchanged.
- Report written: run/results/T7/r1/p0/unit-8-words.md. Late notes re-read before finishing: 53 rows, unchanged.
