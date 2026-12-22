# Where the engine and table.py differ and the engine is not the one at fault

Engine ac8808d94 (frozen in `tree/`), 22 December. The engine's own faults are in the check's report and in `cases.py`; here are only those where the table, or the words of the rules, are in doubt. The twin in `ref.py` is table.py's lines with its order of things rewritten to rules.md. Items marked *run* came out of a comparison; the others I found by reading table.py while rewriting it, and did not run apart.

## The words are in doubt: someone should decide

1. **How long a chain may be.** "One line happens at most 99 times a turn", but a copy is a new body with its own 99. With three practised Coelacanths on a full floor, the fourth sinking makes about 600 joinings and 1,780 food (*run*). Two practised Morays strike each other 99 times each: 594 damage, which fells any hunter (*run*). Both the engine and the twin do this. Is it wanted?
2. **"It costs 2 less this turn" (Undertow), cast and taken back a second time in the same turn.** The engine drops the 2 less as the card is cast. The words can be read as the whole turn.
3. **"If it is not your first card this turn" (Little Fry, practised).** The engine counts laying a source as a card; the table does not. The table counts a trick let out by Bloody-Belly as a card; the engine does not. Section 6 says such a trick is "not played", so the engine is right in that half. For sources the rules say nothing.
4. **What is named and then leaves and joins again (Argonaut with Pyrosome).** Is it "gone" for the second time, or still what she named? The engine does nothing, which is wrong either way. The twin picks anew.
5. **Practised Glass Shrimp with too little food.** Who gulps first is not said. The engine goes by the order of joining, the table the same as its floor.
6. **Equals.** Which card is "the dearest" among those that cost the same is not said. The twin takes the engine's order. Nor is it said which cards go when she holds more than eight: the engine gives up the newest, the table the least wanted.
7. **A look as her turn starts.** The contract has it asked after the draw; section 3 read strictly has it finished before. The cards shown differ.
8. **Practised Sea Pigs' food "for its power".** The engine counts printed body and growth; the table counts what lasts one turn as well.
9. **Limits nobody will meet by hand.** Boil Up stops at 99 Vents in one play and a gain of mana at 999 (*run*, only after chains of 600).

## The table is wrong, the engine right

1. **The middle of a line.** The table answers what a trick set off before the trick is done. Section 3 and the engine finish the line first. Several joining from one line: each joins, is answered and makes room before the next (the lead's decision, board 08:26); the table counts otherwise.
2. **Who hears.** The table asks who hears when it comes to the event, not when it happened, so one that has joined since hears it too. What a follower does as it sinks comes before the others' answers, not in the order of joining.
3. **Blocks before the gulp.** Section 12 says so itself. The table also leaves double strikes out when it weighs a block, and its rule for saving the hunter is simpler.
4. **Biggest and smallest.** The table's biggest passes over ghosts and prefers one that is not new. Its smallest takes the first of equals, the rules the last. It measures what toughness is left, the engine the whole.
5. **Humboldt Squid** (`v_cannibal`) will not sink one bigger than itself, nor a striker of size over 4. The card has no such limit.
6. **Practised Ventworm** still reads the last Vent's food when the new one burned nothing (`burnednow` is not cleared).
7. **Practised Carve the Marrow** does what the follower does as it sinks three times in all; "twice" is two (board 06:36). A Bloody-Belly sunk by it loses its trick.
8. **The hunt's turn.** In the table all that is not a strike comes before the hunter's strikes, and kin eat after every strike. Section 2 has the hunter in its order, then each kin from left to right. Its rule for a strike that misses passes over kin that hit for less than 4. Beckon and the Isopod's shell on guard are not in it.
9. **Growth of a Lanternfish kept in the hand** is lost in the table when Argonaut makes it leave and join again. "It keeps it" is the card's sentence.
10. **Practised Squat Lobster.** The table lays back plain sources of any colour, since it keeps no source cards.
11. **Less to pay.** The table takes "costs less" off a coloured point only when that colour is missing. The engine takes it off the generic part first and then off the colours.

## The table and the engine agree, the words say otherwise

These are in the report as the engine's, because the card's own sentence decides:

- **Salp** a second time (Pyrosome, Follow the Light) asks neither for food nor for room.
- **Practised Octopus Squid** stays free until it is cast, not only "next turn".
- **Undertow**'s 2 less outlives its turn in the table altogether; in the engine only when a second one is added to it.

## Lines the engine has amended

The comparison used the engine's own lines, so these are not differences above: practised Krill (`joined>(stood==0)`), practised Nautilus, Octopus Squid (`if it is not hunter`), Jet Away (may be let go with nobody named), and the new sentences of Old Bones, Ventworm, Cannonball, Salp, King Crab and Feel Around.
