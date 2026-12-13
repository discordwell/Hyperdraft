# moth-pool-design-pairs progress notes (pairs designer seat)

Scratch: /private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/pairs/ (called pairs/ below).

- 2026-12-13: started. Read the map whole. No game file is changed by this seat.
- Tools built: pairs/pairs-game.ts (Mothlight plus every proposed card and relic, and a wick with the three card words the
  proposals need: relight, ebb, pour), pairs/texts.ts (renders each proposal's words and plays each in 40 random fights:
  0 crashes), pairs/pairfight.ts (a config of a base deck and arms, played through the sim's own pool and worker lock
  into named cases by c3 on Hard; prints HP lost, turns, enemy HP taken on turns 1-3, most Grit, plays of the arm's
  cards, and each 2x2 interaction).
- Renderer: "If you have 0 or less energy" is how compare atMost 0 reads; "no energy" would read better (text work).
- P1 Swarm x Kindle on a mid deck (17 cards, Twin Flint): the Act 2 boss kills every arm (316 HP, base too weak, 0
  information); on the Act 2 elite the pair saves 6.4 HP more than the two alone (se 2.0) and 1.2 turns (se 0.3).
  Next: a stronger base for bosses.
- Loop finder on the prototype (pairs/loops.ts, the sim's findLoops): Spare Match x2 (0-cost draw, no Exhaust),
  Bonfire+ at 0 cost, Relight+ at 0 cost, and Dark Water + Spare Match all looped. Fixed: Spare Match exhausts,
  Relight stays at 1 in both faces, Bonfire exhausts itself. Rerun: 0 loops.
- Wave 1 (16 pairs, mid deck on the Act 2 elite and Act 1 boss, 40 a cell, c3 Hard; core deck on the Act 3 boss):
  pairs that hold: Relight x Bell Buoy (-6.9 HP se 2.7 elite; -4.0 se 1.4 boss), Moth Swarm x Kindle (-6.4 se 2.0
  elite; -7.5 se 3.7 Act 3 boss in the core deck), Lantern Swing x 0-cost cards (-4.7 se 2.3). Weaker: Moon Glass x
  Spark (-3.2, -3.5 se 1.6), Matchbox x Spark (-2.8, -2.7). No pair: Flask x Lens, Undertow x Bell, Ebb x Heron,
  Singe x Mist, Bonfire x Ember, Ash Flurry x Bonfire, Full Moon x statuses, Pour x energy, Fuse x Kindle, Moonrise x
  Lens, Flock x Kindle. Strong alone: Singe (-8.4), Matchbox (-7.4). Undertow and Singe raise the most Grit held
  (2.1 -> 4.8 and 4.0): a card that gives energy at no cost lets the turn end on exactly 1.
- Why the weak ones are weak: a delay card at 1 energy is a tempo loss (Flask nets +1 energy over two turns for a
  card); Heron at 17 for 2 and Pour at 6 an energy sit under the game's rate of about 10 damage an energy; Bonfire at 1
  is a worse Fan the Wick; multi-hit cards have no Grit to multiply (the wick banks rarely: the search values a Grit at
  2 HP whatever the deck holds). Revised in the prototype: Flask 0 cost, Moonrise 1 cost (draw 2, +2 next turn), Fuse
  6x3, Pour 10 an energy, Heron 24, Bonfire 0 cost with Exhaust. Loops: 0.
- Wave 2 queued (26 pairs, pairs/out/queue2.log).
- Wave 2 so far (40 a cell): Flask (0 cost) x Moon Jar -7.9 se 2.2 elite, -4.0 se 1.4 boss (Moon Jar alone +4.0, a
  trap; Flask alone -9.8, strong); Bonfire (0 cost, Exhaust) x Live Ember -7.2 se 2.4 elite; Kindle x Gull Flock -9.4
  se 3.6 on the Act 3 boss in the core deck (Flock alone +10.0); Moth Rain x Flask -4.3 se 2.4; Sea Glass x Spark -4.2
  se 2.2; Ebb x Daybreak -4.0 se 2.6 (elite only). No pair: Relight x Fan (+3.5), Relight x Kindle, Ebb x Heron (Heron
  weak at 24 too), Pour (10 an energy) x energy, Moonrise x Lens, Fuse x Kindle, Ash Flurry x Pyre (core, n.s.).
  Grit-aware probe (--eval playerStatus.grit=5): the base deck banks 7.7 Grit but loses 6 HP more on the elite; Spark
  alone goes from +5.4 to -2.0. Banking pays only in a deck built for it: a real fork, which the shipped search does
  not see (it values a Grit at 2 HP whatever the deck).
- Queued: deck kinds (core against five decks built from the proposals, same relics, Act 3 and Act 2 bosses and Act 3
  elite; and a Grit-aware pass), then 120-a-cell confirmations of the eight pairs that held.
