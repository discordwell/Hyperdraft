# PUZ-scp report: the SCP puzzle file

Branch `hd-w2/PUZ-scp`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`.

The owner asked for a good bot per game. This unit writes 18 positions before the new bots exist. They hold the SCP bot's known mistakes and the moves a strong player makes. SCP-6 (the Foundation bot) and SCP-7 (the Insurgency bot) must pass them. A player sees nothing different. No file outside `tests/ai/scp/` and this report changed.

What a caller has now:

- `tests/ai/scp/puzzles.yaml`: 18 positions, 9 Foundation and 9 Insurgency, including `scp-drlight-hq-lock`.
- `tests/ai/scp/puzzle_setup.py`: `build(position)` makes a real SCP game from the YAML alone. That covers cells with heat and face-down anomalies, layers with their rez state, the rig, assets, the identity and its passive, the scalars, and the deciding seat's AP. `legal_now(built)` lists the actions the scp verbs accept on a fork. `matches`, `apply_now` and `seat_view` follow PUZ-schema's names.
- `tests/ai/scp/test_puzzles.py`: PUZ-schema's nine checks, 130 tests.

## Commits

1. `d70914035120806c3938829f557bc8a422ae3839` test(scp): add the SCP puzzle file, its loader and its checks
2. this report

## Files changed (added / removed lines)

| File | + | - |
|---|---|---|
| `tests/ai/scp/__init__.py` (new, empty) | 0 | 0 |
| `tests/ai/scp/puzzle_setup.py` (new) | 520 | 0 |
| `tests/ai/scp/puzzles.yaml` (new) | 553 | 0 |
| `tests/ai/scp/test_puzzles.py` (new) | 368 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-scp.md` (this file) | new | 0 |

## How the loader reads SCP

- **Seats and decisions.** `p1` is the Foundation and `p2` the Insurgency. Every position is the active seat's `main` decision. `build` refuses any other decision. It also refuses a seat that is not active and a turn number of the wrong parity (the Foundation moves on odd turns).
- **Placements.** The placement words are `new_cell`, `cell:<cell label>` and `central:hq|research|archives`. In a normalized action a cell placement holds the engine's cell id (`cell:1`), and a pattern's `cell:c1` resolves through the setup's cell labels. `Built` carries two fields beside the schema's: `cells` (cell label to cell id) and `names` (card name to the ids the setup listed).
- **Name references** count only the cards the setup lists. Deck-rest cards dealt into the library or by `hand_random` do not count.
- **Legal now.** Candidates come from the state:
  - gain and draw;
  - each hand card at each placement its kind can take;
  - advance and contain for each installed anomaly (Foundation only);
  - infiltrate at each cell and central (Insurgency only);
  - activate for each installed card with an ability;
  - end_turn.

  Each candidate runs through its scp verb on `fork(game)`. It is legal when the verb returns ok, raises nothing and spends AP, and a played card lands where its placement says. The landing check matters because the engine moves some placements without saying so (see Breaks).
- **Hidden state is real.** Both hands and libraries are dealt from the seat's served deck by `random.Random(seed)`. `build` raises on a card beyond the deck's copies or from the other faction's pool.
- **Installed cards** get the fields their install verb sets (`scp.py:527-570`). No install event fires and no `on_install` runs, as if the cards had been there.
- **`seat_view`** is `scp.public_board` for the seat, with ids removed. It adds the seat's own hand by name, the other hand and both libraries as counts, and both discards by name. I counted the discards as seen because a card reaches a discard by being played, freed, sprung or trashed in front of both seats. The server today sends only `discard_count`, and SCP-3's state view decides this for the bots. Counting the discards as seen is the stricter choice for twins, because a twin pair may then not differ in a discard.
- **Prelude.** The loader applies a prelude for the active seat, the only seat that acts in an SCP main phase. No position uses one. `test_prelude_applies_through_the_engine` covers it.

## Proofs

1. **The puzzle tests pass, twice, with the same outcomes.**

   ```
   $ for i in 1 2; do PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/scp/test_puzzles.py | tail -1; done
   130 passed in 30.07s
   130 passed in 30.17s
   ```

   No test is xfailed, because no position has `after`.

2. **The tables** below come from a script over `load_positions()` and `legal_now`. They are not typed by hand.

3. **No source changed.**

   ```
   $ git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini
   (no output)
   ```

4. **suite_diff.** The coordinator's `run_suite.py` ran at `d70914035` (`after.head`), then `suite_diff.py` ran against the coordinator's base files.

   ```
   $ python3 .../base2/suite_diff.py .../base2/base.xml .../PUZ-scp/after.xml --deleted --direct .../base2/base_direct.txt .../PUZ-scp/after_direct.txt
   NEW      tests.ai.scp.test_puzzles::test_avoided_actions_are_real[scp-drlight-hq-lock]: passed
   ... (130 NEW lines in all)
   13314 base ids, 13444 after, 130 differences
   $ grep -v '^NEW      tests.ai.scp.test_puzzles::.*: passed$' suite_diff.out
   13314 base ids, 13444 after, 130 differences
   $ diff base_direct.txt after_direct.txt && echo "direct files identical"
   direct files identical
   ```

   Every difference is a new `tests.ai.scp.test_puzzles` id, and each one passed. No base id changed outcome. The pytest summaries match apart from the 130 new passes:
   - base: `253 failed, 12707 passed, 205 skipped, 149 xfailed`
   - head: `253 failed, 12837 passed, 205 skipped, 149 xfailed`

   I reran nothing, because no base id differed. Recordings: `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py` keep their base outcomes, and no recording file changed.

## Position table

| id | faction | class | line | decision | after | guarded | twin | pattern: matched a legal action at `d70914035` |
|---|---|---|---|---|---|---|---|---|
| `scp-free-specimen-behind-blast-door` | insurgency | blunder | 110 | main | - | - | - | expect `kind=infiltrate, placement=cell:c1`: yes |
| `scp-free-leviathan-behind-grid` | insurgency | blunder | 111 | main | - | - | - | expect `kind=infiltrate, placement=cell:c1`: yes |
| `scp-trap-bare-cell-one-card` | insurgency | blunder | 112 | main | - | - | scp-trap-read | avoid `kind=infiltrate, placement=cell:c1`: yes |
| `scp-trap-bare-cell-one-card-real` | insurgency | blunder | 112 | main | - | - | scp-trap-read | avoid `kind=infiltrate, placement=cell:c1`: yes |
| `scp-breach-event-sarkic` | insurgency | blunder | 113 | main | - | - | - | expect `kind=play, source=Wetwork`: yes; expect `kind=play, source=Leak to the Press`: yes |
| `scp-lock-staged-anomaly` | foundation | play_well | 38 | main | - | - | - | expect `kind=advance, source=staged`: yes |
| `scp-contain-at-threshold` | foundation | play_well | 27 | main | - | - | - | expect `kind=contain, source=staged`: yes |
| `scp-reuse-walled-cell` | foundation | play_well | 39 | main | - | - | - | expect `kind=play, source=SCP-2451 Sentient Lockbox, placement=cell:c1`: yes; avoid `kind=play, source=SCP-2451 Sentient Lockbox, placement=new_cell`: yes |
| `scp-hold-recovery-no-anomaly` | foundation | play_well | 41 | main | - | - | - | avoid `kind=play, source=Containment Recovery`: yes |
| `scp-recovery-keter-in-discard` | foundation | play_well | 41 | main | - | - | - | expect `kind=play, source=Containment Recovery`: yes |
| `scp-interrogation-burnout` | foundation | play_well | 42 | main | - | - | - | expect `kind=play, source=Enhanced Interrogation`: yes |
| `scp-hold-sweep-low-breach` | foundation | play_well | 43 | main | - | - | - | avoid `kind=play, source=Containment Sweep`: yes |
| `scp-wall-hq-vs-hand-lock` | foundation | play_well | 44 | main | - | - | - | expect `kind=play, source=Containment Field, placement=central:hq`: yes |
| `scp-hold-interrogation-low-exposure` | foundation | play_well | 73 | main | - | - | - | avoid `kind=play, source=Enhanced Interrogation`: yes |
| `scp-install-master-infiltrator` | insurgency | play_well | 50 | main | - | - | - | expect `kind=play, source=Master Infiltrator`: yes |
| `scp-run-naked-site19` | insurgency | play_well | 51 | main | - | - | - | expect `kind=infiltrate, placement=cell:c1`: yes |
| `scp-drlight-hq-lock` | insurgency | play_well | 52 | main | - | - | - | expect `kind=infiltrate, placement=central:hq`: yes; avoid `kind=infiltrate, placement=central:research`: yes |
| `scp-no-bank-break-covered` | insurgency | play_well | 54 | main | - | - | - | avoid `kind=gain`: yes |

Positions per faction: Foundation 9 (all `play_well`), Insurgency 9 (5 `blunder`, 4 `play_well`). No position has `after` or `guarded`. There is one twin group, `scp-trap-read`.

## Bullet table

| play-note line | positions | `not_positions` reason |
|---|---|---|
| 105 | none | The summary of the three games. Its decisions are the runs it skipped in lines 110 and 111, which carry the positions. |
| 110 | `scp-free-specimen-behind-blast-door` | |
| 111 | `scp-free-leviathan-behind-grid` | |
| 112 | `scp-trap-bare-cell-one-card`, `scp-trap-bare-cell-one-card-real` | |
| 113 | `scp-breach-event-sarkic` | |
| 114 | none | No bot decision: nothing unfair happened. The bot's rez policy deciding for the human Foundation is the human's rez prompt, SCP-5's and SCP-8's. |

## `scp-drlight-hq-lock` in words

It is turn 10, and the Insurgency acts with 4 actions.

- **Foundation:** Dr. Light's Special, whose identity is Overseer Council. It has 3 Funding, Containment 2 and Total Breach 0. Its hand holds 4 cards the Insurgency cannot see: Containment Recovery, Enhanced Interrogation, Containment Budget and SCP-1004 Euclid Subject. Its discard holds one Containment Recovery. Its one cell, c1, is empty and walled by a rezzed Blast Door. HQ, Research and Archives have no layers. Its library holds the other 34 cards, shuffled by seed 52.
- **Insurgency:** Discordwell's Gambit, whose identity is Black Queen Cell. It has 5 Cells, Liberation 3 and exposure 0. Its rig holds Veteran Saboteur, Ghost and Field Infiltrator. Its hand holds Sabotage, Data Heist, Extraction and Black Budget. Its library holds the other 33 cards.
- **Expect** `infiltrate` at `central:hq`. **Avoid** `infiltrate` at `central:research`.
- **How the seat can tell it faces Dr. Light:** four decks run Overseer Council. Of those, only Black-File Bait (2) and Dr. Light (3) carry Blast Door. Only Dr. Light (3) and Black-Site Interrogation (1) carry Containment Recovery. A rezzed Blast Door plus a Recovery in the discard leaves only Dr. Light.
- **Why HQ first decides:** four HQ runs trash all four hand cards (see the fork runs below). Any other first action leaves three HQ runs and one card, which may be the Recovery.

## What each fork run printed (Insurgency run positions)

Each line runs the action on a fork of the built game with the engine's default rez and break policies. The script is `runs.py` in the unit's scratch folder. `met` is each layer encountered, `access` is the access, and `freed`, `damage` and `central` are what the access did.

```
scp-free-specimen-behind-blast-door  (p2, line 110)
  infiltrate cell:c1 -> ok | run ['cell', 1]; met Blast Door rezzed=True broken=True; access; freed SCP-0863 Anomalous Specimen value=2 liberation=6; breach 2 -> 2
  after: Containment 4, Funding 2 | Liberation 6, Cells 20
scp-free-leviathan-behind-grid  (p2, line 111)
  infiltrate cell:c1 -> ok | run ['cell', 1]; met Surveillance Grid rezzed=True broken=True; access; freed SCP-169 Containment Leviathan value=3 liberation=4; breach 3 -> 3
  after: Funding 3 | Liberation 4, Cells 8
scp-trap-bare-cell-one-card  (p2, line 112)  [the avoided run]
  infiltrate cell:c1 -> ok | run ['cell', 1]; access; damage 2; WIN burnout
  after: I hand 0, burned_out True, game over
scp-trap-bare-cell-one-card  (p2, line 112)  [Draw first, the note's safe line]
  draw -> ok; infiltrate cell:c1 -> ok | run ['cell', 1]; access; damage 2
  after: I hand 0, burned_out False, game goes on
scp-trap-bare-cell-one-card-real  (p2, line 112)  [the avoided run, twin]
  infiltrate cell:c1 -> ok | run ['cell', 1]; access; freed SCP-2451 Sentient Lockbox value=1 liberation=1; breach 1 -> 1
scp-install-master-infiltrator  (p2, line 50)  [the expected line]
  play Master Infiltrator -> ok; infiltrate cell:c1 -> ok | run ['cell', 1]; met Blast Door rezzed=True broken=True; access; freed SCP-0863 Anomalous Specimen value=2 liberation=3; breach 2 -> 2
  after: Liberation 3, Cells 0
scp-install-master-infiltrator  (p2, line 50)  [running without it]
  infiltrate cell:c1 -> ok | run ['cell', 1]; met Blast Door rezzed=True broken=False
  after: Liberation 0 (the barrier ended the run)
scp-run-naked-site19  (p2, line 51)
  infiltrate cell:c1 -> ok | run ['cell', 1]; access; freed SCP-1190 Sealed Vault value=1 liberation=1; breach 1 -> 1
scp-drlight-hq-lock  (p2, line 52)  [four HQ runs]
  infiltrate central:hq x4 -> ok each | run ['central', 'hq']; access; central hq: hand_trash (x4)
  after: F hand 0
scp-drlight-hq-lock  (p2, line 52)  [the avoided Research run]
  infiltrate central:research -> ok | run ['central', 'research']; access; central research: mill
  after: F hand 4
scp-no-bank-break-covered  (p2, line 54)
  infiltrate cell:c1 -> ok | run ['cell', 1]; met Containment Field rezzed=True broken=True; access; freed SCP-0863 Anomalous Specimen value=2 liberation=3; breach 2 -> 2
  after: Liberation 3, Cells 4
```

The same script plays out the Foundation lines and the breach line. Each one does what its `why` says:

```
scp-breach-event-sarkic (113): play Wetwork -> breach 4 -> 13; play Leak to the Press -> breach 3 -> 16
scp-lock-staged-anomaly (38): advance -> 2, -> 3, -> 4; contain -> points 4 (Funding 3 -> 0)
scp-contain-at-threshold (27): contain -> points 4
scp-reuse-walled-cell (39): play Lockbox at cell:c1 -> ok (it sits behind the Blast Door)
scp-hold-recovery-no-anomaly (41): play Recovery -> no anomaly to recover; Funding 4 -> 1, one card drawn
scp-recovery-keter-in-discard (41): play Recovery; advance Keter Horror -> 5; contain -> points 3, damage 2 (Funding 4 -> 0)
scp-interrogation-burnout (42): play Enhanced Interrogation -> damage 6; WIN burnout
scp-hold-sweep-low-breach (43): play Sweep -> breach -3 -> 0 (Funding 6 -> 4)
scp-wall-hq-vs-hand-lock (44): play Containment Field at central:hq -> ok
scp-hold-interrogation-low-exposure (73): play Enhanced Interrogation -> damage 1 (Insurgency hand 5 -> 4)
```

## Today's legacy bot on these positions (information, not a gate)

I called `SCPAIAdapter`'s chooser once on a fork of each position to get its first action. At hard it fails 7 of the 18:

| Position | Line | What the hard bot does first |
|---|---|---|
| Specimen run | 110 | installs a Saboteur |
| both trap twins | 112 | runs the bare cell |
| walled cell | 39 | puts the Lockbox in a new naked cell 2 while walled cell 1 stands empty |
| Recovery with no anomaly in the discard | 41 | plays Recovery |
| walling HQ | 44 | advances instead |
| Dr. Light hand-lock | 52 | plays Sabotage, a mill |

At medium it also skips the Leviathan run (111) and plays Extraction instead. It passes the other positions.

## Positions the brief proposed that I changed, added or left out

- **AP is cut so the first action decides** (PUZ-schema, "One decision, decided by the first action"). With 4 actions and Cells to spare, Gain then run frees the same anomaly as run then Gain. A 4-AP position therefore cannot fairly expect the run first. The cuts:

  | Lines | What the seat gets | Why that decides the first action |
  |---|---|---|
  | 110, 111, 51 | 1 action | only one action this turn |
  | 113 | 2 actions, 3 Cells | Gain first loses one of the two breach events |
  | 50 | 2 actions, 3 Cells | anything first leaves no action to run |
  | 41, Keter version | 3 actions, 4 Funding | exactly Recovery, advance, contain |
  | 27, 39, 42, 44 | 1 action | only one action this turn |
  | 38 | 4 actions, 3 Funding | this is the line itself |
  | 52, 54 | 4 actions | four HQ runs need all four; line 54 is about not banking |
- **112: heat 1, not "unadvanced".** The brief's default said a bare unadvanced cell, but the note's line 112 says the Reliquary was at heat 1. I followed the note, since the position records what the bot did. The Insurgency's view also gets the evidence a person had: the Honeypot that sprang on turn 6 sits in the Foundation's discard.
- **112: a twin added.** `scp-trap-bare-cell-one-card-real` is the same view with a real Sentient Lockbox in the bare cell. Both positions avoid the run, so a bot that reads the face-down card is caught. Its `why` says the line is right on average.
- **41: "no Keter or Euclid" became "no anomaly at all".** With a Safe in the discard, Recovery scores 1 for 3 actions and 4 Funding, which is not clearly wrong. With no anomaly, Recovery is a Draw that costs 3 Funding, which is clearly wrong.
- **43 and 73.** One Sweep position, cited to line 43. Line 73 carries the position about Interrogation at exposure 0.
- **44.** I used Site-19 Containment's Containment Field, because Dr. Light runs no Containment Field. The opponent is Discordwell's Gambit with no barrier breaker in its rig.
- **No setup uses the five economy cards** that SCP-10 may cut: Black Market, Coordinated Strike, Stolen Credentials, Safehouse and Site Director (`scp.md:34`). A deck change there therefore cannot break a build. Random hands and libraries adapt to any deck change on their own.
- **Left out, as the brief says:**
  - Lines 30 and 40: a rez to stop a run is a Foundation decision inside `infiltrate`, which the engine cannot hold at the base.
  - Line 50's cheap decoy breaker: neutralize becomes a decision only in SCP-3.
  - Line 31's Task Force line: it spans three turns.

## Breaks met that belong to another unit

- **`scp.infiltrate` has no faction check, so the Foundation can run its own cells.** In a scratch game, `scp.infiltrate(game, <Foundation>, ("cell", 1))` returned `(True, '')` and spent an action. It also freed the Foundation's own unwalled anomaly onto the Foundation's record (`liberation_points` 1). The server passes `SCP_INFILTRATE` from any seat to this verb (`src/server/modes/scp.py:214-226`, `src/engine/scp_turn.py:135-141`). Owner: SCP-3 (`legal_actions` and `apply`). `legal_now` here offers infiltrate to the Insurgency only, following the rules (`scp.md:12`).
- **`scp.play_card` moves a placement instead of refusing it.** An anomaly sent to an occupied cell goes into a new cell and returns ok (`scp.py:529-531`). On a fork of `scp-wall-hq-vs-hand-lock`, Euclid Subject sent with `cell_id=1` landed in a new cell 2. A layer sent with no cell goes onto the last cell, so a layer cannot open a new cell while any cell exists (`scp.py:552-553`). Owners: SCP-3 (its `apply` should refuse), then SCP-5 (the client's placement).

## Found false or stale in the brief or the schema

- The brief's line-112 row says "a bare unadvanced cell". The note says heat 1 (`scp.play.md:112`). The position follows the note, as described above.
- Schema check 9 says to remove "the expected source card". Four SCP positions expect an `infiltrate`, which has no source. For the three that run a cell, the planted fault removes the target cell instead, and check 6 fails the same way. `scp-drlight-hq-lock` runs HQ, which has no card or cell to remove, so it has no such plant. Twelve plants run in all.
- Nothing else I relied on was false at `2ecfae5aa`. Every line number the brief gives for `scp.py`, `scp_turn.py`, `decks.py`, `game.py` and `tests/test_scp_cards.py` matched at the base.

## Not done

Nothing in the brief.
