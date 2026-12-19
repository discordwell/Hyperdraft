# T3 r1 p0: judge-bold

Seat `judge-bold` of the mechanic stage for `pelagic`, round 1, 2026-12-19. The lens: is the mechanic bold, a big
payoff with a steep cost of its own, nothing averaged down. I ranked by each draft's simulation first, then through
that lens alone. I changed no code and ran no simulation.

A line is cited as `doc:L` for a draft's document, `docs/yard/pelagic/mechanic/<draft>.md` in the gameplay lane, and
as `rep:L` for its report in `run/results/T3/r1/p0/`. Every reading below is the draft's own, dev seeds first and
confirm seeds second. I checked the cited readings of all five against each seat's saved output in its scratch folder
and they agree.

## The rank

1. **draft-4**, the Light.
2. **draft-codex**, the Fall (the sinking top card).
3. **draft-2**, the fall (food on the floor).
4. **draft-3**, What Falls.
5. **draft-1**, Eat.

draft-4 and draft-codex are close and lead by a clear gap. draft-codex has the boldest payoffs of the round. It is
second because its test is single fights only, two of its three routes barely lift those fights, and its risk is
declined. No draft is another game's turn under new names. draft-4 drops the foe's blocks
(`doc:165`), which the rows judge weighs.

**The finding that outranks the rank:** no draft has a risk module that is both bold and taken. Four of the five
risks are left alone by the searching player or change nothing when switched off. The fifth, draft-4's ink, is taken
and moves wins, and its payoff is small. The synthesis has to mend this whichever draft it takes (see the end).

## The simulations, side by side

| Reading | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| What was played | fights, 120 a cell | whole runs, 200 a pool | fights, 100 a case | whole runs, 100 an arm; fights, 350 | fights from 25 health, 1,728 a set |
| Search against greedy | loses on two decks of three: 54 / 61 against 67 / 75 (Glow), 50 / 55 against 61 / 62 (Drift), 89 / 83 against 83 / 82 (Heat) (`doc:636-638`) | runs 24.5 / 24.0 against 0 / 0; fights won a run 15.6 against 8.2 (`doc:682-687`) | fights 97.7 / 98.6 against 78.6 / 80.1; health lost 16.2 against 37.0 (`doc:779-780`) | runs 23 / 30 against 5 / 6 with the same drafting (`doc:703-705`); fights 80 against 78 (`doc:632-633`) | fights 69.97 / 69.91 against 63.72 / 63.31, paired +6.25 / +6.60 (`doc:448-452`) |
| The defining rule switched off | Eat off: Glow loses 20 points, Drift gains 8, Heat and the starter do not move (`doc:644-647`) | feeding off, or the fall off: 0 / 0 runs won (`doc:747-753`) | hunters never eat: greedy rises to 98.9 (`doc:793`) | not read; the light binds in 66 / 68% of turns (`doc:637-638`) | no following: 64.35 / 64.12, a loss of 5.6 points (`doc:459`, `doc:465`) |
| The risk switched off | not read; made 0 to 0.2 times a fight (`doc:206-207`) | 23.0 / 23.5 against 24.5 / 24.0: nothing (`doc:749`, `doc:754`) | Seen emptied each turn: nothing (`doc:794`) | never inking: 11 / 11 against 23 / 30 (`doc:708`) | no Go lower: 69.56 / 69.44 against 69.97 / 69.91 (`doc:460`) |
| Scalers that go off only when arranged | one: Heat, 84 / 90 arranged, 42 / 46 alone, 53 / 59 random (`doc:653`) | one cleanly: Shoal 3.26 with partners, 1.10 alone, 1.16 random. Gorge 1.98, but 1.34 alone and 1.42 random. Eight Arms 1.38, Vent 1.11 (`doc:715-721`) | two counts, small: School 4.00, 0, 0.36; Shine 3.56, 0, 0.64 (`doc:807-808`) | three: 2.65, 2.90, 2.72 with partners against 1.45, 1.19, 1.33 alone and a control of 1.35 (`doc:665-675`) | three: bonus damage exactly zero alone and blank; 24 to 31 mean with makers, 2 to 3 random (`doc:485-491`) |
| The spike in real play | Heat only | Gorge rides 30 and Shoal 16 of 49 wins (`doc:692`) | none: with partners three routes lose more health (`doc:429-432`) | drafting toward School wins 84 / 82% of runs, Fall 32 / 29, Shell 32 / 30 (`doc:700-702`) | Claw gang 74.31, Eel 67.53, Star 68.06 against the starter's 66.90 (`doc:458`, `doc:475`) |
| Waiting | never striking wins 3% of Act 1 hard fights (`doc:160`); the Heat deck's still wins 66 / 56 (`doc:164`) | costs 0.0 to 0.8 a turn early, more from turn 3 (`doc:771-776`) | the waiter wins 81.0 / 80.2, above greedy (`doc:779`) | the waiter wins 0 runs (`doc:707`) | forced wait: 44.04 / 45.25 (`doc:463`) |

**The order by the simulations alone:** draft-4 and draft-2 (whole runs, search far above greedy), then draft-codex
(a thin margin, the cleanest three spikes), then draft-3 (a clear margin, no spike that pays), then draft-1 (search
below greedy, one route).

## 1. draft-4, the Light

**What is bold.** The depth takes the light away, three places, then two, then one (`doc:22-24`), and the gang has to
make its own. That is a cost that rises through the run by itself and a payoff, made light, that is worth most where
the cost is highest. The draft did not average it: School wins 84% of runs against about 30% for the others, and the
draft leaves the height alone and names the choice (`doc:369-370`). Ink is the only risk in the round that the
searching player takes and that matters: 0.97 inks a fight, and wins halve without it (`doc:245-246`, `doc:708`). Its
bill rises with each use (`doc:236-238`).

**Where the cost does not land.**

- **School escapes the scarcity.** The light binds in 16% of a School run's turns against 47 to 56% for the others
  (`doc:713-715`). The route's payoff is that the game's one limit goes away, and its stated cost (small makers, the
  long arms) did not show: it loses 3.3 health at the last boss (`doc:700`).
- **Ink's payoff is small and its first use is nearly free.** It halves strikes. The first ink bills a draw and no
  health (`doc:724-726`), and one ink a fight is what is taken, so the steep steps of the bill are almost never paid.
- **Two routes are fed by a card that ticks.** See below.

**Routes that ask nothing.** By the measure none does: every scaler reads at the control alone and among random
cards (`doc:665-675`). Two feeders tick each turn by themselves once laid:

- **Vent Mussel**: +1 Shell each turn to the strongest lit follower (`doc:285`, `doc:501`). The Chimney Crab then
  grows with no further choice. The count to arrange instead: strikes the crab has stood in front of. The crab's own
  "+1 Shell when it guards" (`doc:285`) is that count already; let it be the only one.
- **Brittle Star**: in the dark it sheds an arm that falls each turn (`doc:284`, `doc:501`), and a dark follower
  cannot be reached (`doc:24`). A settler beside it grows every turn in safety. The count to arrange instead:
  followers that gave up a place of light to fall, each one a strike or a guard not made (Down It Goes, `doc:284`,
  is the model).

**Take.**

- The light by depth and made light as the defining count (`doc:22-24`, `doc:45-47`).
- The bill that rises with each ink (`doc:236-238`), and the reading that proves it is taken (`doc:708`).
- A payer that reads its count past the first, so one maker never pays (`doc:283`), and the same lever for the
  Chimney Crab (`doc:688-691`).
- Falls counted only in the dark: the draft found Fall reading 3.16 alone and gave the count something to ask
  rather than a cap (`doc:805`).
- Costs that belong to the route: the long arms hit harder by each made place (`doc:201`); Vent Jet spends the
  Shell it cashes (`doc:350`, `doc:357-358`); Sun in a Bottle gives three places everywhere and takes every maker's
  place (`doc:312`, `doc:355-356`); Eyes in the Dark lifts the limit for settlers (`doc:313`).

**Drop.**

- Vent Mussel's tick and Brittle Star's tick, as above.
- The lever named for School, "the bonus per made place" (`doc:369-370`, `doc:783-785`). Lowering it averages the
  one spike that went off. Keep the +3 and steepen School's own cost: a made place that goes dark when its maker
  strikes, or more foes that read made light as the long arms do.
- Ink Sac, the first ink free (`doc:239`, `doc:314`). The first ink already costs no health.

## 2. draft-codex, the Fall

**What is bold.** The three cash-ins are the boldest cards of the round and the best measured.

- Pearl Eel spends every Light for 6 each, once a trip (`doc:123`). Heavy Claw spends every Shell for 6 each
  (`doc:155`). The Lights and Shells it spends are the gang's protection below and above, so cashing out strips the
  defence even when the blow is stopped (`doc:160`). A block erases the whole bonus (`doc:485`).
- The doublers are One use (`doc:125`, `doc:157`).
- The seat met the averaging choice and went the other way: an eel that paid 2 a Light again and again became one
  that spends them all for 6 each, and the high hit rose from 20 to 60 (`doc:495`).
- The proof is clean: each scaler alone, three copies alone, and every blank give exactly zero bonus; with makers
  the mean is 24 to 31 and the highest single blows are 60, 66 to 72 and 72 (`doc:479-491`). A first-turn kill of
  the last boss is written out and allowed (`doc:254`).
- The scarcity is one fish for three jobs (`doc:3`), and following pulls the guard out of both battles (`doc:22`).

**Where it is not bold.**

- **Pressure is a flat price, and it is declined.** Go lower costs 2 health for two cards (`doc:23`). The searching
  player takes 91 / 99 of 2,220 / 2,129 chances, and switching the move off costs 0.4 of a point (`doc:460`,
  `doc:467`). At a price of 1 it takes 565 / 554 (`doc:467`). A risk that a player who reads the preview does not
  take is no decision (LN2059 b).
- **The remedy on the page lowers the cost.** The dark scrap cuts Pressure from 2 to 1 (`doc:252`). Sharp Shell, 3
  damage each time you go lower (`doc:252`), raises the upside instead, and is the right kind.
- **The spikes go off in the long test, less in the fights.** At 25 health and under six turns, the Eel and Star
  gangs win one point more than the starter alone (`doc:458`, `doc:475`). Search leads greedy by 6 points there,
  where draft-3's single fights show 19. No run was played, so nothing says the spike carries one.

**Routes that ask nothing.** None: zero alone is measured, with blanks (`doc:485`). One is softer than the other two:
Basket Star reads the visible cards and does not spend them, so it can repeat (`doc:139`, `doc:497`). Let its attack
send the faces it counted to the discard pile, so all three cash-ins spend what they count.

**Take.**

- The cash-in shape for any base: a count built over turns that is also the gang's safety, spent whole in one blow,
  lost whole to a block (`doc:123`, `doc:155`, `doc:160`, `doc:485`).
- The blanked controls as the way to prove a scaler asks for its partners (`doc:477-491`).
- Sharp Shell (`doc:252`).
- One fish for three jobs (`doc:3`), if the base has a third job.

**Drop.**

- Pressure as a flat 2 (`doc:23`) and the dark scrap (`doc:252`). Give the move a bill that rises with each use in
  a fight, as draft-4's ink does (draft-4 `doc:236-238`), and an upside that rises with it.
- Four Short Jets in the starter (`doc:73`). The starter alone wins 66.90% (`doc:458`), and the draft says the card
  may crowd out the long plays (`doc:495`).

## 3. draft-2, the fall

**What is bold.** The food is shared and only deaths, Tend and cards make it (`doc:145-155`). What the gang leaves,
the hunter eats, and heals 3 a bite (`doc:152-153`). The whole game hangs on it: feeding off, no run is won
(`doc:747`, `doc:752`). The arms are the boldest risk rule of the round on paper: every arm out makes every hit on
Maren 1 bigger for the rest of the fight, and Wring pays 2 a turn for each (`doc:169-177`, `doc:183-185`). Hollow
Stone lifts the defining limit whole (`doc:248-249`). What Falls doubles a heap the hunt eats too (`doc:317`).

**Where it is averaged, or does not land.**

- **The arms price nothing.** Arms never out: 23.0 / 23.5 against 24.5 / 24.0 (`doc:749`, `doc:754`). The searching
  player puts out about one arm a fight, and Eight Arms rides one win in 400 runs (`doc:944-946`).
- **Three keepsakes soften a cost nobody pays**: Old Shell, Ink Sac, Long Arm (`doc:179-181`, `doc:338-345`).
- **The draft's lever lowers the price** (Wring at a lower cost, `doc:946`). The lens asks for a bigger reason to
  reach, at the same bill.
- **The foe seldom gets the food.** The hunt eats 13.4 bites a run to the gang's 62.6 (`doc:684`). The steep cost of
  leaving the fall is there in the rule and rarely met.

**Routes that ask nothing.**

- **Pelican Eel** doubles every bite any follower eats (`doc:313`): 1.34 alone, 1.77 at three copies, 1.42 among
  random cards, 1.98 with partners (`doc:717`). The draft says so (`doc:730-731`). The count to arrange instead is
  the draft's own (`doc:938-940`): Gulp bites only, which need a Gulp body, a fall filled before the strike, and
  getting there before the hunt feeds.
- **Wring** pays every turn by itself once played (`doc:329`). Its count is arms out, which the player buys with
  risk, so it stands.

Ways to break the game: two, Shoal and Gorge, and Gorge asks too little. Vent does not go off: 1.11 with partners,
under the starter as dealt (`doc:719`, `doc:725`).

**Take.**

- The fall made only by deaths and cards, eaten by both sides, with Feed healing the hunter (`doc:145-155`).
- The arms' rule as the shape of a risk (`doc:169-172`), with a payoff worth reaching for.
- Hollow Stone (`doc:248-249`), What Falls (`doc:317`), Vent as the fall spent for damage (`doc:151`).
- A guard never wounds the hunter (`doc:259-261`): the draft found a block paying as a strike and cut it.

**Drop.**

- Pelican Eel as written (`doc:313`).
- Old Shell, Ink Sac and Long Arm until the arms are taken at all (`doc:338-345`).
- Vent as a route until it has a way to go off (`doc:941-943`).

## 4. draft-3, What Falls

**What is bold.** Two costs that stay. A scrap the gang leaves is +1 to a hunter's every bite for the fight
(`doc:110-112`). Seen bites Maren every turn until it is cashed, and Searchlight pays twice Seen (`doc:131-133`,
`doc:331`). The clearest margin of search over greedy in single fights (`doc:779`).

**Where it is averaged, or does not land.**

- **The off switch is in the starter.** Two Ink put Seen to 0 (`doc:326`), and Hatchetfish, Glim's scrap and
  Agnes's cloud soften it again (`doc:337`, `doc:525`, `doc:528`). Seen emptied each turn changes nothing
  (`doc:794`).
- **The heights are low and not paid for.** Seen at each Searchlight is 3.56 with partners, about 7 damage a card,
  against the 24 the route promises (`doc:409-410`, `doc:808`). With partners three routes lose more health
  (`doc:429-432`). No reading shows a route winning more or sooner.
- **Waiting is not steep.** The waiter wins 81.0 / 80.2, above the greedy player (`doc:779`).

**Routes that ask nothing.** One scrap falls every turn by itself (`doc:78`), and three things grow on it:

- **Warm silt**, +1 attack for each scrap that falls while it stands (`doc:355`). In the draft's own example it goes
  from 2/3 to 6/3 with nothing arranged (`doc:479-484`).
- **Tube worms**, 1 damage for each scrap that falls (`doc:350`).
- **Hot water**, whose count reads 3.23 alone against 3.64 arranged (`doc:809`), and the Eaters' Fed, 3.66 alone
  against 5.58 (`doc:806`).

The count to arrange instead: scraps the gang put down itself (a Fall card, a Bulky body, its own dead), never the
sea's own scrap. The draft shows eating is near absent without the scrap each turn (`doc:792`), so the defining rule
itself rests on a supply that ticks. draft-2's fall, made only by deaths and cards, is the bolder form of the same
idea.

Ways to break the game: none that pays.

**Take.**

- The scrap left makes the hunter's every bite bigger for the fight (`doc:110-112`): a price that stays.
- Seen that stays until cashed (`doc:131-133`, `doc:859`), without the starter's off switch.

**Drop.**

- The scrap each turn as the feed of scalers (`doc:78`, `doc:350`, `doc:355`).
- Ink's "Seen goes to 0" on a starter card (`doc:326`).

## 5. draft-1, Eat

**What is bold.** Whatever kills, eats, on both sides (`doc:16-18`). Frenzy doubles every eat for both sides
(`doc:274`, `doc:378`). Hunger is the round's strongest price on waiting: never striking wins 3% of Act 1 hard
fights, and 94% with hunger off (`doc:160-161`).

**Where it does not land.**

- **The payoff goes to the foe.** The hunt eats 1.5 to 5 times as often as the gang, and Eat pays the player on one
  deck of three (`doc:644-647`, `doc:680-684`).
- **Search loses to greedy** on two decks of three (`doc:636-638`); the draft says its readings there are not to be
  trusted until the search races (`doc:676-679`).
- **Murk is never taken**: 0 to 0.2 a fight (`doc:206-207`). LN2059 b again.
- **One route goes off.** Cookiecutter holds 0.6 marks in every arm, and Drift's partners read under random cards
  (`doc:654-655`).
- **Caps stand in for costs.** Grows keeps marks "to a cap" (`doc:143`, `doc:216`); Brittle Star gains "at most +4"
  (`doc:353`). A cap is never the answer. A Grows card could keep a mark only from a hard fight or a boss it ate in:
  a count the player walks toward on the page.

**Routes that ask nothing.** Warm Stone warms the biggest shell each turn as if it ate (`doc:255`), and Yeti Crab
shares it to every shell (`doc:246`). The wall grows with no kill, and the Heat deck that never strikes still wins
66 / 56% (`doc:164`, `doc:167`). The count to arrange instead: kills the wall made while guarding, which Bait
arranges (`doc:361`).

**Take.** Frenzy (`doc:274`). Hunger's shape, growth on the hunter only when no follower struck it (`doc:98-99`).

**Drop.** Murk as the risk (`doc:192-207`). Warm Stone (`doc:255`). Both caps.

## For the synthesis, through this lens

- **The risk has to be mended in any base.** Keep a bill that rises with each use (draft-4 `doc:236-238`). Put it
  on a payoff that rises too, as draft-2's arms do (draft-2 `doc:169-177`). Start with no softening keepsake. The
  reading to ask for is draft-4's: the searching player's wins with the risk forbidden (draft-4 `doc:708`), and how
  often the second and third bill are paid.
- **Do not lower a height to fix a route.** School's +3, the cash-ins' 6 a mark, Wring's 2 an arm stay. A route
  that is too strong gets a steeper cost of its own. A route that asks nothing gets a count the player must arrange.
- **Every cash-in spends what it counts**, and what it counts should be something the gang was using to stay alive
  (draft-codex `doc:160`).
- **No count that ticks by the turn feeds a scaler**: Vent Mussel, Brittle Star, the scrap each turn, Warm Stone.
- **No caps**: draft-1's two go.
- **Practice is a small bump in all five (LN2062 d).** That row came in while I worked. It asks that an upgrade
  change what a card does, never one number by a little. draft-2 adds 1 to a card's numbers (`doc:220`), draft-4
  adds 1 or one more of what it makes (`doc:335`), draft-codex adds one to a quantity (`doc:112`), draft-1 says only
  "a tier up" (`doc:219`). draft-3 comes nearest: a practised Searchlight pays three times Seen in place of twice,
  and a practised Pelican eel joins already Fed (`doc:364-366`). No draft meets the row. Through this lens a +1 is
  the averaged form: the practised card should take a limit off or add a second thing to do, at its own price.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`. This seat judges through one lens and did not read the
contract against the modules; the table says where each draft answers each part and what the lens saw there.

| Part | Where each draft answers it | Through this lens |
|---|---|---|
| The module's contract fits | draft-1 `doc:508-555`; draft-2 `doc:624-654`; draft-3 `doc:620-693`; draft-4 `doc:488-543`; draft-codex `doc:384-399` | Not judged here |
| Three or more growth systems | draft-1 seven (`doc:209-223`); draft-2 four (`doc:212-226`); draft-3 four (`doc:358-376`); draft-4 six (`doc:327-339`); draft-codex three (`doc:112`) | Read for whether they multiply into a spike in play: yes in draft-4 and draft-codex, partly in draft-2, not in draft-3, one route in draft-1 |
| The risk module writes none of the defining module's state | draft-1 `doc:202-205`; draft-2 `doc:187-189`; draft-3 `doc:604-618`; draft-4 `doc:241-244`; draft-codex `doc:397` | Each says it writes its own state only. Whether the risk is a risk is the finding above |

## Late notes

Read at the start, at each append to my notes, and before finishing. The file held 61 rows, LN2061 last, until my
last read, which found four more, LN2062 to LN2065, added at 16:41Z. All 65 are listed.

| Row | Status | How or why |
|---|---|---|
| LN2001 | not mine | the title is T2's |
| LN2002 | not mine | the rows judge reads it; all five are fights in the deep sea |
| LN2003 | not mine | the rows judge reads it; noted that draft-4 drops the foe's blocks |
| LN2004 | not mine | the starter is outside this lens; noted draft-codex's four Short Jets as a drop |
| LN2005 | not mine | basic mana is outside this lens |
| LN2006 | not mine | the button is outside this lens |
| LN2007 | not mine | T1's research |
| LN2008 | not mine | the reward lean is outside this lens |
| LN2009 | not mine | T7's |
| LN2010 | not mine | T7's |
| LN2011 | not mine | keywords are the rows judge's |
| LN2012 | not mine | W1's |
| LN2013 | not mine | makers among commons are the rows judge's |
| LN2019 | not mine | a fault in The King Below (LN2022) |
| LN2014 | not mine | bridges are the rows judge's |
| LN2015 | not mine | events are the rows judge's |
| LN2016 | not mine | T7's |
| LN2017 | not mine | T4's |
| LN2020 | not mine | a fault in The King Below (LN2022) |
| LN2018 | not mine | T6's |
| LN2021 | not mine | a fault in The King Below (LN2022) |
| LN2022 | taken | LN2019, LN2020 and LN2021 listed as not mine |
| LN2023 | not mine | T1's |
| LN2024 | not mine | T1's |
| LN2025 | not mine | T1's |
| LN2026 | not mine | T1's |
| LN2027 | not mine | T2's |
| LN2028 | not mine | how much of Magic is kept is the rows judge's |
| LN2029 | not mine | the foe's fork is the rows and build judges' |
| LN2030 | not mine | the button's reading is outside this lens |
| LN2031 | not mine | the reward weight is outside this lens |
| LN2032 | not mine | T4's |
| LN2033 | not mine | T6's |
| LN2034 | not mine | T6's |
| LN2035 | not mine | T7's |
| LN2036 | not mine | this seat runs no Codex |
| LN2037 | not mine | T6's |
| LN2038 | not mine | T7's |
| LN2039 | not mine | T4's |
| LN2040 | not mine | T6's |
| LN2041 | not mine | Heat's late arrival is the rows judge's |
| LN2042 | not mine | the rule words and deeds are the rows judge's |
| LN2043 | not mine | the Unknown count is the rows judge's |
| LN2044 | not mine | T6's |
| LN2045 | not mine | T7's |
| LN2046 | not mine | T4's |
| LN2047 | not mine | T6's |
| LN2048 | not mine | T7's |
| LN2049 | not mine | T7's |
| LN2050 | not mine | G1's |
| LN2051 | not mine | G1's |
| LN2052 | not mine | T7's |
| LN2053 | not mine | T4's |
| LN2054 | not mine | T7's |
| LN2055 | not mine | T7's; this seat runs no Codex and no browser |
| LN2056 | not mine | T7's |
| LN2057 | taken | (a) each draft read for a turn that is another game's under new names: none is; the engine and the look are the build judge's |
| LN2058 | not mine | T5's probes |
| LN2059 | taken | (b) is the test used on every risk: Murk, the arms, Seen, Pressure and ink are each read for whether the searching player takes them and whether wins move. (c) read on the scalers: none is shown to carry a run alone; draft-codex names Heavy Claw as its own worry. (a) is the rows judge's |
| LN2060 | not mine | T4's |
| LN2061 | not mine | T7's |
| LN2062 | taken | (d) read on each draft's practice: all five are a bump of one number, draft-3 nearest to more; said under "For the synthesis". (a) pool size, (b) the shop, (c) catch and (e) the classes are outside this lens: the synthesis takes them and the referee reads for them, as the row says |
| LN2063 | not mine | T4's |
| LN2064 | not mine | T7's |
| LN2065 | not mine | T5's probes |

## Decided

- **draft-4 ranked above draft-codex, though draft-codex's payoffs are the bolder on the page.** The alternative is
  the reverse. The evidence: the task ranks by the simulations first; draft-4 played whole runs, its spike goes off
  there (84% against 23% by card and 5% greedy), and its risk moves wins (11% without it); draft-codex played single
  fights, leads greedy by 6 points, its risk is taken at 4% of chances, and two of its three gangs win one point
  over the starter. To overrule: rank on the route readings of the long test alone (draft-codex `doc:479-491`
  against draft-4 `doc:665-675`).
- **draft-2 ranked above draft-3, two forms of one idea.** The alternative is the reverse, on draft-3's wider margin
  in single fights. The evidence: draft-2's food is made only by deaths and cards and the game dies without it;
  draft-3's arrives each turn by itself and feeds three scalers; draft-2 has two routes that go off, draft-3 none
  that pays. To overrule: rank on search against greedy in single fights.
- **A feeder that ticks counted against a route, not against the whole draft.** The alternative is to drop draft-4
  below draft-codex for Vent Mussel and Brittle Star. The evidence: by draft-4's own measure no scaler reads above
  the control alone or among random cards, and each tick is one card to cut. To overrule: read "ranked down" as the
  draft's place.

## Done

- Read all five drafts whole, and their reports.
- Checked the cited readings against each seat's saved simulation output.
- Ranked the five by their simulations, then through the bold lens, with what to take and drop by line.
- Named every route that asks nothing and the count to arrange in its place.

## Open

- Nothing of this seat's. That no draft's risk is both bold and taken is the synthesis's to mend and the referee's
  to read.
