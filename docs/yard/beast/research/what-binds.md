# What binds the third YARD game

Stage T1, research, for the third game (id `beast`), unit `house`. 2026-12-10. Subject: what is already decided that
binds beast, what the yard's two earlier games have spent, and what the repository's own SCP card game already does,
read from the repository only, with no web [read R22].

Every claim carries one tag, by the architect's rule 3: `read` with a reference id from the table at the end,
`counted` with the method, `inferred` with what it follows from, `judged` for an opinion [read R22]. A table's caption
gives the tag for every cell in it, unless a cell carries its own [judged].

"Today" is the words lane's head, `61ce7382b` (2026-12-10), where `yard new` started beast [read R23]. The owner's
words for beast are BRIEF 5.26, which is on main at `5cb440f44` and not yet on the lane: the lane's BRIEF stops at
5.22 [counted: the `### 5.` headings of `docs/yard/BRIEF.md` at both commits]. Delve's `what-binds.md` was written at
trunk `90876505` on 2026-12-08, and this file cites it for every row that holds unchanged [read R8].

## Findings in brief

1. **Beast has six ledger rows and one maintainer's note.** LN6 to LN11 are scoped `game:beast`: four kept
   instructions (LN6, LN8, LN9, LN11), one loose example (LN7, the hundred days) and one loose guideline (LN10, the
   abilities) [read R4]. LN12, the maintainer's lines for the send-up, the licence, cage-not-kill and the tone's split,
   is a late note with no ledger row [read R3; counted: no row of R4 has id LN12].
2. **Three of beast's rows wait on this stage for checks no T1 unit writes.** LN6, LN9 and LN10 are pending on T1, each
   for an advisory census [read R4]. The architect's split writes no check [read R22]. So the three stay pending after
   T1, as delve's LN4 did [inferred: from R4 and R22; read R8 §5 item 11].
3. **The ledger grew by nine rows since delve's account.** It has 211 rows: 119 every-game, 82 Four Dollars', 6 beast's,
   4 delve's [counted: the `scope` field of R4; read R5]. Delve's account had 202, with 116 every-game and 81 Four
   Dollars' [read R8, findings in brief 1]. The three new every-game rows are B5.19-one-tuning, B5.21-words and
   B5.22-period-talk; the new Four Dollars row is LN5, rescoped from delve [counted: R4's ids against R8's tables].
4. **The hundred days meets the no-clock default.** LN7's example is a count of days in a cage [read R4]. L75, "nothing
   counts down and no rule fires on an announced turn", is a Four Dollars instruction and a chassis default elsewhere,
   and DESIGN names this exact conflict: "a logged reading with both variants kept, never a silent win for the old row"
   [read R6 §1.5, §6.3]. The first game already shows a countdown on its Act 1 boss's loft ("Interest due in 3"), added
   on 2026-12-07 after L75, and L75's gate still waits on unit D1 [read R21, R4], and section 6 holds the fork.
5. **Cage, not kill, meets the chassis's way a fight ends.** A fight ends when no enemy stands and no wave is left, and
   the contract says "a module still cannot win a fight by itself" [read R10]. LN12 (3) asks the mechanic stage to start
   from caging [read R3]. So T3 either takes a caged thing off the board or asks for a new member of the contract
   [inferred: from R10 and R3; the costs are in `engine-costs.md` §3].
6. **The cage is spent twice, both times as a villain's prison.** Her Mark's Act 1 boss keeps Dot in a wire cage, the
   Ledger Cage [read R11 §5.1, §6.1]. The Buried Sun's villain walls the sun in, its Act 3 has a fight named The Cage,
   and its foes include the Cage-Tender [read R14, R16]. Beast turns the cage round: the hero is the one who cages
   [judged].
7. **The house SCP game is a two-seat duel about containing anomalies.** The Foundation advances hidden anomalies in the
   open and locks them for points; the Chaos Insurgency breaks in to free them; a shared Total Breach clock is one of
   the Insurgency's wins [read R17 §1, §4, §5, §7]. Beast's hero is an anomaly who contains everything, the Foundation
   included [read R3 LN8]. The copy checks are in section 5 [judged].
8. **The ledger names the real man; the game may not.** LN6, LN9 and LN10's rules and three pending check ids carry the
   owner's word for the hero's model [read R4]. LN12 (1) bars the real man's name, face, voice, logo and brands from the
   game [read R3]. The ledger is the owner's record, and a check id is never shown to a player, so neither is a breach;
   no player-facing string may carry it [judged].
9. **One id names two things.** Delve's run has late notes LN6 to LN10 [read R8, findings in brief 8]; the ledger's LN6 to LN11
   are beast's [read R4]. A citation of LN6 to LN10 must name its run [judged].

## 1. Rows that hold for every game

Delve's section 1 lists the 116 every-game rows of its day, one line each, with what enforced each [read R8 §1]. Every
one of them still holds for beast, worded as there: none was removed or rescoped [counted: each id of R8's section 1
tables found in R4 with scope `every-game`].

What changed in how they are held, since delve's account [read R4, R5, R7, R10]:

- L62, the risk module writes none of the defining module's state, is now held by the contract's own code
  (`packages/core/src/mechanic.ts`) and by T4's gate `mechanic.contract` [read R4, R10, R7].
- L9, several growth systems, is read at T3 by the session and at T4 by `mechanic.contract`, which counts three or more
  distinct systems in `bible/plan.ts` [read R7, R10].
- The shell (X5) is built, yet five every-game rows still wait on it [counted: R4's pending holders with unit X5; read
  R5]. Delve read the same lag on other units [read R8 §5 item 16].
- Holder kinds of the 119 every-game rows today: 56 pending, 30 defaults, 11 checks, 8 graph edges, 8 brief lines, 5
  stop page parts, 1 none [counted: the `holder.kind` field of R4]. The pending ones wait on Z2 (16), D1 (11), Z1 (7),
  X5 (5), Q6 (4), N4b (4), Y1 (3), Q4b (2), U0 (1), E3 (1), and two on unit `R1`, the research unit, which
  has landed [counted: the `holder.unit` field of R4; read R8 §5 item 16].

The three every-game rows added since. Caption: ruling, mark, binding, holder [read R4]; the owner's words [read R4,
`quote` field].

| Row | Date | Ruling | Mark, binding | Held by | For beast |
|---|---|---|---|---|---|
| B5.19-one-tuning | 2026-12-08 | A game shows one tuning, with Regular and Hard the only choice; its variants are for the harness's own tests. | instruction, kept | check `screen.one-tuning` | Beast's variants never reach the player's screen [inferred: the row]. |
| B5.21-words | 2026-12-09 | Every string a player reads is one a person would say aloud in that moment, understood cold by readers who have not seen the game's documents. | complaint, kept | check `words.cold-read` | Every joke line is held to it: a send-up line that needs its source explained fails [inferred: the row and R3 LN12 (1)]. |
| B5.22-period-talk | 2026-12-09 | A game's own way of talking, its period or its trade, is kept in what its people say and in its names. | verdict, kept | check `words.cold-read` | Beast has two trades to talk in: the challenge video's patter and the containment file's clinical voice [judged]. |

Every-game rows that bear hardest on beast. Caption: ruling [read R8 §1]; the reading for beast [judged].

| Row | Ruling | For beast |
|---|---|---|
| L74 | An intent is a symbol and a number, a status a chip under its owner, sentences behind a hover. | A caged thing's state is a chip and a number, not a sentence. |
| L7 | Health persists between fights. | Caging must still cost health somewhere, or the run has no wear. |
| L9 | Several complementary ways to grow. | The cages, the deck and the run's collection are candidates; T3 counts them. |
| L123 | Enemies grow by act. | Things to cage grow by act, and so does what it takes to hold them. |
| B5.14-skin | Every enemy and person has a picture of their own. | Every caged thing too, since the run keeps them on show. |
| L52, L102 | What the text says is what the game does; text says what is true now. | A comic name may not hide what a card does. |

## 2. Beast's own rows

Caption: the row's rule, mark, binding and holder [read R4]; LN12 [read R3]; B 5.26 [read R2]; "where the stages meet
it" [judged].

| Row | Placed | Ruling | Mark, binding | Held by | Where the stages meet it |
|---|---|---|---|---|---|
| LN6 | T1 | The player is the Beast, an SCP who is a reference to the best-known challenge-video maker (the row names him) and who lives to put things into cages. | instruction, kept | pending T1: advisory `words.the-beast-cages-census` | T2's hero and want; T3's verb; every card's name. |
| LN7 | T1 | The cage compulsion comes from the videos about locking someone in for a hundred days. | example, loose | brief line: built first as given, with a dated comment; its numbers may move on evidence with a cause table | T3 builds the hundred days first, as given; the clock fork (section 6). |
| LN8 | T2 | The run is a containment breach; the Beast is loose too; his goal is to lock every other SCP and the Foundation into containment, not to escape. | instruction, kept | pending T2: advisory `content.contain-everything-census` | T2's spine and its villain; T3's win; the run's last act. |
| LN9 | T1 | The game is a roguelike whose world is the challenge videos meeting SCP. | instruction, kept | pending T1: advisory census | T2's world; T6's look. |
| LN10 | T1 | The Beast's abilities are references to the videos, most if not all. | guideline, loose | pending T1: advisory `words.abilities-are-video-references-census` | A3's pool names; held against the belongs list (LN12 (1)). |
| LN11 | T2 | The tone is comedic: comedy against horror, playing with the clash. | instruction, kept | pending T2: advisory `content.comedy-against-horror-census` | T2's lines; T6's treatments; every player-facing string. |
| LN12 (1) | T3 | A send-up, not a likeness: no real name, face, voice, logo, channel art or brands; no words put in the real man's mouth; the jokes are about the formats. | instruction, kept (maintainer) | late note only | Every naming stage checks names, pictures and sounds against the belongs files. |
| LN12 (2) | T3 | SCP material is used under the wiki's licence: credited by entry, shared alike; an entry whose picture or likeness is not under it is not used; prefer invented entries in the wiki's manner. | instruction, kept (maintainer) | late note only | T2 and A3 name entries only from the licence reader's usable list. |
| LN12 (3) | T3 | The goal is to cage, not to kill; the mechanic stage starts from that. | instruction, kept (maintainer) | late note only | T3's drafts each say how a fight ends without a kill. |
| LN12 (4) | T3 | Horror is the place and the things in it; comedy is how the Beast sees them; nothing real is mocked for what it is. | instruction, kept (maintainer) | late note only | A test every line can be held to. |
| B 5.26 | T0 | A third game through the harness; the second is not dropped; premise, goal and tone are instructions, "all of your abilities" a guideline the owner loosened himself. | the maintainer's reading | the run, and rows LN6 to LN11 | The marks above. |

## 3. Four Dollars rows that bear on beast

DESIGN gives a Four Dollars instruction to later games as a chassis default a theme may change in its bible with a
reason, which switches the default's example off and is listed under "Decided in your seat" [read R6 §1.5, §6.3].
Delve's section 2a lists the 61 carried rows [read R8 §2a]. These are the ones beast's theme presses on [judged].

Caption: ruling, scope, holder [read R4]; "the press" [judged] unless a cell carries its own tag.

| Row | Ruling | Held by today | The press from beast |
|---|---|---|---|
| L75 | No timer: nothing counts down and no rule fires on an announced turn. | pending D1: gate `content.no-clock` | The hundred days (LN7). A cage that opens on day 100 is a rule on an announced count. |
| L76 | Lingering earns nothing, and beating everyone passes the case with no bonus. | pending D1: gate `content.ways-through` | If caging pays and killing does not, caging is the way through and a kill is the second way; the ways-through gate reads that. |
| L117 | An enemy that arrives shows its intent first and acts a turn later. | pending D1 | A thing that breaks out of its cage mid-fight is an arrival and waits a turn [inferred: the row; `engine-costs.md` §3]. |
| L62 | A risk resource is paid on a later turn and writes none of the defining module's state. | default, `packages/core/src/mechanic.ts` | A breach as beast's risk module bills later and may not open a cage the defining module keeps [inferred: the row and R10]. |
| L8 | Intents are telegraphed by default; enemy decks are a design choice. | pending Y1 | A caged thing that still acts shows what it will do. |
| L109 | A run opens with an introduction: who the player is and why they are here. | pending Y1 | The Beast's first scene says he is an SCP and what he wants. |
| L24 | Four days off an act, for upgrade, heal and shop. | pending Y1 | The act's length is content: `daysPerAct` is 12 in the economy, so a run of about a hundred days is a number in the pack, not an engine change [read R25; inferred]. |
| B5.14-villain, B5.14-outline | One villain behind every act; a recurring cast with wants. | checks `story.villain-graph`, `story.cast-wants` | Delve's reading binds both on any YARD game [read R8 §5 item 1]. Beast needs a villain while its hero is also the one breaking out [judged]. |

## 4. The yard's spent stories and turns

T2 and T3 are judged against every earlier game, and a second game that is the first renamed goes back to T3
(tripwire 18) [read R8 §3, T3], and this table is the copy check for beast's story and turn.

Caption: the Her Mark column [read R11, R12]; the Buried Sun column [read R13, R14, R15, R16]; the last column [judged].

| Part | Her Mark (four-dollars) | The Buried Sun (delve) | What beast must not repeat |
|---|---|---|---|
| Hook | Harrow, 1931: a laundress who cannot read brings an ex-cop the paper that sold her daughter, and his name is on it. | Somebody buried the sun, and the night will not end until you dig it back up. | A guilty hero's paper trail; a world-wide dark to undo. |
| Hero and want | Augie Sloane, to bring Dot home and to answer for his signature. | Wren, the morning back and her mother home. | Bring a lost one home. Beast's want is to cage everything, which neither hero wants. |
| Villain | Alderman Corwin Ashworth, the gray gloves behind three bosses. | Aldous Stowe, who keeps a day that never ends. | A man behind three bosses who bankrolls them; a villain who hoards the light. |
| The cage | The Ragman keeps Dot in a wire cage: the Ledger Cage. | Stowe walls the sun in; The Cage; the Cage-Tenders. | A cage as the villain's prison for the hero's charge. In beast the hero cages. |
| Places | A city of five districts; the office; the Hill; the Viaduct. | The Fell, the Salt, the Noon Hall; a house hung on a chain down a shaft. | A descent through three layers; a noir city. |
| Run layer | The chassis's lead board: leads over 12 days an act. | The same board under new words; its own tunnels down are not built. | Both games use one board. A third on it is a reskin unless T2 says why it fits [read R8 §4; R16 note]. |
| Turn | Play cards for energy against shown intents; spend cards for symbols that fill a case's steps in order. | Lay cards on a row of blocks; the Work fires them left to right; a card's width is its only cost; no energy. | Filling steps with symbols; a row fired in order. A row of cage slots fired in order is delve's course renamed. |
| Risk | Drunk: a drink now, its cost on later turns. | Noise: the Work is heard, an arrival comes around a turn later. | Pay-later drink; told arrivals. A breach that brings caged things back is near delve's noise and must differ in what triggers it. |
| Growth | Deck, Study's upgrades, relics, the take. | The course's length, the forge's tiers, the row's combos, what stands, keepsakes and the house. | Delve's forge (a card raised a tier for ore). |
| Tone | Noir, a turn into the occult. | Folk dark, the cold and the dig. | Both play the dark straight. Beast's comedy is the first that does not. |

Copy questions T2 and T3 can be held to [judged]:

- Does beast's hero want something neither earlier hero wanted? To cage is new; to rescue is spent.
- Is a cage in beast something the hero makes and fills, never a room a villain keeps?
- Does beast's turn ask a decision that is neither "which symbols fill this step" nor "which cards go in which block,
  fired left to right"?
- Does beast's run move through something other than a board of leads under new words, or say why the board fits?

## 5. The house SCP card game

The repository has its own SCP game, in the older engine, outside the yard: SECURE / CONTAIN / SUBVERT [read R17].
Beast must not be that game under new names [read R22].

What it does. Caption: the rules [read R17], the engine [read R19], the cards [read R18]; counts [counted: the
constructors in R18].

- Two seats, asymmetric, modelled on Netrunner: the Foundation builds and contains; the Chaos Insurgency infiltrates
  and frees.
- The Foundation installs anomalies face down in containment cells, advances them with public tokens, and locks one
  when its tokens reach its threshold. Its class is a stat line: Safe 3/1, Euclid 4/2, Keter 5/3, threshold over
  points.
- The Insurgency runs through face-down layers (Barrier, Sentry, Sensor) with breakers; an anomaly it reaches is freed:
  points for the Insurgency and the same amount onto Total Breach.
- Wins: Containment 6 for the Foundation; Liberation 7 or Total Breach 24 for the Insurgency; burnout and collapse as
  second ways. No loss is self-inflicted.
- The rebuild replaced an earlier version that its own rules call "two games of solitaire racing in parallel", whose
  dominant win was the other player breaching himself out.
- Its pool names 11 wiki entry numbers, each with a title of its own, beside invented ones such as SCP-FBN-9000
  Worldspine Wurm. Whether those titles are the entries' own, and whether the game credits them, is the licence
  reader's to settle.

What beast must not be. Caption: [judged], from the list above.

| The house game | Beast |
|---|---|
| The player is the Foundation, or its enemy. | The player is an anomaly loose in the breach, caging both sides (LN8). |
| Containment is a race of public tokens to a threshold. | A cage is not a token count to a threshold by class. |
| Breach is a shared clock that ends the game at a number. | A breach in beast is not one global counter whose top ends the run. |
| A duel against a second player. | A roguelike against the game's own enemies. |
| Class as a fixed stat line. | Classes, if used, are tiers of what a thing takes to hold, not Safe 3/1, Euclid 4/2, Keter 5/3. |

Its own names, and the line that reuse must be a choice, are rows 23 to 38 of `belongs/house.json` [read R18]. Its art
direction already reaches for "bureaucratic absurdity" beside dread [read R20]; that is one input for T6, not a
reference picture [judged].

## 6. Contradictions, gaps and forks

Each item gives the conflict and the reading I would take. The readings are [judged].

1. **The hundred days against no clock.** LN7 is a count of days in a box [read R4]. L75 bars a countdown and a rule on
   an announced turn as a default [read R6 §6.3]. The first game already shows "Interest due in 3" [read R21]. Reading:
   T3 builds LN7 first as given (a hold counted to a hundred days, with a dated comment) and beside it the default's
   variant (a count shown going up, with nothing firing at a known number, and pressure from who is in the room). The
   change to L75 is logged with its reason, and the owner picks at stop 1 [read R6 §1.5].
2. **Cage against the cleared room.** A fight ends when no enemy stands [read R10]. Reading: T3's drafts say which of
   two shapes each takes, a caged thing off the board or a contract member that ends the fight with caged things still
   standing, and `engine-costs.md` §3 gives each its size [judged].
3. **The Foundation as a target.** LN8 puts the Foundation in the cages [read R4]. Its people are fiction, not a real
   group, so LN12 (4) is met while the joke stays on the format [read R3]. Reading: the Foundation's staff can be caged;
   no line mocks a real profession for being what it is [judged].
4. **References to videos against no likeness.** LN10 asks for video references; LN12 (1) bars the real man's marks and
   words [read R4, R3]. Reading: an ability references a format (a last-to-leave, a box, a prize nobody asked for),
   named in the game's own words, and every name passes `belongs/*.json` [judged].
5. **The hero is himself an entry.** LN6 makes the Beast an SCP [read R4]. Reading: his entry is invented in the wiki's
   manner and is the game's own; it takes from the wiki only what the licence reader marks usable [read R3 LN12 (2)].
6. **A villain while the hero breaks out.** One villain and a recurring cast bind any YARD game in delve's reading [read
   R8 §5 item 1]. Reading: a fork for T2 (below), not a drop [judged].
7. **Three census rows wait on a stage that writes no checks.** LN6, LN9, LN10 [read R4, R22]. Reading: carry them to
   the harness as delve's LN4 was carried: asked of the harness as `T1-census-holders` [judged].

Forks, and what settles each [judged]:

1. **The hundred days.** A hold counted in days that breaks at a known count; a count up with no rule at its end; or
   the run's own calendar as the hundred days (about 33 days an act). *Settled by:* both variants built (D 1.5); at T5,
   the share of fights where the count changed the player's line; the owner at stop 1.
2. **How a fight ends.** Caged things leave the board, or stay on it in their cages until the room is held. *Settled
   by:* T3's worked encounter in each shape, and the costs in `engine-costs.md` §3.
3. **Who the villain is.** The Foundation's head, another loose thing that wants out, or a rival who cages for the
   camera. *Settled by:* rule 4's villain graph and T2's judges; the owner at stop 1.
4. **Reuse of the house SCP game's names.** None by default; any reuse is the owner's choice [read R22].

## What this means for the later stages

- **T2** writes a hero whose want is to cage, a villain who is not a light-hoarder or a gloved banker, and a run that is
  not the lead board renamed, or says why it is. It holds its names to every `belongs/*.json` [inferred: sections 2 and
  4].
- **T3** starts from caging (LN12 (3)), builds the hundred days first as given (LN7), keeps L75's variant beside it,
  and states each draft's turn in one sentence that differs from both earlier games' [inferred: sections 3, 4 and 6].
- **T4** writes `bible/plan.ts` with three or more growth systems and a risk module that bills later and opens no cage
  the defining module keeps, which `mechanic.contract` reads [read R7, R10; inferred: L62].
- **T6** reads the house SCP art direction as one input among the references [inferred: section 5].
- **Every naming stage** checks names against the belongs files; this file's are the yard's own and the house game's
  [read R22].

## Not reached

- No web reading; the subject was the repository only [read R22].
- The owner ledger's Markdown (`docs/yard/harness/owner-ledger.md`) was not re-read row by row; the rows were read in
  `rows.json` and checked by `yard ledger check`.
- The house SCP game was read in its rules, its card files and its engine's header and constants, not its AI or its
  frontend.
- The Four Dollars mechanics bible was not re-read; delve's account of it is cited.
- `yard check` was not run: it writes `run/verdicts/`. `yard ledger check` was run and wrote nothing (`git status`
  unchanged).

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | this repository | The YARD brief, `docs/yard/BRIEF.md`, sections 1 to 5.22 | 2026-12-10, the words lane at `61ce7382b` | BRIEF 5.4's words on timers |
| R2 | this repository | The YARD brief, section 5.26, "The owner asks for a third game: the Beast" | 2026-12-10, `git show 5cb440f44:docs/yard/BRIEF.md` (main; not yet on the lane) | The owner's words and the maintainer's reading |
| R3 | this repository | The run's late notes, `yard/runs/beast/late-notes.md` | 2026-12-10, the trunk's checkout, at the start and before finishing | LN6 to LN12 |
| R4 | this repository | The ledger as data, `yard/harness/ledger/rows.json` | 2026-12-10, the lane | Every row's mark, binding, scope and holder |
| R5 | this repository | The ledger check, `pnpm yard ledger check`, run in `yard/` | 2026-12-10, the lane at `61ce7382b`; it wrote nothing | 211 rows; pending units |
| R6 | this repository | The harness design, `docs/yard/harness/DESIGN.md`, sections 1.5 and 6.3 | 2026-12-10, the lane | Scope by mark; chassis defaults; the countdown conflict |
| R7 | this repository | The stage graph, `yard/harness/graph.ts` | 2026-12-10, the lane | The T1 to T4 gates |
| R8 | this repository | Delve's T1 reading of what binds, `docs/yard/delve/research/what-binds.md` | 2026-12-10, the lane | The every-game rows, the carried rows, the stages' hand-over, its contradictions |
| R9 | this repository | The registered checks, `yard/harness/checks/**/*.check.ts` | 2026-12-10, the lane: each file's id and stages | What each stage has registered |
| R10 | this repository | The mechanic contract as built, `docs/yard/harness/X4-contract.md` | 2026-12-10, the lane | What a module may do; no `won`; the order of play |
| R11 | this repository | Her Mark's story, `docs/yard/noir/story-v3/STORY.md`, sections 2, 4, 5 and 6 | 2026-12-10, the lane | The first game's cast, acts and cage |
| R12 | this repository | The first game's manifest, `yard/games/four-dollars/game.json` | 2026-12-10, the lane | Its title, hook and id |
| R13 | this repository | Delve's manifest, `yard/games/delve/game.json` | 2026-12-10, the lane | Its title and hook |
| R14 | this repository | Delve's story, `yard/games/delve/bible/story.ts` | 2026-12-10, the lane | Its cast, places and cage scenes |
| R15 | this repository | Delve's plan, `yard/games/delve/bible/plan.ts` | 2026-12-10, the lane | Its promises, modules, growth systems and hub |
| R16 | this repository | Delve's content: `content/foes.ts`, `content/fights.ts`, `content/acts.ts`'s header, `content/kit.ts`, `mechanics/course/kinds.ts` | 2026-12-10, the lane | Foe, kit and card names; the run layer as the board |
| R17 | this repository | The house SCP game's rules, `docs/design/scp_rules.md` (v0.1) | 2026-12-10, `git show HEAD` on the lane | Seats, board, wins, breach, the earlier flaw |
| R18 | this repository | The house SCP game's cards, `src/cards/scp/foundation.py`, `insurgency.py`, `decks.py` | 2026-12-10, `git show HEAD` on the lane | Names and entry numbers |
| R19 | this repository | The house SCP engine, `src/engine/scp.py`, header and constants | 2026-12-10, `git show HEAD` on the lane | Total Breach; targets |
| R20 | this repository | The house SCP art direction, `.codex/skills/card-art-director/references/scp-art-direction.md` | 2026-12-10, `git show HEAD` on the lane | Its tone words |
| R21 | this repository | The forecast's note on the loft's countdown, `yard/packages/core/src/engine/forecast.ts`, and commit `f8dc0d888` (2026-12-07) | 2026-12-10, the lane | A countdown in the first game |
| R22 | this repository | The architect's report, `yard/runs/beast/results/T1/r1/p0/architect.md` | 2026-12-10, the trunk's checkout | This unit's contract; decision D5; rule 8 |
| R23 | this repository | Beast's manifest, brief and scaffold pack, `yard/games/beast/` | 2026-12-10, the lane | What beast has today |
| R24 | this repository | Core's statuses, `yard/packages/core/src/statuses.ts` | 2026-12-10, the lane | The classic four the scaffold plays |
| R25 | this repository | The economy's `daysPerAct`, `yard/packages/core/src/content.ts`, and `run/days.ts` | 2026-12-10, the lane | The act's length is content |

## Belongs to one work

The rows are in `belongs/house.json`: the first game's names (rows 1 to 11), the second game's (12 to 22) and the
house SCP game's invented names and mechanics (23 to 38). A name the SCP Wiki owns is not listed there; the licence and
genre readers list those.
