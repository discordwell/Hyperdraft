# Tier 2 triage: pilot 1

Fifteen model players each played Act 1 on Regular as newcomers who had read
only the manual: Haiku, Sonnet and Opus on seeds 101 to 104, and Codex
gpt-6.2-sol on seeds 101 to 103. They played the frozen copy at commit
41e8f213 (`yard-pilot-1`). Every claim here was replayed there with
`pnpm play:session replay --dir RUN --to LINE` and checked against the
manual's rules. Tests are written against the current tree and were last run at
commit 1c7bbb2a, with the other runs' uncommitted work in place.

All 15 logs replay with every hash matching, and all 15 reports are valid.
The players filed 173 observations: 27 confusion, 51 wording, 60 missing
information, 20 suspected bug and 15 exploit. Replays confirm three real
defects. One of them is still in the current code and has two `it.fails`
tests. The other two are already fixed, with regression tests that pass.
Thirteen of the 15 runs won.

## Defects

A defect is something the game did that its text and rules say it does not.
Each defect below was reproduced from the cited log lines.

### D1. A lead announces one last day, the board shows another, and on day 12 the lead leaves with no line (still present)

- **Hit by 7 players:** haiku-2 (lines 107, 117), opus-4 (106), codex-1 (71),
  codex-2 (96), opus-2 (116), sonnet-3 (126) and sonnet-4 (123). Two of them
  also saw the lead leave silently: opus-4 (118) and opus-2 (128).
- **What the player saw:** the narration said "New lead: The Brakeman's Tab,
  open until day 13." The board printed directly under it said "Hints: lens.
  Open until day 11." On day 12, opus-2's log reads "“Chalk on the Water
  Tower” goes cold and is gone. “Coffee in the Jungle” goes cold and is gone."
  The Brakeman's Tab was also on the day-11 board and gets no line. opus-4's
  Twelve Dollars and a Watch did the same.
- **Cause, checked in the current code:** a lead stores its raw last day,
  which is its arrival day plus its lifespan less 1. The `leadArrived` event
  carries that raw day, and `narrate.ts` prints it. `leadInfo` in `leads.ts`
  caps the day at 11 for the board, because day 12 is the boss's day. When
  day 12 starts, `leadsGoCold` sends cold only the leads whose raw day has
  passed. So a lead the board showed open until day 11 is never followed and
  never goes cold. It disappears into the boss case.
- **Frozen copy only:** the board showed "Cold: sours" for Twelve Dollars and
  a Watch, which could no longer sour (opus-4, line 106). Commit 1ca345ca
  (review R10) fixed that, and the current board says the lead vanishes.
- **Tests:** `packages/content-noir/test/tier2/lead-last-day.test.ts`. A
  passing setup test pins the board: on day 10 the new lead is The
  Brakeman's Tab, the board shows it open until day 11, and day 12 starts the
  boss case. Two `it.fails` tests follow. The first checks that the arrival
  event's last day equals the board's; it fails now with "expected 13 to be
  11". The second checks that the Tab gets a `leadGone` when day 12 starts;
  it fails now with "expected [] to include 'a1_3b_the_brakemans_tab'". When
  a lead has one last day everywhere, change both to `it`.

### D2. A hand card's number counted the card itself (fixed in the current tree)

- **Hit by 4 players:** codex-1 (line 93), haiku-2 (135, 149), opus-1 (79,
  86, 104) and opus-2 (100).
- **What happened:** Jimmy+ showed "Gain 23 Block" and gave 20. Jimmy showed
  "Gain 8 Block" and gave 6. The hand text counted Jimmy among the Paired
  cards in the hand, but a played card leaves the hand first (rule 16).
  Theory showed "Deal 15 damage" and dealt 12, because it counted its own
  book symbol.
- **Status:** fixed by 47efece5. The regression tests "a Paired Jimmy does not
  count itself" and "Theory counts the other cards' symbols" in
  `packages/protocol/test/truth/hand-text.test.ts` pass.

### D3. Retainer did not shrink the boss's rare card choice that followed it (fixed in the current tree)

- **Hit by 1 player:** codex-1 (lines 114 and 115), filed as wording.
- **What happened:** Retainer says "Card rewards offer 2 cards, not 3." The
  rare card choice that came right after it offered 3 cards.
- **Status:** fixed by 4064db29. The regression in
  `packages/content-noir/test/verify-4a/run.test.ts` ("Retainer taken at the
  boss's relic choice shrinks the rare card choice that follows to 2") passes.

## Missing information and wording, by how many players hit each

"Missing" means the rule held but the manual and the screen did not let the
player know it. "Wording" means a text misled. Each item gives the number of
players, the run and line of each sighting, the text that misled, and the
item's status in the current tree.

1. **The run ends after Act 1, but the manual describes three acts (12
   players, missing).** codex-1 115, codex-2 186, codex-3 161, haiku-1 127,
   haiku-2 165, haiku-3 209, opus-1 162, opus-2 158–159, opus-3 220, opus-4
   172, sonnet-1 150 and sonnet-3 166. The screen says "The run is won." The
   manual's rule 102 says "Closing the Act 3 boss's case wins the run once
   you have taken its rewards." The build stops after Act 1 on purpose
   (`acts.ts`: "Only Act 1 exists"), but nothing tells the player. Five
   players took Late Hours ("You may take 1 fewer off-duty action in each
   act") as their boss relic, and it never had an act to work in. opus-2
   bought Forged Library Card and saved 164 gold for acts that never came.
   Still present.
2. **The players could not see what filling a step does (10 players,
   missing).** codex-1 83 and 96, codex-2 135, codex-3 115 and 139, haiku-1
   95, haiku-3 158, opus-1 113 and 130, opus-2 157, opus-3 173, opus-4 113
   and sonnet-1 112. The Jungle's track read "1. Not a bull: 2 of lips, 0 of
   2" while the Scene showed "intends 1 Jungle Buzzard arrives". Filling the
   step made the Buzzard flee and quietly swapped the Scene's arrival away
   (rule 139). Seven players reported the missing Buzzard, and three filed it
   as a bug. "Read the debts" likewise
   sent every Debtor out and swapped the Ragman's Call in a Debt, with no
   warning. **Fixed in the current tree** by 7d2ba1b3: the track now prints
   the on-fill effect. One wording nit is left. The Jungle's line reads
   "When it fills, every Jungle Buzzard flees and the Scene's Another Buzzard
   becomes Quiet." "Another Buzzard" and "Quiet" are action names that no
   screen shows, because the Scene's intent prints only "1 Jungle Buzzard
   arrives" (rule 155).
3. **"does nothing" hides the action behind it (10 players, wording).**
   haiku-1 103 and 114, haiku-2 63 and 156, haiku-3 91, haiku-4 71, sonnet-1
   55 and 118, sonnet-2 53, sonnet-3 89, opus-2 53, opus-4 58 and codex-2 46.
   The screen showed "Big Sal 1: HP 56/56, Block 0; does nothing" when Call
   the Boys was capped at 2 Goons. It showed "The Ragman 2 … does nothing"
   for Foreclose with no Debtors. Players read this as Hesitate, lost track
   of the pattern, or (haiku-1) expected the Ragman's Count It Twice. Rule 155
   allows it. Still present (`text.ts`: `return "does nothing"`).
4. **Flags are named, never explained (9 players, missing).** codex-1 22,
   codex-2 24, 90 and 137, codex-3 12, haiku-2 47 and 127, haiku-3 53,
   haiku-4 62, opus-1 33 and 116, opus-3 49 and sonnet-3 33. The players saw
   "Reward: sets *mark_copied*", "Rival: The runner reaches the Ragman: Set
   *ragman_warned*" and "Flag set: letter_burned." Nothing said what any of
   them changes, so players could not judge whether an optional step or a
   race was worth a turn. 86e7b19d shows a set flag's meaning only on a lead
   that reads it. The reward, the rival result and the narration still print
   the bare id. Still present.
5. **"[cannot play]" and rejected commands give no reason (8 players,
   wording).** codex-1 13 and 16, codex-2 11 and 127, haiku-1 44, haiku-2 22
   and 102, haiku-3 141, opus-1 15, opus-2 8 and sonnet-3 24. The same tag
   covers four causes: a scry waiting to be placed, no enemy to target, a
   Drink over the cap of 4, and too little energy. The driver's refusal
   reads only `unknown command "play Duck #4": type an action's number, its
   name, or its key`. Still present.
6. **Two leads open one case (7 players, missing).** haiku-1 36, haiku-2 44
   and 117, sonnet-2 31 and 86, codex-2 23, opus-1 22, opus-2 35 and opus-4
   102. "A Wedding Band" opened "Sorkin Writes Everything Down", which was
   also on the board as its own lead. The log then said "“The Cook Won't Go
   Down” is gone: its case is already closed." The design allows each case
   1 or 2 lead texts (part 1, section 5), and rule 149 can put both texts on
   the board at once. No rule or screen says so. Players counted one case as
   two and planned days around it. Still present.
7. **Numbers changed by statuses without saying so (7 players, wording).**
   haiku-1 57, haiku-2 63 and 79, haiku-3 109, haiku-4 80 and 135, opus-2
   84, opus-3 22 and codex-3 24. Examples: "Goon 4 … intends Punch 7" when
   the Goon before it applies 2 Exposed (rule 47). "Shakedown 28" when
   Big Sal showed Grit 10 and Heat adds 1. "Jab #2 (1) [boot]: Deal 4
   damage." while the player was Shaken. Low Blow read "Apply 0 Exposed" at
   Grit 0. Shot of Rye read "Gain 1 energy" while Hair of the Dog made it 2.
   The numbers are correct, but the reason for each is not shown. Still
   present.
8. **Wilds lost on a Defeat step are reported as spent symbols, and no spend
   is previewed (6 players, wording).** codex-2 34, codex-3 7, 17 and 83,
   haiku-4 80 and 106, opus-3 86, sonnet-3 7 and sonnet-4 59. The log said
   "The Floor: 1 wild." and then "1 spent symbol lost: no step could take
   it." After Twist the Knife's Fill 1, the only line was "1 spent symbol
   lost: no step could take it.", with no line for the Fill, so haiku-4
   could not tell whether the card's second effect had fired. Still present
   (`narrate.ts`, `symbolsLost`).
9. **A lead's last day is not a promise (4 players, wording).** codex-1 71,
   codex-3 112, haiku-1 77 and sonnet-4 119. A lead marked "Open until day
   9" was pushed off a full board at the start of day 9 (rule 116). The
   board does not mark the lead that goes next. Still present.
10. **Study ends by itself after the second upgrade (4 players, missing).**
    haiku-1 24, haiku-2 30, haiku-3 22 and sonnet-1 25. "finish studying" was
    offered, so players batched it and saw it refused. Rule 110 holds.
11. **Day 11 lists leads that cannot be followed (3 players, missing).**
    codex-1 80, codex-2 132 and opus-3 169. The board listed leads "Open
    until day 11", but the only action was "follow The Jungle Under the
    Viaduct", with no reason given (rule 120).
12. **Scene patterns are not in the manual (3 players, missing).** haiku-2
    24, haiku-3 63 and haiku-4 19. The Fire went 2, 4, 6, 8. Rule 48 says
    every Scene's pattern is on its wiki page, but the newcomer manual has no
    Scene entries.
13. **Relics look like a choice (3 players, wording).** haiku-1 75, haiku-2
    20 and 80, and sonnet-4 118. Rule 96 says "take any relic". The elite
    gave one ("Relic: Pocket Loupe.") with no choice, and the lead said only
    "a relic".
14. **The Ragpicker's Rags line has no actor and names the wrong pile (3
    players, wording).** codex-3 61, opus-3 7 and opus-4 35. The intent says
    "Rags: adds a Bruise to your discard pile". The log says only "Bruise
    joins your deck (leaves at the end of the encounter)." Still present.
15. **Players could not compare leads before choosing one (2 players,
    missing).** codex-1 8 and codex-3 10. A lead shows no enemies or Heat
    turn.
16. **Stalling's "ever" (2 players, wording).** haiku-2 104 and haiku-3 57.
    The screen says "Stalling: you lose 1 HP at the end of the enemy turn (no
    enemy on the board)". Rule 153 says "in which no enemy was ever on the
    board". The players could not tell whether "ever" meant that turn or the
    whole encounter.
17. **Exposed reads as a multiplier (2 players, wording).** haiku-4 80 and
    sonnet-4 108. "Exposed 3" looks like ×3, but it means 50% more damage for
    3 turns.
18. **Drunk carried over without warning (2 players, missing).** haiku-2 102
    and sonnet-2 102. The spend limit fell mid-turn from Drunk built up
    earlier, which Hair of the Dog stops from dropping. See H1 below.
19. **Single sightings (1 player each).**
    - Bluff's line reads "The Ragman 2 will Hesitate: now Hesitate." and does
      not name the intent it replaced (codex-3 152).
    - Crime Scene does not say what happens with fewer than 5 cards in hand
      (sonnet-4 93).
    - Lateral Thinking does not say whether it checks before or after its
      draws (opus-2 47).
    - Four Dollars does not say whether it stops the boss heal (opus-2 158).
      Commit 87ba5240 settled the behavior; the text was not checked.
    - Mouthguard's Block comes after the hit that triggers it (opus-4 96).
    - "Augie" is never introduced in the manual (opus-3 37).
    - Rule 118 does not say whether a soured elite still pays a relic (opus-3
      24).
    - The step reads "Defeat Big Sal: Defeat Big Sal" (haiku-1 51).
    - The manual does not say the Ragman's fight starts with a Debtor already
      on the board (opus-3 176).
    - The spend echo and the "Spent" line list cards in different orders
      (opus-2 33).
    - "scry: window 0" does not say what it does (sonnet-1 16).
    - Split-lead hints are not tied to their routes (haiku-4 37).
    - Card rewards do not show rarity (haiku-3 9).
    - The header still shows "Heat on turn 7" on turn 8, and the Heat spike
      gets no warning (sonnet-3 92 and 104).
    - The log does not confirm a Spent: effect (codex-1 48).
    - Gin Mill is offered beside Hair of the Dog (opus-2 158). See H1.

## Claims that did not hold (the player's mistake)

- Goon "Punch 7" with no visible cause (haiku-2 79, filed as a bug). Goon 3's
  Grab, earlier in the same enemy turn, applies 2 Exposed. Rule 47 counts
  it: 5 × 1.5 = 7.
- Big Sal's "does nothing" was "not final" (sonnet-3 89). After line 86
  killed Goon 3, the screen at line 88 read "Big Sal 1: … intends Call the
  Boys: 1 Goon arrives". The screen was right, and the player did not read
  it again.
- The Ragman should show Count It Twice (haiku-1 103). Foreclose comes first
  in his pattern, and with no Debtors it does nothing (rule 155).
- The Defeat Haller step showed no progress (haiku-4 44). It fills when it
  becomes current (rule 35).
- A spent lips went nowhere (haiku-1 29). Only the current step takes
  symbols (rule 31).
- Leaving the Fence used the day (haiku-1 92). Rule 115 holds.
- Big Sal's Block lasted through the player's turn (sonnet-3 60). Rule 72.
- haiku-3 187 marked its own misreading.
- sonnet-2's death is listed under H1. The rules and both texts were on the
  screen, but the game left the player no way out.

## Exploits and hazards

Each exploit below appears in the log as the player describes it, and each
follows the rules as written. They are balance and content findings for the
designer loop, not engine defects.

- **X1. Hunch from 3-symbol cards (5 players).** opus-1 39, 47, 72, 108 and
  128; opus-2 92, 119 and 157; opus-4 101 and 134; sonnet-4 57; sonnet-1 95
  (Throw Him Out's wild). Cross-Reference, Loose Thread or Index Cards plus
  any card with 2 symbols shows 4 or 5 kinds. At opus-2 line 119, "Spent Case
  File + Loose Thread: boot, lens, lips, key, book. / Hunch: 2 wild." filled
  the optional step and all three steps of the Jungle on turn 1. At opus-4
  line 101, Gumshoe and Index Cards closed Chalk on the Water Tower on turn
  1. Normal cases cost each tier 0.2 to 1.8 HP on average.
- **X2. The Floor finishes steps the hand cannot fill (3 players).** haiku-3
  53 and 57, opus-3 97 and 184, codex-2 34. At opus-3 line 97, two lips cards
  went onto a "3 of lens or book" step: "2 spent symbols lost … The Floor: 1
  wild. / 1 on The ledger (3). / The ledger is filled." That closed the
  elite case.
- **X3. The midpoint is free (4 players, and all 13 runs that reached it lost 0 HP there).**
  haiku-2 125–126, haiku-3 167, sonnet-4 139, plus codex-2's notes. "Not a
  bull" sends the only Buzzard away and cancels the second, so "Out before
  dark: Defeat all enemies, or 3 of lips or key" fills the moment it is
  current (rule 35). Every one of the 13 runs that reached The Jungle Under
  the Viaduct closed it without losing HP, in 1 to 3 turns.
- **X4. The Ragman folds once his Debtors leave (2 players).** At opus-3
  186, filling "Read the debts" sent the Debtor out. Foreclose then did
  nothing, and the Ragman attacked once every 3 turns, so the player lost 1
  HP in the boss fight. At sonnet-4 149, the player left the step unfilled
  to keep Count It Twice away. Opus lost 1, 5, 1 and 0 HP to the boss.
- **X5. Crime Scene stacks next turn's hand (1 player).** opus-4 80 and 132.
  Five cards go to the window, Scry 5 orders five more, and 5 are drawn. The
  other 5 wait as the exact next hand.
- **X6. Matchbook (1 player).** haiku-3 118. Four Paired draws gave 8 Block,
  and the Yard Bull's Club 8 did nothing that turn.
- **H1. A dead-end case (1 death, 1 near miss).** sonnet-2 held Hair of the
  Dog ("Your Drunk does not drop at the start of your turn") and played
  Needle Beer+ at Drunk 3 (line 120). That set Drunk 4 and a spend limit of
  0 for the rest of the case. Line 122 killed the last enemy. Step 4, "Who
  paid him: 3 of boot or lips", could then never fill: the deck had no Fill,
  and no enemy was left. The player could only end the turn, 11 times
  (lines 123–133), losing 1, 2, 3 … 9 HP to Stalling, from 45 HP to death.
  The screen said "Drunk 4, Spend limit 0" but never that the case could no
  longer close. opus-2 (158) was offered Gin Mill ("your Drunk becomes 4" at
  every encounter start) while holding Hair of the Dog. That pair locks every
  case at a spend limit of 0. The rules hold, but no warning comes and no
  way out exists.

## Process

- **Off-limits reads.** Every tool call in the 12 Claude transcripts
  (`wf_f3c83bdb-a2b/agent-*.jsonl`) and the 3 Codex transcripts was scanned.
  No Claude player read source, tests, design documents or another player's
  folder. Each read the two briefs and the manual and used only the session
  driver. **codex-1 is discounted.** Its first command was `cat
  .codex/skills/codex-mirror-playtest/SKILL.md`, which the brief forbids.
  That file is a generic harness skill with no YARD rules, cards or numbers,
  so it could not have helped. codex-1's observations still count, since
  each was checked by replay. Its result is left out of the tier figures.
- **Stuck or looping.** No session stuck or looped in the harness. haiku-3
  had 11 batches stopped early, which is the driver's interruption working
  as designed when a scry reveals a card. sonnet-2's 11 forced "end turn"s
  were a dead state in the game (H1), not a loop.
- **Rejected commands.** There were 5 in all. Two were `show` typed inside
  `act` (sonnet-2). Three named an action that had stopped being legal: a
  spend after Drunk cut the limit (haiku-2), Duck with 0 energy (sonnet-3),
  and a target that had fled (sonnet-4). Each got only "unknown command"
  (item 5).
- **Tooling gap.** `play:triage` lists the 12 Claude runs as "unknown player"
  because their folders have no `player.json`. Only the Codex launcher
  writes one. The tier split below comes from the folder names and the
  workflow's agent records. This belongs to the model-player run's package.

| Run | Seed | Log lines | Rejected | Driver calls | Minutes of play |
|---|---|---|---|---|---|
| haiku-1 | 101 | 127 | 0 | 65 | 8.8 |
| haiku-2 | 102 | 165 | 1 | 91 | 11.8 |
| haiku-3 | 103 | 209 | 0 | 104 | 14.2 |
| haiku-4 | 104 | 140 | 0 | 74 | 8.2 |
| sonnet-1 | 101 | 150 | 0 | 88 | 6.9 |
| sonnet-2 | 102 | 133 | 2 | 69 | 5.4 |
| sonnet-3 | 103 | 166 | 1 | 96 | 7.4 |
| sonnet-4 | 104 | 236 | 1 | 138 | 11.4 |
| opus-1 | 101 | 162 | 0 | 99 | 17.2 |
| opus-2 | 102 | 159 | 0 | 96 | 18.3 |
| opus-3 | 103 | 220 | 0 | 120 | 24.5 |
| opus-4 | 104 | 172 | 0 | 108 | 21.6 |
| codex-1 † | 101 | 115 | 0 | 62 | 5.6 |
| codex-2 | 102 | 186 | 0 | 92 | 6.6 |
| codex-3 | 103 | 161 | 0 | 82 | 7.1 |

The logs carry no times. For Claude, minutes of play run from the first
`act` call to the last one in the transcript. Reading the manual and writing
the report add 1 to 3 minutes. For Codex, they run from `session.json` to the
last `log.jsonl` write. † marks a discounted run.

## Numbers per tier

The HP figures give the HP at the start of each fight. "Normal cases" gives
the HP lost over all normal cases and the number of those cases. Big Sal is
Big Sal's Back Office, the first elite. Twelve Dollars is Twelve Dollars and
a Watch, the second elite. Every run entered Big Sal at 70 HP.

| Tier | Won | Deaths (day, case, turn) | HP entering Twelve Dollars | HP entering boss | HP lost, normal cases | HP lost, Big Sal | HP lost, Twelve Dollars | HP lost, boss |
|---|---|---|---|---|---|---|---|---|
| Haiku | 3 of 4 | haiku-4: day 6, Big Sal, turn 13 | 61, 70 | 70, 70, 70 | 28 over 26 | 32, 14, 6, 70† | 22, 6 | 21, 6, 7 |
| Sonnet | 3 of 4 | sonnet-2: day 9, Twelve Dollars, turn 15 (H1) | 55, 62 | 63, 70, 58 | 45 over 25 | 20, 14, 32, 48 | 28, 62† | 6, 17, 24 |
| Opus | 4 of 4 | none | 55, 64, 69 | 65, 66, 70, 63 | 12 over 29 | 25, 19, 11, 21 | 26, 8, 11 | 1, 5, 1, 0 |
| Codex (2 counted) | 2 of 2 (3 of 3 with codex-1) | none | 70 | 70, 69 (codex-1: 70) | 3 over 13 (codex-1: 7 over 6) | 1, 32 (codex-1: 18) | 3 | 3, 5 (codex-1: 5) |
| T2 bot, same 4 seeds | 3 of 4 | seed 102: day 7, Twelve Dollars, turn 12 | 51, 70†, 59, 70 | 63, 69, 64 | 14 over 30 | 24, 10, 31, 14 | 34, 70†, 35, 20 | 2, 5, 17 |

† marks an encounter that ended in death. On seeds 103 and 104 the T2 bot's
flags chose the Ledger Cage as its boss case. Every player got Sorkin's
Vault.

**Against T2 on the same seed.** On the cases both played, T2 and the players
lost about the same on normal cases, from 0 to 7 HP. At the elites:

- Big Sal: seed 101, T2 lost 24 and the players 18, 32, 25 and 20. Seed 102,
  T2 lost 10 and the players 1, 14, 19 and 14. Seed 103, T2 lost 31 and the
  players 32, 6, 11 and 32. Seed 104, T2 lost 14 and the players 70†, 21 and
  48. Deaths aside, the players averaged 21 and T2 20.
- Twelve Dollars: deaths aside, the players averaged 15 over 7 fights and T2
  30 over 3. On seed 102, T2 died where codex-2, opus-2 and haiku-2 lost 3,
  8 and 22.

The decks and routes differ, so this compares outcomes, not play. The
newcomers did about as well as T2 at Big Sal and better at Twelve Dollars,
so T2 is a weak yardstick for the elites.

**Cards and relics taken.**

- **Cards:** the most-taken cards were Lateral Thinking (7 runs), Jimmy (7
  runs, one bought), Throw Him Out (6), Deduce (6), Spit on Your Hands (6,
  one bought) and Cross-Reference (5).
- **Boss rare card:** Con Artist (5), then Master Plan (2), Leap of Logic (2)
  and Mind Palace (2).
- **Boss relic:** Late Hours (5), then Blank Check, Retainer and Four Dollars
  (2 each), Violin Case and Desk Drawer.
- **Elite relics:** Matchbook was owned at the end by 11 of 15 runs (2
  bought). Pocket Loupe, Hair of the Dog, Bootlegger's Truck and Mouthguard
  were also drawn.
- **Off-duty actions:** Study (17), the Fence (12) and Rest (7).
- **Offers repeat by seed.** Offers are keyed by seed and case (rule 129), so
  runs on one seed saw the same offers. For example, seed 103's Big Sal gives
  Matchbook. The tallies hold about 4 independent draws, not 15.

**What the sample shows.**

- **Act 1 survival.** 13 of 15 newcomer runs survived Act 1, or 12 of 14
  without codex-1. That is 87%, with a 95% interval of about 62% to 96%. This
  fits the bible's newcomer target of about 80% survival in Act 1. It cannot
  tell 70% from 95%.
- **Where the risk sits.** Almost all the risk is in three fights. Normal
  cases cost 0.2 to 1.8 HP each. Both deaths, and T2's one death, came at an
  elite.
- **How the deaths happened.** Each death followed from one decision.
  haiku-4 took Big Sal on day 6 with a 15-card deck that could not out-damage
  his Heat Grit. sonnet-2 locked its spend limit at 0 (H1).
- **Tiers.** Opus played about 2.6 times as long as Sonnet (20 minutes
  against 8 on average) and lost the least at the elites and the boss.

**What the sample does not show.**

- **Win rates by tier.** With 3 or 4 runs per tier, one run separates 3 of 4
  from 4 of 4.
- **Other settings.** It says nothing about Hard, or about Acts 2 and 3,
  which the build does not have.
- **Fun.** It does not measure whether the game is fun.
- **Skimming.** It does not show how a person plays who skims the manual,
  because every model read all of it first.

## The three changes that would most help a first-time player

1. **Give the reason wherever the screen shows a blank.** Name the action
   and its cause behind every "does nothing" (10 players). Give every
   "[cannot play]" and every refused command its cause (8 players). Print
   what a flag changes wherever it is set (9 players). All three are still in
   the current code, and together they are most of what confused players
   mid-fight.
2. **Make the lead board say one true thing.** Give each lead one last day
   everywhere, so it goes cold with a line (D1, 7 players). Show which case
   each lead opens, or never offer two texts of one case at once (7
   players). Mark the lead a new arrival will push out (4 players), and say
   why the midpoint is the only lead to follow on day 11 (3 players).
3. **Name the dead end before the player walks into it.** Warn before a
   play that locks the spend limit at 0 for the rest of the case. When a
   case can no longer close, say so and offer a way out instead of a run of
   forced "end turn"s. This dead end caused one of the two deaths (H1). The
   Gin Mill and Hair of the Dog pair builds the same trap at every encounter.

A fourth fix is cheap. One line in the manual saying that this build ends
after the Act 1 boss would have answered 12 of the 13 winners.

## Method and reruns

- **Triage:** run `cd yard-pilot-1/yard && pnpm play:triage --runs
  <pilot-1> --out <scratch>/triage.md`. Use `--out`, because the default
  writes into the pilot folder. Then run `pnpm play:session replay --dir RUN
  --to LINE` at each cited line, and replay the step to read its raw events.
- **T2 on seeds 101 to 104:** the requested `pnpm sim:runs --bot t2 --seeds
  101,102,103,104 --workers 6` stops with "--seeds must be dev, confirm or
  frozen", because the frozen CLI takes only pool names. Instead, a 40-line
  driver ran in the frozen copy with one process per seed, 4 in all. It
  imports the frozen `@yard/sim` and calls `makeBot(noir, { bot: "t2" })`,
  `newRun`, `observe`, `publicModel` and `step`. It counts HP lost per
  encounter the same way as `players/src/summary.ts`, from player `hp`
  events between `encounterStarted` and `encounterEnded`. Two runs gave
  identical results. Seed 101 won at 69 HP, 102 died on day 7, 103 won at 69
  and 104 won at 65.
- **Off-limits scan:** every `tool_use` in each `play:*` agent transcript
  was checked for paths outside the manual, the briefs and the run's own
  folder, and for source, test, docs, `.codex` or `.claude` paths.
