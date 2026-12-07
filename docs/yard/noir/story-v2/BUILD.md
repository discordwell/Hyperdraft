# Four Dollars: the build

The plan to build `STORY.md` on the three-act branch, in units that each end in a state a loop can check. Section 1 is the rules, section 2 the content with every new line, section 3 the client with the frames the graphics loop holds, section 4 the art, section 5 what tuning must answer, and section 6 the order.

Paths are in `yard-hub` (`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hub`) unless they say otherwise. `core/` is `yard/packages/core/src/`, `content/` is `yard/packages/content-noir/src/`, `ctest/` is `yard/packages/content-noir/test/`, `client/` is `yard/packages/client/src/`, `bible/` is `docs/yard/noir/bible/`. The loops are `yard/loops/README.md`'s: `pnpm game` (about 20 s), `pnpm game:soak` (the trace gate and whole runs), `pnpm game:frames`, `pnpm gfx` and `pnpm gfx:input`.

## Summary

- **37 units:** 8 of rules, 13 of content, 8 of the client, 7 batches of art, and 1 on `yard-core2`.
- **Two branches.** Everything lands on `yard-hub` except Act 1's optional pays (unit C1p), which land on `yard-core2` under its tuning, from the table in R7. Act 1's words and Dot's staging (C1) land on `yard-hub` after `yard-core2`'s Act 1 numbers merge, because both branches change the same Act 1 files. The heal between acts is `yard-core2`'s number (rule 101); R1 builds the seam around whatever number it sets.
- **No core change to day 1.** Day 1 still plays the cold open (rule 107). The client holds the office in front of it, where rule 109 allows nothing else on day 1. That keeps the 48 places that assume day 1 is a case as they are.
- **The engine gains six things:** a fixed day-11 case and its earlier deadlines (R2); the kit, its deal and a kit condition (R4); a beat's on-open effect (R4); a capped start on a step (R5); marks, and the `meter` op in a Scene's intent (R6); the hot tip (R7). The telling layer gains a day's passage (R8).
- **The riskiest unit is R4 with C10:** ten boss cases built from the kit, and lints 16 and 17 on each.
- **The order:** the small separate units first (Study and Rest, the optional words, a day's passage); then the seam and its player; then Act 2 whole; then Act 3 whole; then Act 1's words after the merge; then the renames, the art and the tuning (section 6).

---

## 0. How a unit reads

Each unit gives its **branch** (`yard-hub` unless named), its **files**, what it **does**, and its **check**: the test it adds and the loop that must pass. A unit is done when its check passes at its head and `pnpm game` is green. A unit that changes rules or numbers re-records the trace with `pnpm game:soak` and says what moved. New rules take the numbers 186 onward; if `yard-core2` has used those numbers by the time a unit lands, the unit renumbers and says so.

---

## 1. Rules

### R1. The seam between acts

**Rule text** (`bible/01-mechanics.md`):

> 101. After the Act 1 and Act 2 bosses you also choose 1 of 3 boss relics and choose your card from 3 rares, and then you heal between the acts (rule 186).
>
> 186. **(order)** Between two acts, in this order: the boss case's rewards (rule 101); the closing cutscene of the act that ended; the heal between acts, of all your missing HP (80% on Hard), rounded down; the next act's card; its opening cutscene; and its office, where day 1's cold open is the one thing to follow. The heal between acts is not a heal on closing a case, so a relic that stops those (V32) does not stop it.
>
> 107. Day 1 is the act's cold open, a fixed case (in Act 1, one of three, rule 150), which in Acts 2 and 3 you follow from the office; in an act with a late case (Act 2) day 11 is that case; and day 12 is the act's boss.

Rule 186's percentages are `yard-core2`'s to set (its notes, 2026-12-06, item 1); this unit writes the rule with that branch's numbers on the day it lands. Rule 133's Hard heal follows the same number.

**Files.**

- `core/content.ts`: `ActDef.closing?: readonly EndingSlot[]` (the act that ends) and `ActDef.opening?: readonly EndingSlot[]` (the act that starts); `ActDef.card` keeps the kicker and name, and `line` goes.
- `core/run/rewards.ts`: `endingPanels` becomes `panelsOf(game, run, slots)`, used for the ending and both seams; the boss's heal moves out of `healsOnClose`'s gate (V32) into the seam; the `actEnded` event carries the closing panels chosen by flags, as the ending's are.
- `core/run/days.ts`: `actStarted` carries the opening panels; the card's `line` goes from the event.
- `content/acts.ts`: Act 1's `closing`, Act 2's `opening` and `closing`, Act 3's `opening` (section 2, C11); the card lines go.
- `bible/acts/run-whole.md` R8 and §3.4 follow.

**Check.**

- New `core/test/run/seam.test.ts`: closing Act 1's boss while holding The Float heals between acts (the regression for V32 against the new heal); `actEnded` and `actStarted` carry panels chosen by flags (`walt_home` picks `panel.a2.dawn_walt`).
- New `ctest/seams.test.ts`: every act but the last has a closing, every act but the first an opening; every panel names an art key in the client's catalog; every line is 12 words or fewer; each cutscene's lines with its act card total 48 or fewer.
- `pnpm game:soak`: the trace moves only on runs that held The Float at a boss.

### R2. Act 2's late case

**Rule text:**

> 120. Each act's midpoint lead is day 4's new lead, never goes cold, and must be followed by the act's last free day if it is still open then: day 11, or day 10 in an act with a late case.
>
> 132. On Hard, each act offers 3 elite leads, the third arriving on a rolled day from 3 to 10 other than day 4 and the other elites' days, and the first one never goes cold and must be followed by day 10, or day 9 in an act with a late case.

Rule 107 is R1's. Rule 114 is unchanged: a new lead arrives on each of days 3 to 10.

**Files.** `core/content.ts` (`ActDef.lateCase?: CaseId`); `core/run/days.ts` (`startDay` plays the late case on day `daysPerAct - 1`); `core/run/leads.ts` (`mustFollow` and Hard's first-elite deadline read the act's last free day); `content/acts.ts` (Act 2's `lateCase`); `content/act2/leads.ts` (the Union Hall's lead goes; `A2_MIDPOINT` now leads to Down Number Nine); `yard/packages/players` (a scripted "deferrer" that follows each must-follow lead on its last day, for the check); `bible/acts/run-whole.md` §3.

**Check.**

- `core/test/run/late-case.test.ts`: Act 2's day 11 plays Union Hall, the Last Rally; a run that leaves the midpoint open is made to follow it on day 10; on Hard the first elite is due by day 9; Acts 1 and 3 keep day 11.
- A property over `dev[0..300)`, Regular and Hard, with the expert and the deferrer: no day has two leads that must be followed, and every run plays Act 2's midpoint before day 11.

### R3. Study and Rest in the office, every act

**Rule text.** Rule 110 is unchanged; `bible/hub/office-and-city.md` §1.1, §1.5, §2, §5, §5.1, §10.2, §12.3 and §14, and `bible/02-story.md` §7 (Doc as "the Rest screen") follow STORY 10.1.

**Files.** `content/city/harrow.ts` (Acts 2 and 3: `rest: "cot"`, `study: "desk"`); `content/story/act2.ts` and `act3.ts` (the day-off lines, C6 and C9); `client/run/Study.tsx` (`STUDY_ROOM` is `duty/study` in every act); `client/run/Rest.tsx`; `client/run/hub/District.tsx` and `CityMap.tsx` (the morgue and library lose their day-off pins; Doc stays the morgue's keeper); `client/e2e/drive.ts` (`finishStudy`, `leaveFence`).

**Check.** `ctest/city.test.ts`: every act's Rest and Study are the office's, and the Fence is in the city. K3's frames.

### R4. The kit, its deal, and the boss built from it

**Rule text:**

> 183. **Beats:** a case's steps come in beats: every step of the open beat takes progress in any order, and the next beat opens when they have all filled. A beat may do something as it opens, before its line.
>
> 187. **The kit:** in the last act you keep a kit of ritual pieces: the book, and at most three pieces of the other kinds (bell, candle, chant and chalk), each named for where it came from. A piece leaves the kit only as rule 189 replaces it.
>
> 188. Pieces come in this way: Act 1's *Learn the marks* or *Copy it into the notebook* puts the chalk in the kit as the last act starts; the midpoint gives the book; and a case that shows a find gives its piece as it closes if the kit lacks that kind and holds fewer than three pieces besides the book, and otherwise pays 15 gold.
>
> 189. An elite case's piece always goes in as it closes: it replaces the piece of its kind, or, if the kit holds three pieces besides the book, the oldest of them that did not come from an elite.
>
> 190. **(order)** As the last act's boss case starts, before its form is chosen (rule 107), a kit with fewer than two pieces besides the book gets as many as it lacks, each the missing kind whose symbol your deck holds most (ties in rule 1's order).
>
> 191. The last boss's form is the one for the kit's kinds: each piece is one step of its first beat, and a piece can swap an action for the whole encounter, as a flag does (rule 139).

**Files.**

- `core/state.ts`: `RunState.kit: readonly { kind: PieceKind; name: string; from: CaseId | "act1"; elite: boolean }[]`.
- `core/content.ts`: `PieceKind = "book" | "bell" | "candle" | "chant" | "chalk"`; `CaseDef.find?: { kind: PieceKind; name: string; says: string }`; `BeatDef.onOpen?: Effect` (the `caseEffect` slot); `BossDef.topUp?: { names: Readonly<Record<PieceKind, { name: string; says: string }>> }`; a `Condition` `{ cond: "piece"; kind: PieceKind; held: boolean }`, read by rules 105, 107 and 139.
- `core/ops.ts`: the condition's reader; `OPS_ALLOWED_IN.caseEffect` unchanged (it holds `summon`, `flee` and `swapAction`, which `onOpen` uses).
- `core/run/rewards.ts`: the deal as one pure function, `dealFind(run, caseDef, act)`, called as a case closes (before the gold, so a refused find's 15 gold joins the case's).
- `core/run/days.ts`: the Act 1 chalk as Act 3 starts; the top-up in `bossCase` before the variants are read.
- The encounter engine (`core/` beat opening): run `onOpen`, then the beat's line.
- `yard/packages/protocol`: the observation carries the kit, each lead's find if its case would give one today (STORY 8.2), and a closing case's find or its gold.

**Check.**

- `core/test/run/kit.test.ts`, one case per sentence of rules 187 to 190: a pool find given; refused for a held kind and for a full kit, with 15 gold; an elite replacing its kind; an elite replacing the oldest non-elite piece in a full kit; the book outside the cap; the chalk from either Act 1 step; the top-up by the deck's symbols and by rule 1's order on a tie; a lead's find shown only when the case would give it.
- A sim over `dev[0..1000)`, Regular and Hard, the expert, mid, the deferrer and an every-elite route: at the boss every kit holds the book and 3 or 4 pieces; it prints the kits' counts by kind and by size, for tuning (section 5).
- `core/test/engine/beat-open.test.ts`: a beat's `onOpen` runs before its line, once, whichever step filled last.

### R5. The exhibits' capped start

**Rule text:**

> 141. A step can start the encounter with symbols on it, up to its size, for each named flag that is set, and no more than a number the step names.

**Files.** `core/content.ts` (`StepDef.startProgress` gains `cap?: number` over a group of flags); the engine's start; `content/act3/spine.ts` (the Ball, C8).

**Check.** `core/test/engine/start-progress.test.ts`: *Serve the papers* starts at 0, 2 and 3 with 0, 2 and 5 exhibits, and 1 more with *lapel_lamp*.

### R6. The water: marks, and a Scene that drains

**Rule text:**

> 60. A **rival** has a meter of boxes shown beside the case, the Advance intents of the enemies its case names fill those boxes, and a Scene's Drain takes boxes off it, never below 0.
>
> 61. When a rival's meter first fills, its printed result, which may summon enemies, Rewrite steps and set flags, happens once, and the encounter still ends only when the case closes.
>
> 192. **Marks:** an enemy may carry a mark, such as *Amphibious* or *Diving Dress*, drawn where statuses sit. A mark has no count, never changes and does nothing by itself; its tooltip says what it means, and an effect that spares the marked names them.

**Files.**

- `core/content.ts`: `EnemyDef.marks?: readonly ("amphibious" | "divingDress")[]`.
- `core/ops.ts`: `"meter"` joins `OPS_ALLOWED_IN.intent`, for a Scene's actions only (the content lint holds enemies to the old list); the Scene's `meter` takes boxes off its case's rival (V14 already lowers a meter for a card).
- The engine: a rival's result fires on its first fill only.
- `yard/packages/protocol`: an enemy's marks in the observation.
- `content/act2/enemies.ts` and `spine.ts` (C5).

The water's damage needs no new selector: each tick is one `damage` op for each kind it hurts, on `core/ops.ts`'s `named` selector.

**Check.** `ctest/flood.test.ts`, a scripted Sluice Gate Nine: rising, the tick hurts Augie, a Deep Shift and a Torpedo, and not Hale, a Diver or the strikers; Hale's three *Open the Sluice* fill the meter on turn 7; the meter's result (*The paymaster's book* 4 to 6) happens once; after *Close the gate*, the tick hurts no Augie, deals 2 for each filled box to the enemies it hurts, takes a box off, and does nothing at none; the drawn level the observation reports follows the meter both ways.

### R7. Every optional step pays, and the hot tip

**Rule text:**

> 41. An **optional step** sits beside the case, never has to be filled, pays something small when it fills, and disappears when the encounter ends.
>
> 193. **A hot tip:** the act's next elite lead that has not arrived, other than Hard's first, joins the board the next day as a follow-up and goes cold at the end of that day, and does not arrive again on its own day; with no such elite left, the tip pays 15 gold instead.

**The table every act draws from** (STORY 10.3): 10 or 15 gold; a heal of 4 to 6; a second card choice at the case's reward (the `reward` op's card grant, rule 43); a hot tip. Act 1 uses the first three only while `yard-core2` tunes it.

**Files.**

- `core/ops.ts` and `core/content.ts`: a `tip` op in the optional step's reward slot.
- `core/run/leads.ts`: the tip's lead, its one day, and its removal from its own rolled day.
- A new content lint, `optionalPays` (`ctest/lints.test.ts`): every optional step's reward holds gold, a heal, a card grant or a tip.
- `content/act2/cases.ts` (*Rosa's tip*) and `content/act3/cases.ts` (*The night wire*), C5 and C9.
- The words: `client/encounter/band.ts` (the tooltip), `client/shared/theme/symbols.ts` (the clue glyph and a new tip glyph), `client/run/hub/Margin.tsx`, `yard/packages/wiki/src/site/pages.ts` (the line "Nothing in the game reads it yet." goes), `yard/packages/wiki/src/manual.ts` (rule 41's glossary). K6 has the client's part.

**Check.**

- `optionalPays` fails on a copy of an optional step that only sets a flag, and passes on the content.
- `core/test/run/tip.test.ts`: the elite arrives the next day and goes cold at its end; it does not come again on its rolled day; it is never Hard's first elite; with none left it pays 15 gold; a full board does not push it (it is a follow-up, rule 116).
- `ctest/vocab-text.test.ts` gains a ban: no player-facing string, in content, client or wiki, says "never needs", "remembers this", "reads it yet", "no effect" or "does nothing".

### R8. A day's office passage

**Rule text.** None: the telling layer sits outside the game's content, so no seed, hash or trace moves (`bible/hub/office-and-city.md` §11).

**Files.** `content/story/types.ts` (`ActStory.days?: Readonly<Record<number, { channel: ChannelId; words: string[] }>>`); `content/story/tell.ts` (a day's passage joins that day's office passages once, in the channel's place); `content/story/joins.ts` (`everyJoin` prints them); `bible/hub/office-and-city.md` §11.

**Check.** `ctest/story.test.ts`: each passage is 45 words or fewer, its channel has a joint in its act, and it plays on its day only.

---

## 2. Content

Every line below is the line to write. "As built" means unchanged. Word counts follow STORY's limits.

### C1. Act 1's words and Dot's staging

**Branch:** `yard-hub`, after `yard-core2`'s Act 1 numbers merge. **Files:** `content/story/act1.ts`, `content/act1/boss.ts`, `content/act1/cases.ts`, `content/act1/leads.ts`, `content/flags.ts`, `content/act1/hooks.ts` (only if a hook names a changed fact).

| Where | New |
|---|---|
| Fulton Street at Dawn, cracked | The kid with her scarf talked to keep his teeth. Dot had picked the lock on the Ragman's wrist chain and lifted his own book. Since then every fence in Harrow wanted it. |
| Fulton Street at Dawn, passed | The crew ran and left the kid with her scarf in the gutter. He talked to keep his teeth: Dot had lifted the Ragman's own book, off his wrist. |
| The Jungle, cracked | Dot's bedroll held a tin of lockpicks, a carbon folded under them. "Ragman's kid," Tuesday said. "Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. She drew a mark I never taught her." |
| The Jungle, passed | The bulls carried their own out. Tuesday brought me her bedroll: a tin of lockpicks, a carbon under them. "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill." |
| The Jungle, add on *tuesday_taught* | He taught me the rest of the marks. |
| Down in the Wine Cellar, opening | Cook let me in the kitchen door. The maid had been down an hour. The cellar door sticks, she said, and the one below it doesn't open. |
| Closing Time at the Anchor, cracked | Haller had the letter already, folded small in his hatband. He couldn't read it. I could. Ashworth's hand: silver up the Hill every Friday, and Mr. Fenn's stake renewed. |
| Closing Time at the Anchor, passed | His friends went home early, carried. Haller gave up the letter from his hatband before I asked twice. Ashworth's hand: silver up the Hill, and Mr. Fenn's stake renewed. |
| The Ashworth Study, cracked | The letter was in the cabinet in Ashworth's own hand: silver up the Hill every Friday, and Mr. Fenn's stake renewed. The housekeeper let me out the way I came. "You were never here," she said again. |
| The Ashworth Study, passed | The hired man and the muscle left by the kitchen. The butler stood at his fire with nothing to burn. The letter was in the cabinet: Ashworth's hand, silver up the Hill, Mr. Fenn's stake renewed. |
| The Ashworth Study, swap on *letter_burned* | As built. |
| A1-8B, what | Ida pawned her wedding band at Sorkin's for the Ragman's four dollars. "He gave me a paper," she said. "I signed it. Who reads?" |
| A1-8B, lead text | ...to make up the four dollars she owed the Ragman. (the clause "to make up your four dollars" changes; the rest as built) |
| Big Sal's Back Office, cracked | Sal's ledger had every name on Tar Street. Ida Pruitt's page said one girl, on account, 1921. I tore it out, and Sal watched me do it. |
| The School on Cable Street, cracked | Stanley walked out with his hands in his own pockets. Small coats hung on the pegs by the door, nobody in them. "Lucky ones learn pockets," he said. "The rest went up the Hill in a laundry truck." |
| The Ledger Cage, opening | The Ragman kept Dot in a wire cage in his loft. I went up with Ida's four dollars. |
| Sorkin's Vault, opening | Sorkin's tickets put the Ragman's vault under his loft, and Dot in it. I went in under. |
| The Roofs, opening | Somebody had warned the Ragman. He waited on the roofs in the rain, Dot in his pigeon loft. |
| The loft, all three forms, cracked | Fenn died laughing in his rags. "Hill stakes me," he said. "Her paper went back up." Dot came out on her own feet. I took the book off his wrist and Ida's four dollars off the floor. |
| The loft, the boss's opening line (`content/act1/boss.ts`, all three forms; in the Vault from his waiting wave) | The Ragman: "Come about a debt, Mr. Sloane? You cost me a captain once. I been carrying it." |
| The loft, the line as the beat after *Read the debts* opens | The Ragman: "Principal ain't the debt, Mr. Sloane. Interest is." |
| The loft, step names | *Dot's page* (the Cage) and *The ledger's last page* (the Roofs) become *The book on his wrist*. |
| The loft, people | Dot (`person.dot`) stands in the cage, the vault or the pigeon loft from turn 1; when *The wire cage*, *The vault door* or *Across the pigeon lofts* fills, the next beat moves her behind Augie. |
| Big Sal's Back Office, `onClose` | sets *sal_page*. |
| `content/flags.ts`, new | *sal_page*: "Augie tore Ida Pruitt's page out of Big Sal's ledger: one girl, on account, 1921." |
| *ragman_paying*, meaning | The Ragman's men found Dot, and his book. Every hard case on the waterfront wants his money. |
| The loft's `told` | None (the closing cutscene tells it). |

**Check.** `ctest/story.test.ts` (limits) and `ctest/act1-enemies-spine.test.ts` (the forms' steps keep their symbols, numbers and order); `pnpm game:soak`: the trace moves only in the loft's lines, step names and people, with every number the same.

### C1p. Act 1's optional pays

**Branch:** `yard-core2`, by its `cards:build` step, under its tuning. **Files:** `content/act1/spine.ts` (*Learn the marks*), `content/act1/cases.ts` (*Pocket the cufflink*, *Copy it into the notebook*).

| Optional | Reward |
|---|---|
| *Learn the marks* | `setFlag(TUESDAY_TAUGHT)`, `reward card normal` (a second card choice) |
| *Pocket the cufflink* | `setFlag(CUFFLINK)`, `reward gold 15` |
| *Copy it into the notebook* | `setFlag(MARK_COPIED)`, `heal 5` |
| *The glovebox*, *Share the coffee* | as built (10 gold; heal 4) |

**Check.** R7's `optionalPays` lint, which this unit copies to `yard-core2` if R7 has not merged there yet; `yard-core2`'s own tuning measures the act.

### C2. Act 2's setting words

**Files:** `content/story/act2.ts`, `content/act2/leads.ts`, `content/act2/hooks.ts`, `content/act2/flags.ts`, `content/act2/street.ts`, `content/act2/cases.ts` (cast names). "Crown Line" becomes "Number Nine", "the dig" the colliery or the shaft, "tunnel" the heading, "sandhog" miner, "Dunne's men" Dunne's delegates; the Treasury becomes the union's lawyers.

**Lead texts** (`content/act2/leads.ts`):

| Lead | Title | Text |
|---|---|---|
| A2_1 | Crates Off the Molly B. | The Molly B. ties up at Pier Nine on Tuesday nights with a hold full of Canadian fish that doesn't smell like fish. Coyle's boys unload her by hand, fast, with the dock lights off. The trucks take the crates up to the Hale Colliery, which is a funny place to take fish. |
| A2_1B | The Fish Trucks | Every Tuesday night three trucks marked COYLE BROS. FRESH FISH drive past the fish market without stopping and up the colliery road to Number Nine. Nobody down a coal mine eats that much fish. The trucks load off Pier Nine, where the dock lights go out at ten. |
| A2_2 | The Steward's Report | Walt Pacek was Local 12's steward at Number Nine. He filed four safety reports saying the heading ran out under the lake past anything on the survey, and the company answered the fourth by putting him on the deep shift. His wife Nell has the carbons. The site office keeps its own hours. |
| A2_3 | Rosa Hears Things | As built. |
| A2_3B | Thursday's Game | Coyle's bookkeeper plays stud every Thursday in the back room of the Gilded Bell, and loses track of the Bell's books after the fourth drink. Rosa Quill pours. She says the chair across from him is empty tonight, and she'll keep the bottle moving. |
| A2_4 | The Hill Account | Coyle's money goes out every Friday to an account his bookkeepers call "the Hill," and the colliery's goes with it. The Lantern Row Savings Bank clears it and keeps a beat cop on the door at night. |
| A2_8 | Glass Plates | Emil Ostrow photographs every heading in Number Nine for the mine inspector, on glass, the old way. He photographed Section Four the week before it came down, and Walt Pacek's heading the week Walt went on the deep shift. Dunne's delegates have been asking at the camera shop where Ostrow keeps his darkroom. |
| A2_5 | The Deacon's Furnace | Local 12's lawyers are going after Leland Coyle's books on Friday, and Leland knows it. Tonight the special police payroll goes into the furnace at the Coyle Brothers bottling plant, a page at a time, while he reads Lamentations aloud to the men feeding it. The Deacon doesn't go anywhere without his choir. |
| A2_6 | Pour Night | Gus Vukovich pours the footings for Number Nine's new headframe, and lately he pours them at night, after the inspectors go home. Three men who talked to the union's lawyers are on tonight's roster. Gus has never once been late for a pour. The concrete truck is due at ten. |
| A2_7 | Benny's Envelope | As built. |
| A2_9 (Section Four) | | Goes: Section Four is the cold open (C3). |
| The Union Hall's midpoint lead | | Goes: the Last Rally is the fixed day-11 case (C4). |

**Hooks** (`content/act2/hooks.ts`, 12 words at most):

| Lead | Hook |
|---|---|
| A2_1B | Fish trucks drive up the colliery road every Tuesday night. |
| A2_2 | Walt Pacek filed four safety reports. They answered the fourth. |
| A2_3B | Coyle's bookkeeper loses track after four drinks. Rosa has a chair. |
| A2_4 | Coyle and the colliery pay an account called the Hill, every Friday. |
| A2_8 | The mine inspector photographed Section Four. Dunne wants the plates. |
| A2_5 | Coyle burns his payroll tonight, a page at a time, reading Lamentations. |
| A2_6 | Gus pours footings at night. Three union talkers are on the roster. |
| street, the Pit Mouth | Crates come up out of Number Nine every night. |
| street, the Wake | A miner died of bathtub gin. His brother found the seller. |
| the rest | As built. |

**Lead whats** (`content/story/act2.ts`, 25 words at most):

| Lead | Channel | What |
|---|---|---|
| A2_1B | paper | Three Coyle Brothers fish trucks drove past the fish market every Tuesday night and up the colliery road. Miners don't eat that much fish. |
| A2_2 | door | Nell Pacek in her husband's pit coat: "Walt filed four reports. They answered the fourth one." He was on the deep shift now. |
| A2_3B | rosa | Coyle's bookkeeper played stud Thursdays in the Bell's back room and lost track after four drinks. Rosa said the chair across was empty. |
| A2_4 | phone | Coyle's money went out every Friday to an account his bookkeepers called the Hill, the colliery's with it. The Lantern Row Savings Bank cleared it. |
| A2_5 (arrives) | phone | Gorski on the telephone, low: Coyle was burning the special police payroll tonight at the bottling plant, before our lawyers could get it. He read Lamentations while it burned. |
| A2_5, add on *special_police* | | Coyle's guns had been asking who I worked for. |
| A2_6 (arrives) | door | A note under the door in a miner's block capitals. Gus Vukovich poured footings at ten tonight. Three men on his roster had talked to the union's lawyers. |
| A2_6, add on *strike_broken* | | Hale wanted the strike broken by the vote. |
| street, the Pit Mouth | door | Crates came up out of Number Nine every night, carried by men who weren't miners. Nobody ever dropped the timber gate. |
| street, the Wake | cobbler | A miner died of bathtub gin, and his wake at the Anchor had found the man who sold it. The whole room was standing rounds. |
| street, Coffee on the Picket Line | door | Scabs took the strikers' coffee off the picket line at the pithead, while the old miner at the burn barrel watched. |
| A2_1, A2_3, A2_7, the other street leads | | As built. |

**Flags** (`content/act2/flags.ts`):

| Flag | Meaning |
|---|---|
| *special_police* (was *coyle_asking*) | The company hired Coyle's guns as special police. |
| *strike_broken* (was *dunne_paying*) | Hale wants the strike broken before the vote. |
| *survey_read* | Augie read Walt Pacek's reports: Number Nine runs under the lake, past the survey. |
| *payroll_figure* | Augie knows what City Hall pays Coyle's guns. |
| *plates_read* | As built. |
| *lapel_lamp* | As built. |
| *cave_in_unanswered* | Retired, with its reads (the Union Hall's swap and its step's on-fill). |
| *hill_signed* (new) | Augie copied the Hill Account's signature: C. Ashworth, for the C.I.L., paid on to the Hale-for-Mayor Committee. |
| *coyle_pages* (new) | Augie kept the special police payroll's unburned pages. |
| *walt_home* (new) | Walt Pacek came up out of Number Nine holding Nell's hand. |

**Check.** `ctest/lead-hooks.test.ts` and `ctest/story.test.ts` (limits); a grep test in `ctest/vocab-text.test.ts` that no Act 2 player-facing string says "Crown Line", "subway", "sandhog" or "Treasury".

### C3. Act 2's cold open and pool: Section Four, and Last Call

**Files:** `content/act2/spine.ts`, `content/act2/cases.ts`, `content/act2/leads.ts`, `content/acts.ts`, `content/story/act2.ts`, `content/act2/people.ts`.

- **Section Four** becomes Act 2's cold open (`coldOpens: [SECTION_FOUR]`), its rules and numbers as built. Its opening line (rule 175), from Strand's bust: "Company business, Sloane. Be somewhere else." After an Act 2 death (rule 150's profile line): "Company business, Sloane. Be somewhere else. And stay out of Number Nine."

| Where | New |
|---|---|
| Opening | Section Four of the Hale Colliery. The company's guard had a rifle and his orders. Under the fall, four men tapping on a pipe, and under them, something tapping back. |
| Cracked | We brought all four up by their tapping. The shift boss sat down in the mud. "God don't shore with green timber." Hale came down for the photographers after, in wet shoes. |
| Hands | As built. |

- **Last Call at the Gilded Bell** moves into the pool as lead **A2_10** (pool, lifespan 2, cold: vanish, channel `rosa`). Dot leaves it. *Get Dot talking* becomes *The coat check* (4 of lens or lips), with no on-fill line; everything else as built, Benny at the front door included. Strand's opening line stays: "Raid at midnight, Sloane. Be somewhere else."

| Where | New |
|---|---|
| Lead text | The dry squad raids Leland Coyle's Gilded Bell at midnight over an envelope that went missing. Rosa says Coyle's bookkeeper left a briefcase in the coat room tonight and hasn't come back for it. Be in and out before the wagons. |
| Hook | The dry squad raids the Gilded Bell at midnight. |
| What | The dry squad was raiding the Gilded Bell at midnight. Coyle's bookkeeper had left a briefcase in the coat room. |
| Opening | The Gilded Bell at a quarter to midnight. The dry squad was coming, and Coyle's bookkeeper had left a briefcase in the coat room. |
| Cracked | The coat check held a briefcase with City Hall's seal: Coyle's guns, paid a week ahead as special police. In the alley Rosa lit my cigarette. "Shook the mayor's hand once. Like something off the bottom of the icebox." |
| Passed | The raid took the Bell apart and never found the briefcase. Benny Lusk watched from the front door and arrested nobody. In the alley Rosa lit my cigarette. "City Hall's seal," she said. "For Coyle's guns." |

**Check.** `ctest/cold-open.test.ts`: Act 2's cold open is Section Four and has no enemies; `ctest/acts-2-3.test.ts`: Last Call is a pool lead and its case keeps its numbers.

### C4. Act 2's midpoint and late case: Down Number Nine, and the Last Rally

**Files:** `content/act2/spine.ts`, `content/act2/enemies.ts`, `content/act2/leads.ts`, `content/act2/hooks.ts`, `content/act2/people.ts`, `content/story/act2.ts`, `yard/tools/art/acts.ts` (`ACT_CASES`).

**Enemies** (`content/act2/enemies.ts`, first pass):

| Enemy | HP | Pattern | Notes |
|---|---|---|---|
| **The Deep Shift** (new, `deep_shift`) | 32 | *Dig*, 10; alternating with *The Hum*: 1 Grit to every enemy, 1 Shaken on Augie | Not talked down. |
| **Miner** (was Sandhog; art key `char.sandhog` kept) | 30 | As built: *Pick* 9 alternating with *Shore Up* (10 Block). Talk sends him home. | |
| **Dunne's delegate** (was Picket Captain; art key kept) | 24 | As built, calling Miners. | `notes/acts-growth-targets.md`'s fix for the Picket Captain applies to it. |
| **Pale Crawler**, Act 2 numbers | 34 | *Bite* 10 plus 1 Bleeding, alternating with *Into the Dark* (12 Block) | `acts: [2]`; Act 3's coal cellar keeps its own. |

**Down Number Nine** (midpoint, lead `A2_MIDPOINT`, case `down_number_nine`, plate `bg/case/down_number_nine`):

| Part | First pass |
|---|---|
| First wave | two Deep Shift, one Miner |
| Waves | a Pale Crawler on turn 3, from the old workings at the left; one Deep Shift when the room is cleared (the last wave) |
| Scene | the shaft, with no actions |
| Beat 1 | *Down the cage*: 3 of key |
| Beat 2 | together: *What they're digging*, 3 of lens or book; *The men who still know their names*, 3 of lips, on fill the Miner flees (he climbs out) |
| Beat 3 | *Up before the shift change*: 4 of boot or key |
| Optional | *Say Nell's name*, 1 of lips: `heal 5`, `setFlag(WALT_HOME)` |
| People | Nell Pacek (`person.nell`) at the cage, at the left |

| Where | New |
|---|---|
| Title | Down Number Nine |
| Lead text | Walt Pacek went down Number Nine on the deep shift a month ago, and his wife Nell says the men who come up don't know their wives. The deep shift works below the third level with its lamps out. The cage goes down at the shift change. |
| Hook | Nell Pacek's husband went down on the deep shift. |
| Arrives (door) | Nell Pacek on my landing in her husband's pit coat. Walt went down on the deep shift a month ago. The ones who come up don't know their wives. |
| Opening | The cage down Number Nine at the shift change. Below the third level, every lamp was out. |
| Cracked | The deep heading wasn't coal. It was black glass, and my face in it moved a little late. The crates going up the shaft were stenciled C.I.L.: Mr. Ashworth's League. |
| Passed | The deep shift went back down the heading, humming. The face of it was black glass, not coal. The crates on the cage were stenciled C.I.L.: Mr. Ashworth's League. |
| Add on *walt_home* | Walt came up holding Nell's hand. He never said a word. |
| Hands | Nell, at the cage, had one more. |

**Union Hall, the Last Rally** (Act 2's `lateCase`, case `union_hall_thursday_night` renamed `union_hall_the_last_rally`, its plate kept):

| Part | First pass |
|---|---|
| Enemies and waves | As built for the midpoint, renamed: Dunne's delegate and a Miner, a second delegate from day 5, the special police (Torpedoes) and a Goon in the later waves. |
| Beat 1 | *Get the floor*: 3 of lips. Gorski, as the next beat opens: "A mayor who's been down a shaft. That's the whole platform." |
| Beat 2 | together: *The men's notes* (was *The buried safety reports*), 3 of book or lens, on fill every Miner flees and the delegates stop calling, and Dunne says "Sit down in Number Nine, then. Gate Nine's mine to open."; *Hold the floor*, 4 of boot or lips |
| Optional | *The lamp on the floor*, 1 of key: `reward gold 10`, `setFlag(LAPEL_LAMP)` |
| People | Gorski in the chair (`person.chairman`); Dunne on the floor (`person.dunne`, from `char.dunne.idle`); Dot at the clerk's table (`person.dot`) |

| Where | New |
|---|---|
| Day 10's passage (R8, letter slot) | A union handbill under the door: Gorski's last rally before the vote, tomorrow night at Local 12's hall. The company's special police would line the walls. |
| Opening | Local 12's last rally before the vote. Gorski in the chair, special police on the walls, and Dunne telling the floor I was company. |
| Cracked | I read the men's notes into the microphone, every one endorsed to the Ashworth Trust. The men walked out with Gorski to sit down in Number Nine. Gorski looked up at the three Hales. "Family resemblance." |
| Passed | The special police went out the back doors the hard way. The men walked out with Gorski to sit down in Number Nine. Under the three Hales, Gorski said it: "Family resemblance." |
| Add on *lapel_lamp* | A brass lamp pin went in my pocket. |
| Swap on *cave_in_unanswered*; hands | Go. |
| Speaker | `bust/chairman`, shown as Gorski |

**Check.** `ctest/acts-2-3.test.ts`: the midpoint and the late case as tabled; the encounter lints (`ctest/encounter-lints.ts`) on both; `ctest/summons.test.ts`' caps (a person keeps 1).

### C5. Sluice Gate Nine rebuilt around Hale

**Files:** `content/act2/spine.ts`, `content/act2/enemies.ts`, `content/act3/enemies.ts` (Hale leaves Act 3), `content/act2/people.ts`, `content/story/act2.ts`, `yard/tools/art/acts.ts` (`ACT_CASES`; Hale's figure moves to Act 2).

**Enemies:**

| Enemy | HP | Pattern | Marks |
|---|---|---|---|
| **Mayor Hale** (Act 2 boss; `char.hale`) | 210 | *Open the Sluice* (Advance 1, 1 Grit to himself), *Gavel* 16, *Harrow Endures* (1 Grit to every enemy), repeating. From *Close the gate*'s fill, *Open the Sluice* becomes *Harrow Remembers* (8 × 2) (rule 139). | *Amphibious*: "The water doesn't hurt him." |
| **Diver** (new, `diver`) | 34 | *Stand Between* (12 Block to the enemy on its left), alternating with *Shove*, 7. Placed right of Hale. | *Diving Dress*: "The water can't reach him." |
| **The Deep Shift** | 32 | As C4. | |
| **Torpedo** (Coyle's special police) | as built | as built | |

**The case:**

| Part | First pass |
|---|---|
| First wave | Hale, two Divers |
| Waves | one Deep Shift on turn 3, out of the water; Coyle's special police (two Torpedoes) down the catwalk whenever the room is cleared, as built |
| Scene, *Black Water* | *The Water Rises*: damage to Augie 3 plus 2 for each filled box; damage to each of the Deep Shift and the Torpedo, 4 plus 2 for each filled box (one `named` op per kind). From *Close the gate*'s fill it becomes *Draining*: damage to each of the Deep Shift and the Torpedo, 2 for each filled box; then `meter 1` off (R6). |
| Rival, "The water rises" | 3 boxes, advanced by Hale; when full, *The paymaster's book* is rewritten from 4 to 6, as built |
| Beat 1 | together: *To the valve wheel*, 3 of boot or key, +1 with *survey_read*; *The paymaster's book*, 4 of book or lens, +2 with *payroll_figure*. When the book fills, Hale: "Mr. Ashworth is a generous man. I take his money. Nobody takes me." |
| Beat 2 | *Close the gate* (was *Close it*), 4 of key, +1 with *plates_read*. As the next beat opens, Hale: "A strike is a kind of drowning. I simply hurried it." |
| Beat 3 | together: *Get the men out* (was *Who paid*), 3 of lips, on fill the strikers leave the picture; Defeat Mayor Hale |
| People | the striking miners (`person.strikers`), waist-deep by the far wall at the right, until *Get the men out* fills (a `Person` field `until: StepKey`, read by the client) |
| Opening line | Hale: "Come on in, Mr. Sloane. The water's fine." |

| Where | New |
|---|---|
| Opening (case card) | The night before the vote, Dunne opened Sluice Gate Nine on the sit-down. The water took him at the wheel. Hale was standing in it, talking. |
| Cracked | The gate held. The water went down, and Hale went down with it, smiling. The paymaster's book floated past me, open. Every page was stamped ASHWORTH TRUST. |
| `told` | Goes. |

**Retired:** Dunne's boss definition (`char.dunne` stays as a person), *Men in the Water*, *Sinker*, *Valve Key*, the Act 3 Hale boss definition (C10).

**Check.** R6's `ctest/flood.test.ts`; the encounter lints on the case (lint 16: the Divers alternate a hit; lint 17: Hale grows on two of three actions); `ctest/acts-2-3.test.ts`.

### C6. Act 2's pool, elites and street lines

**Files:** `content/story/act2.ts`, `content/act2/cases.ts`, `content/act2/street.ts`, `content/city/harrow.ts` (A2-3B's contact).

| Case | Where | New |
|---|---|---|
| Crates Off the *Molly B.* | Cracked | Under the fish the crates held Canadian rye, packed in straw. Every lid was stenciled HALE COLLIERY STORES. Coyle's rye rode the coal cars to the company store, where scrip bought it at double. |
| | Passed | The dock boss went into the lake and his boys went in after him. The crates stayed on the pier: rye under the fish, every lid stenciled HALE COLLIERY STORES. |
| The Steward's Report | Opening | Nell Pacek said the site office kept its own hours. So did I. |
| | Cracked | Pacek's reports were in the drafting table, under the payroll. Number Nine ran out under the lake, past anything on the survey. The mine inspector had photographed every heading on glass, and Dunne's delegates wanted his plates. |
| | Passed | The men walked off, and Dunne's gang boss went down the ladder the fast way. Pacek's reports were in the drafting table: Number Nine ran under the lake, past the survey. Pinned to them, a receipt for the inspector's glass plates. |
| Glass Plates | Opening | Emil Ostrow photographed every heading in Number Nine for the mine inspector, on glass. Dunne's delegates had found his darkroom before I did. |
| | Cracked | Ostrow wrapped the dry plates in his undershirt. The heading ran under the lake, past anything on the survey. His 1889 plate showed Number Nine's first flood: forty drowned, and the mayor's grandfather dry at the gate. "Spitting image." |
| | Passed | The man with the kerosene never struck his match. Ostrow's plates came through wet and whole: the heading ran under the lake, and in 1889 the mayor's grandfather stood dry at the gate of the first flood. |
| Rosa Hears Things | openingBy A2_3B | Rosa gave me the empty chair across from him and kept the bottle moving. |
| | Cracked | On his fifth drink the bookkeeper gave up a figure like a coat: City Hall paid Coyle's guns as special police, twice what strikebreakers cost. Rosa wiped the table. "Somebody's buying a strike twice," she said. |
| | Passed | Coyle's boys left by the peephole door, and the bookkeeper left under the table. He'd said a number on the way down: City Hall paid Coyle's guns twice what strikebreakers cost. |
| | Optional (new) | *Rosa's tip*, 1 of lips: `tip` (R7). |
| | Cast | "the sergeant" (a Precinct Dick) becomes "a plainclothesman at the table". |
| The Hill Account | Opening | The Lantern Row Savings Bank after hours. The beat cop on the door had been paid to see nothing, and said so. |
| | Cracked | Every Friday's money was signed for in one careful hand: C. Ashworth, for the C.I.L. Every Monday the same sum went out again, to the Hale-for-Mayor Committee. The League was paying for the mayor. |
| | Passed | The beat cop went down on the marble. I left with the deposit books under my coat: every Friday signed for C. Ashworth, for the C.I.L., and every Monday paid on to the Hale-for-Mayor Committee. |
| | `onClose` | sets *hill_signed*. |
| | Hands | The beat cop, sitting up, sold me one more. |
| | Cast | "the night man" (a Bouncer) becomes "the beat cop on the door", on the Flatfoot. |
| The Deacon's Furnace | Cracked | Coyle went down quoting Jeremiah. The pages that hadn't burned were the special police payroll, in his own hand: men down the shaft, money up the Hill. I beat out my sleeve and kept them. |
| | `onClose` | sets *coyle_pages*. |
| Pour Night | Lines | As built. Cast "the inspector Gus paid" (a Precinct Dick) becomes "the paid detective". |
| Benny's Envelope | Cracked | Benny sat on the Bell's floor holding his jaw. The envelope with my name on it had the Hale-for-Mayor Committee's stamp. "Three kids, Augie," he said. I knew. I'd stood up at two christenings. |
| The Policy Writer | Cracked | Every slip in his hat carried the same number, and paid in scrip. Big Sal collected for the Trust there now. "Ragman's dead," he said. "His paper ain't." |
| The Pit Mouth (was The Tunnel Mouth) | Opening | Number Nine's pithead at night, lamps on wires, crates coming up the shaft hand over hand. |
| | Cracked | The timber gate came down like a church door. Two of the haulers wore diving dress, at a coal mine. The crates stayed below till morning, and so did they. |
| | Hands | A miner off the night shift had one more. |
| | Cast | "the night foreman" (a Bootlegger) becomes "the pithead's night boss". |
| Rye Under the Bread | Cracked | The bread man from last spring came up blue again and asked after his cases before his breath. I let him think they were on the bottom. |
| The Wake at the Anchor | Opening and cracked | As built ("the bootlegger" and "Feeney" stand; the dead man is a miner in the lead). |
| The Bag Man | Opening | Friday on Lantern Row. Two bags, one plainclothesman carrying both, and the Bell's doorman waiting under the bell. |
| | Cracked | The right bag held Friday's take and a deposit slip for the Hale-for-Mayor Committee. The doorman never got it. Neither did Coyle. |
| | Cast | "the bag man" (a Precinct Dick) becomes "the plainclothes bagman"; "the night man" (a Bouncer) becomes "the Bell's doorman". |
| Coffee on the Picket Line | Opening | The old miner at the burn barrel didn't look up. The scabs were drinking his coffee. |
| | Cracked | The scabs' wagon went back empty and the coffee came back hot. The old miner poured me the first cup, which on a picket line is a speech. |
| | Cast | "the scab foreman" (a Picket Captain) becomes "the special policeman", on the Torpedo; the old miner stands on his own figure (`person.old_miner`). |
| The Raid Wagon, Rye on the Trolley | | As built. |

**Act 2's office and days off** (`content/story/act2.ts`):

| Where | New |
|---|---|
| Caption | Rain on Cable Street. Four dollars on the blotter, still. |
| Call (window) | The colliery whistle at six, three long blasts: men under a fall. By seven the company was calling it God. |
| Beat | As built. |
| Day 5's passage (Doc's toe tag) | Doc's toe tag, by a boy: "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie." |
| Rest (speaker Augie) | Rain on the glass all night. Doc came up at six and sewed what he could. |
| Study (speaker Augie) | Dot brought the colliery's safety reports. We read them under the lamp till two. |
| Fence | As built. |

`content/city/harrow.ts`: A2-3B's contact becomes Rosa's (`bust.rosa`), so the desk sergeant's bust stands for one man.

**Check.** `ctest/story.test.ts`; `ctest/lints.test.ts` with R7's `optionalPays`; `pnpm game`.

### C7. Act 2's calendar and enemies renamed

**Files:** `content/act2/enemies.ts` (Miner, Dunne's delegate), `content/acts.ts` (calendar flags), `content/act2/*.ts` (every reader of the renamed flags), `yard/packages/wiki` (the kinds' pages follow the content).

The Sandhog's id becomes `miner` and its name Miner; the Picket Captain's `dunnes_delegate` and Dunne's delegate. Their art keys stay `char.sandhog` and `char.picket_captain` (a catalog alias). The flags rename as C2 tables.

**Every enemy, at a glance** (the units that change each):

| Act | Kept as built | Changed | New | Dropped |
|---|---|---|---|---|
| 1 | every regular, the Debtors, Big Sal, the Peacoat, the Professor, the Ragman (numbers) | the Ragman's lines and step names (C1); the runner on his own figure (C12) | | |
| 2 | Bootlegger, Torpedo, Flatfoot on the Take, Precinct Dick, Bouncer, Bookkeeper, Goon, Leland Coyle, Gus, Benny Lusk | Sandhog to Miner, Picket Captain to Dunne's delegate (C7); Mayor Hale, from Act 3's boss to Act 2's, with *Amphibious* (C5); the Pale Crawler at Act 2's numbers (C4) | the Deep Shift (C4); the Diver (C5) | Harlan Dunne as a boss (he stands as a person, C4) |
| 3 | Lamplighter, Masked Guest, Usher, Chorister, Hollow Man, Guest from Below, Pale Crawler (the coal cellar), Sewer Rat, Honoria Vail, Recorder Penhallow | Corwin Ashworth, from elite to boss (C10); Graves, from Act 1's butler to Ashworth's Mirrors' elite (C9) | Ashworth's Reflection (C10) | Mayor Hale (Act 3), Hale's Shadow, the Alderman Ashworth elite (C10) |

**Check.** `pnpm game`; `ctest/acts-2-3.test.ts`; the wiki builds.

### C8. Act 3's Ball and Discovery

**Files:** `content/act3/spine.ts`, `content/act3/leads.ts`, `content/act3/hooks.ts`, `content/act3/flags.ts`, `content/story/act3.ts`, `content/act2/people.ts` (Ashworth as a person).

**The Ball:** Hale leaves the picture and Ashworth stands in his place (`person.ashworth`, from `char.ashworth.idle`). *Serve the subpoena* becomes *Serve the papers*: 6 of boot or lips, starting with 1 for each of *letter_found*, *sorkin_tickets*, *sal_page*, *survey_read*, *plates_read*, *payroll_figure*, *hill_signed* and *coyle_pages*, up to 3 (R5), and 1 more with *lapel_lamp*. The case card lists the exhibits held (rule 105).

| Where | New |
|---|---|
| Opening line (Ashworth) | Everyone in Harrow owes somebody, Mr. Sloane. In the end, me. |
| The line as *Serve the papers* fills (was Hale's "Do enjoy the music, Mr. Sloane.") | Ashworth: "Serve me, by all means. I've waited eighty years for the paperwork." |
| Opening (case card) | The League's memorial ball for Mayor Hale. Ashworth was giving the eulogy. I had papers for him in my good coat. |
| Cracked | Ashworth read every page and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing. |
| Passed | The ballroom emptied through the French doors. Ashworth took the papers, and his gray homburg, and stepped back into the mirror as if it were a door. The band played on. |
| Add on *lapel_lamp* | The doorman bowed me in for my lapel's brass lamp. |
| *league_knows*, meaning | The League knows who served Ashworth, and its lamps reached Cable Street. |

**Discovery** (the midpoint, case `the_reading_room` renamed Discovery, its plate and rules kept):

| Where | New |
|---|---|
| Lead title | Discovery |
| Lead text | The Trust's lawyers say Mr. Ashworth is abroad. The court has ordered the Ashworth Trust's books produced anyway, at the Athenaeum's reading room at midnight. Dot will be there. The League would rather the books burned. |
| Hook | The court orders the Trust's books opened. Midnight, the Athenaeum. |
| Arrives (door) | The Trust's lawyers said Mr. Ashworth was abroad. The court ordered its books produced anyway, at the Athenaeum at midnight. Dot was already there. |
| Opening line (Dot) | Nobody looks for girls like me, mister. That's the whole trick. |
| Opening (case card) | The Athenaeum's reading room at midnight. The Trust's books on the long table, Dot across from me, the reading lamps lighting one by one. |
| Step | *A reason to trust* becomes *The court's order*, 3 of lips. |
| Optional | *Page nine*, 1 of lens: `setFlag(JOE_NAMED)`, `reward card normal`. |
| Cracked | The books were a rent roll, back to 1849, in the hand from the Ragman's book. Dot was in it, unpaid. Page one said how his door opens: names read, something rung, lit, said, drawn. Three will do. |
| Passed | The lamplighters went out through the stacks, and the books stayed. A rent roll, back to 1849, in the hand from the Ragman's book. Dot was in it. Page one said how his door opens. Three will do. |
| Add on *joe_named* | As built: Whistling Joe Mercer was on page nine. |
| `told`; *rent_roll_read* | Go. |
| Find | the book, "The Trust's rent roll": Dot read me page one. Names read, something rung, lit, said, drawn. |
| Speaker | `bust/dot` |

**Check.** `ctest/acts-2-3.test.ts`; R5's start test; `ctest/story.test.ts`.

### C9. Act 3's elites and finds

**Files:** `content/act3/cases.ts`, `content/act3/street.ts`, `content/act3/enemies.ts`, `content/act3/leads.ts`, `content/act3/hooks.ts`, `content/story/act3.ts`.

**Graves** (`char.butler`, elite, first pass, replacing Ashworth in Ashworth's Mirrors): 100 HP. Opens with *A Long Look* (2 Shaken); with *letter_found* it opens with *Not at Home* (Hesitate); with *letter_burned*, *Nothing to Hide* (2 Grit to himself). Then *Carving Knife* 14, *Close the Door* (18 Block, 2 Grit), *Carving Knife* 14, *The Bell Pull* (a Guest from Below, up to 1). The case's steps and waves as built, *Defeat Alderman Ashworth* becoming *Defeat Graves*.

| Case | Where | New |
|---|---|---|
| Ashworth's Mirrors | Arrives (door) | Sorkin's ticket came in under Dot's subpoena: forty silver hand mirrors, sold to Alderman Ashworth over six years. His house on Crown Hill had every lamp lit, and no master. |
| | Add on *letter_burned* | His butler had burned his papers. Graves had nothing left to hide. |
| | Soured | Graves drew the curtains tighter, and the guests came early. |
| | Lead text | Under Dot's subpoena, Abe Sorkin produced a ticket for forty silver hand mirrors, delivered to Alderman Ashworth on Crown Hill over six years. Ashworth is abroad, his lawyers say. His house has every lamp lit, and his butler, Graves, at the door. |
| | Hook | Forty silver mirrors in Ashworth's house. Every lamp lit, no master. |
| | Opening | The top house on Crown Hill, every curtain drawn and every lamp lit. Graves, the Ashworths' butler, answered the door. |
| | Cracked | Forty mirrors broke the way ice breaks. Graves sat down on the stairs among the glass. "He's downstairs," he said. "He's expecting you." |
| | Hands | Graves, among the glass, had one more. |
| | Find | bell, "Graves's bell": The service bell from the butler's pantry. Graves let me take it. |
| | Flag | *mirror_broken* retires. |
| The Athenaeum Choir | Find | chant, "The choir's hymn": The forty-first voice's verse, written out in Vail's hand. |
| | Flag | *hymn_broken* retires; the step *Break the hymn* stays. |
| Every Death in Harrow | Cracked | Every October, one hand: C. Ashworth, since 1849. I struck the Octobers through, one ledger at a time. The Recorder watched me do it and wrote down the time. |
| | Step line (`act3/cases.ts`) | Same hand since 1849. C. Ashworth, every October. |
| | Find | candle, "The Recorder's candle": Penhallow's black candle, still warm. |
| | Flag | *october_struck* retires. |
| The Man in the Rain | Find | chalk, "Joe Mercer's chalk": The chalk off Joe's palms, in a twist of paper. |
| The Lamplighters' Round | Find | candle, "A lamplighter's taper": A brass taper off the lamplighter's pole. |
| Stop Press | Find | chant, "The *Ledger*'s verse": The hymn verse set under the eleven names, in lead. |
| | Optional (new) | *The night wire*, 1 of book: `tip` (R7). |
| | Flag | *column_pulled* retires. |
| Rats in the Coal Cellar (Act 3) | Cracked | The chute stayed shut and the furnace stayed lit. Whatever was long and white went back down the chute, toward Number Nine's drowned heading. The super paid me two dollars and didn't want them back. |
| | Find | candle, "The super's candle": The super's cellar candle. He said keep it. |
| Coffee in the Jungle (Act 3) | Cracked | The thing at the fire went out like a window going dark. Its bindle held a pair of work boots, nobody's feet in them. Tuesday chalked a door on my palm. "So you come back out." |
| | Find | chalk, "Tuesday's chalk": Tuesday's door, chalked on my palm. |
| The Last Car Up the Hill | Find | bell, "The motorman's bell": He rang it twice at the bottom and unscrewed it for me. |
| The Dead Cart | Cast | "the carter" (a Lamplighter) becomes "the cart's lamplighter". |
| The Shell Game (Act 3) | Cast | "the shell man" (a Masked Guest) becomes "the gentleman at the shells". |
| A Truck Off Pier Nine (Act 3) | People | The driver stands on his own figure (`person.laundry_driver`). |
| The Athenaeum Choir | Cast | "the Forty-First" stays on the Guest from Below; the story's "in a choir robe" goes from every line that says it. |

**Act 1's chalk** (rule 188): with *tuesday_taught*, "Tuesday's mark": The mark Tuesday taught me, the one for a way out. With *mark_copied* only, "The water tower's mark": The tower's door with a man in it, from my notebook.

**Check.** `ctest/acts-2-3.test.ts` (each find's kind and name; six pool and street cases and three elites carry finds); the encounter lints on Graves's case.

### C10. The Ashworth House

**Files:** new `content/act3/house.ts` (one function, `houseFor(kinds)`, returning the case for a kit); `content/act3/spine.ts` (the boss's variants, the ending); `content/act3/enemies.ts`; `content/act3/flags.ts`; `content/story/act3.ts`.

**The ten cases** (`the_ashworth_house_<kinds>`, the book and two or three of bell, candle, chant, chalk), chosen by `BossDef.variants`, each `when` naming every kind as held or not (R4). `BossDef.topUp` names: bell, "The gate bell": The bell on Ashworth's gate. Nobody answered it. Candle, "A hall candle": A candle from the hall table, lit on the stairs. Chant, "The servants' hymn": The words the staff sang going down. I had them by the bottom step. Chalk, "Tuesday's mark on the gate": Tuesday had been here first. His door was chalked on the gatepost.

| Part | First pass |
|---|---|
| Plate | `bg/case/under_crown_hill`, kept |
| First wave | two Ushers (as built, 38 HP) |
| Waves | two Guests from Below whenever the room is cleared (the last wave, rule 182) |
| Scene, the glass | *Leans Closer*, 7 to Augie, alternating with *A Tenant Steps Out* (a Guest from Below, up to 1) |
| Beat 1 | one step per piece: *Read the names* (book), *Ring the bell* (boot), *Light the candle* (lens), *Say the words* (lips), *Draw the door* (key). Three pieces: 3, 3 and 2, the book's the 2. Four pieces: 2 each. Each step shows its piece's picture. |
| Beat 2's `onOpen` | `panel.mirror_open` (the beat's `panel`) and the place `scene.landlord`; `flee` the Ushers; `summon` Corwin Ashworth; `swapAction` the glass's two actions for *A Window Lights* (nothing). Then Ashworth's line: "You've brought me something, Mr. Sloane. Come in. The rent's due, and you're on the roll." |
| Beat 2 | together: Defeat Corwin Ashworth; *Open the windows*, 5 of book or lips |
| Rival, "The Long Night" | 3 boxes, advanced by Ashworth; when full, `summon` Ashworth's Reflection |
| Beat 3 | *Back through the glass*, 4 of key or boot, starting with 2 with the chalk. As it opens, Augie: "Rent's paid, Landlord. Nobody else goes in." |

**Corwin Ashworth** (boss, `char.ashworth` with two new poses): 260 HP. The cycle, with each answered action swapped for the encounter when the kit holds its piece (rules 139, 191):

| # | Action | Effect | With | It becomes |
|---|---|---|---|---|
| 1 | *The Long Night* | Advance 1, 1 Grit | the chant | *The Words Are Turned*: 6 damage |
| 2 | *Glass Edge* | 14 damage, 1 Grit | | |
| 3 | *In the Dark* | 18 Block | the candle | *In the Light*: 6 damage |
| 4 | *The Long Night* | Advance 1, 1 Grit | the chant | *The Words Are Turned*: 6 damage |
| 5 | *Show You Yourself* | 8 damage, 2 Shaken, 2 Exposed, 1 Grit | | |
| 6 | *The House Calls* | a Guest from Below arrives, up to 2 | the bell | *The House Is Quiet*: 6 damage |

**Ashworth's Reflection** (`char.ashworth`'s poses, silvered by the client): 70 HP, *Long Arm* 16 plus 1 Grit, alternating with *Stand Over You* (3 Exposed): Hale's Shadow's built numbers.

| Where | New |
|---|---|
| Opening (case card) | The Long Night. Ashworth's front door stood open. His cellar stairs went down past the wine, to the door that doesn't open. It was open. |
| Cracked | Ashworth came apart like an old coat. I opened every window and came back through the glass. After that it was only a mirror. |
| The boss card | the kit, each piece by its name, "On the way down:" before any top-up |

**Retired:** The Long Stair, The Spur, Mayor Hale's Act 3 definition, Hale's Shadow, *Smash the black lamp*, *Talk Dot down*, *dot_willing*, *rent_roll_read*, *mirror_broken*, *hymn_broken*, *october_struck*, *column_pulled*, the Alderman Ashworth elite definition, `person.dot_league`, `person.hale` at the Ball.

**Check.**

- `ctest/encounter-lints.ts` run over all ten cases, with every swap the kit makes: lint 16 (no two actions in a row without a hit, call or fill) and lint 17 (no four actions without growth) hold on each.
- `ctest/house.test.ts`: each case's beat 1 has one step per piece and asks 8 symbols; with the chant the Long Night never advances; without it the Reflection arrives on Ashworth's 7th action; with the chalk *Back through the glass* starts at 2.
- The variants cover every kit rule 190 can leave: a property over R4's sim kits.

### C11. The story layer: the intro, the calls, the seams, the ending

**Files:** `content/story/channels.ts`, `content/story/act1.ts`, `act2.ts`, `act3.ts`, `content/acts.ts`, `content/act3/spine.ts` (the ending's slots), `content/relics/boss.ts`, `client/run/Room9.tsx`, `client/run/hub/Office.tsx`.

| Where | New |
|---|---|
| The black beat | As built: Start with the four dollars. |
| Intro panel 1 | As built. |
| Intro panel 2 | Four dollars. What Ida Pruitt had owed the Ragman since '21. |
| Intro panel 3 | He took Dot for it, at nine. Eleven days ago she ran. |
| Intro panel 4 | Nobody carries money up his stairs. I used to be the police. |
| Act 1's call (`act1Story.call`, Ida's channel; on the cold open's case card) | Ida Pruitt on my landing, smelling of lye: "It's four dollars. It's what there is. Pay him, Mr. Sloane. He won't take it from me." |
| Act 1's day 9 passage (Tuesday's chalk) | Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her. |
| Act 3's caption | As built. |
| Act 3's call (window) | The lamp outside my window lit itself at dusk. Nobody climbed the pole. |
| Act 3's beat | As built. |
| Act 3's day 9 passage (telephone) | The telephone at dusk, Mrs. Daly on Tar Street: a League lamp had lit itself under Ida Pruitt's window. |
| Act 3's Rest | The lamp outside burned till dawn. I slept with the blind down. |
| Act 3's Study | Dot and the Trust's ledgers, and the lamp until two. |
| Act cards (`content/acts.ts`) | ACT TWO · BLACK WATER; ACT THREE · THE LONG NIGHT; no quoted line. Act 2's name was Dry Work. |
| Act 1's closing | `panel.a1.book` "Ten years of names. Some marked for the Hill. Hers, too." / `panel.a1.pages` "Past the names, another hand. It hurt to look at." / `panel.a1.lighter` "I had a lighter. It burned slower than paper should." / `panel.a1.hill` "Up on the Hill, somebody felt it burn." |
| Act 2's opening | `panel.a2.home` "Dot went home. Ida wouldn't take the four dollars back." / `panel.a2.office` Dot: "Hale's miners owe on the Ragman's paper. Help me, mister." / `panel.a2.pithead` "Number Nine killed Tom Pruitt in '21. It fell again at dawn." |
| Act 2's closing | `panel.a2.under` "Hale went under like a man going home. He never came up." / `panel.a2.dawn_walt` when *walt_home*, else `panel.a2.dawn`: "The men came up at dawn. Most of them." / `panel.ledger` with the headline MAYOR LOST IN MINE FLOOD · GORSKI ELECTED: "Gorski had City Hall by midnight. The Trust still had its paper." |
| Act 3's opening | `panel.a3.office` Dot: "You burned it? That was evidence. There's a whole legal system." / `panel.a3.carbon`, words set in code PRUITT · ONE GIRL · ON ACCOUNT · PAY TO THE ASHWORTH TRUST: Dot: "My paper. And he wouldn't take your four dollars. That's a case." / `panel.a3.clerk` Clerk: "Four dollars, paid into court. Pruitt against the Ashworth Trust." / `panel.a3.road` Dot: "Serve him at the League's ball. By the books, mister." |
| The ending (`ActDef.ending`) | `panel.end.windows` "The windows opened. The ones who could walked out." / `panel.ledger` with ASHWORTH TRUST CLOSES ITS DOORS: "Nobody found Ashworth. They found his coat, and a lot of dust." / `panel.end.court` "Judgment for the Pruitts. Every note in his books, void." / `panel.doorstep_home` Dot: "It's four dollars, Ma. You don't owe it." / `panel.last_image_alone` when *joe_put_down*, else `panel.last_image` (no words). The *dot_willing* slots go. |
| Room 9 (`client/run/Room9.tsx`) | *Another Dollar* becomes *Friday*: "Ida puts forty cents on the desk. 'It's Friday,' she says." The fifth scene stays `eligible: () => false`. |
| The office prop's tooltip (`client/run/hub/Office.tsx`) | Act 1: "Ida Pruitt's four dollars. For the Ragman." Act 2: "Ida's four dollars. 'Keep it, Mr. Sloane. I won't have it in the house.'" Act 3: no prop. |
| Boss relic (`content/relics/boss.ts`) | `four_dollars` keeps its id, effect and picture; its name becomes The Float, and its text "Borrowed now, paid later." |

**Check.** R1's `ctest/seams.test.ts`; `ctest/story.test.ts`; the wiki builds with The Float.

### C12. Cast names on the right paintings

**Files:** `content/act1/cases.ts`, `content/act1/street.ts`, `content/act2/cases.ts`, `content/act2/street.ts`, `content/act3/street.ts`, `content/act2/spine.ts` (the Steward's gang boss), `client/assets/cast.ts`, `client/shared/assets/catalog.ts`, `yard/tools/art/acts.ts` (`ACT_CASES`).

| Act, case | Name now, painting | Becomes |
|---|---|---|
| 1, The Ashworth Study | "the footman", Goon | "the hired man" |
| 1, The Ashworth Study | "the Alderman's driver", Mugger | "the Alderman's muscle" |
| 1, The Gray Homburg | "the Packard's driver", Mugger | "the man from the Packard" |
| 1, Chalk on the Water Tower | "the yard boss", Mugger | "a yard tough" |
| 1, The Paddy Wagon | "the wagon driver", Mugger | "the wagon's tough" |
| 1, The Shell Game | "the beat cop", Yard Bull | "the yard bull off duty" |
| 1, The Paddy Wagon | "the wagon cop", Yard Bull | "the bull on the wagon" |
| 1, Night Court; The Anchor; Cable Street | Leon Hatch on the Mack; Fritz Haller on the Mugger; Stanley on the Pickpocket | each on his own painted `char.debtor_leon`, `char.debtor_haller`, `char.debtor_stanley` (a catalog change; the Debtors keep wearing them) |
| 1, Sorkin | the Ragman's runner, on the Pickpocket | his own figure, `char.runner`, once art batch A6 lands |
| 2, the Steward's Report | "the shift boss", Sandhog | "the gang boss" |
| 2, the rest | | C6's table |
| 3, the Dead Cart; the Shell Game | | C9's table |
| 2, Rye Under the Bread | the bakery driver | Act 1's driver, the same man (no change to his figure) |
| 2, Coffee on the Picket Line | the old miner, on `char.sandhog.idle` | his own figure, `person.old_miner` (A6) |
| 3, A Truck Off Pier Nine | the driver, on `person.driver` | his own figure, `person.laundry_driver` (A6) |
| 2, Rosa Hears Things (3B) | the contact on the desk sergeant's bust | Rosa (C6) |

**Check.** New `ctest/one-face.test.ts`: every cast name maps to one painting; no painting is named for two jobs (a list of each painting's job words, the Torpedo "gun", "special police", and so on, against each name's); no person's name stands on two different paintings; every bystander id is painted (`final/B` manifest or a listed stand-in).

### C13. The bible

**Files:** `bible/02-story.md` (§1 the premise, §2 Augie, §5 the acts, §6 the truths, §7 the people: Dot's one look, Ida, Ashworth as the villain, Hale as Act 2's boss, Gorski, Nell, Dunne as a person, Graves; §10 the enemies: the Miner, Dunne's delegate, the Deep Shift, the Diver, Ashworth as a boss, Ashworth's Reflection; §11 the quotes, The Float), `bible/acts/run-whole.md`, `bible/acts/act2-staged.md`, `bible/acts/act3-staged.md`, `bible/hub/office-and-city.md`, `bible/01-mechanics.md` (R1 to R7's rules), `yard/packages/wiki/src/manual.ts`.

`yard/tools/art/story.ts` reads `02-story.md` §2, §3, §7, §10 and §11 for the art prompts, so §7 and §10 must carry the looks `art-list.md` gives (Nell, the Deep Shift, the Diver, the strikers, the old miner, the laundry driver, Dot's one coat) before batches A5 and A6 run.

**Check.** `yard/tools/art`'s `catalog.test.ts` (every look a prompt quotes is found); the manual's word count stays under its cap.

---

## 3. The client

Each unit names the frames the graphics loop holds. A frame is drawn from a recorded save (`loops/frames.jsonl`) or, for a place between cases, from an office frame's save opened on that place, as `screen:prologue` is. New tags go into `packages/sim/src/frames.ts`'s vocabulary and `loops/README.md`'s table.

### K1. The cutscene player

**Files:** new `client/run/Seam.tsx`, built from `client/run/hub/Prologue.tsx`'s player; `client/shared/app/store.ts`; the notebook (the case file, `screen:file`) gains a Scenes list; `client/shared/assets/catalog.ts` (the new panels and stand-ins).

**What it does.** Plays a list of panels: each 16:9 painting full width, one or two lines under it in the close's type, a speaker label when a line is spoken, about 3 seconds a panel or a press, any key or click to advance, Esc to the last panel. Words a painting holds (`panel.ledger`'s headline, `panel.a3.carbon`'s carbon) are set over the painting's blank by the client. No timer shows. The notebook lists every cutscene the run has seen, and plays it again on a press.

**Frames** (tag `screen:cutscene`, with `cutscene:<1-closing|2-opening|2-closing|3-opening|ending>` and `panel:<n>`):

- every panel of every cutscene, at the default width and at 1024: 4 + 3 + 3 + 4 + 5, with both of `a2.dawn`'s and both last images: 21 frames a width;
- the notebook's Scenes list with two cutscenes seen.

**Checks** (`gfx/input/run-screens.spec.ts`, `seams.spec.ts`): every line fits under its panel at 1024 without wrapping past two lines; the line holds rule-of-contrast against its band; a press advances, Esc ends, and the notebook replays.

### K2. The flow between acts

**Files:** `client/shared/app/store.ts`; `client/run/ActCard.tsx` (no quoted line); `client/run/hub/Office.tsx` (day 1's office); `client/run/hub/Close.tsx` (the boss's close types in full; the 6-second beat before a fight goes, `client/shared/timeline/durations.ts`); `client/run/CaseCard.tsx` (the act's call shows in the office in Acts 2 and 3, and stays on the cold open's card in Act 1); `client/shared/session/session.ts`.

**What it does.** After the boss's reward screen: the closing cutscene, the heal between acts (the HP bar fills, no words), the act card, the opening cutscene, then the next act's office with the call as its first passage and day 1's cold open as its only pin. Following the pin shows the case card and the encounter the engine has already started. Act 1 keeps its intro and thaw.

**Frames:** `act-card:2` and `act-card:3` without a quoted line; the heal beat; `screen:office` with `day:1` in Acts 2 and 3 (one pin, the call passage typed); the case card after the pin.

**Checks:** `gfx/input/run-screens.spec.ts`: from Act 1's boss reward to Act 2's first turn, no encounter shows before the pin is followed; the office's other hotspots (Rest, Study, the Fence, the map) are shut on day 1 with the reason in their tooltip.

### K3. Study and Rest in the office

**Files:** `client/run/Study.tsx`, `client/run/Rest.tsx`, `client/run/hub/Office.tsx` (the cot and lamp hotspots in every act), `client/run/hub/District.tsx`, `client/run/hub/CityMap.tsx`, `client/e2e/drive.ts`.

**Frames:** `screen:study` in Acts 1, 2 and 3 (the desk lamp, the act's window view); `screen:rest` in Acts 1, 2 and 3 (the cot); the Act 2 and 3 office with the cot and lamp hotspots lit; the map with no day-off pins at the morgue or the library.

**Checks:** `gfx/input/hub.spec.ts`: the cot and the lamp open Rest and Study in every act.

### K4. The kit on screen

**Files:** `client/shared/ui/RunBar.tsx` (four slots in Act 3); `client/run/hub/Office.tsx` (the pieces on the blotter); the lead pin and lead card (`client/run/hub/CityMap.tsx`, `District.tsx`, `CaseCard.tsx`); the reward receipt; the case card's margin list at Discovery and the boss card's list; the encounter band (`client/encounter/band.ts`) for beat 1's piece pictures.

**What it does.** A piece is its small picture with its name and its line in the tooltip. A lead whose case would give a piece today shows it beside the pay. A closing case shows its find on the receipt, or its 15 gold. Discovery's case card and the boss card list the pieces held in Ashworth's hand, on a page with four lines, blank where none is held; the boss card says "On the way down:" before a top-up. Beat 1's steps each wear their piece. **At the mirror,** each step stands at a mark along the dais before the glass, and as it fills the client sets its piece there: the book open on the dais, the bell beside it, the candle lit, the hymn sheet unfolded, the chalked door on the floor in front of the glass. By the last step the run's own rite stands assembled in the picture, and then `panel.mirror_open` plays. An answered action shows its new name; nothing else is added.

**Frames:** the Act 3 office with 0, 1, 3 and 4 pieces; the run bar with 2 and 4; a lead pin and card with a find; the receipt with a find and with 15 gold; Discovery's card; the boss card with 3 pieces, with 4, and with a top-up; beat 1 at 3 and at 4 pieces, with none, one and all of their pieces set before the glass; beat 2 with each answered action's intent shown.

**Checks:** `gfx/input/chips.spec.ts`: every piece's tooltip; a pin's piece disappears from the board the day the kit fills.

### K5. The flood's tell

**Files:** `client/stage/look.ts` (the water's level from the rival's boxes, rising and falling); the stage's damage numbers and hit poses on the Scene's tick; the status row (the marks' chips: a webbed hand for *Amphibious*, a brass helmet for *Diving Dress*, no count, a tooltip each); the people's `until` (the strikers leave when *Get the men out* fills); `client/shared/theme/symbols.ts` (the two chips).

**What it does.** On each tick a number rises over every head the water hurts and the figure flinches into its hit pose; over Hale and the Divers, nothing, and Hale never flinches. His chip shows from turn 1. The water falls a box a turn after *Close the gate*. Nothing names Hale's nature but the chip's tooltip.

**Frames:** Sluice Gate Nine at 0, 1, 2 and 3 boxes rising; a tick with numbers over a Deep Shift and a Torpedo and none over Hale or a Diver; Draining at 2 and at 1 boxes; the strikers in the water and after *Get the men out*; Hale's status row on turn 1.

**Checks:** `gfx/input/stage.spec.ts` (`stage-v2.spec.ts`): the drawn level matches the meter on every frame; `chips.spec.ts`: both marks' tooltips.

### K6. The optional step's words

**Files:** `client/encounter/band.ts`; `client/shared/theme/symbols.ts`; `client/run/hub/Margin.tsx`; `yard/packages/wiki/src/site/pages.ts`; `yard/packages/wiki/src/manual.ts`.

**What it does.** The tooltip reads "‹name› · optional — ‹goal›. If it fills: ‹pay›." The clue glyph's tooltip is the flag's casebook meaning. A new tip glyph (a lead card with a clock) reads "A hot tip: an elite lead tomorrow, for one day." The first-fight note stays "Optional. Fill it for a bonus." The wiki's flag page gives the meaning and no more.

**Frames:** the band with an optional paying each kind (gold, a heal, a card, a tip, and a flag beside a pay); the board on the day a tip's lead arrives, its pin marked for today only.

**Checks:** R7's banned-words test covers the client and wiki strings.

### K7. The ending and Room 9

**Files:** `client/run/Over.tsx` (`EndingPanels` through K1's player), `client/run/Room9.tsx`.

**Frames:** each ending panel (in K1's set); Room 9's *Friday*.

### K8. The rest of the screen words

**Files:** `client/run/hub/Office.tsx` (the prop's tooltip by act, the bare Act 3 blotter); the reward screen and the wiki for The Float.

**Frames:** the office in each act with the prop's tooltip open (`gfx:input`).

---

## 4. Art

`art-list.md` holds every picture with its brief in the art tool's forms, grouped into seven batches. In short:

| Batch | What | Pictures |
|---|---|---|
| A1 | Dot made one person, and the doorstep | 2 |
| A2 | Act 1's closing panels | 4 |
| A3 | Act 2's seams | 6 |
| A4 | Act 3's opening, the mirror and the ending | 7 |
| A5 | New enemies and Ashworth's boss poses | 8 |
| A6 | New people, the people who stood on someone else's picture, and two enemies standing as people | 10 |
| A7 | Down Number Nine's plate, and the five ritual pieces | 6 |
| | **Total** | **43** |
| | If `char.hale` or `char.pale_crawler` fails Act 2's legs-and-shoes check | up to 8 more |

The briefs go into `yard/tools/art/scenes.ts` (`PANEL_SCENES`, `PANEL_CAST`, `PLATE_SCENES`), `acts.ts` (`ACT_FIGURES`), `people.ts` (`BYSTANDERS`, `VOICES`) and `hub.ts` (the props' frame), with `rows.ts`'s rows; the catalog test holds each. A unit that needs a picture before its batch lands draws the client's stand-in.

---

## 5. What tuning must answer

Measured on Hard first, then Regular, with the expert, mid and the strongest line, paired over `dev[0..300)` as the branch's notes do.

1. **The heal between acts** (`yard-core2`, rule 101 and 186): all missing HP on Regular and 80% on Hard is the story's assumption. What HP do Acts 2 and 3 start on, and do their first fights still bite? Hard was measured as well tuned at 50% (BRIEF 5.10).
2. **The Float against the heal between acts:** a Float taken at Act 1's boss no longer costs the heal between acts. Is The Float now too strong a boss relic?
3. **Act 2's cold open is a rescue with no enemies** (the Fall, 9 a turn, 5 shored) in place of a fight. Does it still pay its card, and does it cost HP that matters after a full heal?
4. **Act 2's late case on day 11:** one free day fewer in Act 2. The Last Rally always meets both calendar flags. Does the deck reach the boss weaker, and is the rally plus the boss two fights in a row a cliff?
5. **The deadlines a day earlier in Act 2** (midpoint by day 10, Hard's first elite by day 9): how often do they force a fight the player would not have chosen, against the build?
6. **Down Number Nine:** a new kind (the Deep Shift) and the Crawler at Act 2's numbers. Is it inside the midpoint's band?
7. **The flood:** Hale at 210 HP with Grit on two of three actions; two Divers' Block; water that hurts enemies rising and draining. Do fights get shorter because the water thins the room? The build's boss killed 28 of 55 expert runs; what is the new rate, and is it in the boss band?
8. **Act 3's early elite with Graves** in Ashworth's place (100 HP, a call to a Guest): inside the elite band?
9. **The kit:** from R4's sim, the share of runs at three and at four pieces, and of each kind, by route and difficulty. The share of runs the boss tops up. Does an every-elite run on Hard, which answers every weapon, find the boss too easy?
10. **The last boss:** the ten variants' death rates and HP lost, at three pieces and at four; the worst kit (the book, the chalk and one top-up); Ashworth's cycle (14 and 8 hitting, the Reflection on his 7th action without the chant) against the build's Hale (18, the Long Night on most actions); beat 1's eight symbols in steps of one symbol each.
11. **The Ball:** *Serve the papers* asks 6 and starts at 0 to 4. How long is the cold open now, and with no exhibits is it a wall?
12. **Optional pays:** Act 1's on `yard-core2` (a card at the midpoint, 15 gold, a heal of 5); Acts 2 and 3's; the hot tip, how often it is followed and how often its elite is lost.
13. **Act 1's words and Dot's staging:** confirm the trace moves in lines and people only.

---

## 6. The order

Each unit starts when the units it needs have passed their checks. Units on the same line can run side by side.

1. **R3, R8, R7 with K6.** Small and separate: Study and Rest in the office; a day's passage; every optional pays, the tip, the banned words.
2. **R1, then K1 and K2, with C11's intro, calls and seam data.** The seam, its player and its flow. The art batches A1 to A4 start now; the player draws stand-ins until they land.
3. **Act 2:** R2, then C7 and C2 (the names and words), then C3, C4 and C6, then R6 with C5 and K5. Batches A5 (Deep Shift, Diver) and A6 (Nell, the strikers, the old miner) and A7's plate feed it; C13's §7 and §10 looks land before A5 and A6 run.
4. **Act 3:** R5 and R4, then C8 and C9, then C10, then K4. Batch A5's Ashworth poses and A7's pieces feed it.
5. **Act 1:** C1p on `yard-core2` at any time under its tuning; C1 on `yard-hub` after `yard-core2`'s Act 1 numbers merge.
6. **C12 and C13 and K7, K8:** the renames, the bible, the ending and the last words, as their art lands (A6's runner, the old miner and the laundry driver).
7. **Tuning:** section 5, after Acts 2 and 3 are whole; then `pnpm full` once before the owner's review.
