# T5 r9 p0: looker-first-timer

Stage T5 (probes) of `delve`, round 9, a look-fix round after the owner's send-back (LN44, LN70). My lens is a
first-time player who has read nothing: what is unclear, and what is hidden. I changed no code. The gameplay lane
(`yard-trunk-lanes/gameplay`) is at `c50265e35` (checkpoint T5 r8 and the trunk merged in), with a clean tree. This
look reads round 8's fixed tree: LN109's plain starter, Light the Room off its block, and the words of round 8's F3 to
F8.

## The short answers

- **A new player never meets a road at the start.** The played game has no first morning. The starter is plain hits
  and guards, and the three roads' first cards come only as random rewards. Every whole-run measure gives each run a
  road's first card from fight 1. My first run saw no road card before the Act 1 boss and lost to it (F1).
- **Temper breaks the game with no plan once Act 1's forge has done its work.** I took Temper at the Act 1 boss
  reward. On its second Work a stone-starter Mattock I had forged once hit for 130 ("fires 6 tiers up, at roots-metal
  +4"). Its partners are the starter's own edges, which the forge offers after every fight. The gate passes because it
  reads cards at the starter's tier (F2).
- **Act 1 is a fight worth playing.** On each turn the order of the row decided the result: lay a wall before a hit to
  stop snaps, light the hidden foes before they act, and dig on a turn when the foes only howl or gather. A blind first
  run lost at the Great Tor, and the second run won it at 47 of 70. LN43 says that is right.
- **Round 8's fixes read true in play.** Light the Room now leaves its block. The seam line names a lift from the hand.
  The "twice over" noise line and the forecast's "the card to the right does not fire" both read true.

## What I did

- Built the wiki into scratch and read its front page only, as a new player would. It says nothing about how to play,
  and "How this game differs" says "the 0 things that are not" (W1's, known).
- **Run 1:** Hard, dev seed `1006303` (index 900), 42 log lines, through Act 1. I lost to the Great Tor on turn 7.
- **Run 2:** Hard, dev seed `1006310` (index 901), 49 log lines. I won Act 1 and the first fight of Act 2.
- I used the forecast before most rows. Both logs replay clean ("every hash matches").
- **One branch:** run 2 cut at line 45, to take Light the Room at the boss reward and lay it.
- Printed every card's words at stone and bluesilver from the module's own `cardText` (`cards.ts`).
- Ran no model players, no fork runner, no sim and no gate. I read the gate's last verdict at this head:
  `bold.far-stronger` passes, 1.37 times, 22 cards examined (`run/verdicts/T5.json`).

Scratch: `yard-trunk-lanes/delve/scratch/T5/r9/p0/looker-first-timer/`. It holds `run1/`, `run2/`, `lr/` (the
branch), the raw screens (`run1.out.txt`, `run2.out.txt`), `cards.ts` and the wiki build. `R1[N]` and `R2[N]` below
are the driver's log lines.

## The two runs

| Fight | Run 1 | Run 2 |
|---|---|---|
| Wolves at the Door | won t5, lost 6 | won t5, lost 1 |
| 2nd | Three Wolves, won t7, lost 10 | Under the Floor, won t4, lost 2 |
| 3rd | Walking Rocks, won t4, lost 0 | The Ice Cave (elite), won t7, lost 23 |
| 4th | The Ice Cave (elite), won t5, lost 39 | Three Wolves, won t4, lost 0 |
| 5th | Bear in the Hill, won t2, lost 11 | Bear in the Hill, won t4, lost 8 |
| The Great Tor | **lost** t7: Tor at 81 of 136 | **won** t7, at 41, healed to 47 |
| Act 2: Out of the Lake | | won t3, lost 0: Temper's second Work killed two 50-health eels |

What I took:
- **Run 1:** Topple, Read the Grain, Hone, Struck Lode and Read the Grain. I forged the Mattock, the Chisel and a
  Pick.
- **Run 2:** a Drystone Wall, Topple, the Cairn, nothing (skipped), Drive Home and Temper. I forged the Mattock, two
  walls, a Pick and the Chisel.

With the plain starter a turn deals 10 to 26. Fights run 4 to 7 Works, and the Tor's 136 health took seven. In both
runs the big turns came from two walls and a Topple (26 at the Ice Cave, 48 at the Tor).

## Findings, worst first

| # | Worst | Finding | How to see it again | Cause |
|---|---|---|---|---|
| F1 | 3 | **No first morning in the played game, so a new player starts with no road.** `content/seeds.ts` is read only by `players/decks.ts` `seedDeck`. `players/runs.ts:366` builds every measured run from the starter plus a seed, so promise 34's readings, LN110's "second fight on" deck and the forks' whole runs all hold a road card that play never deals. In play the road cards came only as random rewards. Run 1 got no Cairn, Drive Home, Raise the Fold, Temper or Swing Through in 5 reward screens and lost the Tor. Run 2 got the Cairn at fight 3 and Drive Home at fight 5. The three road rares were first offered together as the Act 1 boss's reward (R2[45]). No line says that roads exist or what each needs. Before LN109 this did not matter, since the starter held the cairn road. T7 builds the owner's slice from this pack next. | `session new --seed 1006303 --hard`: read the reward screens R1[5], [14], [22], [30], [34] | The choice is A1's run layer (`seeds.ts` header), and the chassis has no run-start offer. The fixer should file an ask to the harness for a run's opening offer, and decide what the slice deals until A1 builds it. |
| F2 | 3 | **Temper, with edges any first-timer forges, deals 130 on its second Work.** In Act 1 the forge offered only starter cards: Mattock, Pick, Chisel, Drystone Wall and Brace (R1[14], [22]; R2[5], [12], [22], [29]). Both runs had three worked edges by the Tor without any plan. After Temper: "Block 1: Chisel fires 6 tiers up, at roots-metal +4. Lake Eel 2 takes 64." and "Block 3: Mattock fires 6 tiers up, at roots-metal +4. Lake Eel 1 takes 130." (R2[48]). The next Work, one Mattock: "fires 2 tiers up, at roots-metal. Lake Eel 3 takes 50." (R2[49]). This is LN44's "it just kind of happens" in a new form: the starter holds five edges, so Temper's partners come with no choice. LN70's check cannot see it: it reads every card at the starter's tier, and its last reading passes. Round 8's fixer measured the cause: with every edge worked, the smith wins 97.5% with no card taken, and 7.5% with two worked edges at most. | R2[46] to [49]; the forge lists above | Temper's count is "worked edges laid this Work", and the starter's five edges are what the forge raises. It waits on ask `T5-strength-tier` (harness, open), which needs a refresh: since two-a-step, the tiers are 2, 6 and 12, not 9 and 18. |
| F3 | 2 | **The first hand deals the Lampstone into fights where it does almost nothing.** The starter has two built things, the wall and the Lampstone, so promise 20 deals both into every first hand. On the meadow a lone foe is the front and is always lit. In the one-foe fights (Walking Rocks, the Ice Cave, the bear and the Tor: 4 of 6 Act 1 fights) the Lampstone lights nothing unless an arrival comes later. It held a hand place by rule at R1[18], R1[32], R2[15], R2[33] and R2[38]. LN88 says a card that holds a place and does little is a fault. Each first turn also looks the same: the wall and the Lampstone, then four random cards. | The first hand of any one-foe fight | `mechanics/course/index.ts` `init` (promise 20, a spike first, then the shuffle's built things). It does not ask whether a light has anything to light. |
| F4 | 2 | **A third of the reward offers are copies of the plain starter.** 10 of 36 offers: Brace ×3, Lampstone ×3, Drystone Wall ×2, Mattock and Chisel. Examples: "Choose a card: Lampstone, Brace, Topple" (R2[12]); "Dazzle, Brace, False Dawn" (R2[29]); "Brace, Drystone Wall, Drive Home" (R2[49]). LN77 says a taken card must be better than the cards it sits among, and a copy of a Brace cannot be. LN104 says any added card costs the starter 14 to 15 points. To a first-timer such a screen holds nothing to want. | The "Choose a card" screens of both runs | The pool's commons include the starter's own kinds (`kinds.ts` rarities). This is the pool, A3's (LN79's census is not built yet). |
| F5 | 2 | **Temper's words.** (a) "fires 2 tiers up ..., 6 when two are, and 12 when three are": the tiers line names five tiers ("wood, stone, bluesilver, lake-iron, roots-metal") and never says that tiers go past the top. The Work then says "at roots-metal +4". (b) "It makes 1 noise when you lay it, and at each Work it lifts a card" can be read as a second effect: that it lifts a card at each Work. (c) At 113 words it is the longest card, with Raise the Fold also at 113 (Pick has 14). WORDS.md asks for far fewer words. | Temper in hand, R2[46]; R2[48]'s fire lines | `mechanics/course/words.ts:126` (Temper's count sentence), `:416` (the tiers line), `:20` (`tierName`'s "+N") |
| F6 | 1 | **"Hit 5" never says whom.** The Pick, Mattock and Drive Home hit the front foe; only the Chisel says "the farthest foe". I laid a Pick to finish a 4-health wolf behind the Tor. It hit the Tor's Guard and drew a snap of 6 (R2[41]). The foes line says "front first" but not that a hit goes to the front. | R2[41] | `words.ts:26` `WHO_WORDS.front` is empty |
| F7 | 1 | **A refusal names a block the player did not name.** "Work: Drystone Wall #9 on 1, Pick #3 on 2, Mattock #4 on 3, Pick #2 on 4" is refused with "Mattock is already on block 4". A person would say: "The Mattock on block 3 is two wide, so it takes block 4 too." | Forecast of that row at R1[0] | `mechanics/course/row.ts:66` |
| F8 | 1 | **Hidden things a first-timer met.** (a) The forge drops a card at the place's metal without a word: after one raise the Mattock left the list (R1[15]), and the forge line still reads "raises a card a tier for 3 bluesilver". (b) Dug ore is not on the top line until the fight is won: it read "ore: 2" while the seam said "4 dug this fight" (R1[13]). (c) The meadow's dark paragraph ("The foes behind the front are in the dark ...") is printed in every one-foe fight, where no foe is behind (LN34: a line the screen does not need). | R1[13], [15], [18] | `forge.ts` (the place cap, promise 23); `words.ts` course lines |
| F9 | 1 | **"Lake Eel 1 has no Ravenous."** This line is printed when a light settles the eels (the forecast before R2[47], and R2[47]), and nobody would say it. The course line already says "A light you set down settles them". A person would say "The light settles both eels." | R2[47] | The chassis's status line when stacks fall to 0 (`packages/protocol` narrate), so an ask to the harness |

The real defects that need a regression test from the fixer:
- **F1:** "a new run's first fight deals the deck the measures read", or the ask that replaces it.
- **F3:** "a first hand on the meadow against one foe deals no light first".
- **F7:** "a refusal of a wide card names the block it was laid on".

F2 and F4 are measures (the band and the pool), not unit tests.

## What reads true now (round 8's fixes, met in play)

- **Light the Room leaves its block** after its Work: "Light the Room leaves block 1 and stands beside the course",
  then "Beside the course: Lampstone, Light the Room (fired once)" (branch `lr`, R2[48]). LN87's "did not go away" did
  not recur.
- **The seam line counts a lift from the hand:** "dig it with Pick on block 5 once Chisel is laid to its left"
  (R2[47]).
- **Noise over two marks:** "The dark heard you twice over. One thing wakes for it, and it will come heavier." (R2[48]).
- **The forecast and the end of a fight:** "The fight is over, so the card to the right does not fire." (R1[4]
  forecast).
- **Noise carried from earlier fights is told:** "The noise of your earlier fights in this act still carries here."
  (R2[33], [38]).
- **The face, battering and Struck Lode:**
  - "Drystone Wall on the last block covers the face, so nothing can dig." (R2[35]).
  - "takes 14: a battering hit of 7 strikes a wall twice as hard." (R2[41]).
  - The tiers line says Struck Lode's numbers do not grow with its tier (R1[37]).
- **The first move of a hidden foe is shown on turn 1:** "Strike (next)" on a hidden Digger (LN94). On turn 2 it
  reads "which is next is not seen".

## The forks, from my play

I close no fork. Where my play bears on one:
- **temper-step (two-a-step):** two worked edges gave 6 tiers and a 130 hit. A boss felled on Temper's first full
  Work is likely for an unplanned deck (F2), not only for the smith road.
- **light-room:** it now leaves its block, as written back.
- **fell-turn and the first minute:** on the plain starter the order still mattered on every meadow turn, through
  walls before hits (snaps) and a light before the hidden foes. This is information only; LN110 moves the line to
  the second-fight deck, which play never deals (F1).

## Left

These are other stages' items, or chassis lines, met again. I filed no ask: this brief gives me only the report and
the notes to write.
- **A1 (LN28, LN38, LN40, LN46):**
  - the first game's leads board, with "Cold: vanishes";
  - the one-choice days 4 and 5 (R1[24], [31]);
  - "intends Hesitate" where the light says "loses its next move" (R2[1]);
  - "Exhausted: N" counting the things that stand on and beside the course;
  - gold with no use: 289 unspent after the Tor's +100.
- **Chassis, for the harness:**
  - Turn 1 tells one wolf twice: "At the end of the enemy turn 1 Starving Wolf comes in." and "Clear the room and 1
    Starving Wolf comes in."
  - "The Great Tor 1", though there is only one.
  - "Starving Wolf 1: you take nothing of 8: 0 into Guard, 8 taken by your walls, 0 off your HP." (ask
    `T5-take-partial`, open).
- **W1:** the wiki's front page teaches nothing and fails two of its checks (the King named, "no longer").
- **T7:** LN106 to LN108, and ask `T5-lightroom-leaves` (the client draws Light the Room as it now behaves).

## Done

- Played two Hard runs as a first-timer: one lost at the Act 1 boss, and one won Act 1 and opened Act 2. Both logs
  replay clean.
- Branched run 2 to lay Light the Room and confirm that it leaves its block.
- Read every card's words at two tiers, and the course, seam, noise, reward and forge lines, against WORDS.md.
- Wrote nine findings, each with where it shows and its cause.

## Open

F1 to F9 are open for this round's fixer, worst first.
- F2 waits on ask `T5-strength-tier` (band `bold.far-stronger`).
- F1 needs an ask to the harness for a run's opening offer, which the fixer files.
- F4 is the pool, A3's.
- F9 is a chassis line, an ask to the harness.
- F3, F5, F6, F7 and F8 are in this lane's paths (`games/delve/`).
