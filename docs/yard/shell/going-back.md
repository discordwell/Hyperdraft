# Going back

The owner, 2026-12-24: "I would like undo to be *much* more generous in regular mode, basically all the way up to the last act
boss! It should also let you undo shopping decisions and choices when you haven't moved on yet".

## What the player gets

| | On Regular | On Hard |
| --- | --- | --- |
| UNDO goes back over | everything: plays, draws, the foes' turns, whole fights, rewards, shops, events, the map, and a run just lost | plays, and what was chosen at a stop, until he moves on |
| It stops at | the act's start: the moment after the last act's boss fell | the first step that showed something nobody could have known |
| The button | stands on every page of a run, grey only at the act's start, where its words say why | is there while something can go back, or forward again |

- **One press is one step.** The button's words say where it leads: "Back to turn 3: before you played Brace."
- **Held for a third of a second, right-clicked, or pressed on its small arrow, it opens the way back**: on Regular a line for each turn of this
  fight, and for each fight and stop before it. Pointing at a line shows the page as it stood there. A press goes there, and the list stays, so he can look and go on, back or forward again. On Hard it has a line for each step. Under the last line stands why it ends there.
- **Forward again** by the same list, Ctrl+Shift+Z, Command+Shift+Z or Ctrl+Y, until he does something else.
- **The luck stays the same.** The same play after going back draws the same cards.
- **A lost run goes on.** UNDO on its last page leads back into the fight, and the run is a run again: its save, its wins in a row, its record.
- **A page he comes back to stands finished.** No film, no card flying in, no counting, no sting.
- The save keeps all of it over a reload.
- **A newer build of the game keeps the way.** Where a step leads to another page than it did on the build the run was played on, the fight or the stop that step was in is gone over in one press, to where it began, and forward again the same. What differs and shows on no page costs nothing of the way; whoever then plays a step he had not taken there may have other luck.
- **Why it ends there is said only where it is so**: "the last boss stays beaten" after a boss, "the game has changed since" where a newer build could keep no more of it.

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
5. **`engine.marks` with `act: true`** on the fight that ends an act: `coreMarks` does it. Without it Regular goes back to the run's start.

`GameClient.stood(obs)` names a moment in the game's own words, with one of its `glyphs` as the sign. A game on `packages/core` needs none: the shell reads the turn, the fight's
name, the stop's name and its kind from the observation. `GameClient.stopGlyphs(act)` gives the glyph of each kind of stop, as on the game's map of that act: a fight's or a stop's line
stands behind it. Without it a line has the glyph named as the kind is, or none.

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
