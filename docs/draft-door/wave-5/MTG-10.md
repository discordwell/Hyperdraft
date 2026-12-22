# MTG-10: A Magic combat model that agrees with the engine, a block solver and an attack chooser

Wave 5. Needs MTG-2 (wave 1, trample and menace); it reads the combat rules MTG-16 (wave 2), MTG-17 (wave 3) and MTG-19 (wave 4) left in the engine. All merged. Runs beside MTG-9 (the port, `src/ai/mtg/{port,registry}.py`) and MTG-20 (the cast path, which owns `src/engine/combat.py` this wave for its imports only); no file is shared. Later unit that builds on it: MTG-11 (wave 6), whose bot asks this solver at every attack and block decision MTG-9's port reports. Plan: `docs/draft-door/PLAN.md` §1.6 and §4.7 row MTG-10. Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`).

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. Combat is where the Magic bot is worst today: before MTG-5 every creature attacked and every block went to the first blocker; at 4 life the bot blocked a 1/2 with its 6/7 and died to the two attackers it let through (`mtg.play.md` lines 61-66, 262-265). The legacy planners block one-for-one, attack "with most creatures when ahead" with no crack-back check, and model menace and trample unlike the engine (`mtg.md` §3 items 1, 9 and 10). PLAN §1.6 chooses a small exact model of combat for the bot, checked against the engine, with a block solver and an attack chooser on top. This unit builds it. No player meets it yet: MTG-11 seats it.

What a caller sees when it is done:

- **`src/ai/mtg/combat.py`**, pure functions over a frozen snapshot of the combat:
  - `snapshot_of(game, attacking_seat)` reads the engine once (effective power and toughness, damage marked, keywords, who can attack and block, life, planeswalker loyalty);
  - `resolve(snapshot, attacks, blocks)` gives the result the engine's combat would give: who dies, damage marked on survivors, life totals, loyalty;
  - `best_blocks(snapshot, attacks, score)` and `best_attack(snapshot, score)`, PLAN §1.6's block solver and attack chooser;
  - a default `score`, which MTG-11 replaces with the game's evaluation.
- **A differential test** that on at least 200 seeded positions `resolve` equals what the engine does, and that every block and attack the solver proposes is one the engine accepts.
- **15 combat puzzles** with known answers, plus the three combat positions of `tests/ai/mtg/puzzles.yaml`, answered by the solver.

What does not change: the engine, the server, the legacy bot, and every test outcome.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §1.4 (the time targets: any Hard decision but a whole turn under 1 s at p95), §1.6 (lethal and combat), §1.10 item 4 (puzzles), §2.1 (the proof rule), §4.2 ("Machine", "Proof words", "New test files"), §4.7 rows MTG-9 to MTG-12.
- `docs/draft-door/games/mtg.md`: §2 (lines 23-62; the combat lines are 38, 57, 58 and 59), §3 items 1, 9 and 10 (lines 91, 99 and 100), §4 "Combat solver" (line 132).
- `docs/draft-door/games/mtg.play.md` lines 61-66 and 257-265.
- Reports: `wave-1/reports/MTG-2.md` (trample and menace as built); `wave-2/reports/MTG-16.md`, above all "Differences from the Comprehensive Rules" (lines 156-161: deathtouch marks damage up to toughness; several blockers split damage evenly); `wave-3/reports/MTG-17.md` (lifelink to a planeswalker); `wave-4/reports/MTG-19.md` ("The sickness rule as built", lines 63-86; blocks against an attack on a planeswalker; indestructible on every destroy path).
- The code at `ce560a848` (read only):
  - `src/engine/combat.py`: `AttackDeclaration` `:33`, `BlockDeclaration` `:54`, `run_combat` `:115-137`, `_declare_attackers_step` `:139-237`, `_declare_blockers_step` `:239-295`, `_attacks_player_or_their_permanent` `:297-304`, `_combat_damage_step` `:306-352`, `_deal_combat_damage` `:359-459` (a blocked attacker whose blockers are gone deals nothing without trample, `:381-397`; blockers each deal their power to their attacker, `:428-457`), `_get_legal_attackers` `:461`, `_apply_must_attack` `:485`, `_can_attack` `:514-547`, `_get_legal_blockers` `:549-578`, `check_blocks` `:580-607` (menace), `_block_refusal` `:609-644` (flying, reach, shadow, can't be blocked), `_get_first_strike_creatures` `:646`, `_get_regular_damage_creatures` `:667`, `_get_attacker_damage_assignment` `:732-754` (the even split), `_trample_assignment` `:756-787`.
  - `src/engine/pipeline/handlers/damage.py`: `_lifelink` `:16-25`, `_handle_damage` `:28-` (deathtouch `:76-82`, lifelink on a creature `:86-88`).
  - `src/engine/planeswalker.py:292-320` (damage to a planeswalker becomes `COUNTER_REMOVED`).
  - `src/engine/priority.py:4918-4995` (`_check_state_based_actions`: toughness 0 or less, lethal damage unless indestructible, loyalty 0, the legend rule).
  - `src/engine/mana.py`'s `summoning_sick`; `src/engine/queries.py`'s `get_power`, `get_toughness`, `has_ability`.
  - `tests/test_mtg_combat_rules.py:11-30` (`_creature`: a creature with keyword abilities built in a test) and its cases.
  - `tests/ai/mtg/puzzle_setup.py`: `build` `:105`, `_declare_attackers` `:552-579`, `_declare_blockers` `:582-597`; `tests/ai/mtg/puzzles.yaml`: `mtg-blocks-the-lynx-at-four-life` (`:159-201`), `mtg-attacks-when-free` (`:529-559`), `mtg-no-chump-out-of-lethal` (`:561-590`).
  - `src/decks/served.py` (the 8 served decks).

## Files you own

- New `src/ai/mtg/combat.py`. Create no `src/ai/mtg/__init__.py`: MTG-9 creates it this wave. Until the merge, `src/ai/mtg/` imports as a namespace package (the brief writer checked: `import src.ai.mtg.combat` and a pytest file under `tests/ai/mtg/` importing it both work with no `__init__.py`).
- New tests whose names start `tests/ai/mtg/test_combat` (suggested: `test_combat_model.py`, `test_combat_differential.py`, `test_combat_puzzles.py`). `tests/ai/mtg/` gives them the mtg marker.
- Your report: `docs/draft-door/wave-5/reports/MTG-10.md`.

## Scope against the plan's row

1. **The 15 puzzles live in `tests/ai/mtg/test_combat_puzzles.py`, as snapshots**, not in `tests/ai/mtg/puzzles.yaml`. The yaml is PUZ-mtg's file of whole-game positions for the bot's bar, read through the loader; a combat puzzle is a pure snapshot and needs no game. Each puzzle names its source (a note line or a rule).
2. **The three combat positions of `puzzles.yaml` are added as a check.** The solver answers them through `puzzle_setup.build` and `snapshot_of`. The loader is read, not edited.
3. **The model follows the engine where the engine departs from the Comprehensive Rules**: several blockers share an attacker's damage evenly, remainder to the first (`combat.py:732-754`; CR 510.1c lets the attacker choose), and deathtouch marks damage up to toughness (MTG-16). PLAN §1.6: the engine is the authority and the model only ranks choices. Each departure is named in the module docstring; a change to the engine then shows in the differential test.

## The contract with MTG-9

Worded the same in MTG-9's brief. Build your half to its words; a change you need is reported, not made.

- An attack is a tuple of `(attacker id, defender id)` pairs; a defender is the defending player's id or a planeswalker's id. A block assignment is a tuple of `(blocker id, attacker id)` pairs; the blockers of one attacker are in declaration order, which is the order the engine assigns that attacker's damage in (`combat.py:385-397`).
- In the port, an attack decision's `Action` holds the attackers in `attackers` and each one's defender at the same index in `targets`; a block decision's `Action` holds the pairs in `blocks`. MTG-11 maps the solver's choice onto these.

## Do not touch

- Every file but yours. `src/engine/**` is read only (`combat.py` is MTG-20's this wave, for its imports). An engine combat rule you find wrong goes in your report with a probe; the model keeps the engine's behaviour.
- `src/ai/mtg/{__init__,port,registry}.py` and MTG-9's tests; `tests/ai/mtg/{puzzles.yaml,puzzle_setup.py,test_puzzles.py}`.
- `src/ai/core/*`, the legacy bot, `CLAUDE.md`.

## Change

Commit each green step on its own.

### Step 0. Reproduce the engine's combat

Before you write the model, write `<scratch>/engine_combat.py`, which builds positions with `tests/test_mtg_combat_rules.py:11-30`'s `_creature`, declares through the combat manager (as `puzzle_setup._declare_attackers` and `_declare_blockers` do, or with `run_combat` and sync handlers), runs the damage steps with the state-based check between them, and prints the result. Fill in this table from it and keep it in the report; each line is a case the differential must cover.

| Case | Expected at `ce560a848` (the brief writer's reading of the code, not run: your probe settles each) |
|---|---|
| a 4/4 blocked by two 2/2s, no trample | 2 and 2: both die (even split) |
| a 5/5 trampler blocked by a 1/1 | 1 to the blocker, 4 to the player |
| a 3/3 trampler with deathtouch blocked by a 2/2 and a 2/2 | 1, 1, then 1 to the player |
| a 2/2 first striker blocked by a 2/2 | the blocker dies before it deals damage |
| a 2/2 double striker unblocked | 4 to the player |
| a double striker whose blocker died in the first-strike step | deals nothing in the regular step (no trample) |
| a 1/1 deathtouch blocker on a 5/5 | the 5/5 dies (damage marked up to its toughness) |
| an indestructible 2/2 dealt 5 | survives with 5 marked; also against deathtouch |
| a 2/2 lifelink blocker dealt lethal by a 3/3 | its controller gains 2 |
| an unblocked 3/3 lifelink attacking a planeswalker with 4 loyalty | loyalty 1, its controller gains 3 |
| a lone blocker on a menace attacker | refused by `check_blocks` |
| a ground creature on a flyer; a reach creature on a flyer | refused; taken |

### Step 1. The data shape (`src/ai/mtg/combat.py`)

Frozen and hashable. Names are suggestions.

```python
KEYWORDS = frozenset({"flying", "reach", "first_strike", "double_strike", "deathtouch", "lifelink",
                      "trample", "menace", "vigilance", "indestructible", "shadow", "cant_be_blocked"})

@dataclass(frozen=True)
class Unit:                    # one creature, as the engine reads it when the snapshot is taken
    id: str
    seat: str                  # its controller
    power: int
    toughness: int
    damage: int                # marked already
    keywords: frozenset[str]   # those of KEYWORDS it has (has_ability)
    can_attack: bool           # CombatManager._can_attack for its controller
    can_block: bool            # in CombatManager._get_legal_blockers of its controller
    value: float               # what losing it costs, for the default score

@dataclass(frozen=True)
class Snapshot:
    attacker: str              # the attacking seat
    defender: str
    units: tuple[Unit, ...]    # battlefield order
    life: tuple[tuple[str, int], ...]
    planeswalkers: tuple[tuple[str, str, int], ...]   # (id, controller seat, loyalty)

@dataclass(frozen=True)
class Outcome:
    dead: frozenset[str]
    damage: tuple[tuple[str, int], ...]   # marked on survivors
    life: tuple[tuple[str, int], ...]
    loyalty: tuple[tuple[str, int], ...]
```

`snapshot_of(game, attacking_seat)` builds it through `get_power`, `get_toughness`, `has_ability`, `_can_attack` and `_get_legal_blockers`. Record `unblockable` as `cant_be_blocked` (`_block_refusal` reads both, `:631-632`). `value` is the unit's mana value plus its power and toughness, a placeholder MTG-11 replaces; say so.

### Step 2. `resolve` (the engine's combat, exactly)

Mirror `_combat_damage_step` and `_deal_combat_damage` with the state-based check between steps:

1. **First-strike step**, if any attacker or blocker has first strike or double strike: each attacker of those deals damage (unblocked: to its defender; blocked: `_trample_assignment`'s rule with trample, else the even split among its blockers still alive, in declaration order; none alive and no trample: nothing); each such blocker deals its power to its attacker. Damage from a deathtouch source marks up to toughness. Lifelink gains its controller the damage dealt. Damage to a planeswalker lowers its loyalty.
2. **State-based check**: a creature with toughness 0 or less dies; one with damage at least its toughness dies unless indestructible; a planeswalker at 0 loyalty dies; a player at 0 life or less has lost.
3. **Regular step**: the creatures with neither first strike nor double strike, plus the double strikers still alive (`_get_regular_damage_creatures` and `_combat_damage_step`'s `all_regular`), by the same rules; then the check again.

Keep the order exact where it changes a number: an attacker's damage is assigned among its blockers in declaration order, and the even split's remainder goes to the first.

### Step 3. The differential test (`tests/ai/mtg/test_combat_differential.py`)

1. **The pool.** Synthetic creatures built in the test with `_creature`'s method: power 0-6, toughness 1-6, damage marked 0 to toughness-1 on some, keyword sets drawn from `KEYWORDS`. And the served creatures whose combat the model can see: a served creature joins the pool only if, alone, its attack into a vanilla 2/2 and its block of a vanilla 2/2 resolve in the engine as `resolve` says. List the ones left out, with why (Hired Claw's attack trigger deals 1, for one), for MTG-11's `plans.py`.
2. **The positions.** A seeded generator (`random.Random(seed)`, seeds 0 to 199 at least): each side 0-6 creatures from the pool, life 1-20, a planeswalker for the defender in some; an attack drawn among the assignments `_can_attack` allows (defender: the player or the planeswalker); blocks drawn among the assignments `check_blocks` accepts whole.
3. **The check**, per position: build it in a real `Game`, declare through the combat manager, run both damage steps with the engine's state-based check between them, then compare with `resolve(snapshot_of(game, attacker), attacks, blocks)`: dead creatures, damage on survivors, life, loyalty. Equal on every position. Also equal: the set of attackers the snapshot says can attack and `_get_legal_attackers`; whether each block pair the model allows is one `_block_refusal` takes; whether the model calls a whole assignment legal and `check_blocks` refuses nothing.
4. A position that differs is a defect of the model: fix the model, never drop the position. A difference you trace to an engine bug is reported, and the position stays, marked `xfail(strict=True)` with the reason, until the engine's owner fixes it.

### Step 4. The block solver (`best_blocks`)

PLAN §1.6: enumerate assignments of up to 6 attackers and 6 blockers, with dominated blocks pruned; block to kill, to stop lethal, or where the score gains; never chump while out of lethal range.

1. Candidates are the assignments `check_blocks` would accept (the model's legality, which step 3 proves equal), including double blocks and no blocks.
2. Prune: a blocker that can neither kill nor survive its attacker and is not needed to stop lethal is not assigned to it; equal units (same stats and keywords) are interchangeable, so only one ordering of them is tried.
3. Score each by `score(resolve(...), defender)`; take the best; ties to the assignment that blocks fewer, then the earlier in the snapshot's order (never a raw id order).
4. Over 6 attackers or 6 blockers, solve the 6 most dangerous attackers against the 6 most valuable blockers and leave the rest unblocked; report how often that happened.

### Step 5. The attack chooser (`best_attack`)

1. Try each subset of the attackers that can attack (at most 2^8; past 8, the 8 with the most power, the rest held), each attacker at the player or, when the defender controls a planeswalker, also at it, up to 4,096 assignments in a stable order.
2. For each, the defender's reply is `best_blocks`; score the result for the attacker.
3. **Crack-back**: from that result, the defender's next attack with its surviving untapped creatures (those that did not block are untapped; a blocker is untapped too) into the attacker's creatures that stay untapped (those that did not attack, or attacked with vigilance), the attacker blocking by `best_blocks`. Subtract its loss. No further turn.
4. Ties to the attack that sends fewer creatures, then the earlier in order.

### Step 6. The default score

`score(outcome, seat) -> float`: a win (the opponent at 0 life or less) is +`WIN`, a loss −`WIN` (`WIN` as the planner's, 1e9, `src/ai/core/planner.py:78`); otherwise the value of the seat's surviving creatures minus the opponent's, plus a life term that is small far from lethal and steep near it (the race-clock idea of `mtg.md` §2, "General lines": who is the beatdown is set by the clocks). Write its form and why in the docstring. MTG-11 passes its own evaluation instead; the solver takes any `score`.

### Step 7. The puzzles (`tests/ai/mtg/test_combat_puzzles.py`)

Fifteen snapshots, each with the expected `best_blocks` or `best_attack` answer (or the answers it must avoid), a sentence of why, and its source. One answer must be right under any sensible score: no position where two answers are close. Suggested, from the notes and the rules:

1. At 18 life, a 5/5 attacks; your only creature is a 1/2: no block (`mtg.md:58`, "Chump-block only to stay out of lethal range").
2. At 4 life, a 5/5 attacks; your 1/2 chumps (the same line, the other side).
3. At 4 life against a 1/2, a 2/2 and a 5/5 with one 6/7: block the 5/5 (`mtg.play.md:262-265`).
4. Your 3/3 against their untapped 1/1: attack (`mtg.md:57`).
5. Your 1/1 against their untapped 1/1 first striker: do not attack (`mtg.md:38`).
6. Their 1/1 deathtouch blocks: your 5/5 does not attack into it when 5 damage does not decide the game (`mtg.md:59`, deathtouch).
7. Your 2/2 first striker blocks their 2/2 and survives (`mtg.md:59`, first strike).
8. Their 5/5 trampler against your 1/1 and 3/3 at 5 life: double block to stop lethal (`mtg.md:59`, trample).
9. Two 2/2s double-block a 3/3 attacker and kill it, losing one.
10. A menace attacker: no lone block is proposed (CR 702.110b, `check_blocks`).
11. Their flyer attacks: your ground creatures do not block, your reach creature does (CR 702.9b).
12. Your only untapped creature stays home when their counter-attack would be lethal (PLAN §1.10's "keep the one blocker back when the opponent's clock is faster").
13. Your vigilance attacker attacks and still blocks the crack-back.
14. An indestructible attacker attacks into any blocker.
15. An attack on your planeswalker: block to save it when the trade is even (CR 506.2, MTG-19).

Then the three `puzzles.yaml` combat positions, through `build` and `snapshot_of`: `mtg-blocks-the-lynx-at-four-life` (block the Lynx with the Regent), `mtg-attacks-when-free` (the Lynx attacks), `mtg-no-chump-out-of-lethal` (no block). Normalize the solver's answer to the loader's `declare_blockers`/`declare_attackers` pattern and check `expect` and `avoid` as `tests/ai/mtg/test_puzzles.py` reads them.

### Step 8. Time

Measure `best_blocks` and `best_attack` on the differential's positions and on worst cases (6 attackers against 6 blockers; 8 attackers with a planeswalker), p50 and p95, with the machine's load average. PLAN §1.4: a Hard decision other than a whole turn under 1 s at p95. A miss is reported with the numbers; do not shrink the enumeration to meet it without saying so.

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; give the command and the last lines of its output.

1. **The differential**: `python3 -m pytest -q -p no:cacheprovider tests/ai/mtg/test_combat_differential.py` passes on at least 200 positions; give the count, the pool (synthetic and served, and the served creatures left out), and step 0's table filled in at your head.
2. **The puzzles**: `tests/ai/mtg/test_combat_puzzles.py -rA` shows all 15 and the three yaml positions passed.
3. **Time**: step 8's numbers.
4. **Nothing else moves**: `tests/ai/mtg`, `tests/test_mtg_combat_rules.py` and `tests/test_mtg_engine_rules*.py` pass as at the base.
5. `ruff check --select F` on your new files prints nothing; `python3 -c "import src.ai.mtg.combat"` exits 0 with no `src/ai/mtg/__init__.py`.
6. **suite_diff** (PLAN §2.1) against the base files the run's prompt names: the only differences are your new test ids, all passed (a strict xfail of step 3.4 counts as itself and is named). `scripts/ci_quick.sh --base <wave-5 base> mtg` should not escalate (no shared path): show it, or show suite_diff.

## What must not change

Every file but yours; every test outcome; the engine's combat; the recordings (this unit changes none, and records none).

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names: wave 4 merged on `hd-bots`, `ce560a848`, where this brief's line numbers were read. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. Never stop a process by pattern.
- **Bugs.** An engine bug you find is reported with a probe, not fixed (the engine is not yours this wave).
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run and a Mac run only with a Mac run.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output.
- Step 0's table, at the base and at your head.
- As built: the types and the four functions' signatures; the rules of `resolve`, each engine departure from the Comprehensive Rules named; the pruning rules; the crack-back model; the default score's form.
- The differential's pool, the served creatures left out and why, and any engine bug found (with its probe).
- The 15 puzzles: each one's answer and source, and the three yaml positions' results.
- Step 8's times with the load average; how often step 4.4's cut applied.
- Every test id added, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
