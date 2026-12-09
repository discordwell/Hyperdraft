# T5 r2 p0: looker-first-timer

Stage T5 (probes) of `delve`, round 2, look-fix. My lens is a first-time player who has read nothing: what is unclear,
and what is hidden. I changed no code. The gameplay lane (`yard-trunk-lanes/gameplay`) is at `b53f57e11` with a clean
tree. This look reads round 1's fixed tree, before this round's fixer runs.

## What I did

- I played one run on Hard through `pnpm play:session`, from the first fight to the opening of Act 2. That covers
  every Act 1 fight kind: the cold open, the elite, two normal fights, the midpoint and the boss. Seed `1004203` (dev
  pool, index 600). The log has 40 lines and replays clean ("every hash matches"). It is in
  `run/notes/T5-r2p0-looker-first-timer/run-1004203/`. Line numbers `[N]` below are that log's.
- I dealt the first fight's opening hand on five more dev seeds (`1004210`, `1004217`, `1004224`, `1004231`,
  `1004238`; folders `first-<seed>` beside the run) and sent three rows the game should refuse.
- I read only the screens, except where a finding names the code that causes it. I ran no model players and no fork
  runner.

## The gate, part by part

The gate reads "each fork has a named measure and direction; at most two forks stay open". A looker closes no fork.
This is what stands in the lane now.

- **Each fork has a named measure and direction.** All nine forks in `yard/games/delve/bible/forks.json` have both,
  and each has a `settled` field.
- **At most two forks stay open.** One fork is open: `spike-bill`, kept as the variant `ring-and-a-half`. Eight are
  closed: `fell-turn` flat-wall-leaves, `fell-light` lamp-free, `walls` guard-first, `dig-price` forge-cheaper, and
  `won-fight`, `seam-pay`, `course-length` and `draw` as decided.
- **What my play bears on.** A closed pick's rule is now what a first-timer reads. The `walls` pick (guard-first) is
  narrated as walls-first (F3). The `fell-light` pick works, but nothing on the card says what it buys (F1). Nothing in
  my play argues for reopening a fork.

## The Fell's first minute, as a first-timer sees it (LN27)

- **The first hand is the same move every time.** Six seeds out of six dealt the Drystone Wall and the Lampstone,
  because the starter holds exactly two built things and the first hand takes both (promise 20). The other four cards
  come from nine. Only three of those nine change their neighbour: Chisel, Swing Through and Read the Grain. By the
  deal, C(6,4)/C(9,4) = 11.9% of first hands hold none of them (seeds `1004210` and `1004238`). Rubble is in 44% of
  first hands (4 of my 6).
- **The first fight asks for no order.** In Wolves at the Fold, turn 1's order mattered only because I held two
  neighbour cards (Read the Grain, then Swing Through, then Pick: 8 twice killed the front wolf, [1]). Turn 2 was a
  budget turn: Chisel plus Mattock kills in any order ([2]). The fight ended on turn 2 at 70 of 70. The whole of
  Act 1 ended at 70 of 70 ([38]).
- **When order does matter, the screen does not show it.** A first-timer cannot see a row go off (F2). The dark is the
  one thing on the Fell that asks for an order (the front foe is lit, the foes behind are not), and its effect is
  hidden (F1). Any front-and-back or wall-before-hit foe the fixer adds needs its rule on the screen. Otherwise a new
  player cannot tell why the order mattered.

## Findings, worst first

| # | Worst | Finding | Where it shows | Cause, as far as I read it |
|---|---|---|---|---|
| F1 | 4 | **The Fell's dark is hidden.** The screen says only "Dark: the foes behind the front stand in the dark: their intents are unread". It never says that their hits pass Guard. Neither does the Incoming line, nor the hit line ("Starving Wolf: you take 8.", with no wolf number and no reason). I had Block 12. Bite 8 was stopped, and then a hidden wolf's 8 went to HP with 4 Block still up. That cost 8 HP. Nothing says the front foe is lit "by the splinter". The Lampstone says only "Every foe is lit". It does not say that this reads intents, sends hits to Guard again, and makes night things shy. | [13]; shy at [14], [22] | `course/words.ts:185` (`DARK.fell`); the rule texts `light.fell` and `light.fell-shy` (`course/index.ts:210-211`) reach no screen; `beforeBlock` gives an unseen hit no Guard and returns `block: false` (`index.ts:118-123`); `protocol/src/narrate.ts:329` prints a bare "you take N" |
| F2 | 3 | **A Work never shows the row.** The course's lines name no card and no block ("A card stands on the course.", "A spike rings.", "A wall took 6.", "A wall mends 12."). A card's hit names no source ("Risen Stone 1 takes 5."). [22] prints eleven lines and names no card. The text game has no forecast of your own row either. Swing Through laid on the last block fired into nothing, and no line said so ([23]). Promise 3, "the forecast says so", cannot be seen in the text game. LN20 wants a turn a player watches go off. In text it reads as a list of numbers. | [1], [16], [22], [23] | `course/words.ts:103-133` (`tell`); core `MechEvent` (`packages/core/src/mechanic.ts:27`) carries only `by`, `ev` and `n`, so a module cannot say which card or block |
| F3 | 3 | **Guard-first is narrated as walls-first.** The closed `walls` pick and the card both say "Hits on you meet your Guard first, then walls." The log prints "A wall took 2." and then "Woken Bear: you take 8: 2 taken before Block, 6 into Block, 0 off your HP." The totals follow the guard-first rule. The words say the wall's share came before Block. A battering hit adds a mismatch: "A wall took 14" beside "7 taken before Block", with no word for batter. | [30], [34], [36] | `protocol/src/narrate.ts:328` keeps one fixed wording for any module step before Block; the wall's line is printed before the hit's |
| F4 | 3 | **The spike's bill is not worded.** Light the Room, Raise the Fold and Temper end with "Rings.". Struck Lode says "Its ring is that ore falling". No card says it is a spike, or that a ring is a noise mark. The noise line says "the next mark wakes ..." but not what makes a mark. My two spikes took the noise from level 2 to level 6 in the Act 1 boss, and each level woke a heavier wolf. By [37] the next mark would wake one with "40 health, 10 more a hit" ([33]-[38]). "edge" (Temper) and "the pack" (Struck Lode) are never defined either. | [6], [22], [37], [38] | `course/words.ts` card texts and the noise line |
| F5 | 3 | **A built thing on the face covers it without a word.** I laid the Wall on "4 free (the face)". After that the seam read "no card in hand reaches it", with Pick #2 and Mattock #3 in hand, and the "(the face)" mark was gone. The fight's 4 ore, one forge raise, was lost without notice (promise 19). The same line, "no card in hand reaches it", stands for three causes: no digger in hand ([33]), the face covered ([1]), or a digger whose metal is too low (round 1). | [1], [33] | `course/index.ts` `observe`, the seam line |
| F6 | 2 | **The first game's furniture is on every fight screen.** "Scene: The Fell; does nothing" appears while the Fell's dark does two things. "Window: empty" names a scry this game lacks. "(rule 181)", "(rule 54)", "(rule 155)", "(rule 9)" and "(rule course.width)" cite a rulebook no player can open. Every card in hand carries "[cannot play: a card is laid on the course and fires when you Work (rule course.width)]", which reads as an error. "Clear the room and the fight is passed" and "The last of them are in: beat the 2 standing" say one thing twice. "Exhausted: 3" counts the cards standing on the course ([15]). The run opens with "(No story between cases: ...)". LN31 (3) asks that no screen use the first game's words. | every fight screen; [0], [15] | `protocol/src/text.ts:236` (Scene), `:251-253` (Window, Exhausted); X4b's `unusedParts` covers energy, Drunk, the spend limit and steps, but not Scene or Window |
| F7 | 2 | **Block and Guard are two words for one number.** Cards say "Guard 6" and "meet your Guard first". The screen says "You: Block 0" and "Incoming: 8, 8 after Block". The log says "You gain 6 Block". | every fight | course card words against the chassis's words |
| F8 | 2 | **Hard's Rubble is unexplained.** The starter holds "Rubble #11: Can never be removed. [cannot play: Junk cannot be played (rule 9)]". "Junk" is never introduced, and nothing says that Hard adds it. It sits in 44% of first hands and takes one of six places. Any count of the first minute on Hard has to include it. | [1], 4 of 6 seeds | `content/index.ts:28-29`, `:109` (`hardJunk`) |
| F9 | 2 | **Rime is unexplained.** "Breath of Rime 6 (rimes 2 blocks of the course)" does not say which blocks, for how long, or what a rimed block does. Twice it froze the two rightmost free blocks, the face among them, for one Work. Both times it left one free block for a 6-card hand. | [5], [8] | course rime words |
| F10 | 2 | **A tier's worth is hidden, and a wasted tier is silent.** "gains a tier" never says what a tier adds to a given card. Read the Grain before Light the Room left the Light at 5, the same as with no tier. Light the Room reads no tier, and no line says so ([16]). | [16] | course card words |
| F11 | 2 | **A lead's text repeats its title** (LN27 (2)). Every lead reads like "The Ice Cave (elite): The Ice Cave". A lead never names its foes, place or seam, so the choice between leads is blind. | [3], [11], [19], [27] | `content/acts.ts:23` (`text: f.name`) |
| F12 | 1 | **Smaller lines.** The forge's offer reads "Forge Mattock #3", but the hand shows "Mattock+ #3". "Mattock+ is upgraded" names no metal. The metal ladder (slate, bluesilver, salt-iron and up) and "up to the place's metal" are never shown, so a forged Wall drops out of the forge's list without a word. A row naming a card that is not in hand gets "unknown command" and no reason. A fight's first line is "Something stirs past the light" right after the last fight said its stir "never came" ([17], [20]). The noise's carry between fights is never stated. | [10], [17]-[20], [24], after [37] | `course/forge.ts`; `protocol/src/names.ts`; noise words |

## Round 1's fixes, read again as a first-timer

They hold. A card's width opens its words. The intent names rime ("rimes 2 blocks of the course"). The run line shows
ore ("ore: 4 bluesilver"). The forge sits on every reward screen with each card's next face. A typed row with several
cards is accepted, and a refused one says why ("card #3 is 2 wide: from block 4 it runs past the course's 4 blocks").
The must-follow line names day 5. The Salt's Ravenous note names its cause.

## Surprises, for T7's slice checklist (LN31)

1. A hidden wolf's hit went past my Block (F1).
2. A wall laid on the face ended the fight's dig (F5).
3. Swing Through on the last block did nothing, and nothing said so (F2).
4. "Rings." was a noise mark, and the noise woke heavier wolves (F4).
5. Rime took the face and one more block, leaving one free block (F9).
6. The log said the wall took its share before Block, against the card's words (F3).
7. A tier given to Light the Room did nothing (F10).
8. Rubble sat dead in the opening hand (F8).
9. "never came", then "Something stirs" at the next fight's start (F12).

## Done and open

Done: one Hard run through all of Act 1 and into Act 2, logged and replayed clean. Six seeds' first hands dealt. Round
1's fixes read again. Twelve findings with where each shows and its cause in the code.

Open: the fixer's new starter and first foes land after this look, so no first-timer has read them yet. LN31 asks T7
to open the slice on that encounter.
