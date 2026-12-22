# T3 r2 p0: looker-first-timer

Stage T3 (mechanic) of `pelagic`, round 2, look-fix. My lens is a first-time player who has read nothing: what is
unclear, and what is hidden. I changed no code and no document. The gameplay lane is at `3688d0b94` with a clean tree.
This look reads the mechanic as round 1 left it: `docs/yard/pelagic/mechanic/synthesis.md`, after the fixer's G1 mend.

## What I did

- Read the mechanic document whole, and draft-2's sections 8a to 12, which it keeps by reference. Read it as the words
  a first-timer meets: the card lines (8.1), the popout sentences (13), each count's saying (14.4), and what the
  screen shows before the press (`endTurn.forecast` and `problem`, 6.1). I read the builders' and the referee's
  reports only as what they say they built and found.
- Read the round-1 joined simulation's code (the synthesis seat's scratch folder, `sim/sim.mjs`) to see how the
  rules were played where the words allow two readings.
- Ran one probe on that simulation, under one slot of the worker lock, on its dev and confirm pools: J4's single
  fights (200 a pool), counting Bold. Scripts and output are in this seat's scratch folder (`pnpm yard stage scratch
  T3 --game pelagic --round r2 --part p0 --seat looker-first-timer`): `bold.mjs`, `bold-off.mjs`, `bold-*.txt`. The
  win rates reproduce the document's section 15.4 (71.5% and 69.5% greedy, 90.5% and 87.5% searching).
- Did not play the text game. Its pack is still the scaffold's five plain cards, which hold none of this design.

The stand-in for a first-timer is the simulation's greedy player. It plays as a Magic player would on a first try: it
guards each shown strike with a follower that lives through it, strikes with the rest, and never uses Maren's Bite.

## The gate, part by part

The gate's words are T3's `gate` in `yard/harness/graph.ts`. No check is registered; the session judges it by hand.

- **The module's contract fits (6.1; X4-contract.md).** Section 6 of the document: `fall` (6.1) and `ink` (6.2),
  member by member, the asks (6.3) and T4's first checks (6.4). Round 1's gate passed on it after the G1 mend. I did
  not read the contract against core again. My findings do not touch the contract's shape. They touch what four of
  its members say to a player: `forecast`, `problem`, `counts` (`says`) and the popout lines. F1, F2, F5, F6 and F7
  land there.
- **Three or more growth systems (L9).** Six, in section 7 and 14.1: sources, the floor, grown, the deck, practice,
  keepsakes. Each is visible to a first-timer. Practice, keepsakes and the deck's words have no popout (F9).
- **The risk module writes none of the defining module's state (L62).** Section 5, 6.2 and promise 17. Ink's own rule
  reads plainly, apart from "this turn" in its popout (F3) and whether its bill is a hit for a deed (F13).

## Findings

Worst is 1 to 3. Nothing here stops a player from going on, so nothing is 4.

### F1. Bold comes with no warning, and nothing on the screen says what raises it. Worst 3.

- **Where.** 3.4 (the rule). 6.1 `endTurn.forecast` lists the spent cards, the blocks, what dies, the fall after the
  round, what reaches Maren and the bill. It lists no change to Bold and no damage to the hunter. Section 13: Bold's
  popout says what Bold does and not what raises it. Section 13 also lists "That the Bite holds Bold off" among
  things kept unnamed for players to find.
- **What a first-timer meets.** She guards a big strike, as a Magic player would. Or she strikes and the kin block
  every striker. She presses End turn. The hunter's strikes grow by 1, and later by 2 and 3, and go Through. Nothing
  warned her before the press, and no line after it says why. The one answer, the Bite, is the thing the game hides.
- **Measured** (the greedy player, which never bites, dev then confirm): Bold 1.65 and 1.71 times a fight. 63.0% and
  62.5% of fights meet it, and 43.0% and 44.5% meet it twice or more. With Bold off, the same player wins 80.0% and
  78.0% of fights, not 71.5% and 69.5%, and loses 33.3 and 33.5 health a fight, not 40.5 and 40.8. The searching
  player bites 1.76 and 1.66 times a fight and meets Bold 0.02 and 0.06 times. The gap is knowing the hidden answer.
- **Rows.** LN172 (a count a person can explain: what raises it). LN154 (the answer the player always holds, here
  held but unseen). LN502 with LN2059b (the screen shows an outcome before the player commits). The referee's T3
  found that a strong player bites on 96% to 99% of such turns (LN319). This finding is the other side of it.
- **To see it again.** Read 6.1's `forecast` row and section 13's Bold row and unnamed list. Run `bold.mjs`.
- **For the fixer.** The forecast shows Bold's rise, with its cause, before the press. Bold's popout names what
  raises it. Either the Bite's effect on Bold leaves the unnamed list, or the forecast shows a turn with the Bite on
  holding Bold at its number.

### F2. Bold's saying is "If I sit back", but Bold also rises on turns she struck. Worst 2.

- **Where.** 14.4 Bold's `says`: "If I sit back it gets braver, and braver faster each time." 3.4's trigger: the
  hunter lost no health, and a follower that could have struck did not eat. A striker that a kin blocks did not eat.
  So a turn of strikes into a wall of kin raises Bold. The simulation plays it so: `couldStrike` is read before
  strikers rest.
- **Measured.** Of the greedy player's Bold turns, 152 of 330 (dev) and 137 of 341 (confirm) had a strike ordered.
- **Also.** 8.4 says Bold reads Rested ("a follower that ate is no wait"). But tending rests a follower and still
  counts as a wait (3.4). A 0-power Sea Lily or Tube Worms that tends can raise Bold too; the first-timer's "it could
  not have hurt the hunter anyway" is not the rule.
- **Rows.** LN172, LN174 (the count's words and its job agree).
- **For the fixer.** Either the saying and the popout say the real trigger ("a turn that costs the hunter no health,
  while a follower of yours that could strike did not eat"), or the trigger stops counting turns she struck.

### F3. "This turn" runs through the hunt's turn, which a Magic player reads the other way. Worst 2.

- **Where.** Curl Up ("+0/+3 this turn"), Grab ("neither acts nor blocks this turn"), Jet Away ("Stop the next hit
  on Maren this turn"), and the Ink popout ("strikes that reach her this turn are halved"). Section 9, turn 3: Curl Up played in Maren's main phase stops the shark's strike in the hunt's turn. So
  "this turn" means Maren's turn and the hunt's turn after it. But 3.2 calls step 6f "the hunt's turn", apart from
  hers. No term defines "turn" or "round".
- **What a first-timer meets.** In Magic, "this turn" ends before the other side acts. A Magic player reads Jet Away
  as a card with nothing to stop, Grab as useless against a kin's act, and Curl Up as no help to a guard.
- **Rows.** LN2003 (rules a Magic player knows on sight), LN2028.
- **For the fixer.** One word for Maren's turn with the hunt's turn after it, made a term, and used on every card that
  lasts into the hunt's turn.

### F4. "Biggest", "smallest" and "size" are never defined, and the simulation reads them four ways. Worst 2.

- **Where.** Curl Up, Gobble and Settle's practised form ("your biggest follower"); Sinking ("your smallest
  follower"); Firefly Squid and Dazzle ("the biggest kin"); the kin's block rule ("biggest first", "the biggest
  striker", 3.3); guards "smallest first" and Beckon's "smallest free follower" (3.2). Section 4 uses "size" for
  printed toughness. Promise 26 tests a tie between "equal size" and never says what size is.
- **How the simulation reads it.** Power plus toughness for Curl Up's and Gobble's follower and for Beckon. Power for
  the order kin block in. Toughness for the order guards take a strike in. Printed toughness for what a death leaves.
- **What a first-timer meets.** With a 4/1 and a 1/4 on the floor she cannot say which one Curl Up lifts or Sinking
  kills, and no card lets her pick (decision 11, `T3-follower-aim`).
- **Rows.** LN172, LN2011 (a rule word is a term).
- **For the fixer.** One measure of size, said once as a term, or each card's line names its measure.

### F5. The round's order hides which food a follower can eat, and an Eat on nothing is taken with no warning. Worst 2.

- **Where.** 3.2 step 6: eating (6a) comes before the strikes' deaths (6c) and Tend (6d). Food made in her own turn
  by a death or a Tend goes to the hunt's Feed (6f) first. Of what is made in her turn, only a trick played in the main
  phase (Settle, What Falls) feeds her eaters that turn. The fall's popout says "food for whoever eats first". Eat's and Tend's popouts do not say when.
- **What a first-timer meets.** She sets Bosun to strike a kin and Lanternfish to eat, expecting to eat the kin. Or
  she sets Sea Lily to tend beside an eater. The eater eats nothing. The order is still taken: `problem` (6.1) names
  no "eat with nothing to eat". In the simulation, a follower set to eat on an empty fall does not rest, so it counts
  as a follower that could have struck: if the hunter lost no health, Bold rises (F1). Under a shown Feed, her Tend
  feeds the hunter.
- **Also unsaid.** Who eats first when several eaters share a short fall. The simulation feeds them in the order they
  joined. The forecast gives the fall after the round and not each eater's bites.
- **Rows.** LN172, LN2057c (the screen can show the mechanic plainly).
- **For the fixer.** `problem` names an Eat on a fall that will be empty at 6a. The popouts of the fall, Eat and Tend
  say when each happens. The forecast gives each eater's bites.

### F6. Three things raise the hunter's strikes, and only two have a count. Worst 2.

- **Where.** A hunt's Feed (the hunter's strikes grow 1 a bite, shown as Grown), Bold, and the Grow intent ("makes
  every later strike of the hunter bigger"). 14.4 gives Grown and Bold a count each and says Grown is "what it has
  eaten". The Grow intent's raise has no count. The simulation holds all three in one number (`hunter.grow`).
- **What a first-timer meets.** The hunter's Strike reads 5, then 7, while Grown and Bold read 0. And "Grow" and
  "Grown" are one word for two things. The hunt's "Feed" and her "Eat" are two words for one act.
- **Rows.** LN172, LN174.
- **For the fixer.** The Grow intent's raise is shown under a name of its own, or Grown counts it and its saying
  changes.

### F7. "Sunk by you this turn" leaves out the deaths a first-timer counts as hers. Worst 2.

- **Where.** The Vent Keeper: "Vent as much as your side sank this turn." 14.4's count "Sunk by you this turn": raised
  by her followers' deaths, Tend, Settle and What Falls.
- **What a first-timer meets.** A kin her striker kills does not count: it sank, by her hand, and is not hers. Her
  guards that die in the hunt's turn never count: the count empties when her next turn starts, before the Keeper
  acts. The simulation plays both so (`killKin` adds to the fall as not hers; `put` is reset at the turn's start).
- **Rows.** LN172. The referee's T6 names the second as a cause of Vent's low use. Here it is a matter of words.
- **For the fixer.** The count's name and the Keeper's line say what counts ("your followers that died, and what you
  put down, this turn"), or the count takes what a first-timer expects.

### F8. The Pelican Eel's line names no one to grow. Worst 2.

- **Where.** 8.1: "Through. Each bite your other followers eat gives +2/+2." Fork F5 and the simulation give the
  +2/+2 to the eater: its bite is doubled. Its practised form, "Its own bites are doubled too", only reads that way.
- **What a first-timer meets.** Read as Magic's lines read, the Eel grows. She keeps it back to grow, and it does not.
  It is the Gorge line's scaler and a rare.
- **Rows.** LN2060a (a card says what it does in the rule's own words).
- **For the fixer.** "Each bite your other followers eat gives them +2/+2 instead of +1/+1", or the same in fewer
  words.

### F9. Many rule words have no term. Worst 2.

- **Where.** Section 13 holds the fight's words, and T4 writes `yard/games/pelagic/wiki/terms.ts` from it (14.7, item
  6). Words a first-timer meets with no popout:
  - on cards and intents: foe (Nip, Jet), join (Whisk, Firefly Squid), fry (Lantern Shark, Spawning Run), stings
    (3.3's block rule; draft-2: "+1 back when they block"), free (Beckon), the dark hunter's hidden strike, the floor,
    Away (8.4's status), and her own orders strike, guard and wait;
  - between fights: catch, keepsake, the cleaners, clean-out, practised, the three deeds, the Gang page, the button,
    curve, Rest, Treasure, Unknown, the kit.
- **"Curve".** The button's line reads "for a curve of 1.5". "Curve" is Magic's jargon, and draft-2's "small bar of
  costs" beside it (Q-mana-9) did not reach the synthesis. The line's form is LN2030's own example, so the word may
  stay. Then it needs a term, and the bar.
- **Rows.** LN2011, LN2032, LN2046, LN172.
- **For the fixer.** Section 13 lists every word above, with its kind and one sentence.

### F10. Nothing says what lights the floor, and laying a Glow source lights it. Worst 2.

- **Where.** 3.2 step 4: "Laying a Glow source or playing a Glow card lights the floor for the turn." Lit's popout:
  "The floor is lit this turn: dark hunters show their strikes." It names no raiser and does not name At light. Basic
  sources carry no line in the pool. The dark hunter's hidden strike has no term (F9).
- **What a first-timer meets.** Laying a source is the turn's routine act, and it cannot be undone. Against the giant
  squid ("Strike 9 at light"), laying a Glow source lets the 9 land. Against a dark hunter, she cannot learn how to see
  its strike. The document keeps "the giant squid's fight is played dark" unnamed (LN238). That is a fair secret. The
  rule that Glow lights the floor is not a synergy; it is on no card and in no popout.
- **Rows.** LN172; B5.23 (the hidden intent and its answer).
- **For the fixer.** Lit's popout names what lights it and what At light does. The Glow source's line says it lights
  the floor.

### F11. A guard deals nothing to the hunter, and 3.5 does not list the change. Worst 2.

- **Where.** 3.2 step 6f: "each guard deals its power back to a kin that struck it. A guard never wounds the hunter."
  Section 3.5 is the document's list of what is kept and changed from Magic. It says "damage both ways ... kept for
  followers and kin". It does not say that a blocker of the hunter deals nothing. The forecast (6.1) gives no damage
  to the hunter.
- **What a first-timer meets.** A Magic player blocks the shark's 5 with a 3/6 and expects 3 on the shark. The shark
  takes nothing. Kin do take a guard's damage. Nothing on the screen says why the two differ.
- **Rows.** LN2003, LN2028.
- **For the fixer.** 3.5 gains the row. The guard order gets a term (F9) whose sentence says it. The forecast gives
  the hunter's damage.

### F12. The hand's limit is not on the screen, and it drops in Act 3 with no line. Worst 1.

- **Where.** 3.2 step 6 and 3.5: eight, seven from Act 3, and a draw at ten draws nothing. 14.4 lists no hand count.
  Nothing says a line is shown when the limit falls.
- **What a first-timer meets.** In Act 3 a card she holds is spent at the turn's end. The hand marks it, but no line
  says her limit is now seven, or why. The story's reason (Maren's lost arm) never reaches the screen. The second
  number, ten, has no term. Feel Around reads "Draw two cards" and can draw one.
- **Rows.** LN172.

### F13. Two deeds say one thing and are read as another. Worst 1.

- **Where.** Section 12. "Bring everyone through" is read as Bosun and Whisk on the floor at the win. "Don't get
  touched" is "no hit reaches Maren". Section 6.2 lands ink's bill as a hit on Maren, flagged `ink`.
- **What a first-timer meets.** She keeps every follower alive and does not get the deed, because Whisk was never
  drawn. Or she loses a Rockfish and thinks the deed is gone. She inks twice to keep the strikes off, and the second
  ink's bill is a hit; the document does not say whether it costs the deed.
- **Rows.** LN2042. The referee's reading 7 put the first deed's rule to the owner. Whatever he decides, the line on
  the screen names the two followers.

## Seen, and already raised by round 1's referee

- The floor's limit has no number (referee T13). A first-timer is refused a follower with no number given.
- Whether an ink whose bill would kill is judged on her health now or after the hunt's turn (referee T14). A
  first-timer at low health can ink, take the halved strikes, and die to the bill.
- Maren's health is 60 in the example and 80 in the simulation (referee T14).

## Not a finding, for another lens

- The document writes costs as `{1}{G}`, `{D}`, `{H}`. That is Magic's mana notation, and `{G}` reads as Magic's
  green. The screen draws colour marks (LN2052). The text game and every line T4 writes must not print the braces
  (LN2026, LN2027). The rules looker reads that row.

## Done

- The mechanic document read whole as a first-timer meets its words, and draft-2's kept sections.
- The simulation's code read where the words allow two readings: biggest, the Eel, the round's order, the Keeper's
  count, the hunter's strike bonus, Bold's trigger.
- One probe run on Bold (dev and confirm, 200 fights a pool, one worker slot).
- Thirteen findings for the fixer, with where and how to see each again.

## Open, worst first

1. F1: Bold unwarned and unexplained (3).
2. F2 to F11: Bold's saying, "this turn", size words, the round's order, the hunter's strike bonus, "sunk by you", the
   Eel's line, missing terms, what lights the floor, a guard on the hunter (2).
3. F12 and F13: the hand's limit on the screen; the deeds' words (1).

None waits on an ask. No ask was filed.

## Left

- The text game was not played: its pack is the scaffold's, and T4 writes the mechanic.
- No model first-timer played. The greedy player stands in, and it never uses the Bite.
- The contract was not read against core's code again. Round 1's referee and confirm seat did that.
- Drafts 1, 3, 4 and codex were read only where the synthesis cites them.
