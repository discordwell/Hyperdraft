# MC-4 report: Minecraft blocks fairly, takes several attackers in one declaration, refuses with its reason, and gives a mob one number

Branch `hd-w4/MC-4`, base `360f486bf9d7b959676b83b138be66c6ae843623` (code = `hd-bots` `aeefe21f6`).
`$S` below is this unit's scratch folder (`hd/w4/MC-4` in the run's scratch folder). The scratch scripts named here are not committed.

## What a player or caller sees now

| | At the base | Now |
|---|---|---|
| Declaring attacks | One mob per request: Attack, then a column, sent at once | Each ready mob's Attack button waits for a column, then reads "Col n"; clicking a picked mob removes it. One "Attack N" button beside End Turn sends every pick in one `MC_DECLARE_ATTACKERS`, in pick order |
| One blocker against several declarations in a turn | It blocks each one | A mob blocks at most once a turn; after it blocks it is not in `legal_blockers` until the next turn starts |
| A declaration naming one mob that cannot attack | That mob dropped, the rest attack, answer ok | Refused whole: `(False, "Spider is not ready")`. Nothing taps, no attack trigger fires |
| A block answer with one illegal pair | The pair dropped, the rest resolve | Refused whole: `(False, "Only Aerial or Reach can block Ghast")`. The combat still waits and the person is asked again |
| The block prompt's list | Every untapped mob of yours when `legal_blockers` is empty | Exactly the server's `legal_blockers` |
| What a blocker deals back | `get_power` (a night Zombie attacks for 3, blocks for 2) | Its ATK (`_mob_attack_power`), the number on its tile; the block option reads that number |
| A person's turn | Ended after 200 moves, refused ones counted | Ends on End Turn, the prompt's timeout or game over. After 200 taken moves every move but End Turn answers "Move limit reached: end the turn" |
| `mc.avatar_attack` with no column | Hit the named object anywhere, or the avatar | `(False, "Pick a column to attack")`, action unspent |
| Rules sheet and Ultra prompt | "block each attacker with one untapped mob"; "attack with 1 more power" | Say a mob blocks once a turn, attacks go in one declaration, and power counts attacking or blocking |

On the real path (`$S/probe_server.py`: a match made by the match route, every move through `session.handle_action`, as the client's request does), at the head (`$S/probe_server.head.txt`):

```
A. Zombie + a sick Creeper in one request: (False, 'Creeper is not ready') | Zombie tapped: False
B. Zombie + Spider in one request: (True, 'Combat resolved') | attackers: ['Zombie', 'Spider'] | bot blocks: [('Snow Golem', 'Zombie')]
   blocked this turn: ['Snow Golem']
C. a second declaration: (True, 'Combat resolved') | Snow Golem among its legal blockers: False
D. avatar attack with no column: (False, 'Pick a column to attack') | avatar action used: False
E. end turn: (True, 'Turn ended')
   the bot attacks with: ['Snow Golem', 'Ghast'] | legal blockers: ['Creeper', 'Wolf Pack']
F. Wolf Pack on the Ghast: (False, 'Only Aerial or Reach can block Ghast') | phase: declare_blockers | asked again: True | life: 20
G. no blocks: (True, 'Combat resolved') | life 20 -> 14
```

The same probe with the engine change reversed (`$S/probe_server.base.txt`): A answers `(True, 'Combat resolved')` with the Zombie tapped (the sick Creeper dropped); B takes only the Spider (the Zombie is tapped) and the Golem blocks it; the Golem is then gone from the bot's attackers, which says it also blocked A's Zombie (2 + 2 damage on its 4 HP; A's blocks were not printed, so that part is read from its death); F answers `(True, 'Combat resolved')` with the Wolf Pack block dropped, and G answers `(False, 'No blocks are being declared')`.

## Commits (in order)

1. `442b5a0bc3fa2eb721140545b6ee6096f6ea973d` step 1: fix(minecraft): a mob blocks once a turn; a declaration or block answer is taken whole or refused with its reason
2. `9a54b80b93feb8bd376bb06049886c8d91bbc5da` step 2: fix(minecraft): a person's turn ends only on End Turn, and a refused block is asked again
3. `3fbc95268e48bb2b81549597c054d34ad195901a` step 3: fix(minecraft): a blocker deals its ATK, the same number it attacks with
4. `502b62a5702b348603cbd3d1a879e1c486bed339` step 4: fix(minecraft): the engine refuses an avatar attack that names no column
5. `4a16d196793bf55fe69ebc4e1a24a1ff621fb5c5` step 5: feat(minecraft-client): pick several attackers and send them in one declaration; block from the server's list
6. `79fd3ec0f5ddb758691f6bbcae6abcc54d59156a` step 6: docs(minecraft): the rules sheet and the Ultra prompt say how blocking and declarations work now
7. `05c66855d3ef6f1e1a1dd4f2b72433311ac14fd0` step 5 (tests): test(minecraft-client): the attack tests check that a column click sends nothing
8. `a1feac8a48a4c24a7ac798aec83289a5f74720a9` steps 1 and 3 (docstring): docs(minecraft): resolve_combat's docstring says a card dealt lethal damage leaves at once
9. The commit that adds this report (this file only).

## Files changed (lines added / removed, against the base)

| File | + | − |
|---|---|---|
| `src/engine/minecraft.py` | 129 | 36 |
| `src/engine/minecraft_turn.py` | 30 | 22 |
| `tests/test_minecraft_fair_blocking.py` (new) | 281 | 0 |
| `tests/test_minecraft_tcg.py` | 9 | 4 |
| `tests/test_minecraft_interceptors.py` | 1 | 1 |
| `tests/test_minecraft_regressions.py` | 1 | 1 |
| `frontend/src/hooks/useMinecraftGame.ts` | 11 | 6 |
| `frontend/src/hooks/useMinecraftGame.test.ts` | 18 | 0 |
| `frontend/src/components/game/MCGameBoard.tsx` | 64 | 16 |
| `frontend/src/components/game/MCGameBoard.test.tsx` | 108 | 1 |
| `frontend/src/data/rulesSheets/minecraft.md` | 2 | 2 |
| `prompts/ultra_ai/minecraft.md` | 5 | 5 |
| `docs/draft-door/wave-4/reports/MC-4.md` (this report) | new | 0 |

`MCGameView.tsx` and its test needed no change: the view passes the hook's `attack` straight to `onAttack`, and the test's mock is a `vi.fn()`. `puzzles.yaml`, `modes/mc.py`, `src/ai/**`, `src/cards/**`, the spectator and replay views, `tests/server/**` and `tests/fixtures/**` are unchanged (`git diff --stat` over them at the head prints nothing).

## The rules as built

Docstrings at the head, quoted.

`declare_attackers`:

```
Declare ``player_id``'s attacks: any number of their mobs, in one declaration.

- Each entry names a mob (``attacker_id``) and the column it attacks
  (``target_column``, 0 to 2). With no column the engine picks one: the
  column whose front card is a Bed, else an empty column, else column 0.
- The declaration is taken whole or refused whole. Every attacker must be
  your mob on the battlefield, untapped and ready (``attacker_refusal``),
  and named once. The first entry that is not refuses the declaration with
  its reason: nothing taps, no attack trigger fires, and the combat is as
  it was.
- Taken: in the order named, each attacker taps and its attack trigger
  fires (an attacker an earlier trigger took off the battlefield is
  skipped). The attacks then deal damage in that order (``resolve_combat``).
- The defender blocks. With ``auto_block`` the defending seat's bot (or
  ``auto_blockers``) chooses the blocks and combat resolves now. Without
  it the combat waits at ``declare_blockers`` for ``declare_blockers``.
```

`declare_blockers`:

```
The defender's answer to the combat waiting at ``declare_blockers``:
pairs of ``attacker_id`` and ``blocker_id``; an empty list blocks nothing.

- One blocker per attacker, and a blocker blocks one attacker.
- A blocker is the defender's untapped mob that has not blocked this turn
  (``blocker_refusal``); a summoning-sick mob may block. Only an Aerial or
  Reach mob blocks an Aerial attacker (``can_block``).
- The answer is taken whole or refused whole. The first illegal pair
  refuses it with its reason, nothing changes, and the combat still waits
  at ``declare_blockers`` for another answer.
- Taken: the combat resolves (``resolve_combat``).
```

`resolve_combat`:

```
Deal a declaration's combat damage. ``block_map`` is
``{attacker_id: blocker_id}``, already legal.

- The attacks deal damage one at a time, in the order declared. An
  attacker no longer on the battlefield deals nothing. A card dealt
  lethal damage leaves at once.
- Blocked: the blocker's block trigger fires, then the attacker deals its
  ATK to the blocker, at most the blocker's remaining HP; the rest carries
  on to the attacker's column target. Unless the attacker has Ranged, the
  blocker deals its ATK back (``_mob_attack_power``: night, pack and lord
  bonuses count, as they do when it attacks). Each blocker is recorded in
  ``turn_data["mc_blocked_this_turn"]``, so it cannot block again until
  the next turn starts. Blocking does not tap.
- Unblocked: the attacker deals its ATK to its column's front card as of
  now, or to the defender's avatar when the column is empty, so a front
  card killed by an earlier attacker lets a later one reach the card
  behind. Siege then destroys a Block at the front of that column.
- Avatar deaths are checked once, after every attack, so a Bed and the
  avatar killed in one declaration give no respawn.
```

`_mob_attack_power` (name kept; `modes/mc.py` sends it as `mode_state.attack`): "The mob's ATK now, which is what it deals in combat, attacking or blocking: its power (pumps included), +1 for a Hostile mob at night, its own dynamic bonus (Pack, Raid, Trial, Voyage) and the lord bonuses of its controller's other cards on the battlefield."

Every refusal reason this unit adds, each under 8 words besides the card name, each with a test in `tests/test_minecraft_fair_blocking.py`:

| Reason | The case |
|---|---|
| `Not your mob` | An attacker or blocker that is missing, not the seat's, not on the battlefield, or not a mob (`attacker_refusal`, `blocker_refusal`) |
| `<name> is exhausted` | An attacker or blocker that is tapped or `mc_exhausted` (the Worker's word) |
| `<name> is not ready` | An attacker that is summoning sick without Haste (the Worker's word) |
| `<name> is declared twice` | One mob named twice in one declaration |
| `That mob is not attacking` | A block pair whose attacker is not in this combat |
| `<attacker> can have only one blocker` | An attacker named in two pairs |
| `<name> already blocked this turn` | A blocker that blocked earlier this turn |
| `<blocker> can block only one attacker` | A blocker named in two pairs |
| `Only Aerial or Reach can block <attacker>` | A blocker without Aerial or Reach on an Aerial attacker |
| `Move limit reached: end the turn` | Any move but End Turn after `MAX_MOVES_PER_TURN` (200) taken moves in a person's turn |
| `Pick a column to attack` | `avatar_attack` without a column 0 to 2 (MC-3's wording, now in the engine) |

Unchanged: `No legal attackers` (an empty declaration, or every attacker removed by an earlier attack trigger), `Not your turn`, `No defender`, `No blocks are being declared`, `You are not the defending player`.

Rule 4 (one ATK, attacking or blocking) was decided on the brief's evidence from the cards' text: every bonus is printed as an ATK or P/T change with no "when attacking" (Zombie "+1 ATK at Night.", Wolf Pack "+1 ATK for each other Worker you control.", Pillager Patrol "Other Raiders you control gain +1 ATK.", Stalker's Den "+1/+0"), and a pump stored as a power change (Blaze, Elder Guardian) already counted on defense. I changed no rule beyond the brief's five.

## Where "blocked this turn" lives (for MC-11's `facts`)

`state.turn_data["mc_blocked_this_turn"]`: a list of object ids. `resolve_combat` appends each blocker it applies; `reset_for_turn` sets it to `[]` at every turn's start (the Minecraft turn never clears `turn_data` itself). `blocker_refusal` reads it with `.get(...) or ()`, so a state that never ran `reset_for_turn` (a puzzle position, a test) has no blocks recorded. It is not sent to the client (`client_fields` does not read `turn_data`); the client learns it only through `minecraft_combat.legal_blockers`.

## Proofs

Each run from the worktree root with `PYTHONPATH=.` unless it says `frontend/`.

### 1. Each regression test fails at the base and passes at the head

Python, at the head with everything committed: `git diff 360f486bf..HEAD -- src/engine/minecraft.py src/engine/minecraft_turn.py | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_fair_blocking.py "tests/test_minecraft_tcg.py::test_minecraft_aerial_attacker_cannot_be_blocked_by_ground" --tb=line`, then `git checkout -- src/engine/minecraft.py src/engine/minecraft_turn.py`; `git status --short` then printed nothing. (Run at `05c66855d`; the later commit changes a docstring only.)

Base (engine reversed), each failure on its own line and for its own reason (the words in parentheses are mine, not pytest's):

```
tests/test_minecraft_fair_blocking.py:74: AssertionError: assert '70aadbff' not in ['70aadbff']        (the Golem is still a legal blocker)
tests/test_minecraft_fair_blocking.py:92: AssertionError: assert 3 == 1                                (the bot's Golem blocked both Zombies)
tests/test_minecraft_fair_blocking.py:100: AssertionError: assert (True, 'Awaiting blockers') == (False, 'Spider is not ready')
tests/test_minecraft_fair_blocking.py:114: AssertionError: assert (True, 'Combat resolved') == (False, 'Only... block Ghast')
tests/test_minecraft_fair_blocking.py:134: assert (True, 'Awaiting blockers') == (False, "Stev...is exhausted")
tests/test_minecraft_fair_blocking.py:175: AssertionError: assert 200 == 203                           (asked 200 times)
tests/test_minecraft_fair_blocking.py:183: AttributeError: <module 'src.engine.minecraft_turn' ...> has no attribute 'MAX_MOVES_PER_TURN'
tests/test_minecraft_fair_blocking.py:221: assert 1 == 2                                               (the block prompt asked once)
tests/test_minecraft_fair_blocking.py:247: assert 2 == 3                                               (night Zombie dealt 2 back)
tests/test_minecraft_fair_blocking.py:253: assert 3 == 5                                               (Wolf Pack dealt 3 back)
tests/test_minecraft_fair_blocking.py:259: assert 3 == 4                                               (Piglin Raider dealt 3 back)
tests/test_minecraft_fair_blocking.py:276: AssertionError: assert (True, 'Avata...imestamp=30)]) == (False, 'Pick...o attack', [])
tests/test_minecraft_tcg.py:957: AssertionError: assert (True, 'Combat resolved') == (False, 'Only... block Ghast')
13 failed, 1 passed in 1.08s
```

The test that patches `MAX_MOVES_PER_TURN` fails at the base on the missing name, as expected. The one that passes at the base is `test_a_ranged_attacker_still_takes_nothing_back`, a guard on a rule that must not change.

Head: `14 passed in 0.93s`.

Client, the same with `frontend/src/hooks/useMinecraftGame.ts frontend/src/components/game/MCGameBoard.tsx frontend/src/pages/MCGameView.tsx` reversed, then `NODE_PATH=$PWD/node_modules npx vitest run --config $S/vitest.mc4.config.mts src/hooks/useMinecraftGame.test.ts src/components/game/MCGameBoard.test.tsx src/pages/MCGameView.test.tsx` from `frontend/`, then `git checkout --` the three files (`git status --short` printed nothing). Base:

```
 FAIL  useMinecraftGame > sends every attacker in one declaration, in the order given
AssertionError: expected [ { attacker_id: [ …(2) ], …(1) } ] to deeply equal [ { attacker_id: 'a', …(1) }, …(1) ]
 FAIL  MCGameBoard numbers > shows what a mob hits for, not its printed power
TestingLibraryElementError: Unable to find an element with the title: Deals 5 in combat.
 FAIL  MCGameBoard attacks > sends every picked attacker in one declaration, in pick order
AssertionError: expected "spy" to not be called at all, but actually been called 1 times
 FAIL  MCGameBoard attacks > removes a picked mob when its button is clicked
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name "Col 2"
 FAIL  MCGameBoard attacks > clears the picks when the turn passes
TestingLibraryElementError: Unable to find an element with the title: Send 1 attacker.
 FAIL  MCGameBoard block prompt > offers no mob when the server lists none
AssertionError: expected [ '', 'a' ] to deeply equal [ '' ]
 FAIL  MCGameBoard block prompt > reads a blocker by its ATK, the number it deals back
 Test Files  2 failed | 1 passed (3)
      Tests  7 failed | 29 passed (36)
```

Head: `Test Files  3 passed (3)`, `Tests  36 passed (36)`. The hd-bots `node_modules/.vite` folder kept its times (`deps` Dec 12 20:23:37, `vitest` Dec 12 16:51:32).

### 2. Tests

The step-0 command at the head: `422 passed`. Every one of the 409 ids collected at the base checkout passes at the head (`comm` of the two id lists: no base id missing); the 13 new ids are the `tests/test_minecraft_fair_blocking.py` ids above. The `[minecraft]` recording test passes.

### 3. Bot play

`PYTHONHASHSEED=0 PYTHONPATH=. python3 $S/bot_digest.py <out>`:

- After step 1: `24 games, 540 turns, 9563 events`, `cmp` with the base digest: identical.
- After step 2: the same, identical.
- After step 4: identical to the step-3 digest. With step 3's source change reversed on top of step 4 (`git show 3fbc95268 -- src/engine/minecraft.py | git apply -R`, restored after): `24 games, 540 turns, 9563 events`, identical to the base. So steps 1, 2 and 4 together leave bot play as it was.
- After step 3: `24 games, 538 turns, 9280 events`, byte-identical to the prototype's digest (`cmp` with `hd/w4/_plan/mc4/digest.proto.jsonl`). `python3 $S/first_diff.py $S/digest.base.jsonl $S/digest.step3.jsonl` (identical to `first_diff.proto.txt`):

```
game 1000: first difference at event 343
   base: ["DAMAGE", "Allay Courier", {"target": "#19", "amount": 1, "source": "#10", "is_combat": true}]
   head: ["DAMAGE", "Allay Courier", {"target": "#19", "amount": 2, "source": "#10", "is_combat": true}]
game 1007: first difference at event 154
   base: ["DAMAGE", "Echo Warden", {"target": "#19", "amount": 6, "source": "#10", "is_combat": true}]
   head: ["DAMAGE", "Echo Warden", {"target": "#19", "amount": 7, "source": "#10", "is_combat": true}]
game 1009: first difference at event 171
   base: ["DAMAGE", "Chorus Dragon", {"target": "#38", "amount": 7, "source": "#31", "is_combat": true}]
   head: ["DAMAGE", "Chorus Dragon", {"target": "#38", "amount": 12, "source": "#31", "is_combat": true}]
game 1010: first difference at event 98
   base: ["DAMAGE", "End Scout", {"target": "#24", "amount": 2, "source": "#4", "is_combat": true}]
   head: ["DAMAGE", "End Scout", {"target": "#24", "amount": 3, "source": "#4", "is_combat": true}]
game 1011: first difference at event 282
   base: ["DAMAGE", "Dragon Herald", {"target": "#34", "amount": 4, "source": "#40", "is_combat": true}]
   head: ["DAMAGE", "Dragon Herald", {"target": "#34", "amount": 5, "source": "#40", "is_combat": true}]
game 1012: first difference at event 477
   base: ["DAMAGE", "Wolf Pack", {"target": "#47", "amount": 3, "source": "#51", "is_combat": true}]
   head: ["DAMAGE", "Wolf Pack", {"target": "#47", "amount": 6, "source": "#51", "is_combat": true}]
game 1016: first difference at event 129
   base: ["DAMAGE", "Sculk Stalker", {"target": "#29", "amount": 4, "source": "#13", "is_combat": true}]
   head: ["DAMAGE", "Sculk Stalker", {"target": "#29", "amount": 5, "source": "#13", "is_combat": true}]
game 1019: first difference at event 218
   base: ["MC_DECLARE_BLOCKERS", null, {"player": "#1", "blockers": [{"attacker_id": "#11", "blocker_id": "#5"}, {"attacker_id": "#10", "blocker_id": "#38"}]}]
   head: ["MC_DECLARE_BLOCKERS", null, {"player": "#1", "blockers": [{"attacker_id": "#11", "blocker_id": "#38"}, {"attacker_id": "#10", "blocker_id": "#5"}]}]
game 1020: first difference at event 377
   base: ["MC_DECLARE_BLOCKERS", null, {"player": "#1", "blockers": [{"attacker_id": "#34", "blocker_id": "#55"}, {"attacker_id": "#35", "blocker_id": "#7"}]}]
   head: ["MC_DECLARE_BLOCKERS", null, {"player": "#1", "blockers": [{"attacker_id": "#34", "blocker_id": "#55"}, {"attacker_id": "#35", "blocker_id": "#53"}]}]
game 1022: first difference at event 71
   base: ["DAMAGE", "Ender Sovereign", {"target": "#4", "amount": 7, "source": "#14", "is_combat": true}]
   head: ["DAMAGE", "Ender Sovereign", {"target": "#4", "amount": 8, "source": "#14", "is_combat": true}]
14 of 24 games identical
```

`$S/check_first_diff.py` checks each of the 10: for the 8 `DAMAGE` ones, the source and target are a blocker and its attacker in the last `MC_DECLARE_BLOCKERS` before it, `is_combat` is true, the amount rose and nothing else in the payload changed; the 2 others are `MC_DECLARE_BLOCKERS` with other pairs (`auto_blockers` now sees each blocker's ATK). Output: `{'blocker DAMAGE rose': 8, 'other block pairs': 2} ALL OK`.

### 4. Searches

```
$ git grep -n "avatar_attack(" HEAD -- src tests scripts
HEAD:scripts/play/mc_wet_test.py:385:def cmd_avatar_attack(args) -> None:
HEAD:scripts/play/mc_wet_test.py:391:    ok, msg, _evs = mc.avatar_attack(game, actor_id, target_column=column)
HEAD:src/ai/minecraft_adapter.py:284:            ok, _msg, evs = mc.avatar_attack(game, player_id, target_column=column)
HEAD:src/engine/minecraft.py:485:def avatar_attack(
HEAD:src/engine/minecraft_turn.py:224:                return mc.avatar_attack(game, player_id, target_column=action.get("target_column"))
HEAD:tests/ai/minecraft/puzzle_setup.py:26:  ``avatar_attack(target_column=...)``; the avatar action is spent. An attack's ``targets``
HEAD:tests/ai/minecraft/puzzle_setup.py:442:        return mc.avatar_attack(game, pid, target_column=action["target_column"])
HEAD:tests/test_minecraft_client_state.py:73:    ok, msg, _ = mc.avatar_attack(game, attacker.id, target_column=0)
HEAD:tests/test_minecraft_fair_blocking.py:276:    assert mc.avatar_attack(game, a.id, target_column=None) == (False, "Pick a column to attack", [])
HEAD:tests/test_minecraft_fair_blocking.py:277:    assert mc.avatar_attack(game, a.id, target_column=3) == (False, "Pick a column to attack", [])
HEAD:tests/test_minecraft_fair_blocking.py:280:    assert mc.avatar_attack(game, a.id, target_column=0)[:2] == (True, "Avatar attacked")
HEAD:tests/test_minecraft_interceptors.py:1297:    assert mc.avatar_attack(game, p1.id, target_column=0)[0]
HEAD:tests/test_minecraft_regressions.py:49:    ok, msg, _ = mc.avatar_attack(game, attacker.id, target_column=0)
$ git grep -n "range(200)" HEAD -- src/engine/minecraft_turn.py
(no output, exit 1)
$ git grep -n "no attack bonus\|attack with 1 more power" HEAD -- frontend/src prompts
(no output, exit 1)
$ git grep -n "avatar_attack(.*target_id" HEAD -- .claude .codex scripts prompts src frontend/src tests
(no output, exit 1)
$ python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py
3 passed in 1.06s
```

Every call passes `target_column`. Before deleting `target_id` I grepped `git grep -n "avatar_attack" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`: no caller passed it.

### 5. Lint

`ruff check --select F src/engine/minecraft.py src/engine/minecraft_turn.py tests/test_minecraft_fair_blocking.py`: `All checks passed!` (the base: `All checks passed!` on the two engine files).

### 6. Imports and the client build

`python3 -c "import src.server.main"`: exit 0. From `frontend/`: `npx tsc --noEmit`: exit 0 (so `SpectatorGameBody.tsx` and `ReplayView.tsx` compile against the board's props: both keep `canBlockMob`, and their `() => void` noop fits the new `onAttack`). `npx tsc && npx vite build --config $S/vite.mc4.config.mts --outDir $S/dist --emptyOutDir`: exit 0, `✓ built in 1.49s`.

### 7. suite_diff

Made on the Linux suite box by the coordinator's `hd/remote_suite.sh` from the committed head `a1feac8a48a4c24a7ac798aec83289a5f74720a9` (`$S/after.head`), against the wave's base files (`hd/base4/base.xml`, `hd/base4/base_direct.txt`):

```
$ SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> $S after
pytest exit 1
direct files 17
$ python3 <scratch>/hd/base4/suite_diff.py <scratch>/hd/base4/base.xml $S/after.xml --direct <scratch>/hd/base4/base_direct.txt $S/after_direct.txt
CHANGED  tests.test_scp_actions::test_fork_is_independent_and_cheap: passed -> failure
NEW      tests.test_minecraft_fair_blocking::test_200_refused_moves_do_not_end_a_persons_turn: passed
NEW      tests.test_minecraft_fair_blocking::test_a_block_answer_with_one_illegal_pair_is_refused_with_its_reason: passed
NEW      tests.test_minecraft_fair_blocking::test_a_declaration_with_one_illegal_attacker_is_refused_with_its_reason: passed
NEW      tests.test_minecraft_fair_blocking::test_a_night_zombie_blocks_with_its_night_atk: passed
NEW      tests.test_minecraft_fair_blocking::test_a_raider_blocks_with_its_lords_bonus: passed
NEW      tests.test_minecraft_fair_blocking::test_a_ranged_attacker_still_takes_nothing_back: passed
NEW      tests.test_minecraft_fair_blocking::test_an_avatar_attack_with_no_column_is_refused_and_spends_nothing: passed
NEW      tests.test_minecraft_fair_blocking::test_at_the_move_limit_a_person_is_told_and_the_turn_goes_on: passed
NEW      tests.test_minecraft_fair_blocking::test_every_other_refusal_names_its_reason: passed
NEW      tests.test_minecraft_fair_blocking::test_one_snow_golem_cannot_block_two_declarations_in_a_turn: passed
NEW      tests.test_minecraft_fair_blocking::test_the_block_prompt_asks_again_after_a_refused_block: passed
NEW      tests.test_minecraft_fair_blocking::test_the_bots_block_choice_blocks_once_a_turn: passed
NEW      tests.test_minecraft_fair_blocking::test_wolf_pack_blocks_with_its_pack_bonus: passed
16243 base ids, 16256 after, 14 differences
```

pytest's last line: base `253 failed, 15612 passed, 216 skipped, 162 xfailed`; head `254 failed, 15624 passed, 216 skipped, 162 xfailed`. The 17 direct-run files exit as at the base (`diff` of the two direct files: no output).

The 13 `NEW` ids are this unit's, all passed. The rewritten Ghast test and the two avatar tests keep their ids and pass at both ends.

`tests/test_scp_actions.py::test_fork_is_independent_and_cheap` is flaky and does not count. It is a timing bound: the median SCP fork at turn 8 must be at most 15 ms, and on the box it took 16.6 ms (`{4: 15.67, 8: 16.61, 12: 16.47}`). That run took 819 s, against 718 s for my first run and 470 s for the base run. The first run was made at `05c66855d`, which differs from the head only by the 13-line docstring edit in `minecraft.py`, and there it passed with only the 13 new ids differing (`$S/suite_run1/`). Rerun on this machine, twice at the base checkout and twice at the head (`$S/rerun_scp_fork.txt`):

```
base run 1: SCP fork ms (median of 5): {4: 3.21, 8: 3.46, 12: 3.28}   1 passed
base run 2: SCP fork ms (median of 5): {4: 3.51, 8: 3.53, 12: 3.59}   1 passed
head run 1: SCP fork ms (median of 5): {4: 4.16, 8: 3.6, 12: 4.07}    1 passed
head run 2: SCP fork ms (median of 5): {4: 3.66, 8: 3.87, 12: 4.04}   1 passed
```

The test imports nothing of Minecraft. `tests/ai/core/test_bench.py::test_the_same_run_twice_gives_the_same_json_but_for_timing` did not differ.

### The recording, on this machine

`python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py`: at the base checkout (`hd-bots` at `360f486bf`) `14 passed in 29.28s`; at the head `14 passed in 29.19s`. `tests/test_build_yard.py` reads none of this unit's files, so it was not run.

## Step 0, at the base

1. The step-0 test set: `409 passed in 56.58s` (`$S/step0_tests.base.txt`).
2. `$S/probe_blocks.py` at the base printed exactly the brief's lines (`$S/probe_blocks.base.txt`, `diff` with the brief's file: no output):
   ```
   1. declaration 1: (True, 'Awaiting blockers') | block: (True, 'Combat resolved')
      declaration 2: (True, 'Awaiting blockers') | golem a legal blocker: True | block: (True, 'Combat resolved') | golem blocked spider: True
   1b. auto_block: golem blocked first: True | blocked second: True
   2. one sick attacker: (True, 'Awaiting blockers') | attackers taken: ['Zombie']
   3. ground blocker on Ghast + legal block: (True, 'Combat resolved') | wolf damage: 0 | golem damage: 2 | D life: 15
   4. night Zombie: printed 2 | attacks for 3 | deals back as a blocker 2
      Wolf Pack with two Workers: printed 3 | attacks for 5 | deals back as a blocker 3
   5. asked 200 times; last answer (False, 'Worker is not ready') | avatar mine taken: False
   ```
   The same probe at the head (`$S/probe_blocks_any.py`, which only reads `minecraft_combat` with `.get` so line 2's refusal prints; `$S/probe_blocks.head.txt`):
   ```
   1. declaration 1: (True, 'Awaiting blockers') | block: (True, 'Combat resolved')
      declaration 2: (True, 'Awaiting blockers') | golem a legal blocker: False | block: (False, 'Snow Golem already blocked this turn') | golem blocked spider: False
   1b. auto_block: golem blocked first: True | blocked second: False
   2. one sick attacker: (False, 'Spider is not ready') | attackers taken: []
   3. ground blocker on Ghast + legal block: (False, 'Only Aerial or Reach can block Ghast') | wolf damage: 0 | golem damage: 0 | D life: 20
   4. night Zombie: printed 2 | attacks for 3 | deals back as a blocker 3
      Wolf Pack with two Workers: printed 3 | attacks for 5 | deals back as a blocker 5
   5. asked 203 times; last answer (True, 'Turn ended') | avatar mine taken: True
   ```
3. The bot digest, twice: `24 games, 540 turns, 9563 events` both times, `cmp` identical, and identical to the brief writer's run.
4. The Minecraft recording: `$S/minecraft.base.json` (66 points).
5. `ruff check --select F src/engine/minecraft.py src/engine/minecraft_turn.py`: `All checks passed!`
6. `git grep -n "avatar_attack(" HEAD -- src tests scripts .claude prompts`: `mc_wet_test.py:391`, `minecraft_adapter.py:284`, `minecraft_turn.py:216`, `puzzle_setup.py:442` and `test_minecraft_client_state.py:73` pass `target_column`; `test_minecraft_interceptors.py:1297` and `test_minecraft_regressions.py:49` pass none (step 4 gives them `target_column=0`).

## Tests added, rewritten, deleted; outcomes changed

Added (`tests/test_minecraft_fair_blocking.py`, 13 ids, all new, all pass at the head; 12 fail at the base, see proof 1):

- `test_one_snow_golem_cannot_block_two_declarations_in_a_turn` (the plan's engine test)
- `test_the_bots_block_choice_blocks_once_a_turn`
- `test_a_declaration_with_one_illegal_attacker_is_refused_with_its_reason`
- `test_a_block_answer_with_one_illegal_pair_is_refused_with_its_reason` (the plan's regression test)
- `test_every_other_refusal_names_its_reason`
- `test_200_refused_moves_do_not_end_a_persons_turn` (the plan's regression test)
- `test_at_the_move_limit_a_person_is_told_and_the_turn_goes_on`
- `test_the_block_prompt_asks_again_after_a_refused_block`
- `test_a_night_zombie_blocks_with_its_night_atk`
- `test_wolf_pack_blocks_with_its_pack_bonus`
- `test_a_raider_blocks_with_its_lords_bonus`
- `test_a_ranged_attacker_still_takes_nothing_back` (a guard on what must not change: passes at both ends)
- `test_an_avatar_attack_with_no_column_is_refused_and_spends_nothing`

Vitest, added: `useMinecraftGame > sends every attacker in one declaration, in the order given`; `MCGameBoard attacks > sends every picked attacker in one declaration, in pick order`, `> removes a picked mob when its button is clicked`, `> clears the picks when the turn passes`; `MCGameBoard block prompt > offers no mob when the server lists none`, `> offers exactly the server's legal blockers` (passes at both ends: with a non-empty list the base filtered too), `> reads a blocker by its ATK, the number it deals back`.

Rewritten under their own ids:

- `tests/test_minecraft_tcg.py::test_minecraft_aerial_attacker_cannot_be_blocked_by_ground`: it pinned the silent drop ("Block was discarded"). Now the Wolf Pack block is refused with "Only Aerial or Reach can block Ghast", the combat still waits, and an empty answer lets the Ghast through for 5 (`p2.life == 15`). Passes at the head; fails at the base (proof 1).
- `tests/test_minecraft_regressions.py` (`_avatar_hit`, line 49) and `tests/test_minecraft_interceptors.py::test_card_enchanting_table_play_raises_equipped_weapon` (line 1297): one call each now passes `target_column=0`. Both pass at both ends.
- `MCGameBoard numbers > shows what a mob hits for, not its printed power` (MC-3's): looks for the title "Deals 5 in combat".

Deleted: none.

Outcomes changed: none but the 13 new ids and one flaky timing test, `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` (proof 7).

Recording differences: none. `$S/minecraft.head.json` is byte-identical to `$S/minecraft.base.json` (`cmp`), and `tests/server/test_client_state_snapshots.py` passes at the base checkout and at the head on this machine (`14 passed` both). The recorded human never attacks and never blocks, so neither the one-block rule nor the blocker's ATK reaches it.

Puzzle positions: none moved; `tests/ai/minecraft/puzzles.yaml` is unchanged, and every test under `tests/ai/minecraft` passes at the head.

## Design calls made in building, each reversible

- The send button's title reads "Send 1 attacker" for one pick and "Send N attackers" otherwise (the brief: "Send N attackers").
- A picked mob that can no longer attack (it mined, or left the battlefield) drops out of the picks and the count, as the Worker list drops a tapped Worker; so the board never sends a declaration it knows the engine refuses.
- The turn passing also clears a pending avatar-attack column pick, beside the mob picks.
- In `declare_attackers`' second pass only "off the battlefield" is re-checked (the brief's case). The first pass already ran every check on an unchanged state, so this keeps today's query count on the bot path (proof 3).

## What the brief asked that I did not do

Nothing. Every step and proof was done as written.

## Breaks met that belong to other units

- (MC-11, wave 8, placed by the wave-4 checker; still holds, read at the head) `execute_action` declares a person's attack with `auto_block=True` (`minecraft_turn.py:229`, the default in `declare_attackers`), so when the defender is an Ultra seat or a second person the bot's `choose_blockers` picks that seat's blocks and it is never asked. A reading, not run. Not a Draft-door case today.
- (MC-12) The legacy bot's `chump_anything` preset pairs blockers without `can_block` (`minecraft_adapter.py:622-637`), so it can block an Aerial attacker with a ground mob, and `resolve_combat` takes it (`resolve_combat` trusts its `block_map`; only `declare_blockers` checks). It now draws from `legal_blockers`, so it does obey the once-a-turn rule. The served bot uses `balanced`, which goes through `auto_blockers`.
- (MC-13) `modes/mc.py`'s `client_fields` docstring says `attack` is what a mob hits for "when it attacks". It now also deals that much when it blocks.
- (MC-11) The port's `facts` should carry who blocked this turn: `state.turn_data["mc_blocked_this_turn"]` (above).
- (MC-9) The legal-actions module can list attacks and blocks with `attacker_refusal` and `blocker_refusal`; a declaration is legal only whole.
