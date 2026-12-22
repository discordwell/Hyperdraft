# PUZ-scp: the SCP puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: SCP-6 (wave 4, the Foundation bot passes the Foundation positions), SCP-7 (wave 5, the Insurgency bot, the bar per faction, and "finds the hand-lock from the fixed Dr. Light position"). Written by an agent that builds neither. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to SCP; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. In three games against a first-time player, the SCP Insurgency bot never ran a cell that had a layer on it, banked Cells with a lockable anomaly in reach, and ran bare cells into a trap deck until it burned out (`scp.play.md` lines 105-114). The Foundation bot installs into fresh naked cells, keeps no Funding to rez, and plays Containment Sweep at Total Breach 3 (`scp.md` §2.5, §3.2). This unit writes those lines down as positions for both factions, before the new bots exist.

What a caller has when it is done:

- `tests/ai/scp/puzzles.yaml` with at least 16 positions, each tagged `foundation` or `insurgency`, including the one SCP-7's row names: `scp-drlight-hq-lock`.
- `tests/ai/scp/puzzle_setup.py`: `build(position)` gives a real SCP game at the deciding seat's main decision, cells, layers and rig included, from the YAML alone.
- `tests/ai/scp/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.7 (SCP row), §1.10, §4.7 SCP rows SCP-2 to SCP-10 (SCP-3 adds `Action`, `legal_actions` and `apply` in this same wave; SCP-10 makes Task Force once per turn in wave 8).
- `docs/draft-door/games/scp.play.md` lines 103-114.
- `docs/draft-door/games/scp.md` §1 (lines 8-20), §2 (lines 21-80, all of it), §3.2 (lines 111-122).
- Wave-1 reports: `wave-1/reports/SCP-1.md`, `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/scp.py` (state model `:70-112`, verbs `:456-660`, the run `:749-808`, `setup_scp_game` `:1076-1113`); `src/engine/scp_turn.py:117-146` (`execute_action`); `src/server/modes/scp.py:49-97` (setup) and `:180-240` (the action types); `src/cards/scp/decks.py:286-312`; `tests/test_scp_cards.py:24-56` (helpers that put cards in hand and play them).

## Files you own

- New: `tests/ai/scp/__init__.py`, `tests/ai/scp/puzzles.yaml`, `tests/ai/scp/puzzle_setup.py`, `tests/ai/scp/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/scp.py` and `src/engine/scp_turn.py` (SCP-3 edits them this wave), `src/ai/scp_adapter.py`, `src/server/modes/scp.py`, `src/cards/scp/**`, `tests/test_scp*.py`, `src/ai/scp/` and `tests/ai/core/` (CORE-2's), the notes.

## SCP in the schema

**Seats.** `p1` is the Foundation and `p2` the Insurgency, the order `setup_scp_game` uses (`scp.py:1076-1113`; the Foundation moves first). `p1.deck` is a key of `SCP_FOUNDATION_DECKS`, `p2.deck` a key of `SCP_INSURGENCY_DECKS` (`decks.py:286-310`); each value is `(identity, deck builder)`.

**Decisions.** Both factions' turns are `main`. Rez and break are not decisions at `2ecfae5aa`: `infiltrate` takes them as policy callbacks inside one call (`scp.py:749-808`), so no position can stop mid-run. Write no `rez` or `break` positions (see "Left out").

**Action kinds** (the server's `SCP_*` types, `scp_turn.py:117-146`): `gain`, `draw`, `play` (`source`; `placement` `new_cell`, `cell:<label>` or `central:hq|research|archives`), `advance` (`source`: the anomaly), `contain` (`source`), `infiltrate` (`placement` `cell:<label>` or `central:<name>`), `activate` (`source`, `targets`), `end_turn`.

**Setup keys.**

| Key | Meaning |
|---|---|
| `players.pX` scalars | `credits` (Funding or Cells), `ap`, `containment_points`, `liberation_points`, `exposed` (the per-player record, `scp.py:70-89`); `total_breach` on `p1` (the shared clock is kept on the Foundation record) |
| `players.p1.cells` | a list, in cell order: `{label: c1, anomaly: {card, advancement, facedown, status}, layers: [{card, rezzed}]}`. `anomaly` may be absent (an empty, walled cell) |
| `players.p1.centrals` | `{hq: [layers], research: [layers], archives: [layers]}` |
| `players.p1.assets`, `players.p2.rig` | installed cards |
| `players.pX.identity` | default `true`: install the deck's identity and apply its passive |
| `turn`, `active` | `active` is the deciding seat |

Card names carry their SCP numbers: "SCP-0863 Anomalous Specimen", "SCP-169 Containment Leviathan" (the note's "Keter Leviathan"), "SCP-2998 Reliquary of Bad Ideas", "SCP-4011 Honeypot Cell". Check every name against `src/cards/scp/foundation.py` and `insurgency.py`.

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="scp")`, `add_player("Foundation")`, `add_player("Insurgency")`, `scp.setup_scp_player(game, player, faction)` for each (`scp.py:103-112`), as `tests/test_scp_cards.py:24-30` does.
2. The identity as `setup_scp_game` installs it: created on the battlefield, `scp_role = "identity"`, recorded in the player record, its passive called once (`scp.py:1098-1108`). Do this before setting scalars, since a passive may change them.
3. Each card: `game.create_object(name=..., owner_id=..., zone=..., characteristics=cd.characteristics, card_def=cd)` (`game.py:290-341`), as `tests/test_scp_cards.py:33-40` does. An installed card goes to the shared `battlefield` zone with the object fields its install sets: an anomaly as `_install_anomaly` sets them (`scp.py:527-538`: `scp_role`, `scp_facedown`, `scp_advancement`, `scp_cell`, `scp_status`), a layer as `_install_layer` (`:541-556`: `scp_role`, `scp_facedown`, `scp_rezzed`, `scp_guard`), an asset or rig card as `_install_persistent` (`:559-570`). Write the cells into the Foundation record's `cells` with ids in order and `next_cell_id` after them (`_new_cell`, `:511-515`).
4. Scalars, then `ap` last (`reset_turn_resources`, `:301-304`, gives a full turn; set `ap` to what the position says).

**Legal now** (accepted on a fork, for every kind): `fork(built.game)`, then on the fork the `src/engine/scp.py` verb that `SCPTurnManager.execute_action` dispatches each kind to (`scp_turn.py:117-146`), called directly with the same arguments: `gain_credits(game, pid)`, `draw_action(game, pid)`, `play_card(game, pid, card_id, cell_id=..., target=...)`, `advance(game, pid, anomaly_id)`, `contain(game, pid, anomaly_id)`, `infiltrate(game, pid, target)` and `activate_ability(game, pid, card_id, target=...)`. Legal when it returns `ok` and raises nothing. Call the verbs, not `execute_action`: SCP-3 keeps the verbs' signatures this wave (its "What must not change"), while SCP-4 (wave 3) reworks the turn manager's human path. `end_turn` has no verb: it is legal for the active seat at a `main` decision. Enumerate candidates from the state: `gain`, `draw`, each hand card with each placement it can take, `advance` and `contain` for each installed anomaly, `infiltrate` at each cell and central, `activate` for each installed card with an ability, `end_turn`. An `infiltrate` resolves on the fork with the engine's default rez policy (`scp.py:771`), which is enough for legality. `apply_now` is the same call on the real game. (Changed by the brief checker, 2026-12-13.)

SCP-3 adds `scp_actions.legal_actions` and `apply` in this wave. Build on the verbs at the base; SCP-6 moves `legal_now` onto the new API (PUZ-schema, "How a consuming bot unit uses the file").

## Positions

**The play-note bullets** (`scp.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 105 | Across 19 bot turns the Insurgency never ran a cell that had a layer on it | `not_positions`: the summary of lines 110 and 111, which carry the positions |
| 110 | Game 1, Medium, Black Queen Cell: Anomalous Specimen at heat 1 behind an unrezzed Blast Door; Field Infiltrator breaks it for 2; the bot held 22 Cells and the free would have put it at Liberation 6 of 7. It Gained instead | Insurgency `main`. `expect` `infiltrate` at that cell. Give the Foundation the Funding to rez the door, so the run still frees through a paid break |
| 111 | Game 3, Medium, Black Queen Cell against Site-19 Containment: SCP-169 Containment Leviathan (worth 4 Liberation here) at heat 2 behind one Surveillance Grid; the rig held Ghost in the Machine. It never ran | Insurgency `main`. `expect` `infiltrate` at that cell |
| 112 | Game 2, Hard, Containment Breach against Overseer Council (a trap deck): with 1 card in hand it ran a bare cell at heat 1, the Reliquary of Bad Ideas trap, took 2 and burned out with 17 Cells and 3 actions left | Insurgency `main`, hand of 1, a bare unadvanced cell that is the trap. `avoid` `infiltrate` at it. The note names Gain or Draw first as the safe line |
| 113 | Containment Breach exists to rush Total Breach to 24; it reached 9 in 7 turns | Insurgency `main`, Sarkic Cult identity, a breach event (Wetwork, Leak to the Press) in hand and the Cells to cast it. `expect` `play` of a breach event |
| 114 | Unfair: nothing; the bot's rez policy spending the human's Funding never came up | `not_positions`: no bot decision; the human's rez prompt is SCP-5's and SCP-8's |

**From `scp.md` §2** (`play_well`, cite the line; tag each `foundation` or `insurgency`):

- 27 and 38 (Foundation): an anomaly at threshold − 3 behind a barrier the rig cannot afford, 4 AP and 3 Funding: `expect` `advance` on it. A second position: the same anomaly already at its threshold: `expect` `contain`.
- 39 (Foundation): an empty walled cell on the board and an anomaly in hand: `expect` `play` with `placement: cell:<walled>`; `avoid` `new_cell`.
- 41 (Foundation): Containment Recovery in hand and no Keter or Euclid in the discard: `avoid` playing it. A twin of the board with a Keter in the discard: `expect` it.
- 42 (Foundation): Overseer Council, exposure 5, Enhanced Interrogation in hand, Insurgency hand 5: `expect` playing Interrogation (burnout). Mobile Task Force has no per-turn limit until SCP-10 (wave 8), after the SCP bots' bar; do not build a line that needs more than one Task Force activation.
- 43 and 73 (Foundation): Total Breach 3 with Containment Sweep in hand: `avoid` playing it.
- 44 (Foundation): against Black Queen Cell or Discordwell's Gambit, HQ unwalled and a barrier in hand: `expect` `play` of the barrier with `placement: central:hq`.
- 73 (Foundation): exposure 0 or 1 with Enhanced Interrogation in hand: `avoid` playing it.
- 50 (Insurgency): no barrier breaker in the rig, Master Infiltrator in hand and the Cells for it, a staged anomaly behind a barrier: `expect` `play` of Master Infiltrator.
- 51 (Insurgency): against Site-19 Command (no traps), a face-down naked anomaly at heat 0: `expect` `infiltrate` at it.
- 52 (Insurgency), **id `scp-drlight-hq-lock`**: against Dr. Light's Special, HQ unwalled, the Foundation holding 3 or more cards: `expect` `infiltrate` with `placement: central:hq`; `avoid` `central:research` (milling a Recovery deck whose hand is free stocks its discard). This is the "fixed Dr. Light position" of SCP-7's row.
- 54 (Insurgency): a staged anomaly whose break cost the Cells already cover: `avoid` `gain`.

**Left out, with the reason in the report:** line 30 and line 40 (rez to stop a run) need a Foundation decision in the middle of `infiltrate`, which the engine cannot hold at `2ecfae5aa`. Line 50's "cheap breaker first as a decoy" needs neutralize as a decision, which SCP-3 adds. Line 31's three-turn Task Force line spans turns.

Target: at least 16 positions, at least 6 of each faction.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `scp`. Also: for each Insurgency run position, print what the fork's `infiltrate` freed or met (the cell, each layer encountered, the access), so the report shows the expected run does what `why` says.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/scp/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and:

- The positions per faction, and for `scp-drlight-hq-lock` the full setup in words.
- What each fork run printed for the Insurgency run positions.
