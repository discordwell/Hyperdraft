# A4 r3 p0, the author of act one

Stage A4 (the acts, rough), round 3, game beast. My part, by LN741: the Grey Man as Act 1's boss (LN701, LN716) and
act one's three elite places (LN703, LN729, LN730, LN738). The shared rules and files are the integrator's: the
antimemetic field (one rule, two strengths), the breakout rule of LN704/LN717 and its preview, the check of LN731, the
foes' ids and shapes of LN710, and the amendments to the story and mechanic documents. Everything below is in the
gameplay lane and not committed (the stage's end commits).

## ADDENDUM-34 (the owner on loudness and upgrades)

It is already in the ledger as LN731 to LN740. For this round, its part is the integrator's check of LN731 (LN739,
LN741). The upgrade census belongs to A5 (LN740), and LN739 says the acts round changes no card's upgrade. This seat
changed no card, no upgrade and no Loud or Quiet value. Nothing more for act one here.

## Which SCP stands where in Act 1 (LN738)

| Place | Room (case, title) | Thing | Its rule in the fight | Own row |
|---|---|---|---|---|
| Before the middle | `beast_room_173`, "Keep Looking" | SCP-173 and two Hall Moths | It cannot move while you look at it. A card aimed at it takes its next move. A card's Loud alone is not a look. | 3 (day 4) |
| After the middle | `beast_room_096`, "Don't Look" | SCP-096 and a Night Guard | Nobody may look at its face. Each card aimed at it makes every hit it makes after that 2 harder. Loud frightens it with no look. Lose Count answers the count. | 6 (day 7) |
| After the middle | `beast_room_1048`, "Bear Hugs" | SCP-1048 and a Little Bear | The bear that builds bears. It builds one, hugs, builds another (two calls, each once), then waves and hugs. | 6 (day 7) |

The middle row is 5. SCP-173 sits one or two rows before it, as LN730 asks. Each stop shows its kind on the map ahead
as Hard, as every Hard stop already does. The three rooms replace A Thousand Eyes, The Hall Monitor and Side by Side.
Side by Side is now a plain fight. The eyes and the Hall Monitor stay as cases of kind `probe`, never dealt, because
the forks unit and the fixtures play them. Act two took SCP-914, SCP-049 and SCP-106. Act three takes SCP-682 late.

The room titles keep clear of the SCP titles (research.names): "The Sculpture", "The Shy Guy" and "Builder Bear" are
the SCP Wiki's titles, so the rooms are "Keep Looking", "Don't Look" and "Bear Hugs".

Numbers (`yard/games/beast/content/act1/things.ts`; draft, Hard tuning is A6's per LN712):

- SCP-173: 26 nerve, 10 push, Euclid. Scrape Closer 6, Snap 14.
- SCP-096: 34 nerve, 13 push, Euclid, shy 2. Sob 4, Wail 7, Run at You 12.
- SCP-1048: 30 nerve, 11 push, Keter. Build a Bear (call), Big Hug 8, Build Another (call), then Wave Hello 3x2 and
  Big Hug 8.
- Little Bear: 8 nerve, 3 push, Safe. Squeeze 3, Hug 5.

## The Grey Man (LN701, LN716)

He takes the Counting Man's place at his size as it stood (LN432). He has 68 nerve, 23 push, Keter and his count of 1.
His moves are renamed Don't Mind Me 6, Slip Past 8, Grey Hands 4x2 and Wipe It Clean 14. His id is `beast_grey` (the
shared eight's key `grey`, `yard/games/beast/content/things.ts`). The Counting Man is gone from content. His field
(every second card played discards one from the hand at random) is the integrator's one rule. I marked its strength
beside him: `FIELDS = { grey: 2 }` in `content/things.ts`, written like act three's `ACT_THREE_FIELDS`. The rule itself
is not wired yet. The worked example and count-prize (`yard/games/beast/examples/cards.ts`) name him now and will
change when the field lands.

Story (`yard/games/beast/bible/story.ts`, boss-1, keys kept):

- He is "the Grey Man": he wants "to go where he likes, with nobody remembering he was there", and he fears "somebody
  who looks at him and does not forget". He says "Don't mind me."
- He took the whole night shift. Ruth writes him on her hand so that she will remember him.
- The rooms changed: a1-call, a1-locker, a1-late (Cell Nine's tally marks), a1-ninety (now "On Her Hand"), a1-boss
  ("The Grey Man") and the note on a1-close's picture.
- The three elite scenes are a1-statue, a1-sobbing and a1-bears.
- New credits, in the form the credits already use:
  - There Is No Antimemetics Division (qntm; the Grey Man is based on it)
  - SCP-173 "The Sculpture - The Original" (Moto42)
  - SCP-096 "The Shy Guy" (Dr Dan)
  - SCP-1048 "Builder Bear" (trennerdios)

## What changed in the rules, in a player's words

- **SCP-173:** look at it (aim a card at it) and it does not move this turn. Turn away and it scrapes closer, then
  snaps. Noise alone does not count as looking.
- **SCP-096:** do not look at it. Every card you aim at it makes all its later hits 2 harder. Frighten it with noise
  instead, or use Lose Count to take the count away.
- **SCP-1048:** it builds a new bear on its first move and another on its third. Each bear is small and soft, but they
  add up.

Code changes:

- `yard/games/beast/mechanics/types.ts`: `ThingData` gains `still` and `shy`, and the events gain `watched` and `faced`.
- `mechanics/cage/rules.ts`: the "aimed" case.
- `mechanics/cage/words.ts`: the event lines and rules `cage.still` and `cage.shy`, which are also in `bible/rules.json`
  with the examples still-watched and shy-faced.
- `mechanics/cage/data.ts` and `mechanics/cage/port.ts`: the new fields are read and passed through.
- The client draws `watched` as a prize's stamp and `faced` as a hold (`client/beats.tsx`). Audio: `watched` plays the
  prize sound and `faced` plays none (`audio/cues.ts`).

## The map rule (LN729, LN730)

LN729 makes one plan for all three acts, so I wrote it once:

- Core gains `KindCount.before` (`yard/packages/core/src/content.ts`; `src/run/map.ts` `countZones`, `mapFaults`). It
  says how many stops of a counted kind stand before a row.
- In `yard/games/beast/content/map.ts`, `PLAN.counts.hard` is three, with exactly one before row 5, and
  `spacing.from.hard` is 3.
- Each act's near elite is at own row 3 or 4, and the other two are at 5 or more.
- Test: `yard/packages/core/test/run/map-count-before.test.ts`.

## Measured

A scratch bench played each room from full health on 30 dev seeds, with the reference player and the careless player
(who never aims), the starter and plain-cover decks, on Regular and Hard. The table shows mean health lost; every run
was won unless noted. The bench reads the lane as it stands (with the other seats' edits), and no workers were used.

| Room | Ref., starter | Ref., plain-cover | Careless, starter | Careless, plain-cover |
|---|---|---|---|---|
| Keep Looking (SCP-173), Regular | 7.0 | 18.2 | 11.3 | 32.8 (23/30 won) |
| Keep Looking, Hard | 7.8 | 17.3 | 11.2 | 30.5 (23/30 won) |
| A Thousand Eyes (replaced), Regular | 6.0 | 12.8 | 9.2 | 24.7 (27/30 won) |
| Don't Look (SCP-096), Regular | 18.6 | 10.7 | 25.7 | 37.5 (20/30 won) |
| Bear Hugs (SCP-1048), Regular | 11.1 | 13.3 | 12.2 | 25.7 (27/30 won) |
| Bear Hugs, Hard | 11.3 | 15.3 | 11.5 (29/30 won) | 24.5 (28/30 won) |
| The Hall Monitor (replaced), Regular | 23.0 | 15.4 | 27.5 | 33.6 (23/30 won) |
| Side by Side (replaced), Regular | 7.3 | 8.8 | 14.6 | 17.0 (28/30 won) |
| The Grey Man's room (boss), Regular | 38.8 | not run | 39.0 (29/30 won) | 53.9 (13/30 won) |

At my first numbers, SCP-173 (24 nerve, Snap 13) and SCP-1048 (24 nerve) were easier for the reference player with the
starter than the rooms they replace: 4.0 and 3.5 lost. I raised them to the numbers above.

SCP-173 now costs about what the eyes did, and a player who looks at it loses less than one who does not (7.0 against
11.3). That gap is the room teaching its rule.

The Grey Man's numbers are the Counting Man's, so his fight measures the same.

Whole runs, greedy bot, 40 dev seeds, Regular, compared with the trunk's head before this round:

- Act reached (1/2/3): 6/31/3, against 3/32/5 at the head.
- Act 1 deaths: Grey Man 2, Cell Nine 2, the Barricade 1, the Gym 1.
- The greedy bot rarely takes a Hard room: SCP-173 once, SCP-096 twice and SCP-1048 three times in 40 runs, none of
  them fatal.
- These runs carry the other acts' edits too, so the difference is not mine alone.

## Art handoff

I ran `pnpm art:handoff --game beast`; it writes `yard/runs/beast/art-handoff.json` and `.md` in the lane. My change
list:

- Added:
  - `bg.case.beast_room_173`, `bg.case.beast_room_096`, `bg.case.beast_room_1048`
  - `char.beast_grey.{idle,attack,hit,defeat,contact}`
  - `char.beast_scp_173.*`, `char.beast_scp_096.*`, `char.beast_scp_1048.*`
  - `char.beast_bear.{idle,attack,hit,defeat}`
- Dropped: none. The `beast_counting` rows stay in `art/tables.ts` for the integrator (LN710).

Until the Mac builds them, each new foe draws as the stand-in (LN710). SCP-173 is to be a figure of our own and not the
sculpture (LN709).

## Tests

- New:
  - `yard/packages/core/test/run/map-count-before.test.ts`
  - Examples `still-watched` and `shy-faced` (`yard/games/beast/examples/cards.ts`, run by `test/examples.test.ts` and
    `test/rules-file.test.ts`)
- Changed for the new act:
  - `test/map.test.ts`: the Hard pool, its rows by LN729 and LN730, ten fights.
  - `test/story.test.ts`: the WORD table for the new kinds, the first boss as "he", the credit form for a tale, the
    four credits.
  - `test/act1.test.ts`, `test/pack.test.ts`, `test/forks.test.ts` and `test/probes-r8.test.ts`.
  - Client: `fight`, `dress`, `facts`, `history`, `beats` and `ahead` tests.
- Results:
  - Game suite: 49 files, 1323 pass.
  - Core run tests: 287 pass.
  - tsc is clean for the game and the client.
  - Client: 500 of 503 pass. The three failures are listed under Open.

## Open, for others

1. **research.names (F6) and the client's words test fail on the SCP-173 credit.** The research row licence-1 in
   `docs/yard/beast/research/belongs/licence.json` matches "scp 173". LN709 and LN716 overrule that for the name; the
   look stays our own. The fix: drop "scp 173" from the row's `match`, keep its `instead` for the look, and mark the
   entry's research use as "name and credit only". This is for the integrator or the maintainer.
2. **The 3D cast test fails for every act's new foes** (`client/test/cast.test.tsx`, two tests). In Act 1 these are
   `beast_grey`, the three SCPs and `beast_bear`. LN710 says they draw as the stand-in until the Mac builds them. The
   test needs to allow that until then. This is the integrator's client unit, the same for all three acts.
3. **The Grey Man's field is not wired.** The integrator's one rule (LN741) can read `FIELDS` in `content/things.ts`.
   The worked example and count-prize will need their turns checked once it lands.
4. **Art subjects for the new ids** (LN710): `beast_grey`, `beast_scp_173` (our own figure), `beast_scp_096`,
   `beast_scp_1048`, `beast_bear` and the three room plates. The `beast_counting` rows in `art/tables.ts` and the
   Counting Man in the Lose Count card's subject (`art/subjects/cards.json`) are now orphaned. This is the integrator's.
5. **Act two's room titles "The Clockworks" and "The Old Man" are the SCP Wiki's titles** of SCP-914 and SCP-106, so
   research.names would fail on them as it did on mine. Act two's author or the integrator should retitle them.
6. **The wiki:** I filed ask `A4-act1-wiki` to words, for terms for `cage.still` and `cage.shy`, the Grey Man in place
   of the Counting Man, and the four new credits.
7. **The mechanic document** should gain still and shy (LN703), named in an Amends line (LN713). This is the
   integrator's (LN741).
8. **Tuning, for A6:**
   - A deck with few aimed cards is hit hard by SCP-173: the careless player with plain-cover won 23 of 30 from full
     health.
   - SCP-096 sits at the Hall Monitor's cost with the starter.
   - The Grey Man's room will be harder once the field lands.

## What was done and what is open

Done:

- The Grey Man is Act 1's boss, in the Counting Man's place at his numbers, with his story and credit. His field's
  strength is marked for the integrator.
- Act 1's three elite places are SCP-173 before the middle, and SCP-096 and SCP-1048 after it. Each has its known
  trait as its rule, its own room, scene, credit and draft numbers, measured against the rooms they replace.
- LN729 and LN730's map rule is in core and in the shared plan.
- The tests listed above pass.
- The art handoff has been run.

Open:

- The licence-1 row against SCP-173's name.
- The 3D cast test for the new foes.
- The field's wiring.
- The art subjects for the new ids.
- Act two's two titles.
- The wiki's terms (ask A4-act1-wiki).
- The mechanic document's amendment.
- Hard tuning at A6.
