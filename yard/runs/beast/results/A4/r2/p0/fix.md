# A4 r2 p0, the fix seat: the share reading and two count sentences

A4's gate passed every gate. Two bands failed, and both failures came from one shared reading, the share probe in `yard/packages/sim/src/share.ts`. Two advisories failed on the harness's own reading. Both bands pass now.

## What was done

### content.core-share: Used up had one trophy (row LN177)

The fault: "used up: 1 trophies act on it (beast_must_go)... at least 3, one making or spending it".

**Cause.** The probe read a trophy by playing each fight twice from its start, once with the count standing and once with it taken away, and looked for a difference. Gift Bag (Block as each card is used up) and The Prize Wheel (a draw as each card is used up) act each time the count rises. They act the same way whether the count stood at the fight's start or not, so the probe read them as acting on nothing. The reference research counts trophies of this kind as paying the count: Charon's Ashes and Dead Branch on exhaust.

**Fix.** `relicRoles` now also replays each fight with the trophy held. At each step it takes the same step from the same state with the trophy set aside (`hearing`). A trophy pays a count when, over its fights, most of the steps it acts on raise the count and it acts on most of the steps that raise it. Used up now has three trophies: The Must Go (makes and pays), Gift Bag (pays) and The Prize Wheel (pays).

### content.counts-explained: Hype showed nothing (row LN172)

The fault: Hype stood in 112 fights and showed what it does in 12. The reading's re-read deck was three starter cards.

**Cause.** A card was probed in a turn of the plain player's run, with every trophy that run held. Running Commentary, a boss trophy, adds Hype for every card that frightens. In states that held it, 104 card kinds read as paying and converting Hype, against 7 without it. The counts reading picks its re-read deck from the share's makers and payers, so it re-read Hype with starter cards that never read Hype.

**Fix, in two steps.**
1. The first step set the run's trophies aside for every card probe. The three beast checks passed. Run on the other games through core-share's own count (scratch probe), it gave a second defect. In only-skating, every card read as paying the line, and the line's strict share rose from 26 to 32 of 32. The cause: the probe state's line held the Hold that Slate Grip Tape gives. The probe took the line away, and the line started again without the trophy, so with no Hold.
2. The fix as it stands: `cardRoles` and `gatedRoles` read a card at each probe state twice, with the trophies held and with them set aside (`rolesAt`, `withCard`'s `held`). A role counts only where both reads show it. The second read runs only where the first one finds a role not yet seen.

Hype is now re-read with Turn It Up, Hype Man, Wait For It, The Unboxing, Crowd Barrier and The Big Reveal. It stood in 108 fights and showed what it does in 86. Its main move is a foe's health as a card is played, which its sentence claims. Hype's sentence and rules did not change (LN175).

### content.counts-explained: Used up's sentence

The faults: it claimed a foe's health as a card is played, which never showed in 1483 steps, and it did not claim the hand at the turn's end, which showed in 16 fights.

**Cause.** The claim came from the readers, Bargain Bin and Empty the Warehouse. The plain player's drafts take Used up's makers (Don't Flinch, Gift Card, Clear the Shelves) and none of its readers. What taking the count away changes, read on those runs, is the hand: the used-up cards go back to the discard pile and come round in the next hand. That is what a used-up card does first.

**Fix** (`yard/games/beast/mechanics/cage/ops/giveaway.ts`). The sentence is now: "Every card I use up is out for the rest of the fight, so I draw my other cards instead. My Giveaway cards read it." The player sees it as "you" and "your" (`client/cage.tsx` `yours`). The count claims the hand at the turn's start. The readers' Fright is still said on each reader's own face.

### content.counts-explained: On Camera's sentence

The fault: play shows On Camera taking a foe's health as a card is played, in 13 fights, and its claims did not say so.

**Fix** (`yard/games/beast/mechanics/cage/ops/show.ts`). On Camera claims the count, a foe's health and Block, all as a card is played. Read on both players' runs, its main move after Hype is a foe's health: 49 steps in 13 fights, and Block 32 steps in 28. Its sentence already says the Hype goes into Fright or Block, so the sentence did not change.

### Ask answered

G2-hype-says (graphics to gameplay) is marked answered. Hype's sentence has named "or cards" since A3 r2.

## Effect on the other games

The share reading is shared. Each game's count through core-share's own count, HEAD's `share.ts` against the lane's (4 dev seeds, scratch probe):

| Game | Count | HEAD | Now |
|---|---|---|---|
| delve | lode trophies | 4 | 7 |
| delve | other counts | — | the same |
| last-train | every count | — | the same |
| only-skating | the line, strict | 26 of 32 | 26 of 32 |

- **only-skating, the line.** The line is no longer paid and converted by every trick. That reading came from Trench Wheels, a trophy that reads whether the line has ridden.
- **delve, lode.** The lode count gains five trophy payers. Pick Strap shakes ore loose on each dig. Felt Boots, Loud Hammer, Cracked Bell and Night's Bargain act on every dig, because the dark hears each dig. These five are a looser reading than Gift Bag's, and lode passed already.
- **No reading moved down.** The card rule can only drop roles that HEAD read.

## Tests

Each regression test fails without its fix.

- `yard/packages/sim/test/share-trophies.test.ts` (new):
  - "Call Out, which never reads the ropes, does not pay them though the run holds Echo; Lasso makes them". Red with HEAD's `share.ts`.
  - "Strike, which never reads the ropes, does not pay them in a run that holds Spool". Red with the first step's set-aside-only read, which was put back for one run to prove it.
  - "Knot, a point of Block for each rope thrown, pays the ropes". Red with HEAD's `share.ts`.
  - "Bell, Block as a foe is roped in, does not: it acts on no step that throws a rope". This one guards against over-reading.
- `yard/games/beast/test/pool/giveaway.test.ts`: "Used up's sentence claims what taking it away shows: the cards used up come round in the next hand".
- `yard/games/beast/test/pool/show.test.ts`: the On Camera claims test, updated, plus three new tests, one for each claimed move shown with the count taken away:
  - "what its sentence says shows when it is taken away: The Unboxing, hurts"
  - "... The Unboxing, count"
  - "... Thumbnail Face, guards"

## Verification

**Checks** (`yard check --check <id> --game beast` in the lane, on the final code):

| Check | Class | Result |
|---|---|---|
| content.core-share | band | pass. Used up has 3 trophies, all making or spending. The show strict is 79 of 122. Used up strict is 32 of 122. |
| content.counts-explained | band | pass |
| content.count-twice | band | pass |
| engine.player-text-words | gate | pass |
| story.no-text-says-no-effect | gate | pass |

**Tests:**

| Tests | Result |
|---|---|
| sim share tests | 10 green |
| harness counts-checks and counts-reading | 21 green |
| `yard/games/beast/test/pool/` giveaway, show and crowd, plus `test/counts.test.ts` | 167 green |
| only-skating and last-train counts tests | green |
| client cage tests | 23 green |

`tsc` is clean for sim, the game and the client.

**One test runs close to its time limit.** In `test/counts.test.ts`, "Give It Away's pick raises Used up as a card, never as the turn" takes 5.1 to 5.5 s against vitest's 5 s default. It is just as slow with HEAD's `giveaway.ts`, and it does not use `share.ts`. It passes with a 30 s limit.

I did not run the whole-game loop. That is the integrator's.

No card, trophy, foe or place was added or renamed, so the art handoff was not rerun. No tracked file shrank.

## Open

- **story.seams** (advisory) reads no safe place at any seam. The check passes no safe place to the content reader. This waits on ask A4-seams-safe, to the harness.
- **words.cold-read-list** (advisory) examined nothing. The gate's browser is not the one Playwright looks for. This waits on ask A4-gate-browser, to the harness. Installing a browser is machine set-up, so this seat did not do it.
- **`yard/games/beast/audio/audio.test.ts:209`** expects one boss, and the pack has three, so `pnpm game` has one red step. This waits on ask A4-audio-bosses, to the graphics lane.
