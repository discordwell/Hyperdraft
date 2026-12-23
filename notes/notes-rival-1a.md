# notes: second boss for Act 1, key boss-1-a (times UTC)
- 00:16 started. Reading rules.
- 00:35 read rules, foes, own.ts, story, keepsakes, cards. Worktree ~/wt/try-1a at 4ea423d8c. Hand play: ~/play/hand/r1.sh NAME orders (files r1a-NAME).
- 01:00 driver ~/play/rival1a/p.sh NAME new FIGHT DECK SEED | orders ("b" lists the best orders). boss-1 by hand end-1.4 s1: won T6, lost 10. One decision (T3: Krill, ghost, Bosun in line, Bosun 10/3), then a race with 13-18 a turn; closed by Ventworm on 12 food.
- 01:15 boss-1 by hand end-1.6 s5 (bad draw, six Drift sources): won T8, lost about 27. Paid 8+4+5+12 for turns 3-5, then one line on T6 (Wreckfish 4/4 before a fed Coelacanth 11/10): 25/10, over in two turns.
  WHAT BROADBILL ASKS: ONE turn is prepared (a line of bodies before one sturdy one), all her health is paid for the days before; afterwards a race with one giant. It asks of a deck: a stack of cheap bodies + one that lives; toughness. It never cares who strikes, or how many, or about food. Mine must care about something else: strikers/kin/where the damage goes/when.
- 01:40 IDEAS (rule; the turn told; verdict)
  1 man o' war "an arm torn off goes on stinging, for whoever tore it": good, but it is the sword again (what he strikes with becomes yours), it lives at the surface, and Jelly + The Long One are its cousins. OUT.
  2 sailfish that take turns "only the one with its sail up can be struck": nothing to choose, you strike what is there. OUT.
  3 great barracuda "whoever guards its bite is bitten in two, and both halves live": words doubled, bodies halved (two Bone Worms!). Plays well on paper, but two living half Bosuns are no real thing.
  4 great barracuda "it bites whatever moved": strikers are its guards. Biggest gets the heaviest. Cousin of Glim/Brisinga (punishes who strikes).
  5 trevally / any: "it goes for the odd one out" (power nobody else has): true (oddity effect), cannot be SEEN, a sum of numbers.
  6 school scatters (flash expansion): on its charge all of yours leave and join again: growth and fry gone, every "when it joins" again.
  7 sperm whale "every striker is heard, at 12 it has found you": the Seal's question. OUT.
  8 Risso's dolphin, scars, "no hit of the same size hurts him twice": tax on damage, no threat. OUT.
  9 orca mother and calf "what she hits she lets go, for her calf to eat next turn": lovely story, one trick solves it (guard with it again).
  10 oceanic whitetip with a pack of silkies: "EACH TURN HIS PACK BITES WHOEVER BLED MORE, YOU OR HIM." At N health they go mad and bite everyone who bled. Name Gloves (white fin tips, hired muscle), last line "Boys. Boys! It's me." BEST so far: dread and want in one sentence, every point of damage and of guard on either side of a line.
  11 mako bites the tail first (who it hits never strikes again): tax. OUT.  12 bluefin, a strike not guarded comes back: tried by others (slash), sum. OUT.
  To try in the game: 10, then 6, then 9 or 3.
- 02:05 building "blood" (idea 10) in ~/wt/try-1a: own word in own.ts, one question in block.ts fallBeforeBlock (whom a kin's strike goes at); variants as files yard/games/pelagic/players/r1/vN.mjs, env BB=path swaps boss-1's hunter and kin.
- 02:40 "blood" v1 in the game (players/r1/v1.mjs, 80 health, five Silkies 2/2 on T2..T6, all his strikes Through). BY HAND end-1.4 s1 (same draws as my Broadbill fight): won T6, lost 28 (Broadbill: 10). What I did otherwise: T2 guarded BOTH strikes so that nobody bled and the pack circled; T3 inked Glow, not Heat, to keep the Silkies (they are to be his trouble later); T4 and T5 counted: 9 against 5, and 9 against 8 (won by one point: the two Rockfish stings on the heavy strike); T6 Ventworm burns 10 food (30), and HIS OWN SILKY takes his last 2 health. That is the story to tell. KEEP. Too dear by 8 or so.
- blood v1 BY HAND end-1.6 s5 (the bad draw): won T8, lost 50 (Broadbill 27). T2 Nip on the first Silky for 3 food: the young Wreckfish is grown on turn 2. T4 11 against 4, T5 17 against 15, T6 15 against 14 (one point again, by a Jelly on the 5 and a young Wreckfish on the 3), T7 mad: five small bodies in two lines so that he draws ONE point of blood, and he 8. Every turn a sum with a line in it that I wanted to be over. Too dear: his strikes down, or fewer Silkies.
(the times above were guessed; by the clock it was 00:30 when blood v1 had its two fights)
- 00:41 idea 6 "all of yours scatter and join again as they first were" (s1.mjs, trevally, turns 3, 5, 7) BY HAND end-1.4 s1, five turns: it GAVE me two cards and a fry on T3, and cost nothing; what changed: I kept Feather Star and Krill alive, and did not eat before a charge. Two turns changed, no dread, nothing to a deck without "when it joins". LET GO.
- next: idea 4 "its bite goes to whoever struck it hardest" (t1.mjs).
- 00:34 idea 4 "its heavy bite goes to whoever struck it hardest" (t1.mjs) BY HAND end-1.4 s1, three turns: the best striker is a guard for nothing, "everything strikes" is right every turn, a Shoal krill takes the 8; the heavy never reaches her. LET GO.
- so blood it is. v2: pack 3/2, four of them, his own strikes lighter: who loses the count pays, who wins it pays little.
