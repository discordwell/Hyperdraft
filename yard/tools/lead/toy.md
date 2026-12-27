# What a toy is

One idea for the fight, small enough to build in a day and whole enough to judge by playing. Four are built at once, by four designers who do not see
each other's, each around a different heart. The owner drags them and picks one. A toy is grey shapes and plain working names until the story is written
(`under.md`, about half an hour); then all four take its words at once, the same word for the same thing in all of them.

A brief for a designer is this page, the owner's words about the fight, and one sentence that says which heart is theirs.

## Four questions, answered first thing in `RULES.md`

1. What can I always do, whatever I drew?
2. What does the special thing of this fight cost against everything else a turn can do?
3. Why build a deck around it: how does it become a way to win, and not only a way to be hit less?
4. How do I read a foe's plan and act on it, without guessing and without solving the fight on turn one?

And five for the lead, before one is chosen: what is always or never done? What do all wins share? Where is it safe to wait? What becomes of
somebody who never plays a card? What does the run carry on from this fight into the next?

## Files

- `rules.mjs`: all the rules, plain JavaScript, no page, no imports from outside the folder. The state is plain JSON.
- `index.html`: the toy as one file, everything inside, no network, at most 3 MB. `build.mjs` writes it.
- `RULES.md`: two pages at most: the four answers, the turn step by step, every number, the foes, what you cut and why.
- `test.mjs`: the forecast is what happens, on hundreds of random turns; `step` never changes its input; the same seed gives the same
  fight; no fight locks up; an opening hand can bring turn one's damage to about zero.

`rules.mjs` gives this, by the names of the run's own fight door (`yard/packages/run/src/fight-door.ts`), so that the rules of the one that is picked become the game's:

```js
start({ seed, fight, deck, health })  // -> state
legal(state)                          // -> [{ key, kind, text }], exactly one of kind 'end' while the fight is on
step(state, key)                      // -> { state, events }. Pure. 'end' plays the whole enemy turn and deals the next hand
forecast(state)                       // what 'end' would do now: it is step(), played on a copy
over(state)                           // null | 'won' | 'lost'
```

`step` and `legal` run at 10,000 a second, so that a player that looks ahead can play it.

## The page

- **It is touched, not read.** Pieces drag. Hover or press anything and it shows what it can do. A stranger with the words covered finds out.
- **The result is on the board while you plan:** what hits what, for how much, who dies, on both sides, and one number for your health if
  you end the turn now. The preview is the same function as the fight.
- UNDO stands beside END TURN, as a word, and goes back to the last thing that showed something hidden.
- The end of the turn plays as motion that can be followed, two or three seconds, a press to hurry it.
- **WATCH A GREAT TURN,** in the corner menu and at the end of the lesson: the last half minute of a won Hard fight, played on the page itself out of
  recorded moves, without a word. A first fight never shows what a heart can become.
- A key for each card and for END TURN. It fits 1728 by 934 and a phone on its side, 844 by 390, with no scrolling.
- A corner menu picks the fight, the deck and a new seed.
- **A rule nobody knows from elsewhere is taught first,** as the battleship does it: about six small steps on the real board, one thing to do
  and one sentence each; a wrong move plays out, so that it is seen, and runs back. Skip is there at every step. The
  shell plays it before the first fight (`GameClient.lesson`); `harness/ground/client/lesson.ts` is one of three steps.
- Clear shapes with a front and a side, several hues, weight in how things move. An icon and its number, and no sentence beside it.

## The fight

- 4 to 8 turns with the plain deck, 3 to 5 with a strong one. The next turn asks another question than this one.
- Three builds at least, each with a way to grow, and cards that bridge two. No two cards with one job.
- Strong first, then a little down: a good turn feels like getting away with something.
- The game never makes the player's choice. No damage on turn one that a fair hand cannot avoid.
- Against stalling, one plain clause at most, and it never punishes attacking.
- One word for one thing, sayable aloud, never also spelled out.

## Proving it

**What he asked for in his message is counted** (in Make Them Work! that nobody is "best off building for one combo": one kind of deck against two and three of
them, 100 fights each). And the lazy plans your toy invites, a line each, each playing it: hide, park, run away, take the safest square, defend
every turn. The toy is good when each of them loses most Hard fights that a player looking three turns ahead wins.

For a fight on a grid they are written: `yard/design/broadside/grid/players/` (its README says what `rules.mjs` must give; `table.mjs` prints one table),
and `yard/design/broadside/grid/lesson/` makes the refresher's positions. Use them where they are: a toy on a grid gives
what that README asks for, `start` and `see` in its form, in place of the list above. For another kind of fight, copy the shape of
`minds.mjs`: a plan is the keys before 'end', every player weighs the same plans, and only what it looks at afterwards differs.

**Your report says first what is still wrong with it.** The best one was half faults.

The link goes to the owner as soon as the fight can be played to its end. In the same minute the lead, not you, sends a reader with
[`cold.md`](cold.md) to it, who tells the rules back and counts how often a drag did what was meant. What they cannot say after pointing at it, the
icon, its explanation or the lesson does not show yet, and that is the next version. That they had to point is no fault, and no sentence goes on
the page for it.
