# T7 r1 p0: unit-8-words

The unit "words" of the architect's plan (`run/results/T7/r1/p0/architect.md`), in the graphics lane, uncommitted.
`client/` is `yard/games/only-skating/client/`.

## What is done

- **`client/index.tsx`**: the client's wiring and its `words`.
  - Wired as `shape.tsx`'s table says: `engine`, `slice`, `art` and `stage`, `skins`, `glyphs`, `cues`, `facts` and
    `frames`, `viewsOf(DRESS)`, and `gestures` from `client/gestures.tsx` (the fight unit's file). `Shape` comes from
    `shape.tsx`. Audio stays `null`.
  - The title and the hook are the manifest's, through the build's env. Outside a build the id and title read
    `only-skating`.
  - Drawers are "Deck" and "Map". The plate's shield is "Block": "A hit takes Block before it takes health."
  - `keywordsOf(game)` exports the keywords, with every number read from the pack's tuning: the line's closing-in, the
    spot's bonus, the spin multipliers, the 720's half turns, Winded's cards, the breath switch and the let-off rule.
    The keys are line, trick, land, landing, ridden, riding, spin, half turn, unwind, flip, grind, grab, bail, bailed,
    Block, Rattle, Slow, debt, gift, Bailiff and Exhaust. Rattle and Slow use the pack's status notes. Each key is a
    word that a card at some tier, a board part or a gift's line says.
  - `kinds`: `attack` and `trick` say "It is a trick: played, it joins your line and hits nothing until the line
    lands.". `skill` says "It is not a trick: it does what it says when played.". `junk` says "It takes a place in
    your hand, and nothing plays it.".
- **`client/hard.ts`**: HARD's tooltip reads every Hard field of the pack (a foe's health or hit, waves, steps, heals)
  and names the pack's junk card. This pack's Hard changes no fight and no heal. It only puts the Pebble in the deck,
  so the tooltip says "You start with a Pebble in your deck. It does nothing and never leaves." The template said
  "Harder fights.", which is untrue here (the defect; its regression test is below).
- **`client/credits.ts`**: `creditsOf` builds the credits from the bible's `credits/` strings. Each string is used as
  written, with protocol `creditOf`'s share-alike words added where its licence asks for them, and with its web page.
  The bible names no source and the game has no audio table, so `CREDITS` is empty and there is no credits page
  (`page.credits-shown` passes having nothing to credit). The audio stage adds its beds here when it writes
  `yard/games/only-skating/audio/table.ts`.
- **`client/dress.tsx`**: `DRESS` is null (decision 8), with `Model` from `shape.tsx`.
- **`client/intro.ts`, `client/audio.ts`**: the template's, unchanged. The intro reads the pack's three pictured
  screens, and `bedAt` reads the pack.
- **`client/test/words.test.tsx`**: 12 tests, all passing.
  - Every keyword is said by some card at a tier, a part or a gift's line.
  - A capitalised keyword never marks the same word used in another sense (a planted Hold is caught).
  - The keywords' numbers follow a tuned pack.
  - Every card type the pack deals has a kind line, and a card is an attack exactly when its words begin "+N to the
    line".
  - **Regression**: HARD names the Pebble and says no harder fight or less healing. The test checks this against the
    engine: `initialRun`'s deck on both difficulties, `enemyMaxHp` and `effectiveCase` for every foe and fight. The
    template's `hardLine` fails it: it returns "Harder fights.". A pack whose Hard has harder fights or less healing
    gets those words.
  - The credits hold one line for each of the bible's `credits/` strings, and a planted share-alike line gets the
    alike words.
  - No string here holds a word of `docs/yard/only-skating/words/VOICE.md`'s list, except inside a name (harness
    `periodWordsIn`), and none holds a rule id or a workshop word.

**Loop.** Running `tsc` on the client and on its tests gives one error in my files:
`index.tsx: Cannot find module './gestures.tsx'`. That file is the fight unit's and is not written yet. Vitest ran the
words test in my scratch with `./gestures.tsx` aliased to a stub, and all 12 tests pass.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Keywords are only the terms that the text RulesText draws says: the cards at each tier, the parts, and the gifts' lines (the offer unit draws them with `RulesText`). Her marks (Grabbed, Roped, Whistled, Winded), the sand, a seized trick, "720", "ride on" and the five gift names are not keywords. | The architect's full list | The shell marks a keyword in rules text alone (`packages/shell/src/ui/card/keywords.ts`, used by `Card.tsx` and `Offer.tsx`), so a key that no such text says is never shown. The marks are explained by their own chips. "720" is explained in "half turn" and "debt", and the gift names in "gift". | Add the entry in `keywordsOf` |
| 2 | "Hold" is not a keyword. "grab" and "bail" say what Hold does. | Add Hold anyway | Keywords match in any case, so Hold would also mark "the gods you hold" (Owe It, Cracked Deck) and "the line holds" (Wind Up). The test catches this with a planted Hold. | Add Hold once ask `T7-hold-word` rewords those cards |
| 3 | HARD says only what this pack's Hard does: the Pebble | The template's "Harder fights." | The engine: the same foes, fights and heals on both difficulties | `client/hard.ts` |
| 4 | Each word form a text uses has its own key (land/landing, ridden/riding, bail/bailed), with one meaning shared by each pair | One key per term | The shell matches a key and a plural s, and no other ending | Drop a key in `keywordsOf` |
| 5 | The `kinds` line for `attack` calls it a trick. A `trick` kind is given too. | The template's "Played to hit a foe." | In this pack every attack card joins the line and hits nothing when played (the test holds this). `table.tsx` `faceOf` shows the card's type as its tag. | `kinds` in `index.tsx` |

## For the other units and the integrator

- **The fight unit**: `index.tsx` imports `gestures` from `client/gestures.tsx`, typed `Gestures<Shape>`. On a trick,
  `faceOf`'s `kind` (the card's type) shows "attack". In this game a trick deals nothing when played, so its tag
  could say "trick". `kinds` has a line for either word.
- **The integrator**: once `gestures.tsx` lands, run `node_modules/.bin/vitest run --config
  games/only-skating/client/vitest.config.ts test/words.test.tsx`. No change to `shape.tsx` is asked.

## Asks filed

- `T7-hold-word` (to gameplay): reword "holds" and "you hold" in Wind Up, Cracked Deck and Owe It's reader
  (`yard/games/only-skating/mechanics/line/words.ts`, `mechanics/types.ts`). After that, Hold can be a keyword.
- `T7-hard-junk` (to harness): the template's `hardLine` (`yard/harness/scaffold/client/hard.ts`) says "Harder
  fights." without reading the fights, and never names the junk card that core adds on Hard. The fix is here; the next
  game's copy still has the defect.

## Late notes

I read them at the start, at each note and before finishing: 53 rows (LN257 to LN373), none added. The result lists
each one.

## Open

- Hold is not a keyword until `T7-hold-word` is answered.
- The template's HARD line stays wrong for the next game until `T7-hard-junk` is answered.

## Left

- `client/index.tsx` typechecks only once the fight unit's `client/gestures.tsx` exists.
- The words test runs from the client's own config after that file lands. I ran it in scratch with a stub.
- The cold read, the gate and the drawing loops belong to the integrator.
