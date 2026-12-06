# Choice trays (2026-12-06)

The owner, first game of Four Dollars: "when I play two cards why does my turn end? ... One energy cost and then my
turn is over." Snoop's scry opened the scry tray, which covered the left column and the whole hand: the other cards
vanished, one card sat beside a narrow dashed slot with an eye, the only words were "PUT IT IN YOUR WINDOW, OR DISCARD
IT", and END TURN drew its flat "off" cloth. It read as the turn ending.

## Before

- Scry: the tray covered `leftColumn` to the hand's right edge; the hand was not drawn. Gaps were unlabelled dashed
  slots (an eye on the first, a down arrow); the bin a discard glyph. Skin A drew "2 more" ink on ink (a known
  contrast finding).
- Topdeck and Exhaust: the hand stays; a paper banner over the spend clip ("PUT A CARD ON TOP OF YOUR DRAW PILE",
  "EXHAUST UP TO 2 CARDS", DONE); each card's foot a button with only a glyph and a keycap.
- END TURN during any choice: disabled, `PennantArt` state "off" (slate, flat, dashed), its reason only in a native
  `title`.
- Shots: scratchpad `choice-before/`.

## Design

1. **The hand never goes away.** The scry panel stands over the stage's lower part, above the bottom band, not over
   the hand. The hand stays drawn under an ink veil (`data-hand-veil`) that dims it and takes its presses, so no card
   can be played or dragged while the choice is open. The left column and the clip stay as they are.
2. **The choice says what it is, once, plainly.** A title and one line, tagged `data-words="prompt"`:
   - Scry: "SCRY" with "N MORE" after it while more are coming, and "Keep this card on top of your draw pile, or
     discard it." (with window cards: "...on top of your draw pile, in the place you pick, or discard it.").
     No "window": the panel names the draw pile. The total ("1 of 3") is not in the observation (`pending.remaining`
     only), so the count is what is still to come.
   - Topdeck: "PUT A CARD ON TOP OF YOUR DRAW PILE" / "You draw it next." (N cards: "...the last one first.")
   - Exhaust: "EXHAUST UP TO N CARDS" / "They are out of your deck until the case ends."
3. **Every option is a labelled control.** Scry: each place is a card-sized dashed slot reading "DRAW 1ST", "2ND",
   ... between the window's cards, and DISCARD with the discard glyph. Topdeck and Exhaust: each card's foot button
   reads "ON TOP" or "EXHAUST" beside the glyph; DONE stays.
4. **END TURN waits, it is not over.** During a choice it keeps its ready cloth (no slate, no dashes), cannot be
   pressed, and its tooltip says "Finish the choice first. Your turn goes on after it."
5. **Words.** The prompt and the controls' labels count as the prompt, as the prompt already did; the cards' names
   count as cards.

## Check

`checks.ts choice()`: on a fight screen with a pending choice, (a) every hand card is drawn and not under an opaque
panel (the point just inside its left edge is the card or the veil), (b) a `[data-choice-prompt]` with a title and a line is shown,
(c) every legal choice action's button shows a word, (d) END TURN is not drawn "off" and carries its reason as a
tooltip. The old tray fails (a), (c) and (d).

## Log
- Built as designed, with two changes found by looking at the frames:
  - The scry panel is as wide as what it holds. A panel ending part way across the stage cut whatever stood under its
    edge (Augie's plate's Block chip at 1280 by 720, the Pier Nine water chip at 1440): it read as a stray control. The
    stage behind the panel is now a step darker (`data-scry-scrim`, ink at 45%), so what the panel stands over reads as
    behind it. A full-width band was tried and was heavy: one dark strip over every plate with most of it empty.
  - The veil covers each hand card's own rect too (a card's cost disc stands above the hand row).
- `checks.ts choice()` on the old UI (src files checked out from HEAD for the run, then restored): every scry frame
  failed with "hand card X is covered (by <div in scry-tray>)", "shows no prompt", "the button for scryPlace:0 shows no
  word"; topdeck and Exhaust with "shows no prompt", "the button for chooseCard:N shows no word" and "END TURN is drawn as
  the off cloth".
- The contrast check read an SVG text's inherited `color`, not its fill: with the left column no longer under the tray,
  the energy burst's lone "1" at 1280 by 720 measured 2.38 to 1 (the same failure the base shows on the Exhaust frame
  `run/newcomer/regular/1056045/244@1280x720`). An outlined SVG numeral is now measured fill against outline (red on
  paper).
- The known skin A finding ("2 more to reveal" ink on ink) is gone with the tray's new count.
- Client frames added: `ex/scry-and-the-window@2` (a card already on top), `ex/client-topdeck@end`,
  `ex/client-exhaust@end`. `gfx/input/choices.spec.ts` answers each choice by its labelled controls.
- Shots: scratchpad `choice-after/`.
- Full `pnpm gfx` failed one frame the base fails too: `run/expert/regular/1056031/835` (Under Crown Hill beat 4, the
  Landlord's chips in the reverse shot). It is known.ts's Landlord finding, recorded against `.../823`; the frames were
  re-recorded and the state moved to 835, so the three `where`s now name 835. Its skin A arrival "0" (2.52 to 1) joins
  the known skin A arrival-chip finding.
