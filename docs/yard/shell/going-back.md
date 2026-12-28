# Going back

The owner, 2026-12-26: "honestly being able to undo all the way back to the beginning is kinda degen; IMO for easy mode it should be
"when you started the fight."" This takes the place of his "up to the last act boss" of 2026-12-24. What he said then of shops stands: "It
should also let you undo shopping decisions and choices when you haven't moved on yet".

## What the player gets

| | On Regular | On Hard |
| --- | --- | --- |
| UNDO goes back over | everything since the fight began, or since he came to the stop: plays, draws, the foes' turns, what the fight paid, what he bought or chose, and a run just lost | plays, and what was chosen at a stop, until he moves on |
| It stops at | where the fight began, or where he came to the shop, the event or the rest. On the map after it he can still go back into it, until he travels on | the first step that showed something nobody could have known |
| The button | stands on every page of a run, grey only where the fight or the stop began, where its words say why | is there while something can go back, or forward again |

- **What goes back on Hard goes back on Regular.** Where a game lets a step back on both, Regular follows it past where a stop began.
- **A run that was won stays won.**
- **One press is one step.** The button's words say where it leads: "Back to turn 3: before you played Brace." As the last step of a turn has been taken
  back, the button says for a moment "Next: back to turn 2", on a phone too, where nothing is pointed at.
- **Held for a third of a second, right-clicked, or pressed on its small arrow, it opens the way back**: on Regular a line for each turn of the
  fight, one for its start, and one for each page after it. Pointing at a line shows the page as it stood there. A press goes there, and the list stays, so he can look and go on, back or forward again. On Hard it has a line for each step. Under the last line stands why it ends there.
- **Forward again** by the same list, Ctrl+Shift+Z, Command+Shift+Z or Ctrl+Y, until he does something else.
- **The luck stays the same.** The same play after going back draws the same cards.
- **A lost run goes on.** UNDO on its last page leads back into the fight, and the run is a run again: its save, its wins in a row, its record.
- **A page he comes back to stands finished.** No film, no card flying in, no counting, no sting.
- The save keeps all of it over a reload.
- **A newer build of the game keeps the way.** Where a step leads to another page than it did on the build the run was played on, it is gone over in one press, to where the fight or the stop began, and forward again the same. What differs and shows on no page costs nothing of the way; whoever then plays a step he had not taken there may have other luck.
- **A save of before 2026-12-26** may hold a longer way. It is cut to this as it is loaded, and nothing is said.
- **Why it ends there is said only where it is so**: "This is where you came in." in a fight and in a shop alike, "The run began here." on its first pages, "the game has changed since" where a newer build could keep no more of it.
- **The first page of a game says nothing of UNDO** (the owner, 2026-12-26). Every game's wiki does, as the last step of how a run goes (`UNDOES` in `packages/wiki/src/entries.ts`); the game writes nothing for it.

## What a game writes

Most of it needs nothing. Look at these five:

1. **`engine.undoable(action, log, before)`** says for both difficulties what can be taken back. A game on `packages/core` asks core's
   `takesBack(game, before, action, log)` at its stops: it takes the step on eight copies of the run whose hidden cards and rolls are drawn
   anew, and says no where the page would have shown something else. `harness/scaffold` has it written.
2. **`<UndoButton>` where the game's own table wants it.** The shell draws one beside the corner's signs on every page whose game has none, never two.
   Outside a fight a game may place its own while `undoStands(snap)` says so. A button a game draws itself takes `useUndoPress()`:
   spread its `button` on yours and draw its `arrow()` last in it, and it has the press, the hold, the right click, the small arrow, the keys and the words (Pelagic's `client/undo.tsx`).
   In the game's corner (`Views.corner`) the shell hides it over an open drawer and over the wiki, so the game need not. What the game draws
   around the button, a stone or a plate, it hides itself.
   Under a panel that leaves the bar in sight (`Views.over` with `bar: true`, a picture of the story) the page is inert, and an UNDO of the game's own on
   it answers nothing there. Draw it once more in the panel's view, at the same place: there it goes back, and says why where it is grey.
3. **`snap.shell.back`** is true on a page he came to by going back, and on today's page after a look at an earlier one. What a game plays by itself as a page opens (a film, an arrival, a sum that counts) asks it
   and stands at its end. CSS animations that end are finished by the shell; those that run for ever are left alone.
4. **A stage that remembers.** One who is dead, gone or on the move in the game's own scenery has to come back when the scene says so, on the same page and in the
   same fight. In Last Train the train stayed dead in the fight UNDO had brought back, and its foes stood off the page.
5. **`engine.marks` and where he stands.** A fight begins where the marks say so (`coreMarks` does it). A stop is known by its place on the map: its
   fight, what that paid and the map after it are one stop (`stopOf` in `src/session/stood.ts`). A run on no map is told by the names `stood` gives; there a page that goes on from
   the one before it says `on: true`. A game that has neither marks nor names goes back to the run's start.

`GameClient.stood(obs)` names a moment in the game's own words, with one of its `glyphs` as the sign. A game on `packages/core` or `packages/run` needs none: the shell reads the turn, the fight's
name, the stop's name and its kind from the observation. On `packages/run` a fight has the name `runSaid` gives what beat him (`by`), and a stop the `name` it has in the game's map (`map` of
the layer the page lays out), else its kind's: "the shop". `GameClient.stopGlyphs(act)` gives the glyph of each kind of stop, as on the game's map of that act: a fight's or a stop's line
stands behind it. Without it a line has the glyph named as the kind is, or none.

`GameWords.turn` is the game's own word for a turn, where its page has one ("day"): the button then says "Back to day 3", its list "Day 2", and a kept run too.

`Stood.line` is all that a line of the list says of one fight or stop, where the game has better words than "before turn 3" or "before you bought anything".
`GameClient.wayBack` sizes the list for the desk and for the phone: `wide` the list, `tall` a line of it, `top` what stays free above it. `useWayBack(on)` of
`ui/UndoButton.tsx` opens the same list from a button the game draws itself.

**A game that holds the chassis's observation inside its own** (Last Train's and Delve!'s is their `inner`) has to say where it is, or the shell finds no place in it: the list
of the way back is then one line, "Now", UNDO's words name no turn and no stop, and a save keeps no fight's or stop's start for the next build. `sort: { observation: (o) => o.inner }`
on the `GameClient` says it, for this and for the shared look at the draw pile alike; a game with an observation of another shape gives `stood(obs)`.

**The words.** What stands after "before" is a step told as what was done. The shell turns the engine's name into it (`session/did.ts`): "Play Brace" is "you played Brace",
"The Tinker: Walk on" is "you walked on", and a name that begins with no verb is quoted ("you chose "A warm bed""). A game that names its steps otherwise gives `Engine.did(obs, key)`,
the step in three forms, and null for every other: Last Train's lever, Pelagic's followers, a stop on Delve!'s map. "Why did I lose?" has its words from the same place.

`GameClient.wayBack.Line` draws the lines of the list in the game's own hand: `Line` gets the `line` (its few words alone are `line.name`,
the whole of them stays what a screen reader hears), the page it leads to (`obs`) and the step taken from there (`step`), and stands in each
row in place of the sign and the words. The list's ground is your sheet's: `[data-region="way-back"]`, `[data-way]`, `[data-way-where="here"]`. Your sheet may also move the small arrow on UNDO
(`[data-way-arrow]`): a press on it, wherever it stands, opens the list. Only Skating's is `client/way-back.tsx`.

## What the save holds

The oldest state, every key since, the state 24 steps back at most, and on Regular the state in which each fight and each stop began, told by what changed since
the one before (`session/delta.ts`). The keys alone are enough for the build that wrote them; the states are for a newer one.
Measured on 24 December over one Regular run a game: Last Train's longest act has 18 of them in 27 KB (131 KB if each were whole) and its largest save is 68 KB; Delve!'s
has 5 in 10 KB and 40 KB. All games share the browser's 5 MB, a save each.

## What is recorded

- On Regular a run's lines wait in the browser until they can no longer be taken back: they go at an act's end and at the run's. The header says `free: true`.
- A run that was lost, gone back into and ended again is one run with a second end. The action after the first end says `back`: the number of the action it
  follows. `readRunLog` gives the actions that stand and the last end, and counts the ends before it in `ends`.
- The run-log service (`yard/tools/play-server`) is deployed with the site, a game by itself. One from before 2026-12-24 refuses `free`: the browser then sends the run once more without it. It takes nothing past a run's first end.
