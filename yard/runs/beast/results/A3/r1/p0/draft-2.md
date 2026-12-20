# A3 r1, draft-2: the pool, one set design

Seat `draft-2`, stage A3 (the pool) of `beast`, round 1, part 0, written blind. Lane: the gameplay lane of beast
(branch `yard/beast/A3`). Notes: `run/notes/A3-r1p0-draft-2.md`. Nothing in the lane changed: this is the design, in
the operations the engine has, with what it lacks listed apart (section 10). Every number is a draft number at Act 1's
tier, set high so tuning comes down from strong.

## 1. On one page

- **The pool**: 100 reward card kinds (31 common, 46 uncommon, 23 rare), the starter's 10 cards (4 kinds, unchanged),
  56 trophies (18 common, 17 uncommon, 11 rare, 8 boss and 2 on Nan's shelf only; 10 of them are Nan's opening things), and the
  statuses and marks of section 3. The 53 kinds and 15 trophies of the probe pack are the floor (LN246, LN247): all
  49 finds stay (11 changed, 2 of those renamed) and 51 kinds are new; all 15 trophies stay and 41 are new.
- **Five archetypes, each a route, each with its own Fright channel**:
  - **The Show**: Hype, cashed by one aimed scare. Kept and given makers that pay in a room.
  - **The Volume**: the big noise, spread on the room. It gets readers that still pay once the cage is full.
  - **The Dread**: a new mark, **Creeped Out**, Fright that lands again at the start of every turn. It is the
    damage-over-time status L122 asks for, and the "every turn" maker shape the cage lacked.
  - **The Crowd**: whole rooms run in on one chain. It gets cards that pay the crowd's own bars, and a new mark,
    **Special Guest**, which counts as two heads.
  - **The Build**: bars banked past one door, then turned into Fright.
  The three new routes answer ask `T5-second-route` and LN256 by design. No route is cut.
- **Systems that multiply.** Every count has makers in more than one shape, a multiplier, a converter and a cash-in
  (section 7). The two winning builds with different largest channels are the Show (one aimed scare) and the Dread
  (Fright over time); the Volume (spread noise) is a third.
- **No cap for safety.** Go Viral is no longer used up. No scaler stops at a size, and no source of scaling is once a
  fight. The once-a-fight trophies that stay act on a limit of the cage (a door, a burst), not on a source of growth.
- **Power with a price.** Each spike pays in the cage's own coin: panic on the cage, a burst risked, bars spent, a
  place used up, or health at the door (section 8).
- **Answers priced low.** Counterplay to one enemy trick is a common, quiet card. General removal is uncommon or rare,
  or used up. Sweepers are rare, loud and used up (section 9).
- **The broken list** is long and leads with a Hype loop and a bars loop that each clear a boss in one turn
  (section 12).

## 2. What the readings say, and the theory this design acts on

Read from the lane's own readings (`run/lab/census.md`, `strength.md`, `growth.md`, `pool-seen.md`,
`run/results/A2/r1/p1/solo.md`), the T5 ask `T5-second-route` and synthesis 8.0 to 8.3:

1. **Half the fights are over by turn 2** (census, every row's "why"). A card that needs a turn of setup is a dead
   place in an ordinary room. The census's weakest cards are exactly the cards with no floor or a slow payoff: Cool
   Down +0.04, Make Some Noise! +0.06, The Big Reveal +0.06, Never Seen Anything Like It +0.08, The Crowd Goes Wild
   +0.11, Go Viral +0.12, Megaphone +0.13 fights a run. The strongest are cards that act now: You Won a House! +1.59,
   Encore +1.51, Take Cover +1.37, Lean on It +1.36.
   **What the design does:** every reader keeps a floor, and every slow card gets a part that pays the turn it is
   played (a draw, Block, a scare). Cards that only pay at a boss are marked as boss cards and priced to be strong
   there.
2. **The Volume's readers have nothing to read once the cage is full** (the ask's own theory). Big cards frighten the
   whole room in, and Air Horn then has no loose thing to frighten. The noise also panics the cage, which is the
   route's own bill.
   **What the design does:** the Volume gets readers that pay after the room is in. Feedback turns the cage's panic
   into Fright on what is still loose and then calms the cage. Stage Dive aims the noise at a boss. Speaker Tower and
   Wall of Sound turn the noise into bars. Mic Drop is a big card whose noise skips the cage.
3. **The crowd's fuel is its own bill** (synthesis 8.3): the push in one cell is what the bars must pay.
   **What the design does:** the crowd gets cards that pay that bill out of the crowd itself (Help Me Out, Packed
   House, Squeeze In, Lean In Hard). It also gets a payoff that is not bars: a cell's square of heads, raised by Special
   Guest.
4. **A bank of bars is wasted, because a cell takes every bar** (8.3).
   **What the design does:** Scaffolding moves to uncommon. Measure Twice, Spare Bars, Folding Chairs and the boss
   trophy Bottomless Cage each keep bars past a door at a price. The bank's spenders get an aimed form for a boss (Cage
   Match) and a form that draws (Escape Room).
5. **The fit's own verdicts** (A2, `players/fit/cards.tsv`) put The Big Reveal −19.4, Go Viral −17.8, The Crowd Goes
   Wild −16.1 and Peer Pressure −15.2 health an act. Each of these four is changed here at the cause named above: no
   floor, used up, a power with no pay now, and one aimed thing where the crowd is many.

Each theory is for A3's tuning rounds to test on the built pool (LN85, LN86): a card found weak is retuned and its
cause written, never cut for the number alone.

## 3. Statuses and marks (L27, L116, L122, LN172, LN174)

A status is core's (`content/statuses.ts`). A mark is the cage's own state, drawn as a chip from its `observe`, as
Spooked is now. No status or mark lasts a number of turns (promise 25). Each one ends when the thing is caged, at an
event, or when the fight ends.

| Name | On | What it does | Ends | Applied by | Read by | Kind |
|---|---|---|---|---|---|---|
| Cornered | a thing | its hits land half again as hard for each time it got out | caged | a burst | Never Seen This Before, Thumbnail Face, There, There (takes it off), The Padded Cage, Glow Stick | status `hitBonus`, as built |
| **Starstruck** (changed) | a thing | its next N hits land a quarter softer: one stack spent on each hit | its stacks spent, or caged | Selfie (2), Trick or Treat (1 to all) | Never Seen This Before, Thumbnail Face, Prop Box | status `dealsLess`, ticking on each hit it lands (section 10, item C1) |
| Counted | a boss | every hit after a move he makes or loses lands harder by the count | caged | the cage, at each turn's start | the leaf | status `hitBonus`, as built |
| Spooked | a thing | every Loud number lands on it twice | caged | Creepy Mask, Monster in the Vents, Trick or Treat | Never Seen This Before, Thumbnail Face, every loud card | mark, as built |
| A prize | a thing | it loses its next move; a boss that counts still counts it | its next move | Prize Nobody Asked For, You Won a House! | Never Seen This Before | mark, as built |
| Hiding | a thing | its intent shows a question mark | a card aimed at it | the hiders | any aimed card | mark, as built |
| **Creeped Out N** (new) | a thing | at the start of his turn, before he draws, every loose thing takes its Creeped Out as Fright; a thing that reaches its nerve runs into the cage then, panic and all | caged; a burst keeps it | the Dread's makers (section 5.3) | Boo!, Lights Flicker, Night Terrors, Under the Covers, Contagious, Nightmare Fuel, Never Seen This Before | mark with a number (section 10, items N1 to N9) |
| **Special Guest** (new) | a thing | counts as two heads: in its cell's prize money, in a dare's head count, and in every card that counts things in the cage. It pushes as itself | caged (it goes into its cell as two) | Plus One, Name Tags | Head Count, Group Photo, Lean In Hard, Packed House, prize money, dares, Collector's Shelf, Velvet Rope | mark (section 10, item N10) |
| Hype | the Beast | read by the Show's cards | spent by a card | section 5.2 | section 5.2 | the cage's count, as built |
| Netted | the Beast | his next quiet card is Loud 2 | that card | a guard's move (A4) | none | A4's |

**Why Starstruck changes (L116).** As built it lasts one move. A Selfie spent on a moth that dies that turn did
nothing. Now it is a count of hits: a stack per hit, so a two-hit Rat Swarm spends two. It is worth a card at a boss,
whose hits are the threat. It counts no turns.

**Why Creeped Out is a mark and not core's `overTime`.** Core's Bleeding lowers health directly. Here every Fright is
the cage's own event (promise 1, LN36), and the run-in happens only inside the cage's operations. So the tick is the
cage's, at its `turnStart` hook. The cage is always empty at his turn's start (every end of turn shuts or bursts it),
so the tick reaches only loose things, and anything it runs in must be held by that turn's bars. That is the Dread's
price: the room comes in when the tick says, not when his hand is ready.

**The counts a fight shows.** Two are added to synthesis 2.9's list, each with its sentence (`CountDef`) and its own
decision (LN174):

| Count | Where it is drawn | "What raises it, and what it does for me" | Want it higher | The decision only it asks |
|---|---|---|---|---|
| Creeped Out | a number on the thing's chip | "My creepy cards put it on. At the start of my turn it frightens the thing that much again." | yes, on what I want in next turn | whom to stack it on, and whether to cash it now (Lights Flicker, Boo!) or let it land |
| Special Guest | a chip, no number | "My Plus One made it a guest. It counts as two in a cell." | n/a | which thing's cell is worth doubling |

Special Guest is a mark with no number, so it adds a chip and not a count. A starter fight still shows the eight
counts it shows now: neither new mark appears until a card brings it.

## 4. The starter (unchanged)

| Card | Copies | Does | Loud | Teaches |
|---|---|---|---|---|
| Surprise! | 4 | frighten one thing 5 | 1 | Fright fills the nerve; aimed |
| Put Up Bars (kept) | 3 | bars 6 | quiet | bars over push |
| Duck (kept) | 2 | Block 5; calm the cage | quiet | Block, and the calm after the noise |
| Hello, Everybody! (kept) | 1 | frighten every loose thing 2 | 2 | Loud reaches everything |

It is ten weak basic cards that any deck could hold (LN77), and it teaches the three lessons of the first fight
(synthesis 2.9). Every route's best deck keeps it whole and thins the four Surprise! at Nan's. Its numbers are T5 r9's,
read on the census, and nothing found since gives a cause to move them. LN297 is met: no scaler below reads a count
the starter fills by itself. Hello's Loud 2 is under the big line. The three Put Up Bars make about 18 bars, so a
bars reader needs a bank the starter cannot reach (a divisor of 2 bars or more, and a bank behind Scaffolding).

## 5. The cards: 100 reward kinds

**How to read a row.** A face is its operations in order, as `mechanics/cage/cards.ts` writes them. `scare 5` means
`{ op: "mech", id: "cage", ev: "scare", n: 5 }`. `block`, `topdeck` and `scry` are core's operations. `bet` is the
dare's. An operation marked `+` is new and is listed in section 10 with what it needs. Every card's last operation
stays the cage's `loud`, shown in the Loud column as base/better ("q" is quiet). Kind: A is aimed (it leads with
`aimed`), S is a skill, P is a power (used up, lasts the fight), and "used up" means core's `exhaust`. "Up" means
cards.ts's `up`: the first number half again, at least one more. A key in *italics* is new. **Bold** marks a scaler
and the count it reads (`scales`, LN14), with its words for `plan.scalesSaid` in section 10.

Role: M is a maker, R a reader with a floor, X a multiplier, C a converter (spends what it reads), $ a cash-in the
player times, P protects, A an answer. The format column names the challenge-video format it sends up (LN10), or the
Beast's own words.

### 5.0 Plain finds (13): any deck

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| found_you | Found You! (changed) | C | A | scare 4, scareLoose 2 | scare 6, scareLoose 2 | 2/2 | M, splash | hide and seek |
| jump_scare | Jump Scare | C | A | scare 12 | up | 3/3 | M (big) | the jump scare |
| steel_bars | Steel Bars | C | S | bars 10 | up | q/q | M bars | the cheap against the dear |
| take_cover | Take Cover | C | S | block 8 | up | q/q | P | |
| read_rules | Read Me the Rules | C | S | draw 2, topdeck 1 | draw 3, topdeck 1 | q/q | draw | the rules, read to camera |
| lights_out | Lights Out | C | S | (noise only) | | 5/7 | M (big) | hide and seek at scale |
| lean_on_it | Lean on It | C | S | block 4, bars 4 | block 6, bars 4 | q/q | P, M bars | his back against the door |
| hold_still | Hold Still | C | S | calm, bars 4 | calm, bars 6 | q/q | P | last to move |
| selfie | Selfie | C | A | scare 4, star 2 (Starstruck 2) | scare 6, star 2 | q/q | A vs hits | the fan photo |
| *cardboard_box* | Cardboard Box | C | S | bars 4, draw 1 | bars 6, draw 1 | q/q | M bars, draw | the one-coin room |
| *over_shoulder* | Over Your Shoulder | C | A | scare 8, topdeck 1 | scare 12, topdeck 1 | 1/1 | M, sets up the next hand | the sneak-up |
| previously_on | Previously On | U | S | **drawByDrawn 1** (cards drawn this turn) | up | q/q | draw | the recap |
| *sneak_peek* | Sneak Peek | U | S | scry 3, draw 1 | scry 5, draw 1 | q/q | draw | the teaser |

Eleven common, and two uncommon: Previously On and Sneak Peek.

Found You! changes because, with numbers taken out, it was Jump Scare (an aimed scare and a Loud). Now it splashes the
room as it aims, which suits hide and seek: finding one startles the rest. Lean In Hard was Lean on It with its numbers
swapped. It moves to the Crowd (5.4) with a face of its own.

### 5.1 The cage's own (10): door, calm, the moves, and answers

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| slam | Slam the Door | U | S | shutNow | shutNow | 3/2 | $ (bars) | the door slammed on the loser |
| last_one | Last One In | U | S | runNow | runNow | 1/0 | $ (Fright) | last one in |
| hundred_days | A Hundred Days | R | S, used up | lockOne | lockOne, draw 1 | q/q | $, general removal | a hundred days in a box (LN7, kept as given) |
| prize | Prize Nobody Asked For (renamed) | C | A, used up | prize | prize | 1/0 | A, one move | a prize nobody asked for |
| house | You Won a House! | R | S, used up | prizeAll | prizeAll | 4/3 | sweeper of moves | giving a stranger something absurd |
| double_take | Double Take | U | A | **doubleFright** (its Fright) | scare 3, doubleFright | 1/0 | X Fright | the second look |
| creepy_mask | Creepy Mask | C | A | scare 4, spook | up | 1/1 | X Loud on one | the costume reveal |
| never_seen | Never Seen This Before (renamed) | U | A | **scareByStatuses 5** (statuses and marks on it) | up | 1/1 | R variety (L28) | the variety prize |
| *chain_door* | Chain the Door | C | S | bars 5, +noCut | bars 8, +noCut | q/q | A vs a guard's Cut the Bars | the safety check |
| *there_there* | There, There | C | A | +uncorner, scare 3 | +uncorner, scare 5 | q/q | A vs Cornered | his bedside manner |

The two renames answer ask `T7-name-five` (four words at most on a card's face). Never Seen This Before now counts
six statuses and marks: Cornered, Spooked, Starstruck, a prize, Creeped Out and Special Guest. Its floor is 5 for any
one of them, and the census read it as a dud (+0.08). The cause, as a theory: in a room only Cornered was common, and
a deck does not want things to burst. With Creeped Out and Special Guest in the pool, a deck that holds two status
makers gives it two or three to count.

### 5.2 The Show (18): Hype, cashed by one aimed scare

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| turn_it_up | Turn It Up | C | S | hype 3, **drawByHype 4** (your Hype) | up | 1/1 | M, draws | the host getting louder |
| hype_man | Hype Man | C | S | hype 5 | up | 3/3 | M (big) | the friend who shouts |
| wait_for_it | Wait For It | C | S | hype 2, block 4 | up | q/q | M, P | the pause before the reveal |
| *shout_out* | Shout-Out | C | A | scare 4, hype 2 | scare 6, hype 2 | 1/1 | M that pays now | the shout-out |
| unboxing | The Unboxing | U | A | scare 6, **scareByHype 3** | up | 1/1 | R (aimed) | the reveal |
| crowd_barrier | Crowd Barrier | U | S | bars 6, **barsByHype 2** | up | 1/1 | R (bars) | the crowd at the rope |
| cool_down | Cool Down (changed) | U | S | block 5, **cooldown 3** | block 8, cooldown 3 | q/q | C into Block | the break between takes |
| reaction_shot | Reaction Shot | U | S | **hypeByPanic**, calm | hype 2, hypeByPanic, calm | q/q | M from panic, P | the reaction video |
| *like_sub* | Like and Subscribe | U | P | hype 2, +**fanbase 1** (aimed cards played) | hype 3, +fanbase 1 | 2/1 | M from aimed cards | the sign-off |
| *thumbnail* | Thumbnail Face | U | A | scare 5, +**hypeByStatuses 1** | scare 8, +hypeByStatuses 1 | 1/1 | M from statuses (bridge) | the thumbnail |
| *going_live* | Going Live | U | S | hype 1, +**hypeByNoise 50** (the big noise) | hype 2, +hypeByNoise 50 | q/q | M from noise (bridge) | the live stream |
| *warm_up* | Warm-Up Act | U | S | +**hypeByHand 1** (cards in hand) | hype 2, +hypeByHand 1 | q/q | M from the hand | the opening act |
| go_viral | Go Viral (changed) | R | S | **doubleHype** | hype 2, doubleHype | 4/3 | X Hype | going viral |
| crowd_wild | The Crowd Goes Wild (changed) | R | P | hype 2, wild 2 | hype 3, wild 2 | 1/0 | M on every door | the crowd |
| big_reveal | The Big Reveal (changed) | R | S | scareLoose 4, **reveal 3** | scareLoose 6, reveal 3 | q/q | C into spread Fright | the big reveal |
| megaphone | Megaphone (changed) | R | S | **megaphone**, draw 1 | megaphone, draw 2 | 1/0 | X aimed cards this turn | the host who cannot be quiet |
| *front_row* | The Front Row | R | P | +**hypeBlock 50** (Block half your Hype at each turn's start) | hype 2, +hypeBlock 50 | 2/1 | R into Block, kept | the front row |
| *superfan* | Superfan | R | P | +**hypeScares 1** (each point of Hype gained frightens everything not shut in 1) | hype 2, +hypeScares 1 | 2/1 | C, turns makers into noise | the superfan |

**Changes, with their causes.** Cool Down, The Big Reveal and Megaphone get a floor, because each was a dead place in
a room that ends by turn 2 (section 2, item 1). Megaphone's floor is a card drawn, so it still keeps its place
(LN139). The Crowd Goes Wild pays Hype now and twice per head, because as a power it was played into fights that
ended before a door shut. **Go Viral is no longer used up.** A used-up multiplier is a once-a-fight on the source of
scaling, which the brief rules out. Its price is now Loud 4: it is a big card whose noise lands on the cage, so doubling
Hype late in a turn panics whatever is already in.

**The route.** Its scaler is Hype, read by The Unboxing (aimed), Crowd Barrier (bars) and Megaphone (every aimed card).
Its makers come in five shapes:

- once: Turn It Up, Hype Man, Wait For It, Shout-Out;
- from aimed cards: Like and Subscribe;
- from another count: Reaction Shot (panic), Thumbnail Face (statuses), Going Live (noise), Warm-Up Act (the hand);
- on a door: The Crowd Goes Wild;
- the multiplier: Go Viral.

It has two spenders (Cool Down, The Big Reveal) and two converters that keep the Hype (The Front Row, Superfan).
What the player arranges: makers on the turns the room still hits, then one aimed reader with the bars to hold what
it sends in.

- **Best deck, Act 2 (17)**: the starter less two Surprise!, with Turn It Up ×2, Hype Man, The Unboxing ×2, Crowd
  Barrier, Megaphone, Take Cover and Shout-Out.
- **Act 3 (20)**: add Go Viral, Superfan and Like and Subscribe.
- **How it spikes (L124)**: Turn It Up and Hype Man on turn 1 make Hype 8; with Superfan, that is 8 Fright on the room
  as the Hype comes. Go Viral on turn 2 makes 16, and 8 more Fright on everything. Megaphone and The Unboxing then put
  6 + 48 + 16 = 70 on one thing. Crowd Barrier is 38 bars.
- **Its price (P1)**: every big aimed scare overshoots into panic, and Superfan and Go Viral are noise on the cage, so
  the Show needs its calm (Duck, Reaction Shot) last. Cool Down and The Big Reveal empty it.
- **Late decisions (LN137)**: when to stop making and start spending; spend all on The Big Reveal or keep it for the
  boss; whom the one big scare sends in, and whether the bars are there for it.

### 5.3 The Dread (13): Fright over time (L122)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| *under_bed* | Under the Bed | C | A | +creep 4, scare 2 | +creep 6, scare 2 | q/q | M once | the overnight dare |
| *cold_spot* | Cold Spot | C | S | +creepLoose 2 | +creepLoose 3 | q/q | M spread | the ghost hunt |
| *tap_glass* | Tap on the Glass | C | S | block 5, +creepLoose 1 | block 8, +creepLoose 1 | q/q | P, M spread | the aquarium tunnel |
| *overnight* | Overnight Challenge | U | P | +haunt 1 (each turn's start, every loose thing Creeped Out +1 before it lands) | +haunt 1, +creepLoose 2 | 2/1 | M every turn | surviving a span |
| *watched* | You're Being Watched | U | P | +linger 2 (each aimed card gives its target Creeped Out 2) | +linger 3 | 1/0 | M from aimed cards | the hidden camera |
| *night_terrors* | Night Terrors | U | A | +**doubleCreep** (its Creeped Out) | +creep 2, +doubleCreep | q/q | X | the sleepover |
| *flicker* | Lights Flicker | U | S | +**tickNow 100** (every loose thing takes its Creeped Out now) | +tickNow 150 | 1/1 | $ spread | the haunted house tour |
| *boo* | Boo! | U | A | scare 4, +**scareByCreep 200** (twice its Creeped Out) | scare 6, +scareByCreep 200 | 2/2 | $ aimed | the jump out |
| *ghost_story* | Ghost Story | U | S | +**creepByFright 50** (every loose thing Creeped Out half its Fright) | +creepByFright 75 | q/q | C Fright into Dread | the campfire story |
| *monster_vents* | Monster in the Vents | U | A | +creep 3, spook | +creep 5, spook | 1/1 | M, bridge to the Volume | the vent crawl |
| *under_covers* | Under the Covers | U | S | +**blockByCreep 50** (Block half the Creeped Out on every loose thing) | +blockByCreep 75 | q/q | R into Block, keeps it | the blanket fort |
| *contagious* | Contagious | R | P | +contagion 100 (a thing with Creeped Out that runs in gives every loose thing its Creeped Out) | +contagion 100 | 1/0 | M on a run-in, the spike | the chain reaction |
| *nightmare_fuel* | Nightmare Fuel | R | P | +**tickOnDoor 100** (each door that shuts makes every loose thing take its Creeped Out) | +tickOnDoor 100, +creepLoose 2 | 2/1 | $ on every door | the late-night marathon |

**The route.** Its scaler is Creeped Out, and the readers are Boo!, Lights Flicker, Under the Covers and Nightmare
Fuel. The tick itself is the payoff the reference's poison is.

- Makers come in five shapes, as poison's do: once (Under the Bed, Monster in the Vents), spread (Cold Spot, Tap on
  the Glass), every turn (Overnight Challenge), from aimed cards (You're Being Watched), and on a run-in (Contagious).
- The multiplier is Night Terrors.
- The converter is Ghost Story: Fright now becomes Fright every turn, so a Volume hand turns into a Dread.
- The player times two cash-ins: Lights Flicker and Boo!.
- Its trophies change which maker is best (section 6): Creepy Doll, Bedtime Story, Torch Under the Chin, Night Light,
  Haunted Camera.

What the player arranges: stacks on the things the room's hits come from, a turn of Block while the tick works, bars
in the hand for the turn it runs them in, and a cash-in for the boss before his count runs away.

- **Best deck, Act 2 (17)**: the starter less two Surprise!, with Under the Bed ×2, Cold Spot, Overnight Challenge,
  Night Terrors, Lights Flicker, Boo!, Take Cover and Steel Bars.
- **Act 3 (20)**: add Contagious, You're Being Watched and Nightmare Fuel.
- **How it spikes**: two Under the Bed put 8 on the boss on turn 1. Overnight Challenge and the tick make it 9 at turn
  2, and Night Terrors 18. Lights Flicker lands 18 now and the next turn's start lands 19. With Contagious, the
  room's first run-in hands its whole stack to everything still loose, and the room runs in at the next turn's start.
- **Its price (P1)**: the room comes in when the tick says. A tick that runs a thing in past its nerve is panic before
  his hand is drawn, so the Dread holds bars and Duck. It is slow: the things hit him every turn the tick works, so it
  pays health in rooms where a Volume hand ends the fight in one turn. A burst keeps the stack, so a thing that gets
  out runs straight back in at the next turn's start, and the cage must be ready for it.
- **No fight he cannot leave (LN154)**: the tick runs things in only at his turn's start. He then has a whole hand to
  put up quiet bars (Put Up Bars is kept), Duck calms the panic, and the door can be held. No tick undoes his work.
- **Late decisions**: whom to stack (the hitter or the boss); whether to cash now or let it land; whether to shut a
  door before or after Nightmare Fuel's tick.

### 5.4 The Crowd (13): the whole room in one door (LN256)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| bump | Bump in the Night | C | S | scareLoose 3 | up | q/q | M spread | the overnight challenge |
| *plus_one* | Plus One | C | A | scare 5, +guest (Special Guest) | scare 8, +guest | 1/1 | X heads | bring a friend for the prize |
| lean_in_hard | Lean In Hard (changed) | C | S | bars 6, +**blockByHeads 2** (things in the cage) | bars 9, +blockByHeads 2 | q/q | R into Block | |
| head_count | Head Count | U | S | **drawByHeads 1** | up | q/q | R draw | counting very high |
| squeeze_in | Squeeze In | U | S, used up | **barsByPush 100** (the push in the cage) | up | q/q | R, pays the crowd's bill | how many fit in one cell |
| mixed_company | Mixed Company | U | S | **barsByClasses 5** | up | q/q | R variety (L28) | ages in a row |
| peer_pressure | Peer Pressure (changed) | U | S | +**scareLooseByPush 50** (every loose thing half the push in the cage) | +scareLooseByPush 75 | q/q | C push into spread Fright | peer pressure |
| *group_photo* | Group Photo | U | S | +**hypeByHeads 2** | +hypeByHeads 3 | 1/1 | bridge to the Show | the group photo |
| *bring_friend* | Bring a Friend | U | A | scare 5, +scareClass 5 (every other loose thing of its class) | scare 8, +scareClass 8 | 1/1 | M by class (against Mixed Bag) | bring a friend |
| pile_in | Everybody Back In | R | P | echo 25 | echo 35 | 1/0 | M on a run-in, the chain | his own shout |
| *conga_line* | Conga Line | R | S | +runAll (every loose thing at half its nerve or more runs in now) | +runAll | 2/1 | $ sweeper of the room | last one in, for everyone |
| *packed_house* | Packed House | R | S | +**barsByHeads 4**, shutNow | +barsByHeads 6, shutNow | 3/3 | $ the crowd's door | the sold-out room |
| *help_me_out* | Help Me Out | R | P | +barsOnRun 50 (each thing that runs in puts up bars half its push) | +barsOnRun 75 | 2/1 | P, the crowd pays its bill | the helper brought in |

**Changes, with their causes.** Peer Pressure aimed half the push at one thing. By the time a cage holds push, the
thing worth aiming at is usually in it too, so the census read it at +0.05 (theory 3 of section 2). It now spreads,
which is the crowd's own shape. Lean In Hard was Lean on It's structure; it now reads the crowd for its Block.

**The route.** The crowd's scaler is the run-in chain: Everybody Back In frightens every loose thing a quarter of each
runner's nerve, so one run-in runs the next in.

- Makers: spread (Bump in the Night, Hello's better face, Cold Spot) and by class (Bring a Friend).
- The multiplier on heads is Special Guest (Plus One, Collector's Shelf).
- Readers that pay the crowd's own bill: Squeeze In, Packed House and Help Me Out, so the fuel is no longer only the
  bill (theory 3). Readers in other coin: Head Count (cards), Lean In Hard (Block), Group Photo (Hype).
- The cash-ins are a door on many: prize money by the square of the heads, the dares' bets, and Mixed Bag.

What the player arranges: the room to half its nerve together, one runner to start the chain, then bars that read the
crowd.

- **Best deck, Act 2 (17)**: the starter less two Surprise!, with Everybody Back In, Bump in the Night ×2, Plus One,
  Squeeze In, Head Count, Lean In Hard, Last One In and Steel Bars.
- **Act 3 (20)**: add Help Me Out, Packed House and Conga Line.
- **How it spikes**: an Act 3 room of five. Two Bump in the Night and Hello put each thing at 8. Last One In runs the
  Rat Swarm in, and its echo, a quarter of 32, runs the moths in, whose echoes run the guard. With Help Me Out that is
  half the room's push in bars already. Packed House puts up 4 a head, Plus One's guest counted twice, and shuts the
  door: one cell of six heads, 36 in prize money.
- **Its price (P1)**: one set of bars for the whole room, and the whole room bursting at once if they fail, five
  Cornered things together. Squeeze In is used up.
- **Late decisions**: whether the chain is safe to start before the bars are up; whether to split a room into two
  doors (safer) or one (the square pays more); which thing is the guest.

### 5.5 The Volume (12): the big noise, spread on the room (ask T5-second-route)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| encore | Encore | C | S | draw 1 | draw 1 | 3/5 | M (big), draws | the encore |
| *soundcheck* | Soundcheck | C | S | bars 5 | bars 8 | 3/3 | M (big) that holds its own noise | the soundcheck |
| *fire_alarm* | Fire Alarm | C | S | block 5 | block 8 | 4/4 | M (big), P | everyone out of the building |
| air_horn | Air Horn | U | S | scareLoose 3, **scareByNoise 4** (the big noise this turn) | up | q/q | R spread | the air horn |
| wall_of_sound | Wall of Sound | U | S | bars 6, **barsByNoise 3** | up | q/q | R bars | the wall of speakers |
| louder | Louder! | U | S | louder | louder, draw 1 | 1/0 | X this turn | "louder!" |
| *stage_dive* | Stage Dive | U | A | scare 4, +**aimByNoise 3** | scare 6, +aimByNoise 4 | q/q | R aimed, for a boss | the stage dive |
| *feedback* | Feedback | U | S | +**panicOut 100** (every loose thing takes the panic in the cage; then the cage is calmed) | +panicOut 150 | q/q | C the route's own cost into Fright, P | the screech of the speakers |
| *ringing_ears* | Ringing Ears | U | S | +**creepLooseByNoise 34** (every loose thing Creeped Out a third of the big noise) | +creepLooseByNoise 50 | q/q | bridge to the Dread | the morning after |
| make_noise | Make Some Noise! (changed) | R | P | amp | amp | 3/4 | X every big Loud for the fight | "make some noise!" |
| *mic_drop* | Mic Drop | R | S | +hush (this card's noise skips the cage) | +hush | 6/8 | M (big) with no panic, P | the mic drop |
| *speaker_tower* | Speaker Tower | R | P | +**ampBars 100** (each card of Loud 3 or more puts up bars equal to its Loud as it lands) | +ampBars 150 | 2/1 | C noise into bars, every card | the speaker stack |

**Changes, with their causes.** Make Some Noise! is Loud 3: it is a big card itself, so the turn it is played is not
a dead place (the census read it at +0.06). The new readers are the ask's mend. The ask's theory is that the big cards
frighten the room into a cage its bars already hold, so the readers have nothing loose and no bars to add. Feedback,
Stage Dive, Speaker Tower and Mic Drop each pay after the room is in: Fright on the stragglers, Fright on a boss who
is not in, bars as each big card lands, and noise that does not panic the cage.

**The route.** Its scaler is the big noise, read by Air Horn (spread), Wall of Sound (bars), Stage Dive (aimed),
Going Live (Hype) and Ringing Ears (Dread).

- Makers: every card of Loud 3 or more, of which the pool holds 13 kinds (Jump Scare, Lights Out, Encore, Soundcheck,
  Fire Alarm, Hype Man, Go Viral, Slam the Door, You Won a House!, I Bet I Can, Packed House, Mic Drop, Make Some
  Noise!), and Hello's better face. They are the bearers, as Exhaust's are.
- Multipliers: Louder! (a turn) and Make Some Noise! (the fight).
- The converter is Feedback. Protection is Mic Drop and Earplugs.

What the player arranges: two or three big cards in one hand, the reader after them, and the bars or the calm last.

- **Best deck, Act 2 (17)**: the starter less two Surprise!, with Encore ×2, Jump Scare, Lights Out, Wall of Sound
  ×2, Air Horn, Feedback and Take Cover.
- **Act 3 (20)**: add Make Some Noise!, Speaker Tower and Stage Dive.
- **How it spikes**: with Make Some Noise! down, Lights Out, Encore and Jump Scare land 10, 6 and 6: big noise 22. Air
  Horn puts 91 on everything loose. Wall of Sound is 72 bars, and Speaker Tower adds 22 more as the cards land. Stage
  Dive puts 70 on a boss.
- **Its price (P1)**: all of that noise is panic on whatever is already in. A hand of noise with no bars reader is a
  burst or a dear door, and a wrong order costs more here than in any route.
- **Late decisions**: which big card goes before the run-in and which after; Feedback or Duck for the panic; whether
  the room or the boss gets the noise.

### 5.6 The Build (14): bars banked past a door, then spent (LN256)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| *measure* | Measure Twice | C | S | bars 5, +spareTurn (this turn, a door takes only the bars it needs) | bars 8, +spareTurn | q/q | P, the bank's way in | the build before the challenge |
| double_up | Double Up | U | S | **double** (your bars) | bars 3, double | q/q | X | double or nothing |
| rattle | Rattle the Bars | U | S | **rattle 50** (half your bars down, as Fright on every loose thing) | rattle 75 | q/q | C spread | showing them the cage |
| behind | Behind the Bars | U | S | **behind 50** (half your bars down, as Block) | behind 75 | q/q | C into Block | the safe room |
| check_locks | Check the Locks | U | S | **drawByBars 8** | drawByBars 6 | q/q | R draw | the safety check |
| scaffolding | Scaffolding (now uncommon) | U | P | scaffold, bars 4 | scaffold, bars 6 | q/q | P, the bank | the build montage |
| *look_touch* | Look, Don't Touch | U | A | +**scareByBars 50** (half your bars; the bars stay) | +scareByBars 75 | 1/1 | R aimed | the glass case |
| *practice_run* | Practice Run | U | S | +barsByLoosePush 100 (bars equal to the push of the hardest pusher still loose) | +barsByLoosePush 150 | q/q | M bars ahead of a big thing | the practice run |
| *brace* | Brace Yourself | U | S | block 6, +cheapHold 1 (this turn a held door costs 1 a bar) | block 9, +cheapHold 1 | q/q | P | the stunt |
| *not_you* | Not You | U | S | +releaseOne (the least pusher in the cage goes back out at half its nerve, not Cornered), bars 4 | +releaseOne, bars 6 | q/q | P, makes a cage fit | the elimination |
| *worlds_biggest* | World's Biggest Cage | R | S, used up | +barsByRoomPush 200 (bars twice the push of every thing on the board) | +barsByRoomPush 300 | q/q | M bars for a boss | the largest thing |
| *cage_match* | Cage Match | R | A | +**aimRattle 100** (every bar down, as Fright on it) | +aimRattle 150 | q/q | C aimed, the boss's | many fight for one prize |
| *escape_room* | Escape Room | R | S | +**drawBySpentBars 5** (every bar down; a card for every 5) | +drawBySpentBars 4 | q/q | C into cards | the timed room |
| *final_round* | Final Round | R | S | +holdNow (the door shuts now on everything in the cage, whatever the bars, at the door's price for each bar short) | +holdNow, block 5 | 1/0 | $ mid-turn held door | the final round |

**Scaffolding moves to uncommon**, because it is the bank's door in: a route whose one enabler is rare is a route a
run rarely reaches. Measure Twice is a one-turn bank at common.

**The route.** The bank grows (Steel Bars, Cardboard Box, Lean on It, Soundcheck, Practice Run, World's Biggest Cage,
Crowd Barrier, Wall of Sound) and is kept past a door (Scaffolding, Measure Twice, The Old Padlock, Spare Bars, Folding
Chairs, Bottomless Cage). It is doubled (Double Up) and spent. The three spenders are Rattle the Bars (spread Fright),
Cage Match (aimed Fright) and Escape Room (cards). Two readers leave the bars standing: Look, Don't Touch and Check the
Locks. Each divides by 2 or more, so the starter's 18 bars buy one plain card's worth (LN297).

- **Best deck, Act 2 (17)**: the starter less two Surprise!, with Scaffolding, Steel Bars ×2, Double Up, Rattle the
  Bars, Measure Twice, Take Cover, Found You! and Check the Locks.
- **Act 3 (20)**: add Cage Match, Look, Don't Touch and Behind the Bars.
- **How it spikes**: Scaffolding, two Steel Bars and Put Up Bars stand 30 on turn 1. Double Up makes 60 on turn 2.
  Rattle the Bars puts 30 on every loose thing and leaves 30 standing to hold them. At a boss, Cage Match puts 60 on
  him at once.
- **Its price (P1)**: a turn of building is a turn of the room's hits. A spender leaves the cage bare for what it
  sends in, and Cage Match takes every bar. Scaffolding is a turn-1 place that frightens nothing.
- **Late decisions**: bank or spend this turn; spread (Rattle) or aimed (Cage Match); how many bars to leave standing
  for what the spend runs in.

### 5.7 Dares (6): the risk module's cards (B1.4)

Each is used up (section 6 of the synthesis): a strong card with a bet on the next door's heads.

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| last_to_leave | Last to Leave (changed) | C | S, used up | dared, bet 2, bars 12 | dared, bet 2, bars 18 | q/q | bars, risk | last to leave wins |
| *dont_let_go* | Don't Let Go | C | S, used up | dared, bet 2, block 10 | dared, bet 2, block 15 | q/q | Block, risk | hands on the prize |
| bet_i_can | I Bet I Can | U | S, used up | dared, bet 3, bars 8 | dared, bet 3, bars 12 | 4/4 | bars (big), risk | "I bet I can" |
| double_dare | Double Dare | U | S, used up | dared, bet 2, hype 4 | dared, bet 2, hype 6 | 2/2 | Hype, risk | the double dare |
| *winner_takes* | Winner Takes All | U | S, used up | dared, bet 3, +creepLoose 3 | dared, bet 3, +creepLoose 5 | 1/1 | Dread, risk | many fight for one prize |
| *triple_dog* | Triple Dog Dare | R | S, used up | dared, bet 4, draw 3 | dared, bet 4, draw 4 | 2/2 | cards, a big risk | the triple dog dare |

Each dare card leads with its bet, so its words open "Dare:" and never as a plain card's (B5.29-look-alike): Last to
Leave opened "Bars 10" as Steel Bars does and leaves where Steel Bars stays. Its bars rise to 12 so the two differ in
number too.

A dare card sits above the curve of its place, because its bet is a price: Don't Let Go gives more Block than Take Cover,
and Triple Dog Dare draws three for nothing but a bet on four heads, which the Crowd can make.

### 5.8 Variety (1): pays for mixing (L28)

| Key | Name | R | Kind | Base face | Better face | Loud | Role | Format |
|---|---|---|---|---|---|---|---|---|
| *trick_or_treat* | Trick or Treat | R | S | +spookLoose, +starLoose 1, +creepLoose 2 | +spookLoose, +starLoose 2, +creepLoose 3 | 2/1 | status maker, for Never Seen This Before and Thumbnail Face | the door-to-door giveaway |

Variety is paid by Never Seen This Before (statuses on one thing), Thumbnail Face (Hype by them), Prop Box (aimed
cards by them), Mixed Company and Mixed Bag (classes in a cell), and pulled against by Bring a Friend (one class).

### 5.9 The pool by rarity and group

| Group | Common | Uncommon | Rare | All |
|---|---|---|---|---|
| Plain | 11 | 2 | 0 | 13 |
| The cage's own | 4 | 4 | 2 | 10 |
| The Show | 4 | 8 | 6 | 18 |
| The Dread | 3 | 8 | 2 | 13 |
| The Crowd | 3 | 6 | 4 | 13 |
| The Volume | 3 | 6 | 3 | 12 |
| The Build | 1 | 9 | 4 | 14 |
| Dares | 2 | 3 | 1 | 6 |
| Variety | 0 | 0 | 1 | 1 |
| **All** | **31** | **46** | **23** | **100** |

That is about the reference's mix (the reference's first character: 20, 36 and 16 of 72 reward cards: 28%, 50%, 22%; here
31%, 46%, 23%). With the pool-seen reading's offers (one act: 16.2 commons, 9.4 uncommons and 1.5 rares shown;
`run/lab/pool-seen.md`), 31 commons show a given common in about 41% of acts. On the same draw rate, 46 uncommons show
a given one in about 19% of acts and 23 rares in about 6%. Over three acts that is about 47% and 18% (LN233, LN332,
LN334, LN333): a player cannot count on any one card. The commons are what a run sees often, as the reference's are.

**What is kept from the probe pack.** All 49 of its finds are in the pool. Eleven are changed, each at a cause named in
its group's notes: Found You!, Cool Down, Go Viral, The Crowd Goes Wild, The Big Reveal, Megaphone, Make Some Noise!,
Peer Pressure, Lean In Hard, Never Seen This Before and Last to Leave. Two are renamed, and Scaffolding moves a rarity. 51 kinds are
new.
Every card the T5 and A2 readings named as a dud or a weak take is either given a floor or changed at its cause; none
is cut.

## 6. Trophies: 56

A trophy's act is read by the cage or the dare at a named point (`trophiesOf`, types.ts `TrophyKey`), as the fifteen
are now. Where core's own passives say it (`encounterStart`, `caseClosed`, `drawPerTurn`, `economy`), the row says so
and needs no module change. "Hook" names where the module reads it. A new key needs its words in `relics.ts` and a
`TrophyKey`. Section 10 lists each new point.

**Nan's opening things (10; LN125, LN364).** The run's first choice offers three, each from a different lean, drawn
from these ten. They stand in the pool beside the rest at their rarity, so the same three are no longer shown every
run. The opening is one of three, so every one may be mostly upside (LN325).

| Key | Name | R | Lean | What it does | Hook |
|---|---|---|---|---|---|
| biscuit | The Biscuit Tin | C | Show | start each fight at Hype 3 | init, as built |
| *applause* | Applause Sign | C | Show | the first time Hype rises each fight, it rises 3 more | addHype |
| popper | Party Popper | C | Volume | the first card of Loud 3 or more each turn draws a card | noise, as built |
| *boombox* | Old Boombox | C | Volume | each fight's first turn starts with the big noise at 4 | turnStart |
| *creepy_doll* | Creepy Doll | C | Dread | each fight starts with every thing Creeped Out 2 | init |
| *torch* | Torch Under the Chin | U | Dread | the first card you aim each fight gives its target Creeped Out 5 | aimed |
| *name_tags* | Name Tags | C | Crowd | the first thing to run in each fight is a Special Guest | runIn |
| *folding_chairs* | Folding Chairs | U | Crowd | a door that shuts on two heads or more leaves 4 bars standing in the new cage | door |
| padlock | The Old Padlock | U | Build | the first door each fight takes only the bars it needs | door, as built |
| *toolbox* | Toolbox | C | Build | each fight starts with 6 bars | init |

**Common (18): the opening's seven, and the eleven below (three as built, eight new).**

| Key | Name | What it does | Hook |
|---|---|---|---|
| chalk | The Stick of Chalk | as built | door |
| ring_light | Ring Light | as built | door |
| stunt_mat | Stunt Mat | as built | dare |
| *bedtime* | Bedtime Story | each time you give Creeped Out, give 1 more | the creep operations |
| *glow_stick* | Glow Stick | each thing a burst lets out is Creeped Out 3 | burst |
| *gaffer* | Gaffer Tape | the first cut each fight takes no bars | enemyOp `cut` |
| *clipboard* | Clipboard | draw 2 more on each fight's first turn | core `encounterStart` draw 2 |
| *snack_bag* | Snack Bag | heal 4 after each fight | core `caseClosed` heal 4 |
| *streamers* | Streamers | a cell of three heads or more pays 4 more prize money | run.close |
| *foam_finger* | Foam Finger | Hype +1 each time a thing runs in | runIn |
| *sweatband* | Sweatband | Block 4 at the start of each fight | core `encounterStart` block 4 |

**Uncommon (17): the opening's three, and fourteen more.** As built: indoor, bullhorn, spare_key, padded, confetti,
pleaser, double. New:

| Key | Name | What it does | Hook |
|---|---|---|---|
| *whistle* | Whistle | the first card of Loud 3 or more each turn also puts up 3 bars | noise |
| *laugh_track* | Laugh Track | each time the cage is calmed, Hype +1 for every 2 panic it took off | calm |
| *velvet_rope* | Velvet Rope | a Special Guest pushes half | pushOf |
| *prop_box* | Prop Box | an aimed card frightens its target 2 more for each status and mark on it | aimed |
| *tally_counter* | Tally Counter | each card a card draws you frightens every loose thing 1 | draw |
| *scare_cam* | Scare Cam | each thing that runs in past its nerve gives Hype +1 | runIn |
| *lucky_coin* | Lucky Coin | a lost dare's forfeit is halved | dare `turnStart` |

**Rare (11).** As built: earplugs, mixed_bag. New:

| Key | Name | What it does | Hook |
|---|---|---|---|
| *night_light* | Night Light | Creeped Out landing at your turn's start makes no panic: what lands past the nerve is lost | turnStart (L21: lifts the Dread's own cost) |
| *trophy_case* | Trophy Case | each fight starts with Hype equal to the heads of the biggest cell on your block | init, reads `run.mech.cage.cells` (gives the block a job: ask T5-block-job) |
| *second_camera* | Second Camera | the first card each turn that reads Hype reads twice your Hype | the Hype readers |
| *subwoofer* | Subwoofer | half the big noise of a turn carries into the next | turnStart (L21: lifts the noise's one-turn limit) |
| *collector_shelf* | Collector's Shelf | a Special Guest counts as three heads | the head counts |
| *blackout* | Blackout Curtains | Creeped Out lands twice on a Spooked thing | turnStart |
| *hard_hat* | Hard Hat | the first 3 bars short each turn cost nothing to hold | holdPrice |
| *echo_pedal* | Echo Pedal | the first card of Loud 3 or more each turn counts twice in the big noise | noise |
| *reading_glasses* | Reading Glasses | Ruth reads four cards their pages at a Rest room, not three | core `economy` studyUpgrades +1 |

**Boss (8; ask G2-boss-trophies).** After the bosses of Acts 1 and 2, three of these are offered and he may take one
or none (`leaveRelics: "any"`). Each lifts a limit of the cage (L21) or doubles a route's lever, and carries its own
steep price (P1). A hard fight stands in front of each (LN325).

| Key | Name | What it does | Its price |
|---|---|---|---|
| *bottomless* | Bottomless Cage | every door takes only the bars it needs | a short door can never be held: it bursts |
| *sixth_sense* | Sixth Sense | draw 6 cards a turn (core `drawPerTurn` +1) | his first card each turn is Loud 2 more |
| *golden_mic* | Golden Mic | spending Hype spends half of it | every Block card gives 2 less Block |
| *stadium* | Stadium Speakers | every card of Loud 3 or more counts twice, as under Make Some Noise!, from the first turn | Duck and Hold Still no longer calm the cage |
| *haunted_camera* | Haunted Camera | Creeped Out lands again each time a door shuts | a thing with Creeped Out hits 2 harder |
| *clown_car* | Clown Car | things push a quarter less in the cage | a burst leaves each thing Cornered twice |
| *bookmark* | Ruth's Bookmark | every card offered to him is at its better face | each offer holds one card fewer (core `economy` offerSize −1) |
| *go_button* | The Go Button | a won dare pays three times | a lost dare's forfeit is doubled |

**Nan's shelf only (2).** Sold at the hatch, never dropped:

| Key | Name | What it does | Hook |
|---|---|---|---|
| *knitting* | Knitting Basket | Nan takes a card out for half her price | the run's economy (a new field) |
| *tea_cosy* | Tea Cosy | sleeping at a Rest room heals 15 more | the run's rest |

**Total**: 18 common, 17 uncommon, 11 rare, 8 boss and 2 shop, which is 56 (`content.counts`: 50 to 60).

**What trophies act on each count.** Hype: 11. Fright and Loud: 12. Bars and the door: 13. Creeped Out: 7. Special
Guest: 3. Dares: 5. Each count has at least 3, and each has one that makes or pays it among the opening ten (the share
note's floors, section 8 of `docs/yard/research/reference-mechanic-share.md`).

## 7. Systems that multiply, routes, and the share (L9, L122, B5.24-routes, LN177)

**Five routes, each fed by its own partners.** Two routes that need the same partners are one route. These five do
not share partners:

| Route | Scaler (its count) | Partners the player arranges | Largest Fright channel | Fed by the starter alone? |
|---|---|---|---|---|
| The Show | Hype | Hype makers | one aimed scare | no: the starter makes no Hype |
| The Volume | the big noise | cards of Loud 3 or more | spread noise on the room | no: the starter's loudest is 2 |
| The Dread | Creeped Out | Creeped Out makers | Fright at every turn's start | no: the starter makes none |
| The Crowd | the run-in chain, heads in the cage | spread scares to half the nerve, a runner, crowd bars | one runner's echo on the rest | no: needs Everybody Back In and the spread |
| The Build | your bars, past a door | bar makers and a bank (Scaffolding, Measure Twice) | bars turned to Fright | no: 18 bars a cycle, divided by 2 or more |

Bridges join routes without making them one: Going Live and Ringing Ears (noise into Hype and Dread), Ghost Story
(Fright into Dread), Group Photo (heads into Hype), Monster in the Vents (Dread into the Volume through Spooked),
Thumbnail Face (statuses into Hype). A bridge is how a run that found half of two routes still finishes one (LN256).

**Two winning builds whose largest channel differs** (the brief): the Show's deck of 5.2, whose largest channel is
one aimed scare (The Unboxing under Megaphone), and the Dread's deck of 5.3, whose largest channel is the tick at
every turn's start. The Volume's deck of 5.5 is a third: spread noise.

**Multipliers that do not name the stat.** Some multiply a count without naming it. Spooked (every Loud twice on a
thing) multiplies every route's noise. Louder! and Make Some Noise! double the Loud number itself. Special Guest
multiplies heads for prize money, dares and every heads reader. Everybody Back In and Contagious multiply a run-in into
more run-ins. Second Camera reads the Hype twice. Prop Box adds to every aimed card per status. Each multiplies another
route's numbers without naming them (LN238: most synergies are named on no card).

**Each growth system multiplies the others** (plan `growth`):

- The deck holds the makers and readers.
- Ruth's pages raise a maker's first number, and every reader after it reads the larger count.
- Trophies change which maker is best (Bedtime Story makes the many small Creeped Out makers best; Torch Under the Chin
  makes Under the Bed's single stack best).
- The block pays the square of heads, which Special Guest and the Crowd raise. That money buys the next scaler at
  Nan's, and Trophy Case turns the block back into Hype.

**Every action of the cage is rewarded by cards or trophies** (the brief's "mechanic in the pool"):

| Action | Rewarded by |
|---|---|
| a door that shuts | Ring Light, The Crowd Goes Wild, The Stick of Chalk, Nightmare Fuel, Folding Chairs, Haunted Camera, prize money |
| a held door | Spare Key, Hard Hat, Brace Yourself, Final Round |
| a burst | Glow Stick, Never Seen This Before (Cornered), and it is answered by There, There, The Padded Cage |
| an aimed card | Like and Subscribe, You're Being Watched, Torch Under the Chin, Prop Box, Megaphone |
| a loud card | the Volume (5.5), Superfan, Spooked |
| a calm | Reaction Shot, Feedback, Laugh Track |
| a run-in | Everybody Back In, Contagious, Help Me Out, Foam Finger, Scare Cam, Name Tags |
| a door mid-turn | Slam the Door, Packed House, Final Round, A Hundred Days |
| a dare | Crowd Pleaser, Double or Nothing, The Go Button, Lucky Coin, Stunt Mat |

**The share** (LN177, LN189), counted by the share note's roles on 104 kinds (the starter's 4 and the 100). Strict
means it makes the count or is paid by it. Wide adds the cards that bear its price or are plainly stronger with it. A3
counts it again on the built pool with the engine's probes (`content.core-share`).

| Core mechanic | Strict | Wide | Trophies acting, of 56 | The floor (strict / wide / trophies) |
|---|---|---|---|---|
| The cage: Fright (Creeped Out among it) | 46 (44%) | about 72 (69%): every Loud bearer | 19 | 6.7% / 12% / 3 |
| The cage: bars and the door | 32 (31%) | about 40 (38%): calm, holds and A Hundred Days | 13 | 6.7% / 12% / 3 |
| The show: Hype | 20 (19%) | 23 (22%): Superfan's noise, the Hype dares | 11 | 6.7% / 12% / 3 |
| Creeped Out alone, as its own count | 17 (16%) | 19 (18%) | 7 | 6.7% / 12% / 3 |

Every share clears the floor, and LN176's ask is met in parts, not by share alone. The pen (the cage and its door)
gets 9 new cards. The bars get 14 new. Fright gets an every-turn shape it lacked. Hype gets four makers from other
counts and two converters that keep it. The block gets a job through Trophy Case (ask T5-block-job). The days on a
door stay a record: a card that read them would be a lasting count that grows by itself as rows are climbed
(B5.24-routes), so section 13 leaves them open.

## 8. Power with a price (P1, LN139, LN141), and no cap

| Spike | What it multiplies | Its own price | Strong when ahead, a risk when behind because |
|---|---|---|---|
| Go Viral (not used up) | Hype, each time it comes round | Loud 4 on the cage | late in a turn it panics a full cage; early it is a dead place before the makers |
| Superfan | every Hype gained, as noise | its noise reaches the cage | the Show's turn order must put the makers before any run-in |
| Contagious | a run-in's Creeped Out, onto the room | the room comes in at the next turn's start, all at once | with bars in hand it is a cleared room; without, a burst of the whole room |
| Make Some Noise!, Speaker Tower | every big Loud | every point is panic on the cage | Speaker Tower's bars come only as the noise lands, after the panic |
| Everybody Back In, Help Me Out | one runner into the room | one set of bars for the whole room | half the push is paid; the other half is a hold at 2 a bar or a burst of everything |
| Scaffolding, Double Up | the bank | a turn of building is a turn of hits; Cage Match takes every bar | a bank stood with nothing frightened is health lost for nothing |
| A dare card | a strong card above its place's curve | its forfeit, 7 and more, raised by each open dare | a Crowd deck makes the heads; a deck that cannot loses the forfeit |
| Boss trophies | a limit of the cage lifted | each names its price (section 6) | Bottomless Cage can never hold a door, so a short cage always bursts |

**No cap for safety.** No card or trophy switches its growth off above a size. No source of scaling is once a fight:
Go Viral, Night Terrors, Double Up, Double Take and Louder! all come round again. The once-a-fight trophies that stay
(The Old Padlock, The Padded Cage, Stunt Mat, Gaffer Tape, Torch Under the Chin, Name Tags, Applause Sign) each act on a
limit or an opening, never on a count that grows. No small flat number stands where its peers scale: each count's
readers all scale. The plays-a-turn rule (promise 12, no card played twice in a turn) is the only stop for loops.

**LN141, defense that is also offense.** Four cards turn one count into Block or bars while the count stays: The
Front Row (Hype), Under the Covers (Creeped Out), Lean In Hard (heads) and Speaker Tower (noise into bars). Each pays
twice for one count, so each is priced where it holds a place: three are powers or rares (a place used up for the
fight), and Lean In Hard's Block is 2 a head beside its own bars. Section 12 flags each for the tuning rounds to
measure.

## 9. Answers priced low, and offers that exceed what can be taken

With no energy, a card's price is its rarity, its Loud and whether it is used up. Cheaper means common, quiet and
kept in the deck.

| Kind | Cards | Price |
|---|---|---|
| Counterplay to one trick | Chain the Door (a guard's Cut the Bars), There, There (Cornered), any aimed card (Hiding; SCP-3125's forgetting), Duck and Hold Still (panic), Selfie (a big hitter's next hits), Gaffer Tape | common, quiet, kept |
| General removal | Last One In, Slam the Door, Final Round, A Hundred Days, Prize Nobody Asked For, Cage Match | uncommon or rare; used up for the move-taker and A Hundred Days; Final Round costs health |
| Sweepers | You Won a House! (every move), Conga Line (every half-frightened thing in), The Big Reveal (spends all Hype), Lights Flicker on a stacked room | rare, loud, used up or spending |

**Offers by act.** Each fight but the boss offers three cards, of which one may be taken. A Hard room offers its
cards and a trophy. A Stores room offers two trophies and one may be taken. The boss offers three boss trophies, and
Nan's hatch sells cards and two shelf trophies. With the map of synthesis 12.6 (eleven rows, about nine fights an act
on a route), an act shows about 27 cards and lets him take 9 at most, and it shows 5 to 7 trophies and lets him take
3 or 4. Offers exceed what can be taken about three to one, act by act. LN324 holds: a deck that takes all 9 is
nearly twice the starter's size, and the census's own reading is that taking everything loses (`offers.judged`).

## 10. What the engine cannot express yet, with the operation each needs

None of these is written. Each is the cage's own `{ op: "mech", id: "cage", ev, n }` with its meaning, in
`mechanics/types.ts` `CageCardEv`, unless it says otherwise. Aimed ones join `AIMED_EVS`, and powers join `POWER_EVS`
and `Powers`.

**N1 to N9, Creeped Out (the cage's mark, with a number).**

- State: `CageState.creep: Record<uid, number>`. `forget` clears it on a door. A burst keeps it.
- The tick: at `hooks.turnStart`, after the Counted count and before core draws, `haunt` adds first. Then every loose
  thing is frightened by its Creeped Out (`frighten`, the source "the dread"), then `runIn`. Night Light drops what
  lands past the nerve; Blackout Curtains doubles it on a Spooked thing.
- A `CountDef` "Creeped Out" (the cage, "the cage" mechanic), with the sentence of section 3.
- The words: `creep` (aimed, +n; Bedtime Story +1), `creepLoose` (+n on every loose thing), `haunt` (power, +n on
  every loose thing at each turn's start), `linger` (power, each aimed card +n on its target), `doubleCreep` (aimed),
  `tickNow` (n percent of each loose thing's Creeped Out as Fright, now), `scareByCreep` (aimed, n percent of its
  Creeped Out), `creepByFright` (every loose thing +n percent of its own Fright), `creepLooseByNoise` (n percent of the
  big noise), `blockByCreep` (Block n percent of the room's Creeped Out), `contagion` (power: a runner with Creeped Out
  gives every loose thing n percent of it), `tickOnDoor` (power: each door makes every loose thing take n percent of
  its Creeped Out).
- Promise 3 says a thing runs in "after the card that did it". With the tick it also runs in at his turn's start. The
  promise's words gain "or at the start of his turn, when Creeped Out lands". No other promise moves: the tick is
  Fright (promise 1), it counts no turns and ends at a cage (promise 25), and nothing is in the cage during their turn
  (promise 9).

**N10, Special Guest (a mark).** `CageState.guests: number[]`, cleared by `forget`. A door's head count (its
`TurnMark.heads`, the cell's `heads`, prize money's square) and every reader of things in the cage
(`drawByHeads`, `blockByHeads`, `hypeByHeads`, `barsByHeads`) count a guest as two, or three under Collector's
Shelf. `guest` is aimed. Velvet Rope halves its push in `pushOf`.

**Starstruck by hits (C1, core).** Core's `dealsLess` would tick a stack off for each hit its holder lands (a new
`ticks` kind beside `sideEnd`, `never` and `afterHurt`), and Selfie's `star` would take an `n`. This is core's and
so a harness ask if this design is taken. Until then Starstruck stays as built and Selfie's 2 reads 1.

**The rest of the new words**, by route:

- The Show: `fanbase` (power: each aimed card played, Hype +n), `hypeByStatuses`, `hypeByNoise` (n percent),
  `hypeByHand`, `hypeBlock` (power: at each turn's start, Block n percent of Hype), `hypeScares` (power: each point of
  Hype gained frightens everything not shut in n).
- The Crowd: `blockByHeads`, `scareLooseByPush` (n percent), `hypeByHeads`, `scareClass` (aimed), `runAll`,
  `barsByHeads`, `barsOnRun` (power, n percent of each runner's push).
- The Volume: `aimByNoise` (aimed), `panicOut` (every loose thing n percent of the panic in the cage, then calm),
  `hush` (this card's own `loud` skips the cage: a flag the same card's `loud` reads), `ampBars` (power, n percent of
  each big card's Loud as bars as it lands).
- The Build: `spareTurn` (this turn's doors take only the bars they need), `scareByBars` (aimed, n percent of the bars,
  which stay), `barsByLoosePush` (n percent of the hardest pusher still loose), `cheapHold` (this turn's held door
  costs n a bar), `releaseOne` (the least pusher in the cage goes out at half its nerve, not Cornered), `barsByRoomPush`
  (n percent of every thing's push on the board), `aimRattle` (aimed, every bar down, n percent as Fright on it),
  `drawBySpentBars` (every bar down, a card for every n), `holdNow` (the door shuts now on the cage, whatever the bars,
  at the door's price; `canPlay` refuses it on an empty cage as it refuses A Hundred Days).
- The cage's answers: `noCut` (until his next turn, `cut` takes no bars), `uncorner` (aimed: its Cornered stacks to
  0).
- Variety: `spookLoose`, `starLoose`.

**New `scales` counts and their words** (`plan.scalesSaid`, LN14), beside the eleven now:

| Count | Words a card says | Cards |
|---|---|---|
| its Creeped Out | "for each Creeped Out on it", "twice its Creeped Out" | Boo!, Night Terrors |
| Creeped Out in the room | "its Creeped Out" (spread), "the Creeped Out on every loose thing" | Lights Flicker, Under the Covers, Nightmare Fuel, Contagious |
| aimed cards played | "for each card you aim" | Like and Subscribe, You're Being Watched |
| cards in hand | "for each card in your hand" | Warm-Up Act |
| Hype gained | "for each point of Hype you gain" | Superfan |
| the push on the board | "the push of every thing" | World's Biggest Cage |
| the push of what is loose | "the push of the hardest pusher still loose" | Practice Run |

The cards with a `scales` count go from 22 to 49. Each card's words come from its operations (`cardText`), so no
text is written here (L52, L102).

**Trophy hooks.** Each new trophy key reads at the hook its row names in section 6. Five need no module change:
Clipboard and Sweatband are core `encounterStart` triggers, Snack Bag a `caseClosed` trigger, Reading Glasses and
Ruth's Bookmark core `economy` statics, and Sixth Sense core's `drawPerTurn`. Knitting Basket needs a new economy field
(Nan's take-out price), and the opening's draw of three from ten by lean needs content's `firstChoice` to draw from a
list.

**`canPlay` and the idle reasons.** Cage Match, Escape Room, Rattle the Bars and Look, Don't Touch on no bars, Conga
Line with nothing at half its nerve, and Boo! and Lights Flicker with no Creeped Out are each played and said idle
(`IDLE_WHY` gains `noCreep`). Only Final Round, like A Hundred Days, is refused, on an empty cage.

## 11. The owner's rows for this stage, and the lines it carries

| Row | How this design meets it |
|---|---|
| L52, L102, B5.21-card-words | no card text is written: every face is operations, worded by `cardText`. Names are four words at most. The longest new faces (Contagious, Final Round, Speaker Tower) are one operation each, so their words fit a face |
| L122 | Creeped Out is a damage-over-time mark with no decay and no top, made five ways and multiplied (5.3); the Dread is a route whose largest channel is the tick |
| L124 | each route names its spike (5.2 to 5.6), none behind a narrow condition |
| P6, LN90 | every new card has a plain play a person sees at once: a maker first, a reader after, the calm last. The fire census reads each in play; nothing here is in the plan's `unfired` |
| P8 | A Hundred Days is kept as given (LN7: the hundred, the card's act and its dated comment), and no owner's number moves |
| B5.14-rarity-boss, B5.14-rarity-guidelines | the boss's card offer is three rares (core `reward` card tier `rare`). The rare pity is the content's: the reference's rise (a rare's chance up a point for each offer with none, back down on one) is the draft. Several rares are simply always welcome (Megaphone, Mic Drop), as the guideline says a good rare may be |
| B5.24-routes, LN13 | five routes, each arranged, none fed by the starter alone; their partners differ (section 7) |
| LN70, LN380 | a far stronger card is allowed. Section 12 names the candidates for `bold.far-stronger`'s reading |
| B5.27-map-made | the pool adds no map kind; the map is A1's, unchanged |
| L52-examples | no promise is added. Promise 3's words gain the tick, and promise 17's four readers get their floors as that promise asks A3 to |
| LN75, LN77 | the starter is weak basics; each find is better than what it sits among; Nan's take-out and the draw cards lessen a large deck's cost |
| LN79, LN81, LN85, LN86, LN88 | every census dud is given a floor or changed at a named cause (section 2), never cut; each change carries its theory for the tuning rounds |
| B5.29-page-says, B5.29-renders, B5.29-look-alike | the page draws every card from its operations, and the client asks are section 13's. Look-alike pairs are mended: the dare cards lead with their bet; Lean In Hard leaves Lean on It's shape; Found You! leaves Jump Scare's |
| B5.29-fights-end, LN154 | no new card undoes his work. The tick runs things in only at his turn's start, with a whole hand to hold them; Feedback, Duck and There, There answer panic and Cornered; Bottomless Cage's no-hold still leaves the burst |
| B5.29-wins-through, B5.29-growth-use | measures, not design: read when the built pool is measured |
| LN172, LN174, LN175 | one count is added (Creeped Out) with its sentence and its own decision (section 3). Hype stays as built |
| LN177, LN189 | section 7's share; every count is built by its parts |
| LN233, LN235, LN332, LN334, LN340 | 100 cards and 56 trophies; a given uncommon is shown in about 19% of acts and a rare in about 6% (section 5.9); five routes, so runs end on decks of several kinds |
| LN296, LN380 | no pick plays itself: each route's price stays due in every fight after it comes online (section 8) |
| LN323, LN324 | offers exceed takes three to one, and a deck that takes all is twice the starter's size |
| L21, B1.4-risk-relics | Earplugs, Night Light, Subwoofer, Bottomless Cage, Clown Car and Stadium Speakers each lift a limit of the cage. Lucky Coin, Double or Nothing, The Go Button and Stunt Mat lean into the dares |
| L25, L27, L28 | five archetypes; six statuses and marks, each applied and read; Never Seen This Before, Thumbnail Face, Prop Box, Mixed Company and Mixed Bag pay for variety |
| L34 | few always-picks. Take Cover, Encore and You Won a House! led the census; nothing new is plainer than they are |
| L116 | Starstruck lasts by hits, not one move; Creeped Out lasts until caged |
| L133, P1 | snowballs in a fight and a run, each with its own steep cost (section 8) |
| LN10, LN12-cage | every name sends up a format or is the Beast's own words. Nothing kills: every new act is Fright, bars, Hype, a mark or a door |
| B5.13-weak-caller | no card is sized against a summon |
| LN137 | each route lists its late decisions |
| LN139, LN141, LN297 | makers that lift the starter keep a place or pay at a price; four double-payers are flagged (section 8); no scaler reads a count the starter fills |
| LN153, LN171, LN173 | Duck stays kept. The tally and the pot are gone from the fight as T3 settled; the days stay a record (section 13) |
| LN170, LN176, LN183 | 51 new cards act on the pen, the bars, Fright and Hype, by the parts LN189 names |
| LN237, LN238 | each new card is added for a partner it names in its route's notes; most synergies are named on no card (section 7) |
| LN319, LN325 | no always-taken thing is put as a choice: mostly-upside trophies are the opening's one of three, a Stores room's one of two, or behind a Hard room or a boss |
| LN333 | the shares by rarity are in section 5.9, beside the reference's |
| P17 | this report ends with what was done and what is open |

## 12. The most broken things a player could do with this pool, worst first

1. **Go Viral every cycle under Superfan.** Go Viral is no longer used up, so a Show deck of 20 with two Go Viral
   doubles Hype each time one comes round: 8, 16, 32, 64. Under Superfan each doubling is that much Fright on
   everything not shut in. By the third cycle a whole Act 3 room and its boss run in on one card, and The Unboxing
   then reads Hype 64 for 198. Its brake is the noise: Go Viral and Superfan panic the cage, so a full cage needs Duck
   or Reaction Shot after them. This is the far-stronger candidate for `bold.far-stronger`.
2. **Bottomless Cage with a bank.** No door takes more than it needs, so the Build's bank never empties. Double Up each
   cycle grows it without a top: 30, 60, 120. Rattle the Bars then puts 60 on every loose thing and leaves 60, and Cage
   Match puts 120 on a boss. Its price, no held door, never binds a deck with 120 bars.
3. **Contagious with Night Terrors and Overnight Challenge.** Night Terrors doubles one stack each cycle, and the
   first run-in of a fight hands that stack to the whole room. The room then runs in at the next turn's start without a
   card played. Haunted Camera adds a tick at every door, so in Act 3 each door runs the next wave in.
4. **Stadium Speakers with Speaker Tower and Mic Drop.** Every big Loud counts twice from turn 1. Speaker Tower's bars
   come with each card, and Mic Drop's 12 skips the cage. One hand of Encore, Lights Out and Mic Drop has the room in
   and 34 bars up before Wall of Sound. The price (no calm) only binds a hand that panics a full cage.
5. **The Crowd's one-card room.** With Everybody Back In and Help Me Out down, Last One In runs the room in by echoes,
   half its push in bars as it comes. Packed House shuts it with Plus One's guest counted twice, or three times under
   Collector's Shelf. A cell of six heads pays 36, or 64 with Streamers and Mixed Bag, every fight, and Nan's hatch
   sells the run its next routes.
6. **The Front Row's wall.** Hype is never spent by it, so a Show deck at Hype 40 takes 20 Block at every turn's
   start with no card. It is the safest slow line in the pool (LN180). A boss's count still rises 2 a move, so it
   does not wait forever, but in an ordinary room it waits at no price. Tuning reads this first.
7. **Final Round with Hard Hat or Spare Key.** Hold the boss's door in the middle of a turn at 1 health a bar, or free
   for the first 3 short. The Counting Man shuts in on turn 2 for a handful of health.
8. **Golden Mic with The Big Reveal and Cool Down.** Spending half keeps the other half, so both come round again at
   a high Hype. Its price is 2 Block off every Block card.
9. **Ruth's Bookmark.** Every offer is better faces. With Reading Glasses the deck is all better faces by Act 3. Its
   price, one card fewer an offer, is the price the reference's boss relics charge.
10. **Sixth Sense and Triple Dog Dare in a Crowd.** Six cards and three more drawn on a bet the Crowd always makes:
    a nine-card turn.
11. **Prize money loops.** Streamers, Mixed Bag, Special Guest and Double or Nothing turn each fight into a shop
    trip. Knitting Basket thins the deck at half price, and a deck of eight cards plays its route every turn.
12. **Speaker Tower and Under the Covers pay twice** (LN141): the noise or the Creeped Out keeps working while it
    defends.
13. **Like and Subscribe with You're Being Watched**: each Surprise! is Hype and Creeped Out at once, a starter card
    lifted by two powers (LN139). Each power holds a place only once, so the tuning rounds read it.

The list is long, so the pool is not tame. Each item is a draft high number (Go Viral's doubling, Night Terrors'
doubling, Bottomless Cage, Stadium Speakers' twice) that tuning comes down from, never a cap.

## 13. Decided in this seat, done, and open

**Decided** (each a choice the owner might have been asked; each is undone by changing the rows named):

1. **Five archetypes, not the plan's two.** The other way was to deepen the Show and the Volume alone. Against it:
   the ask `T5-second-route`, LN256 (the bars' and the crowd's families each earn a deck), and L122 (a
   damage-over-time status that carries a build). To overrule, drop 5.3, 5.4 and 5.6's route cards and keep their
   bridges. The plan's `archetypes` and `scalers` counts then stay at 2 and 22.
2. **Creeped Out is a cage mark ticking at his turn's start, not core's `overTime`.** Core's would lower health
   outside the cage's Fright and run-in (promise 1, LN36). The tick needs the new turnStart step of section 10, and
   promise 3's words gain the tick. This is not a step back to T3: no rule of the cage changes, and the promise names
   what already happens to any Fright.
3. **Go Viral is not used up**, because the brief rules out a once-a-fight on the source of scaling. Its price is Loud
   4. To overrule, give back `exhaust` and Loud 1: broken item 1 goes with it.
4. **Starstruck lasts by hits** (L116). It needs a core tick kind (C1), a harness ask if this design is taken. Until
   then it stays as built.
5. **No asks filed from this draft.** The drafts are blind and only one design is built. The ops of section 10 are
   the gameplay lane's own (the cage module), and C1 is the harness's when the stage builds it.
6. **Two renames for `T7-name-five`**: Never Seen This Before and Prize Nobody Asked For, each four words and the
   same format.
7. **Scaffolding to uncommon**: a route whose only enabler is rare is seldom reached.
8. **The starter stays as T5 r9 left it**: nothing read since gives a cause to move it.
9. **Boss trophies are eight, offered three at a time and leavable** (ask G2-boss-trophies), each with its price in
   its own row.
10. **The opening draws three of ten, one from each of three leans** (LN364), in place of the same three every run.

**Done.** The whole pool in operations: 100 reward kinds (31, 46 and 23 by rarity), the starter, 56 trophies, and
the statuses and marks. It has five routes, each with its best deck card by card, its spike, its price and its late
decisions. It names two winning builds with different largest channels, prices the answers and counts the offers, and
counts the share against the floors. The new operations are listed apart, and the broken list is long. Every name
passed `titles.py check` against the SCP Wiki's titles (five were renamed for it), and this file passes `belongs.py
check`.

**Open, worst first.**

1. **Nothing here is measured.** Every number is a draft and none was played. The five routes, the theories of
   section 2 and the broken list are for the tuning rounds to read on the built pool: `bold.routes`,
   `bold.spike-proved`, `content.dud-census`, `balance.no-cruise` and `bold.far-stronger` cannot be read on a report.
2. **`T5-second-route` is not answered by a draft.** The design gives three candidate routes and the Volume's mend.
   The ask closes when one of them clears three acts in ten at Act 2's size on the trusted player.
3. **The Front Row is a safe place to wait in an ordinary room** (broken item 6; LN180). Tuning reads it first, and
   its mend, if needed, is a price, not a cap.
4. **The days on a door have no job** (ask `T7-days-job`, LN171). A reader of days would grow by itself as rows are
   climbed. The block gets its job through Trophy Case instead; the days stay a record, which the ask's other arm
   (take the count off the run page) settles.
5. **The rare pity's numbers** (B5.14-rarity-boss) are the content's and are not set here.
6. **LN30's titles list** is filled by the seat that builds the pool; this draft checked its names with the list
   already in `docs/yard/beast/research/titles/`.
