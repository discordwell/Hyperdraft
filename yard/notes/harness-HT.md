# Harness unit HT: a player as good as the game's own, a boss that must threaten, fights that must end

You said "Play smart. Try to figure out a theory for why this stuff does it", that a boss "has to do things to
threaten you, the player", and that a weak card is "good data". What the harness now catches before you play:

- On your second game its best player is as good as the game's own: 95 wins in 200 where the game's player wins 91.
  It picks what to forge by trying each choice a few fights ahead. A search five times as wide beats one of its turns
  in a hundred or fewer, so its card, deck-growth and boss numbers are trusted and the stages act on them.
- A boss that waits and then does nothing to you fails. A boss turn counts only if it costs you health, cards or Block
  you just laid, or would have if you had done nothing. Aldous Stowe, as you played him, fails. A boss that sets up for
  two turns and then ramps passes, and so does one you sometimes kill on turn one.
- A fight nobody can finish stops the stage, with the seed, the board and why. The fix has to be in the rules: what
  repeats costs more each time. A turn limit or a skip button is not allowed.
- A problem that stops a player going on can't be left on a list, and a note about one round's focus can't excuse
  leaving twenty findings unfixed.
- A card that is fine as found but breaks a deck once raised fails: on your second game, Temper. A card that finds
  cards is judged in a grown deck too. Today it calls Raise the Fold and Hone duds, each with where it costs you.

What it still misses: on the Beast, the fight that never ends (Cell Nine) is met by the game's expert on one seed, but
the check's own player dies a few fights earlier there, so the check alone would pass it; the screen stage is told to
fix it. A boss verdict from your own play can rest on one turn. And the 95-to-91 match is on an earlier build of the
second game: on today's build every player, the game's own included, loses every run by the second act.

---

## For the maintainer

Branch `yard-ht-a`: builder A's commits, builder B's (merged `85b358341`) and C's (merged `abeef7667`), the checker's
changes, and `origin/yard-trunk` (merged `a0be77a63`, and `2c6273e80` with the first game's last story wave). The
independent check, every reading and each theory beside it: `yard/notes/harness-HT-check.md` (log
`ht-check.notes.md`). The builders' reports: `harness-HT-a.md`, `harness-HT-b.md`, `harness-HT-c.md`.

### What was built, with its commits

| Item | What | Commits |
|---|---|---|
| A1 | A module's act on a reward screen is scored (the forge was never taken there) | `bbdfe6dc3` |
| A2 | P4's run search over a module's acts between fights (`--la-kinds hub`), a graded death | `f55ea746e` |
| A3 | The turn search's kill probe and the loss plateau's ranking, `--probes 1` | `d629587ea`, `57f6c41cf`, `8ec118c4f`, `de3f08e0e` |
| A4 | The reading of fights that cannot end: `FightEnds`, `pnpm sim:ends`; a stall counted apart in the lab and harvest | `f5cb24e5f`, `0f21202ab`, `3e1b23538` |
| A5 | The run's own first choice, `Content.firstChoice` (at "start" or "firstFight") | `9310b95c1` |
| A6 | A stop of one thing or another, `StopDoes` either | `c0fa01840` |
| A7 | Asks: `session new --arm`, the hidden count, the lab's slot at a tier | `cab7ea4ce`, `ebffafeaf`, `9091b5579` |
| B1 | `content.boss-threatens` on what each foe turn cost the player who was there (LN74); `boss.due-within` | `bb914ceba`, `8e02fa5d6`, `418a5ddf5`, `d2d9e45df` |
| B2 | `fights.every-fight-ends` (gate; `B5.29-fights-end`), made by the gate and T5's job | `8afefbc1d`, `f217a2d05`, `aaec8d5e1`, `0de841b1d` |
| B3 | Strength at the tiers a run reaches, `pnpm discover:tiers`, in `bold.far-stronger` | `0143948f2`, `1d0ae70da`, `9f4b2fe1a`, `241be20ba`, `fb8d740fe`, `6443362b3` |
| B4 | The census reads a failing card in a grown deck | `ec266afb2`, `02f951fa8` |
| B5 | LN73, LN76, LN78, LN80, LN89 bound; routes asks; a gate's measure outside a lane's tree | `8e02fa5d6`, `d4be8ea5b`, `7f9433cb5` |
| C1 | A late note never excuses a finding (`noteExcuses`) | `9372e6c7d` |
| C2 | A defect that blocks play is a gate (`BLOCKS_PLAY`) | `e1425c996`, `18210605d` |
| C3 | The chassis's words a game says its own way (`statusEnds`, `hits`, `money`, `outFirst`, `relic`) and seven lines mended | `b81bbda9f`, `4e4d87e43`, `863953d2f`, `849d36baf` |
| C4 | The story reader: a boss's forms one scene, step lines, the late case; `Story.onePerson` | `91b58a0eb` |
| C5 | The screen-stage asks; the wiki's flag sentences | `5dc433953`, `951ba1924`, `4c46d1b5b`, `230b8e325`, `d57dc7f00`, `62f13649a` |
| Check | The measures play by the run search (`measuringRung`), at the beam the game states; T5's text and the player's reading name the beam file | `cdd3a45ca`, `cb9bb4dd1`, `97463c0ff`, `4dda163c7` |
| Check | `Words.opening` titles the run's first choice | `0dcc15118` |
| Check | A play-blocking item never waits on an ask; a note's excuse read in other words; the fixer's duty says so | `6f9f5c481`, `a035af710` |
| Check | The player's and the fight-ends readings stale by engine, players and the measuring player; a census by another measuring player stale | `7c09b5835`, `dcffa0279` |
| Check | `herd.test.ts` reads the caged foe by its number | `b47c1bb4c` |

### Each ask, answered by id (the words each answer carries are in the commands below)

The second game (`--game delve`), answered: T5-first-morning, T5-strength-tier, T3-rides-by-damage, T4-routes-copies,
LN73-holder, LN76-holder, LN78-holder, LN80-holder, LN89-holder, T5-take-partial, T5-status-zero, T5-client-loop,
T5-frames-reload, T5-offscreen-marks, T5-hidden-incoming, T7-pay-title, T7-card-metal, T7-flash-turn, T7-loop-projects
(C's `62f13649a`, which C did not list).

The third game (`--game beast`), answered: T3-map-rules, T5-armplay, T5-unknown-passed, T5-strength-out,
T4-fright-say, T4-hero-health, T5-hit-forms, T7-draw-separator, T5-wayin-case, T5-foe-names, T7-stop-line,
T7-snap-down, T7-fx-words, T7-harder-near, T7-harder-pay-words, T7-trophy-keywords, T7-moment-truth, T7-flash-blocked,
T7-plan-inks, T7-record-undo, T7-scaffold-projects (C's `62f13649a`, which C did not list).

Not answered, every one the harness's (none asks for a game's own content or tuning):

- delve T3-routes-tier (the routes measure's partner search over raises), T3-wave-leaf (the chassis leaf's price of a
  wave with no turn: it moves the first game's leaf), T5-unless-held (a condition's stopped part, in core),
  T5-census-smith (a road read on a population inside its range), T7-browser-slot (a browser pool in `packages/lock`),
  and thirteen T7 asks filed while this unit ran: T7-cold-read-seat-2, T7-tip-every-control, T7-tip-press,
  T7-rest-bare, T7-tip-shell-more, T7-card-words-budget, T7-plate-tip, T7-names-width, T7-input-port, T7-forced-day,
  T7-pay-order, T7-map-gate-zero, T7-names-fit-room.
- beast T4-hero-speaker, T4-relic-words, T4-map-act-leads, T4-owed-line, T4-door-heads (each a core content or mechanic
  member C named and did not build), T4-money-words and T4-cage-words (answered in part: the words exist, the map's and
  the plan's lines do not read them), T4-probe-held and T4-probe-dares (the probe's walks), T5-clear-line,
  T5-status-count, T5-trophy-leave, T5-close-speaker, T5-card-now, T5-offer-gloss, T5-relic-value (the measures play no
  P4 relic kind, so no measure ever takes a trophy; A's answer holds only for a P4 told `--la-kinds relic,fence`),
  T5-search-order (the play tree's beam), T7-unknown-ahead, T7-junk-words, T7-cold-open-plan, T7-style-screens-scenes
  and T7-batch-floor (`tools/art`), and six T7 asks filed while this unit ran: T7-hand-wells, T7-sweep-press,
  T7-offer-words, T7-fan-names, T7-undo-look, T7-kind-tip.

### What is not built

1. **Long fights read from people's and the lookers' own runs.** The fight-ends gate reads the measuring player's
   runs; where a looker's player meets a fight the gate's player never reaches (beast's Cell Nine on run seed
   1001515), the gate passes it. The boss reading already reads people's fights; this one does not.
2. **A boss reading that weighs a set-up the player's kill never lets land.** People's verdict can rest on one turn.
3. **`noteExcuses` as structure**: a note named in a field of its own, never in an open item's words.
4. **The text game's relic word and the map's money words** from `Words` (`Choose a relic:`, `relics:`, the Ahead
   line's "gold").
5. **`FightOut.cut`** counted apart by the census and the routes (A's note).
6. **`sim:growth` as a check**, comparing only people's runs of the same build.
7. The asks above.

### What each live game's next stages meet, and must change

- **The second game.** T7 (running, round 11): its next gate refuses an open item that gives a note as its reason and
  fails into a fix round on a play-blocking item left at the ceiling, whatever ask it names; it must state `Words.hits`
  "reached" and `Words.statusEnds` "ends" and its skin's `card.frame` "game" for the asks it filed (note below). A1:
  `fights.every-fight-ends` (B's 40-run reading and this branch's measures read every fight ending); the first morning
  as `content.firstChoice` (note below); LN112's runWorth, already placed there. A2: `content.player-cause`, trusted at
  the default beam on today's build. A3: `bold.far-stronger` fails Temper at tier 2 (+25.5 a fight, 3.4 times Cairn):
  make what it lifts need arranging or raise two rivals to it, never a cap; the census fails Raise the Fold and Hone
  (LN111's probe names the Fold's cause). G4: the client draws the run's own first choice (note below).
- **The third game.** T7 (running, round 2): the same gate rules; S21 is already its first work (its late note); its
  words state `money` "prize money", `relic` "trophy", `outFirst` "it is shut in first", `hits` "reached" and
  `statusEnds` "ends", and its run page passes `inks` to the shell's map (note below). A1: `fights.every-fight-ends`,
  which on 200 runs of the measuring player passes with 36 slow fights listed (among them the Barricade, lost by both
  players in exactly 100 turns on a kept board: a loop that bleeds the player out) and never meets S21's loop, which
  only the expert meets, on run seed 1001515; Nan's opening choice as `content.firstChoice` at "firstFight", and the
  Rest room as one map kind of rest or study (note below). G4: the client draws both.
- **The first game.** Nothing changes for it: its trace and text digest hold (the trace gate at the final head: 101
  items, 0 differ), and its measures play as before. Its wiki passes C's new `flag-clauses` with the wave's sentence
  meanings.

### The commands, from `yard/` on the trunk after the merge, in order

This branch holds the trunk with the first game's last story wave (`2c6273e80`), so it merges onto the trunk as it
stands. Then:

- `node_modules/.bin/vitest run --config harness/test/vitest.config.ts --maxWorkers=2`
- `node_modules/.bin/vitest run --config harness/test/dryrun/vitest.config.ts --maxWorkers=2`
- `pnpm typecheck`
- `pnpm yard ledger check`
- `pnpm yard ask --game delve --answer T5-first-morning --by "harness HT" --how "harness HT-a (9310b95c1): Content.firstChoice at start offers cards from the game's data before the run's first fight, as a reward screen marked opening that every harness player, the sims and the text game take as any reward; Words.opening titles it (0dcc15118)"`
- `pnpm yard ask --game delve --answer T5-strength-tier --by "harness HT" --how "harness HT-b (0143948f2) and HT-a (9091b5579): bold.far-stronger reads every card again at each tier a run's growth gives by the second act (pnpm discover:tiers: the starter raised to the tier, the card at it, against the dead card) and fails a card that carries the raised starter"`
- `pnpm yard ask --game delve --answer T3-rides-by-damage --by "harness HT" --how "harness HT-b (d4be8ea5b): a deck rides an arranged route only when it holds a partner beyond the copies the starter deals, so a starter that deals the scaler and a partner no longer rides it by construction"`
- `pnpm yard ask --game delve --answer T4-routes-copies --by "harness HT" --how "harness HT-b (d4be8ea5b): the routes measure takes a partner again when its next copy's gain holds on fresh fights, so a scaler that counts copies of a kind reads with up to three of them"`
- `pnpm yard ask --game delve --answer LN73-holder --by "harness HT" --how "harness HT-b (8e02fa5d6): LN73 is held by bold.routes, which holds a game's rows: a build that left one route the only one to reach the line fails it, and bold.one-route fails one route riding every winning deck"`
- `pnpm yard ask --game delve --answer LN76-holder --by "harness HT" --how "harness HT-b (8e02fa5d6): LN76 is held by T1's brief line (how the reference games make a growing deck worth more than a thin deck's consistency), observed in balance.growth-pays's evidence"`
- `pnpm yard ask --game delve --answer LN78-holder --by "harness HT" --how "harness HT-b (8e02fa5d6): LN78 is held by content.dud-census: a card that pays nothing for its place in the bare starter and in a grown deck fails, with its cause measured"`
- `pnpm yard ask --game delve --answer LN80-holder --by "harness HT" --how "harness HT-b (8e02fa5d6): LN80 is held by content.dud-census, which passes a card that feeds the run (its resource spent on raises, the deck no weaker) and fails one whose resource is taken away"`
- `pnpm yard ask --game delve --answer LN89-holder --by "harness HT" --how "harness HT-b (8e02fa5d6): LN89 is held by content.player-cause, which reads the measuring player against a search five times as wide; a player that does not lay the Cairn first is beaten on those turns and named the cause, and every census, growth and boss reading then reads untrusted"`
- `pnpm yard ask --game delve --answer T5-take-partial --by "harness HT" --how "harness HT-c (b81bbda9f): a game that states Words.hits 'reached' tells a hit by what reached health, one form every time"`
- `pnpm yard ask --game delve --answer T5-status-zero --by "harness HT" --how "harness HT-c (b81bbda9f): a game that states Words.statusEnds 'ends' says a status that falls to 0 as over (Lake Eel 1's Ravenous ends.)"`
- `pnpm yard ask --game delve --answer T5-client-loop --by "harness HT" --how "harness HT-c (5dc433953): pnpm game typechecks a shell-drawn game's own client and its tests and runs its unit tests"`
- `pnpm yard ask --game delve --answer T5-frames-reload --by "harness HT" --how "harness HT-c (5dc433953): the frames pass loads the page again after a frame whose page threw or did not load"`
- `pnpm yard ask --game delve --answer T5-offscreen-marks --by "harness HT" --how "harness HT-c (5dc433953): a mark with a tooltip is held inside the window as a control is"`
- `pnpm yard ask --game delve --answer T5-hidden-incoming --by "harness HT" --how "harness HT-c (4e4d87e43): Incoming names a hidden foe's next move where the screen shows it, and the hidden-intents clause covers only the rest"`
- `pnpm yard ask --game delve --answer T7-pay-title --by "harness HT" --how "harness HT-c (849d36baf): screen.harder-way cuts the lead's title from the way's own control alone when it reads the pay"`
- `pnpm yard ask --game delve --answer T7-card-metal --by "harness HT" --how "harness HT-c (5dc433953): a skin's CardSlots.frame 'game' strokes every card's frame in --card-frame and marks rarity by its corner alone"`
- `pnpm yard ask --game delve --answer T7-flash-turn --by "harness HT" --how "harness HT-c (4c46d1b5b): play.spec reads turn ends at LIGHT until a blow gets through, up to four, before it asks for the flash"`
- `pnpm yard ask --game delve --answer T7-loop-projects --by "harness HT" --how "harness HT-c (62f13649a): loops/client.test.ts expects the client template's two projects, harness/scaffold/client and its test project, one folder down"`
- `pnpm yard ask --game beast --answer T3-map-rules --by "harness HT" --how "harness HT-a (c0fa01840) with HP and HR: part 2, a stop of rest or study one or the other, is StopDoes { does: 'either', of: [...] }; parts 1, 3 and 4 were built by HP and HR"`
- `pnpm yard ask --game beast --answer T5-armplay --by "harness HT" --how "harness HT-a (cab7ea4ce): session new --arm FORK:ARM plays the arm's content paths for the run and names it in the run's folder; a size arm is refused by name"`
- `pnpm yard ask --game beast --answer T5-unknown-passed --by "harness HT" --how "harness HT-a (ebffafeaf) and HT-c (b81bbda9f): the map's hidden count, and the text game's line, count only the hidden stops still reachable from where the player stands"`
- `pnpm yard ask --game beast --answer T5-strength-out --by "harness HT" --how "harness HT-b (7f9433cb5): a measure the gate makes when missing or stale is made and read under the game's scratch beside its lanes when the check runs in a lane with no --runs, never in the lane's tree"`
- `pnpm yard ask --game beast --answer T4-fright-say --by "harness HT" --how "harness HT-c (b81bbda9f): health a module takes and names (loseHp's by) is told by its card, never by an over-time status"`
- `pnpm yard ask --game beast --answer T4-hero-health --by "harness HT" --how "beast T5 r2 (ba95a05d4): Words.heroHealth names the hero's health on the run line, a rest's heal and a hit on him"`
- `pnpm yard ask --game beast --answer T5-hit-forms --by "harness HT" --how "harness HT-c (b81bbda9f): a game that states Words.hits 'reached' tells every hit in one form that says what reached health"`
- `pnpm yard ask --game beast --answer T7-draw-separator --by "harness HT" --how "harness HT-c (b81bbda9f): a turn's draw lines take the turn's one separator, a shuffle between them or not"`
- `pnpm yard ask --game beast --answer T5-wayin-case --by "harness HT" --how "harness HT-c (4e4d87e43): the hero's way-in line leads with a capital, the first game's text unchanged"`
- `pnpm yard ask --game beast --answer T5-foe-names --by "harness HT" --how "harness HT-c (863953d2f): a foe is told apart from the caged as well as the standing, so it keeps its name through the fight; typed actions keep their numbers for the parser"`
- `pnpm yard ask --game beast --answer T7-stop-line --by "harness HT" --how "harness HT-c (5dc433953): a stop's tooltip line says its name and what it left as sentences of their own"`
- `pnpm yard ask --game beast --answer T7-snap-down --by "harness HT" --how "harness HT-c (5dc433953): a frozen page's snap leaves a figure the scene names down lying down"`
- `pnpm yard ask --game beast --answer T7-fx-words --by "harness HT" --how "harness HT-c (5dc433953): the words walker skips what the effects overlay draws (data-fx, now in the page contract)"`
- `pnpm yard ask --game beast --answer T7-harder-near --by "harness HT" --how "harness HT-c (849d36baf): on a map a way's words are its own stop's and its own marks', never a neighbour's"`
- `pnpm yard ask --game beast --answer T7-harder-pay-words --by "harness HT" --how "harness HT-c (849d36baf): screen.harder-way reads a relic the harder way pays beyond the plain by Words.relic (absent 'relic')"`
- `pnpm yard ask --game beast --answer T7-trophy-keywords --by "harness HT" --how "harness HT-c (4c46d1b5b): a thing offered marks the game's keywords as a card does; a held thing's tooltip line stays plain"`
- `pnpm yard ask --game beast --answer T7-moment-truth --by "harness HT" --how "harness HT-c (4c46d1b5b): a frame held at a step's moment is not held to the step's last numbers or its next controls"`
- `pnpm yard ask --game beast --answer T7-flash-blocked --by "harness HT" --how "harness HT-c (4c46d1b5b): play.spec reads turn ends at LIGHT until a blow gets through, up to four, before it asks for the flash"`
- `pnpm yard ask --game beast --answer T7-plan-inks --by "harness HT" --how "harness HT-c (230b8e325): RunMap takes the game's inks by part (taken, ahead, open, shut, course, stop, here), each a token of its skin"`
- `pnpm yard ask --game beast --answer T7-record-undo --by "harness HT" --how "harness HT-c (4c46d1b5b): the recorded-run spec takes the first enabled action not taken in the last two, so two that undo each other end"`
- `pnpm yard ask --game beast --answer T7-scaffold-projects --by "harness HT" --how "harness HT-c (62f13649a): loops/client.test.ts expects the client template's two projects, harness/scaffold/client and its test project, one folder down"`
- `pnpm yard note --game delve --by maintainer --placed T7 "The game's words state hits 'reached' and statusEnds 'ends', and its skin sets card.frame 'game', so a hit says what reached health, a status at 0 is said as over, and each card is drawn in its metal, as its asks T5-take-partial, T5-status-zero and T7-card-metal asked (harness HT b81bbda9f, 5dc433953)."`
- `pnpm yard note --game delve --by maintainer --placed A1 "The run opens on the first morning as the chassis's own first choice: content.firstChoice at start names content/seeds.ts's three cards and Words.opening gives its title line, so every harness player, the sims and the text game take it as any reward (ask T5-first-morning; harness HT 9310b95c1, 0dcc15118)."`
- `pnpm yard note --game delve --by maintainer --placed G4 "The reward page draws a view marked opening as the run's own first choice, under the game's opening title and before the first fight, never as a fight's reward (harness HT 9310b95c1)."`
- `pnpm yard note --game beast --by maintainer --placed T7 "The game's words state money 'prize money', relic 'trophy', outFirst 'it is shut in first', hits 'reached' and statusEnds 'ends', and the run page passes its plan's inks to the shell's RunMap, as its asks T4-money-words, T7-harder-pay-words, T4-cage-words, T5-hit-forms and T7-plan-inks asked (harness HT b81bbda9f, 849d36baf, 230b8e325)."`
- `pnpm yard note --game beast --by maintainer --placed A1 "Nan's three things are content.firstChoice at firstFight under the game's Words.opening title, and the Rest room is one map kind { does: 'either', of: ['rest', 'study'] } in place of two kinds under one word, so the run's first choice and the stop of one thing or another are the chassis's own (asks T3-map-rules and the opening choice; harness HT 9310b95c1, c0fa01840)."`
- `pnpm yard note --game beast --by maintainer --placed G4 "The reward page draws a view marked opening as the run's own first choice after the first fight's own rewards, and the map draws a stop of one thing or another as a choice on the board with no path on until it is made (harness HT 9310b95c1, c0fa01840)."`

