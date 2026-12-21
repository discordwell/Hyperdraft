# W1 r1 p1 looker-rules: delve's wiki against the rules and the owner's rows

Lens: does the built wiki do what the brief and the owner's rows say. I fixed nothing and changed no file in the lane.

## What I read

- The site, built from the words lane at its head (`39eac48e9c`, with the stage's uncommitted `yard/games/delve/wiki/` and
  `game.json`): in the lane's `yard/` folder, `pnpm wiki:build --game delve --out <a folder>`. 13 of 13 own checks ok,
  313 pages, 46,925 links. Every page below is named from the site's root.
- The game's data, where a page states a fact: `yard/games/delve/content/`, `yard/games/delve/mechanics/`,
  `yard/games/delve/client/`, `yard/games/delve/wiki/`.
- The generator, where a finding's cause sits there: `yard/packages/wiki/src/`.

The build's own checks pass; each finding below is something they do not catch.

## Findings, worst first

**F1 (3). "reaches" opens the Reach keyword where it means something else.** `yard/games/delve/wiki/terms.ts` gives the
term `reach` the forms `reach` and `reaches`, so every "reaches" links to Reach ("A hit that reaches passes Wren's
walls"). 123 links say "reaches". About 64 are "the Work reaches it" and about 30 are "the fight's noise reaches a
multiple of 3". Both senses are on the quick start (items 4 and 8), in the glossary (fire, Stays on its block, noise, the
dark hears you), in rules 5 and 30, and on every card that stays on its block. Only the foes' "(reaches past your
walls)" uses the keyword's own sense. To see it, hover "reaches" in `differ.html`, item 4 "Things that stand". Rows:
LN450 (a rule term's root means one thing), LN473 (the popout explains the word cleanly), L103.

**F2 (3). The example pages are written in the workshop's notation.** 50 of the 52 example pages show at least one of
these:
- the raw end-turn payload, "End the turn with {PickA}@0,{Cairn}@1,{PickB}@2,{BraceA}@3." (42 pages);
- "#1 on 1" (22 pages);
- test labels as names: "W1 picks “Bite 8”", "Now M has 378 health", "WolfB", "EelC" (15 pages);
- a check line that says only "Now" and nothing after it (20 pages);
- the setup line "Regular. 70 health, 0 gold.", where Regular is the difficulty and is also an enemy's role.

`examples/stands.html` says "Now Your exhausted cards: Cairn." while the Cairn stands on block 2. That is untrue in the
game's words, and LN40 asked that the chassis's Exhausted count not be said of standing things. `examples/used-up.html`
says "exhausted" for a card the game calls used up. Causes:
- `yard/packages/wiki/src/examples.ts` `actionText` prints an endTurn payload as it is;
- a module check with no words prints an empty "Now", and delve gives no `exampleWords`;
- the used-up pile's name falls back to "Your exhausted cards" because delve sets no `exhaust` word;
- the labels are the examples' own (`yard/games/delve/examples/`).

Rows: LN34, WORDS.md rules 4 and 7, and the brief ("plain sentences ... nothing from the workshop"; "the examples ...
shown where their rule is stated").

**F3 (2). "Guard is this game's Block" links Block to the course's block.** On the quick start (`differ.html`, "The
basics") the genre's word Block opens the term `block`, "A place on the course". A genre reader is told that Guard is a
place on the row. Rows: LN450, L103.

**F4 (2). 44 card pages lead with a stock picture the game never shows for those cards.** The wiki draws every
`card/<id>` key with the client's `art.standIn`. For a card with no recipe in `yard/games/delve/client/skin/cards.ts`,
`vignette` falls back to `["fell","ore"]`: one ore-on-the-meadow picture, byte for byte the same for all 44. The game
itself draws no picture for them: `client/art.tsx` `cardArt` returns null unless `illustrated(card)`, and the face shows
the card's window glyph (`client/table.tsx` face `art`/`glyph`). The 44 include Drive Home, Read the Grain, Swing
Through, Muffle, Hush, Counting Stones and Rubble. The picture shows on their pages, in the all-cards page, in the
galleries, and as two of the four Cards tiles on the front page (`card.delve_readstones`, `card.delve_gap`). wiki.pages
counts only the client's "missing" box, so it passes. Cause: `yard/packages/wiki/src/pictures.ts` draws every key and
does not ask the client's `cardArt`. Rows: L101, L104, LN491.

**F5 (2). Rules 9 and 10 say the Fold counts itself; the engine does not.** Rule 10 says "each wall, the Fold among
them ... gains the Fold's own size once for each step of the walls standing, counted from the second: nothing with one,
1 with two, 3 with three and 6 with four". Rule 9 says Raise the Fold counts "the walls standing from the second". The
engine counts every wall standing except a Fold (`yard/games/delve/mechanics/course/standing.ts` `foldCounted`). Two
examples show it:
- `examples/fold-two.html`: four walls stand (two Folds and two Drystone Walls), and each wall gains one step (18 = 5 + 8
  + 5). By the rule it would gain three.
- `examples/fold-strike.html`: four walls stand, and each gains three steps (20), not six.

The card's own words ("with two other walls") agree with the engine. The rules page, the manual and the rule's
tooltip do not. The rule text is the course module's (`mechanics/course/index.ts`, gameplay). Row: LN4001.

**F6 (2). Two figures are stated nowhere: a snap's size and the caves' Ravenous.**
- The glossary says a foe "snaps back at Wren at once for its number", and no page gives the number. It is 6 for the
  Starving Wolf, Den Mother and The Great Tor (`content/foes.ts`, `content/act1/foes.ts` `snaps`).
- Ravenous says "each point adds 1 to every hit it makes", and rule 25 says "each of its hits deals more". Neither says
  that an unlit night thing in the caves holds 3 points (`mechanics/course/tuning.ts` `ravenous: 3`).

Only the example narration shows 6 and 3. wiki.term-figures checks the figures a term gives, so it cannot see one that
is missing. Rows: LN4001, L51.

**F7 (2). Enemy pages leave out the foe's own mechanics.** No enemy page says that the foe snaps. Three foes do:
`enemies/delve-wolf.html`, `delve-dam.html`, `delve-tor.html`. No page says that its foe is a night thing, which decides
whether it shies on the meadow and turns Ravenous in the caves (14 foes). Those facts are only in the glossary's lists.
Rows: L51, and the brief's "a page for every ... enemy".

**F8 (2). The glossary says Den Mother gains Rise; she gives it to the wolves.** Rise: "...Den Mother... gain Rise by
their own moves." Her Snarl puts 2 Rise on every Starving Wolf and none on herself (`content/act1/foes.ts` `riseOn(2,
WOLF)`). Her own page says so; the glossary does not. Cause: `yard/packages/wiki/src/roles.ts` `makerLines` says every
foe whose move gives a status on the foes' side "gains it by its own moves". Row: LN4001 ("giving it to whom").

**F9 (2). No page says what the noise wakes.** Rule 31 says "one thing of the place comes in". The thing is set per
fight:
- the meadow sends a Starving Wolf (`content/act1/index.ts` `SENDS`);
- in the caves each fight sends a Lake Eel or a Crawler (`content/act2/fights.ts` `sends`);
- the Old Country sends a Stone Hound, and the King's fight a Hall Miner (`content/act3/fights.ts` `HALL_SENDS`).

No fight page, enemy page, rule or term says which. The quick start names "Noise brings more" as one of the game's
nine differences. Rows: L51, L84.

**F10 (2). The run between fights has no pages.** The quick start says "Each act is a map of stops: Fights, Hard
fights, Events, Rests, and the Trader". None of these has a page:
- the eleven events (`content/events.ts`), each with its choices, prices and gambles with odds;
- what a Rest does;
- the Trader's stock and prices (`content/index.ts` `fence`);
- a reward's rarity odds by fight kind and the rare's rising chance (`offerOdds`, `rarePity`).

The generator has no page kind for a map's stops. Rows: L51 (exact mechanics), L54 (odds), and the brief's "a page for
every ... encounter".

**F11 (2). The starter page does not say where the starter's cards stand against the others (L112).** It lists the ten
cards at stone and says a reward never offers a starter card. It does not say at what tier offered cards arrive: stone
in Act 1, and in Acts 2 and 3 half at the act's own metal and half one tier below (`content/index.ts`
`offerTierByAct`). No other page says it either. Rows: L112, LN439/LN440 (as the game now plays).

**F12 (2). The King's intents leave out what he does unless a kit piece stops it.**
- On `enemies/delve-stowe.html` and the King's fight page, Call the Rows shows one chip, Rise 4. Its two blows of 19 and
  the Hall Miner it calls are missing.
- Call a Miner shows Hit 14 and no call.

Cause: `yard/packages/wiki/src/intents.ts` `chipsOf` reads an `if` op's `then` branch only. The King's kit parts are
`{ if: holds(piece), then: [], else: <the parts> }` (`content/act3/foes.ts`). His "What it does" is also one sentence of
173 words. Rows: L51, LN34 (plain sentences).

**F13 (2). Workshop words in the rules.**
- Rule 9 opens "Each scaler counts its own kind". "Scaler" is the design documents' word, and no page defines it.
- Rules 9 and 10 and their examples count "each step of the Cairns standing" and "each step of the walls standing"
  without saying what a step is.
- Rule 1 reads "Work fires the course once", with no "The".

The text is the course module's (`mechanics/course/index.ts`), shown on `rules/the-course.html`, in the manual and in
tooltips. Rows: LN34, WORDS.md rules 3, 4 and 7.

**F14 (2). The King's kit is a page called "Flags".** `flags.html` names the four pieces "Flags", with lines "Set by
winning ..." and, in examples, "Flags set: ...". "Flag" is the engine's word. The page says it lists "what sets each
one and what it changes". The horn's entry ("You have the King's horn.") and the bucket's do not say what they change.
The fights page links "Flags". Rows: LN34 (nothing from the workshop), LN481 (each item with its name and what it does).

**F15 (1). Glossary links inside names.**
- In `examples/harder-pay.html` the foe The Thaw, written "Thaw", opens rime.
- The Standing Stone's move "Face In" opens the seam's face.
- The Great Digger's move "Dig Under" opens dig.

Cause: the forms in `yard/games/delve/wiki/terms.ts` ("thaws?", "face", "dig") match inside names. Row: L103.

**F16 (1). "Work" has a second meaning on the examples page.** The examples index opens "Fights played move by move,
... each showing a few rules at work." (`yard/packages/wiki/src/pack.ts` line 154). Delve's examples are played Work by
Work. Rows: LN449, LN450.

**F17 (1). Names and words the wiki never explains.**
- "Keld" in rules 16 and 17 and in examples ("Keld raises one card"), who is on no page.
- "the first morning's" in rule 19, which the starter page calls only "Before the first fight".
- "a set-down light" in rule 24.

Rows: LN34, WORDS.md rule 3.

**F18 (1). Two mechanics have no keyword.** A night thing that "shies" (rule 24, examples: it loses its next move) and
a foe that "mends N" (the King, the Menders) are said in rules and on pages with no term and no link. Row: LN473.

**F19 (1). Drive Home's words carry a line that is no effect.** "You find Cairns among the rewards." comes from
`mechanics/course/words.ts` `unseenKind`. It is on the card page, the all-cards page and in the starter page's opening
list. It names the card's partner rather than what the card does. Rows: LN495, LN238. It is the card's own text, so
the wiki is faithful to the game here.

**F20 (1). The People page is a story page with no pictures.** "The people of the story." It lists Marl, Tansy's mule,
the tinker and the wild sheep, each only as "In <fight>". Block world has no story pages since the join (LN370), and the
wiki leads with pictures (L101).

**F21 (1). Every keepsake shares its picture.** The 48 keepsake pictures are 12 drawings, each shared by 2 to 7
keepsakes (the client's family looks, `client/skin/keepsakes.ts`). A keepsake's page picture does not tell it from
others. The game draws the same, so the cause is the client's. Row: L101.

**F22 (1). Smaller exactness and wording faults.**
- Fieldstone: "Repeats in order: Roll 8 (...), then Roll, then Settle" (`enemies/delve-pebble.html`, the manual). The
  second Roll has no number and reads as another move.
- A card and a foe are both named Standing Stone.
- Rule 4's only example is folded under the Act 3 spoiler, so `rules/the-course.html` shows rule 4 with no "See it
  played". The examples index lists four entries titled only "Act 3 example".
- The front page's Fights tile shows the same meadow picture four times. All 20 Act 1 fight pages lead with that one
  plate.

## The owner's rows for this stage

| row | verdict |
|---|---|
| L51 | Not met in full: the run between fights (F10), the noise's arrivals (F9) and the snap and Ravenous figures (F6) are missing. No strategy found: a scan for good, strong, best, worth, should and synergy found none. |
| L54 | Met for foes: random foes give rounded odds, and cycles give exact order ("Always opens with ..."). The events' odds have no page (F10). |
| L101 | Things' pages lead with a picture, but 44 card pictures are a stock image the game does not show (F4). Keepsake pictures are shared (F21), and the People page has none (F20). |
| L103 | Every keyword and name is a link with a tooltip, from the shared site script. Some tooltips are the wrong term's (F1, F3, F15). |
| L104 | `cards/index.html` shows all 120 cards with picture and text, but see F4. |
| B5.26-licence | Met: `credits.html` lists the six CC0 beds. Nothing is share-alike. |
| LN473 | Hover opens a popout, a right click holds it, nesting stops at 3 deep (site.js `TIP_DEPTH`), and a click opens the page. Wrong popouts: F1, F3, F15. Words with no keyword: F18. |
| LN4001 | Not met: F5 (the Fold's count), F6 (missing figures), F8 (Rise given to whom). |
| L84 | Each fight page says its place, seam, waves and how it is reached. What its noise wakes is missing (F9). |
| L112 | Partly met: the starter deck and the opening choice are listed, but not where the cards stand against offered cards (F11). |
| P17 | This report ends with what was done and what is open, and offers no automation. |
| B5.14-tone | Nothing dark is dwelt on. |
| LN238 | One card names its partner (F19). The wiki's per-keyword card counts name no synergy. |
| LN449 | No page says "worked". "Work" is used once in another sense (F16). |
| LN450 | Not met: "reach" (F1), "block"/"Block" (F3), "work" (F16). |
| LN494 | No line of the wiki stacks clauses with "and" and ends on a made-up saying. |
| LN495 | Card text says what each card does, except Drive Home's extra line (F19). |
| LN496, LN536, LN537 | In the wiki: hover tip, right-click hold, nested tips 3 deep, click to the page. All are present in `assets/site.js`. I checked the script, not a live browser (see Left). |
| LN534 | The front page's line is the manifest's hook. It is two plain sentences and not a crammed list. |
| LN670, LN672 | Met: every page title and the header read "Delve!". It comes from `game.json`'s one `title`. "DELVE" and "King Below" appear nowhere. |
| LN671 | Met: the mountain is named only in "Bear in Slop Mountain". No other name for it appears. |

## Late notes

255 rows, LN1 to LN689, with none added at my last read. These rows are taken:
- LN34, the row placed at W1: F2, F13, F14 and F17.
- LN40: F2.
- LN370: F20.
- LN439, LN440 and LN461: F11.
- LN442 and LN444: Light the Room's words and the light term say one count, and a light beside the course still
  counts. No fault.
- LN449 and LN450: F1, F3 and F16.
- LN469 and LN480: F10.
- LN471 and LN491: F4 and F21.
- LN481: no count out of four anywhere; F14 for what the pieces do.
- LN670, LN671 and LN672: met.
- LN238: F19.

Every other row is placed at another stage and is not about the wiki. My result lists each row.

## What was done

I built delve's wiki from the lane's head and read every kind of page against the brief and the owner's rows: front
page, quick start, glossary, rules, cards, keepsakes, enemies, fights, examples, flags, people, credits and the manual. I
checked its facts against the game's content, engine and client. There are 22 findings, F1 to F22 above, each with where
it shows and its cause.

## What is open

All 22 findings are open for this stage's fixer. Their causes sit in four places:
- the wiki data, `yard/games/delve/wiki/`: F1, F3, F15, and the parts of F2 and F9 to F11 the game must declare;
- the shared generator, `yard/packages/wiki/src/`: F2, F4, F8, F10, F12 and F16. Fixing these changes what the first
  game's build prints, and the brief holds that build unchanged;
- the course module's rule text, `yard/games/delve/mechanics/course/`, which is gameplay's lane and needs an ask: F5,
  F13, F18 and F19;
- the client's drawings, `yard/games/delve/client/skin/`, which is graphics' lane: F21, and F4 if the fix is to draw
  the 44 cards.

I filed no ask, since I fix nothing. The fixer files each one its fix needs.
