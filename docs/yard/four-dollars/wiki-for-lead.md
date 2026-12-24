# Harrow, 1931: the wiki in the game, for whoever leads it

One page: what is in the game now, how to turn a part off, and what was seen and left alone.

## What is in the game

Since 2026-12-24 Harrow has the wiki every game of ours has (`docs/yard/shell/wiki.md`), in a dress of its own.

- **It opens over the page you are on.** The page steps back, whatever has an entry stays lit with its name, and pointing at one says what it is. The sign at the top right, W and ? open it, and so does a press on a held explanation, at the page of what was pointed at. The same press, Escape or a press beside it shuts it, and the page stands as it stood.
- **Its sections**: how the game is played, cards, foes with what they do turn by turn, relics, events, words, hints, and the plan of a run. One line at the top finds any of it, answers 73 questions in the wiki's own words, and sends anything else to the site's model where the page is the site's.
- **Every word and thing explains itself** without it: rest the mouse on it, or hold a finger on it.
- **What a later act holds stays behind one press** until a run in that browser has come to it.
- **The numbers come from the pack**, so a change of tuning changes the page. What only a person can say stands in `yard/games/four-dollars/wiki/` (`entries.ts`, `hints.ts`, `questions.ts`, `terms.ts`).

The pages for reading at a desk (`pnpm wiki:build --game four-dollars`) are no part of the game's build any more.

Mended on the way, each with a test that failed first:

- On a wide window a figure waiting at the window lay over the bar, so RULES did not open.
- An enemy's page gave one HP. In Act 2 the HP grows by the day, so the fight said another. The page now gives the range.
- "Ashworth" was answered with the Ragman's page. "How much HP does Alderman Ashworth have" was answered with what HP is.
- A held explanation still said to press.
- A card the shop won't take did nothing when pressed. It now says why.
- The box did not tell the model which act the player had come to.
- With the Midnight Incline in, "who is Rosa Quill?" was told that she waits in Act 3. She, Nell, Doc, Old Tuesday, Ida and Lt. Strand now go unsaid until that act. A new fight that makes an enemy of somebody from the story needs its page added to `unsaid` in `wiki/terms.ts`. The game's test names it.

Reworded for the two new last cases: how to beat a boss, what the kit does, and that somebody who owes you one can be spent on a case.

## How to turn a part off

| To take out | Do this |
|---|---|
| One question | Delete its row in `yard/games/four-dollars/wiki/questions.ts` and its proof, in `test/wiki-questions.test.ts` there or in the client's `test/shared/wiki-signs.test.ts`. |
| One word's marks and page | Delete its row in `yard/games/four-dollars/wiki/terms.ts`. To keep the page and mark fewer words, cut its `forms`. |
| The way to the wiki from one thing | Give its explanation `page: null`, where the client calls `useTip`. |
| The hiding of later enemies | In `yard/packages/client/src/shared/wiki/reached.ts`, call `reachAct(3)` as the page opens. |
| The model | In `yard/packages/client/src/shared/wiki/Frame.tsx`, give `answers={false}`. The line then answers from the wiki alone. |
| The ways to it | Take WIKI out of `run/TitlePage.tsx` and `run/Settings.tsx`, and `rules` out of the signs of `shared/ui/Corner.tsx`. |
| Its dress | `yard/packages/client/src/shared/theme/wiki-dress.ts`. Without it the wiki stands in the plain dress of every game. |
| The whole wiki | Take `WikiLayer` out of `shared/app/App.tsx`. The explanations stay. |

A rule the pack rewrites never breaks the page. The game's test names the row in `wiki/rules.ts` that has to follow.

## What was seen and left alone

These are the game's own, so they are yours to weigh. The worst for a player comes first.

1. **On a phone held sideways, the first fight's note lies over the raised card.** "Fill the steps to close the case." covers what the card does. It also covers the first line of why it can't be played (`run/hub/Margin.tsx`).
2. **In a wide window the tutorial's first panel covers half of what Bridget says.** Seen at 1728 by 934 (`run/teach/Teach.tsx`).
3. **In a full hand, the middle of a card's SPEND band lies under the next card's frame.** A press there takes the next card. An earlier check of the wiki found it, and it was not looked at again.
4. **The reason a card can't be played stands over the card's own name** in a wide window. A word held in it opens over the reason's first line.
5. **The tutorial counts 1/10 and then 3/10** after the first card. Once the player leaves the script, "You're on your own now. The rats will keep coming." stands twice: in the panel and as the status line.
6. **Rules 192 and 193 still tell of one last case.** They say a thin kit is topped up and that each piece is a step. Only the Ashworth House does that now. The rules' pages show the pack's own words.
7. **Two enemies are both called Mayor Hale**, with 210 HP and 227. Ashworth has three pages, two of them as Corwin Ashworth. The ask box gives the first page of a name.
8. **One thing has two names.** Bruise says "when the encounter ends" where the rest of the game says "case". The slot that stops a move, and the fight Cuffed to the Witness, say "pitch" where the button says SPEND.
9. **The Ragpicker on his page is not the man in the fight.** The page shows his painting, and the fight a stand-in until his own body is made. The same goes for everyone with no file in `stage/cast` yet.

Checks that fail while the game does the right thing. The first three were played by hand on 2026-12-22:

- `gfx/input/scry.spec.ts`, twelve cards. 1 then 2 picks card 12. The check fails where the machine takes over 800 ms between two keys, as one without a graphics card does.
- `gfx/input/words-screens.spec.ts`, the first fight's showing. The step is lit on every one of six new runs. The check itself was not run, since its recorded fights were not made.
- `gfx/input/audio.spec.ts`, a skip. The skipped sounds are logged as skipped, and the next card still sounds. Nobody has listened to it.
- `test/run-plan.test.ts`, twice. The plan says 51.8% and ten thousand runs say 50.4%. That is the kit's `plan.ts`, and it fails on the trunk alone.
- 20 lines of `e2e/acceptance.spec.ts` are out of date, by an earlier check of the wiki. Not read again here.
