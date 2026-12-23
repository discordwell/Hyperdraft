# cards-wick: working notes (unit: the cards, angle "the light held back")
- Played on Hard: seed 3 (Oil Jar, wick; by hand to the Act 2 elite, then drafting by hand with the search player fighting): WON, streak to 5 then lost to a glut of 9 energy, White Flame doubled 14 to 28 at the last boss. Seed 5 (Hot Coals, ash): lost at the Act 2 boss. Seed 8 (Oil Jar, wall and brine): lost at the Act 3 boss with streak 7 (14 Flame).
- Felt: finishing on exactly one is a lovely little sum. A rich deck cannot get DOWN to one: a card that spends all but one is missing. The streak grows alone in every deck and then every deck is a Flame deck: it needs ways to be spent and changed into other things. Relics are all "+N on turn 1". Fights last 2 to 4 turns, so a power must pay the turn it comes down.
- Next: write the pool json, run check_pool, mend, write cards-wick.md
- FOUND (proved by cards-wick-play/bleedwin.ts): end a turn on exactly one energy, the last foe bleeds out on its own turn: the lantern goes DARK without the Oil Jar, since unspent energy is dropped before the foes move. The brine needs: between your turns, the energy you ended on is what counts.
- Powers' and delayed damage does not read Flame (core damage.ts isAttack): card attacks only.
- Words chosen: "lights in your lantern" = wins in a row; "Put out a light" = spend one; "With 1 energy left" = after paying for the card; "Burn" = Exhaust; "Stays" = Pocket; Firefly = a 0-cost token.
- Pool is written by cards-wick-play/pool.py -> ~/moth-notes/cards-wick.json
