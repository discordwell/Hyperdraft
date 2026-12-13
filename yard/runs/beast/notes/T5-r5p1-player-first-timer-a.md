# T5 r5 p1 player-first-timer-a: notes

Lens: a first-timer who has read only the front page.
Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r5/p1/player-first-timer-a.
Late notes read at start: LN6..LN256 (866 lines). No row past LN256.

## Log

### Setup
- Front page = the manual's first page (no wiki in game.json): `pnpm wiki:manual --game beast --out <scratch>/manual.md`, read "Before you start" only: "You play the Beast. You start with: 70 nerve left (also your maximum), 20 gold and 10 cards: 4 Surprise!, 3 Put Up Bars, 2 Duck, Hello, Everybody!. On Hard the deck also holds Buffering." Plus the title and hook from game.json. Nothing on the cage, Fright, bars, Loud, pot, Hype, days.
- Tools: play:session new/act/show only (no forecast, no turns, no sim). Hard. Dev seeds index 750 (1005253) onward.

### First reading of the counts, before any rule (LN185(3) style)
- bars: "Put up 6 bars"; cage line "pushing X against Y bars" -> bars hold the cage shut against a thing's push. Guess: push > bars bursts.
- Fright: "Fright 0 of nerve 10" -> scaring fills it; at the nerve the thing goes in the cage. (Learned on play 3: "runs into the cage".)
- Hype, pot, days on the door: not on the screen in fight 1. No idea.

### Run 1 (seed 1005253, Hard). Fight 1: The Drain (2 Drain Hands nerve 10, Hall Moth nerve 8). Won turn 3, 70 -> 61.
- T1 Surprise! on Moth (to see Fright): "loses 5 nerve to Surprise!" + 1 to every other. Enemy line "nerve left 2/8", cage line "Fright 6 of nerve 8": one number told two ways, opposite directions.
- T1 Put Up Bars, Hello, Everybody! (Loud 4): moth 2 past nerve, "pushes 2 harder in the cage", "Hall Moth runs into the cage". Things enter the cage on their own at the nerve: no action does it. SURPRISE: I looked for a "pen it" action.
- T1 Duck: Block 5 + "Calm the cage": moth back to its nerve, push 6 -> 4. End turn is "shut the door on one": the door always shuts at turn end on what is in the cage. Bars reset to 0 after.
- T2 PUB x2 (12 bars), Surprise! Hands 1 (1 past, push 5), Duck (calm to 4). Shut. T3 PUB, Surprise! Hands 2 -> 2 past, push 6 vs 6 bars (a tie holds). Shut. +3 prize money.
- Plain-choice turns: T2 (one Surprise!, only one thing can go in), T3 (one thing left; 3 extra Surprise! dead in hand: "it needs a target, and none can be aimed at now").
- Rule read twice: "nerve left 2/8" vs "Fright 6 of nerve 8".
- Seen but unexplained: "Shut in this fight: 2, in two cells", header "cells 3, each of one". Buffering: "Nan never takes it out" (who is Nan?).
- Log: "Drain Hands 2 loses 4 nerve" then "Drain Hands takes 1 Fright past" (name drops its number mid-log).
- Reward: took Bump in the Night (over Lean on It, Found You!). Nan's trophy: took Party Popper (over Biscuit Tin "Start each fight with 3 Hype", Old Padlock "first door you shut each fight takes only the bars it needs"): Hype still unexplained, so the Tin was a blind pick.
- Story: "Nan: That was the Porter at your door. Never tell him to go first." / "I told him to go first." I met no Porter (fight 1 was The Drain). Lost.
- Map "Ahead: Fight, 0 prize money and a card" but every fight paid prize money (cells). Misleading.

### Fight 2: The Coat Rack (Office Chair hidden intent, 2 Hall Moths). Won T2, 61 -> 58.
- T1 Surprise! Moth 2 (Popper draws), PUB x2, Duck x2. Nothing could go in. Bars 12 STAYED to T2 (cage empty: "its bars stay up").
- T2 Bump in the Night (3 to every loose thing) then Hello (Loud 4): all three to the nerve at once, Moth 2 got 5 past (Loud reaches things in the cage). Push 16 vs 18. Shut on three: +9 prize money (three-in-a-cell = 9; three cells of one = 3). Inferred: a cell pays its head count squared. No line says it.
- Took Lights Out (Loud 5) over Wall of Sound ("3 more for each point of big noise this turn": what is big noise? read twice, still lost) and Hold Still.
- Story: "Ruth! You came back." Ruth never met before.

### Fight 3: The Tenant (one Hall Moth). Won T1, no loss.
- Story says "This man's been in his cell for eleven years. He's reading the paper" and the fight is a Hall Moth. Lost.
- PUB, Hello, Lights Out: 1 past, push 5 vs 6. Shut. +1. One plain turn.
- Took A Hundred Days (rare): "with 100 days on its door" means nothing to me yet. Over A Prize Nobody Asked For, Hype Man.
- Rest offered "rest" or "read". "read" = upgrade (word read twice). A Hundred Days+ reads word for word the same as A Hundred Days: an upgrade that shows no change.
- One-way days went straight on (3c -> 4d Rest -> 5d Shop) with no map choice: good.
- Shop: Put Up Bars, Duck, Hello can't be removed; no line says why. Bought Found You!, Take Cover. Saw Earplugs ("Your noise never reaches what is in the cage"), Confetti Cannon ("The Big Reveal and Cool Down spend half your Hype") naming cards I have never seen.

### Fight 4: Night Shift's Lockers (Chair, Drain Hands, Moth). Won T2, 58 -> 52.
- New on screen only once a thing is in the cage with too few bars: "End of turn: hold the door (take 10), or the cage bursts (1 gets out)." and "Cornered: it got out of your cage, and each of its hits lands half again as hard for each time, until it is caged". Hold = 2 health a bar short.
- T2: Surprise! Chair, Surprise! Moth, Duck, PUB: 7 vs 6, 1 short. Held the door (take 2) over A Hundred Days. Log: "You lose 2 nerve." then "You hold the door, and lose 2 health." (lost 2 in all; reads as 4). Block 14 did not cover the hold. The player's life is "nerve" in the manual and this line, "Health" on the header.
- Story: "Gus is back in his locker, and he's holding the door shut from the inside." Never met Gus.
- Took I Bet I Can (dare: next door shuts on three or more for 15, or lose 7 health). Hype Man passed a third time.

### Fight 5: A Thousand Eyes (Hard: Thousand Eyes nerve 32 push 11, Hall Moth). Won T2, no loss.
- T1 Surprise! Eyes, PUB, Hello, Lights Out (Moth in, 2 past, push 6 vs 6), Take Cover (blocks Stare 8). Played A Hundred Days on the Moth to see the days: "Hall Moth is shut in a cell of its own." Bars 6 stayed up. NO day count shown anywhere, then or later. The 100 days did nothing I could see.
- T2 PUB, Bump+, Surprise! -> Eyes exactly 32, push 11 vs 12. Shut.
- Paid +2 prize money, a trophy, a card. The hard fight was the easiest fight of the act (0 health). Its prize money (2) is less than the Coat Rack's (9): the trophy is the extra.
- After A Hundred Days was used up the cage line still said "A Hundred Days would shut The Thing ... in a cell of its own." In fight 6 it said so again with A Hundred Days in the draw pile. A hint about a card I don't hold.
- Trophy: took Indoor Voice ("Cards of Loud 1 make no noise") over Crowd Pleaser (Hype +2 a dare). Then Surprise! no longer counts as loud for Party Popper (no draw). The card face still says "Loud 1".
- Card: took Steel Bars over Read Me the Rules and Air Horn ("4 more for each point of big noise this turn": big noise again, still not explained).

### Fight 6: A Thousand Crates (Chair hidden, Drain Hands, Moth). Won T3, 52 -> 44.
- T1 Surprise! Hands (silent), Hello (draw Bump+), PUB, Take Cover, Duck (wasted its calm: nothing in the cage). Bump+ then would have put 17 push vs 6 bars with no calm left: held it.
- T2 Surprise! Chair, Surprise! Moth, Steel Bars: 9 vs 16. Shut on two. PUB not played: the door takes every bar when it shuts, so extra bars are lost.
- T3 Surprise! Hands (4 past), no bars in hand: A Hundred Days shut it "whatever the bars". Win. Still no days shown.
- Took Wait For It (Hype 2, Block 4) to learn what Hype does.

### Fight 7: Side by Side (Hard: 2 Rat Swarms nerve 19, push 7). Won T3, 44 -> 35.
- "Hype: 0." appears on the screen only once a Hype card is in the deck. Wait For It: Hype 2. Nothing used it. Hype resets each fight.
- T2 Found You! S1, Surprise! S1, Hello, Steel Bars, then A Hundred Days on S1: bars 16 stayed for S2. T3 Lights Out, Surprise! x2: S2 in, shut.
- Story: "They're shut in together, and they seem happier." I shut them in two cells.
- Hard fight 2 paid +2 prize money, a trophy, a card. Trophy: Stick of Chalk (door on two or more: every loose thing 3 Fright) over Ring Light (Hype +1 a door).
- Card offer The Unboxing ("6, and 3 more for each Hype") and earlier Crowd Barrier ("2 more for each Hype"): the first place Hype reads as something. Took Jump Scare (12, Loud 3).

### Fight 8: Cell Nine (Rat Swarm, Drain Hands, Moth). Won T2, 35 -> 13.
- Story: "Ruth: The Counting Man. Do not hide from it." No Counting Man in this fight (he is the boss). Read twice.
- T1 I Bet I Can (dare: next door on three or more), PUB, Take Cover. Held Jump Scare and Lights Out back: any scare would send one thing in alone and the door would shut on one and lose the dare. Took 10.
- T2 Found You!, Surprise! x3: all three in, 20 vs 14, held the door (take 12). "Dare won. +15", "+9". 51 prize money and no shop left before the boss.
- Four identical Rest stops on row 11: a choice of four with one answer.

### Fight 9: The Counting Man (boss, nerve 75, push 23, Counted +1 a turn) + 2 moths. Won T5, 34 -> 8.
- Rest (heal 21) went straight to the boss.
- T1 Lights Out, Hello, Bump+: moths in; Steel+PUB 16; shut on two; Chalk gave him 3.
- He ramps: "Counted: every hit lands harder by the count, which never comes down." 6, 9, 12, 17, 10 incoming. He threatens.
- T4 I Bet I Can for its 8 bars and Loud 4 though the dare could not be met (one thing left). T5 Surprise! and A Hundred Days: "Dare lost as the room clears: a forfeit of 7 health is owed at the next fight." then "The run is won." Header: "owes a forfeit: 7". Same with the plain door (tested on a copy). FINDING: a dare in the last fight costs nothing: its forfeit waits for a fight that never comes.
- RUN 1 WON, Hard, 8/70, 56 prize money unspent.

### After run 1: what I think each count does (no rule read; LN185(3), LN172)
- bars: hold the cage door against the push. Raised by bar cards. Stay up while the cage is empty; a shut door takes them all. Short bars: hold the door for 2 health a bar or the cage bursts. Clear. Told by: "pushing 16 against 18 bars", "hold the door (take 10), or the cage bursts".
- Fright: a thing's fear; at its nerve it runs into the cage; past the nerve it pushes harder. Clear. Told by: "takes 2 Fright past its nerve, and pushes 2 harder in the cage". Shown two ways (nerve left 2/8 vs Fright 6 of 8).
- Hype: a number some cards add to and some cards read (Unboxing, Crowd Barrier). I never held a card that reads it, so it did nothing for me. No screen line says what it is for.
- the pot: never seen. No card, trophy or line in this run named a pot.
- the days on the door: A Hundred Days says "with 100 days on its door". I played it four times; no count of days ever showed, and nothing changed. I cannot say what the days do or why I'd want more. (LN171 as the owner said it.)
- cells / prize money: a door pays its head count squared (3 = 9, 1 = 1). Learned only from the numbers.

### After run 1: read forks.json and the job's numbers (run/jobs/T5/r5/p0), no synthesis
- Run 1 played the defaults: door-price two-a-bar (held door = 2 a bar short), cell-bars every (a shut door takes every bar), left nothing, push third, hype-rule named, draw-back put-back.
- Job, Act 1 with the starter, 40 dev seeds (careless / reference cleared): two-a-bar 2/17, one-a-bar 20/34, no-held-door 0/13; cell-bars every 2/17, needed 16/28.
- left: nothing ref 17/40; cornered-quarter 0/40; cornered-half 0/40; bite 0/40. slow.rise negative under every arm (-2.60, -2.18, -1.42, -2.27): no arm makes a wait cost more the longer it is held.
- Act 2 (decks of 17): every plain deck 0/40, Show 5/40, Volume 0/40 (gate as-decided); draw-back free: draw3 4, Show 9.
- Plan: run 2 under left:cornered-quarter (seed 1005260), with the slow line tried in ordinary fights; run 3 under cell-bars:needed or door-price:one-a-bar.

### Run 2 (seed 1005260, Hard, arm left:cornered-quarter). WON at 12/70.
- Path: Hall Moths, Coat Rack, Tenant, Rest, Stores (Party Popper), Lockers, Padded Cell, Stores (Double or Nothing), Rest, Cell Nine, Rest, Counting Man. Nan: took The Biscuit Tin (Hype 3 every fight; no card of mine read Hype all run).
- Fight 1 (3 moths): no bars in the first hand; the slow line (Duck only, then bars) cost 70 -> 49 in 3 turns: 7, 14 a turn, steady.
- Under the arm a loose thing at half its nerve or more is Cornered at turn end. The screen says nothing of that rule. It says, wrongly: "Note: Cornered: it got out of your cage, and each of its hits lands half again as hard for each time" (it never was in the cage; the arm is a quarter, not half), and "It got out once." / "twice" / "3 times" on things never caged. Read twice.
- The arm punishes partial scaring, not waiting: a thing kept under half its nerve is never cornered, so the arm pushes toward bars first and one big caging turn: the slow line the owner disliked (LN179, LN180). Turns: run 2 fight 2 T1-T2 (held scares back, took 8 and 12), Lockers T1 (two Surprise! on one moth so the others stayed under half).
- Encore (Loud 3) put all three Coat Rack things over half at once: under the arm a draw card corners the room.
- Coat Rack 49 -> 16 (one hold 12). The Tenant moth is still told as "This man's been in his cell for eleven years".
- Boss: 7 turns, 67 -> 12. He cannot be taken from under half to 75 in one turn with this deck, so he was cornered 4 turns: hits 13, 19, 28 with Counted 5 and Cornered 4. The arm makes the boss much harder (job: ref 0/40 under every non-nothing arm, falls mostly at the boss and the Eyes).
- cell-bars every: Coat Rack T3 a door on one moth took 24 bars (20 wasted); boss T3 took 30 for a moth.
- Rattle the Bars ("Take down every bar: every loose thing takes Fright equal to half of them"): never a good turn: it empties the bars the last thing needs.

### Run 3 (seed 1005267, Hard, arm cell-bars:needed). WON at 31/70.
- Path: Hall Moths, Coat Rack, Tenant, Drain Hands x3, Chair+Moth room, Lockers, Shop (Double Take, removed a Surprise!), A Thousand Eyes (hard), Laundry moths, Cell Nine, Rest, Counting Man.
- needed: a door takes only the push; the rest stays ("Cage: empty, 8 bars up." after a door on one moth). Bars carried between doors all run; Squeeze In (bars equal to the push) settled two doors. No line says the door took only what it needed; I read it off the count.
- The Old Padlock (Nan's pick, and 50 in the shop) does nothing under this arm.
- Coat Rack T1 slow turn: Duck x2, took 3. Cell Nine T2 no bars and no Block in hand: waited and took 19. A wait costs what the hand has in Block.
- Boss in 5 turns, 46 -> 31: Double Take on him at 68 doubled to 136 (61 past, push 85), Duck calmed him to 23, 40 bars. A calm makes any overshoot free.
- Earplugs (noise never reaches the cage) took away every past-nerve surprise after the first door.

### Lab readings checked after play (run/lab, not acted on)
- census: Rattle the Bars dud (both players); Double Take and A Hundred Days pay. strength: Double Take +3.7 pts.
- Module counts (mechanics/cage/counts.ts ids): fright, panic, push, bars, hype, cornered, noise. No pot, no days.

### Late notes re-read before the report: 109 rows, LN6..LN256, unchanged.
