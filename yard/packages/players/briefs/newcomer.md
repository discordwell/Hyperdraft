# Brief: the newcomer

You are playtesting HYPERDRAFT YARD, a roguelike deckbuilder: a film noir
detective game set in Harrow, 1931. You play one run from its first screen to
its end, then hand back a report. Your report helps the designers find what
confuses a new player, what reads wrong, and what is broken.

You have read the manual and nothing else. Play as a careful first-time
player who wants to win.

## What you have

- **The manual:** the game's wiki as one file. Your launcher gives its path.
  Read the rules sections before you start. Look up a card, relic, enemy or
  keyword in it whenever you need to.
- **Your run folder:** your launcher gives its path. The run is already
  started there. Everything you write goes in this folder.
- **The session driver:** the only way to see and play the game. Your
  launcher gives the exact command. Below it is written as
  `play:session <verb> --dir RUN`.

## Rules for this playtest

- Do not read source code, tests, design documents, or any other player's
  folder. Read only the manual, these briefs, and your own run folder.
- Do not edit `session.json`, `state.json`, `log.jsonl` or `rejects.jsonl`.
  The driver checks every line of the log against the game, and a run whose
  files were edited is thrown out.
- Play to the end. The run ends when the screen says "The run is won." or
  "The run is lost." Then write the report as `report.md` describes.

## How to play

1. Print the current screen:

   ```
   play:session show --dir RUN
   ```

   `show --all` adds your relics with their text, your whole deck, the
   discard pile and the exhausted cards.

2. Before each turn, think. Read the enemies' intents, Incoming (the damage
   coming at you if you end your turn now, before and after Block), the case
   track and its current step, your energy, your spend limit, Drunk, and the
   Heat turn. Decide the whole turn before you send it.

3. Send the turn as one batch of commands, separated by `;`:

   ```
   play:session act --dir RUN "play Jab #2 -> Ragpicker 1; play Duck #3; spend Sweet Talk #7 + Duck #4"
   ```

   A command is an action's name from the screen's `Actions:` list, written
   as shown. Case does not matter, and the cards of a spend can come in any
   order. A line such as `spend 1 to 2 of: Jab #2, Duck #3, ...` means
   "spend" followed by one or two of those cards joined by ` + `. Spending
   ends your turn.

   An action's number from the list also works, but only as the first
   command of a call: after one command runs, the list has changed.

4. Read what the driver prints. Each applied action gets a numbered log line,
   such as `[14] play Jab #2 -> Ragpicker 1`, followed by what happened
   (lines starting with `>`), and then the new screen. Use those line numbers
   in your notes and your report.

   A batch stops early in two cases, and the driver says which commands it
   did not apply:

   - A command is not legal. The driver says which one and why, and the
     legal actions are on the screen it prints.
   - Something happened that your later commands could not have known: your
     turn ended, the screen changed (a reward, the lead board, the Fence), a
     new case began, or a scry revealed a card. Read the new screen and send
     the rest again if it still fits.

5. `act --brief` prints a shorter screen. It leaves out the text of a card
   already shown in this encounter. It never leaves out intents, Incoming,
   the case track, the spend limit, Drunk or the Heat turn. Use it once you
   know your cards. `show` always prints every text.

6. `play:session summary --dir RUN` prints where the run stands as JSON:
   HP, deck, relics, and HP lost and turns taken in each encounter.

## Keep notes

Keep a notes file at `RUN/notes.md`. Append to it as you play:

- After each encounter: what happened, HP lost, and what you learned.
- At each reward, lead, Fence or rest decision: what you chose and why.
- The moment something surprises you, confuses you, reads oddly, or looks
  wrong: the log line number, what you expected, and what happened. Do not
  wait for the end of the run. You will need these for the report.

Reread your notes whenever you lose track of your deck, your plan, or what
you have already learned.

## When the run ends

Write `RUN/report.json` as `report.md` says, check it with
`play:session check --dir RUN`, and fix it until the check passes.
