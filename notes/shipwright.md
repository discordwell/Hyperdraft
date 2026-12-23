# Shipwright (moth/shipwright, ~/w/foes-opus)
- 00:55 UTC: read AGENT.md, next.md, foes content/mechanics/tests. ADDENDUM-163 is news for the lead (Act 3 rooms), nothing in it for this unit.
- Design (01:15): foe id moth_1_wright? "The Shipwright", room "The Boatyard". Trait `nails`; Block kept via `foesKeepBlock` (core: give it the foe's uid as 3rd arg, small shared change + test). One move's blow grows with its planks ("Launch"), so striking planks off is defence, guarding feeds it, and waiting is no good.
- Places to touch: content/foes.ts, mechanics/foes.ts (Trait, WORDS, marksOf, hook blockGained, value), content/coasts.ts (hard at end of act 1's), test/foes.test.ts; client: skin/foes.ts, skin/foes/shipwright.ts, skin/tells.ts (Block), skin/bodies.ts STAND_IN, skin/drawings/harbour.ts, skin/strikes.ts + blows.ts, audio/voices.ts + cues.ts, client/test/foes.test.tsx; wiki check.
- 01:45 rules first draft in (trait nails, flag PLANKS on "Down the slip"; core foesKeepBlock takes the foe). hp 92, moves Hammer down 12 / Plank up B8+5 / Down the slip 6+its Block / Tacks 3x3. roombench n16: mine 11.6 health, 3.6 turns, T1 0%; act: lamps 24, roost 13, deep 11.7, cellar 10.9, race 6. Next: tests, text play, then the body.
- 02:10 bench ~/moth-tools/shipwright-bench.ts (a t2 that knows the rule against one that plays as if it had none, same decks): HALF as much: knows 12.9 health, blind 14.8, so the rule hardly matters. AS MUCH (1:1): knows 16.4, blind 44.0 and 23% ended; knows guards 4.0 a turn, blind 7.6. So it nails as much as you gain; "Down the slip" hits 1 harder for every 2 Block. Now tuning hp for ~12.

## After the break (2026-12-23)
- Rule settled: nails AS MUCH as you gain (not half), hp 84, slip 6 + 1 per 2 Block. Why: numbers above (blind 44 vs knows 16; with half 14.8 vs 12.9).
- Body: hammerhead shark upright on its tail, head = caulking mallet, planks on its front by tell("block").
- Next: types, tests, first commit, bench at 84, lab, body.
- 01:20: committed rules (733c03b77). Bench n40 at hp 84: yard 15.1, 3.8 turns, T1 0% (act mean 15.5). Body done in skin/foes/shipwright.ts (lab: ~/moth-notes/shipwright-lab, `node lab.mjs studio|night`). outcome.tsx now shows Block left beside health lost.
- Next: drawings/harbour.ts `wright`, bodies.ts, blows/strikes, glyphs foe-nails foe-planks, voices/cues, client tests, real page, wiki check, hand play.
- 01:30: drawing, blows (launch, tacks, splintered, nailedOn in strikes.ts + fray.ts), glyphs, voice.wright/planks.on/planks.off/slip/tacks sounds in; client tests 124 pass. Next: build + real page (47887/47888), wiki check, hand play.
- 01:45: lab `blow` mode added; launch wave timed; `braced` tell (theatre.tsx makeTold) makes it hammer as Block goes on. Held card pictures on the desk good. Next: rebuild, real page sequence desk + phone, then wiki, hand play, final checks.
- 02:00: real page seen, desk and phone: good. Held Block card shows blow 23->28 and shield 40; held attack shows -0 shield 18. Next: hand play three decks (shipwright-st/h*.json), then real-page frames with clock.freeze, final checks.
- 02:15 Hand play (1:1 rule, hp 101 on Hard):
  1. Starting deck + Boat, Kingfisher, Spines, Flare: won T3, 22 lost. T2: would have spent the last energy on Cocoon against any other foe (6 of 7); left it, for it is +3 in the slip and 6 more to chew. Held six Cocoons, played none.
  2. Guard deck (Shellback, Lightkeeper, Mirror Bay, Trim, Cover): won T5, 16 lost. Slip turn: 18 planks, blow 17; a Cocoon was worth 3 there, so three attacks: 17 -> 8. Tacks turn: Cover then Mirror Bay 22x2 into 11 planks.
  3. Bleeding deck (Salt Spray, Ink Cloud, Razor Shells, Drift Net): won T4, about 9 lost. Bleeding goes under, so Cocoon is nearly free but on the turn before the slip; Razor Shells (21 Block for 3 Bleeding) stays in the hand: it is +10 in the slip.
- 01:40 hand fights 2 and 3 played out: 2 won T5 with 48 of 64 (16 lost); 3 won T4 on Bleeding with 50 of 64 (14 lost; the 9 above was a guess). Eye glow in the slip turned down. Checks rerun: types, 293 game, 124 page, 6 core. Pictures saved. Left: commit, stop 47887, report.
