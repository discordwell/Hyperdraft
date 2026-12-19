# T7 r10 p0: unit-10-words (words)

The words unit of T7 round 10 for `beast`, to the architect's contract (`run/results/T7/r10/p0/architect.md`, "words").
Lane: graphics. Paths are from the lane's `yard/` folder. The work is uncommitted in the lane, for the integrator.

## What was done

- **`games/beast/client/index.tsx`**: the client's wiring and its `words`, round 1's shape (beast-v0.5) on the cage.
  - Wiring: `gestures` from `gestures.tsx` (the fight unit's), the rest as `shape.tsx`'s export table says. `audio` stays
    null: the beds are G5's (LN202). The id and title fall back to `beast` outside a build.
  - `keywords`: the terms the cards' and the trophies' words say, each a tooltip away (the shell marks keywords on a
    card's text and an offered trophy's words, and nowhere else): Frighten, Fright, nerve, panic, push, bar, cage,
    door, cell, loose, class, Loud, Quiet, big noise, Hype, Block, Cornered, Spooked, Starstruck, prize, status, prize
    money, Used up, dare and forfeit. Each line says what raises the count and what it does for him (LN172, LN174;
    synthesis 2.9). Every number comes from the rules: the door's price and the big noise's floor from `cageTuning`,
    Cornered's share from `cornerBps`, Starstruck's from `STARSTRUCK_BPS`, a cell's pay from `cellPay`, and Spooked's
    and a prize's lines from the cage's own `MARKS`. Hype's line is round 1's, which the owner understood (LN175).
  - `kinds` by the face's kind word (the fight unit's `KIND_WORD`: scare, skill, junk): a scare is aimed at one loose
    thing, a skill at none (LN160). The template's lines ("Played to hit a foe.") were another game's.
  - `block`: the shield's word and line, which now says a held door goes past Block (2.6).
  - `credits` and `hard` (LN230).
- **`games/beast/client/credits.ts`**: the Story part of the credits page (B5.26-licence, LN12 (2), LN356; asks T1-credits,
  T2-credit-3125):
  - one line for the setting: the SCP Wiki and its authors, CC BY-SA 3.0, linking the licence's page;
  - each of the bible's `credits/` strings as written, read from `bible/story.ts` (today `credits/entries/scp-3125`),
    with "What the game makes from it is shared under the same licence." on a share-alike line, linking the entry's
    page on the wiki;
  - "The SCP Wiki and its authors have not endorsed this game." (research/licence.md section 5).
  The frames unit's `facts.tsx` already scripts the `title-credits` frame once `CREDITS` is not empty.
- **`games/beast/client/hard.ts`**: the template's `hardLine`, said exactly for this pack: "Harder fights, less healing
  after a boss, and a card in your deck that can't be played." Beast heals after a boss alone, less on Hard, and core
  deals the Hard deck its junk card (ask T7-junk-words).
- **`games/beast/client/intro.ts`**: round 1's three screens kept word for word as the fallback until the pack has an
  intro (LN192: the story stands as built), with round 1's notes on each screen. The call is told once, as the third
  picture (LN119).
- **`games/beast/client/audio.ts`**: the template's, unchanged (no sound in the slice).
- **`games/beast/client/test/words.test.tsx`** (new; round 1's, less the pen) and **`test/tips.test.tsx`** (the
  template's, plus a test that every card's kind tag says what its kind means).

## Tests

- `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/tips.test.tsx test/words.test.tsx`:
  2 files, 20 of 20 pass, on the lane as the other units left it at the end of this unit.
- `tsc -p games/beast/client` and `tsc -p games/beast/client/test`: no error in this unit's files.
- With the template's `credits.ts`, `kinds` and `hard.ts` put back, 6 of the 20 fail (the three credits tests, the two
  kinds tests, the hard line); the files were restored after.

Regression tests for the defects this unit mended:

- the credits page was empty while the bible names a source: "the credits ... holds each of the bible's credit lines"
  fails on the template's empty list, and the share-alike and licence-page tests on a line copied as written;
- the kind tag drew no tooltip on a scare and a misleading one elsewhere: `tips.test.tsx` "every card's kind tag says
  what its kind means" fails on the template's `kinds`;
- the hard line said "less healing after them" and nothing of the junk card: "the hard setting's line";
- the keywords were the template's (Exposed, Grit, Shaken, Bleeding): "marks every keyword on some card's or trophy's
  words" and "marks every term the chassis capitalises".

## Kept, and why

- Round 1's intro, word for word: the story stands as built (LN192), and the pack's own intro is not on the trunk.
- Round 1's `words` shape (exported, `block`, keywords by the cards' terms, kinds by the face's word): the owner played
  it, and only the pen's terms (pen, door switch, day, rattle, pot, Exhaust) went with the pen.
- Round 1's test that a card's name is four words at most is not carried: the cage's cards brought back two names of
  five words, which this unit cannot rename (ask T7-name-five).

## Asks filed

- **T7-intro-lines** (to gameplay): the gameplay lane's `content/intro.ts` gives screens of three and four lines; the
  shell and `screen.intro-pictured` ask a line or two. On that merge, `words.test.tsx` "each a line or two" fails
  until it is mended.
- **T7-name-five** (to gameplay): "Never Seen Anything Like It" and "A Prize Nobody Asked For" are five words, a block
  of five at rest on the fight screen when drawn whole (`screen.words-at-rest-fight`); round 1 renamed the first.

## Not in this unit's paths

- `rarityRoom` (LN230) is `Skin.card.rarityRoom`, in `skin.tsx`: the look unit's.
- `DressItem.tip` on the bar's counts (LN230) is the dress unit's; `data-tip-clear` on the counts a card changes is the
  cage unit's.
- A term only a plate says (a class's name, Hiding, a thing's push on its plate) is the cage unit's tooltip, which no
  keyword reaches. Safe, Euclid and Keter are on the voice page's period list; a plate that says them is a word on the
  game's own tooltip, and the cold read will ask about it.
- T1-credits and T2-credit-3125 are met by `credits.ts`; the integrator answers them (the architect's plan).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Keywords only for terms a card or trophy says | The architect's list, with Hiding, Safe, Euclid and Keter | The shell marks keywords on card text and trophy offers alone (`ui/card/keywords.ts`, `ui/Offer.tsx`); no card or trophy says those four, so their lines would never be read | Add them to `words.keywords` |
| The hard line names the junk card and says "after a boss" | The template's "Harder fights, and less healing after them." | Economy: `healAfterCase` 0 on both, `bossHealMissing` 10000 against 7500; core adds `hardJunk` to every Hard deck | Pass the template's `hardLine` |
| The credits link the SCP Wiki's page for an entry and the licence's page | No links | research/licence.md section 5 asks for the licence's link; the shell draws a line's page as "Its page" | Set `page: null` in `credits.ts` |

## Late notes

Read at the start, at each append to the notes and before finishing: 115 rows, LN6 to LN383, unchanged. Taken here:
LN230 (credits, hard), LN356 (the share-alike sentence; "Used up" as a keyword), LN119 (the call once, with a test),
LN160 (kinds, with a test on every kind tag), LN175 (Hype's line as built), LN172 and LN174 (each keyword says what
raises it and what it does), LN171, LN181, LN173 and LN182 (no day, rattle or pot term left), LN12 and LN198 (the
belongs test; the SCP-3125 credit), LN192 (the intro as built). The rest are placed at another stage or another unit's
part of this one; the result lists each.

## Done and open

Done: the client's words on the cage, the credits, the hard line, the intro kept, the two tests, two asks filed.

Open:

- When the gameplay lane's `content/intro.ts` merges, the client draws its intro, and `words.test.tsx` fails "each a
  line or two" until ask T7-intro-lines is answered.
- Two card names of five words may fail `screen.words-at-rest-fight` on the integrator's build (ask T7-name-five).
- The cold read (`words.cold-read-list`) has not read these words: it is the integrator's, last.

Left:

- `rarityRoom` (the look unit), the bar counts' tips (the dress unit) and `data-tip-clear` (the cage unit), from LN230.
- Answering T1-credits and T2-credit-3125 (the integrator).
