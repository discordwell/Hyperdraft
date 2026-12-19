# T2 r1 p0, the fixer: the referee's five findings, mended

All five findings of `run/results/T2/r1/p0/referee.md` are mended in the gameplay lane, each at its cause. Five new
tests hold findings 1, 2, 4 and the third line of finding 5. Each failed on the bible as it stood and passes now. The
gate passes 17 of 17. No reading the referee left for the owner changed.

## What was run

| Run | Result |
|---|---|
| `yard/games/pelagic/test/story.test.ts`, before the mend | 5 of 33 fail: the five new tests |
| The same, after | 33 of 33 pass. The game's two test files: 36 of 36 |
| `tsc --noEmit -p games/pelagic/tsconfig.json` | Clean |
| `pnpm yard check --stage T2 --game pelagic`, in the lane | 17 of 17 pass, the five gates among them |
| `belongs.py check` on the bible and the screen marks | No hit |
| `belongs.py check` on the story document | The same ten hits the referee read. Each names a work to say what the story keeps clear of. None is new |
| `titles.py check` on the nine new way labels | No hit. A control name from the list does fire |
| The kit over 1000 sampled routes | 1 to 6 pieces, 31 mixes, as 7.6 says |

## The findings

**1. An Unknown could arrive with one way (LN2015, WORDS rule 8).** The cause was that a way was dropped when its
price could not be paid, and nothing kept a second way. Now every Unknown holds two ways that can always be taken. Their
price is nothing, health or a fight at once. It is never catch, a follower or a trick, and never a tip. Nine Unknowns
got a third way:
- The four with no free way got one priced in health. *Hatchetfish*: *Hunt a few*. *Firefly Squid*: *Swim with them a
  while*. *A Jelly Made of Rainbows*: *Learn its colours*. *Agnes's Trick*: *Keep watch while she eats*.
- The rest got a free one. *Lanternfish*: *Catch some for later*. *Thick Snow*: *Gather some up*. *The Slow One*:
  *Huddle up with him*. *Sea Pigs*: *Ride along a while*.
- *The Warm Water*'s tip became *Catch a few shrimp* (decision 3). It was a tenth Unknown left with one way, once it
  had no follower to give and its tip's fight was spent.

So the same four Unknowns still have no free way, and the referee's reading 2 reads as he wrote it.
- Where: `choices` and the `Way` comment in `yard/games/pelagic/bible/story.ts`; 7.5, 7.1 to 7.3 and 14 in
  `docs/yard/pelagic/story/synthesis.md`; the Unknown's mark in `yard/games/pelagic/bible/screens.json`.
- Test: *each keep two ways with an empty purse, no follower or trick to give, and every tipped fight spent*.

**2. Tipped fights and the eel could not stand where their ways put them (B5.14-pieces).**
- **Tips.** A tipped fight now stands only on the row right below the Unknown whose tip puts it there, and only one
  Unknown tips it. It is a follow-up of that Unknown, and its row is the Unknown's row plus one. *Carmine's Biggest*
  follows *Firefly Squid* on row 8. *A Red Light* follows *Thick Snow* on row 3. *The Ghost Net* lost its tip
  (decision 2). On the act's last row of stops no tip is dealt.
- **The eel.** It is charted `none`: no stop of its own. *Search the hold* names it in a new `fights` field, and the
  fight starts at once where *A Sunken Boat* stands.
- Where: the header comment, the pool, `chart`, `PageStop` and `Way` in the bible; 6.3, 7.1, 7.2 and 7.5 in the
  story.
- Tests: *put each tipped fight on the row right below its one Unknown, as a hard fight of the act that stands nowhere
  else*, and *fight the eel at once where its Unknown stands: a fight with no stop of its own, started by one way*.

**3. `## On one page` and the story disagreed.**
- **Kindness.** It now says that the ones she was kind to come to her side, with the bottom's crowd and whoever she
  found on the bottom.
- **Hollis.** "Has been to more of these than anyone" is cut.
- **Row 1.** 6.3 now says the act's three cold opens stand side by side with their marks, and the player picks one
  (decision 5). The bible's comment says the same.
- **Counts.** The bible's pool comments no longer give counts, so they cannot disagree with the data again. The bible
  holds 17 facts. The synthesis's own report says 15; that report is the synthesis seat's file, so it is corrected here
  and not edited.
- No test: this is prose, and a reader judges it.

**4. Two identifiers carried words of the hook.** `boss-3.eggs` is now `boss-3.harm`, as the first two bosses'
harms are. `afterTheWhale` is now `withGoal`. The test now reads the bible's keys and every name the file declares
against three things: the title, the cast's names, and the hook's objects. The hook's objects are each story object's
words that the manifest's hook sentence says. Test: *gives no key or declared name a word of the hook's objects*. The
title test and the cast test now read the declared names too.

**5. Three lines, read aloud.**
- *Where the Light Runs Out*. Maren's "sitting" line is cut. The opening picture now shows him circling right across
  the way down, so `boss-1.way` stays shown. Hollis stops at "He hunts squid up here every night."
  `boss-1.tie` moves to *Broadbill*, whose opening line says it: "The squid says you're slow and soft." Section 3's
  two tables say so.
- *Round the Whale*. "By morning" is now "soon enough". Test: *has no line below the Blue that speaks of the sun or
  the morning*.
- The first two are a reader's call, and no test holds them.

## Decisions

1. **A tipped fight stands only where its tip puts it.** The alternative: it is also dealt on its own from its row.
   Evidence: the owner's words "a tip to a harder fight taken next or lost", and a fight dealt on its own can be fought
   before its tip. To overrule: give *Carmine's Biggest* and *A Red Light* back their own rows as plain hard fights, and
   deal their tips only while the fight is still ahead.
2. **The firefly squid keep the Act 1 tip, and the net loses it.** The net's tip shared one way with its kit piece, so
   a tip that could not be dealt would have taken the kit piece with it. 7.7's first telling is rewritten to match. To
   overrule: give the net the tip as a way of its own, and take it from the firefly squid.
3. **Act 3 has no tip.** *The Warm Water* could hold three ways at most, and two had to be always open. The choice was
   between its tip and its Heat follower trade. The trade is the act's only card way into Heat, the colour that arrives
   last (the referee's T3 finding 1). *The One That Hasn't Eaten* stays a plain hard fight, so the kit is unchanged. To
   overrule: put the tip back in place of *Leave one, take one*.
4. **The added ways are priced in health for the four Unknowns with no free way.** The alternative was a free way
   everywhere, but that is the overrule the referee offers the owner in reading 2, and it is his to choose. To
   overrule: price those four ways at nothing.
5. **The player picks the act's first fight from three.** The alternative was a run dealt one fight that every route
   starts with. Evidence: 6.1 says the page never opens with only a way forward, and L23 says a lopsided deck picks its
   fights. To overrule: say in 6.3 that the run is dealt one, and give 6.1's rule an exception.
6. **Health counts as a price the player can always pay.** Whether it can end the run is handed to T3 (section 14).

## Open

- Nothing of this seat's.

## Left

- The synthesis's report says 15 facts; the bible holds 17. The report is another seat's file.
- No test holds the wording of `## On one page`, 6.3's row 1 or the two Act 1 lines. They are prose.
- T3 builds a tip that puts a stop on the row below and a fight that starts inside an Unknown. Section 14 hands both on.
- Section 7's tables are kept in step with the bible by hand.
- Late notes were read at the start, at each append to the notes and before finishing: LN2001 to LN2040, 40 rows,
  none new.
