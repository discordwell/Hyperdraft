# T5 r2 p0: looker-rules

Stage T5 (probes) of `beast`, round 2, the look through the rules and the owner's rows. I read the decided rules
(`docs/yard/beast/mechanic/synthesis.md` sections 1 to 10), the plan's promises (`bible/plan.ts`), the forks as closed
(`bible/forks.json`), and the code that plays them (`mechanics/pen/*`, `mechanics/dare/*`, `content/*`) in the
gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `653c1d7a4`, nothing uncommitted). I did not
trust the builders' tests: each finding below was seen on the real pack with a probe of my own. The probes are in my
scratch folder, `yard-trunk-lanes/beast/scratch/T5/r2/p0/looker-rules/`. Each runs as `node <file>` from there.

Seven findings for the fixer, worst first. One more item is the band check's own fault and is listed under "Open".

## Findings

### 1. The One with the High Ceiling holds a pen with no bars for ever (worst 4)

- **Rule.** Synthesis 7.3 and the trophy's words: the pen never bursts, what the bars cannot hold rattles twice as
  hard, and when the rattle takes the last bar everything in it walks out. "So the trophy turns a burst into a leak
  with a turn or two to mend it, and bars matter as much as before."
- **What the game does.** A pen with 0 bars, or one whose last bar a guard's Cut the Bars takes, never leaks. The
  rattle takes `Math.min(pen.bars, ...)` = 0, so it chalks nothing, and the walk-out fires only when
  `chalked > 0 && pen.bars === 0` (`mechanics/pen/press.ts` `rattle`). Everything behind the door stays held, loses
  its move every turn, and rattles nothing. The scarecrow keeps frightening the rest in. Bars stop mattering.
- **Seen.** `ceiling-real.ts`: the boss fight with the trophy, every thing at its nerve, no bars. The Counting Man and
  both moths run in at the first press and stay held for 8 turns: the Beast's health stays 70, days 0, no event but
  `held`. `ceiling.ts` shows the same on the fake room, with a loose moth walking in for free on turn 5.
- **Rows.** LN74 (the last boss never acts at all), LN70 (one ability far stronger than every other; the strength
  check reads cards only, so it cannot see a trophy).

### 2. Under the burst arm "stays", a room can become uncatchable, and the Beast dies in a burst loop (worst 3)

- **Rule.** Promise 4 and the fork's closing: a burst lets things out with their Fright and panic, so they run
  straight back in at the next press, and "a turn can win the burst back at the next press".
- **What the game does.** The bars go to 0 at each burst. The things are at their nerve, so they run in at every press
  (the run is no choice, promise 3), and each loud bar card adds to their panic. When what stands at its nerve pushes
  more than the best one turn of bars, the pen bursts at every press, the things act riled every turn, and nothing ends
  it. In The Drains the rat swarm and the moth push 17 plus panic; the starter's best hand puts up 16 bars at Loud 2.
- **Seen.** `burst-loop.ts` (reference player, Act 1's eight fights from full health, 10 dev seeds a deck):

  | Arm | Deck | Fights won | Bursts | Fights bursting twice running | Longest run | Lost while bursting 3+ running |
  |---|---|---|---|---|---|---|
  | stays | starter | 79/80 | 0 | 0 | 0 | 0 |
  | stays | starter + Duck | 79/80 | 13 | 1 | 13 | 1 |
  | stays | starter + Read Me the Rules | 77/80 | 19 | 3 | 7 | 3 |
  | half | starter | 79/80 | 4 | 0 | 1 | 0 |
  | half | starter + Duck | 80/80 | 5 | 0 | 1 | 0 |
  | half | starter + Read Me the Rules | 79/80 | 10 | 0 | 1 | 0 |

  Every fight that burst twice running under stays was lost in the loop; under half no burst followed a burst.
  `burst-trace.ts` prints two such fights turn by turn: The Drains, a burst at every press from turn 2 to the last.
- **Why the fork's reading missed it.** Its populations are decks of seventeen and more, whose one turn of bars meets
  the push. The run's own early decks are the starter and a card or two. The share stays under one in twenty here
  (3.75% at worst), so the direction's number holds, but the reason written for closing on stays does not.
- **Also.** The strength lab reads quiet extras below no card in the starter (Tally worth -3.4, `runs/beast/lab/strength.md`).
  `tally.ts` shows any eleventh card (Tally, Read Me the Rules, a Duck) takes the reference player from 0 bursts to 41
  to 71 in 80 fights. That is this loop, not Tally. Read Tally again once the loop is mended.

### 3. LN37 (1) is still not settled in the pen's rules (worst 3)

- **Row.** LN37 (1): what a deck of only quiet bars and Block pays is settled in the pen's rules, with more than one
  answer tried. LN32: the player who plays every card loses with any deck.
- **What the game does.** Bars still pile with no top while the pen stands open, and nothing takes a bar from an
  empty pen (`press.ts`: bars fall only to the rattle of a held thing, a burst, a shut, a cut).
- **Seen.** `quiet-vs-plain.ts` (the triage's `quiet.ts` with plain decks beside it; plays-everything, 20 dev seeds,
  from full health): the quiet deck of seventeen wins 120/160 of Act 2's fights and the plain deck 18/160; at
  twenty-four, 91/160 and 45/160 of Act 3's. Acts cleared: 0/20 for all four. It pays in nerve over an act, but no
  rule says so, and no other answer has been tried.

### 4. Crowd Pleaser's Fright bypasses the pen, so it makes no panic (worst 2)

- **Rule.** Synthesis 2.1 and promise 24: every point past a thing's nerve is panic. LN36: every scare is the pen's
  own event, and the pen writes a thing's health itself.
- **What the game does.** `mechanics/dare/index.ts` `turnStart` deals Crowd Pleaser's Fright as a core `dealHit` on
  each loose thing. The pen's `frighten` never sees it, so Fright past the nerve is lost, not kept as panic. The text
  game tells it as a hit.
- **Seen.** `pleaser.ts`: a moth at Fright 7 of 8, two dares open. At the next turn's start it takes 2. It ends at
  Fright 8 with no panic recorded (`pen.past` is `{}`); the rule gives 9, pushing 1 more.
- **Fix's shape.** The dare asks the pen to frighten (an event the pen hears), or Crowd Pleaser becomes the pen's.

### 5. Nan's hatch sells no trophies, which the rules say it does (worst 2)

- **Rule.** Synthesis 6: the block pays prize money "which Nan turns into cards and trophies". 7.3 and 10.2: Nan's
  three things are one trophy for each route.
- **What the game does.** `content/index.ts` `economy.fence` is `{ cards: 5, relics: 0 }`. `relicPrice` is stated and
  nothing reads it. Gold buys cards and a removal only.
- **Rows.** LN81: a card whose worth is a resource is sound only when the resource buys something. The round's open
  items already name unspent prize money (45 to 121 gold a run) and the dare's run that ends 3.4 health poorer than
  plain finds. A theory to test: the dare pays gold, and gold buys too little. Read both again with trophies at the
  hatch.

### 6. I Bet I Can reads below no card in both of the lab's decks (worst 2)

- **Rows.** LN79 (no offered card is a dud), LN81, LN85, LN86.
- **Seen.** `runs/beast/lab/strength.md`: worth -0.2 in the starter, -4.6 [-9.0, -2.1] excess in random drafts, the
  lowest of all 32. The other pure-noise cards are under the median in drafts too (Hello, Everybody! -1.5, Hype Man
  -1.2, Lights Out -0.3). Its own deck (the dare deck) was not read.
- **Theory to test.** Its act is Loud 6 and nothing else. Under panic, noise lands on things already at their nerve
  and costs bars; its bet on two at one press is met only by a full pen that holds; its pay is gold (finding 5).

### 7. Two texts say what the game no longer does (worst 1)

- **The burst.** Synthesis 2.1 (line 105), 2.4 step 3 and 19.2's promise 4 (line 1524) still say a burst calms what
  it lets out to half its nerve. The plan, the pack and the rule text in `pen/index.ts` say stays. A stage reading the
  decided rules builds the other arm.
- **Days on an empty pen.** Promise 9 and the rule "rattle" in `pen/index.ts` say days never rise on an empty pen and
  rise only by a held door. The Tally Stick chalks days on the next door, empty, as a door shuts (`press.ts`, step 4).
  The promise or the trophy names the exception.

## What held

- Promise 13: the first hand holds a quiet Block card on 200 seeds of three decks (`opening.ts`).
- Each card's operations match section 3's words as the T5 r1 numbers left them. Megaphone hears aimed cards only.
  Day cards chalk only with someone behind the door. The pot's share comes off strain. Found You!, Steel Bars and Take
  Cover are back at 12, 13 and 12 (LN37 (5)).
- Indoor Voice: the first card is quiet, because core counts a card played after its operations run.
- The dare: judged on the biggest one door shut since it was taken, forfeits at the next turn's start or the next
  fight's first, the step of 3, the Stunt Mat once a fight.
- LN7: a hundred, with its dated comment, and the lock catches whatever the bars. LN33 and LN39: Hard rooms from the
  core's row 6, three a floor by `counts`. LN22: only the Unknown room hides its kind.
- LN90 with Megaphone (`order.ts`): the reference player puts Megaphone down after its first aimed card. That avoids
  overshooting a moth, so I do not call it a miss.

## Open

- **bold.far-stronger cannot read the starter's work** (band `bold.far-stronger`). The gate's verdict at r1 is
  untrusted because "100% of the health it takes off foes is put on no card of the starter". The pen lowers nerve
  through core `loseHp`, which records cause `bleeding` and names no card (`packages/core/src/engine/damage.ts`). So
  LN70's check cannot fail this game. `T4-fright-say` asks only for the module's id, not the card. No ask for the card
  is filed yet; the fixer files one to `harness`.

## Done, and open

Done: the rules and the plan held against the code and the owner's rows, seven findings with a probe each, and two
re-reads at this head (LN37 (1), the burst arms).

Open: the band item above. Not done by me: whole runs and the text game, LN74 measured again on the mended boss, the
forks' job re-read, I Bet I Can in its own deck.
