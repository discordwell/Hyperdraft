# Act 3's hunts against the strongest decks (branch pelagic/hunts-3, begun 02:58)
Tools (mine): ~/play/hand/d3/o FILE KEY DECK SEED opens a fight; ~/play/hand/d3/q FILE orders... plays it, "plan" tries every set of orders by the forecast. HAND=~/play/base3 is the game before (1f695c630), else the worktree.
Before (by hand): Unfed hand-3.4 seed 11: turn 4, 0 lost (T2 8, T3 72, T4 rest). The four players' reports are the rest of "before".
## Plan, each its own question
- Unfed (hard): "Each of yours that sinks feeds it N health." let nobody sink (it was: leave it 3 food)
- Wavers: each hit on it is 2 smaller for each Waver that stands: kin first, by guards that bite and Heat
- Shell and Legs: once a turn has cost it 20 health it curls up: just enough, the biggest last, the rest guard
- Frozen Squid: strikes land on its Squids first: many strikes, small ones first
- Hagfish: who strikes it is slimed and strikes for half until it eats: strike one turn, eat the next
- Carrier, Phantom, Long Legs: after those
- Tried by hand (03:35): Unfed "Each of yours that sinks gives it 8 health back", 120 health, 2-3 strikes a turn from T2: hand-3.4 seed 11 T5, 21 lost (was T4, 0). hand-3.3 with its Shark as grown as in the run (27/29, d3/grow.mjs) could still kill on T3 for 8: so 140 health.
- 03:22 Shell and Legs, curls at 20, health 90, T2 9/7/5 T3 12/8/6 T4 11/8/6/4 T5 14/9/7 (+1): hand-3.4 seed 13 won T6, 15 lost (before: 0,0,2,5). With 10/8/6, 13/9/7, 12/10/8/6 hand-3.1 seed 21 was losing 40 by T5: too hard, set back a step.
- 03:24 Shell and Legs same numbers: hand-3.2 seed 31 won T4, 7 lost (one Sunfish made huge by What Falls lands whole through the curl: what the rule lets shine); hand-3.1 seed 22 (Vampire Squid, Inkwell) 3 lost by T3, 44 of 90 left, about T6.
- 03:30 Wavers (95 health, one Waver more each turn, each 2 off every hit): hand-3.4 seed 12 won T5, 7 lost (Inkwell + Vampire Squid sinks them all: the answer it asks for). hand-3.2 seed 32: a Heat ink + Squirt sank both Wavers on T1, so a Waver is 2/5 now (was 2/4): then 15 lost by T4, 52 left, T5.
- Unfed at 140: hand-3.3 with its Shark at 27/29 seed 11: 13 lost, about T5 (Moray + Alarm Jelly strike 75 on T4). Too little: strikes a step up, 150 health.
- 03:40 Unfed now "Each of yours it sinks gives it 8 health back." (only its own strikes: with every sinking counted a swarm's own tricks fed it, and the bot lost 60 with the swarm decks). 125 health, T2 10/6/4 T3 13/7/5 T4 11/9/6 T5 15/8/6: hand-3.4 seed 11 won T5, 28 lost (before T4, 0). hand-3.3 with Shark 27/29 seed 43: 3 lost by T3, 52 left of 125, T5, about 10.
- Bot on 3eda469f1b (first numbers), Act 3's decks: Shells 12, Wavers 11, none lost.
- 04:01 LANDED 79b44ab46e: Unfed, Wavers, Shell and Legs (rule now: "Strike it, and nothing hurts it in your next turn." since Act 2's `jets` took the cap of 20). By hand: Shells hand-3.4 s13 won T5 16 lost; hand-3.1 s22 23 lost by T5, about T7.
- 04:05 A planner that sees one turn ahead (~/play/hand/pl.ts, on a worker by d3/probe3.sh) plays 8 fights a hunt with hand-3.1 to 3.4. BEFORE (health/turns): Eleven Arms 3.8/4.4, Carrier 1.0/3.9, Frozen Squid 3.6/4.0, Hagfish 1.8/3.9, One Breath 12.1/5.8, Lizardfish 10.6/5.5, Four Ribbons 3.8/3.9, Rattails 8.6/4.4, Long Legs 5.2/4.4: the four players' numbers again.
- 04:16 LANDED 48c4b83af4: Long Legs `tall` at 4, Frozen Squid `hooks`, Hagfish `slimes`, blind Sponge, Phantom's arms two on T2, Eleven Arms/One Breath/Rattails/Lizardfish numbers. AFTER: Eleven Arms 22.4/5.4, Carrier 11.8/5.0, Frozen 14.8/5.0, Hagfish 14.4/4.9, One Breath 21.6/6.4, Lizardfish 15.5/5.9, Four Ribbons 22.9/5.1, Rattails ~10/4.6, Long Legs 21.4/5.0, Unfed 35/5.2, Wavers 11/5.1, Shells 17.2/5.4.
- Long Legs: reached from 5 power was too hard (15 to 80 lost), 4 it is.
- By hand after (planner at the elbow): Long Legs hand-3.4 s51 won T4 0 lost (The Bloom went off for 59), hand-3.1 s52 won T6 17 lost; Eleven Arms hand-3.4 s81 won T6 9 lost, hand-3.4 s71 T5 1 lost and hand-3.3 s73 T5 0 lost (older, softer numbers); One Breath hand-3.3 s84 won T5 4 lost (Ventworm burned 120 food for 203), hand-3.4 s83 won T7 on the last breath 36 lost, hand-3.2 s72 won T6 8 lost; Four Ribbons hand-3.3 s86 won T6 11 lost. So the hard ones went one step up again (04:17, uncommitted to screen).
- 04:17 One step harder (hard ones): Long Legs 110 health, One Breath strikes, Four Ribbons arms 9/5/8/11, Eleven Arms. Planner, 12 new fights each: Long Legs 27.8/5.5, One Breath 29.2/6.2, Four Ribbons 12.8/4.6 (so 150 health: 20.3/5.0), Eleven Arms with arms of 3 and a harder strike of its own 28/5.6 (62 with the swarm deck, 10 to 26 with the others: health 130 -> 120).
- By hand: Hagfish hand-3.4 s87 won T5 0 lost, hand-3.2 s88 won T5 10 lost; Frozen Squid hand-3.3 s89 won T7 33 lost (its Shark stood tapped on turn 6: the rule bit), hand-3.1 s90 won T6 18 lost; Carrier hand-3.1 s92 won T5 1 lost; Eleven Arms hand-3.1 s82 53 health on T6 and 82 left.
- 04:25 LANDED 3af93059e7 (the hard ones one step up; merged with screen; rules' tests 1508 of 1508). 04:26 the lead: change no further before the next thirty (ordinary 10 to 14, hard 25 to 30).
- By hand 04:33: Rattails hand-3.4 s101 won T4 13 lost (The Bloom struck 73 on T3), hand-3.3 s102 won T6 0 lost; Lizardfish hand-3.4 s103 won T8 27 lost, hand-3.2 s104 won T4 0 lost (Trailing Threads).
- My worktree hunts-3-old is removed. The page I built is /tmp/hunts3-shelf on port 5347 (d3/shot.ts); browsers wait their turn.
- 04:40 LANDED 57dbb94283: the Hagfish's sentence is "Its slime halves your strikers' power until they eat." (it was not clear who has to eat). Rules' tests 1573 of 1573. No number changed.
- The searching bot on 4580af5f3b, five hard hunts, 16 decks by 2 fights each (health lost of 80): Long Legs 35 (1 of 32 lost), the Unfed 11 (0), Eleven Arms 24 (0), One Breath 17 (0), Four Ribbons 35 (2 of 32 lost, both with end-3.4). All inside three in thirty.
- Four pages looked at (Hagfish, Frozen Squid, Long Legs, Giant Isopod, d3/shots): sentence, strikes and what will be lost all stand; Long Legs says "One of yours reaches it now."
- By hand 04:43: Carrier hand-3.2 s91 won T5 13 lost; Four Ribbons hand-3.4 s61 won T6 11 lost; Frozen Squid hand-3.1 s90 won T6 18 lost; Eleven Arms hand-3.1 s82 won T8 with 5 health left (75 lost): the swarm deck's worst hunt, though the bot wins it with 31 left. If one of these is to be set back first, it is this one.
- 04:43 The searching bot, seven ordinary hunts, 16 decks by 2 fights each: none of 224 lost. Health lost: Shells 26, Rattails 15, Hagfish 15, Frozen Squid 12, Carrier 11, Wavers 9, Lizardfish 2 (its guards that bite are the bot's strong side; by hand 0 and 27). Shell and Legs is dearer than an ordinary hunt should be (26 by the bot, 17 by the planner, 16 and 23 by hand): if one ordinary hunt goes a step back it is this one (health 84 to about 76). Left as it is, since the lead asked for no change before the next thirty.
- DONE. Last commit 57dbb94283.

## The mending after the two hand players (hunts-3, 2026-12-23, from 06:24)

- Worktree ~/wt/hunts-3, branch pelagic/hunts-3. No health and no strike changed (the lead's, board 06:09).
- Rules: `carries` holds the Sponge out before her biggest striker whoever it is, also past Sea Glass (own.ts holdsOut, block.ts "held"); `tall` rises by one a turn (at 2, each 1: 3 on T2, 4 on T3 ...) and reads the strike, not the bare power; `feeds` gives at full health too; `wards` takes nothing off Sting; `buried` hides only outside the hunt's own turn.
- By hand (planner at the elbow, 80 health): Carrier hand-3.4/701 T5, 11; hand-3.1/702 T4, 9. Long Legs hand-3.1/711 T4, 25; hand-3.2/712 T5, 13. Unfed hand-3.3/721 T7, about 25; hand-3.4/722 T5, 22.
- Planner, hand-3.1 to 3.4, seeds 500-502, health / turns: Hagfish 19.8/4.9, Isopod 18.5/5.7, Frozen 14.3/4.4, Rattails 9.8/4.2, Lizardfish 3.4/5.2, Wavers 10.2/4.8, Carrier 8.4/3.8, Unfed 29.4/5.1, Long Legs 23.6/4.9, Brisinga 12.9/4.8, Goosebeak 25.8/6.3, Phantom 19.2/5.7. Nobody died.
- Tried for the lead: Lizardfish strikes +3/+4/+4/+5 (T2 to T5) 17.9; Goosebeak +2/+4/+4/+5 from T3: 47.1 and one death, so it stays as it is: the two hand players had luck with it.
- Tools: ~/play/hand/d3b/probe.sh (PATCH takes own fields, `hp`, `add` per turn), p and pp for the fights; pictures ~/play/hunts/act3m.
- Tried too: Lizardfish +2/+2/+2/+3 12.8/5.8 (proposed to the lead); Carrier with 112 health 9.2/4.0, with 105 health and strikes +2/+3/+3/+3 16.1/4.3 (about +1/+2 proposed).
- Landed e2ad0b0421. My first push was refused and the board said landed for a minute: read the push's answer first.
- Left: a follower that eats cannot also guard (one order each); guards stand in the order they joined (the orders lane has it now); a young Sperm Whale that sinks for 1 food, not looked into; a few planner lines that end without "won", not looked into. Weakest moment: Long Legs' own strike.
