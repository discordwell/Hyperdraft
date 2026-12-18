# A3 r1 p0, draft-1: the pool, one set design

Seat `draft-1`, stage A3 (the pool) of `beast`, round 1, written blind. The lane is the gameplay lane of beast (branch
`yard/beast/A3`); this seat changed no file in it. Notes: `run/notes/A3-r1p0-draft-1.md`.

Built from `yard/games/beast/bible/plan.ts`, `yard/games/beast/bible/rules.json`, `yard/games/beast/bible/story.ts`,
the cage as T4 to A2 left it (`yard/games/beast/mechanics/cage/`, `yard/games/beast/content/`), the mechanic's document
(`docs/yard/beast/mechanic/synthesis.md`), A2's report (`run/results/A2/r1/p1/solo.md`), the census and the fitted
pilot's card verdicts (`run/lab/census.md`, `yard/games/beast/players/fit/cards.tsv`), T5 round 9's open list
(`run/results/T5/r9/p0/fixer.md`), the share note (`docs/yard/research/reference-mechanic-share.md`) and the open asks to
gameplay. Every number below is a draft number at Act 1's tier, set high so tuning can come down (the brief; the
owner's "tune down from strong").

## 1. The design on one page

- **The rules stand.** No promise changes and no module member is added: every new card is operations on the cage's
  `cardOp`, on the dare's `bet`, or on core (section 9 lists every operation the module or core does not have yet).
- **Pool: 100 reward cards** (35 common, 43 uncommon, 22 rare), the starter's 4 kinds as they stand, **56 trophies**
  (19 common, 21 uncommon, 8 rare, 8 boss), **8 statuses and marks** (2 new, 1 reworked). All 49 probe kinds stay;
  13 of them change, each with its cause. 51 cards and 41 trophies are new.
- **Five archetypes, five routes, each on its own count.**

| Archetype | Count its scalers read | Largest damage channel | Spike card |
|---|---|---|---|
| The Show | his Hype (persists the fight) | one aimed scare on one thing | Go Viral, then Megaphone |
| The Volume | the big noise this turn, and the panic in the cage | Fright on every loose thing | Up to Eleven, or Make Some Noise! with Air Horn held |
| The Giveaway | cards used up this fight (core's `exhausted`) | Fright by the used-up count | Empty the Warehouse |
| The Full House | things in the cage now | the run-in chain (each thing in frightens the rest) | Everybody Back In with Last One In |
| The Build | bars kept through doors | bars turned into Fright | Scaffolding, Double Up, Rattle the Bars |

- **The second route** (ask `T5-second-route`): the Volume's two readers stay in hand until played (core `pocket`),
  so the loud hand and its reader meet; a reader works after the cage is full (Mosh Pit reads panic); big cards build
  and defend (Drum Roll, Victory Lap, Speaker Stack). Beside it, three routes need partners no other route needs.
- **The days and the block get jobs** (asks `T7-days-job`, `T5-block-job`, LN171): Tally Marks and The Tally Wall read
  cells with a hundred days on the door; Studio Audience reads cells of three or more on the block.
- **More decisions in a turn** (ask `T7-plays-itself`, LN170): cards that wait in hand, cards that use up a card of
  the hand, a card that makes the next card quiet, a held door made cheap for a turn, bets in three sizes at once.
- **Answers priced low**: a narrow answer is common and quiet (Flashlight, Got You Again, Lose Count, Steel Bars'
  weld); one-thing removal is uncommon and loud (Last One In); the sweeper is rare, used up and Loud 4 (Full House).
- **The broken list** (section 12) has fifteen lines, worst first.

## 2. How each thing is written

A card is its operations in order, as `yard/games/beast/mechanics/cage/cards.ts` writes them: `aimed` first on an aimed
card, then the act, then its Loud as the cage's `loud` (the "L" column). No card text is written here: the cage words
every card from these.

| Written | Is |
|---|---|
| `scare n`, `scareLoose n`, `bars n`, `hype n`, `draw n`, `calm`, `spook`, `star`, `prize`, `prizeAll`, `doubleFright`, `scareByHype n`, `barsByHype n`, `reveal n`, `cooldown n`, `hypeByPanic`, `scareByNoise n`, `barsByNoise n`, `double`, `rattle n`, `behind n`, `drawByBars n`, `drawByHype n`, `scareByPush n`, `barsByPush n`, `drawByHeads n`, `barsByClasses n`, `scareByStatuses n`, `drawByDrawn n`, `runNow`, `shutNow`, `lockOne`, `megaphone`, `louder`, `scaffold`, `echo n`, `wild n`, `amp`, `dared` | the cage's card events as built (`mechanics/types.ts` `CageCardEv`) |
| `block n`, `topdeck n`, `scry n`, `exhaustFromHand n` | core operations (`packages/core/src/ops.ts`) |
| `bet n` | the dare's `bet` |
| `x+y·used`, `x·room`, `x+y·Cornered` | core's `Amount`: base x, and y for each card used up this fight (`exhausted`), each thing in the room (`enemies`), each Cornered stack on the target (`statusStacks`). Core resolves it before the cage hears it, and `said` words it |
| used up, power, pocket | core keyword `exhaust`; a power (used up, lasts the fight, `CardData.power`); core keyword `pocket` (stays in hand as the turn ends) |
| *italic* event | not built: section 9 |

Better face: the probe's rule (the first number half again, at least one more) unless the column says otherwise.

## 3. Statuses and marks

| Status or mark | On | What it does | Applied by | Read by | Change |
|---|---|---|---|---|---|
| Cornered | a thing | hits half again as hard for each time it got out, until caged | a burst; Go Viral and Premiere Night's price (*cornerLoose*); The Seeker's Lamp | Got You Again, Never Seen This Before, Catch and Release, The Padded Cage | none |
| Starstruck | a thing | its hits a quarter softer **until it is shut in** | Selfie, Free Samples | Fan Meet, Never Seen This Before | was its next move only (L116: a status gone with the turn is weak); core `dealsLess`, `ticks: never`, cap 1. Promise 25 holds: it ends at a cage |
| Spooked (mark) | a thing | every Loud lands on it twice | Creepy Mask, Mic Feedback | every loud card; Never Seen This Before | none |
| A prize (mark) | a thing | loses its next move; a boss that counts still counts it | Prize Nobody Asked For, You Won a House! | Never Seen This Before; Lose Count (unstated) | none |
| Hiding (mark) | a thing | intent hidden until a card is aimed at it | the hiders | Found You!, Flashlight, Night-Vision Camera | none |
| **On Camera** (mark, new) | a thing | each card that frightens it gives him Hype +1, until it is shut in | Thumbnail Face | the Show's readers (unstated) | new: a Hype maker in the reference's "from another action" shape (Envenom) |
| **Jittery** (status, new) | a thing | each Fright an aimed card lands on it is n more, until shut in; stacks | Peekaboo | Boo! Boo! Boo!, Megaphone (unstated) | new: a multiplier that names no stat, for many small aimed hits |
| Counted | a boss | every hit after a move he makes or loses lands harder | the Counting Man (A4's bosses) | Lose Count | none |
| Hype (count) | the Beast | read by the Show | section 4.2 | section 4.2 | none |

Netted and SCP-3125's forgetting are A4's. No new count is kept on the screen but Jittery's stacks.

## 4. The cards

### 4.0 The starter (unchanged)

Surprise! ×4 (`scare 5`, L1), Put Up Bars ×3 (`bars 6`, kept), Duck ×2 (`block 5, calm`, kept), Hello, Everybody!
(`scareLoose 2`, L2, kept; better face L4). It teaches every action in the first fight: an aimed scare runs a thing
in, bars hold its push, Loud frightens the room and the cage, Duck calms, and the end-turn control shuts, holds or
bursts. It stays weak and plain (LN77): every pool card below is meant to beat the card it sits beside.

### 4.1 General cards (22)

| Key | Name | R | Kind | Operations | Better face | L | Job |
|---|---|---|---|---|---|---|---|
| found_you | Found You! | C | aimed | `scare 9`, *findAll* | scare 14 | 2 | answer to hiders. Changed: + *findAll* |
| jump_scare | Jump Scare | C | aimed | `scare 10`, `scareLoose 2` | scare 15 | 3 | big maker. Changed: was `scare 12` |
| lights_out | Lights Out | C | | (noise only) | L7 | 5 | big maker |
| take_cover | Take Cover | C | | `block 8` | 12 | 0 | Block |
| read_rules | Read Me the Rules | C | | `draw 2`, `topdeck 1` | draw 3 | 0 | draw |
| selfie | Selfie | C | aimed | `scare 4`, `star` | 6 | 0 | Starstruck |
| creepy_mask | Creepy Mask | C | aimed | `scare 4`, `spook` | 6 | 1 | Spooked |
| got_you | Got You Again | C | aimed | `scare 5+5·Cornered` | 8+5 | 1 | answer to a burst |
| lose_count | Lose Count | C | aimed, used up | *uncount 4*, `scare 4` | uncount 6 | 0 | answer to a boss's count |
| flashlight | Flashlight | C | | *findAll*, `draw 1` | draw 2 | 0 | answer to hiders |
| peekaboo | Peekaboo | U | aimed | *jitter 3*, `scare 3` | jitter 5 | 0 | Jittery |
| quiet_set | Quiet on Set! | U | | `calm`, *hush* | + `block 4` | 0 | calm; the next card this turn is quiet |
| previously_on | Previously On | U | | `drawByDrawn 1` | 2 | 0 | draw |
| double_take | Double Take | U | aimed | `doubleFright` | L0 | 1 | multiplier |
| never_seen | Never Seen This Before | U | aimed | `scare 3`, `scareByStatuses 6` | 5, 6 | 1 | status reader. Changed: name, floor, 4 to 6 |
| boo | Boo! Boo! Boo! | U | aimed | `scare 3`, `scare 3`, `scare 3` | 4 ×3 | 1 | more hits |
| behind_scenes | Behind the Scenes | U | | `scry 3`, `draw 1` | scry 5 | 0 | draw |
| panic_room | Panic Room | U | | `block 4·room` | 5·room | 0 | Block that grows with the room |
| fan_meet | Fan Meet | U | aimed | `scare 4`, *scareStarstruck 8* | 6 | 1 | Starstruck reader |
| instant_replay | Instant Replay | R | | *replay* | + `draw 1` | 0 | repeats the next card's act |
| montage | Training Montage | R | used up | *tierUp* | `draw 2` first | 0 | every card in hand at its better face for the fight |
| night_shift | Night Shift | R | power | *drawMore 1* | + `draw 1` | 0 | a card more each turn |

### 4.2 The Show: Hype (17)

| Key | Name | R | Kind | Operations | Better face | L | Role |
|---|---|---|---|---|---|---|---|
| turn_it_up | Turn It Up | C | | `hype 3`, `drawByHype 4` | 5 | 1 | maker |
| hype_man | Hype Man | C | | `hype 5` | 8 | 3 | maker; big card (Volume) |
| wait_for_it | Wait For It | C | | `hype 3`, `block 5` | 5 | 0 | maker. Changed: 2 and 4 |
| shout_out | Shout-Out | C | aimed | `scare 5`, `hype 2` | 8 | 1 | maker |
| thumbnail | Thumbnail Face | C | aimed | `scare 6`, *onCamera* | 9 | 1 | maker, from another action |
| subscribe | Like and Subscribe | U | | `hype 2·room` | 3·room | 1 | maker, per thing |
| reaction_shot | Reaction Shot | U | | `hype 2`, `hypeByPanic` | hype 4 | 0 | maker from panic (Volume bridge). Changed: floor |
| live_stream | Live Stream | U | power | *stream 1* | + `hype 3` | 0 | maker every turn: Hype +1 for each loose thing at each turn's start |
| unboxing | The Unboxing | U | aimed | `scare 6`, `scareByHype 3` | 9 | 1 | reader |
| crowd_barrier | Crowd Barrier | U | | `bars 6`, `barsByHype 2` | 9 | 1 | reader (Build bridge) |
| cool_down | Cool Down | U | | `block 4`, `cooldown 3` | 6 | 0 | spender. Changed: floor |
| merch_drop | Merch Drop | U | | `block 6`, *blockByHype 1* | 9 | 0 | reader that keeps the Hype |
| megaphone | Megaphone | R | | `megaphone`, `draw 1` | L0 | 1 | reader. Changed: floor |
| big_reveal | The Big Reveal | R | | `scareLoose 3`, `reveal 3` | 5 | 0 | spender. Changed: floor |
| go_viral | Go Viral | R | used up | *multHype 3*, *cornerLoose* | L0 | 1 | multiplier with a price. Changed: was double |
| crowd_wild | The Crowd Goes Wild | R | power | `wild 2` | 3 | 0 | maker on a door (House bridge). Changed: 1 and L1 |
| premiere | Premiere Night | R | aimed, used up | *premiere 6*, *cornerLoose* | 8 | 2 | spender on one thing: all the Hype, 6 Fright each |

### 4.3 The Volume: the big noise (12)

| Key | Name | R | Kind | Operations | Better face | L | Role |
|---|---|---|---|---|---|---|---|
| encore | Encore | C | | `draw 1` | L5 | 3 | maker |
| drum_roll | Drum Roll | C | | `bars 6` | 9 | 3 | maker that builds |
| mic_feedback | Mic Feedback | C | aimed | `spook` | L5 | 3 | maker that marks |
| victory_lap | Victory Lap | C | | `block 7` | 10 | 3 | maker that defends |
| louder | Louder! | U | | `louder` | L0 | 1 | multiplier |
| air_horn | Air Horn | U | pocket | `scareLoose 3`, `scareByNoise 4` | 5 | 0 | reader. Changed: pocket |
| wall_of_sound | Wall of Sound | U | pocket | `bars 6`, `barsByNoise 3` | 9 | 0 | reader. Changed: pocket |
| mosh_pit | Mosh Pit | U | | *mosh 100* | 150 | 0 | reader of panic: every loose thing takes the panic in the cage, then the cage is calmed |
| slam | Slam the Door | U | | `shutNow` | L2 | 3 | cash-in |
| make_noise | Make Some Noise! | R | power | `amp`, `draw 1` | `draw 2` | 0 | multiplier. Changed: floor, quiet |
| speaker_stack | Speaker Stack | R | power | *stack* | + `draw 1` | 0 | each card of Loud 3 or more also puts up bars equal to its Loud as it lands |
| eleven | Up to Eleven | R | | *loudUp 3* | loudUp 4 | 3 | this turn every other card is Loud 3 more: every card is big |

Big makers in other groups: Jump Scare, Lights Out, Hype Man, I Bet I Can, Full House, Hello's better face.

### 4.4 The Giveaway: cards used up this fight (12)

| Key | Name | R | Kind | Operations | Better face | L | Role |
|---|---|---|---|---|---|---|---|
| prize | Prize Nobody Asked For | C | aimed, used up | `prize` | L0 | 1 | maker. Changed: name |
| gift_card | Gift Card | C | used up | `block 6`, `draw 1` | 9 | 0 | maker |
| free_samples | Free Samples | C | used up | *starLoose* | + `block 4` | 0 | maker; every loose thing Starstruck |
| give_away | Give It Away | C | | `exhaustFromHand 1`, `draw 2` | draw 3 | 0 | maker |
| bargain_bin | Bargain Bin | C | aimed | `exhaustFromHand 1`, `scare 4+4·used` | 6+4 | 1 | reader that feeds itself |
| clear_shelves | Clear the Shelves | U | | `exhaustFromHand 2`, `block 8` | 12 | 0 | maker |
| grand_prize | Grand Prize | U | | `scareLoose 3+3·used` | 5+3 | 2 | reader, spread |
| bars_house | Bars on the House | U | | `bars 6+3·used` | 9+3 | 0 | reader (Build bridge) |
| pick_winner | Pick a Winner | U | | `hype 2+2·used` | 3+2 | 0 | reader (Show bridge) |
| house | You Won a House! | R | used up | `prizeAll` | L3 | 4 | maker |
| warehouse | Empty the Warehouse | R | used up | `exhaustFromHand 10`, `scareLoose 5·used` | 6·used | 3 | spike: give the hand away, every loose thing 5 for each card used up |
| giveaway | Biggest Giveaway Ever | R | power | *giveaway 3* | 4 | 0 | each card used up, every loose thing 3 |

Other makers of the count: every power, every dare, A Hundred Days, Squeeze In, Lose Count, Go Viral, Premiere Night,
Training Montage, Full House, Solid Gold Bars. On Hard, a give-away card may use up Buffering for the fight: the
route answers Hard's junk, and no card says so (LN238).

### 4.5 The Full House: things in the cage (14)

| Key | Name | R | Kind | Operations | Better face | L | Role |
|---|---|---|---|---|---|---|---|
| bump | Bump in the Night | C | | `scareLoose 4`, `calm` | 6 | 0 | maker, quiet spread that leaves the cage calm. Changed: + calm, 3 to 4 |
| one_more | Room for One More | C | aimed | `scare 4`, *scareByHeads 4* | 6 | 1 | reader |
| group_hug | Group Hug | C | | `bars 3`, *barsByHeads 5* | 5 | 0 | reader that pays the crowd's bill (Build bridge) |
| group_photo | Group Photo | C | | `hype 1`, *hypeByHeads 2* | 2 | 0 | reader (Show bridge) |
| last_one | Last One In | U | | `runNow` | L0 | 1 | cash-in for one |
| peer_pressure | Peer Pressure | U | aimed | `scare 3`, `scareByPush 100` | 5 | 0 | reader. Changed: floor, 50 to 100 |
| head_count | Head Count | U | | `draw 1`, `drawByHeads 1` | draw 2 | 0 | reader. Changed: floor |
| squeeze_in | Squeeze In | U | used up | `barsByPush 100` | 150 | 0 | pays the bill |
| mixed_company | Mixed Company | U | | `barsByClasses 6` | 9 | 0 | variety. Changed: 5 to 6 |
| conga | Conga Line | U | | *scareLooseByHeads 3* | 4 | 1 | reader: every loose thing 3 for each thing in the cage |
| domino | Domino Effect | U | aimed | `scare 5`, *passOn* | 8 | 1 | the next loose thing on the board takes the Fright on its target |
| pile_in | Everybody Back In | R | power | `echo 33` | echo 50 | 0 | the chain. Changed: 25 to 33, quiet |
| full_house | Full House | R | used up | *runAll* | L3 | 4 | the sweeper: every loose thing at half its nerve or more runs in now |
| ages | Ages 1 to 100 | R | | *scareLooseByClasses 6* | 9 | 2 | variety: every loose thing 6 for each class in the room |

### 4.6 The Build: bars kept through doors (14)

| Key | Name | R | Kind | Operations | Better face | L | Role |
|---|---|---|---|---|---|---|---|
| steel_bars | Steel Bars | C | | `bars 9`, *weld* | 14 | 0 | maker; no move takes bars off until his next turn. Changed: + weld |
| lean_on_it | Lean on It | C | | `block 5`, *cheapHold 1* | 8 | 0 | a held door this turn costs 1 a bar. Changed: was Lean In Hard's shape |
| lean_in_hard | Lean In Hard | C | | `bars 7`, `block 4` | 11 | 0 | maker. Changed: Block 3 to 4 |
| hold_still | Hold Still | C | | `calm`, `bars 5` | 8 | 0 | maker, calm. Changed: 4 to 5 |
| toolbelt | Toolbelt | C | | `bars 5`, `draw 1` | 8 | 0 | maker |
| double_up | Double Up | U | | `bars 3`, `double` | bars 6 | 0 | multiplier. Changed: floor |
| rattle | Rattle the Bars | U | | `rattle 50` | 75 | 0 | spender: half the bars down, that much on every loose thing |
| behind | Behind the Bars | U | | `behind 50` | 75 | 0 | spender: half down, that much Block |
| check_locks | Check the Locks | U | | `drawByBars 8` | 6 | 0 | reader |
| spare_parts | Spare Parts | U | | *needOnly*, `bars 5` | bars 8 | 0 | keeper for a turn: a door this turn takes only the bars it needs |
| show_cage | Show Them the Cage | U | aimed | *spendBars 33* | 50 | 0 | spender: a third of the bars down, twice that on one thing |
| scaffolding | Scaffolding | R | power | `scaffold`, `bars 4` | bars 6 | 0 | keeper for the fight |
| deluxe_cage | Deluxe Cage | R | power | *barsUp 50* | + `bars 6` | 0 | every card that puts up bars puts up half again |
| gold_bars | Solid Gold Bars | R | used up | *goldBars* | + `block 10` | 0 | spends all his prize money: a bar for each |

### 4.7 Dares (7): each used up, each above the curve of its plain shape (the risk sits on top)

| Key | Name | R | Kind | Operations | Better face | L | Plain shape it beats |
|---|---|---|---|---|---|---|---|
| last_to_leave | Last to Leave | C | | `bars 14`, `dared`, `bet 2` | 21 | 0 | Put Up Bars 6. Changed: 10 to 14 |
| dont_flinch | Don't Flinch | C | | `block 12`, `dared`, `bet 2` | 18 | 0 | Take Cover 8 |
| double_dare | Double Dare | U | | `hype 6`, `dared`, `bet 2` | 9 | 2 | Turn It Up's 3. Changed: 4 to 6 |
| bet_i_can | I Bet I Can | U | | `scareLoose 5`, `dared`, `bet 3` | 8 | 4 | Bump in the Night. Changed: was Last to Leave's shape |
| bet_cant | Bet You Can't | U | aimed | `scare 14`, `dared`, `bet 2` | 21 | 2 | Found You! 9 |
| truth_dare | Truth or Dare | U | | `draw 3`, `dared`, `bet 2` | draw 4 | 0 | Read Me the Rules |
| triple_dare | Triple Dare | R | | `draw 2`, `dared`, `bet 2`, `dared`, `bet 3`, `dared`, `bet 4` | draw 3 | 2 | its own: three bets on one door, forfeits 7, 10 and 13 |

### 4.8 The owner's example and the days (2)

| Key | Name | R | Kind | Operations | Better face | L | Note |
|---|---|---|---|---|---|---|---|
| hundred_days | A Hundred Days | R | used up | `lockOne` | `lockOne`, `draw 1` | 0 | unchanged; the hundred is LN7's (its dated comment in `mechanics/cage/tuning.ts` stays) |
| tally_marks | Tally Marks | U | | `bars 4`, *barsByHundreds 5* | 6 | 0 | 5 bars for each cell on his block with a hundred days on its door: the days' job |

### 4.9 Why each probe card changed (LN85, LN86: a weak card is data with a theory)

| Card | Theory | What tests it |
|---|---|---|
| Found You!, Jump Scare, Steel Bars, Bump in the Night, I Bet I Can, Lean on It | each shared an effect structure with another card once numbers are taken away (Surprise!, Put Up Bars, Hello, Last to Leave, Lean In Hard), which the brief counts as one card; each gets a job of its own | `cards.words` and the census: each must still pay over the dead card |
| Megaphone, Cool Down, The Big Reveal, Make Some Noise!, Never Seen This Before, Peer Pressure, Head Count, Reaction Shot, Double Up | a reader at no count is a dead place in a hand of five, and half of all fights end by turn 2 (census: "half the fights are over by turn 2"; synthesis 8.0 cause 1; promise 17 leaves these four to A3). Each gets a floor that does something now | census pay over the starter; fitted take-or-skip (A2's `cards.tsv`: Big Reveal -19.4, Peer Pressure -15.2, Head Count -13.3, Never Seen -9.5, Megaphone -9.4, Cool Down -7.9) |
| Go Viral | doubling a small Hype in a fight of two turns does little (take-or-skip -17.8). Tripled, with every loose thing Cornered as its price, it is strong when ahead and a risk when behind (P1) | census in the Show's deck; whole runs with and without |
| The Crowd Goes Wild, Everybody Back In | powers that start paying a turn later were priced as if they paid now (-16.1 take-or-skip for the Crowd); larger and quiet, they pay from the first door or run-in | census in their route's deck |
| Air Horn, Wall of Sound | the T5 r7 reading: on 14 of 34 turns the noise was there and the reader stayed in hand, and the big cards had already filled the cage; a reader that waits in hand meets the loud hand, and is held for the gate | the Volume's deck over Act 2 with health carried, on the trusted player (the ask's own measure) |
| Wait For It, Lean In Hard, Hold Still, Mixed Company, the dares | drafts set high to be tuned down (the brief); a dare's bet must sit above its plain shape (B1.4) | census |

## 5. The archetypes, each at its strongest

Decks are the starter less the card Nan took (a Surprise!), as a strong player builds them: seventeen cards at Act 2,
twenty-one at Act 3. A route is a scaler and the partners named; "alone" is the scalers with plain cards in the
partners' places.

### 5.1 The Show

- **Act 2 (17):** Surprise! ×3, Put Up Bars ×3, Duck ×2, Hello, Turn It Up ×2, Hype Man, Thumbnail Face, The Unboxing
  ×2, Crowd Barrier, Megaphone. Trophies: The Biscuit Tin, Green Screen, Ring Light.
- **Act 3 (21):** Surprise! ×2, Put Up Bars ×3, Duck ×2, Hello, Turn It Up ×2, Hype Man, Thumbnail Face, Shout-Out, Go
  Viral, The Unboxing ×2, Crowd Barrier, Megaphone, Premiere Night, Wait For It, Take Cover. Trophies: + Teleprompter,
  Number Ninety-Nine (boss).
- **Route.** Scalers: The Unboxing, Crowd Barrier, Megaphone, Premiere Night, Merch Drop, The Big Reveal, Cool Down
  (his Hype). Partners: Turn It Up, Hype Man, Thumbnail Face, Shout-Out, Like and Subscribe, Live Stream, Go Viral.
  Alone, Hype is the Tin's 3: The Unboxing is 15, a Found You!.
- **Spike, worked at Act 2's gate** (the Counting Man ×1.5: nerve 102, push 35). Turn 1: Tin 3, Turn It Up 3 + Green
  Screen 2, Hype Man 5: Hype 13. Turn 2: Go Viral: 39, and the loose boss is Cornered. Turn 3: Megaphone, The Unboxing:
  6 + 117 + 39 = 162 Fright, he runs in with 60 panic; Duck calms him to push 35; Crowd Barrier puts up 84. Shut.
- **Its price.** Big aimed scares overshoot into panic; Go Viral and Premiere Night corner every loose thing; spenders
  empty the count.
- **Late decisions (LN137).** When to stop making Hype and spend it; Premiere Night now or keep the Hype for Crowd
  Barrier; whom Go Viral's Cornered falls on; which aimed cards ride the Megaphone turn.

### 5.2 The Volume

- **Act 2 (17):** Surprise! ×3, Put Up Bars ×3, Duck ×2, Hello, Encore ×2, Drum Roll, Lights Out, Air Horn, Wall of
  Sound, Make Some Noise!, Victory Lap. Trophies: Party Popper, Feedback Pedal, Subwoofer.
- **Act 3 (21):** the same, + Jump Scare, Mosh Pit, Up to Eleven, Air Horn. Trophies: + Echo Chamber, The Tannoy
  (boss).
- **Route.** Scalers: Air Horn, Wall of Sound, Make Some Noise!, Mosh Pit, Speaker Stack. Partners: the big cards
  (Encore, Drum Roll, Victory Lap, Mic Feedback, Lights Out, Jump Scare, Hype Man), Louder!, Up to Eleven. Alone, the
  big noise is 0 (the starter holds no card of Loud 3): Air Horn is a Bump in the Night.
- **Spike at Act 2's gate.** Make Some Noise! on turn 1. Turn 2: Encore, Lights Out, Drum Roll, Jump Scare: big noise
  28, and the boss has taken 40. Air Horn, held from turn 1: 3 + 112, he runs in with 53 panic (push 88). Wall of
  Sound, held: 90 bars, with Drum Roll's 6: 96. Shut on turn 2.
- **Its price.** The noise is panic on everything already in, so the order is exact; a big hand with no reader held is
  a burst or a dear door. Up to Eleven turns his quiet cards loud too.
- **Late decisions.** Which reader to hold and for which fight; whether to spend Mosh Pit's panic or calm and shut;
  when Up to Eleven is worth panicking a full cage.

### 5.3 The Giveaway

- **Act 2 (17):** Surprise! ×3, Put Up Bars ×3, Duck ×2, Hello, Prize Nobody Asked For ×2, Give It Away, Gift Card,
  Bargain Bin ×2, Bars on the House, Free Samples. Trophies: Gift Bag, Ribbon Cutting, Donation Box.
- **Act 3 (21):** Surprise! ×3, Put Up Bars ×3, Duck ×2, Hello, Prize Nobody Asked For ×2, Give It Away, Gift Card,
  Free Samples, Bargain Bin ×2, Bars on the House, Grand Prize, Empty the Warehouse, Biggest Giveaway Ever, Truth or
  Dare. Trophies: + The Prize Wheel, Stunt Mat.
- **Route.** Scalers: Bargain Bin, Grand Prize, Bars on the House, Pick a Winner, Empty the Warehouse, Biggest Giveaway
  Ever (cards used up this fight). Partners: every used-up card and every give-away (section 4.4). Alone the count is
  0: Bargain Bin is a Surprise! that can throw a card away.
- **Spike at a boss.** By turn 3 two prizes, a Gift Card, Free Samples, two give-aways and a dare are 7 used up:
  Bargain Bin 36, Bars on the House 27. Empty the Warehouse with four in hand: 12 used up, 60 on every loose thing.
- **Its price.** The count is the deck itself: a long fight leaves him a thin draw pile, and a fight not won when it
  runs dry is lost. The prizes take moves only once each (section 9 of the synthesis stands).
- **Late decisions.** What to give away (a kept card may go for the fight); hold a prize for the boss's big hit or
  spend it for the count; when to empty the hand.

### 5.4 The Full House

- **Act 2 (17):** Surprise! ×3, Put Up Bars ×3, Duck ×2, Hello, Everybody Back In, Bump in the Night ×2, Conga Line,
  Room for One More, Group Hug, Last One In, Domino Effect. Trophies: Clicker, Sardine Tin, The Stick of Chalk.
- **Act 3 (21):** the same, + Full House, Group Hug, Head Count, Squeeze In. Trophies: + Group Rate, Mixed Bag.
- **Route.** Scalers: Conga Line, Room for One More, Group Hug, Group Photo, Head Count, Peer Pressure, Squeeze In.
  Partners: Everybody Back In, Last One In, Domino Effect, Full House, Bump in the Night (things in together). Alone a
  starter turn cages one or two: Conga Line is 3 to 6 on the rest.
- **Spike in Act 3's gate crowd** (five things and the walked-past Hard rooms). Everybody Back In down. Two Bumps (8 on
  all, cage calm); Last One In runs the biggest in: a third of its nerve on every loose thing, and each that reaches
  its nerve does the same. Conga Line: 3 for each in the cage on the rest. Group Hug: 3 + 5 a head. One cell of six:
  36 prize money.
- **Its price.** Every head is push on one set of bars (synthesis 8.3: "its fuel is its own bill"); Group Hug and
  Squeeze In pay part of it, the rest is bars or a hold. Full House is Loud 4 on everything it sent in.
- **Late decisions.** Who runs in first so the chain reaches the rest; how many heads one set of bars can hold; one
  big cell (money) or two safe ones.

### 5.5 The Build

- **Act 2 (17):** Surprise! ×3, Put Up Bars ×3, Duck ×2, Hello, Scaffolding, Steel Bars, Lean In Hard, Double Up,
  Rattle the Bars ×2, Show Them the Cage, Toolbelt. Trophies: Rebar, The Old Padlock, Wheelbarrow.
- **Act 3 (21):** the same, + Deluxe Cage, Spare Parts, Check the Locks, Solid Gold Bars. Trophies: + Toolbox,
  Ninety-Nine Doors (boss).
- **Route.** Scalers: Rattle the Bars, Show Them the Cage, Double Up, Behind the Bars, Check the Locks (his bars).
  Partners: the keepers (Scaffolding, Spare Parts, The Old Padlock, Wheelbarrow, Ninety-Nine Doors) and the makers
  (Deluxe Cage, Rebar, Steel Bars, Lean In Hard, Toolbelt, Solid Gold Bars). Alone, a door takes every bar: the readers
  read one turn's bars, Rattle about 9.
- **Spike at a boss.** Scaffolding down: each door keeps its surplus. Steel Bars, Lean In Hard and two Put Up Bars
  with Rebar: 36. Double Up (5 with Rebar, then doubled): 82. Rattle: 41 on every loose thing, 41 stand. Show Them
  the Cage: 13 down, 26 on him.
- **Its price.** Bars are not Fright: the route needs two turns to turn them into a run-in, and every spender leaves
  the cage barer for what it sends in. Solid Gold Bars spends the shop's money.
- **Late decisions.** Spend the bars as Fright or keep them for the push; which door to let take the bars; money for
  Nan or for Solid Gold Bars.

### 5.6 Dares, the risk lean

No archetype of its own: each dare is a strong card with a bet, and each bridges into a route (Last to Leave and Poker
Chip into the Build, Double Dare and Crowd Pleaser into the Show, I Bet I Can into the Volume, every dare into the
Giveaway's count). Trophies that lean in (B1.4): Stunt Mat, Lucky Coin (soften), Double or Nothing, High Roller, Side
Bet, Crowd Pleaser, Poker Chip (raise the upside).

### 5.7 Routes are separate

| Pair | Shared partners | Why separate |
|---|---|---|
| Show, Volume | Hype Man | the Volume's readers read no Hype; the Show's read no noise |
| Volume, Full House | Full House (Loud 4) | the House's makers are quiet (Bump, Last One In, Domino, Everybody Back In) |
| Giveaway, any | the dares | the Giveaway reads a count no other route makes on purpose |
| Build, Full House | Group Hug, Squeeze In (bars) | the House reads heads, the Build reads kept bars |

Hybrids a run may end on (LN235): Show and Volume (Hype Man, Thumbnail Face, Reaction Shot), Giveaway and Show (Pick a
Winner, Double Dare, Crowd Pleaser), House and Show (Group Photo, Fan Mail, The Crowd Goes Wild), Build and Giveaway
(Bars on the House, Last to Leave, Poker Chip).

## 6. Systems that multiply

- **Cards that grow a count:** Hype makers, bar makers, used-up makers, run-in makers.
- **Cards that multiply without naming it:** Instant Replay (an act twice), Boo! Boo! Boo! with Jittery (more hits),
  Megaphone (every aimed card), Spooked (every Loud twice on one thing), Louder! and Make Some Noise! (Loud doubled),
  Up to Eleven (every card big), Everybody Back In and Domino Effect (per run-in), Conga Line and Like and Subscribe
  and Panic Room (per thing), Training Montage (every card's better face), Deluxe Cage and Rebar (per bar card).
- **Two winning builds whose largest channel differs:** the Show (one aimed card: The Unboxing at 162) and the Volume
  (every loose thing: Air Horn at 115 on each). The House (the chain) and the Build (bars turned to Fright) are third
  and fourth channels.
- **The run's four systems** stand (plan `growth`): the deck, Ruth's pages, trophies, the block. The block now pays
  into fights too: Studio Audience, The Tally Wall, Tally Marks.

## 7. No cap for safety, power with a price, answers priced low

- **No cap.** No card or trophy switches growth off above a size; no scaler is once a fight; every reader grows with no
  top. The plays-a-turn limit is the only stop for loops (Instant Replay cannot replay itself: it acts on the next card).
  Trophies that act on the first card of a turn lift a maker, never the scaler.
- **Power with a price.** Go Viral and Premiere Night corner every loose thing; Empty the Warehouse and Biggest Giveaway
  Ever eat the deck; Solid Gold Bars spends the shop's money; Up to Eleven and Make Some Noise! panic the cage;
  Full House is Loud 4 into the cage it just filled; Triple Dare's three forfeits come to 30 health; every boss trophy
  carries a drawback. Dare cards sit above their plain shape (4.7).
- **Answers, priced by reach.**

| Strategy | Answer | Price |
|---|---|---|
| a hider (and SCP-3125's hiding, A4) | Found You!, Flashlight, Night-Vision Camera | common, quiet or a card's own scare |
| a guard's Cut the Bars | Steel Bars' weld | common, quiet |
| a thing Cornered by bursts | Got You Again | common, Loud 1 |
| a boss's count | Lose Count | common, used up |
| a thing past its nerve (LN153) | Duck (kept), Hold Still, Quiet on Set!, Bump in the Night, Mosh Pit, Reaction Shot | starter to uncommon |
| one thing | Last One In, Domino Effect | uncommon, Loud 1 |
| the room | Full House (runs in all at half), You Won a House! (all lose a move) | rare, used up, Loud 4 |

## 8. Trophies (56)

Every trophy's passives are read by a module by its id, as the probe's are (`content/relics.ts`), unless "core" says a
core passive does it. "Arch" is the lean.

| Key | Name | R | Arch | Does | By |
|---|---|---|---|---|---|
| indoor | Indoor Voice | U | aimed | cards of Loud 1 make no noise | cage |
| bullhorn | The Bullhorn | U | Volume | the first card of Loud 3 or more each turn is Loud 4 more (was 3) | cage |
| earplugs | Earplugs | R | Volume | the noise never reaches the cage | cage |
| padlock | The Old Padlock | U | Build | the first door each fight takes only the bars it needs | cage |
| spare_key | Spare Key | U | hold | holding the door costs 1 health a bar short | cage |
| padded | The Padded Cage | U | burst | the first burst each fight leaves nothing Cornered | cage |
| chalk | The Stick of Chalk | C | House | a door on two or more: his next card also frightens every loose thing 3 | cage |
| popper | Party Popper | C | Volume | the first card of Loud 3 or more each turn draws a card | cage |
| biscuit | The Biscuit Tin | C | Show | Hype 3 at each fight's start | cage |
| ring_light | Ring Light | C | Show | Hype +2 each time a door shuts (was 1) | cage |
| confetti | Confetti Cannon | U | Show | a card that spends all his Hype spends half (now Premiere Night too) | cage |
| pleaser | Crowd Pleaser | U | risk | Hype +2 for each dare taken | cage (`dared`) |
| stunt_mat | Stunt Mat | C | risk | the first forfeit each fight costs nothing | dare |
| double | Double or Nothing | U | risk | a won dare pays twice | dare |
| mixed_bag | Mixed Bag | R | variety | a cell of two classes or more pays double | cage |
| green_screen | Green Screen | U | Show | the first Hype he gains each turn is 2 more | cage |
| fan_mail | Fan Mail | C | Show, House | Hype +1 for each thing shut in | cage |
| teleprompter | Teleprompter | R | Show | at each turn's start, a card for every 10 Hype | cage |
| studio_audience | Studio Audience | R | Show, block | at each fight's start, Hype +2 for each cell of three or more on his block | cage |
| subwoofer | Subwoofer | U | Volume | the big noise counts cards of Loud 2 or more | cage |
| feedback_pedal | Feedback Pedal | C | Volume | the first card of Loud 3 or more each turn puts up bars equal to its Loud | cage |
| decibel_meter | Decibel Meter | C | Volume | as his turn ends, Block equal to half the big noise | cage |
| echo_chamber | Echo Chamber | R | Volume | half the big noise carries into his next turn | cage |
| gift_bag | Gift Bag | C | Giveaway | each card he plays that is used up: Block 3 | cage |
| ribbon | Ribbon Cutting | U | Giveaway | each card he plays that is used up: every loose thing 2 Fright | cage |
| prize_wheel | The Prize Wheel | R | Giveaway | each card he plays that is used up draws a card | cage |
| donation_box | Donation Box | C | Giveaway | as a fight closes, 2 prize money for each card used up in it | cage |
| clicker | Clicker | C | House | Block 2 each time a thing runs in | cage |
| sardine_tin | Sardine Tin | U | House | everything in the cage pushes 1 less | cage |
| group_rate | Group Rate | U | House | a cell of three or more pays its head count again | cage |
| turnstile | Turnstile | R | House | each door shut in the middle of a turn draws 2 cards | cage |
| rebar | Rebar | C | Build | each card that puts up bars puts up 2 more | cage |
| toolbox | Toolbox | C | Build | 8 bars up at each fight's start | cage |
| hard_hat | Hard Hat | C | Build | Block 4 each time a door shuts | cage |
| wheelbarrow | Wheelbarrow | U | Build | a third of the bars a door takes stay up | cage |
| tally_wall | The Tally Wall | U | days | at each fight's start, 3 bars for each cell with a hundred days on its door | cage |
| lucky_coin | Lucky Coin | C | risk | a lost dare's forfeit is 3 less | dare |
| high_roller | High Roller | U | risk | each dare taken bets one more head and pays double | dare |
| side_bet | Side Bet | U | risk | each dare won gives back 4 health | dare (core heal) |
| poker_chip | Poker Chip | C | risk | 5 bars for each dare taken | cage (`dared`) |
| night_vision | Night-Vision Camera | C | answer | hiders show their intent from the fight's start | cage |
| first_aid | First Aid Kit | C | any | heal 5 as each fight closes | core (`caseClosed` → `heal`) |
| stress_ball | Stress Ball | C | calm | the first calm each turn: Block 4 | cage |
| sticky_note | Sticky Note | U | any | the leftmost card of his hand stays as the turn ends | core (`endOfTurnKeep`) |
| tripod | Tripod | U | any | draw 2 at each fight's start | core (`encounterStart` → `draw`) |
| clapperboard | Clapperboard | R | any | the first card each fight does its act twice | core, *replay* |
| variety_pack | Variety Pack | U | variety | a door on two classes or more draws a card at his next turn's start | cage |
| catch_release | Catch and Release | U | burst | Hype +3 for each thing a burst lets out | cage |
| counting_gloves | Counting Gloves | boss 1 | any | draw 6 a turn; every thing's hits land 1 harder | core `drawPerTurn` + cage |
| ninety_nine_doors | Ninety-Nine Doors | boss 1 | Build | every door takes only the bars it needs; holding the door is not offered | cage |
| number_99 | Number Ninety-Nine | boss 1 | Show | Hype 12 at each fight's start; Ruth reads no pages | cage + core `economy studyUpgrades` |
| seekers_lamp | The Seeker's Lamp | boss 1 | aimed | each aimed card frightens its target 4 more; everything starts each fight Cornered | cage |
| tannoy | The Tannoy | boss 2 | Volume | every card is Loud 1 more; the big noise counts cards of Loud 2 or more | cage |
| ledger | The Director's Ledger | boss 2 | block | cells pay three times; Rest rooms heal nothing | cage + *restHeal field* |
| wedge | Shelter Door Wedge | boss 2 | Build | 20 bars up at each fight's start; a burst corners everything it lets out twice | cage |
| staff_rota | Staff Rota | boss 2 | any | the first hand of each fight is 8 cards; 4 a turn after it | core `drawPerTurn` + cage |

- **Shares** (LN177, section 8 of the share note: at least 3 trophies acting on each core mechanic, one its own):
  Fright 9 (Indoor Voice, Bullhorn, Chalk, Ribbon Cutting, Seeker's Lamp, Earplugs, Tannoy, Subwoofer, Echo Chamber),
  bars 11 (Padlock, Rebar, Toolbox, Wheelbarrow, Tally Wall, Feedback Pedal, Poker Chip, Ninety-Nine Doors, Wedge,
  Sardine Tin, Spare Key), Hype 10 (Tin, Ring Light, Confetti, Pleaser, Green Screen, Fan Mail, Teleprompter, Studio
  Audience, Catch and Release, Number Ninety-Nine).
- **Limits lifted with a price kept** (L21): Earplugs, The Old Padlock, Wheelbarrow, Ninety-Nine Doors (no held door),
  Echo Chamber (half), Sardine Tin, Spare Key.
- **Variety** (L28): Mixed Bag, Variety Pack, beside Mixed Company, Ages 1 to 100, Never Seen This Before.
- **Every mechanic action has a trophy that rewards it**: a door (Ring Light, Hard Hat, Fan Mail), a mid-turn door
  (Turnstile), a run-in (Clicker), a calm (Stress Ball), a hold (Spare Key), a burst (Catch and Release, Padded Cage),
  a dare (Crowd Pleaser, Poker Chip), a used-up card (Gift Bag, Ribbon Cutting, The Prize Wheel).
- **Nan's opening** (LN125, LN364): three of nine, no two of one lean: The Biscuit Tin, Fan Mail (Show); Party Popper,
  Feedback Pedal (Volume); Gift Bag (Giveaway); Clicker (House); The Old Padlock, Toolbox (Build); Lucky Coin (risk).
- **Boss trophies** (ask `G2-boss-trophies`, LN325): each boss room but the last offers three of its own four,
  leavable; each is a large lift with a drawback, so it is a choice among a few and never a free take (LN319).

## 9. What the engine cannot express yet

None needs a new module member or a promise changed; each is a word the cage's `cardOp`, its trophy reads or its words
learn, or a need of core.

**In the cage module (the gameplay lane):** new card events, each with its words and its `scales` count.

| Event | Does | Cards |
|---|---|---|
| `findAll` | every hider is found | Found You!, Flashlight |
| `uncount n` | a thing that counts loses n of its count, to 0 (the port's `count` with a negative) | Lose Count |
| `jitter n` | it is Jittery n | Peekaboo |
| `hush` | the next card this turn is quiet | Quiet on Set! |
| `scareStarstruck n` | every Starstruck thing takes n | Fan Meet |
| `blockByHype n` | n Block for each Hype, kept | Merch Drop |
| `stream n` (power) | at each turn's start, Hype +n for each loose thing | Live Stream |
| `onCamera` | it is On Camera | Thumbnail Face |
| `multHype n` | his Hype times n | Go Viral |
| `cornerLoose` | every loose thing is Cornered once more | Go Viral, Premiere Night |
| `premiere n` | spend all his Hype; the target takes n for each | Premiere Night |
| `mosh n` | every loose thing takes n percent of the panic in the cage; then the cage is calmed | Mosh Pit |
| `stack` (power) | each card of Loud at the big line or more puts up bars equal to its Loud as it lands | Speaker Stack |
| `loudUp n` | this turn every other card is Loud n more | Up to Eleven |
| `starLoose` | every loose thing is Starstruck | Free Samples |
| `giveaway n` (power) | each card used up: every loose thing takes n | Biggest Giveaway Ever (core need 3 for give-aways) |
| `scareByHeads n`, `barsByHeads n`, `hypeByHeads n`, `scareLooseByHeads n` | n for each thing in the cage | Room for One More, Group Hug, Group Photo, Conga Line |
| `passOn` | the next loose thing on the board takes Fright equal to the target's Fright | Domino Effect |
| `runAll` | every loose thing at half its nerve or more runs in now | Full House |
| `scareLooseByClasses n` | every loose thing n for each class in the room | Ages 1 to 100 |
| `weld` | no move takes bars off the cage until his next turn | Steel Bars |
| `cheapHold n` | this turn a held door costs n health a bar short | Lean on It |
| `needOnly` | this turn a door takes only the bars it needs | Spare Parts |
| `spendBars n` | take down n percent of the bars; the target takes twice that | Show Them the Cage |
| `barsUp n` (power) | every card that puts up bars puts up n percent more | Deluxe Cage |
| `drawMore n` (power) | n more cards at each turn's start, through the port | Night Shift |
| `barsByHundreds n` | n bars for each cell of the block with a hundred days (`run.mech.cage.cells`) | Tally Marks |
| `goldBars` | spend all his prize money, a bar for each (core need 4) | Solid Gold Bars |

Also in the module: the routes `giveaway`, `house` and `build` and their groups (`types.ts` `Route`, `CardGroup`);
the scales counts "cards used up this fight", "things in the room", "Cornered on it", "classes in the room", "cells
with a hundred days" and their words in `plan.scalesSaid`; Starstruck's `ticks: never` and note; On Camera's and
Jittery's chips and Jittery's `CountDef`; 41 new trophy keys; the words for core's `pocket` ("stays in hand", as
`Words.exhaust` says "Used up"); Nan's list of nine (`firstChoice` draws three); the economy's rare pity and the
boss's rare tier (section 10).

**In core (the harness's; the seat that builds this files each as an ask):**

1. `replay`: the next card played this turn does its act twice (Instant Replay, Clapperboard). Core runs a card's
   operations; the cage cannot run core's `block` or `draw` again.
2. `tierUp`: every card in hand at its better face for the fight (Training Montage).
3. A trigger on a card used up from the hand (`exhaustFromHand`), for Biggest Giveaway Ever and the Giveaway trophies to
   hear give-aways as well as plays (the cage hears a used-up card played itself).
4. A module verb to spend the run's prize money in a fight (Solid Gold Bars).
5. An economy field for a Rest room's heal (The Director's Ledger), or another drawback in its place.
6. Whether the turn search grows the choice `exhaustFromHand` pauses for (Give It Away, Bargain Bin, Clear the Shelves,
   Empty the Warehouse); where it does not, the measuring player cannot play the Giveaway (LN90).

## 10. Offers, rarity, and what a run shows

- **Offers exceed takes in every act.** A route through an act's plan crosses about seven fights, one or two Hard
  rooms, a Shop, Stores and a Rest. Cards: about 7 × 3 + 2 × 3 + 5 + the boss's 3 = 35 offered, at most about 10
  taken. Trophies: Hard rooms 2 × 2, Stores 2, the Shop 2, the boss 3 (+ Nan's 3 in Act 1): 11 to 14 offered, at most
  5 taken.
- **Proposed odds** (draft, A6 tunes): normal fights 55 / 38 / 7 percent, Hard 35 / 45 / 20; a boss offers rares only
  (B5.14-rarity-boss); rare pity as the reference: `rarePity: { start: -500, perCommon: 100 }` (the chance of a rare
  rises a point each common offered until a rare is seen).
- **What a run shows** (LN333, LN334, LN364; an estimate to be measured at F3): over three acts about 45 common, 33
  uncommon and 14 rare offers. A given uncommon shows in about 55% of runs and a given rare in about 47%, against the
  reference's 62 to 65% and 44 to 50% and the line's 67%; a given non-boss trophy in about 45% of runs. Commons (35)
  show less than the reference's 92%, which is no fault (the band reads commons only).

## 11. Shares (LN177, LN189)

Of 104 card kinds (the starter's 4 and the 100):

| Core mechanic | Strict (makes or pays) | Wide | Floor |
|---|---|---|---|
| The cage: Fright | 55 (53%): every scare and every loud card | + the calms and Jittery's and Spooked's appliers | 6.7% and 5 cards |
| The cage: bars | 26 (25%) | + the 4 calms that keep a cage holding | same |
| The show: Hype | 20 (19%) | + On Camera's readers | same |
| The price ordinary cards pay: Loud | 43 of 104 carry it | | the reference's exhaust, 14 of 75 bearers |
| Used up (core's exhaust as a price) | 32 make it, 6 read it | | |

Each count of a core mechanic has makers in several shapes (once, spread, every turn, from another action, on a
run-in, on a door), a multiplier (Go Viral, Double Up, Make Some Noise!, Deluxe Cage), a converter that spends what it
reads (Rattle, Behind, Show Them the Cage, Mosh Pit, Reaction Shot, Cool Down, Premiere Night), a cash-in timed by the
player, and trophies that change which maker is best: section 6 of the share note's parts, by name.

## 12. The most broken things a player could do with this pool, worst first

1. **Instant Replay on Go Viral, then Megaphone.** Hype ×9 in one card (10 to 90); every aimed card then lands 90
   more, Crowd Barrier is 186 bars. Any gate in one turn. Its price (every loose thing Cornered twice) is nothing once
   the turn wins.
2. **Up to Eleven under Make Some Noise!, with Air Horn and Wall of Sound held.** Every card of the turn is big and
   doubled: big noise 40 or more, Air Horn 160 on every loose thing, Wall of Sound 126 bars. Any room or gate in one
   turn.
3. **Empty the Warehouse at a boss's third turn.** Fifteen used up with The Prize Wheel drawing back: 75 on every loose
   thing, then Biggest Giveaway Ever's 3 a card on top. Leaves the deck nearly empty: a miss loses.
4. **Solid Gold Bars after an act without shopping.** About 150 prize money becomes 150 bars; Double Up makes 300;
   Rattle the Bars puts 150 on every loose thing.
5. **Ninety-Nine Doors in the Build.** Every door keeps its surplus all run; with Deluxe Cage and Rebar the bars reach
   the hundreds by a boss's third turn, and Rattle and Show Them the Cage turn them into Fright every turn.
6. **Everybody Back In, Domino Effect and Conga Line in Act 3's gate crowd.** One run-in cascades through six things;
   one cell of six pays 36, 72 under Mixed Bag, and 6 more under Group Rate.
7. **Triple Dare under High Roller, Double or Nothing and Crowd Pleaser in a room of five.** Bets of 3, 4 and 5 paying
   four times: 240 prize money from one door, or about 30 health when it misses.
8. **Thumbnail Face on two things and the Volume's hand.** Each loud card gives Hype for each On Camera thing: 8 to 10
   Hype a turn feeding a held Unboxing, in a deck with no Hype maker.
9. **Live Stream, Green Screen and Teleprompter at a boss with calls.** Hype each turn, then a card for every 10 Hype:
   hands of 8 or more by turn 4.
10. **Night Shift with Previously On, Read Me the Rules and Truth or Dare.** Every card free and six drawn a turn: 8
    plays a turn.
11. **Training Montage on a turn-one hand of route cards.** Every card in hand at its better face for the fight.
12. **Speaker Stack with Echo Chamber.** The noise puts up its own bars and half of it carries: the Volume holds its
    own panic.
13. **Peekaboo twice, then Boo! Boo! Boo! under Megaphone.** Jittery 6: three hits of 9 and Hype on the card.
14. **A Hundred Days taken twice, with The Tally Wall and Tally Marks.** By Act 3, eight hundred-day cells: 24 bars at
    each fight's start, Tally Marks 44.
15. **Panic Room in Act 3's rooms.** 4 Block a thing, 24 in a room of six, on an uncommon with no condition.

## 13. The owner's rows and the lines this stage carries

- **L52, L102, B5.21-card-words.** No text is written; each card is operations the cage words. Every name is four
  words or fewer (ask `T7-name-five`: Never Seen This Before, Prize Nobody Asked For).
- **L122, L124, B5.24-routes, LN13.** Five routes, each with partners named and a spike (section 5); none reaches its
  height alone, and none is a lasting effect that grows by itself.
- **P6 (fire census).** Not read: a design, unbuilt. Each card's fire is the builder's to prove in self-play.
- **P8, LN7.** A Hundred Days and its hundred unchanged.
- **B5.14-rarity-boss, B5.14-rarity-guidelines.** A boss offers rares and its own trophies; rare pity proposed; Night
  Shift, Training Montage and Instant Replay are rares that are simply welcome.
- **LN70 (far stronger), LN380.** Candidates to read first: Panic Room, Take Cover, Prize Nobody Asked For, You Won a
  House!, Night Shift.
- **B5.27-map-made, the page rows (B5.29-*).** Not this design's: the map and the client are untouched.
- **LN75, LN77.** The starter stays weak; every pool card is meant to beat the card beside it; give-away cards lessen
  a larger deck's cost inside a fight.
- **LN79, LN81, LN85, LN86, LN88.** Each weak probe card is retuned with its theory (4.9); used-up cards that are weak
  in a fight give the Giveaway its count.
- **LN90.** The pilot must play a give-away and a held reader; core need 6.
- **LN154, LN153.** No card makes a state the player cannot leave: no card undoes his work, and six cards calm or
  answer a thing past its nerve.
- **LN172, LN174, LN175.** One new count on the screen (Jittery) with its own decision (many aimed hits, not noise);
  On Camera is a mark; no count does another's job.
- **LN177, LN189.** Section 11, by parts.
- **LN233, LN235, LN332, LN334, LN340.** 100 cards, 56 trophies, five leans and four hybrids; section 10's estimates.
- **LN296, LN380.** No card wins a run alone: every spike needs partners, and every route still decides late (5.1 to
  5.5).
- **LN323, LN324.** Every offer can be left; a strong deck refuses most (five leans, small decks win, LN75).
- **L2, L21, L25, L27, L28, L34, L116, L133, P1.** Sections 3, 5, 7, 8; Starstruck reworked (L116); the always-taken
  candidates are listed above (L34).
- **P17.** The report ends on done and open, with no follow-up automation.
- **B5.13-weak-caller, LN10, LN12-cage, B1.4.** Summons are A4's; every name sends up a format and none names a real
  video; nothing is killed; seven risk trophies.
- **LN137, LN139, LN141, LN297.** Late decisions in 5.1 to 5.5; trophies that lift the starter keep a price or a place
  (Rebar lifts Put Up Bars by 2, LN139 allows it); no card turns Block into Fright while the Block still stands (Behind
  the Bars spends the bars); no scaler counts what the starter holds (no starter card is big, used up, or Hype).
- **LN153, LN170, LN171, LN173, LN176.** Calms in four shapes; decisions added; the days and the block have jobs; the
  pot stays gone; 51 new cards on the cage, the bars, Fright and Hype.
- **LN237, LN238.** Every new card was added for a partner already in the pool (section 5's partners); unstated
  synergies, for the measure to find: Mic Feedback under any big card; Lose Count after a prize (the count counts the
  lost move); give-aways on Hard's Buffering; Quiet on Set! before Premiere Night after a run-in; Domino Effect after
  Double Take; Peer Pressure after Full House; Squeeze In after Up to Eleven; Got You Again after Catch and Release's
  burst; Show Them the Cage under Wheelbarrow; Panic Room and Like and Subscribe in the gate's crowd.
- **LN319, LN325.** Trophies come as a choice of two or three, or behind a Hard room or a boss.
- **LN333.** Section 10.

## 14. Asks

- `T5-second-route` (to gameplay, this stage): answered in design only (sections 1, 4.3, 5.2, and three more routes).
  Not answered with `pnpm yard ask`: the ask wants three acts in ten at Act 2 on the trusted player, which only a
  built pool can show. The seat that builds A3's pool answers it with the reading.
- Design input taken, not closed here: `T7-name-five` (both names), `T7-days-job` and `T5-block-job` (Tally Marks, The
  Tally Wall, Studio Audience), `T7-plays-itself` (section 1), `T7-cold-words` (dares now in three rarities and seven
  shapes; classes named by Mixed Company and Ages 1 to 100), `G2-boss-trophies` (eight boss trophies).
- No ask filed: section 9's core needs are this design's, and are filed by the seat that builds whichever design the
  stage keeps.

## 15. Decisions the owner may overrule

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Five archetypes, where the plan names two | two routes and the crowd and bars as bridges (synthesis 8.3) | LN256 asks the bars' and crowd's families for decks of their own or bridges; T5's Volume cleared 0 acts of 40, so one sure route is not enough | keep `plan.archetypes` at two; the Giveaway, House and Build cards stay as bridges |
| The Volume's readers stay in hand (core `pocket`) | a noise count that lasts the fight | a lasting noise would be Hype under a new name (LN174); the reading had the reader in hand on 14 of 34 noise turns and not with the noise | drop `pocket` from Air Horn and Wall of Sound; Echo Chamber stays the only carry |
| The Giveaway reads core's used-up count | a new count of the cage's | the reference's deepest mechanic is a price ordinary cards pay (share note section 6, exhaust); core keeps the count and words it already | cut 4.4's readers; the used-up cards stay as plain cards |
| Starstruck lasts until shut in | its next move only | L116: a status gone with its turn is weak; promise 25 lets a status end at a cage | set `ticks: "sideEnd"` back |
| Structural duplicates given jobs, not cut | cut Steel Bars, Jump Scare, Found You! as Put Up Bars' and Surprise!'s larger numbers | the brief: two cards of one structure are one card; the census reads each of the six paying | restore their probe operations |
| No asks filed and `T5-second-route` not answered | file section 9's core needs now | a blind draft's needs are not the stage's until a design is kept | file them from section 9 |
| Promise 17's four readers get floors | price them as a boss's cards | promise 17 leaves the four to A3 to floor or price; floors keep them in a hand of five | take the floors off; promise 17 stands as worded |

## 16. Done and open

**Done.** One complete pool, blind: the starter, 100 reward cards in five archetypes and a risk lean, each as
operations; 56 trophies; the statuses; each archetype's best deck at Act 2 and Act 3, card by card, with its route,
spike, price and late decisions; the systems that multiply and two builds of different channels; answers by price;
offers by act; shares; every operation the engine lacks; fifteen broken plays. Every new name checked with `titles.py
check` against the SCP Wiki's titles (one collision, Revolving Door, renamed Turnstile); the titles list lints clean
(LN30).

**Open, worst first.**

1. Nothing here is measured: the routes, the census, the strength reading and the pool's shares are a design's until
   built and read.
2. Section 9's core needs (replay, tierUp, a used-up trigger, spending prize money, a rest-heal field, the search's
   give-away choice) are not filed.
3. `T5-second-route` waits on a built pool's reading.
4. The broken list's first two lines may need prices before the census runs, or the census may read them far stronger
   (LN380 allows it; LN296 asks no cruise).
