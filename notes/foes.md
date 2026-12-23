# The foes: working notes

## Where I am
- [done] read next.md, AGENT.md, the engine's seams. Baseline: `foesbase-hard` (60 t2 Hard runs): 25/60 won, T1 28%, deaths 0/18/17 (nearly all at the Act 2 and 3 bosses).
- By hand: `~/moth-notes/foes-tools/t.ts` (node t.ts SAVE new SEED hard / SAVE key key / SAVE fight 3_beacon).

## Played (Hard)
- Run A, seed 11, Oil Jar: lantern lit from the first fight to the last (streak 13, 26 Flame). White Flame + Full Sail + Spark Shower. Every fight of Acts 2 and 3 on turn 1 or 2, Mother of Bells (316) on turn 1 without a hit, the Last Eclipse (567) on turn 2 for 4 health. The best moments were in Act 1: take 13 damage to keep the lantern, or put it out and win now. After Act 1 no foe asked anything: which foe, what order, when to stop never mattered.
- Run B, seed 23, Hot Coals: 3 fights of Act 1. Two foes at once is only "add up the hits": Block 13, hit the one that is nearest dead. Nothing they do depends on anything I do.

## The design (written before building, 2026-12-22)
One rule a foe at most (bosses may have two), always a chip with a number on its plate and one line of words. The number is what is left before it acts.
Six plans: W wick (end on 1), B Block as a weapon, C burned cards, M bleeding and marks, N next turn, P many plays.

Rules, each with its answers:
- Guard: "Takes the first card you aim each turn." Which card first? W the cheap spark first; B a Raft or a small shell hit first, then the big one; C Sootfall; M sweeps and Red Tide pass it, a sting on it is not lost; N keep the big card, spend a Ripple; P the first of many.
- Crust n: "Takes half while it has Crust. Each hit knocks one off." W few hits, Flame makes half good enough; B raise Block while a Flurry chips; C Fireflies; M bleeding is not halved; N chip now, hit next turn; P made for it.
- Hide n (Act 3: until one hit of 20 cracks it): "Each hit does n less." W Flame; B Mirror Bay; C Beach Fire; M bleeding goes under; N Comet; P needs Flame or Exposed first.
- Shut n: "Takes half until you have played n cards this turn." W cheap cards first then the lens; B Block first, then shell; C Kindling and Shavings count; M bleeding goes in; N Moonrise; P free.
- Swells n: "Each hit on it adds n to its blow this turn." Hit it hard or not at all; or Block what you made.
- Spines n: "Each hit on it costs you n." Block first, then strike; big hits; bleed; sweeps cost once.
- Flinches n: "Lose n health in your turn and it misses its move." Attack instead of Block; which foe gets the damage.
- Counts n: "Every fifth card you play it hits you for n." Shown as cards left; runs on through turns, so one can stop at four. 
- Thief (move): takes the last card left in your hand, gives it back to your hand when it falls. Play the hand out, or leave Soot there.
- Drinks n: "+n for each energy you end with". Fears light: "half if you end with energy". The two stand together.
- Tolls n: "+n for each card left in your hand".
- Twins: "If this one stands at the end of your turn, the fallen one gets up with n." Both low, then both down.
- Splits at half / falls into two: finish it with one blow, or spread.
- Shoal: "+1 for each other".  Whom first: any, soon.
- Cornered: under half its health it strikes twice. Stop above, or finish.
- Asleep until hit; wakes when alone. Leave it for last.
- Mends what it takes from you. Block it.
- Eats Flame: each hit that gets through takes Flame. Block it.
- Mourns: +n Flame whenever another foe falls. Him first?
- Leads: the others leave when he falls.
- Answers: does one thing after an attack, another after anything else. Which card last.
- Dial: every card you play turns it to its next move. When to stop.
- Comes back (bosses): as it falls the next one rises; it cannot be hurt until your next turn, and it acts at once. The rest of the turn is Block, Bleeding on the riser, the lantern.

Act 1: Bottlecap (plain), Dewbell (small, stings), Bread Thief (thief), Bollard (guard), Penny Clam (shut 3), Sprat (shoal), Bellows (swells), Harbour Seal (flinches). Hard: Velvet Ray (as is), Port and Starboard (twins), Old Snuffer (drinks). Boss as is.
Act 2: Barnacle (crust), Blue Chime (Blocks its neighbour), Choir Gull (answers), Wax Acolyte (fears light), Font Leech (drinks), Beadle (counts five), Gargoyle (hide), Effigy (asleep), Chorister (small, in threes). Hard: Organ Ray (tolls), Rose Window (splits), Precentor and two Choristers (leads).
Act 2 bosses: Mother of Bells (answers: the bell depends on your last card) -> three Choristers -> the Great Bell (swells: each hit rings it louder). The Drowned Organ (counts) -> three Pipe Eels (shoal) -> the Organist (dial).
Act 3: Black Pearl (hide, cracks), Moon Drop (falls into two), Night Heron (cornered), Angler (drinks), Gloam (fears light), Black Urchin (spines), Deadweight (big, flinches), Lamprey (mends). Hard: Noon Eater (eats Flame), Star Dial (dial), the Mourner and a Moon Drop (mourns).
Act 3 bosses: the Last Eclipse -> felled with light held the Diamond Ring (spines), with none Totality (hide) -> the Last Dark (fears light). The Dead Light, a crab in a dead lighthouse (crust) -> the Keeper out of its shell (cornered) -> the Dead Light, lit (drinks, counts).
Pairs that make each other worse: Bollard before the Thief that holds your card; Bellows among Sprats (a sweep swells it); Leech and Acolyte (one wants no light held, one is halved by it); Beadle behind a Barnacle (many hits against few cards); Mourner with Moon Drops (more falls); Effigy with a foe you want to sweep.

## From the lead, 06:45 UTC (new numbers, read before you tune; whole text in ~/moth-tools/AGENT.md, "Read from 1600 runs")
- Act 1 ended none of 1600 runs and a fight costs 5 of 64 health there. Knowing the game should still walk it; playing blind on Hard should be able to lose there (a fight usually cheap, dear when its question is answered wrong; hard fights that bite). From what foes do, not from more health.
- White Reef (ordinary, Act 2) takes 30 health, twice Deep Channel (hard). No ordinary fight should cost more than the act's hard ones.
- The strongest test player won 31 of 200 there; Wake the Choir and Call Them Home ended 132 of 169 lost runs. Keep them strong, and let the way there matter.
- Run C (new content), seed 77, Twin Flint, Hard, act 1-2 by hand: Penny Clam 3 turns (cheap cards first, won on 1 energy), Seal+Dewbell 3 turns (seal flinched turn 1), Bollard+Thief 3 turns (thief took a Cocoon), Velvet Ray 3 turns (could have killed turn 1 by putting the lantern out), Buoy King 3 turns. White Flame + Lightkeeper + lantern: Act 2 ordinary fights 1-2 turns, Organ Ray turn 1; Font: leech felled by bleeding, acolyte halved by the energy held. Drowned Organ 5 turns, 64 -> 33 health.
- foes2-hard 60 runs: 38% won, T1 24%, act deaths 0/19/18. bench4 quickest quarter: Mother 4.3 turns 12.3 lost, Organ 4.8/9.5, Eclipse 3.6/13.5, Dead Light 4.1/15.0.
- Run C, act 3: strong wick deck (streak 13, White Flame, two Lightkeepers): ordinary fights turn 1; the Dead Light in 3 turns, 61 -> 26 health. Holding one energy for the lantern raised the lit form's blow: a real choice.
- Real boards by hand, Hard: The Nave (Beadle + Barnacle) from 45 health: 4 turns, 17 lost; Beadle's fifth card soaked by Life Raft first, felled by Bleeding. The Last Eclipse with a next-turn deck (Dead Calm, Comet Tail, Beach Fire): 4 turns, 60 -> 37; Ring hushed as it rose, Last Dark halved by one energy held.
- Merge with main 06:55: their test over random play caught that Spines pricked for Dawn Chorus' own hits as a turn starts (unseen, unavoidable). Spines and Swells now count only hits from a card you play.
- foes3-hard (before merge) 120 runs: 43% won, T1 23%.
- foes7-hard, 160 runs, last numbers: 43% won (68), T1 22%, deaths 0/49/43; Act 1 normal -0.1, elite 5.3, boss 8.4 lost (before: -0.1/5.0/7.8). Regular 45/60.
- Page run on w2 (seed 3, Hard, drag and click): 170 actions, no page error, lost to the Drowned Organ.
- Twins (Harbour Mouth) by hand: both felled on turn 2 by keeping 5 energy and one sweep. Mother of Bells with a bleeding deck: letting her bleed out in her own turn spares you her choir's first blow.
- After compaction: merged main twice (sound, pages); fair bench on the same boards showed Side Aisle, Tombs, Nave and Two Lights cost as much as the hard fights: Rose Window, Precentor, Noon Eater, Star Dial and Mourner hit harder, Beadle, Effigy, Gloam, Angler a little less. Act 1's pairs cost blind play (greedy with dice picks) more: Seal's flop 18, Bellows +3, Thief's dive 14, clam 10. foes10-hard: 61 of 160 (38%), T1 22%, deaths 0/50/50. foes11 (Angler a point less) running: ~/moth-notes/foes11.log.
- Hand: West Window (Hard) 2 turns, 14 lost (split on turn 2 by Comet Tail; Beach Fire with 7 Exhausted finished both panes); White Reef 3 turns, ~4 lost (seal flinched turn 1).
- Final: merged main again; core's own way of several bosses replaced by the trunk's deal (run/deal.ts), profile keeps `met`. foes12: Hard 57/160 (36%), T1 23%, deaths 0/40/67 by the log reader; Regular 39/60. Failing tests outside the game (waves "Going Up", text-digest, no-ids growth.ts) fail the same with the trunk's core.
