# read: working notes (the owner's balance page, READ.md; continue from here)

Task: READ.md = one page for the owner (6 parts) + the detail. Inputs: his-runs.md, players.md, solved.md, hidden.md.
Scratch: session scratchpad `read/`.

## Log
- Runlog folder (big-fluffy .../yard/playtests/runlogs) read at start: 5 delve runs, the same five the readers read
  (ff54ee30, 533aafbe, dc17964d, 23b58354, dec59f9b; run 5 ended 02:49Z, won). No new run.
- BRIEF 5.24 (big-fluffy) already holds his words after run 5: Drive Home "feels a little bit like it's solved";
  no defence on turn 1 is rough; the last boss sits and does nothing. Decisions there: Drive Home stays strong and
  stops being free; first turn measured; last boss acts; harder fight pays.
- Disagreements to measure:
  1. Drive Home's damage share per run: his-runs 74/37/69/69/74 vs solved 68/32/66/69/72.
  2. Hall hidden foe-turns: his-runs 99/128 (Fell 69/175) vs hidden 50/64 (Fell 30/85); Hall HP 250 vs 249.
  3. What is worth taking: players (expert: Wall/Pail/Drive raise Act 1; Temper/Fold carry Act 2) vs solved
     (strong player: no card beats none; Temper 11%, Pail 49.5%).
  4. Is the light an answer (his-runs: "answer exists, he rarely uses it") or a tax (hidden)?
- SETTLED 1 (read-damage.py over runlog.ts --bot none turns): his-runs is right. Drive Home gross share 74.3/37.2/68.8/69.4/74.2
  (to HP: 74.3/37.3/69.3/69.8/74.5). solved's owner-damage.py credits hits on Wren's own walls ("Drystone Wall on block 4
  takes 8.") to the last card fired and drops every hit that met Guard ("takes N: G into Guard, ..."), so it reads 68/32/66/69/72.
- SETTLED 2: same share, different unit. his-runs counts foes on the board at each commit (99/128 Hall); hidden counts foes
  that acted (50/64). HP 250 vs 249: the narration's killing Hammer reads 16 off HP at 15 HP. read-turn1.py: Hall first
  Works 190 of 250 by narration = hidden's 189 of 249. Whole game: 622 of 1,029 HP on first Works (Act 1 287/459, Act 2
  145/320, Act 3 190/250).
- 3 (card worth): read-acts.py on solved's raw runs (scratch bal/runs). Strong player Hard 95.5/91/64, Regular 97.5/97.5/91.
  Ore price (beam 60, no card): ore1 a1 99.5 win 8.5; ore3 a1 95.5 (-8/+0, p=.008) win 64 (+113/-2). So digging costs
  ~4 pts of Act 1 and buys 56 pts of wins: players' "real trade" holds only for the beam-10 expert.
- Traced s1-temper seed 1000059 (read-trace.ts ... 7 --take temper:1): the bot stands Cairn, Lampstone and Temper on 3 of 5
  blocks in Work 1 of Salt-Eels, then lays walls right of Temper ("nothing is to its right"); 18 Works, eels every 2nd Work.
- Ran (2 workers, Hard, dev[0..200), beam 60, ore 3, DF forge): r-prop3 (prop:3) 40.0% (+6/-54, 22 stalled), 150 s;
  r-prop3-temper 5.5% (+1/-118), 146 s. Width does not rescue the bot's spike. Bot verdict on any card = noise or worse.
- Ran r-firsthand3 (--set tuning.mech.course.firstHand=3, no card): 79.5% vs 64 (+50/-19, p<.001), a2 96.5; 54 s.
  players-run.ts --tuning mech.course.firstHand=3, Hard dev[0..500): expert A1 58.2 -> 86.4 (+169/-28), newcomer A1
  54.6 -> 73.2 (+147/-54); 33-160 s each. So the first-hand fix softens Act 1 for everyone: propose it from Act 2 on.
- 10 kinds all three agree are never worth taking: Topple, Sledge, Muffle, Lampstone, Mattock, Pick, Dazzle, Hone, Chisel, Burst.
- Strong player per fight (s-none): Kept Rooms 23/173 died, Two Tenders 16/150, Maren 8/190, Heat-Hungry 8/182, Stowe 5/133 (2.7 HP).
- NEXT: write READ.md, re-read runlog folder, commit + push.
- Re-traced the softlock (salt-probe.ts seed 1000927 fight 10, 22 s): by Work 10 five of six blocks stand (Fold, Cairn,
  Fold, Temper, Light the Room); one free block; eels 150-200k HP by Work 10,000. A person is stuck the same way.
- READ.md written (page: 6 parts; detail D1-D10). Runlog folder re-read 23:04 CST: still 5 delve runs.
