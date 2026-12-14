# T5 r2 p0 fixer: only-skating's probes, the look round's fixes

The lane is `yard-trunk-lanes/only-skating/gameplay` at `78c6c7500`, uncommitted. I worked the three lookers'
findings (`looker-rules.md` 1 to 12, `looker-screen.md` S1 to S13, `looker-first-timer.md` 1 to 9) and the late notes
placed at T5. Scratch: `yard-trunk-lanes/only-skating/scratch/T5/r2/p0/fixer/`. Every new regression test is in
`games/only-skating/test/probes-t5-r2.test.ts`, named by its finding; each fails with its fix put back to HEAD
(scratch `without.sh`). All 473 fast tests of the game pass, and the other games' 3,891 fast tests pass on the core and
protocol changes.

## The gate, read where I could read it

| Check | Class | At this tree | How read |
|---|---|---|---|
| `content.boss-threatens` | band | every boss and elite idles 0% to 7% (the Unbending 0%, was 30%) | `discover:boss`, scratch `boss.md` |
| `fights.safe-wait` | band | elite tier: waiting 4 turns costs 13.0 in the middle fight, line 4 (was 3.0); normal 7.0, boss 18.0 | the check's `readWait`, scratch `wait.ts` |
| `content.map-made` (not T5's) | | 0 of 4,500 maps faulty | scratch `mapcensus.ts` |
| `players.wins-through` | gate | the bare starter wins 20 of 200 (round 1: 18); the dead-card arm 5 | `discover:census --cards nothing`, 200 dev seeds |
| `content.board-ways`, `content.act-seams`, `fights.harder-pays` | gate | pass | `pnpm yard check --check` |
| `content.card-words`, `content.count-twice` | band | pass | `pnpm yard check --check` |
| `content.counts-explained` | band | fail: Ridden shows what it does in 21 of 67 fights (was 19 of 61): finding 1's cause | `pnpm yard check --check` |
| `bold.far-stronger` | band | not moved: the harness's reading (ask `T5-strength-credit`) | |
| `content.dud-census` | band | not re-read here; the gate's job reads it (finding 6 below) | |

`pnpm game` was not run (the integrator's). The harness's tests fail one test at the base too (ask `T5-away-runs-live`).

## What changed, by finding

**The screen (worst 3 and 2).**
- **S1, rules 8, first-timer 2: each end of the turn is priced, and a bail is named.** The line's view prices every
  end open to her on a copy of their turn (core `forecastTurn`, now exported): "If you land: you take 10." and "If you
  ride on: you take 12, and the line bails at Long Mask 1's hit of 12." (or "a Hold keeps the line", "Marble Bearings
  saves the line", "the line holds"). Each number is the health that end then takes (test). Timed on greedy and t2
  runs: no cost I could measure.
- **S2: a bail and a spent Hold come after the hit that causes them.** Core gains a module member `afterHit`, run after
  a hit on the player has landed and before the fight settles. The line decides a Hold, a bail or Marble Bearings' save
  before Block, as before, and does it and says it after the hit; a loot hit's coin is taken there too. The bail is
  said before the Ridden it ends, and a foe's state that ends is said as that foe's alone, never after another's colon
  (protocol `narrate`, under `statusEnds: "ends"`).
- **S6: a foe a landing fells is hit for what fells it**, and the rest goes on: 13, 13 and 4 for a line of 30 on three
  Troopers, where it read "hit for 30 and it takes 30".
- **S3, first-timer 7: Walk on says "take no more" once a gift is taken; taking a gift says so** ("You take Grip from
  the dark gods. You owe them 1 debt now."), a new debt event `taken`. The price reads "a debt to the dark gods".
- **S4, first-timer 1: a gift's price says its Bailiff's size** at what she owes now ("a Bailiff (30 health, hits 9)"),
  that each other debt makes every Bailiff half again bigger, and that a 720 lets a debt go.
- **First-timer 4: the debt's progress.** A let-off names the debt and the landing ("A 900. The dark gods let Speed's
  debt go: ..."); a Bailiff stands on the board as "Luck's Bailiff" or "Debt's Bailiff"; a paid debt with no gift no
  longer says he takes its gift.
- **S8: the seams say no picture key.** A new game word, `pictureKeys: "unsaid"`, says a cutscene picture by its lines
  alone; the first game's `[panel.a1.book]` form stays, as its words table and test hold it.
- **S9: a fight's closing line is Scuff's** (`toldBy: "hero"`).
- **S10: the seize names the seizer.** **S7: Penance** reads "hits you 1 for each trick you played this turn, a hit of
  its own, and 3 damage".
- **S12, first-timer 6 and 8:** the line's status reads "The line has ridden 1 turn: every hit on you is 2 more (each
  foe's Ridden)", so only the foes' chips say Ridden; Hold says what it does; the landing's reckoning names a Rattled
  foe's half again.
- **S11, first-timer 5: an unnamed fight stop deals a fight no stop of its map names** while the act holds one (core
  `dealOnEntry`; beast's maps pass the same tests).
- **S13 and first-timer 8, smaller words:** "you" for the hero in every line the line says; refusals in core's form
  ("you are Roped: no grinds this turn"); the grab "you land only on the one who grabbed you"; Gun Crew "fires twice a
  round of five moves, and hits 2 more each round"; the Strongbox's note; Speed "on a turn after your line rode through
  their turn"; the debts owed counted ("Luck and 2 with no gift"); "one more debt: 3 in all".
- **First-timer 3: the run opens on its story.** The pack's `intro` is the story's zine and call, line by line (the
  Deep End, the 720 on its wall, Wheels's "It never ends well", the Levy's order for her booty).

**The rules and the pack (worst 2 and 1).**
- **Rules 2: Wind Up's half turns unwind** once the spin tricks' own are gone: a Frontside 180 and two Wind Ups ridden
  read 540, 360, 180, 0 (was 360 for good). The leaf's reading of a riding line unwinds the same way.
- **Rules 4, band `content.boss-threatens`: the Unbending's wall shoves** (the Captain 5, the Sentry 4) as it goes up.
  The knights' party test reads an armour turn as Block with a hit under its biggest.
- **Rules 5, band `fights.safe-wait`: every hard fight's threat grows the longer it runs**, one move a round, shown on
  its intent and said in a trait: the Captain's hammer +3, the Provost's pistol +3, the Cathedral's organ +1 a hit, the
  Huntsman's knife +4, the Gorged Crawler's gnaw +1 a bite, the Oathless's swing +3. The plain player now loses 6.3 an
  elite fight (was 3.1).
- **Rules 9: the Levy and the Oathless say why their hits grow** (traits: "Its hits are 1 more for each other Trooper
  standing"; "His hits are 3 more for each debt you owe, Sign Here's too").
- **Rules 10: Frontside 180 costs 0** (LN85, LN88): the free half turn a spin deck winds beside its costly spin tricks,
  where it did Kick Turn's work less its Block. The page's worked example keeps its numbers (turn 5 has an energy
  left); the page's card table says it.
- **Rules 6, band `content.dud-census`: the player prices a Bailiff by the turns he stands.** A lone Bailiff stands his
  health over what her deck lands a turn (its trick numbers over its cards, three plays, twice for a deck that can turn
  a 720, Winded), never under the old 1.2 (weigh.ts `landsATurn`). The starter's Act 1 Bailiff now stands 2.4 turns, a
  spin deck's 1.25. Priced so, the run policy left all 222 gifts of 20 runs, so the always-on gifts are priced by the
  leaf's own prices too: Nerve's share 0.5 (2 Block a turn over four turns, half of it meeting a hit), Luck's 0.4.

## The job's readings and the late notes

The offer, on the selective drafter's whole runs, the `letoff-when` owes arm, 200 dev seeds an arm (scratch `offer.sh`):

| Tree | Weighed | Never | Always | Runs that take a gift (won) | Never take (won) | Gifts taken (Nerve) |
|---|---|---|---|---|---|---|
| at the round's start | 166 | 174 | 12 | 122 (83.6%) | 78 (82.1%) | 182 (124) |
| a Bailiff priced by his turns | 164 | 166 | 10 | 56 (89.3%) | 144 (79.2%) | 75 (37) |
| that, Speed every turn, Air on any spin, each debt doubling every Bailiff | 163 | 166 | 4 | 56 (85.7%) | 144 (79.9%) | 75 (37) |
| **kept**: priced by his turns, Nerve 0.5 and Luck 0.4 | **161** | **166** | **10** | **108 (84.3%)** | **92 (76.1%)** | **147 (95)** |

- **LN373, LN323: a strong player takes some.** The selective drafter takes a gift in 108 runs of 200, and those runs
  win 84% against 76% for runs that never take one: the power is worth taking where the weighing takes it (LN315). The
  run policy takes 8 of 222 gifts shown in 20 runs, the lookahead 4 (the hub's sweep test): both weigh and mostly
  leave. Why a gift is so seldom worth it: it works only until the act's boss, where its Bailiff comes and takes it
  unless a 720 let it go, so it is worth its share of the plain fights left; and three of the five pay only on a ride.
- **LN348, LN324: the arms' order.** Taking everything is the worst way to play on every tree (4 to 12 of 200).
  Weighing ties refusing (161 to 166 against 166 to 174). Theory: at 80% of runs won, the arms can differ only on the
  runs lost, and the gifts a judging player takes help the runs it would win anyway. Open.
- **LN351: Nerve is 95 of 147 gifts taken.** Theory as the note says: Block every turn keeps her breath, so it softens its
  own debt; it is the one gift that pays on a plain turn of every fight. Open with LN348.
- **LN346:** every number here is played on the built rules (`bellMetal` "second").

- **LN350 and rules 1: why a ride never bails.** Every hit of their turn is on the screen before she ends hers (promises
  3, 8, 30), and a Hold spent holds the whole turn, so a ride bails exactly when their hits pass her Block and Hold: a
  known result, never a risk. The searching player rides only where it holds. The screen now says so too (S1). The risk
  the page is built on needs something unknown at the choice; that is a rule of the plan, and it stays open (below).
- **LN352:** the parties whose want acts on a riding line (polish, fee, hiding, net, heave) wait on the same cause.
- **LN347:** holds as mended in round 1: runs that never landed a 720 win 50 of 77 on the kept tree.

## Forks

Ten forks stay closed as round 1 wrote them. `letoff-when` stays open as the variant `standing`: weighed still does not
beat never on the owes arm, so its measure cannot tell the arms apart (`bible/plan.ts` `FORKS`, dated). One fork open.

## Routes each arm leaves

As round 1 wrote them; this round moved no route's cards but Frontside 180, which a 720 deck now winds in for free.

## Decisions

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| Price a Bailiff by the turns her deck needs to fell him | The page's 1.2 hits | Looker-rules 6: twelve starter runs with Ask Them, all lost, each Bailiff standing three turns or more | `weigh.ts` `landsATurn`; `weigh.bailiffHits` stays the floor |
| Nerve share 0.5, Luck 0.4 | sim7's 0.3 and 0.2 | Priced right, the run policy took 0 of 222 gifts; at 0.5 and 0.4 it takes 8, the lookahead 4 | `tuning.ts` `weigh.share` |
| Keep Speed, Air and the Bailiff's growth as built | Speed every turn, Air on any spun landing, each debt making every Bailiff as big again (measured: weighed 163, never 166, always 4) | No gain for judging; it broke the page's worked example and promise 16's words | `tuning.ts` `SMALL`, `bailiff.perOwed` |
| Every hard fight grows one move a round | A clock of the fiction elsewhere (the room) | Band `fights.safe-wait` failed on elites only; bosses that grow pass | `content/act1.ts` `eliteRounds`, the act 2 and 3 foes' `grows` |
| Frontside 180 costs 0 | +2 to its trick (round 1's, which broke the page's turn 5) | Census +0.66 against Kick Turn's +2.10 | `cards.ts` `frontside_180` |
| `pictureKeys: "unsaid"` a game word | Drop keys for every game | The first game's words table (W1, W2) and its test say the keys | `content/index.ts` words |
| Core `afterHit`, `forecastTurn` exported, `dealOnEntry` prefers a case named nowhere | A game-only workaround | A bail cannot be said after its hit from `beforeBlock`; every game's tests pass | the core diff |

## Open, worst first

1. **A ride never risks a bail (rules 1, LN350, LN352; worst 3).** The cause is above; the mend changes the plan's
   promises 3, 8 or 9 (what the screen shows is dealt, the intent shows Ridden, a bail is a hit past Block). Two
   variants, each settled by the bail count and the ride share of the strongest player's whole runs: (a) the
   Forewarned's hiding for every party once the line has ridden a turn, Hold the visible answer; (b) a bail that keeps a
   share of the line, so a ride into a known bail is sometimes the right play. Riding stays at 9.7% of turn ends and
   0.01 bails a run.
2. **Ridden's count shows what it does in 21 fights of 67 (band `content.counts-explained`).** Finding 1's cause.
3. **The offer: weighing ties refusing (LN348, LN351, LN322; worst 2).** The table above. Refusals stay over 90% for
   every player.
4. **Ask Them and Borrowed Air (band `content.dud-census`).** The play is mended (a Bailiff priced by his turns); the
   census still adds each to a starter that cannot turn a 720 (ask `T5-census-partners`).
5. **The stash's scene plays after the stash (screen S5; worst 2).** The home scene is a row scene on the row after the
   stash; the gift now names its giver, but the gods' line still comes after. Placing the story's voices is A1's
   (`content/act1.ts`).
6. **The last row is two to four Rests that look alike (rules 11, screen S13; worst 1).** One Rest through the row made
   1 of 4,500 maps meet the Oathless twice on a road (Act 3 holds one hard fight for up to three hard stops); a second
   Act 3 hard fight (A3, A4) lets it through.
7. **Penance's first hit shows no number of its own (screen S7; worst 1).** Its words name two hits; the number is
   counted as it acts.
8. **Smaller words left (worst 1):** the map's Ahead line names no boss part; a seized trick counts as "Exhausted"; a
   riding line lists cards that are back in the hand; "The Pay Wagon 1" (not seen again here).
9. **A hard fight's part can be two dead picks (first-timer 9; worst 1).** The pool's (A3).
10. **`bold.far-stronger`**: the harness's reading (ask `T5-strength-credit`). **The boss reading of elites** stays in
    the lab (ask `T5-boss-elites`).

## Done

- Looker findings fixed: rules 2, 4, 5, 6 (the play), 8, 9, 10, 12 (most); screen S1 to S4, S6 to S13 (S7 in part);
  first-timer 1 to 4, 6, 7, 8 (most). Each with a test that fails without it.
- LN350's cause found and put on the screen; LN373 read; LN348 measured on three tunings.
- No ask filed this round; asks `T5-strength-credit`, `T5-census-partners`, `T5-boss-elites` stay open with the harness.
- Late notes at my last read: 53 rows, unchanged since the start; each row's status is in the result.
