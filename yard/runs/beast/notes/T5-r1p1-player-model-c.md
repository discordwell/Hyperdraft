# T5 r1 p1 player-model-c notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r1/p1/player-model-c.
- Late notes read at start: LN6..LN40 (40 is last).
- Step 1: read job results (jobs/T5/r1/p0), forks.json, then play via pnpm play:session.

## Job numbers read (jobs/T5/r1/p0), before play
- hundred-days: tallyChanged as-given 0.0125/0.119/0.056 (acts 1-3), count-up 0.181/0.375/0.294; won and hp same; Act 3 bosses 0/20 both arms.
- burst: as-decided gap 3.08, burstTwice 0; stays gap 5.64, burstTwice 0.0105 (days deck 0.056); braver gap 3.47, 0.
- strain: keptInHand 0.74 as-decided, 0.66 lower, 0.82 higher (out of band >0.8). plays-everything clears 0 acts all arms; greedy 0.51/0.86/0.19.
  size: act 3 decks of 24: plainLostRouteWon 0 at all arms (plain24 wins every fight); turnsWon at act 2 > starter act1 4.79 (plain 7.56).
- rattle: held share 0.1065 (under 1/5 band); keter 0 held in every arm; held only by days deck (0.44); spread 0.17/0.18/0.16.
- dare: as-decided played 0.48 of in-hand, won 0.95, hpEnd -0.8 vs plain; two-for-cards hpEnd -17.7.
- megaphone: as-decided hype won 1.0, bursts 0.05 < pot 0.075, growth 0.768 (under plain); nearest bursts 1.2, won 0.41.
- hidden: foundBeforeActing 0.354 (< half) both arms; "none" arm still shows foundBeforeActing 0.354 and 80 hiders -> measure does not change with arm.

## Play log: run seed 1002117 (dev idx 302), Hard, session dir in scratch run-1002117
- [0] Deck 11 = starter 10 + Dead Air (Hard junk). Fight 1 Hall Moths (3 moths nerve 8 strain 6).
- T1 [1-4]: PUB, Lean, Surprise M1 -> 7/2/2, bars 8. No single moth can be brought to exactly 8 with <=8 bars (worked by hand). Took 8.
- T2 [5-9]: Lean, Duck, Surprise M2, PUB -> 9/9/4, push 14 vs 16 bars, shut: cell of 2.
- T3 [10-14]: Lean x2, PUB, Surprise M3 -> 11 (panic 3) push 9 vs 10, shut. Won T3, hp 62/70. +5 gold (cells 4+1).
- [15] took Lights Out (Loud 5) over Turn It Up (no scaler yet) and Never Seen (4 per status: only Shaken exists in fights).
- [15] Nan's scene says "Take one." and offers nothing.
- [16-26] The Laundry, 3 moths: T1 Lean + Lights Out (5/5/5, all shaken), T2 PUB PUB Lean Duck (7/7/7, bars 16), T3 PUB -> 8/8/8 push 18 vs 22: shut cell of 3, +9 gold. hp 54.
- [27] took A Prize Nobody Asked For over Read Me the Rules and You Haven't Heard (pot route start; works alone).
- [28-32] Two Chairs (2 chairs, night guard). T1: Duck, Prize (pot 5), Hello -> 5/5/5. My error: the pot is offered at this press too; chair 1 short 3 was lured, pushed 2 vs 0 bars, burst (riled 6 hit). Took 12 -> 42.
- [33-38] T2: Lean x2, PUB x2, Surprise guard -> 7/8/13, pot 2: chair 2 runs, chair 1 and guard lured 1 each, push 16 vs 16: shut on three (+9). Pot's last 2 made the cell.
- DEFECT found: session replay fails at line 2 ("REPLAY FAILED: line 2: the state before it hashes to a335..., but the log recorded 13f4..."). Probe (scratch probe/diffprobe.ts): core step() mutates its input's screen.enc.turnState.out (encounter.ts:323 `(es.enc.turnState.out ??= []).push(uid)` on an array shared with the input). Only under playedStaysOut (beast). Breaks replay/turns/summary/check for every beast session; search players branch from a polluted state.
- [39] took Squeeze In (bars 5 per thing in pen) for held-door play; [40-45] Prize Cupboard (1 chair): Lean PUB Surprise Prize, shut T1. [46] took Room for One More.
- [47] Rest 5c: healed 21 to 63, and the act moved straight into 6a's fight (one exit).
- [48-57] Night Shift's Lockers (chair, drain hands, moth). T1: Duck PUB Room->hands Prize Surprise->chair: chair runs (push 6), hands lured (took 2, push 5) = 11 vs 11; HOLD. Moth shaken, 0 dmg. T2: rattle 3 (8 bars, 3 days), scarecrow moth +2; Squeeze In (2 held = 10), Lean x2: moth lured, push 16 vs 22: shut on three (+9). hp 63.
- [58] took Hold the Door over The Unboxing (no Hype) and You Haven't Heard (pot 0-5 in play).
- [59-60] Stores 7c: Stunt Mat (blank text). Walking past 7a/7b printed "the Hard fight beast_pair was walked past" (internal id); nothing in Act 1 reads the flag.
- [61-74] A Thousand Eyes (eyes 32 Keter, moth): T1 Hold the Door, Lean, PUB, Surprise x3 at eyes, Lights Out -> moth 9 runs (push 7 vs 13), eyes 24; HOLD (Hold the Door: no rattle). T2 Prize (pot 5), Squeeze (5), PUB, Lean, Duck: eyes 28 lured taking 4 (push 14) + moth 7 = 21 vs 26: shut on two. hp 61.
- [75] took High Ceiling over Indoor Voice (both blank text). [76] took You Haven't Heard. [77-80] Nan's hatch: bought Room, A Week Goes By, Found You!; removal pointless (half hand).
- [81-95] Cell Nine (rats 19, hands 10, moth 8): T1 Room->moth, Surprise->hands, Room+Surprise x2->rats: all three at nerve, panic 1, push 25 vs 16 bars. Ceiling: no burst, all held, screen says "it holds". T2 rattle x2 = 10 (bars 6, days 10); PUB x2 + Hold the Door -> 23. T3 Squeeze In (15) -> 38: shut on three. 0 damage.
- [96] took I Bet I Can (Stunt Mat eats its forfeit) over Steel Bars, Lights Out. [97-98] Read: Squeeze In+. I Bet I Can+ offered with an identical face.
- [99-125] Boss (Counting Man 75/38 Keter, 2 moths). T1: Duck, Week, I Bet I Can, PUB x2, Room/Surprise/You Haven't Heard at boss: moths 11 run (push 18 vs 19), boss 22; HOLD. T2: every scare at the boss (63), Prize pot 5, Lean x2 + Hold the Door + Room: bars 31. Dare lost; Stunt Mat took the 7. T3: Lean, Hold the Door, Squeeze In+ (14), PUB x2, Surprise: boss 74 lured taking 1, push 55 vs 64: shut on three. Run won, 61/70. Boss dealt 0.
- Counts: 86 plays; End turn hold 10, shut 9; ran 15, lured 7, held 13 (thing-turns), shut 9 cells, burst 1. Door held on 6 of the 15 presses with someone in the pen (0.40).
- Kept a card in hand on 19 of 21 fight turns (0.90).
- replay --keys reaches the same won end; replay with hashes and check fail at line 2 (ask T5-out-shared already filed by another seat; T5-armplay too).
- Report written: run/results/T5/r1/p1/player-model-c.md. Late notes at last read: LN6..LN40 (35 rows).
