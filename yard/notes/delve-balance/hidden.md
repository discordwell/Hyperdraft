# The dark in The Buried Sun: a problem to solve, a tax, or noise?

The owner, after his runs on Hard (2026-12-10): "Blocking out enemy intent is really annoying. Maybe that's kind of the
point." This note measures what hiding the foes' intents does in delve, and answers which of the three it is.

## The answer

Today, hiding is **a tax in the Noon Hall, noise on the Fell, and absent in the Salt.** It is not yet a problem the
player solves:

- **On the Fell it hides almost nothing.** The reference player loses 0.02 health a fight more with the hidden intents
  than when it is shown them (±0.03, 7,000 fights). Only the wolves and Noonmen behind the front are hidden, and a
  hidden wolf does one of two things: it hits for 8, or it Howls. The Fell's dark costs through its other rule:
  unlit hits pass Guard. The Lampstone answers that rule. The player lays it in 85 to 87% of the wolf fights, where it
  saves 3 to 6 health. The hiding itself is not what costs.
- **In the Noon Hall it hides two thirds of every foe turn, and the means of reading does not pay.** A Lampstone holds a
  block of the six for the rest of the fight, and it reads nothing on the turn it is laid. The strong player almost
  never lays one: in 0.1 to 1.2% of fights, for the three decks whose only light is the Lampstone. A player held to
  laying it loses 2.4 health a Hall fight more than one who does not.
- **The cost depends on who is playing.** Four of the Hall's five unlit fights hold only foes that cycle. A player who
  counts each foe's moves can read those foes, hidden or not. The bot counts perfectly, and loses only 0.23 health a
  Hall fight to the dark. A player who does not count loses 2.29 health a Hall fight and 4.1 points of fights won.
  Played as acts, he clears half as many Hall acts: 7.5% against 13.8%. The screen gives him nothing to count with:
  no foe's moves are written anywhere.
- **One fight is a coin flip: the Heat-Hungry.** Two foes pick at random: 80% of the time each hits for 20, and 20% of
  the time it Feeds. Knowing which turn they Feed is worth 6.2 points of that fight won (59.2% against 65.4%; 62 fights
  won only when shown against 13 won only in the dark). Over the whole Hall act it is worth a quarter of the clears
  (10.4% against 13.8%). No light rescues it: held to laying one, the strong player wins 49.8% of these fights.

The owner's own runs agree. Over his five runs, 50 of his 64 foe turns in the Hall were hidden, and **all 249 health
he lost in the Hall came from foes he could not read**. 189 of those 249 came on a fight's first turn, which no light
can read. He held a light in 26 of the 40 Hall Works with a hidden intent on the board, and laid one twice. He took
Light the Room twice. He never took a Lampstone, though nine were offered. In his second win (run 5), every point he
lost in the Hall came on a first turn. After that turn the hidden foes did him no harm: he held them off with walls and
Guard without reading them. He answered the dark with defense that holds against any move, not with a light.

So "maybe that's the point" is only half true today. The dark is meant to be met with a light. In the Hall the light
costs more than reading saves, and on the Fell the light pays for another reason.

## Findings, worst first

1. **In the Noon Hall, every health point the owner lost came from a hidden foe:** 249 of 249, with 50 of 64 foe
   turns hidden (his five runs, Hard). 189 of those points came on a fight's first turn, when no light could have
   stood. In run 5, his second win, it was 84 of 84. The reference player shows the same pattern: on Hall turn 1, 91.5% of foe turns are hidden (200 dev seeds).
2. **The Hall's light is a tax.** A strong player held to laying a light as soon as he holds one loses 2.59 health a
   Hall fight against a player shown every intent. A player who lays it as he likes loses 0.23 (±0.10). Its fights won
   fall from 62.9% to 59.1%: 313 fights won only without the forced light, 133 only with it. That is the reference
   player on the four Hall decks, Hard, dev seeds 0 to 199, 4,800 fights a seat, paired. Left free, the player lays the
   Lampstone in 0.1 to 1.2% of Hall fights, except for the lamplight deck, which lays Light the Room for its damage.
3. **For a player who does not count each foe's moves, the Hall's dark costs 2.29 health a fight (±0.35) and 4.1
   points of fights won** (59.8% against 63.9%; 264 fights won only when shown, 64 only in the dark). Played as an act,
   he clears 7.5% of Hall acts against 13.8% when shown (−6.2 points ±2.1, 800 acts). Two Cage-Tenders is the fight
   where the owner died in run 3; it costs this player 7.8 points of its wins (31.0% against 38.8%; 72 against 10).
   Laying the Lampstone does not help him: he loses 3.40 health a fight against 2.29 without it.
4. **The Heat-Hungry is a coin flip.** In the dark the strong player wins 59.2% of this fight; shown the intents it wins
   65.4% (62 against 13 discordant, 800 fights). With the lode deck the gap is 68 against 98 of 200. Lit by force, the
   player wins 49.8%. With the light freed after its Work (change B), the player wins 58.4%. Weighing the odds (best
   mean over four samples) wins 59.6%, no better than one guess. This is the fight where most lost Hall acts end:
   317 of the 717 the strong player loses.
5. **On the Fell the hiding is noise: 0.02 health a fight (±0.03), and no Fell fight moves by more than 0.1 health**
   (7,000 fights, Hard, 200 dev seeds, five decks). Shown the intents, the player lays a different row at 2.5% of the
   commits with a hidden intent. That row saves 0.05 health on average. The Fell's dark costs through its other rule:
   with unlit hits meeting Guard, the player saves 0.34 health a Fell fight (±0.10). The Lampstone pays here because a
   night thing shies from it and loses its next move: never laying it costs 3.0 health at Wolves at the Fold and 6.2
   at Three Wolves.
6. **The starter's Lampstone takes a slot a Brace would fill far better.** A Brace in its place saves 7.96 health a Fell
   fight (±0.31). It raises Fell acts cleared from 5.3% to 26.6% (against the shown seat, which clears 5.1%: 231 acts
   cleared only with the Brace, 16 only without it; 1,000 acts with fixed decks). In the Hall the Brace saves 0.93
   health a fight. Most of this is about Guard: the starter holds no Brace, so it has no Guard at all. Reading is a
   small part. This note did not test the swap against other cards.
7. **The screen names the means, but never in one place.** The Unread stamp says only "What it will do cannot be seen
   from here." The Hall's mark says "The glare hides what it will do, until a light stands." The Lampstone's text says
   "Every foe is lit", and only the Lit mark says that lit means "you can see what it will do". A light laid in this
   row shows nothing until the Work (T7 r6 F8). The owner looked at a Lampstone's tip 17 to 34 times a run. He looked
   at the Unread or glare tips 0 to 6 times.
8. **The Salt hides nothing.** Its dark is Ravenous, so 0 of the owner's 50 Salt foe turns were hidden. His second run
   died in the Salt, at Watch on the Shelf.

## What the rules hide

| Place | What is hidden at the moment a row is committed | What answers it |
|---|---|---|
| The Fell | Every foe behind the front, unless a light stands. A foe the noise brings in comes in behind the front. Their hits pass Guard; walls still stop them. | A Lampstone, Light the Room. On the Fell a Lampstone holds its block only for the Work it is laid, then stands beside the course. A night thing in the dark loses its next move when a light first reaches it. |
| The Salt | Nothing. Night things in the dark are Ravenous instead. | A light ends Ravenous. |
| The Noon Hall | Every foe, unless a light stands. The last fight is lit when the kit holds colour. | A Lampstone, which keeps its block for the fight; Light the Room, a rare spike. |

A light laid in this turn's row lights the foes when the Work reaches it, after the row is committed. **No light reads
the turn it is laid.** Pail of Daylight does not light anything: it turns night things to stone. The forge cannot raise
a light: the Lampstone has no number a tier changes.

What a hidden foe would have shown (content, foes.ts, at the sizes the content writes; Hard sizes elites and bosses up
further):

| Foe | Where hidden | Pattern | Its moves (the hits each writes) |
|---|---|---|---|
| Starving Wolf | Fell, behind the front; the Fell's noise | random | Bite 8 (50%), Tear 4×2 (30%), Howl 0 (20%) |
| Noonman | Fell, Bread Store | cycle | Strike 11, Two Blows 6×2, Stand Firm 0 |
| Household | Hall | cycle | Strike 14, Two Blows 8×2, Close Ranks 0 |
| Cage-Tender | Hall | cycle | Hammer 19 (batters), Tend 0, Tongs 11×3 |
| Heat-Hungry | Hall | random | Reach 20 (50%), Grasp 10×2 (30%), Feed 0 (20%); every hit reaches past walls |
| Aldous Stowe | Hall, unless the kit holds colour | opener, then cycle | Blow 19×2, Call, Stand in the Glare, The Great Blow 48 |

A hidden wolf or Heat-Hungry nearly always does the same thing: it hits (80%) or it does nothing (20%). A cycling foe
hides nothing from a player who counts its moves, and everything from one who does not.

## How much is hidden

Reference player, Hard, 200 dev seeds. Fights are played alone at the place's full health. From
[hidden.tables.md](hidden.tables.md):

| Place | Foe turns hidden at commit | Health lost to foes that came from hidden ones | Commits with a hidden intent on the board | ...with a light in hand | ...with a light laid |
|---|---|---|---|---|---|
| The Fell | 9.6% [9.2, 10.0] | 8.7% | 15.1% | 67.0% | 61.2% |
| The Noon Hall | 65.7% [65.2, 66.1] (78.6% for the decks with no Light the Room) | 64.4% | 58.9% | 50.0% | 5.8% |

By fight, foe turns hidden: Wolves at the Fold 9.6%, The Bread Store 35.9%, Three Wolves 14.7%. The other four Fell
fights have one foe, so 0%. In the Hall: The Household 78.6%, A Cage-Tender 77.6%, The Heat-Hungry 84.7%, The Kept
Rooms 82.5%, Two Cage-Tenders 88.6%. Aldous Stowe is 0%, played with the kit whole.

## What reading costs

- **A card.** The starter holds one Lampstone in ten cards; Hard adds Rubble. Light the Room is rare and Pail of
  Daylight reads nothing. In the owner's five runs a Lampstone was offered 9 times and Light the Room 8 times.
- **A block.** On the Fell, one block for one Work. In the Hall, one block of six for the rest of the fight, and the
  turn it is laid stays blind.
- **What the slot would otherwise do.** Measured against the player shown every intent: a Brace in the Lampstone's
  place loses 7.93 health less a Fell fight and 0.70 less a Hall fight. Never laying the Lampstone costs 0.84 on the
  Fell and 0.08 in the Hall.
- **No forge fork.** A light has no tier to raise, so forging never reaches it.

## What knowing is worth (the price of the dark)

Same seeds, same decks, paired. "Shown" is the reference player searching the game with the course's `intentHidden`
taken out. The rules are unchanged: on the Fell, unlit hits still pass Guard.

| Seat | Fell: health a fight against shown | Hall: health a fight against shown | Hall fights won | Hall acts cleared |
|---|---|---|---|---|
| Shown every intent | 0 | 0 | 63.9% | 13.8% |
| The reference player (counts cycles, plans on one sample) | +0.02 (±0.03) | +0.23 (±0.10) | 62.9% | 10.4% (−3.4 ±1.3) |
| Weighs the odds (best mean of 4 samples) | +0.02 (±0.03) | +0.22 (±0.10) | 63.0% | 10.5% |
| Does not count a cycling foe's moves | +0.11 (±0.04) | +2.29 (±0.35) | 59.8% | 7.5% (−6.2 ±2.1) |
| Reference, held to laying a light first | +1.32 (±0.22) | +2.59 (±0.39) | 59.1% | not run |
| Does not count, held to laying a light first | not run | +3.40 (±0.42) | 59.1% | not run |

By Hall fight, the player who does not count loses: The Household +3.3, A Cage-Tender +4.8, The Heat-Hungry +1.4,
The Kept Rooms +2.3 (6.2 points of wins), Two Cage-Tenders +2.1 (7.8 points of wins). The reference player loses
nothing in four of those fights and +1.35 (±0.62) in the Heat-Hungry.

## Does a hidden move change the row a strong player lays?

At each commit with a hidden intent, the shown player was asked for its row on the reference player's own state. Both
rows were then played on the true state:

| Where | Commits probed | The shown row differs | It keeps more health | Mean health kept |
|---|---|---|---|---|
| The Fell | 4,042 | 2.5% | 0.7% | +0.05 (±0.02) |
| The Hall, cycling foes (15, 16, 18, 19) | 14,537 | 0.0% | 0.0% | 0 |
| The Heat-Hungry | 2,687 | 14.5% | 5.3% | +0.52 (±0.15) |

So for a player who counts, the hiding is a missing number almost everywhere. The one exception is the Heat-Hungry,
where it decides fights and no light is worth laying. For a player who does not count, the hiding decides the Hall's
cycling fights. Nothing on the screen helps him count.

## The owner's runs

His five runs on Hard (`playtests/runlogs`, game delve), replayed through this build with every recorded state hash
checked, the final ones included. The folder was read again after run 5 ended: he won it, his second win. In the table,
"hidden" means the foe's intent was hidden as he committed the row.

| Run | Result | Place | Foe turns | Hidden | Health lost to foes | Of it to hidden foes | Works with a hidden intent | ...a light in hand | ...a light laid |
|---|---|---|---|---|---|---|---|---|---|
| 1 | lost at the Great Tor | Fell | 13 | 4 | 106 | 24 | 7 | 5 | 0 |
| 2 | lost at Watch on the Shelf | Fell / Salt | 22 / 12 | 8 / 0 | 85 / 96 | 32 / 0 | 14 / 0 | 8 / 0 | 0 / 0 |
| 3 | lost at Two Cage-Tenders | Fell / Salt / Hall | 20 / 24 / 11 | 6 / 0 / 11 | 34 / 60 / 85 | 8 / 0 / 85 | 13 / 0 / 7 | 8 / 0 / 3 | 0 / 0 / 0 |
| 4 | won | Fell / Salt / Hall | 12 / 14 / 35 | 5 / 0 / 23 | 41 / 73 / 80 | 30 / 0 / 80 | 9 / 0 / 17 | 4 / 0 / 12 | 0 / 0 / 2 |
| 5 | won | Fell / Salt / Hall | 18 / 25 / 18 | 7 / 0 / 16 | 42 / 91 / 84 | 24 / 0 / 84 | 10 / 0 / 16 | 5 / 0 / 11 | 0 / 0 / 0 |

- **How many of his foe turns were hidden:** 80 of 224. By place: 30 of 85 on the Fell, 0 of 75 in the Salt, 50 of 64
  in the Hall.
- **His health lost to hidden moves against read ones:** on the Fell, 118 of 308 points lost to foes came from hidden
  ones (38%), and he lost another 144 to snaps in his own Works. In the Salt, none of 320. In the Hall, all 249, and
  189 of them on a fight's first turn.
- **Did he carry or lay a light:** every deck he played held the starter's Lampstone. He laid a light in a Work with a
  hidden intent twice in five runs: The Household and A Cage-Tender, in run 4. In both wins the last fight was lit by
  the kit's colour. On the Fell he laid a Lampstone once, against the Risen Stone, which has nothing hidden.
- **Did he take one when offered:** Lampstone 0 of 9. Light the Room 2 of 8. Pail of Daylight 4 of 10; it lights
  nothing.

He died where the dark is heaviest only once: run 3, at Two Cage-Tenders. He entered it with 15 health, after losing 85
in the Hall to foes he could not read. In his two wins all of his Hall damage came from hidden foes. In run 5 he played
each Hall fight in 1 to 4 Works. Every point he lost there came on a first turn: 26 at The Household, 38 at Two
Cage-Tenders, 20 at The Heat-Hungry. After the first turn the hidden foes dealt him nothing. That is the strategy he
said he had found. It meets the glare with a row that holds whatever the foes do, and never reads them.

## The smallest changes that would make it a problem the player solves

Each change keeps the dark. Each is named with what it would cost.

- **A. Write each foe's moves on its tip, even when its intent is unread.** For example: "It Strikes 14, then strikes
  twice for 8, then Closes Ranks. Last turn: Two Blows." For a random foe, its odds. A cycling foe can then be read by
  counting, and the dark hides only the random ones. Measured as the gap between the player who does not count and the
  reference player: it would give back about 2.1 health a Hall fight and 3.1 points of Hall fights won (202 fights won
  only by the counter, 51 only by the non-counter). Cost: words on a tip, and the glare stops biting a careful player
  outside the Heat-Hungry. If the owner wants the glare to keep biting, he would have to keep the cycles off the tip.
- **B. A Lampstone in the Hall leaves its block after its Work, as it does on the Fell.** Emulated here without
  changing the game (hidden.ts `hallFree`). The player then lays it in 83% of Hall fights (92 to 98% of the unlit
  ones), and hidden foe turns fall from 66% to 28%. The player who does not count wins 61.9% of Hall fights against 59.8% (265 against 161
  discordant), recovering half his gap. At Two Cage-Tenders he wins 37.0% against 31.0% (60 against 12). Cost: the
  reference player, whose leaf now overprices the light, loses 1.3 health a Hall fight to it (62.2% against 62.9% won).
  The Heat-Hungry stays a coin flip, at 58.4% won. Pair B with C, or with a light that reads the turn it is laid. The
  second was not measured: lifting a light back to hand would then show the intents for free, so a light that has
  shown them could not be lifted.
- **C. Name the answer where the question is.** The Unread stamp's tip would say: "A light you set down shows it from
  your next turn. You hold a Lampstone." The Lampstone would say "you see what every foe will do", not "Every foe is
  lit". Cost: words only. No simulation can measure it. His runs show the gap: he held a light in 26 of 40 Hall Works
  with a hidden intent and laid one twice.

For the Heat-Hungry alone, the smallest change would be a tell for its Feed that shows even in the glare. For example,
it could show that it is gathering itself. That makes its roll readable, which this note did not measure.

## How it was measured

All runs are on Hard, in the worktree `yard-bal` at `3842eef2`, from `yard/`. Each ran on two threads under the
machine's worker lock.

- `node notes/delve-balance/hidden-owner.ts <the owner's delve run logs> --out owner.json` replays each run key by key
  as the client's engine does. Every recorded state hash matched, the final ones included, and it took under a second.
  It records each Work's commit (hidden-lib.ts): which foes act, whether each foe's intent was hidden on the true state
  before the Work, and the health it took in a dry run of the Work and the foes' turn.
- `node notes/delve-balance/hidden.ts --from 0 --to 200 --workers 2 --out fights-200.json`: 516 s. Seats asis, shown,
  forget, hedge, lampdead and brace. Every Fell and Hall fight alone: the Fell's seven with the starter and its four
  decks, the Hall's six with its four decks. That is 11,800 fights a seat on dev seeds 0 to 199. The Hall's last fight
  was played with the kit whole.
- `... --only hall --arms lampfirst,forgetlamp,hallfree,forgethallfree`: 203 s. `... --only fell --arms
  nostrike,lampfirst`: 33 s.
- `... --acts`: 404 s. Each place's act in order: health carried with a quarter healed between fights, the forge's
  offers taken, and the run state and the kit's flags carried. That is 1,000 Fell and 800 Hall acts a seat.
- `python3 notes/delve-balance/hidden-tables.py ...` writes [hidden.tables.md](hidden.tables.md). Each difference is
  paired by fight, deck and seed, with ±1.96 standard errors. Each win difference gives its discordant counts.

The player is the reference player: delve's players/forks.ts `REFERENCE`, sim T2 at the expert's weights. Its leaf
adds the course's value. Its turn takes about 5 to 30 ms. The other seats differ from it only in what they see or in
one card, except nostrike and hallfree, which change the rules. The sim's whole-run expert was not used: it takes no
reward card in delve (players.notes.md).

## What this does not measure, and where it is least sure

- **The human between the two players.** "Does not count" is a floor: it redraws a hidden cycling foe's move uniformly
  every turn. The owner sees what each foe did last turn, so he likely sits between that player and the reference
  player.
- **The leaf prices a light by a fixed share** (value.ts: READ 0.15 of the foes' hits in the Hall). That share decides
  how often the bot lays a light, so changes A and B are each read through a player whose valuation of a light is a
  guess. Under B it overlays: the 1.3 health it loses may be the leaf's, not the rule's.
- **Fixed decks.** Fights and acts use the archetype decks of players/decks.ts, with no rewards and no drafting. The
  absolute clear rates (Fell 5%, Hall 10 to 14%) belong to those decks, not to a real run. The paired differences are
  the finding.
- **Not run:** Regular; the Salt (its rule hides nothing); Aldous Stowe unlit (the kit without colour); a light that
  reads the turn it is laid; the Lampstone swapped for cards other than a Brace.
