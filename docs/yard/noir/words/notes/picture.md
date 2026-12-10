# Notes: the picture voice

Task (2026-12-09): write Her Mark's opening again, through Act 1, in the voice "the picture and the board tell the
story; words are captions of last resort". Output under `docs/yard/noir/words/voices/picture/`: voice.md, cut.md,
first-run.md. No game code, content or test is touched.

## Read so far

- WORDS.md (the standard), census.md, first-run.md, the three cold reads (a, b, c: summaries), STORY.md (summary, 2,
  cast, 5.1, 6.1, 6.5, 7.1-7.2, 10, 11), content story/act1.ts, channels.ts, tell.ts, spine.ts (cold open, jungle,
  vault), BRIEF 5.4, 5.7, 5.21, art people.ts and hub.ts (who has a portrait, the office's glass and props).

## Facts that constrain the cut

- The owner asked for a how and a what between cases (BRIEF 5.7: "each case needs to have some text ... a story
  transition"), and for an intro (5.7) and cutscenes at the seams (5.14). So the close and the lead cannot go to zero;
  they go to one sentence each, and the lead is told once, not four times.
- Portraits exist for Ida, the landlady, Lottie, Tuesday, Sorkin, Bridget, the brakeman, Doc, June, the vendor; the
  office has glass silhouettes (Tuesday, Ida, the cobbler) and arrival props. So "who brought the lead" can be a
  picture, and the lead-in sentences ("The telephone. A voice that gave no name:") can go.
- The built game, not STORY.md, is what happens in this first run: the loft's close is the built one (Dot traded the
  book; it went to the Dunne people), and there is no Act 1 closing cutscene in the build. Keep what happens.
- Rules text is not story text. Keep every card's and relic's rules as they are (it is the reward); point at the
  untaught keywords as a picture/icon job.

## Counting

Words counted with `yard/tools/words/tally.ts` (mine; `count.ts` beside it is another writer's), the same way on the
original first-run.md and mine, so the two totals compare. cut.md's class table uses the census's kinds (a scratch
script mapped each of my strings to the census kind it has, or to the kind of the screen it stands on).

## Progress

- [x] voice.md: six rules, each with three right and three wrong lines; Augie, Ida, Dot, Tuesday, Sal, the Ragman.
- [x] first-run.md: 114 screens in the same order; 40 with no words, 81 with no sentence.
- [x] tally.ts (`node tools/words/tally.ts <first-run.md>...` from yard/; typechecks with the census's tsconfig).
- [x] cut.md: Act 1, each string once, 2178 -> 1226 (story 1156 -> 376); as shown 2770 -> 1487.
- [x] aloud pass: every sentence line read aloud; changed "Ledger don't lie..." to "Tear it out if you like,
  Sloane. It's still owed.", "Your girl" to "The Pruitt girl", and shortened the cook's and the Peacoat lead's lines.
  The three least-sure lines are at the end of cut.md.
- [x] commit, push (paths named).

## Decisions

- The case card stops being a screen (WORDS rule 8): FOLLOW goes to the fight. The cold open's and the boss's names
  lie over the first frame because nothing else named them.
- Office passages lose their words. The arrival is a prop, and the lead is told once on its card, in the voice of
  whoever brought it.
- The black line and Act 1's call go. The intro's panels carry Ida's ask in her own words, and the 1921 panel's
  painted witness line carries the hook.
- Card and relic text is not touched (it is the reward). The untaught keywords are flagged in cut.md as an icon and
  tooltip job.
- Painted words are counted (marked with guillemets in the descriptions) so the cut isn't hidden in pictures.
