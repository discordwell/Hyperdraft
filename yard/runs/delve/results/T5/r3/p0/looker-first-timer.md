# T5 r3 p0: looker-first-timer

Stage T5 (probes) of `delve`, round 3, look-fix. My lens is a first-time player who has read nothing: what is unclear,
and what is hidden. I changed no code. The gameplay lane (`yard-trunk-lanes/gameplay`) is at `a56a87e94` (checkpoint
T5 r2) with a clean tree. This look reads round 2's tree, before this round's fixer runs.

LN32 (4) asks the lookers to read the new first minute as a first-timer (Wolves at the Fold with the bare starter) and
to say whether the order the fight asks for can be seen before it is paid for. The short answer: **the order's shape
can be read from the cards' words, but what it is worth cannot.** Three of its four parts are in the words. The
Lampstone's part, worth 8 health on turn 1, is on no screen. No number of a row shows before the Work, and the forecast
as built would not show those numbers either (F2).

## What I did

- I played one run on Hard through `pnpm play:session`, from the first fight to the opening of Act 2, on dev seed
  `1004903` (index 700). It covers every Act 1 fight kind: the cold open, a three-wolf fight, a normal fight, the elite,
  the midpoint and the boss. The log has 31 lines and replays clean ("every hash matches"). It is in
  `run/notes/T5-r3p0-looker-first-timer/run-1004903/`. Line numbers `[N]` below are that log's.
- I dealt the first fight's opening hand on 12 more dev seeds (`1004910` to `1004987`, indices 701 to 712).
- On scratch copies of a session, I played 17 first-turn rows on seven first hands. A first-timer cannot do
  this. I did it to find out what the screen had hidden. Rows `a` to `k2` below are those copies.
- I ran the module's own `forecast()` (`mechanics/course/forecast.ts`) on two of those rows to see what a printed
  forecast would hold.
- I sent eight rows that the game should refuse.
- I ran no model players, no fork runner and no sim.

## The gate, part by part

The gate reads "each fork has a named measure and direction; at most two forks stay open". A looker closes no fork.
This is what stands in the lane now.

- **Each fork has a named measure and direction.** All nine forks in `games/delve/bible/forks.json` have a `measure`, a
  `direction` and a `settled` field.
- **At most two forks stay open.** One fork is open: `spike-bill`, kept as the variant `ring-and-a-half`. Eight are
  closed: `fell-turn` (flat-wall-leaves), `fell-light` (lamp-free), `walls` (guard-first), `dig-price` (forge-cheaper),
  and `won-fight`, `seam-pay`, `course-length` and `draw` (as decided).
- **What my play bears on.** Nothing in my play argues for reopening a fork. Two closed picks show in the first minute:
  - `fell-turn`'s first-hand rule (promise 20) leaves the wall out of a third of first hands (F4).
  - `won-fight` and `seam-pay`: the first fight and the elite fell before any dig, so their seams went undug ([1],
    [17]).

## The first minute: can the order be seen before it is paid for?

Round 2's fixer named the order that Wolves at the Fold asks for: the Cairn leftmost, the wall before the hits, the
Lampstone before the killing blow, and Drive Home last, against the face's dig. Each part, as the screen shows it
before the Work:

| Part of the order | Seen before the Work? | What shows it, or hides it |
|---|---|---|
| Cairn leftmost | **Its direction, yes. Its size, no.** | "Every card to the right gains a tier." No fight screen says what a tier adds. Drive Home reads "Hit 5, and 5 more for each card fired before it". After a Cairn and two more cards I expected 20 and 25. It hit 32 and 40 ([1]). The only screen that prints a tier's size is the forge's next face, after the first fight ([6]). |
| The wall before the hits | **Yes, by joining two lines.** | The foes line says "snaps back 6 at each hit while no wall stands". The wall says "When it first fires it stands as a wall". A wall laid right of a hit did not stop the snap (row `g2`, "You take 6."). A wall laid left of the hits did (`g3`). **6 of 13 first hands hold no wall** (F4). |
| The Lampstone before the killing blow | **No.** | The Lampstone says "Every foe is lit". The foes line says "night thing". Nothing says that a light falling on a night thing in the dark makes it lose its next move, or that it must fall before the front foe dies. Same hand, same four cards, only two swapped (seed `1004910`): Cairn, Lampstone, Drive Home, Pick left the second wolf shying and me at 70/70 (`k1`). Cairn, Drive Home, Lampstone, Pick let it bite for 8, at 62/70 (`k2`). Other hands repeat it: `a`, `g3`, `g4`, `h3` and `h6` shied, and `h1` and `d` did not. |
| Drive Home last | **Yes.** | "5 more for each card fired before it". Three things are not in its words: a card that stands counts as fired, Swing Through's second fire counts too, and Drive Home on the face hits and does not dig. All three are pleasant surprises, and none of them costs the player. |
| What the row will do | **No.** | The text game prints no forecast. "Incoming" leaves out the snaps that a row's own hits will bring. A first-timer cannot tell whether a hit fells a wolf, and so whether it snaps, before paying for it. |

**What the first minute plays like.** The order matters: on one hand, the rows ran from 70/70 (`a`, `c`) to 56/70
(`d`). The best rows are often the ones a first-timer lays from the words alone, because the words point the right way
and the hidden sizes are large. My first row (`a`: Cairn, Lampstone, Swing Through, Drive Home) won the fight on turn
1 at 70/70. Act 1 ended at 68/70 on Hard (F5).

## Findings, worst first

| # | Worst | Finding | Where it shows | Cause, as far as I read it |
|---|---|---|---|---|
| F1 | 4 | **The Lampstone's place decides 8 health on turn 1, and no screen says why.** The shy (rule `light.fell-shy`) reaches no screen. The Lampstone's words are "Every foe is lit". "Night thing" is a tag with no meaning given. The shy's line, "A night thing shies from the light and loses its next move.", names no foe. A light laid after the front foe dies lights a foe that is already lit, so nothing shies, and nothing says so. | rows `k1` against `k2` (one hand, two cards swapped); `h1`, `d` against `a`, `h3`, `h6`; [1], [25] | the rule text sits only in `course/index.ts:223`; `words.ts:134` (`shied`); the Lampstone's text in `words.ts` `courseText`; `foeLine` (`words.ts:199`) |
| F2 | 4 | **The forecast as built cannot show what the order is worth.** `forecast()` gives each fire's block, card, tier and fire number, and nothing else. For the row that won turn 1 at 70/70 and for the row that left 56/70, it lists fires and no hit, kill, snap, shy or wall. For Swing Through alone on block 3, it lists the Swing Through's own fire and says nothing about the empty next block, so promise 3 ("the forecast says so") is not met by its data. Its `tier` is absolute: the starter's slate is tier 1, so a Cairn's one tier prints as "tier 2" on a card the hand calls "+". LN32 (4) asks the text game to print this forecast. Printed as it is, it would not answer the question above. The forecast already runs the real Work on a copy of the fight, so it could keep that copy's events (each hit with its foe and amount, a fall, a snap, a shy, a wall, a dig). The text game could then print the lines the Work would print. | scratch probe on seed `1004910`'s first hand: `7@0,10@1,5@2,8@3` and `5@0,8@1,7@2,10@3` give `[{at,uid,tier,times},...]` only | `mechanics/course/forecast.ts` (`Fire` type) |
| F3 | 3 | **A tier's worth is hidden during a fight.** Drive Home at slate went from 5 to 8 a step with one tier ([1]: 32, then 40). The forged Drive Home at two tiers hit 96 and felled the 86-health elite on turn 1 ([17]). The Mattock went from 12 to 18 with one tier. The Pail of Daylight took a tier and stayed at 10, and nothing said so ([28]). Against a foe that snaps, whether a hit fells the foe is the whole question, and the player cannot answer it. | [1], [12], [17], [28] | card words print the base face only; the forge's offer is the one place a tier's size is printed. A tier on a card's face waits on ask T4-tier-word (routed); F2's forecast could carry the numbers now |
| F4 | 3 | **A third of first hands hold no wall, so "the wall before the hits" cannot be laid.** 6 of 13 Hard dev seeds dealt the Cairn and the Lampstone and no wall (`1004903`, `910`, `917`, `945`, `952`, `973`). The rule deals two of the three built things in the shuffle's order, so this happens in 1 hand in 3. On those hands, the only answer to the snap is to fell each wolf with one hit, and that turns on F3's hidden size. This matters for sizing the first foes (LN32 (1)): a size that needs the wall to be fair is unfair in 1 fight in 3. | first hands, 13 seeds | `course.first-hand` (`index.ts`, promise 20) |
| F5 | 3 | **To a first-timer, the Fell is still a walkover on Hard.** I won the first fight on turn 1 at 70/70 ([1]). In Three Wolves, two wolves fell on turn 1 ([4]). The elite fell on turn 1 to Wall, Cairn, Chisel and Drive Home ([17]). The Woken Bear fell on turn 2 ([21]). The Great Tor fell on turn 4 after one Slam of 18, the only damage I took in the act ([25]-[29]). Act 1 ended at 68/70. 2 of 13 first hands (Swing Through with Drive Home) win the first fight on turn 1 at no cost to rows a first-timer lays. In most of the others, the front wolf falls on turn 1 and the second shies. This is LN32 (1), the fixer's this round. I list it so that the sizing is read against a first-timer's rows too. | [1]-[29]; rows `a`, `c` | the Fell's foe sizes (`content/foes.ts`) |
| F6 | 2 | **The snap is only half told.** The screen does not say that a hit which fells the foe does not snap, or that the snap meets Guard. A wall standing right of the hit does not count; that has to be worked out from the wall's words. The snap's line is "You take 6.", with no foe and no word "snap" (`f`, `g2`). "Incoming" leaves the snaps out. The wolf's own move is also called "Snap" ("intends Snap 4x2", "Snap 6x2"), so one word means two things on one screen. | rows `f`, `g2`; [5], [27] | `foeLine` (`words.ts:199`); the hit's narration; `content/foes.ts:68` (the move "Snap") |
| F7 | 2 | **After a forge, one card has two names on one screen.** The hand says "Drive Home+ #8" and the action list says "Work: Drive Home++ #8 on 1". "Drive Home+ is upgraded" names no metal, and the slate starter and a bluesilver card both print "+" ([7], [14], [22], [23], [30]). This code is the harness's, so the fix is an ask to the harness, beside T4-tier-word. | every fight after [7] | core `observe.ts:1208` (`endTurnNames` → `cardOnScreen(name, tier)`) against protocol `text.ts:104` and `names.ts:143` (`upgraded ? "+"`) |
| F8 | 2 | **A row that names a card not in the hand, or block 0, still reads "unknown command".** I sent "Work: Mattock on 1" with no Mattock in hand, "Work: Chisel #4 on 1" with no Chisel #4 in hand, and "Work: Cairn+ #7 on 0". The module already has words for these ("card #N is not in your hand", "laid off the course, before block 1"), but they never reach the player. A taken block, a row past the course and a card laid twice do get reasons. This is LN32 (3)'s last item, still open at this tree. | scratch copy at [3] | protocol `names.ts` `typedEndTurn` returns null when `card()` misses; `row.ts:110` `rowRead` takes only blocks 1 and up |
| F9 | 2 | **A Work's lines still name no card or block** (LN32 (4), second half). One Work prints "A card stands on the course." twice. Swing Through's second fire is not marked. A second fire with nothing left to hit prints nothing ([21]). | [1], [4], [21], [28] | `words.ts` `tell`; core `MechEvent` |
| F10 | 2 | **The words of LN32 (3), still open at this tree.** The screen says "You: Block 0", "8 after Block" and "0 into Block", while the cards say "your Guard". "Incoming: 12, 0 after Block" counts the walls and their coming mend as Block ([5]). Rubble reads "Junk cannot be played (rule 9)", and Junk and Hard's part in it are never explained. On every card there is "Scene: The Fell; does nothing", "Window: empty", rule numbers and "[cannot play: ...]". | every fight | as round 2's fixer lists it (open 5, 6, 7) |
| F11 | 1 | **Smaller lines.** "Starving Wolf: Starving Wolf 1 has 2 Rise." says the name twice. The foes line drops the numbers that the Enemies list uses. For one battering hit, "A wall took 26." stands beside "13 taken by your walls" ([27]). At the boss, the noise reads "o.." while the log has just said "noise level 2", and "Something stirs past the light" opens its turn 1 before any dig; the carry from earlier fights is never stated ([24], [25]). Temper's "every edge to the right" never says what an edge is ([29]). | as listed | noise and course words |

## Surprises, for T7's slice checklist (LN31)

1. Drive Home hit 32 and 40 where its words added up to 20 and 25 (F3).
2. The second wolf lost its move to a light laid before the kill, and bit when the light came after (F1).
3. Two wolves fell to one row on turn 1 and neither snapped, though the screen said "at each hit" (F6).
4. The first hand had no wall in it, though the fight asked for one (F4).
5. The same card was "Drive Home+" in the hand and "Drive Home++" in the action list (F7).
6. "Snap 4x2" was the wolf's attack, not its snap back (F6).

## Done

- One Hard run through all of Act 1 and into Act 2, logged and replayed clean.
- 13 seeds' first hands dealt. 17 first-turn rows played on scratch copies.
- The module's forecast run on two of those rows.
- Eight rows the game should refuse, sent.
- Eleven findings, each with where it shows and its cause in the code.
- The LN32 (4) question answered part by part.

## Open

All eleven findings are open for this round's fixer. Worst first: F1, F2, F3, F4, F5 (this is LN32 (1)), F6, F8, F9,
F10, F11. F7 is the harness's and needs an ask.

## Left (routed by LN27 to LN31, or outside this look)

- A card's tier on its face: ask T4-tier-word, harness unit X4c. F7's two names belong beside it.
- The forge on the reward screen and the ore on the run line: T5-client-forge, T7. Both show in the text game now.
- The first game's board (days, leads, "goes cold", a must-follow day): A1's run layer (LN28).
- `spike-bill`'s run-in-order population: A2. Arrivals outgrowing long fights, and the boss fight running on after the
  boss fell ([28]-[29]): A3 (LN30).
- The pieces of the morning (Act 3) and screen S1 (the Salt with four spikes) are not read here. I did not reach Act 3,
  and I laid no four spikes in the Salt.
