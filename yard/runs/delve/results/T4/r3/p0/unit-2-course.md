# T4 r3 p0 unit-2-course: the course's words, rules and data; `scales`; promise 27

Lane: `yard-trunk-lanes/gameplay` at `b357c55c0`, uncommitted. Paths below are under `yard/games/delve/`. I wrote only
the paths the architect gave unit `course`.

## What I kept, and why

Round 2's module stands: its rules, its data's parse, the forge, the port, the forecast and their examples. Rounds 3 and
4 changed the document's names and three rules, so this unit changed the module's words to the new world, the one rule
the course states for round 3 (`light.order`) and the `scales` member. Every key stays (`fell`, `salt`, `hall`, the
tuning's keys, the event `stoned`): no player reads a key (LN12). `forecast.ts` needed no change.

## What changed

| Path | Change |
|---|---|
| `mechanics/course/scales.ts` | `courseScales` written: from the card's parsed data, `SCALES.standing` for `hitStanding`, `SCALES.oreDug` for `hitPer` on `oreDug`, `SCALES.walls` for `topple`, and `SCALES.turns` for a spike that grows. It never throws: a junk card or one with no course data states nothing. |
| `mechanics/course/index.ts` | `scales: courseScales` on `course`. The rules' text is in this world's names. `course.stands` names no place. `light.salt` says a light settles a thing and it is no longer Ravenous. `light.hall` says the starlight is too dim. A new rule, `light.order`, is in 2.11's words. |
| `mechanics/course/words.ts` | `PLACE_NAMES` are the meadow, the caves and the Old Country. Drive Home's words give its count at the card's tier: "Hit 5, or 15 with two things standing on the course, 30 with three, 50 with four, and so on." False Dawn "stops still, as it would at dawn", and the narration and the snap line say "stops still". The Lampstone's leaving half names no place. Its shy half says "On the meadow", as section 3 does. The caves' dark line says a light "settles them, so they are no longer Ravenous". An unlit foe in the Old Country stands "in the dim starlight". Temper names four edges, taken from the data. |
| `mechanics/course/data.ts`, `port.ts`, `forge.ts` | Comments, and one fault message (the caves' Ravenous). `data.ts` refuses the op `follow` as an op it does not know. That needed no new code. |
| `test/scales.test.ts` (new) | What the pack's 22 course cards state. The statement agrees with the cards' data. Rubble states nothing, and nothing throws. `mechanic.scales` passes on the pack. Breaks: Topple missing (the measure's stand-in, LN57), Drive Home stated by round 2's count, the course with no `scales` (and the check's own plant), and a statement that throws. |
| `test/course.test.ts` | Promise 27 has four examples and one break (below). New names test: no card at tiers 0 to 5, no rule and no course line says the last world's words. New test: the caves' dark line and rule say "settles". Section 3's table follows the new words (Drive Home, Lampstone, Light the Room, False Dawn, Temper). Tier and place words are updated in titles and assertions. |
| `test/course-check.test.ts` | Break: a card with Drive Home's old op `follow`, caught by `course.check` as an op it does not know. |
| `test/probes-r2.test.ts`, `probes-r3.test.ts`, `probes-r4.test.ts`, `probes-findings.test.ts` | New tier words and place names, "stops it still", and "Wolves at the Door". probes-r3's forecast example follows round 4's rule. With nothing standing, Drive Home hits once, so the front wolf lives through three hits and snaps three times: HP 52/70. With a Cairn and a wall standing, Drive Home fires at bluesilver and the forecast says "takes 24". probes-r3's S11 reads the kit's name and meaning from the pack (`KIT_FLAGS`), not a copied string. |
| `test/helpers/course-fixture.ts` | The fixture's foe names and its act name are this world's (Digger, Mender, The Thaw, Lake Eel, The Long Meadow). Keys and every export's signature are kept. |

**Promise 27 (`light.order`; LN53), the module's part.** The rule's text is the course's. Every pack foe whose moves
repeat opens on the first move its plate lists, in each of the pack's 20 fights. The plate lists the opener first,
then the cycle (core `patternView`), so the King opens on his opening Blow. In each Old Country fight with no light,
every intent is unread. Core's `enemyPattern` lists each foe's moves in the content's order. That list is the same with
a Lampstone standing beside the course, which shows every intent. The lamp-eater (`hungry`) is the one foe of the Old
Country whose plate says it picks at random. Break: a course whose `init` moves each foe's pattern one move on before
the first is shown, caught by the first example. The test's comment says the plate and the text game's line wait on
asks `T3-moves-order` and `T3-text-moves`.

## Checked

- `tsc -p games/delve`: clean.
- My files (`course`, `course-check`, `scales`, the four `probes`): 7 files, 162 tests pass.
- Every fast delve test file at this moment, siblings' work included: 21 files, 377 tests pass.
- `pnpm yard check --stage T4 --game delve` in the lane: `mechanic.contract` pass, `mechanic.scales` pass (examined
  22), advisories pass. Verdicts are in the game's scratch, not the lane.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The Lampstone's and Light the Room's shy half says "On the meadow" | "At night", or dropping the shy clause from the card | Section 3 words the Lampstone so. The intro's first picture shows Wren on a meadow (story 8). Underground "it is always night" (synthesis 5), so "At night" would promise a shy in the caves. Dropping the clause brings back T5 r3's finding F1 | `opText`'s `light` case in `words.ts` |
| Drive Home's words give the sizes at the card's tier (5, 15, 30, 50) | Section 3's "M for the first thing standing ..., 1, 3, 6, 10 times M" | WORDS.md rule 5: the numbers carry the game. The card shows what each thing adds at its own tier | The `hitStanding` case in `words.ts` |
| An unlit Old Country foe is marked "in the dim starlight" | "in the dark" | Story 5.3 and synthesis 2.11 name that place's dark as starlight too dim to read. T5 r3's S21 found a place's light called a dark | `UNLIT.hall` in `words.ts` |
| `courseScales` reads the card by its id in the game's content (`cardData`) | Parsing the given definition's `mech.course` | `cardData` is the module's one parse, and it is cached. The gate and the measure pass the game's own cards | `parseCardData(card.mech?.course)` in `scales.ts` |
| Promise 27's "first move" is the plate's first: the opener's, else the cycle's | The cycle's first (the King would then open on his call) | 2.11: "its plate lists its moves in order". Core's pattern view lists the opener first | `firstMove` in `course.test.ts` |
| Promise 27's break is a planted course `init` that moves the foes' patterns on | A planted foe in content | The chassis always opens a cycle on the plate's first move, so a content plant cannot open on another. A module that perturbs the order is the fault the example guards | The break test in `course.test.ts` |
| The fixture's foes take this world's names | Keep the simulation's | Its strings reach the text game's lines that the examples read. Keys and signatures are unchanged | `FOE` in `course-fixture.ts` |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN66. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The three places keep their keys and take the new names in every course string. |
| LN2 | taken | No rule changed. The row still fires at once. |
| LN3 | taken | `course.check` still refuses a block that asks for a kind of card. Drive Home counts things of any kind. |
| LN4 | taken | Build is what Drive Home's words and its `scales` entry name: the things standing. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every new word is from the story's section 12 or the synthesis's names table. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Built things keep their block and are Drive Home's count. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Keys, ids, rule ids and tuning keys keep the old words. Only strings a player reads changed. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Item (5): each place's dark line and rule are in this world's words, and a light still answers each. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | The work goes through the module's contract members and the harness's gate. Nothing was done around them. |
| LN18 | not mine | T6's. |
| LN19 | taken | The course stands, with every rule. |
| LN20 | taken | The base stands. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | G1's and G3's painting. |
| LN23 | taken | Item (5) has held since round 1: the words follow the document, now in its new names. The forks' switches are unchanged. |
| LN24 | taken | Held since round 1. The module's side uses only contract members. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | Held since round 2: no stand-in. `scales` is the contract's member, wired. |
| LN27 | not mine | T5's first minute. The forecast example reads the pack's sizes as they now stand. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's pool. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. Its words items still hold under the new names (Guard, the full course's line, the forecast). |
| LN33 | not mine | T7's intro. |
| LN34 | taken | Every changed string is a whole sentence a person would say, with no rule id and no workshop word. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. Its item (2) already holds: `canPlay` cites no rule id. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. Two of its asks are answered by this unit's words, for the integrator to close: `T7-lamp-place` (the leaving half names no place) and the text half of `T7-sleep-words` (the rule and the caves' line say "settles"). |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | not mine | A2's. |
| LN44 | taken | Drive Home's words and its `scales` entry state its count as things standing. The count itself is unit `work`'s. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | The rules stand. The module's words take the new world's names. |
| LN49 | taken | My open list is empty. Had it held an item, the item would carry `ask` and `band`. |
| LN50 | taken | The rules are kept. Cards and terms take the new names. Temper's words drop Drive Home, which is no longer an edge. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's. |
| LN53 | taken | Rule `light.order` and promise 27's module examples, with a break. The Lampstone's words leave its block in every place. |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | `courseScales` is written and wired, Topple included. `mechanic.scales` passes on the pack (22 examined). |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. I started no process that outlives the seat. |
| LN62 | not mine | T3's round 4, which this stage builds. |
| LN63 | not mine | A3's. |
| LN64 | not mine | Units `value` and `docs`. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |

## Open, worst first

None.

## Not done, or left to others

- Asks `T7-lamp-place` and the text half of `T7-sleep-words` are answered by these words. The integrator closes them
  with `pnpm yard ask --answer`. The Lampstone's shy half still says "On the meadow". If T7 reads the ask as no place
  name at all, the clause has to go from the card or the meadow has to be named on screen first.
- Promise 27 is proved only in the module until asks `T3-moves-order` (graphics: the plate) and `T3-text-moves`
  (harness: the text game's foe line) land. Nothing a player reads shows the order yet.
- probes-r3's forecast numbers (three snaps, HP 52/70, 24) read the pack's meadow sizes and unit `work`'s count as they
  now stand in the lane. If either moves before the join, those three lines move with it.
- The game's client (graphics lane) reads `cardText`, `tierName` and `PLACE_NAMES` through the module, so it gets the
  new words. Its tests in `client/test/rendered.test.tsx` still hard-code "slate" and "salt-iron" from the architect's
  `TIER_NAMES`. That is the graphics lane's, beside ask `T4-drive-op`.
- The routes measure on the module (16.1 item 8) and the first minute's soak are the integrator's.
