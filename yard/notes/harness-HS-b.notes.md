# HS-b notes (builder B: the card and boss measures)

Goal: the harness reads each offered card's pay and a place's price (dud census), on two players; whether taking
cards pays; whether a deal-first rule lowers the deck; whether a boss threatens. Each a measure any game runs, a
target, a check bound to its ledger row, gating stages, fault text in the owner's terms.

## Progress

- 2026-12-11: started. Read worker.md, SKILL.md, WHY.md, BRIEF 5.24 to 5.29, ledger rows LN74 to LN93, HQ.md, HR.md.

## The data shape (named before code)

One run recorder in `packages/discover/src/census.ts`, a worker job kind `census`, three commands, three stamped files in
`runs/<game>/lab/`: `census.json` (items 1, 2, 4), `growth.json` (item 3), `boss.json` (item 5).

- `CensusArm` = { id, player, added: card ids put in the starter at the found tier, draft: "none" | "first" | "random" |
  { table } | "own", dealAny: card ids kept out of every module's first-hand rule }. Whole runs on Hard, paired by seed.
- A run row: { seed, result: won | lost | capped, act reached, fights won, score, lostIn act | null, acts: raises and gold
  at each act's end, boss: the act's boss won by act }. score = fights won + health left / max health at the run's end:
  runs won where the base wins between the ceiling and the floor would not show a card's pay.
- An arm's aggregates (never per fight on disk): first hands with the watched card, dealt by turn (sum, fights reaching
  the turn), fight lengths, the cards each first-hand rule moved up (by id), and turns whose hand and standing cards hold
  the starter's engine (the starter's scalers and the cards touching their counts), by act.
- The dead card is a junk card the census adds to the content (never played, never named by a module), not the game's own
  junk, which a game may give a rule.
- Pay = score(deck and card) - score(deck and dead card), paired by seed; price of a place = score(deck) - score(deck and
  dead card). A card fails when its pay's mean is not above 0, unless it feeds the run (LN81): more raises at an act's end
  than with the dead card, interval above 0, and no more gold left beyond the noise.
- "Dealt as any other card": a wrapper on each module's `init` takes the card's uids out of the draw pile before the rule
  runs and puts them back at the shuffle's place after it. A rule that moves any card up is a first-hand rule; the cards
  it moved are the cards it can reach. Generic: no game names it.

Set aside: "beside its block" and "silent" for a failing card need the game's module to say how (a game-stated transform
in the game's own folder); the strongest player's wider search and selective drafter are A's: until A lands, the
strongest is the ladder's top rung as built and the table drafter is the census's own pay table.
- d1164d93c..: census engine (census.ts, census-read.ts, bin/census.ts), check content.dud-census + plants + tests; the
  census played on the scaffold proves a never-playable card fails at pay exactly 0 and a planted first-hand rule is
  found by what it did (96 runs, hand of 3, 24 health: lowers). A planted dud was removed by the player at the shop:
  drafted arms now forbid removals and buys.
- 2cb4cb7b4: lift.json (A's LiftTable) beside census.json; LN79, LN81, LN85, LN86, LN88 bound.
- 9adf789b8: growth measure and balance.growth-pays; the mark is the run as it stood at the act's end (the boss beaten
  alone saturates where taking none beats it every run, as the stub does). LN75, LN77 bound.
- boss: discover:boss, content.boss-threatens; LN74 bound. A turn that only buffs the boss itself reads as idle: the
  sim's FoeTurn books no status a foe puts on itself (a line for A's fight-asks).

## Readings on the live games: theories written before the runs (2026-12-11)

Copies, read only: delve from the gameplay lane at db7939643 (T5, LN98 applied: growing spikes dealt as any other card),
beast from the harness lane at 653c1d7a4 (T5, act 1 only), loaded by module from yard-hs-scratch/b/y with packages
linked to this worktree. Players as built (A not merged): strongest = t2 on the prior run policy, expert = t2 on the
sim's run policy. Neither takes a delve card (no face operations) and both price ore at 1.

Theory, delve census: both players win about 0% of Hard runs, so pay shows in fights a run only. A place costs about
half a fight. Struck Lode pays most (the WHY dud reader: +1.78 fights for the shipped expert) and passes; Light the Room
fails, but no longer by the first hand (LN98 deals it as any other card): its first-hand share reads near an even deal
and the why points elsewhere. Half the pool fails. The first-hand rule is found, reaching Cairn, Wall and Lampstone, and
lowers nothing for them. Few flips: the two players are near one player.
Theory, beast census: the strongest wins about 70% of its one act. The opening-block rule is found in a few fights
only. A place costs about nothing (its hand grows with the deck). Some pool cards fail; I cannot say which.
Theory, delve growth: no drafter but the table beats taking none by act 2's end; the table (Struck Lode first) beats it
by a little, for a player that skips the forge: a pass for the wrong reason, waiting on A's player. One dead card costs
about half a fight, five about two. The engine as stated is Drive Home alone, met in about 45% of turns.
Theory, beast growth: the mark is act 1's boss; the table beats taking none.
Theory, delve boss: act 1's elite and boss read, act 2 thinly, act 3 not reached. Counting a blocked hit as a threat,
every boss read is under the idle line. The King unread.
Theory, beast boss: every elite and the boss read, under the line; no first-turn kills.
Theory, the build WHY read (games/delve at f4ed0f17b, the old first-hand rule: two built things or spikes first, in the
shuffle's order), census of Light the Room and Struck Lode only, players as built: Light the Room fails; the rule puts it
in the first hand in about 60% of fights where an even deal gives about 45%; dealt as any other card it pays about a
quarter of a fight more (the WHY dud reader, shipped expert: -0.89 fights a run with it against the bare starter, -0.65
not dealt in), so the rule's reading for it is about -0.25, perhaps inside the noise. Struck Lode pays (+1.78 for the
expert in WHY). WHY's fourteen points are runs won by the mended player (insertion search, beam 60, ore priced at 3):
not readable until A's player lands; with ore priced at 1 that player won 3%, so runs won read nothing here.

## The first delve reading (lane db7939643, 200 runs an arm, 11,400 runs, 663 s on 2 workers)

What it read, and the census's own faults it showed (each fixed in fc9122fa2, then read again):
- The starter's own cards read "0% of fights in the first hand": the base arm watched no card. Fixed: every card's place in
  the first hand is read in every arm.
- "An even deal gives 100%" for a card with two copies: the even chance was h*k/n capped at 1. Fixed: the exact chance.
- Lampstone, Pick and Mattock "feed the run": the raises counted the read card's own raises, and a dead card is never
  raised. Fixed: the read card's own raises are not counted.
- The King and the Shield-bearer unread: the strongest player never reaches act 3; the check passed anyway. Fixed: an
  unread boss leaves the boss reading blind; a game id adds people's recorded boards.
Against the theory: a place costs 1.4 fights a run, not half (wrong by three times). Light the Room pays +0.74 (as
predicted, no longer a first-hand dud under LN98). Raise the Fold is the census's first-hand dud now: dealt first in 100%
of fights, -0.78; dealt as any other card +0.45; the rule lowers the deck by 1.22 (I did not predict it). The rule also
"lowers" the deck for the starter's own Cairn and Lampstone with this player: a player that cannot use a first Cairn
(LN90) more likely than a game fault; waits on A's player. Struck Lode +1.80 (expert +1.99), as WHY's +1.78. No flips:
the two players are near one. Boss reading: as predicted, act 1 and 2 read, all under the line, act 3 unread.
- The delve growth measure stalled on its table arm (65 of 200 chunks for over 20 minutes at 200% CPU): a run that
  never ends spends the step cap one slow search at a time. A census fight now stops at 100 player turns as stalled and
  is scored as it stood (f5e8d4a77); the stalled runs are printed. Stopped my run (pid 81118 and its script) and ran the
  rest again: the WHY build, beast's census and boss, then both growth measures.
- The WHY build (f4ed0f17b, the old first-hand rule), Light the Room and Struck Lode read, 2,600 runs, 88 s: Light the
  Room pays +0.23 [-0.08, +0.53] fights a run over a dead card (expert +0.50): not a dud for today's player, against my
  theory. The rule lowers the deck when it deals it first: -0.32 [-0.53, -0.11] (in the first hand 58% of fights, an even
  deal 52%), and Struck Lode -0.62 [-1.04, -0.21]: the census finds WHY's cause, the first-hand rule, beyond the noise,
  as the rule's fault. A place costs 1.48 fights a run. WHY's fourteen points are runs won by the mended player: 0% here.
- Theory, the King and the Shield-bearer read in the lab (cfd4fbd0a: the starter at ten times its health): the King is
  the boss the owner called idle in the build he played; the trunk's sixth mechanic round set out to make the last boss
  act, so I expect him under the idle line now, and the Shield-bearer under it too.
- Beast's boss reading, first pass: the Counting Man "idles" on 53% of 443 turns. In the lab he hits on every turn (20,
  10, 6x2, 8 and Grit). The idle turns were the player's doing: beast's foes stay at zero, held, until the pen takes
  them, and act in none of those turns. A turn no foe acted in is now nobody's turn, not read as idle. Theory for the
  rerun: the Counting Man falls under the line; the elites (read in the lab, the strongest player's route meets none)
  stay at 0%.
- The delve growth measure (100 runs an arm, with the stall cap): the table drafter (the census's pay) beats taking none
  by act 2's end, +1.34 [+0.83, +1.86] fights, 30% of runs beat the Mason against 0%; every first offer -1.02, at random
  -0.77. One dead card costs 1.51 fights, five 4.83; one live card 1.08, five live -0.17 (five pool cards about break
  even). Drive Home in hand or standing: 60% of act 1's turns, 73% of act 2's; 55% and 65% with one card added. Where I
  was wrong: the table's lead is larger than "a little", the costs are three times what I said, and the meet is higher
  (a first hand of about seven of eleven cards).
- The Counting Man still read 53% idle after the acted filter: in the long fights he acts every turn from turn 4 or 5
  and lands nothing. Theory: he stands at zero, held by the pen, until it takes him; his intent shows but cannot land.
  The boss reading now plays the boards itself (bossJob) and reads, as each player turn begins, whether a foe stands
  above zero and whether one shows a move that does something. Theory for the rerun: the Counting Man falls under the
  line; delve's bosses stay under it, the King read in the lab at 0%.
- Control for the boss reading: games/delve at 30cf27e6a~1, whose last boss is Aldous Stowe, the boss the owner said
  "just kind of sits around and does nothing" (the careless player's quiet: 63%, targets.ts fights.quiet-line). Theory:
  his moves guard, mend or wait, so my reading puts him over the 25% line; if his moves show threats the strongest
  player answers, my reading passes him, and it would have missed the owner's complaint.
- Wrong: my reading put Aldous Stowe at 0% (in the lab, from the starter, he hits every turn). His moves turn on the
  run's flags: holding the warmth, the song and the dew, Blow, Call the Household and his mending do nothing, and the
  owner's run held them. The lab now reads a boss twice, as dealt and holding every flag the content keeps, and a boss
  fails on any route (of at least 20 turns after set-up) over the line. Theory for the rerun: holding every flag Aldous
  idles well over the line, and today's King does not.
- Wrong again: holding every flag, Aldous Stowe idles on 10% of 212 turns (21), overall 5%: his other moves still hit,
  break walls and rime blocks, all threats by LN74's words. Counting a hit only for what passed standing defence moved
  nothing. So content.boss-threatens passes the boss the owner called idle; fights.boss-acts (the careless player,
  63%) is what fails him. Not reproduced: the control the line should sit beside. The idle line stays proposed with the
  plants as its only failing controls.

## Done (2026-12-11)

Typecheck clean but games/delve/client (the trunk's). harness/test 435, harness/brief/test 84, harness/checks/story/test
50 (1 skipped), harness/test/dryrun 33, the discover tests touched 55: all pass. `pnpm yard ledger check`: ok. The trunk
merged at 31a40cbd1 and again before the end. Scratch caches deleted; the readings stay in yard-hs-scratch/b/read/.
The report: yard/notes/harness-HS-b.md.
