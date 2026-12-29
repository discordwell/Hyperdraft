# What the shell gives a game

The shell (`yard/packages/shell`) draws a game's pages; the wiki package (`yard/packages/wiki`) makes its rule book. A game
hands both an object, its client (`GameClient` in `packages/shell/src/game.ts`), where each field says what it is for.
Most of what a player gets comes with nothing written. The rest is one field, one component or one file.

| What the player gets | What the game writes | More |
| --- | --- | --- |
| Point at a thing for its words, press it for its page, right click or hold to keep the words open | `terms`, and `useTip` on what it draws itself | [pointing.md](pointing.md) |
| Continue, Regular, Hard and Tutorial on the title, each one press; a question before a saved run is given up | nothing, or `useStarts()` on a title the game draws itself; `words.starts` for a line under each | [starts.md](starts.md) |
| A Tutorial that is opened by a press, left at any moment, and touches nothing of a run | one of `lesson`, `boards` and `coached`, or `guided`: one fight with the words of `tutorial` beside it | [starts.md](starts.md), [wiki.md](wiki.md) |
| A rule book inside the game, and a box to ask it | the folder `games/<id>/wiki/`, and `wiki` | [wiki.md](wiki.md) |
| A wiki of eight sections with a search, drawn from one file, in the game's own look | `games/<id>/wiki/entries.ts`, and `wiki.frame`; a game with rules of its own writes the file | [wiki-entries.md](wiki-entries.md), [wiki.md](wiki.md#the-frame-and-its-dress) |
| A page to plan a run from: every card beside its upgrade, every stop with what it gives, the odds | the one file `games/<id>/wiki/plan.ts` | [wiki.md](wiki.md) |
| The game on a phone held sideways | `forms: ["desk", "phone"]`, and every view branches on `box.form` | [pages.md](pages.md) |
| Its own picture in the browser's tab, on a phone's home screen and with a sent link | nothing where its hero is a painting; `icon` in `game.json` for the square that says it best | [icon.md](icon.md) |
| A picture for a phone held upright, between the name with its sentence and the buttons; the page stands before the script too | `cover`: a figure on its ground, one wide picture, or a scene, laid by `--room-w` and `--room-h` (`early` where rules alone lay it); the name, its sentence and the foot are dressed in the skin's sheet | `src/app/Upright.tsx` |
| A phone that does not turn, or an app's own browser that never does: PLAY SIDEWAYS on the upright page lays the page on its side, and every touch is right in it | nothing; a list of the game's own that names what a finger does in it says `PAN_X` or `PAN_Y` (`src/theme/touch.ts`), never `pan-x` or `pan-y` | `src/app/sideways.ts` |
| Deck, map, wiki, speaker and menu at the top right of every page of a run, and the keys D, M and S; the map over the whole page | `views.corner`, made of the shell's five signs with the game's drawing in them; `views.full` | [pages.md](pages.md) |
| Every list of cards read at once, equal cards once with their count, the one pointed at large in a fixed place beside it, an upgrade beside today's card | `<CardsBeside>` and the cards | [pages.md](pages.md#every-list-of-cards) |
| A deck to take a card out of, with a way back | `<TakeOut>` on the page that offers it | [pages.md](pages.md) |
| The page a run on Hard lays its deals on, on the game's own ground | `views.deals.Page` | [starts.md](starts.md) |
| A hand of cards laid evenly: the one pointed at stands whole beside the others and stays under the pointer while cards come and go; played by a drag, two clicks or a number key on every place it can go | `<Hand>`, its cards and every way each can go now | [pages.md](pages.md) |
| The hand in the player's own order: a card is dragged along the row, and the hand stays so through plays, an undo and a reload | nothing; where your rules read the order, `ordered={false}`, or they hear of it as the turn ends | [pages.md](pages.md) |
| A place beside the hand for the one card a player keeps: it lies there, whole, until it is played or dragged back | `side` on `<Hand>` | [pages.md](pages.md) |
| The same manners in a hand the game draws itself | `useRow`, `goAside` and `raise` | [pages.md](pages.md) |
| A hand whose cards glide, grow under the pointer, make way and fly whole, and a played card that goes to whom it acts on | nothing, or `handMoves`; `data-flies` round a card whose face is drawn beside it | [pages.md](pages.md) |
| Numbers that count to what a step made of them | nothing, or `counts`; `data-value-waits` round one that is to wait for its moment | [pages.md](pages.md) |
| A hand that is read from a chair, its pictures kept | `roomyRow` and `textLeast` | [pages.md](pages.md) |
| Words on a card that stay large whatever it costs the picture | `textLeast` with `wordsFirst` | [pages.md](pages.md) |
| Wins in a row, his best, his last runs and what beat him | `runSaid`, and three small components on pages the game draws itself | [pages.md](pages.md) |
| WHY DID I LOSE? on a lost run: the turn that lost it, and the one change that wins | `lookback`, one line, and a worker file of a few; `<WhyLost>` on an ending the game draws itself | [looking-back.md](looking-back.md) |
| KEEP THIS RUN on an ending: the whole run stays in his browser, told by each version that played a part of it, and its mark in the row of last runs opens its page | nothing; `<KeepRun>` on an ending the game draws itself; `kept.out` where cards of the deck stay out of a fight | [kept-runs.md](kept-runs.md) |
| Where the run he left stands, under CONTINUE | nothing, or `goesOn`; `<GoesOn>` in the button of a title the game draws itself | [pages.md](pages.md) |
| The ways by a stop of the map that is pointed at: those there, those on from it (BRIEF 5.178) | `usePointedStop()` for the element round the stops and `waysBy(map, id)` for which road is which; a map drawn by `<RunMap>` alone has them | [pages.md](pages.md#the-map) |
| A stop of the map one can go to now, marked without going there | nothing with `<RunMap>`; `marking` on a map the game draws itself | [pages.md](pages.md#the-map) |
| A bar, an ending or a map of the game's own, with the shell's buttons in it | `<SettingsButton>`, `<RulesButton>` and `<AgainButton>` with its drawing inside, `useCourse` for the plotted way | `src/ui/RunBar.tsx`, `Again.tsx`, `RunMap.tsx` |
| Words as large as he needs them: TEXT, normal, large, largest | nothing where the game writes its sizes as `var(--fs-…)`; `asText(13)` for one of its own; `useTextFactor()` or `textFactor` for a canvas or a window of its own | [pages.md](pages.md) |
| The settings on a thing of the game's own: a lamp room, a tape deck | `views.settings`, hung with the rows and ways of `useSettings()` | [pages.md](pages.md) |
| The credits and the rules on it as well | `views.credits`, `views.rules`, `wiki.lettered` | [pages.md](pages.md), [wiki.md](wiki.md) |
| The title before the script has come | nothing, while it can be drawn in Node | [pages.md](pages.md) |
| The opening story before the script has come | nothing, while `Intro.draw` counts from its box alone | [pages.md](pages.md) |
| A new run on the newest build, in a tab he left open too | nothing | [pages.md](pages.md) |
| A page that threw says so and goes on in the run by one press | nothing | [pages.md](pages.md) |
| Pictures no larger than they are drawn, fetched before they are needed | `sent` and `nextPictures`, or nothing | [pages.md](pages.md) |
| Nine sounds and a track in a game with none of its own | `audio` | [sound.md](sound.md) |
| A figure that makes a move of its own | `animate` and `plays` on the stage's cast | [moves.md](moves.md) |
| A foe that goes down with the blow that fells it | nothing, or `late` on its `defeat` beat | [moves.md](moves.md) |
| The box under a figure as high as what it says: it opens for the first sign and closes after the last, never under a blow | nothing; `tall` on a `<Plate>` the game draws into below its bar | `src/ui/plate/Plate.tsx` |
| The plates and intents of those who close up after it, on their way with them | nothing; `useAlong` and `data-goes-with` for a part of the game's own | [moves.md](moves.md) |
| A fight is seen to be over: with the blow that decides it the hand and the table leave, and at the end of a run a few large words say so there, before any other page opens | its words, `words.over`, five at the most for a won run and for a lost one; nothing for the rest | [ends.md](ends.md) |
| One page fades into the next, the page that comes live at once; a turn in the game's own manner | nothing, or `turn` and the game's own sheet | [turns.md](turns.md) |
| A run goes on in the next build, in the middle of a fight too; one no build can open yet is set aside, not written over | `anyBuild` in the pack, `migrateSave` in the engine; a higher `schema` when the state's shape changes | `src/engine.ts` |
| A turn that has ended comes back whole, for a first lesson: hand, piles, foes and all, and neither the save nor the record says it was played | `holds` on the slice, and a control that sends `turnBack` | `src/game.ts` |
| UNDO that goes back to where the fight or the stop began on Regular, out of a lost run too, and over what was chosen at a stop on Hard; held, a list of the way back | nothing, or `<UndoButton>` where the table wants it; `undoable`, `stood` | [going-back.md](going-back.md) |
| A small number on each card and each thing that is offered: how many of the player's cards it interacts with; pointed at, or under a held finger, which they are (BRIEF 5.237) | nothing for a card the shell draws; `<WorksWith>` on a thing the game draws itself; `kinds`, `goes` and `foes` in its terms; an answer of the game's own in `worksWith` where its words are read wrong; `worksWith: "own"` where it draws it itself | [pointing.md](pointing.md) |
| Command+Z, play again in one press, Escape shuts what is open | nothing | |

Rules that hold for every game:

- **A click or a tap never spends a card.** The first press picks it up and says where it goes. The next, on a foe or the
  stage, plays it. A drag plays it in one move.
- **A deck, a list or a page opens on a press**, and has a way back that costs nothing.
- **A surprise lies behind a press that says so**: what an event does, a last boss, the story.
- **The rule book gives hints, and points at a door without walking through it** (the owner, 2026-12-24): how to play, ways to win,
  what helps against a foe. They stand apart from the exact words, in `wiki/hints.ts`.
- **The page is right before it is quick, and quick on a poor line**: 60 to 90 KB a second. A frame shows a drawing until its
  picture is here, never nothing.

Before a landing that touches an act, play that act on the built page, each action by its own gesture and every number
compared: `node loops/whole.ts --game <id> --from-act 3 --only hard:1024x768 --flat` in `yard/` (`loops/README.md`).

The shell names no game (`test/no-game.test.ts`), and colours stand in skin files alone. What only one game wants is a field
that game fills.
