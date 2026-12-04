# core2-a5 notes

Task: step A5 of audit.md 5.1, the words: the bible, the wiki and the manual say what the engine now does (rules 175 to 184, encounter-v2 3.2 rewordings and 3.3 deletions, rule 155 as ruling 1, section 1's encounter paragraph and 3.3's bands, the lints of 3.4 as tests, the wiki's pages, the cellar example, the manual's encounter chapter). Started 2026-12-04 on `yard-core2` at 9ad3a157 (base green: 159 files, 2793 tests + 3 expected fails; measured).

## Progress
- [x] read worker.md, poteto-mode, rulings, encounter-v2 2-6, audit 0/2/5.1/5.6/6, BRIEF 1.4 and 5.4, A1-A4 and B1 notes, client asks
- [x] audit of the bible against encounter-v2 section 3: most of 3.1 to 3.3 was already written by A1 to A4 (rules 175-184, the rewordings, the retirements, rule 155 as ruling 1, the last-wave rows of 3.3, lint 14); what was left is below
- [x] traced runs (scratch tool `trace/trace.ts` in the session scratchpad: a case, a seed, a policy idle|kill|keepone|spend, the text game's screen and narration)
- [x] rules 49, 179, 183, 184 rewritten; terms; manual chapter; retired rules out of the manual
- [x] §1, §3.3, §5 lints, §6.5, §8, change log 11.14, part 4's V25
- [x] lint tests (15-20, 8's waves, the standing constraint) and lint 1's Tier 0 bots
- [x] gates and commit: e82f2544 (typecheck clean; test 159 files, 2854 passed + 3 expected fails, measured at load 18 after a run at load 200 timed out 12 tests that each passed rerun alone; lint 20 passed; wiki:check all ok, 11,963 words; client:build ok; `pnpm sim 300 60` 0 problems)

## What the traces showed (measured, each against the sentence written)

- **Rules 176, 177, 179** (Her Room, seeds 1-3, idle): turn 1 shows "then 1 Ragpicker comes in at the end of the enemy turn (rule 179)" on the Scene's line and "Waiting to come in: Ragpicker (next turn)"; he arrives after the Scene acts ("More come in. Ragpicker 2 arrives"), shows Hook 5 with the others on turn 2 and acts in enemy turn 2.
- **Rule 178**: the last wave's tell showed on turn 4 on all three seeds (the coin fell on 5 each time) and never on turn 3; the yard man and a picker arrived at the end of enemy turn 4.
- **Rules 180, 54** (Her Room, kill policy): killing the last picker on turn 3 printed "The room is cleared: more come in", both of the last wave arrived and showed their intents at once.
- **Rule 181** (the Anchor, ten upgraded Jabs): "Case passed by fighting on turn 3"; gold 99 to 114 and *letter_found* set, as cracking does (the case's on-close effect runs).
- **Rule 179's wording**: since A4 the tell is its own field (`scene.tell`, with `at`), not the Scene's intent; the text game prints it after the Scene's intent. The sentence now says "the screen shows who comes and how many, and where from".
- **Rule 49's examples**: the drain's intent reads "1 Sewer Rat arrives" (the wine-cellar example checks it) and the fire's "Fire: 4 damage to you"; the old "1 or 2 Sewer Rats arrive" and "Fire: 3" were no intent the game shows.
- **Rules 134, 148**: `shiftedTurn` moves every wave 1 earlier and never before turn 2 (read in run/difficulty.ts; [2,3] becomes 2).
- **Part 4's V25** (Lead Pipe, Her Room, kill policy): "Ragpicker 2 is defeated. The room is cleared: more come in. ... The Ragman's yard man arrives ... Lead Pipe triggers": the hook fires after the room check, as `settle` orders it.

## Decisions

- **Glossary pages.** The wiki's keyword pages come from bold terms, so Beats and Bystanders get pages by bolding rules 183 and 184 (Waves and Passing by fighting had them since A2; Heat and Stalling went with their bold in A1). Lowercase forms link the rules that use them: waves (13 rules), beats (rules 30, 31, 33, 35, 175; "walk the beat" in rule 111 is the street and is left out).
- **The manual's encounter chapter.** A new section, "Waves, passing by fighting and bystanders", holds rules 175 to 182 and 184 under one line in the manual's voice ("When enemies come in, and the other way a case ends."). The case section is now "The case track and its beats". Section titles that name a term send its glossary entry to the section, which pays for the chapter: 11,963 words (was 11,992). Retired rules (36, 50, 84, 153, 159) are no longer printed: a number kept only so later numbers do not move tells a player nothing; the check reads "every one of the 179 rules in force".
- **Lint 8's waves.** Two readings: each later wave alone in its case's room (its Scene quiet, no step) and the fast-fill reading A2 and B1 kept (every step filled at the earliest turn), both at most half above the band's top. Big Sal's office sits at its ceiling, 21.
- **Lint 16** reads every run of actions a pattern can show (opener, cycle or pick with "never twice in a row", any swap coming into force at any point); "calls help" counts a summon even when its cap leaves it doing nothing. **Lint 17** reads every swap state too, so the Ragman's pattern before Read the debts fails it.
- **Lint 20, who a step names**: a person is named when the step's name holds their name without "The", or either word of a two-word name other than "Old" and "Abe". Every Act 1 step name was read: the four hits are three steps encounter v2 turns into opening voices (the desk sergeant, the housekeeper, the brakeman) and *June's story*, whose June it seats behind the rail. The one miss is "The drifter's story" (the Paddy Wagon): the drifter is not in the people table yet, so the lint cannot name him until B4 adds him.
- **Lint 20, spots**: the largest row is measured (the most enemies on the board over 8 turns, killing nothing, with and without every step filled early, 30 seeds), against today's client layout (1 to 3 from 0.62, 4 or more from 0.48; Augie 0.097 wide). Where four to six stand is the redraw's to rule, so the numbers are cited from the client in the test, not imported.
- **Content moved by the lint (a real defect it found):** Her Room's *Who sent you* and Big Sal's *Defeat Big Sal* stood at 0.40, inside rows of 4 and 5; both are 0.38 now. The wine cellar's door (0.53, a third up the stairs, six rats from 0.48) waits for the redraw (`WAITING_FOR_THE_REDRAW`, core2-client-asks.md).
- **Lint 1's Tier 0 bots** live in sim/test/stalemate.test.ts, as encounter v2 2.8 put it: a spend-only bot with the starter deck closes or dies within 40 turns in all 27 cases (measured, 5 seeds: ordinary cases close in 3 to 6 turns, the elites and bosses kill it in 5 to 8, and the Anchor, whose Defeat Haller no spend fills, kills it in 7 or 8); an attack-only bot with ten upgraded Jabs passes all 19 ordinary cases with enemies on every seed.
- **The standing constraint** (encounter v2 3.4: no card or relic heals or grows you by the turn) is written under the lints and tested: no relic or Habit has a turn-start heal or Grit.

## What the mechanical cases still need (the lints' report; `STILL_NEEDED` in content-noir/test/lints.test.ts)

- Night Court (B2): the desk sergeant's step to an opening voice; June Lacey in the picture (lint 20).
- The Jungle (B2): a first wave that acts on enemy turn 1 (lint 16; a Buzzard opens with Swig); the bulls 16 on their own, 31 with *fire_unanswered* (lint 8, both readings; their numbers are the retuning's).
- The Anchor (B2): Defeat Haller goes (lint 15); his two friends 14 on their own (lint 8).
- The Ashworth Study (B2): the housekeeper's step to an opening voice (lint 20).
- Chalk on the Water Tower (B2): the brakeman's step to an opening voice (lint 20); a first wave that acts on turn 1 (lint 16; a Yard Bull opens with Lantern Up).
- Two Drunks Swinging (B4): a first wave that acts on turn 1 (lint 16; two Muggers open with Size Up).
- The Professor (B3): Hold Forth gains Grit (lint 17).
- The Ragman (B3 or the retuning): his pattern before Read the debts never gains Grit (lint 17), which the Ledger Cage, staged by hand, meets in its first beat; core2-b1.notes.md item 4 already asks the retuning to make that pattern hit on its own. Reported, not changed: it moves the boss's numbers ruling 1 set.

## Open stalemates, read again (measured, `trace/stale.ts`)

The three it.fails seeds are not lint 17's: Sorkin's Vault's deck has no Attack and blocks a Ragman of 219 Grit (Count It Twice 169 twice) at full HP on turn 661 with Talk Him Down; Cable Street's has no Attack for the Professor (Grit 0, seven enemies, 11 incoming, 49 HP on turn 247); the Roofs' random deck never fills the last page while one Debtor comes back each time the room is cleared.

## What the simulated players now play badly

Nothing A5 changes moves a rule's outcome; two staged spots moved by 0.02, which no bot reads.

## Commits (each green on typecheck, test, lint, wiki:check and client:build before the next)

- e82f2544 feat: A5, the words: rules 49, 179, 183, 184; §1, §3.3, §5's lints, §6.5, §8, change log 11.14; part 4's V25 and two stale Survive/Heat notes; story §2's Scene default; the lints of encounter v2 3.4 as tests and lint 1's Tier 0 bots; two staged spots moved by lint 20; the manual's chapter and the rules in force; DESIGN 5.1's A5 entry; client asks.
- (this commit) docs: these notes.

