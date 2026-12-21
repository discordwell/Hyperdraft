# A4 r3 p0, the integrator: the shared rules joined to the three acts

This round carries the owner's words of 2026-12-21 (LN696 to LN741). The three act authors wrote the Grey Man, O-5, the
Doorman, the elites and the optional SCP-3125 fight. This seat committed their work and built the shared rules (LN741):

- the antimemetic field, one rule with two strengths;
- the cage's breakout (LN704 with LN717 and LN719) and its preview;
- the LN731 check;
- the foes' ids and shapes (LN710);
- the amendments to the story and mechanic documents.

Then it joined everything in one lane head and ran the loop, the gate, the whole runs and the art handoff. Files are
named from the lane root (`yard/...`, `docs/...`) or from the run folder (`run/...`). Logs and tools are in the stage
scratch.

## Checkpoints

| Commit | Unit | What |
|---|---|---|
| 8718ab1f2 | act one | the act-one author's work: the Grey Man, SCP-173, SCP-096 and SCP-1048 |
| 894654695 | act two | the act-two author's work: O-5, SCP-914, SCP-049 and SCP-106 |
| 7d615dfe2 | act three | the act-three author's work: the Doorman in two forms, SCP-079, SCP-035, SCP-682, SCP-3125's room and script, and the shared files |
| a0516cb76 | the antimemetic field and the breakout | `mechanics/cage/field.ts` and `field-words.ts` (new); the burst and `breakBars` in `rules.ts`; `beforeBlock` in `index.ts`; core's forecast and plan `taken`; `Words.takenBeforeBlock`; the client's burst line, bars count and hits line; the examples redone; `test/breakout.test.ts` and `test/field.test.ts` (new) |
| 70f747f18 | the LN731 check | `client/test/loud.test.tsx` (new) |
| 2c80d6620 | the foes' ids and shapes, and the names | `art/tables.ts` rows; `art/subjects/cards.json`; the client cast test's awaiting list; act two's room titles; the licence-1 research row (Amends) |
| 2d3dc671e | the breakout in the old burst tests | promises 7 and 24 in `test/rules.test.ts`, the burst lines in `test/words.test.ts`, F1 in `test/probes-r8.test.ts` |
| 453066287 | the story and mechanic documents amended | both syntheses (Amends lines name LN696 to LN719) |
| c4f4e45cc | the field and the breakout in the client tests | `client/test/facts.test.tsx` (the `breaks:` value, and a first hand under the field); `client/test/fight.test.tsx` (the field's pick stated in the boss-room fixtures) |
| 4a988440f | the story document names Ruth at the terminal | LN727, LN728 (Amends) |
| d5500fb35 | the field rule names no later boss, and the tests read the new bosses | the `cage.field` rule's text (the manual held SCP-3125); `audio/audio.test.ts` reads the Grey Man and five bosses; the client tests' types |

## Carried from r2, and dropped

Carried: everything r2 joined (the share reading of trophies that act as counts, and the sentences of Used up and On
Camera). None of it is touched here, and its tests pass.

Dropped this round, each for the owner's row that replaces it:

- the Counting Man (now the Grey Man, LN701), the Porter (now the Doorman, LN696), and the Director's name (now O-5, LN702);
- the probe's two Hard rooms as dealt rooms (now famous SCPs, LN703). They stay in the pack as cases no map deals;
- a burst that takes every bar (now the breakout, LN704, LN717, LN719);
- the dead `broken` cage event, which nothing emitted;
- A1 r1's worked line, which no longer plays under the Grey Man's field;
- the art rows `beast_a3_van`, `beast_a3_tall` and `beast_a3_fog`, for foes the content no longer holds.

## Which SCP stands where, by act (LN738)

Each act's plan puts one Hard room before the middle room and two after it. Each stop shows its kind, and a Hard room
shows its thing by name.

| Act | Before the middle room (the bible's day 4) | After it (day 7) |
|---|---|---|
| 1, The Deep Cells | SCP-173 in *Keep Looking*, with two hall moths | SCP-096 in *Don't Look*, with a night guard; SCP-1048 in *Bear Hugs*, with a Little Bear and two more called in |
| 2, The Offices | SCP-914 in *One to One*, with a wrong copy and one more put out | SCP-049 in *The Plague Doctor*, with a patient and one more cured in; SCP-106 alone in *Through the Walls* |
| 3, The Yard | SCP-079 in *The Machine Room*, with two crawlers | SCP-035 in *The Mask*, putting itself on two gate guards; SCP-682 in *Hard to Destroy*, with two crawlers |

SCP-682 is met only in Act 3 (LN703).

## The breakout, in a player's words (LN716)

Before, when my cage burst, every bar vanished, and everything that got out hit me at full Cornered strength.

Now my bars still stand when the cage bursts. Whatever gets out has to smash through them: each point of its hit breaks
one bar, and only what is left reaches my Block. If I built more bars than it hits, the extra bars stay up for the next
turn. This holds only on the turn it gets out. Something that was never in the cage hits me whole, and so does
everything after that turn.

So a cage a few bars short is not wasted: it soaks the breakout. The end-turn button tells me before I press it, for
example: "Getting out, its hits break 6 bars first, one for each point, every bar the cage had." and "Then they hit you
for 14: the bars take 6, and your Block stops the rest." The burst's control shows the bars it will break, as a count
beside the damage.

The rule and its proof:

- The rule is `burst` and `breakBars` in `mechanics/cage/rules.ts`, with the `beforeBlock` hook in
  `mechanics/cage/index.ts`.
- The preview reads the same forecast: core's `endTurnPlan` gives `taken`, and the client's `breaksLine` and
  `hitsLine` read it.
- `test/breakout.test.ts` proves the preview equals the fight for a moth breakout and for the Tenant. It also proves
  the next turn is not soaked.
- `client/test/cage.test.tsx` holds the burst's preview on the page.

How often a partial contain is the best play on Hard is A6's reading (LN718).

## The antimemetic field (LN698, LN701)

The field is one rule read off a thing's data (`ThingData.field`). While the thing stands on the board, every k-th card
played in a turn throws a random card from the hand to the discard pile once the card is done. The line names the card
taken: "The antimemetic field discards Put Up Bars from your hand."

- **Strengths.** The Grey Man's k is 2 (every second card). SCP-3125's part's k is 1 (every card).
- **Counting.** The count is per turn, so a player never has to keep a number in mind (LN172).
- **Where it shows.** It shows as a trait on the thing. The open door of SCP-3125's room states the cost before the
  player goes in (LN698).
- **When it ends.** It ends when its thing is shut in.
- **The pick.** It is core's `rollFrom` on the `handPick` key, so an example can state it.
- **Tests.** `test/field.test.ts` holds the field and when it ends; `test/act3.test.ts` holds strength 1; the
  example `field-grey` holds the rule.

The field makes Act 1's boss harder. On the worked example's seed, T2's turn search ended the fight at 17 health after
a held door. The line printed in synthesis 11 plays Steel Bars on turn 4 instead and ends at 33.

## The LN731 check

Both of the owner's readings hold, and this round changes no card's upgrade (LN739).

- **Loud and Quiet are one sentence each.** Loud: "When the card has done its act, everything not shut in takes this
  much Fright, in the cage or out, its own target too." Quiet: "It makes no noise: nothing takes Fright from it but what
  its words say."
- **The preview equals the fight.** A held card's preview marks each thing its noise will send into the cage ("Runs
  into your cage"), and the play does exactly that.

`client/test/loud.test.tsx` holds both. The second is checked over every card of the pack at both faces, with every moth
one point from its nerve.

## The foes' ids and shapes (LN710)

Every new foe has an id and one line on its shape in `art/tables.ts`. This round added these rows: `beast_grey`,
`beast_scp_173`, `beast_scp_096`, `beast_scp_1048`, `beast_bear`, `beast_a3_scp_079`, `beast_a3_scp_035`,
`beast_a3_scp_682`, `beast_a3_gate_one`, `beast_a3_gate_two`, `beast_a3_spider`, `beast_a3_door`,
`beast_a3_terminal` and `beast_a3_portal`. The act-two author wrote act two's rows.

- **Figures.** Each new foe is drawn as the stand-in until the Mac builds its figure (LN706 to LN708, G1). The
  client's cast test allows that only for the 17 listed foes. Each must be an enemy of the pack with words in the art
  tables.
- **The Lose Count card.** Its art brief shows the Grey Man.
- **Kept rows.** `beast_counting` keeps its row, because it has kept pictures and art tests read them. The `villain`
  row keeps the Porter's words until the Doorman's figure replaces them.

## The documents

- **`docs/yard/beast/story/synthesis.md`.** A dated A4 r3 table now opens the document: the Doorman, the Grey Man, O-5,
  the SCP elites, and SCP-3125 optional after the Doorman with Ruth at the terminal. The one-page summary, the cast
  table and the names table are amended in place. The names table now says that "The Doorman" is also SCP-303's title
  (ask `A4-doorman`).
- **`docs/yard/beast/mechanic/synthesis.md`.** These sections are amended:
  - the A4 r3 note after the header;
  - the one-page summary;
  - 2.6 (the breakout), 2.7, and the owner's fight fixture in 9;
  - section 11, reprinted from the example: the Grey Man's line, five turns, 33 health, 25 money;
  - the A4 r3 note in 12.4;
  - promise 7.

## The loop

GATE-LOOP-PLACEHOLDER

## The gate

GATE-PLACEHOLDER

## Whole runs

SIMS-PLACEHOLDER

## The art handoff

`pnpm art:handoff --game beast` was run from the lane's `yard/` folder, at d5500fb35, into `run/art-handoff.json` and
`run/art-handoff.md`. It compared against the run's handoff of 2026-12-19 (commit 32512edd9). The earlier handoff's path
in both files is written from the repository root.

It holds 522 keys: 56 with a final and 466 with nothing, and 16 finals no key names. Since 2026-12-19: 88 keys added,
30 dropped, 0 renamed and 1 reworded; no final gained or lost.

**Added**

- `char.<id>.{idle,attack,hit,defeat}` for each new foe:
  - Act 1: `beast_scp_173`, `beast_scp_096`, `beast_scp_1048`, `beast_bear`;
  - Act 2: `beast_a2_scp_914`, `beast_a2_scp_049`, `beast_a2_scp_106`, `beast_a2_patient`;
  - Act 3: `beast_a3_scp_079`, `beast_a3_scp_035`, `beast_a3_scp_682`, `beast_a3_spider`, `beast_a3_door`,
    `beast_a3_terminal`, `beast_a3_portal`.
- Bosses, each with a `contact` pose as well: `char.beast_grey.{idle,attack,contact,hit,defeat}`,
  `char.beast_a3_gate_one.{...}` and `char.beast_a3_gate_two.{...}`.
- `bg.case.<id>` for the nine Hard rooms: `beast_room_173`, `beast_room_096`, `beast_room_1048`, `beast_a2_clockworks`,
  `beast_a2_surgery`, `beast_a2_rot`, `beast_a3_machine_room`, `beast_a3_mask`, `beast_a3_reptile`.
- `card.beast_dinner_gong`, `card.beast_jumble_sale`, `card.beast_knitted`, `card.beast_lights_low`: cards added since
  2026-12-19 by an earlier stage, not this round.

**Dropped**

- `char.<id>.{idle,attack,hit,defeat}` for `beast_a2_captain`, `beast_a2_choir`, `beast_a2_copier`, `beast_a3_fog`,
  `beast_a3_tall` and `beast_a3_van`.
- `bg.case.<id>` for `beast_a2_burn_team`, `beast_a2_choir`, `beast_a2_copier`, `beast_a3_fog`,
  `beast_a3_motor_pool` and `beast_a3_still`.

**Reworded**

- `card.beast_lose_count`: its brief shows the Grey Man.

Every added key is words for the Mac's build. The run paints none of them, and no image was generated.

## Asks filed

- `A4-wiki-breakout` (to words): `wiki/terms.ts` still says a burst takes every bar, and it has no term for the field.
- `A4-wiki-besides` (to words): the wiki check fails because the Spider Entity's page never names Derealizing, an action
  its pattern holds but never picks. SCP-3125's script sets it.
- `A4-doorman` (to harness): "The Doorman" is the owner's name and also SCP-303's title on the game's titles list, so
  `research.names` fails it at F6.

## Tests added or changed for defects

- **`test/breakout.test.ts`** (new): the breakout and its preview against the fight (LN704, LN717, LN719).
- **`test/field.test.ts`** (new): the Grey Man's field, its picks, and its end when he is shut in. `test/act3.test.ts`
  holds strength 1.
- **`client/test/loud.test.tsx`** (new): the LN731 check.
- **`client/test/cage.test.tsx`**: the burst's preview on the page.
- **`client/test/cast.test.tsx`**: the 17 awaiting foes, each with words in the art tables.
- **`audio/audio.test.ts`**: the pack's five bosses. The test held the Counting Man.

## Decisions

See the result's decisions. In short:

- The field counts cards per turn, discards to the discard pile, and stands while its thing is on the board.
- The breakout soaks only the hits of things that got out this turn, before Block.
- The preview comes through core's plan.
- The worked line is T2's search plus a played turn 4.
- Act two's room titles keep no wiki title.
- The licence-1 row is amended.
- `beast_counting` and the Porter's art rows are kept.

## Open

OPEN-PLACEHOLDER

## Left

LEFT-PLACEHOLDER
