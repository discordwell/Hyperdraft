# Last Train on the kit's line: `kit/last-train-ahead`

Written 2026-12-22, 10:00 UTC, by the kit, for the game's lead. The branch holds `play/last-train-see` up to 82135fa96c, `lasttrain/asks` (6ebd62b4da) and `yard-trunk` up to 9a4c642b95 (09:55 UTC), a merge commit each. Merge the branch whole. Paths are under `yard/`; `LT` is `games/last-train`, `SH` is `packages/shell/src`.

## What is new, and where to change it
- **The ask box.** `?` in a run, RULES on the title. A question is answered from the game's own file, with no model. `LT/wiki/questions.ts`: question, answer, `also` (other wordings). Each answer needs a proof of the same id in `LT/test/questions/{fight,train}.ts`; `test/wiki-questions.test.ts` plays them and fails without one. `LT/wiki/terms.ts` is the one list of rule words (glossary, marked words, popouts). Panel: `SH/wiki/`.
- **PLAN A RUN.** Odds, stops, cards and fittings, from the pack. What the pack cannot say is in `LT/wiki/plan.ts`. `test/run-plan.test.ts` holds it to 10,000 dealt runs, so a changed reward or shop rule may fail there first.
- **The phone's pages.** `LT/client/phone/`: `pages.tsx` lays them out, `views.tsx` draws them, `fight.tsx`, `chart.tsx` and `intro.tsx` are their pages, `rect.tsx` has the sizes the tests walk. Keep the top right 280 by 60 px of the title and new-run pages free for PLAN A RUN and RULES.
- **Music and sounds.** `LT/client/tune.ts` says which of the four songs is heard where, `LT/audio/songs.ts` makes their files (committed, `LT/audio/songs/`) from wavs; `LT/audio/roll.ts` draws the train's rolling, `LT/audio/table.ts` and `LT/client/audio.ts` have the sounds.
- **Streak, last runs, what beat you.** `SH/session/past.ts` and `SH/ui/Past.tsx`; the game's words are in `LT/client/ran.ts`.
- **Pictures.** `LT/client/sent.ts` says how large each is sent (measure: `node packages/shell/gfx/drawn.ts --game last-train`). `LT/client/next.ts` says what is fetched next, nearest first. A new kind of picture needs a look at both.
- **The click rule.** `SH/app/App.tsx` `mouseGoesOn`. While the foes' turn plays, a click on a hand card ends the replay and lifts the card. A control the mouse has just come to is pressed; a mouse still where it last pressed only hurries the turn. END TURN never ends a turn not begun. A finger's tap goes to what it landed on.
- **The stage loads behind the title.** `SH/stage/canvas.tsx`. Nothing in the client's first script may import Pixi.

## What of yours had to change
- Core has the trunk's `Mechanic.acts` in place of your `inTurn` (`LT/mechanics/train/index.ts`).
- `UndoButton worded` is now `named`. `SceneWindow front` is now `over`. `KEYWORDS` in `client/words.tsx` is gone; `wiki/terms.ts` has them.
- The run's end uses the shell's rows (what beat you, streak, last runs), and its button says "Take it again".
- Wheels are scaled to the picture as sent (`client/rail/gear.ts`). At full size they stood wrong.
- The phone's title has its logo at the left and its two marks along the foot. The shell's buttons covered CowTrans.
- The wiki says destroyed, money and carriage, as your lines now do. The ids are still `knocked-loose` and `scrip`.
- The plan knows your shop's sure attack (`fence.attacks`).

## What fails or is not done
- **`client/test/faces.test.tsx`, 1 test: "Spark Shower+ (estimated) at 120 by 176".** The wiki sets more words in small caps, so your measures no longer hold and all 64 faces are estimates. On a Mac, with a build served: `node games/last-train/art/faces.ts --url <address>`. Then commit `client/test/faces.json`.
- Two failures are the trunk's own: `packages/shell/test/theme.test.ts` (colours in `app/live.ts` and another game) and `packages/wiki/test/pages.test.ts:121` (another game's portrait).
- Passing: types; your game's suite, 733 of 733; the client's, 377 of 378; the shell's, 873 of 874.
- Played whole by touch (WebKit, 750 by 340) and by mouse (Chromium, 1728 by 934), no page error. Both runs were lost in Act 1 on the build before your last two commits. Of those two only the endings were loaded. **Acts 2 and 3 and a win were not played.**
- Seen once, not mended: on the phone's title the train stands about 20 px under the rail until the land's pictures arrive.

## Seen, and yours to take or leave
Read on builds of this morning by a checker who played for the wiki alone; none of it is mended.
- **At 750 by 340:** WHY? on the held explanation of a refused card stands under the bottom edge. The aiming mark is 26 by 26 px and the Berth's mark about 24 px high, under the 44 px a finger needs. The third card on the hook is cut. The boss's figure is not drawn under the last stop. The Hit and Strength chips lie partly under the Heeler's plate.
- **The text game** (`packages/players`) accepts a card laid on a loaded carriage inside END TURN (`payload.ts`), which the page does not offer.
- **Words the rules could say plainer:** `train.lay`: "With Swing Coupling, a card laid on a loaded carriage couples on at once." `train.leaves`: "uncoupled by a card or by Swing Coupling". `train.run`: "... then the caboose". The faces of Flying Switch and Swing Coupling, held against what the engine does. "Hangman" alone where "the Hangman Express" is meant (`words.ts`, `bible/rules.json`). "car" is still marked inside "Hook the Back Car".
- **The wiki's pages:** the Hangman's page does not name his Hook Car; the chart's lower key and the stops of the map each open a page, and a Fight stop's could be the fights' own; Health, "Day x of 12", "Your deck", Regular and CowTrain have none. A word's explanation opened inside another closes when the mouse goes to it slowly.
