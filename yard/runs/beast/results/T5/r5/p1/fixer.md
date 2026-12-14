# T5 r5 p1: fixer

Stage T5 (probes) of `beast`, round 5, on the cage pack. I fixed the triage's eleven findings (F1 to F11) at their
causes, fixed the two misreadings that failed the gate's `fights.every-fight-ends`, and ran the gate again.

The work is in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`), uncommitted, on `2fee7ea33`,
beside the triage's own edits (forks, plan comment, variants, `test/probes-r5.test.ts`). Scratch, the gate's log and
the probe scripts: `yard-trunk-lanes/beast/scratch/T5/r5/p1/fixer/`.

## The gate

I ran `pnpm yard check --stage T5 --game beast` in the lane after the last edit, at `2fee7ea3371f+dirty`. The log is
`gate2.log` and the verdicts are `gate2-T5.json`. **Every gate check passes.** Two bands fail; they are listed below.

| Check | Verdict | Was (triage) | Note |
|---|---|---|---|
| fights.every-fight-ends (gate) | pass | **fail** | It read 1364 fights, and none is a soft lock. The two misreadings are fixed (below). |
| content.act-seams, content.board-ways, fights.harder-pays, players.wins-through (gates) | pass | pass | |
| content.counts-explained (band) | fail | fail | Hype now passes: it stands in 59 fights and does something in 46, against 137 and 0 before. Left: open dares (13 of 53 fights; O4), the big noise (14 of 59; O5), and Fright and panic raised by the turn in 1 fight by The Stick of Chalk (O6). |
| content.dud-census (band) | untrusted | untrusted | Rattle the Bars (-0.19) and Double Dare (-0.29) are below the line. Never Seen Anything Like It is no longer below it. No card moves while the player is the cause (O2). |
| balance.growth-pays, content.boss-threatens (bands) | untrusted | untrusted | The player is the cause: the wide search beats 8.7% of turns (O2). |
| bold.far-stronger, content.card-words, content.count-twice, fights.safe-wait (bands) | pass | pass | |
| content.player-cause, players.growth-use (advisory) | pass | pass | |

The first run (`gate.log`, `gate1-T5.json`) read the same except one line. Its dud-census was stale, because I changed
the dare's count claim while it ran.

## The findings, fixed

Each has its test in `yard/games/beast/test/probes-r5.test.ts` (the triage's, two extended), which fails without the
fix.

| # | Fix | Where |
|---|---|---|
| F1 | A typed "End turn: shut the door on ..." is its own payload, `shut`, taken only while pressing would shut the door; "the cage bursts" is `burst`, taken only while it would burst. Anything else is refused in words that say what the end of the turn does now. | `mechanics/cage/index.ts` `read`, `problem`; `words.ts` `REFUSED.press` |
| F2 | A dare lost as the run's last fight clears (the last act's boss) lands its forfeit as the fight closes, the Stunt Mat taking the first. It never takes his last health, because core wins the run as that fight closes. Promise 19 and the rule `dare.cleared` say so. | `mechanics/dare/index.ts` `lastFight`, `landLast`, `run.close` |
| F3 | The Bullhorn's card counts at the Loud it has as it lands: big under Make Some Noise! and in the big noise. | `mechanics/cage/rules.ts` `noise` |
| F4 | Double Up+ puts up 3 bars, then doubles them. A Hundred Days+ also draws a card. No card's better face is its base face. | `mechanics/cage/cards.ts` |
| F5 | The Rest row is one bunk room that every route runs through (`through: { 10: "rest" }`). The story's own table names it among the places "where every route meets". Its choice is to sleep or to have Ruth read a page. | `content/map.ts`; `test/map.test.ts` |
| F6 | "Last One In would ..." and "A Hundred Days would ..." show only while that card is in his hand. | `mechanics/cage/words.ts` `cageView`, `cageObserve` |
| F7 | The rule now does what the words say: The Big Reveal and Cool Down read the Hype they spend. Under Confetti Cannon they spend half and read half. The kept half feeds the readers that do not spend Hype (The Unboxing, Crowd Barrier, Megaphone) and Go Viral. | `mechanics/cage/rules.ts` `spendHype` |
| F8 | Hype is on the screen only in a fight whose deck holds a card that reads it (a reader, a converter, Megaphone or Go Viral). A trophy's Hype or a maker's alone does nothing, so it is not shown. | `mechanics/cage/words.ts` `cageView` (`HYPE_EVS`) |
| F9 | A thing that got out keeps at least one Cornered stack whatever its next hit (a hit of 1, a move with no hit, a prize). | `mechanics/cage/rules.ts` `corneredStacks` |
| F10 | A prize's line says only the prize. The chassis says the lost move. The cage's `counted` event is gone because the chassis's status line tells the count. A foe's health coming back is said in the game's words: "Hall Moth 1 gets back 4 nerve, to 4." | `words.ts` `cageLine`; `types.ts` `CageEvent`; core `Words.foeRecovers`; protocol `narrate.ts` |
| F11 | Core's `kept` keeps the last copy, not every copy. The shop offers every copy of Put Up Bars and Duck while another stays, and never the last one. The text game's shop says which cards and why: "Never your last Put Up Bars, Duck or Hello, Everybody!: Nan keeps one of each in every deck, because every cage needs bars, a calm and a noise." | core `run/fence.ts` `removable`, `keptNames`, `observe.ts` `FenceView.kept`, `Words.keptWhy`; protocol `text.ts`; `content/index.ts` |

## The gate's misreadings, fixed in the sim (gameplay lane: `yard/packages/sim`)

- **Work cashed in is not work undone** (ask `T5-loss-read-as-lock`). The soft-lock reading counted "push in the
  cage" as the player's work undone each time it fell to nothing. By rule, it falls to nothing every time a door shuts.
  A turn whose work the fight's progress took (a door shut, a step filled) is no longer read as undone. `TurnLog`
  carries the modules' progress at each turn's start. Test: `packages/sim/test/fight-ends.test.ts`, "reads a count the
  player raised and the fight's progress then took as spent, not undone".
- **Healthy is half his most health too** (ask `T5-lock-healthy`). The Gym, begun at 13 of 70 and lost in two turns to
  a hit of 14, was read as a lock because he still had half of the 13. `stillHealthy` now asks for half the health he
  began the fight with and half his most. Test: `packages/sim/test/soft-lock.test.ts`, "reads the hero healthy at half
  the health he began it with and half his most, never at half of a fight begun near death".

The two asks went to the harness, but the files are the gameplay lane's, so I fixed them here. The harness can close
both asks against this change.

## Tests that moved with the fixes

- `cage.test.ts`: the typed end of the turn now reads `shut` and `burst`, and `problem` refuses a press typed as what
  it does not do.
- `cards.test.ts`: Double Up's better face (20 from 7, not 14). Confetti Cannon's Big Reveal now frightens by the half it
  spent.
- `rules.test.ts`: the Confetti line, and the `counted` event dropped (the count is still checked on the thing).
- `counts.test.ts`: Hype is read like the big noise, as 0 in a deck with no card that reads it.
- `words.test.ts`: the hand rule's words, and Hype is not shown for a trophy's or a maker's Hype alone.
- `dare.test.ts`: the open dares' claim is the turn's end, where play shows the cost.
- `pack.test.ts`: promise 14 is held at a shop the run reached: no last copy offered, and the page's line is there. Its
  break is now the starter's one Hello, Everybody!.
- `map.test.ts`: the Rest row is one room, from the guard post to the boss.
- `packages/core/test/run/off-duty.test.ts`: a kept card beside another copy can be removed, the last cannot, and
  `keptNames` names it.

Suites: beast's fast tests, core's and protocol's (94 files, 802 tests) and the sim's (65 files, 532 tests) all pass.
The harness's fight-ends tests pass too. `tsc` is clean for `games/beast`, `packages/core`, `packages/protocol`,
`packages/sim` and `packages/client`.

## Documents amended

`docs/yard/beast/mechanic/synthesis.md`: four sentences these fixes made false. They are the kept cards (2.2), the
map's spacing (12.6), and promises 14 and 19 in the table of section 20.2. `bible/plan.ts` promises 14 and 19 say the
same, with a comment naming this round.

## The forks

The triage closed all seven forks in `bible/forks.json`, the plan and the variants, and `test/variants.test.ts` holds
them. I kept them as settled. None of my fixes moves a fork's arm. F7 changes how a converter reads Hype under Confetti
Cannon, which no fork measures. No fork stays open.

## The job's readings

- **Strength**: no card carries a deck (bold.far-stronger passes). Nothing to do.
- **Player cause**: the player is still the cause, and no beam reads trusted (the triage's probe at beams 20, 30 and 60
  and a node cap). The cause is in the turn search (`packages/sim/src/turn-search.ts`): it ends a turn with a full hand
  of playable cards. That waits on asks `T5-end-turn-full-hand` and `T5-search-order` to the harness. At the final
  gate the wide search beats 8.7% of turns. While the player is the cause, no census, growth or boss reading moves a
  card. So the two census duds (Rattle the Bars -0.19 and Double Dare -0.29) keep their numbers, and the triage's
  theories for each stand as the next round's data. Never Seen Anything Like It is no longer below the line.
- **Growth**: growing pays (24% and 49% against 10.5% for taking none).
- **Boss**: the Counting Man threatens every turn after set-up.
- **Fight ends**: no fight cannot end. The gate's two soft locks were misreadings, fixed above.

## Late notes placed at T5

- LN255: taken (F11).
- LN250 to LN253: tuning data. It waits on a trusted player (O1 below). I moved no number.
- LN254: confirmed by the triage, and fights.safe-wait passes.

## Kept, and why

The triage's forks, plan comment, variants and failing tests are kept. Its F11 test is reworded: the shop removes one
card a visit, so every copy of a kept card is offered while another stays, as each Surprise! is, and the last is never
offered. Round 4's method and its still-open asks are kept, as the triage kept them.

## Decisions the owner may overrule

- **F7, the rule follows the words.** A converter reads the Hype it spends (promise 17; LN139, LN141). Under Confetti
  Cannon the cash-in is halved and the other half is kept, not paid out twice. To overrule: `spendHype` returns all of
  the Hype, and Cool Down and The Big Reveal say "for each Hype, then spend it".
- **F5, the Rest row is one room where every route meets.** The other way was a last row of mixed kinds (Rest, Shop,
  Stores). I kept the story's row (story synthesis 6.1's table; LN192). To overrule: drop `10: "rest"` from `through`
  and set `beforeLast: ["rest", "shop", "stores"]`.
- **F11, `kept` keeps the last copy.** The other way was to keep one card in place of one kind. Every copy is offered
  while another stays, and the last copy never is (LN255, LN153). To overrule: `removable` in core `run/fence.ts`.
- **F2, a last-fight forfeit never takes his last health.** Core wins the run as that fight closes, so a forfeit that
  ended the run there would leave a won run with no health. To overrule: drop the floor in `landLast`, and core would
  also have to lose the run there.
- **F4, the two better faces are drafts.** Double Up+ puts up 3 bars before it doubles, and A Hundred Days+ draws a
  card. A3 writes the pool's faces. To overrule: `cards.ts`.
- **F8, Hype shows only with a reader.** It used to show once any card named it. Where only makers named it,
  content.counts-explained read Hype in 40 fights, and it did something in none of them. With the reader rule it read
  59 fights, and it did something in 46. To overrule: `HYPE_EVS` in `words.ts`.
- **The dare's count is judged at the turn's end.** The sentence now says when the dare is judged and when its forfeit
  lands, and the claim moved to `turn-end`, where play shows the cost. To overrule: `DARE_COUNTS` in
  `mechanics/dare/index.ts`.
- **The two sim fixes are made in this lane.** The asks had gone to the harness, but the files are the gameplay lane's
  and they were the gate's one blocker. To overrule: revert the hunks in `fight-ends-read.ts` and `soft-lock.ts`.

## Asks filed

- `T5-kept-page` (to harness): the shell's shop page draws `FenceView.kept` and `Words.keptWhy`.
- `T5-count-money` (to harness): the counts reading has no move for money, so a won dare shows nothing.

## Open, worst first

- **O1 (worst 2).** No route carries Act 2: the Show clears 5 acts of 40, the Volume 0 (LN250, LN252; tuning T1). This
  waits on a trusted player (`T5-end-turn-full-hand`, `T5-search-order`) and on A3's pool (LN256).
- **O2 (worst 2).** content.dud-census, balance.growth-pays and content.boss-threatens are untrusted: the measuring
  player ends turns with a full hand (`T5-end-turn-full-hand`, `T5-search-order`). The two census duds (Rattle the
  Bars, Double Dare) wait on that, each with the triage's theory.
- **O3 (worst 2).** The elites are read in the lab only. The Hall Monitor cost 23 to 32 health in model-d's runs
  (`T5-relic-value`).
- **O4 (worst 1).** content.counts-explained (band): open dares show what they do in 13 of 53 fights. Only a lost dare
  shows, because a won dare pays money and the reading has no move for money (`T5-count-money`).
- **O5 (worst 1).** content.counts-explained (band): the big noise shows what it does in 14 of 59 fights. Theory: the
  reading's players play Air Horn and Wall of Sound before the big cards. That play order is the reading player's,
  not the card's.
- **O6 (worst 1).** content.counts-explained (band): Fright and panic were raised by the turn in 1 fight. The cause is
  The Stick of Chalk's Fright at a door shut at the turn's end, which the sentences ("my scares and my noise") do not
  name. Adding "the turn" to the claim would fail every reading in which no Chalk is held.
- **O7 (worst 1).** A Hundred Days is worth less at a boss than Steel Bars (LN251, tuning T3). It waits on a trusted
  player.
- **O8 (worst 1).** The shell's shop page does not draw the kept line (`T5-kept-page`). The text game does.

## Done, and what is open

Done: F1 to F11 fixed at their causes, each with a failing-then-passing test. The two misreadings behind the gate's
`fights.every-fight-ends` failure are fixed in the sim, with tests. Hype is shown only where a card reads it. The dare's
count claim now matches play. Four false sentences of the synthesis are amended. Two asks are filed. The gate is shown
above.

Open: O1 to O8 above. Asks still open that the seats met again: `T4-hero-lost`, `T4-incoming-hold`, `T4-nan-order`,
`T4-zero-pay`, `T4-row-counts`, `T5-trophy-leave`, `T5-card-now`, `T5-offer-gloss`, `T5-text-intro`, `T5-target-slot`,
and gameplay's story asks for A1 and A4 (`T5-gus-early`, `T5-room-story`, `T5-walked-hard`, `T5-barricade-close`,
`T7-close-true`, `T7-ruth-cold`, `T7-room-lines`, `T7-cell-nine-line`, `T7-tenant-moth`).
