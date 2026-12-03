# act1-diagnosis-content notes (progress log)

Task: diagnose Act 1 by content + logs (not sim). Output: notes/act1-diagnosis-content.md.
Started 2026-12-03.

## Progress
- [x] read README / DESIGN parts / bible 1 (3.3), 2, 3, 4, BRIEF s5
- [x] read Act 1 content: cases, enemies, elites, boss
- [x] play: wine cellar, street case, both elites, boss
- [x] pilot-1 logs/reports
- [x] cards + relics sameyness / always-picks
- [x] run structure: leads, off-duty, rest/study/fence, midpoint
- [x] drinking bill
- [x] write diagnosis, commit

## Findings log
- [x] read README, BRIEF s1.4/s5, bible part 1 (all). Read act1 content: enemies, elites, boss, cases, spine, street, leads, acts, economy.
- Content read #1 (inferred): "lone starter + Defeat-all last step + reinforcements by Scene later" pattern lets a turn-1 kill plus 3 symbols close the case before the Scene acts:
  Water Tower (Yard Bull 16hp alone; steps 2 lens/book, 1 lips, then Defeat all) ; Jungle midpoint (Buzzard 12hp alone; 2 lips->flee, 2 lens/book, Defeat all);
  Somebody's Been in Her Room cold open (Ragpicker 14hp alone; 1 lips, 2 lens/book, Defeat all). Anchor: Haller alone until end of enemy turn 3.
  The tuning notes in the code show WHY: lint 8 forced staged arrivals ("second comes at end of enemy turn 1"), which empties the board at turn 1.
- [x] pilot-1: report + per-run summary (scratchpad triage/runs.txt from the triage agent; logs not located yet)
  measured from runs.txt (14 counted runs + codex-1): normal cases 0-8 HP, mostly 0; Big Sal 1..70 (median ~20, on band 20-30%);
  Twelve Dollars 3..62; boss (all Sorkin's Vault in the frozen copy) 0,1,1,3,5,5,5,6,6,7,17,21,24 -> median 5 HP (7%) vs band 35-45%.
  Boss turns 5..13 median ~8-9 (on band). Jungle midpoint: 0 HP in all 13 runs, t1-t3.
  Picks: Lateral Thinking 7, Jimmy 7, Throw Him Out 6, Deduce 6, Spit on Your Hands 6, Cross-Reference 5; Matchbook owned 11/15.
  Off-duty: Study 17, Fence 12, Rest 7.
- Boss read (inferred): Read the debts before Defeat (Vault, Ledger Cage) = Debtors gone + Call->Count It Twice, so Ragman alone
  hits 10 once per 3 turns (Foreclose x0). Only the Roofs puts Defeat before Read the debts.
- [x] read bible part 4 (all cards, relics, risk flags, Tier 1 readings)
- Playing r1 (scratchpad diagc/r1, seed 101, session driver). Measured in play:
  - Night Court: 2 turns 0 HP. Jab+Jab kills the 8-HP Nightbird before her Whistle, so the Mack never comes. Obvious line.
  - Sorkin: 4 turns 0 HP with starter deck (only Case File shows book). Killed each lone enemy as it arrived; runner warned (Roofs boss).
    Throw Him Out's Fill counts as "something placed", so the Floor did not fire on that turn (rule 29 reads Fill as placement).
  - Water Tower: 3 turns 0 HP. Every Yard Bull opens with Lantern Up (0 dmg), arrivals are staggered, so incoming was 0,0,0.
    Killed bull 1 turn 1 (Rough Up+Jab), bull 2 turn 2 (Jab+Throw Him Out), closed turn 3 before bull 3. One-turn close needs
    kill-16 + [lens/book x2 + lips] in 2 spends: not in this hand, but in reach with a 3-symbol card.
  - Lead board day 3: new lead was the Water Tower's second text while the first was still up: one case, two slots.
  - Act 1 flags read in Act 1: cufflink, fire_unanswered, sorkin_tickets, ragman_warned only. mark_copied, tuesday_taught,
    letter_found/burned, joe_named are read only in Acts 2-3 (unbuilt) -> those optional steps/consequences do nothing now.
  - Midpoint (Jungle): 2 turns 0 HP. THO killed Buzzard 1 turn 1 (Fill 1 on Not a bull); turn 2 Sweet Talk+Case File -> Not a bull
    fills, Buzzard 2 flees, bedroll fills, Defeat-all fills at once. The yard bulls (enemy turn 3) and fire_unanswered's Goon never come.
  - Ninth Street: 2 turns 0 HP (killed Pickpocket t1 with Rough Up+Jab; t2 Shot+Haymaker+THO = 27 on the 26-HP Mugger).
  - Throw Him Out offered twice in 5 rewards; took both. It is Haymaker -3 dmg + a wild + Fill on kill: dominates Haymaker.
  - Study day 6: THO+, Haymaker+.
  - Big Sal: 4 turns, 14 HP (20%). t1 THO+ kills door Goon -> Fill 2, spend THO wild -> door done. t2-3 Haymaker+/Jab/THO/Gumshoe
    on Sal; Goon grabs stacked Exposed 3 -> incoming 27 on t4 (the elite's real threat, escalating). t4 Haymaker+ + Jab kill Sal through
    10 Block; spend PoE + THO+ = lens, book, wild -> ledger 3/3 -> close. Relic Pocket Loupe (random).
  - Twelve Dollars: 6 turns, 10 HP (14%). t1 is a forced fight turn (Survive step eats spends). The Peacoat asks a rhythm:
    Laugh It Off's 12 Block sits through your next turn, so defend on his Block turns and hit on his bare turns. Pickpocket 2
    never mattered (Duck Away / Jostle 4 into Block). THO+ kill through 12 Block -> Fill 2 on the last step -> close. Relic Matchbook (random).
  - Suspicion: random elite relic = Matchbook in 3 of 8 seed-case draws in pilot 1 (seeds 101,102 Twelve Dollars; 103 Big Sal) and here.
  - Wine cellar (day 9): 3 turns 0 HP (Matchbook 4-8 Block a hand covered the rats). Snoop set the turn-2 hand.
  - Fence day 10: Haymaker half price 25 + remove Jab 75. Day 11: Ashworth Study for the cufflink (3 turns, 5 HP).
    In the Ashworth turn 1 I had 3 drinks in hand (Shot, Needle Beer, Sacramental Wine): drinking past 2 would buy +1 energy
    and Fill 1 for a bill of 2 next turn (40% Blur a card, 50% Reeling); not worth it in a case that was not ending. Stopped at 2.
  - Boss (The Roofs, ragman_warned + cufflink): 9 turns, 14 HP (20%; band 35-45%). Cufflink made his opener Hesitate. Matchbook
    gave 6-8 Block nearly every hand. Spends during the Defeat step were lost for 4 turns (t3-t6). After the Ragman died,
    two 8-HP Debtors shoving 3 was the whole threat. Close t9 with Case File + THO+.
  - Run total: 10 cases, never below 47 HP; normals 0,0,0,0,0,0,5 HP; elites 14, 10; boss 14.
- [x] pilot reports read (yard-fixes worktree: yard/playtests/pilot-1/*/report.json + notes.md). Aggregated picks to scratchpad diagc/picks.txt.
  Skipped payoffs, reasons all "no enabler yet": Stakeout 0/15, Twist the Knife 1/16, Talk Him Down 1/12, Combination 0/9,
  Low Blow 1/9, Canvass 0/6, Coffee Royale 0/8, Make the Connection 0/7, Every Angle 0/3, Dutch Courage 0/4, Mean Drunk 0/4.
  Taken for symbols/damage: Lateral Thinking 7/10 (book+wild), Jimmy 7/15 (wild), Haymaker 6/7, THO 6/11, Cross-Reference 5/7
  (3 symbols), Absinthe 4/5. Desk Sergeant's Ledger 0/10 at the boss. Hardest decisions all at elites/boss/boss prep, plus
  "fill Read the debts or hold it" (opus-1,2,3). Players call Drink at Drunk<=2 "harmless"/"free energy".
- Spot check (measured): T2 dev[0..200) baseline, 98% won, HP as boss starts 68.8. Normals mean 0.0-2.1 HP; Jungle 0.0 (100% no-dmg,
  196/199 closed by the Defeat-all way, 2.0 turns); Water Tower 0.2 (72/125 by kills, 1.9 turns); Big Sal 7.5 (p90 20, 6.9 t);
  Twelve Dollars 12.2 (p90 22, 6.0 t); Vault 7.3 (8.3 t, 42 runs); Ledger Cage 6.5 (7.8 t, 155 runs); Roofs 2 runs. File diagc/base-t2.txt.
- Probe 1 (measured, T2 dev[0..200), paired with base): boss post-read Count It Twice -> attack 7x2 and Foreclose -> Hooked Pole;
  Jungle: 2 yard bulls on Dot's bedroll fill (Scene's turn-3 bulls removed); Water Tower: a bull on step 1's fill, Scene only turn 3;
  Yard Bull opens with Club. Result 62% won (base 98%): Jungle 37% deaths, 27.3 HP, 8.4 turns -> two clubbing bulls (8 + 2 Shaken each,
  Grit from Heat) are far over the normal band, i.e. the midpoint's designed wave was never tested because it never arrived.
  Water Tower 0.2 -> 1.3 HP, 1.9 -> 2.8 turns, kill-closes 72/125 -> 5/100 (toward the band). Vault 7.3 -> 10.1 HP (1 death in 26),
  Ledger Cage 6.5 -> 12.1 HP: post-read attack roughly doubles the boss's bite; still under the 25-31 band.
- Probe 2 (measured): post-read attack 7x2 + Foreclose->Hooked Pole after read + Ragman HP 140; Jungle 1 yard bull on bedroll fill
  (bull keeps Lantern-first); Water Tower 1 bull on step-1 fill, Scene turn 3. Vault 7.3 -> 18.6 HP (p90 30), 9.9 t, 2% deaths;
  Ledger Cage 6.5 -> 15.1 (p90 25), 8.4 t, 1%. Jungle 0.0 -> 0.5 HP but 2.0 -> 4.5 turns (30% zero-progress turns); Water Tower 0.1 HP,
  2.6 t, kill-closes 72 -> 11. So the Lantern-first opener keeps any arriving bull harmless for a turn.
- Drafted act1-diagnosis-content.md sections 1-5 (13:00). Probes 3 (Jungle: 2 lantern-first bulls on bedroll fill) and 4
  (tuning drunkFree=1) running back to back; probe 5 planned: boss change + healAfterCase 2.
- Insight (inferred): T2 enters the boss at 68.8-69.1/70 even when the boss bites harder, so boss deaths stay 1-2%. HP only
  persists if normals cost about what the +5 heal returns. Proposal: cut the per-case heal, let Rest be the heal.
- Probe 3 (measured): Jungle with 2 yard bulls (Lantern-first, the content's own pattern) on Dot's bedroll fill, no Scene bulls:
  71% won; Jungle 27% deaths, 26.0 HP mean, 8.4 turns, 69% zero-progress turns; HP as boss starts 60.6. Two bulls in phase hit 16
  and Shaken every other turn, and the Ducks are both the Block answer and the key the last step needs. So the midpoint's designed
  wave sits far above the normal band: 1 bull = 0.5 HP, 2 bulls = 26 HP. The right size is between (guess: 2 bulls a turn apart).
- Probe 4 (measured): tuning drunkFree=1. 97% won (base 98%), HP at boss 68.5 (68.8). Turns at Drunk 3+ 172 -> 59. Play rate per draw:
  Rotgut 34% -> 15%, Bathtub Gin 44% -> 26%, Absinthe 42% -> 29%, Applejack 58% -> 41%; Shot of Rye 74% -> 72%. So a lower free line
  makes the bot drink less, not pay later: it removes drinks' value rather than creating the burst decision. Disproves my first idea.
- Probe 5 (measured): boss change (post-read 7x2, Foreclose->Hooked Pole after read, HP 140) + healAfterCase.regular=2: 98% won;
  HP as boss starts 62.7 (69.1 with the boss change alone); Vault 19.8 HP (p90 50), 3/39 deaths; Ledger Cage 14.4, 1%.
- Wrote section 6 (10 ranked proposals + watch list) and section 7. Waiting on fallible-10 base and fallible-10 + boss change.
- Fallible 10 baseline (measured, dev[0..200)): 91% won, HP at boss 57.8. Big Sal 25.1 HP (p90 48), 5% deaths, 8.9 t; Twelve Dollars
  29.2 (p90 54), 6% deaths, 7.8 t; Vault 15.8, 3%, 11.3 t; Ledger Cage 11.8, 1%, 10.3 t; Roofs 13.0 (8 runs). Normals 0.1-4.3; Jungle 0.1.
  So for the weaker player the elites are over their band (14-21 HP, 3% each; 5-6 turns) and the boss under it: the risk sits
  in the wrong fights.
- Fallible 10 + boss change (measured): 81% won (base 91%), HP at boss 57.8; Vault 31.1 HP, 13% deaths, 11.5 t; Ledger Cage 28.1, 13%,
  10.9 t; Roofs 23.4 (8 runs). The boss lands on the bible's band for this player (25-31 HP, 13%), turns a little long (band 8-10),
  and Act 1 survival at 81% sits on the owner's 80%. Elites stay over band (5-6% deaths each, 8-9 turns).
- Confirm pool, fallible 10 baseline (measured): 92% won, HP at boss 57.0; Big Sal 25.3, 4%, 8.6 t; Twelve Dollars 29.3, 5%, 7.8 t;
  Vault 14.1, 3%; Ledger Cage 12.8, 1%; Roofs 16.6 (9 runs). Matches dev.
- Confirm pool, fallible 10 + boss change (measured): 80% won (base 92%); Vault 29.1 HP, 13%, 11.4 t; Ledger Cage 28.9, 16%, 11.1 t.
  The boss finding holds on both pools.
- Finished act1-diagnosis-content.md (summary, 7 sections, 10 ranked proposals). Committing both files.
