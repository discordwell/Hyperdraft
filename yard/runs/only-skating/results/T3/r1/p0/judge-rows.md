# T3 r1 p0 judge-rows: the five drafts against the owner's rows

Stage T3 (mechanic) of `only-skating`, round r1, the judge whose lens is the owner's rows this stage carries and the
stage's checks. Written 2026-12-13. No code, draft or harness path was changed.

Read whole: the five drafts in the gameplay lane (`docs/yard/only-skating/mechanic/draft-1.md` to `draft-4.md` and
`draft-codex.md`), their five reports in `run/results/T3/r1/p0/`, `run/late-notes.md` (23 rows), the gate's words in
`yard/harness/graph.ts`, and the rows with numbers in `yard/harness/ledger/rows.json`. Line numbers below are lines of
the draft documents. Three seats' output files were spot-checked against their reports and match (draft-1
`out-confirm/players.json`, draft-3 `out-dev/players.txt`, draft-4 `analysis.txt`).

## The rank

| Rank | Draft | In one line |
|---|---|---|
| 1 | draft-1 | The clearest simulation and the most ways through; four faults against the rows, each with a mend in another draft. |
| 2 | draft-3 | Meets the most rows and mended its own ask-nothing routes; its land-or-ride choice is thin outside bosses. |
| 3 | draft-4 | The truest reading of "never ends well, unless"; fails LN296 by its own measure, holds two caps, has one way through. |
| 4 | draft-2 | Good statuses and a strict 720; two caps, two scalers that ask nothing, one way through, a noisy simulation. |
| 5 | draft-codex | Its own turn and the best answers to LN154 and LN141; its simulation cannot read the gods' power at all. |

No draft is another game's turn under new names. Drafts 1, 2 and 3 share one turn (tricks into a line, land it or carry
it through the foes' turn, a hit past Block loses it). Draft-4 banks a line that lands after the foes swing. Draft-codex
steers between three contacts and lands one bank.

The drafts did not run on the same fights or seeds, so their numbers compare in kind and not one against another. Ask
`T3-fixture` is filed for it.

## The simulations first

| Draft | Searching against greedy | A real choice in the turn | A spike | Population |
|---|---|---|---|---|
| draft-1 | 27.0% against 2.7% of runs refusing the gods; 50.3% against 11.3% taking what fits (l559-566) | rolls 27.7% of turns, falls on 4.4% of rolls (l563) | a 720 is three times the line; 93 in the example (l390) | 300 confirm runs a cell; six forks on dev seeds |
| draft-4 | 27.5% against 0 of 100 runs; 2.9 against 5.7 health a fight (l678-683, l765-768) | three full landings to one short (l685) | spin all in reads 4.55 times the starter, Grind 4.82 (l696-698); spin only adds (l83) | 200 runs a policy, dev seeds only |
| draft-3 | equal in plain fights; apart at bosses, 23 against 13, 18 against 10, 9 against 8 (l588-596) | rides 3% to 12% of plain turn ends (l600) | a 720 is four times the line; 84 in the example (l390) | 30 fights a cell and 60 runs an arm, dev; 20 and 40, confirm |
| draft-2 | 22.5 / 20.0% against 0 of runs, but greedy is defined as never rolling (l678-679); a quarter less health a fight (l706) | rolls one turn in five (l707) | a ridden line reaches 73 to 84 damage a turn late (l776) | 40 runs a cell; win rates move 10 to 30 points between seed sets (l873) |
| draft-codex | 276 against 272 wins of 276; 7.29 against 9.69 Skin; "the win margin is modest" (l451-458) | a close second choice on 76.8% of turns (l458) | 14 fights of 276 with a hit of 30 or more (l455) | 12 seeds; 12 paired runs, both arms win all 12 (l474) |

- draft-1 answers all three questions with the largest population, and shows each rule the other way.
- draft-4's margin is clear. It has no confirm seeds, and its search sees the next card of a draw (l665).
- draft-3's players split only at bosses. Its own theory: the player "lands nearly every turn whoever the foe is"
  (l857).
- draft-2's run margin is partly its greedy player's definition. Its search reads hidden intents (l870).
- draft-codex's runs cannot show what the power wins, what a debt costs or whether a route cruises (l589).

LN315's five readings, each draft's own numbers:

| Reading | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| 1. Runs that let a debt go | 77.3% of smart runs, most first in Act 2 (l575) | air only: 20% to 45% of air runs an act (l712-715) | 19 of 60, 10 of 40 (l643) | 89% to 93% of power-and-spin runs (l717-718) | one waiver in 12 runs (l472) |
| 2. Power taken, and what it wins | smart 50.3%, always 53.3%, never 27.0% (l589-592) | air +50 points; others +5 to +15, noisy (l716-720) | smart 13, always 15, never 3 of 60 (l649) | spin 42.5%, always 38.0%, dark 2.5%, never 27.5% (l715-718) | not readable: 12 of 12 both arms (l474) |
| 3. What a debt costs | the gift, and 4.7 to 12.6 skin; 106 of 300 always-runs lost in Act 1 (l592-600) | 13 to 21 health; 5 to 7 for air (l721-723) | 14.8 health a Bailiff; the heal gift gave 49.9 (l658-659) | 18.0 to 45.1 max health a gift (l729) | 338 Skin for 44 gifts; no win read (l478-485) |
| 4. Cruise, and the starter | no cruise; the starter's 180 is 15% to 21% of spin (l621-625) | no cruise; starter counts nothing (l724-727) | no cruise; starter counts nothing (l662-667) | a cruise: 77% and 87% of plain fights in two turns (l733-737) | not settled (l487) |
| 5. Parties that ask differently | 8 of 15 (l638) | 11 and 12 of 15, by a fight's average (l840) | 6 and 5 of 15 (l671) | 10 of 15 (l758) | 15 of 15 change a decision; 4 change a third of turns (l495) |

## Routes that ask nothing

Each is ranked down here however well it combines. A cap is not the mend; the count to arrange is named.

| Draft | The route or piece | Why it asks nothing | The count the player should arrange instead |
|---|---|---|---|
| draft-1 | A rolled line "holds" when its last trick is a grind (l59-61, decision 5 at l680) | One grind laid last behind any hand buys a hold every turn. | Grinds in the line, the count Crooked Grind already reads (l220): the hold is bought by a line of grinds, not by the last card's kind. |
| draft-1 | The 720 in a spin deck: 13.3 a run (l579) | The starter holds a 180 (l206); Crater Wheels, a bowl and Wind Up each add a half turn to one trick (l215, l258, l284). The greedy player lands 6.6 a run (`out-confirm/players.json`). | Half turns from tricks the deck went out of its way to take, several in one hand: no spin in the starter (draft-3 l839, draft-2 l80), and a fix never adds spin (draft-4 l338-339). |
| draft-2 | Speed: +3 for every foes' turn the line rides, on every later trick, starters too (l100-101, l378) | It grows each turn it is held, with only Block to pay. draft-3 built the same count and its player "rode nine turns and never landed" (draft-3 l840). | Grinds in the line (draft-3's Long Rail, l318). |
| draft-2 | Flow: kinds of trick in the line (l225-228) | Reads 77% to 80% as high among random cards (l791). | Flips in the line, as its own Tre Flip reads (l209), or its fork's "kinds landed in one line of four or more" (l883). |
| draft-3 | Method Air: 4 more for each Hold she has (l324) | Hold unspent guards the line and pays the card at once (LN141); it is banked until a hit takes it (l110). | Grabs in the line, or Hold spent this fight. |
| draft-4 | Grind: banks by the spot's Rails (l96-99, l268-270) | 2.80 among random cards at ledges against 1.05 at a floor (l698): the height is a pick on the map. | Rails she made this fight (Wax the Ledge, Drag a Kicker, l272-273), with the spot's own as the seed. |
| draft-codex | Rail: Long Grind reads Wax (l194) | Filler lands 22 spikes against 29 with partners (l464): one Wax card works alone on Rail (l468). | Wax from different grinds, its own "narrower Wax recipes" (l590). |

draft-3 found three such routes in its own simulation and mended each: a spin card in the starter (l839), Long Rail
reading turns ridden (l840), spin carried whole through a ride (l837). After that no scaler of its five clears alone,
with three copies, or in more than 2 of 48 random hands (l620-625). That is the best proof of the five.

## Ways to break the game, and caps

| Draft | Ways that win runs | Caps |
|---|---|---|
| draft-1 | Four, measured in runs: Big Spin 64.0%, the Bargain 46.7%, the Long Line 42.0%, Tech 27.7% (l615-618) | none on a scaler |
| draft-3 | Five with partners in stress fights (l623); the Quick Line slips under on confirm seeds; not read by route in runs | none on a scaler |
| draft-4 | One in runs: the gods with spin. Dark alone wins 2.5% (l716); Grind is not read in runs | three cracks at most (l154); Rails at most six (l99) |
| draft-2 | One in runs: air with the gods' Air (l754-757). Roll 10 / 20%, dark 5 / 0% (l740, l746) | spin counted "up to four half turns" (l72-73); Double Spin "up to 360 more" (l203) |
| draft-codex | Rail; Air now and then; Street lands 7 times in 276 fights (l466) | a fifth half turn bails (l21, l121); Wall Transfer pays only at a full set of three Tracks (l196) |

## The rows, one by one

Only rows where the drafts differ. "Best" is what the synthesis should take.

| Row | Best | Weakest | Lines |
|---|---|---|---|
| LN263, LN264: the 720 built as given, dated; it lets a debt go | All five build it as given with a dated note. draft-3's is rare and reachable (19 of 60 runs). | draft-1 and draft-4 make it routine (13.3 a run; 0.19 of fights across the field). draft-codex's is too rare to read. | d1 l147-149; d2 l83-89; d3 l100-104; d4 l85-88, l855; codex l29-31 |
| LN262: power by choice, always paid later | draft-4: a bill after every Rest until a 720. Dark without spin wins 2.5%; the debt costs "always" 16 points (l725-728). draft-1 measured both halves and forked the shape four ways (l601-605). | draft-codex: one-shot gifts (l44-50), a bill a clean skater carries (l52), no win read. draft-3: one debt is cheap (l659). | |
| LN296: no cruise | drafts 1, 2 and 3 read none. | draft-4, by its own reading (l847). | |
| LN297: a scaler counts nothing the deck starts with | drafts 3, 4 and codex: a kindless or plain starter (d3 l341-345; d4 l336-337; codex l487). | draft-1: the starter's 180 (l206, l623), and Stairs pay every air when the starter's five Ollies are airs (l206, l281). draft-2: Speed lifts starters (l378). | |
| LN139: a power priced by what holding it costs | draft-3: the gods' card holds a deck slot (l119, l339) and their energy lasts an act (l846). draft-1: an unpaid gift is taken back (l122-124). | A gift let off is free for good in draft-1 (l126-127) and draft-4 (l187; its own theory at l848). draft-2's gift is kept for one bite (l268-270). | |
| LN141: defense into offense | draft-codex: Brake Slide spends the Block it turns into damage (l202). draft-1 measured Lead's second job at about 20 points of wins (l628). | draft-2's Speed (l380); draft-3's Hold under Method Air (l324), which it did not flag. | |
| LN180: no safe wait | draft-3: two waiters read against `wait.cost` in every tier (l698-713). | draft-1 has no waiter (section 11 argues it). draft-4's waiter loses less health than the player in plain fights (1.9 against 2.9, l683) and pays only at bosses. | |
| LN154: every fight ends | draft-codex: Roll Out is always legal and always takes health, with 276 planted-state fights (l98-110, l523). draft-4: landing short is always there (l422). | draft-1 gives no reading. | |
| LN172, LN174: counts explained, one job each | draft-4 and draft-1: six counts, each with its sentence (d4 l134-141; d1 l85-96). | draft-codex: twelve readouts, Wear among them (l116-129). draft-3: Ridden, Hold and Stoked beside the line and spin (l140-150). | |
| LN177: the core share | draft-4: spin, Rails and cracks all over the floors on its sample (l330). | cracks or debts are short in drafts 1, 2 and 3 (d1 l250; d2 l175; d3 l359). | |
| LN273: many parties, each asking its own | draft-codex's method: the same turn against a matched neutral foe (l495-515). draft-2 reads most parties (l840). | draft-3: 6 and 5 of 15. | |
| LN259 to LN261: loot, eating, his ground | The Levy take coin only if she lands at Flat (codex l66). The brutes' grab pulls an open line down at half (d2 l102-104). Ground taken: features (d1 l289-291), Rails (d4 l222-224), contacts (codex l70, l88). | none fails | |
| L13-story | drafts 1, 2, 4 and codex sell the story's five gifts. | draft-3's gifts are a card, a heal or a part (l118-120). draft-1 offers once an act (l113) where the story says each Rest. | |
| L26: manipulation twice | draft-4 measured it and called it weak (l770-782). A second use is written in d2 l229, d3 l281, codex l204. | draft-1: Kickflip digs more for flips before it (l225); no second-use rule. | |
| L27: buffs and debuffs, applied and read | draft-3: eight states (l266-277). draft-2: five (l361-371). | draft-1 names none. | |
| L28: something pays for variety | draft-codex: Hard Press pays for each different status (l202). | draft-2 makes it a whole route that asks nothing. | |
| L21: relics that lift a constraint | draft-4: five (l391). | draft-3: one (l257). | |
| B1.4-risk-relics | drafts 2 and 4: four each (d2 l356-359; d4 l394). | | |
| LN238: unstated synergies | draft-3 (l221-224): Late Flip with spin, Everybody Falls after a bail. | | |
| LN77: a means that lessens a larger deck's cost | draft-codex: the draw grows with the deck (l13). | | |
| LN74: a boss threatens, a first-turn kill allowed | all hold. | draft-codex's reserve body holds the lord's fall while she owes (l56). | |
| L75, L76, B5.14-office, B5.25-kind, LN137 | all hold: no clock, no pay for lingering, services are stops, the verbs are skating's. | | |

## Each draft: take and drop

### draft-1 (rank 1)

Take:
- The turn and its end: land or keep rolling; spin counts this turn only, so "a long line is built low and landed big"
  (l25-26, l46). Carried spin was tried: 60.5% against 24.0% (l672).
- The debt's shape: the Bailiff takes the gift back and cannot be outskated (l122-125), with the four shapes measured
  (l601-605).
- Spots with three features that foes take, shown on the map (l275-296).
- The counts table (l85-99).
- Marble Bearings, Sandbag Pads, Deep End Coping (l264-269).
- The method: three players on the same seeds, plain-play probes (l549-553), each rule the other way.

Drop or mend:
- The starter's Frontside 180 (l206).
- The hold from a grind laid last (l59-61).
- Half-turn adders that stack on one trick (l215, l258, l284), until a 720 is rare across the field.
- A let-off gift kept free for good (l126-127): price it.
- Stairs paying every air (l281) and Bell-Metal Bearings paying every trick (l263).
- Nerve at 5 Lead: 89.3% held free (l596).
- Add what it lacks: named statuses (L27), a waiter (LN180), a soft-lock reading (LN154).

### draft-3 (rank 2)

Take:
- A riding line's spin unwinds a half turn a ride (l98-99), the middle between draft-1's reset and whole carry.
- Closing in: every hit 2 more for each turn ridden (l89); without it waiting is free at the Pay Wagon (l712).
- Long Rail reading grinds and staying in the hand (l318).
- The Bailiff half again bigger for each other debt, and one card fewer while he stands (l128-129).
- Gifts priced by holding: a card, and energy for the act (l119-120).
- The eight states (l266-277), Scout the Spot twice (l281), the unstated pairs (l221-224).
- The Licensed charging for every ridden turn (l446) and the Mummers' cue that only Hold saves (l448).
- The method: targets read at run time (l10-11), two waiters, the L62 guard over 7,108 risk steps (l537-539).

Drop or mend:
- Gifts that are not the story's five (l118-120).
- Method Air reading unspent Hold (l324).
- The heal-to-full gift: 49.9 health for a Bailiff's 14.8 (l658-659).
- Stoked as one more count (l147).
- Plain fights the greedy player wins as often (l588-595): take its own test, a party's act on a landed line too (l858-859).

### draft-4 (rank 3)

Take:
- The bill that recurs until a 720 (l173-177), as the shape that makes the debt feared; only with a mend for the cruise.
- Landing short, always on the control (l65-66, l422-423).
- A bail is one hit bigger than her Cover, so many small hits do not knock her off (l72-76).
- A 720 spends its spin (l85): kept spin had landed 748 720s with no Air (l876). A fix never adds spin (l338-339).
- Rest timing while owing (l363, l381, l387).
- The five constraint parts (l391), the core-share table (l323-332), the look-twice measure (l770-782).

Drop or mend:
- The cap of three cracks (l154) and of six Rails (l99).
- Grind reading the spot's Rails (l268-270).
- A let-off gift free for ever, the cause of its cruise (l847-850); its own tests are the place to start.
- Spin that only adds (l83): the 720 is no spike there.
- The cards and parts marked "not simulated" (l274, l277-278, l285, l300-301, l305-306, l308) until something plays them.

### draft-2 (rank 4)

Take:
- The 720 lets a debt go while its Bailiff stands, and gives the bite back (l85-89), as a fork: it makes "which Bailiff
  to keep standing" a choice (l316).
- The five statuses (l361-371) and Scope the Spot's second use (l229).
- A starter with no kind and no spin (l184-190).
- The grab that pulls an open line down at half (l102-104); the Huntsman hitting harder for spin held (l501); spin
  showing hidden intents (l90-91).
- The waiter table (l849-856).

Drop:
- Spin counted up to four half turns (l72-73) and Double Spin's limit (l203).
- Speed (l100-101) and Long Grind (l218).
- Flow's kinds count (l225-228).
- Air's whole height on one gift (l754-757).
- A greedy player that never rolls (l678-679).

### draft-codex (rank 5)

Take:
- Roll Out and its planted-state search (l98-110, l523).
- Brake Slide's rule (l202), Hard Press (l202), the draw that grows with the deck (l13), the second look that works the
  next three cards (l204).
- The party reading against a matched neutral foe (l495-515).
- The Levy's theft only at Flat (l66).

Drop:
- One-shot gifts (l44-50).
- The bail on a fifth half turn (l21, l121).
- Wear as it stands: every blocked point is taxed (l94, l125).
- Wall Transfer's pay only at a full set (l196).
- Twelve readouts (l116-129).
- The reserve body at the last boss (l56).

## The gate, part by part

No check is registered, so the session judges by hand. Where each part is, for each draft:

| Part of the gate | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The module's contract fits | section 16 (l423-468). One gap: no member adds Push, which Speed needs (l419-421). | section 11 (l534-588). Two S asks filed: `T3-hub-at-stop`, `T3-line-goal`. | section 12 (l487-539). Four core S needs, unfiled (l528-532). | section 15 (l528-605). One core S need, unfiled (l590-594). | "The contract" (l324-367). Asks named for T4, unfiled (l158); ground at module M and client M (l153). |
| Three or more growth systems | four (l158-170) | four (l285-300) | four (l193-204) | four (l334-348) | deck and tier, fittings, access; gifts a fourth (l190). Its gifts are one-shot, so they are not growth. |
| The risk module writes none of the defining module's state | l129-132, l450-468 | l276-283, l571-577 | l173-185; a guard run found no write (l537-539) | l553-569 | l348-361 |

Every draft meets the three parts on paper. draft-3 is the only one that ran the third.

## Late notes (23 rows, as the file stood at the last read)

- LN257 not mine: T0's.
- LN258 taken: every draft's verbs were read for skating in a grim far future (B5.25-kind row above).
- LN259, LN260, LN261 taken: the row "loot, eating, his ground" above.
- LN262 taken: its row above, and reading 2 and 3.
- LN263, LN264 taken: its row above; each draft's dated note checked by line.
- LN265 not mine: a verdict, no rule of the mechanic.
- LN266 taken: no draft takes a name or design of the theme's setting; each copy-check section was read.
- LN267 not mine: the style's finish (T6).
- LN268 not mine: no draft writes a notice; a screen's words are later stages'.
- LN269 taken: parties read as tropes with their own wants.
- LN270 taken: the collector is Lord Alabaster in every draft.
- LN271, LN272 not mine: style candidates (T6).
- LN273 taken: the parties row above.
- LN274 taken: parties judged by role and want, under the game's own names.
- LN281 not mine: a picture (T6, T7).
- LN282 not mine: the slice's fixes (T7).
- LN283 not mine: story faults in Acts 2 and 3 (A4).
- LN314 not mine: the style's open findings (T7).
- LN315 taken: the drafts are ranked on its five readings and its player check; the missing shared fights and seeds are
  ask `T3-fixture`.

## Decisions made where the owner might have been asked

| Choice | The alternative | Evidence | To overrule |
|---|---|---|---|
| draft-1 above draft-3 | draft-3 first: it meets more rows | The brief ranks by simulation first; draft-3's players split only at bosses and it rides 3% to 12% of plain turns | Swap ranks 1 and 2; the take lists stand either way |
| "If you can do a 720" read as rare across the field and repeatable for a deck built for it | Any frequency is fine once the trick is built as given | The research's finding 3 (`research.md` l122-125); LN263's "big enough trick" | Read drafts 1 and 4's frequencies as no fault |
| draft-3's gifts counted against L13-story | A card, a heal or a part is a fair reading of "power" | The story names five gifts (synthesis l138) | Drop that line from draft-3's list |
| Limits ranked down wherever they hold a scaler | Read draft-codex's bail past a 720 as skating's own rule, not a cap | The brief: "a cap is never that answer" | Lift draft-codex's and draft-2's spin limits from the caps column |
| Ask `T3-fixture` filed to the harness | Say it in the report only | LN315 asks for the same fights and seeds; five drafts used five sets | Decline the ask |

## Done and open

Done: the five drafts read whole and ranked; each ask-nothing route named with the count to arrange; take and drop for
each draft by line; the gate's three parts located in each; one ask filed.

Open, worst first:

1. No draft both makes the debt feared and avoids a free gift after a let-off. draft-4's recurring bill is feared and
   cruises; draft-1's take-back is feared and a let-off gift is free for good. The synthesis must price the let-off gift.
2. No draft shows a second use of deck manipulation paying (L26). The one that measured it found it weak.
3. No draft has every party asking its own play (LN273): 5 to 12 of 15 by each draft's own measure.
4. The 720's frequency is unsettled: routine in drafts 1 and 4, unreadable in draft-codex.
5. The drafts' numbers cannot be set side by side (`T3-fixture`).

Left: nothing of this seat's task.
