# T3 r1 p0 referee: the mechanic, refereed

Stage T3 (mechanic) of `only-skating`, round r1, the referee. Written 2026-12-13.

The mechanic is the page `docs/yard/only-skating/mechanic/synthesis.md` in the gameplay lane ("the page"; section
numbers are its own). I read it whole against the gate's words in `yard/harness/graph.ts`, the contract
(`docs/yard/harness/X4-contract.md`, `yard/packages/core/src/mechanic.ts`), the story's synthesis, the three judges
and every row this brief names. I read the synthesis seat's probe files and outputs, and ran two probes of my own on
a copy of its simulation. I changed no code and no page. I filed one ask, `T3-hub-refuse`.

## In brief

- **The gate.** Two of its three parts hold. The first, "the module's contract fits", fails in two places: the
  gods' offer is a choice the harness's players cannot refuse, and three members are used for what they do not
  carry. Both are mended on the page; neither asks for new drafts.
- **The simulation was run.** The probe files exist, their outputs carry the page's numbers, and my re-run gives
  them back within one run of 200.
- **The turn is the game's own.** No yard game and not the reference plays it.
- **Two things the page's own numbers say and the page does not.** A run that lets a debt go in Act 1 wins two runs
  in three and then cruises. And a line almost never bails, so a debt lands at a boss and almost nowhere else.
- **Readings the owner may want to overrule** are listed in their own section: seven of them.

## The gate, part by part

| Part of the gate's words | Verdict | Where |
|---|---|---|
| The module's contract fits | **Fails in two places** (findings G1, G2). The rest fits: the landing in `turnEnd`, the bail in `beforeBlock` with the hit unchanged, the bill at the risk module's `turnStart` (which the engine runs before the defining module's, after Block goes), Nerve's Block there, the 720 heard at the turn's end, `cleared`, `coming`, `counts`, `progress`, `value` sized by behaviour | Page 11.1 to 11.4; `mechanic.ts` `runTurnStart`, `runTurnEnd`, `runCleared`; the contract's "order of play" |
| Three or more growth systems | **Holds.** Four, each a different thing between fights: the deck, fixes at a Rest, board parts, the gods' gifts. Three stand without the gifts | Page 6; 13.1 `growth` |
| The risk module writes none of the defining module's state | **Holds.** `debt`'s `writes` names `debt` only. It reads the line's bail count and hears `landed`. Air and Grip are read by `line`. One caution for T4 (tuning T9, last item) | Page 5; 11.2; promise 18 |

The `energy` member the page adds to core is in the gameplay lane (`harness/run/lanes.ts`), the second game added
members the same way, and the page states its fallback. I read it as fitting.

## List 1: what fails the gate's own words

Only these can fail the round.

**G1. The gods' offer cannot be refused by the harness's players (worst 3).** The page makes the offer a `hub` act
at the stash and every Rest: two gifts shown, one taken or neither. The contract's `hub` is an act that is taken:
the run policy scores the first listed act over everything "until the module lists none"
(`packages/sim/src/run-policy.ts`, `HUB_FIRST`), the lookahead player takes one "while any is listed"
(`lookahead.ts`, `hub`), and `mechanic.contract`'s probe takes each listed act. So every harness player plays the
arm the page's own probe reads worst: taking everything wins 18 and 19 of 200 and loses 180 in Act 1, against 29
and 32 for judgement (page 15.1). Every run measure from T4 on would read that arm. The page, its asks and all
three judges are silent on it. Ask `T3-hub-at-stop` covers where the offer is listed, not whether it may be left.
*To mend:* the page says how a measuring player answers the offer. Either it rests on the new ask `T3-hub-refuse`
(a hub offer a player may leave, weighed by `value` or a rollout), with what T4 does until it is answered, or
`hub.menu` states the judgement rule itself for a measuring player and the page says a person's offer differs.

**G2. Three members are used for what they do not carry (worst 2).**

- `endTurn.forecast` returns card fires (`PayloadFire`: a place, a card, a tier, a count). The page uses it for
  "the landing's hit and what carries on" (11.1), and promise 3's test holds `forecast` equal to the damage dealt
  (section 14). It cannot hold a number. The landing's number can come from `observe` and from
  `endTurnPlan(...).mech`, which carries the `landed` event; the test then reads those.
- `endTurn.cards` is a required member and is not in 11.1's row. It returns no card here; the row should say so.
- A public event has one number (`MechEvent.n`). The page has `landed` carry "its half turns and its damage"
  (11.1). Two events, or one number each.

A smaller one in the same place: promise 17 ("the last boss is not beaten while a Bailiff is owed") rests on
`cleared`, which may hold a room three times at most. A debt opened in that fight after the third hold (Ask Them,
Borrowed Air) outlives the run. The page should say what such a debt does.

## List 2: tuning for later stages

Data, not failures. Each comes with its cause as a theory and the test that would show it. The round stands.

**T1. A debt let go in Act 1 decides the run, and then it is a cruise (worst 3; LN296, LN139, LN315's fourth
reading).** The page reports three of LN315's five readings on the decided rules. The cruise reading is not on it.
I took it (`cruise.py`, dev seeds, 200 runs an arm, the page's rules):

| Arm | Runs that let a debt go in Act 1 | Of those, won | Their plain fights: health lost in Act 1, then Act 2 | The other runs, won |
|---|---|---|---|---|
| Judgement | 24 | 16 | 3.8, then 2.7 | 13 of 176 |
| Take all | 24 | 19 (all 19 that passed the Pay Wagon) | 3.7, then 2.1 | 0 of 176 |

Fork `step-720`'s own measure is "plain fights after its first let-off cost no less than before". They cost less.
In a run that lands any 720, one lands in 0.56 of its fights (saved runs, both seed pools), and a run that lets
any debt go lets 3.6 go. *Theory:* a gift a 720 let off is a standing power that keeps no place and has no cost left, a spin
deck lands a 720 every other fight, so every gift taken after the first is free within a few fights, and Speed
with Luck is a third more energy and a fifth more cards for good. *Test:* the same arms with (a) the let-off only
while the Bailiff stands and a smaller Bailiff (fork `letoff-when`'s other arm, which failed at this size), (b) a
let-off that asks a half turn more each time it is used in a run, (c) a let-off gift dealt as a dead gift after the
first. Read wins of runs with an Act 1 let-off against the rest, and plain-fight health before and after. It is
T5's, under `step-720` and `letoff-when`.

**T2. A line almost never bails, so a debt lands at a boss and almost nowhere else (worst 3; LN262, P1).** In the
synthesis's saved runs (judgement arm), she owed in 1,221 and 1,294 fights that were not a boss, and 2 and 7
Bailiffs came in outside a boss fight, against 318 and 329 at a boss. A line bailed 28 and 46 times in 2,626 and 2,747
fights. The page says the player "rarely bails" (15.4) and does not count it. So promise 14's first half is nearly
dead in play, and so are the things that read a bail: *Everybody Falls*, *Wire Pads*, *Marble Bearings*, the
Provosts' whistle price, Hold spent (the Held Line, 1.26 and 1.52). *Theory:* a ride earns nothing by itself (the
line lands for the same next turn), a bail loses all of it and still takes the hit, so the player rides only under
full cover and the gamble the research names as the kind's heart is never taken. *Test:* the share of rides into a
hit bigger than Block, and bails a run, with (a) a bail that keeps a third (`BAIL=third` is in the simulation),
(b) *Everybody Falls* dealt as any card against a dead card in its place, (c) a leaf that prices a Hold at what
*Hang On* gains (the page's own test for fork `hold-reader`). A person may gamble more than this player: T5's
people should be read beside it.

**T3. Riding is seldom a choice early (worst 2; L17).** The turn's one choice is land or ride. In whole runs the
searching player rides on 6% and 5% of turn ends in a run's first two fights, 8% and 7% in Act 1's plain fights,
and 37% to 44% in Act 3's hard fights and boss. *Theory:* the starter holds no spin and no reader, so nothing in a
starter's line grows by riding; the choice arrives with the deck. *Test:* the riding share by deck at T5 (the
starter; the starter and one reader; the starter and one spin card), and whether a first fight ever asks the
question.

**T4. Which gift is taken was never a choice in the probe (worst 2; LN88).** The probe offers the gifts in a fixed
order, Speed first, never two shown (15.4 says the offer of two was not played). Judgement took Speed 261 times of
415 gifts, Grip 14. Two gifts are also free parts: Air is *Plinth Bearings* and Grip is *Slate Grip Tape*, word
for word, one with a debt and one without. *Theory:* energy is what the turn is short of, so Speed leads; Grip is
one Hold a line, small, and a part gives it for nothing. *Test:* each gift dealt as the only first gift, 200 runs
each, against "never"; a gift whose arm wins no more than refusing is a dud to retune.

**T5. Decided on the page and never played (worst 2; LN273, LN315's fifth reading).** The party table of 4.1 is a
graft of each party's sharpest act from five drafts. None of it was simulated; the only party reading is draft-3's
on its own parties (6 and 5 of 15 change the player's answer). Also not played: *Owe It* on gifts held (the probe
counted debts), the offer of two, the spot's switch. *Hang On* is built at 20 a hit (section 8, fork
`hold-reader`), but the route table's 1.26 and 1.52 are read at 8; at 20 it read 1.82 once, on dev seeds. T5 reads
all of these; the page's open items 3 and 4 say so for two of them.

**T6. The story's built things without a place (worst 2; L13-story).** See "The story's built things" below: cans,
the stash's one wrapped gift, rows 6 and 10, and the board that Act 2's home breaks.

**T7. The bosses and the waiters (worst 2; LN74, LN180).** Both waiters pay more than `wait.cost` in plain and hard
fights. At the bosses they do not: the Cook's cells read 1.0 and 0.1, the lord's 0.0 (15.3; the page says so).
*Theory:* a boss ramps whatever she does, so waiting costs no more than playing. *Test:* `fights.safe-wait` at T5
on the bosses alone. The Pay Wagon's five acts are armour, cannon, load the box, call a trooper, cannon: three
take no health, and coin taken is not yet a threat to the boss measure (ask `T1-threat-loot`). Item 4 of 11.3
says "every loot-taker also hits" until then; the wagon's loading turn in the example fight does not. *Test:*
`content.boss-threatens` on the pack.

**T8. A count the screen does not show (worst 1; LN172).** Every foe's hits grow by 1 each time it acts, "no count
shown" (section 4). The example fight needs that number to explain a hit ("1 for its second act"). A person sees
the intent grow and cannot say why. Hold spent is also a count: *Hang On* reads it, the pips show it, and 13.6
does not declare it.

**T9. Small things on the page (worst 1).**

- The Bargain's late decision is "which debt a 720 should let go" (section 7). The rule lets the oldest go (2.3).
  One of the two is wrong.
- "A trick is a flip, a grind, a grab, a spin, or plain" sits under the word Kinds (2.2), and promise 19 says the
  starter holds no kind. *Mixtape* is plain and counts kinds. Say that plain is no kind.
- *Bell-Metal Bearings* makes one *540* a 720. "No single card turns four half turns" holds by the letter only.
  *Test:* 720s a run with the part dealt against a dead part.
- "Indy" is named for a company (the research's row skate-43). A3 names the pool; the story bars names of people.
- The probe is not exactly repeatable: my re-run of the same seeds read "never" at 10 wins against the page's 11
  and take-all at 19 against 18. A set's order is the likely cause. It is inside the noise.
- For T4, on L62: *Owe It*'s number is the line's, counted from `debt`'s public state at the landing. If `debt`'s
  `cardOp` adds it to the line, the engine's guard throws. And Air lapses while its Bailiff stands, so a spinning
  line already riding loses a half turn the turn he comes in at a boss: not a write, but it is the one place the
  bill touches progress made.

## The three checks the brief asks

**The turn is not the reference's or another yard game's.** It holds. The reference lands each attack as played.
Her Mark spends cards at the turn's end for symbols. The King Below fires a row left to right, and order is its
whole question; here order never matters. Everybody Back In shuts a door on what is caged. The Last Train's cars
fire by themselves. Mothlight counts cards played; here a reader counts a kind in the line, never plays. What is
new is the line carried through their turn and lost on a bail. Draft-3's section 15 holds the checks line by line
and the page's change (readers counted at the landing) does not undo them. One caution, from T3 above: with a
starter deck the turn plays as "play attacks, damage at the end" until the deck gives riding a reason.

**The simulation was run and not argued.** It holds for the turn, spin, the debt's shape, three routes as built,
the players and the waiters. The files are in the synthesis seat's scratch folder; `out/probe3.txt` carries
15.1 to 15.3 and `out/example4.txt` (seed 3146) carries section 9, play for play. The player plays its plain
plays: it took every killing landing open to it (2,455 of 2,455; 2,579 of 2,579) and played *Wind Up* before its
spin 55 times of 56. I re-ran the decided rules under one worker slot and got the page's wins back within one
run. What was argued and not run is T5 above.

**The story's built things.**

| The story's thing | On the page | Verdict |
|---|---|---|
| The five gifts; the offer at the stash and every Rest; given first; cracks in her board | 2.5, 5 | In place |
| The Bailiffs; "nothing owed takes the line's progress"; every debt landed or let off by the last boss | 2.5, promise 17 | In place, with G2's last item |
| The 720, the owner's line once, the fact the ending reads, a crack in Velvet's board for each let-off | 2.3; `debt`'s run state | In place |
| Each spot's shape and its optional trick as a count of the line | 2.2, section 10; ask `T3-line-goal` | In place, on the ask |
| Fifteen parties, each want as a threat; ground a foe changes | 4.1; the spot as one switch | In place on paper; not played (T5) |
| The three bosses | 4.1 | In place. The Cook's cleaver "with the gods' gift in it" has no rule |
| Board parts named for places | section 8 | In place |
| **Cans** (the Shop sells them, the top bar counts them: "the run's potions") | nowhere | **No place.** Core has no potion. The page should say cans are cut, or what one is |
| **The stash:** two things to pick from and a third, one wrapped gift, taken or left | "two gifts she does not hold are shown" | **Differs.** A third telling of the opening choice beside the two LN282 already names |
| **Rows 6 and 10**, crossed by every road | "2 to 4 stops a row" | **Not said.** T4 and A1 build the map from the story's rows |
| **Her board**, which Act 2's home breaks on every run (LN283) | cracks and parts are drawn on it; "no relic is taken away" | **For A4:** the mend must keep the board that carries the debts and the parts |

## The rows, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L13-story | partly | Built on the story unchanged; four built things without a place (the table above) |
| L13-style | answered | Built on the kept style's packet. Which finish is kept is the owner's (`T6-finish-pick`); no rule here depends on it |
| L17 | answered | One defining mechanic, the line; the pack is a probe pack |
| L5, L80 | answered | Section 1 and 6.7's reasons; no number of the reference is cited |
| L21 | answered | *Plinth Bearings*, *Marble Bearings*, *Wire Pads*. Two of them read a bail, which is rare (T2) |
| L25 | answered | Four routes and one on trial |
| L26 | partly | Written on one card (*Scout the Spot*); never measured (fork `scout-twice`) |
| L27 | answered | Seven states, each made and read. Rattled and Slowed have one maker each and no card reads them |
| L28 | answered | *Mixtape*, *Patchwork Deck* |
| L75 | read another way | Counts that go up are not a clock (reading 5 below). Promise 21 |
| L76 | answered | Promise 20. I tested the plain exploit: holding a won fight open to wait for a 720 hand does not pay (23 wins against 29, let-off runs 39 against 45; `fisher.py`) |
| L133 | answered | Nothing caps spin, Hold, cracks or a reader |
| P1 | partly | Each payoff names a steep cost. Two are not paid in play: the bail (T2) and a let-off gift (T1) |
| P17 | answered | Section 19 |
| B5.14-office | answered | Rest, Shop and Stash are stops in place of a fight, the same every act |
| B5.25-kind | answered | Skating's verbs and a deckbuilder's run; nothing of the theme's setting |
| B1.4-risk-relics | answered | *Cracked Deck*, *Bailiff's Receipt*, *Hook Bearings* |
| LN74 | partly | Bosses ramp and a first-turn kill is allowed (promise 24). The Pay Wagon takes no health on three acts of five (T7) |
| LN75, LN77 | answered | A plain starter; three copies are only the "alone" control; *Scout* and fork `draw-grows` |
| LN85, LN86 | answered | The Held Line and the Quick Line are kept as data with a theory and a test each |
| LN88 | partly | Said of readers; no card is weighed against its place yet. Gifts: T4 |
| LN90 | answered | The player takes every killing landing and sets *Wind Up* down first |
| LN137 | partly | Each route names a late decision. The Bargain's is not a decision under the rule (T9) |
| LN139 | partly | A gift is priced by its Bailiff. A gift a 720 let off keeps no place and costs nothing, and the probe shows what the row fears (T1) |
| LN141 | partly | Named (a grind's Block covers, rides and feeds *Pop Out*); the measure is left to T5 and A3 |
| LN154 | partly | Each driven state has its answer on paper; the planted-state search is T4's and was not run on these rules |
| LN172 | partly | Five counts, each with a sentence. The foes' growth and Hold spent are not among them (T8) |
| LN174 | answered | Section 3; closing in is Ridden drawn on the foe |
| LN177 | partly | Debts are under the floor in the pack; the page says so |
| LN180 | partly | Waiters pay in plain and hard fights and not at two bosses (T7) |
| LN238 | answered | The unstated pairs of section 7 |
| LN258 | answered | Every verb of the turn is skating's |
| LN259 | answered | The Levy, the Licensed and the Pay Wagon take coin |
| LN260 | answered | The Greedyguts grab and bite; the Cook's pot |
| LN261 | answered | The Attendants rope the spot; the lord's floor heaves |
| LN262 | answered | Chosen, refusable, given first, landed by the last boss. In play it lands at bosses only (T2). Refusing is the worst arm in every probe |
| LN263 | read another way | Reading 2 below |
| LN264 | read another way | Built as given with the dated comment and the line to the letter; what counts as a 720 is reading 3 below |
| LN266 | answered | No name, character or design of the theme's setting is on the page |
| LN273 | partly | Fifteen parties with an ask each, on paper; ten foes in the probe pack; none played (T5) |
| LN297 | answered | The starter holds no kind, spin or Hold; no reader is of the kind it counts |

No row is contradicted outright. LN296 is not in this brief's list; LN315 names it, and the probe contradicts it
(T1).

## Readings to overrule before they are built

Each is a place the page read a row another way. All are defensible; the owner may still not want them.

1. **L62, "never takes progress already made on the defining mechanic".** Read as: the risk module writes nothing
   of the line. The line itself is lost whole on a bail, which is the defining mechanic's own rule. That is the
   kind's signature and only a line she chose to ride is at risk, but it is accumulated progress taken. *To
   overrule:* a bail keeps part of the line (*Wire Pads*' rule made the game's).
2. **LN263, "skip what Chaos's power would cost".** Read as: a 720 lets the oldest debt go whenever she owes, in
   any fight, before its Bailiff ever comes, and the gift is hers for good. The other reading is that the trick
   answers the cost as it lands (only while a Bailiff stands). The page tried it and it was too hard at this size.
   T1 is the price of the built reading. *To overrule:* fork `letoff-when`'s other arm with a smaller Bailiff.
3. **LN264, "if you can do a 720".** Read as: the line holds four half turns as it lands, summed over cards, over
   turns (a spinning line ridden and finished next turn) and with half turns from *Wind Up* and a board part. It
   is never one trick. *To overrule:* a 720 is four half turns wound in one turn, or by one card.
4. **LN262, "always costs the player later".** Read as: the cost is a Bailiff's fight and the gift taken back, so
   a gift not let off is a loan, never a lasting loss. *To overrule:* a beaten Bailiff leaves a mark that stays
   (draft-4's bill on max health, which the page dropped).
5. **L75, no timer.** Read as: Ridden, the foes' growth and the Bailiffs who come one a turn at a boss all count
   up, none counts down and nothing ends on a turn. The session clock stays the owner's ask `T1-session-clock`.
6. **L13-story, the offer.** Read as two gifts shown at every offer, the stash included. The story's stash holds
   one wrapped gift.
7. **LN177, the core mechanics.** Debts are named a third core mechanic with three cards and three parts in the
   pack. *To overrule:* drop `debts` from the plan's core mechanics; the page says how.

## Late notes

23 rows, as the file stood at my last read, after this report was written: LN257 to LN274, LN281 to LN283, LN314,
LN315.

| Row | Status | How, or why not |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | Held the turn's verbs to it (rows table) |
| LN259 | taken | Held the coin-takers to it; T7 for the wagon's idle acts |
| LN260 | taken | Held the brutes' grab, bite and pot to it |
| LN261 | taken | Held the rope, the heave and the lord's line to it |
| LN262 | taken | Held the debt to it and counted where it lands (T2) |
| LN263 | taken | Held the let-off to it; reading 2; the cruise reading (T1) |
| LN264 | taken | Checked the dated comment and the line on the page; reading 3 |
| LN265 | not mine | A verdict; no rule of the mechanic |
| LN266 | taken | Searched the page for the setting's names: none |
| LN267 | not mine | The style's finish |
| LN268 | not mine | No screen's words are written at this stage |
| LN269 | taken | Fifteen parties, each its trope under the story's own name |
| LN270 | taken | The collector is Lord Alabaster on the page |
| LN271 | not mine | A style candidate |
| LN272 | not mine | A style candidate |
| LN273 | taken | Counted the parties and found none played (T5) |
| LN274 | taken | Parties read as roles and wants |
| LN281 | not mine | A picture; the knights are in the probe pack's foes |
| LN282 | taken | The page names Act 2's boss "the Cook" only; its stash offer is a third telling of finding 3 (T6) |
| LN283 | not mine | A4's; I name what the mend must keep (the board that carries debts and parts) |
| LN314 | not mine | The style's open findings |
| LN315 | taken | Checked the five readings on the decided rules: three are on the page, I took the fourth (T1), the fifth is not taken (T5). The player is shown to play its plain plays |

## Decisions made where the owner might have been asked

| Choice | The alternative | Evidence | To overrule |
|---|---|---|---|
| G1 is a gate finding | Call it tuning for T4 | The gate's first words are the contract, and the contract's `hub` is an act that is taken; every later measure would read the worst arm | Move G1 to list 2; T4 then meets it |
| Filed ask `T3-hub-refuse` | Name it in the report only | The run policy is the harness's; the brief's rule on asks | Decline the ask; the page then states a rule inside `hub.menu` |
| The `energy` member is read as fitting | Fail the contract part for it | Core is the gameplay lane's; the second game added members there; the fallback is stated | Ask for the member through the harness instead |
| T1 and T2 are tuning, not the gate | Fail the round on LN296 | The gate's words name the contract, growth and L62; both are a later stage's forks | Send the round back on them |
| Ran two probes on a copy of the synthesis's simulation | Read its outputs only | The brief asks whether the simulation was run; the cruise reading was missing | The files are in my scratch folder |
| No row marked contradicted | Mark LN139 contradicted | A gift is priced until a 720; the row is a loose guideline | Read T1 as a contradiction |

## Done

- Read the page, the contract and core's module file, the synthesis report, the judges, the story's synthesis and
  the run's asks.
- Checked the synthesis seat's probe outputs against the page, and the example fight play for play.
- Ran `cruise.py` and `fisher.py` on a copy of its simulation, each under one slot of the worker lock, dev seeds,
  200 runs an arm. Files: my scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r1 --part p0
  --seat referee`): `sim6.py` (the copy), `cruise.py`, `fisher.py`, `lease.ts`, `out/`.
- Held the result to 44 rows and 23 late notes.

## Open

1. A hub offer a measuring player may leave (`T3-hub-refuse`). G1 rests on it or on a rule in `hub.menu`.
2. Where the offer is listed on a map run (`T3-hub-at-stop`).
3. The optional trick a module fills (`T3-line-goal`).
4. Coin taken as a threat (`T1-threat-loot`): the Pay Wagon's idle acts wait on it.
5. The ending by a fact of the run (`T2-ending-by-fact`).
6. One fight list and seed list for a mechanic's probes (`T3-fixture`).

## Left

- The four drafts' and draft-codex's pages: not read again; the judges read them. I read draft-3's copy checks.
- The confirm seeds: my two probes ran on dev seeds only.
- A waiter that keeps the weakest foe alive and winds spin into a riding line under Air: not tried. `fisher.py`
  tries only the plain one (cover and wait for the hand).
- The share document's floors for the line and spin (LN177): not counted again.
- Whether a planted state can leave a fight with no end (LN154): not run; it is T4's promise 22.
