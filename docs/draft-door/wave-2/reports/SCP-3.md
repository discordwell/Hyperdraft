# SCP-3 report: SCP rules API, the run as decisions, the RNG on the state

Branch `hd-w2/SCP-3`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`.

## What a caller sees now

- `scp_actions.start`, `decision`, `legal_actions` and `apply` drive a whole SCP game one decision at a time, with no turn-manager loop and no callback. The decision kinds are `main`, `rez`, `break`, `neutralize` and `discard`.
- `legal_actions` lists every action of the seat that decides. It also lists the actions that seat cannot take now, each with the engine's reason. `apply` refuses anything else, gives a reason and changes nothing.
- A state with `rng_seed` set draws every random choice from `state._rng`. A state without it reads the global `random` as before.
- Contain refuses a second contain and a freed anomaly. Advance refuses a freed anomaly. Both give the reason "Anomaly is not in a cell". The server calls these verbs, so players get this fix at once.
- Nothing else a player meets changes. The server, the legacy bot and the tournament play exactly the games they played before. The 48 legacy digests are identical, and the `[scp]` recording passes unchanged.

## Commits

1. `a5e22cf30bb6080275fb5e9c112585c76554bfa1` feat(scp): draw every SCP random choice from game_rng(state)
2. `81d933a2f46be9a388fa3387e46f552243342949` fix(scp): advance and contain only an anomaly that sits in a cell
3. `54e03312fe105b917a36b91f304857f950c42d32` refactor(scp): make the run resumable and infiltrate one driver of it
4. `33172625bb64a63816e7a9b712af35d169003511` refactor(scp): split run_turn into begin_turn and finish_turn
5. `cb246d5d24b9c1bb96aceb4233c32738b0917488` feat(scp): rules API: decision, legal_actions, apply, start, state_facts
6. `c0a19d086715390ec8441a36df8e994ed5aacc74` test(scp): the rules API, decision by decision, with property, replay and fork tests
7. this report

## Files changed (added / removed lines)

| File | + | - |
|---|---|---|
| `src/engine/scp.py` | 235 | 66 |
| `src/engine/scp_actions.py` (new) | 393 | 0 |
| `src/engine/scp_turn.py` | 22 | 9 |
| `tests/test_scp_actions.py` (new) | 664 | 0 |
| `docs/draft-door/wave-2/reports/SCP-3.md` (this file) | new | 0 |

## Proofs

### 1. Legacy digests

`legacy_digests.py` is a scratch script. It is not committed and never imports `scp_actions`. It plays the 24 pairings with seeds 1 and 2, the way `scp_tournament.py:35-63` does. After each `run_turn` it hashes four things, all renumbered: the zones (as card names), the `scp_state` records, every object's `scp_*` attributes and the event type names. I ran it at the base before any edit, and again after each step.

```
$ PYTHONPATH=. PYTHONHASHSEED=0 python3 legacy_digests.py | grep ' seed=' > legacy.after.txt
$ diff legacy.base.txt legacy.after.txt; echo $?
0
$ wc -l < legacy.base.txt
48
```

The same 48 lines came out under `PYTHONHASHSEED=7`. `stop_census.py` counted the stops these 48 games meet in the new run code: 28 rez stops (19 rezzed, 9 declined), 13 break stops and 1 neutralize stop. So the parity check exercises the resumable run itself, not only the old code paths.

`legacy.base.txt`:

```
SCP_site19_containment vs SCP_black_queen_cell seed=1 turns=20 reason=liberation 45459800357158e3327547f23a4dd06c64bdcb0eb4c2b37b3cefc5c45a9107a2
SCP_site19_containment vs SCP_black_queen_cell seed=2 turns=14 reason=liberation 72a53cbb3eb0feb3fa47ed566b0b96a108790124679ba95adaf67f0c7cd8de76
SCP_site19_containment vs SCP_containment_breach seed=1 turns=27 reason=containment 8f5eeda1d3b101bf9833363e6accedbcaecb2d2dff288eb818d09fb1192e9f34
SCP_site19_containment vs SCP_containment_breach seed=2 turns=14 reason=total_breach 3967527d5c92b3714e73e127704b560ca76501e49d2638f00dfb35ac7d897dff
SCP_site19_containment vs SCP_black_lodge_cell seed=1 turns=14 reason=liberation 4e432e6f5845b407b1de7f7aa472234c3a7b5c4e9d3d8470ee684543cf82cdb3
SCP_site19_containment vs SCP_black_lodge_cell seed=2 turns=17 reason=containment e237488bddbe73b29c854ecd4cf0f8bb0e8d709c8b75c8d315b41efbb6246de8
SCP_site19_containment vs SCP_discordwell_gambit seed=1 turns=11 reason=containment 2e3b552f94a8e641e303e522e81ee403569d927311bef5dbbffd8dafc9be792b
SCP_site19_containment vs SCP_discordwell_gambit seed=2 turns=10 reason=liberation b4a8b8ee95d0c1944586bec0263b9ef4d6197675ed2c27b3133bfd78cdfa3a23
SCP_blackfile_bait vs SCP_black_queen_cell seed=1 turns=40 reason=liberation 67cd95f5be5404df545da10292f4623a3e23a86c3f42adf23e65a94adc6e6c00
SCP_blackfile_bait vs SCP_black_queen_cell seed=2 turns=6 reason=burnout d277b162b4a539b86bd20786892bb1ddf029ff3fde6575d1ff20203a66cc68bd
SCP_blackfile_bait vs SCP_containment_breach seed=1 turns=6 reason=burnout 0726e71dbd81bb15e807c9380a9e4066f11ad2db50518edc474136172e04d865
SCP_blackfile_bait vs SCP_containment_breach seed=2 turns=15 reason=burnout b0c3e72172f0fecc116fb165aa34d081e3f21a21e9df1a56091987f6c7baf316
SCP_blackfile_bait vs SCP_black_lodge_cell seed=1 turns=28 reason=liberation a34bc128fdbac1ba4908feb4d05b0b134614043f96648756ad68519962ced21e
SCP_blackfile_bait vs SCP_black_lodge_cell seed=2 turns=24 reason=foundation_collapse 854ae2e8573e32667e11820cf33c14113f060d3ef5515d5dd45351e785ecdf92
SCP_blackfile_bait vs SCP_discordwell_gambit seed=1 turns=6 reason=burnout 19d5d77e97902f15ef44ea12b3e631fba38e305f380356ace4562a86af0b20ac
SCP_blackfile_bait vs SCP_discordwell_gambit seed=2 turns=16 reason=liberation 1898cdac1f133739782e3d0fdd5b6b81f29d30c8b03f83c4bb52a6f7a496b960
SCP_recontainment vs SCP_black_queen_cell seed=1 turns=12 reason=liberation 404a6c3bc1dffb3451b2608a35127aeec4c75c956ba040e9b3623fbfcada4228
SCP_recontainment vs SCP_black_queen_cell seed=2 turns=16 reason=liberation 13c047b427a6ef205eb76bc55eaed92a1d4a9ec53d108b4ff61f513b8e7e8819
SCP_recontainment vs SCP_containment_breach seed=1 turns=13 reason=containment 216acccbed100870735df91445700b47cfa645bab4a2597eb9a76ce85e30aec4
SCP_recontainment vs SCP_containment_breach seed=2 turns=12 reason=total_breach 73a1594d4065fcf7af41b83911385f5906905d18d7c7f0f7f2260830baf5df23
SCP_recontainment vs SCP_black_lodge_cell seed=1 turns=14 reason=liberation 27d141ed99faace4e935429830ca1500fc43c478cca00b98e4524899c54f2cf6
SCP_recontainment vs SCP_black_lodge_cell seed=2 turns=13 reason=containment 2e2bc9fe3176f36b3a4f115d97d03e5e791bf3457a86e554b932ab09ea20eede
SCP_recontainment vs SCP_discordwell_gambit seed=1 turns=12 reason=liberation bbd5bebb66cba6d6245cc5271adcb1c4fdf02aa8b5dd268ef2adec779409f78e
SCP_recontainment vs SCP_discordwell_gambit seed=2 turns=15 reason=containment 5898e8d16608430dd0cbbf743b0106cddc2ba4bd93e0ba7bd16512a837fd1443
SCP_sentry_aggro vs SCP_black_queen_cell seed=1 turns=35 reason=containment 9cfc08dca7337d2d698b1bbbb80f54b2c214e2f07299e9b24cec1a0e2cbfb182
SCP_sentry_aggro vs SCP_black_queen_cell seed=2 turns=22 reason=liberation 819b66ab9e3362a760628d837d34178e4063d5651cacbb4b81ee538e2d10a2ce
SCP_sentry_aggro vs SCP_containment_breach seed=1 turns=27 reason=containment 5e34da5ab26123bf0b8b0b0e37c850f1945abe63632fc22a988ff3ffaf012a02
SCP_sentry_aggro vs SCP_containment_breach seed=2 turns=20 reason=total_breach 80b181ae7e345f5876469454bfd055489d97dde271f44f43f718607289b5ff89
SCP_sentry_aggro vs SCP_black_lodge_cell seed=1 turns=10 reason=liberation 5465adc1b68de77978c235b41800c627cc0da389ae568577d758d454ed8a463f
SCP_sentry_aggro vs SCP_black_lodge_cell seed=2 turns=16 reason=liberation f1f39859fd0959f78b9955156b5eaf19ebdb906d03cdcc7898a03575c540d1b0
SCP_sentry_aggro vs SCP_discordwell_gambit seed=1 turns=14 reason=liberation 4e4dbe7778f109239da6e75bdd8d11e1c3b67a09b76ff8e90403eb04208b8d6d
SCP_sentry_aggro vs SCP_discordwell_gambit seed=2 turns=18 reason=liberation b33be7f57613ecb14a714b5e3d978444e7a7c4f15d8c18fbcc27a4c7bae8023c
SCP_dr_light vs SCP_black_queen_cell seed=1 turns=22 reason=liberation ede23f1d8f8881948ce8ee3405fbd021475f2366d6b8716c031d131c882f1a3b
SCP_dr_light vs SCP_black_queen_cell seed=2 turns=14 reason=liberation cf81fda0eb6c693bfb377e28b1f682a29c6b8cdfb91b106d3e11bf053a0e9264
SCP_dr_light vs SCP_containment_breach seed=1 turns=17 reason=containment 4a2ca76ea1e8ba44a7d71dc3d9f49bc437f35bdeff2a2fa268706a1142300527
SCP_dr_light vs SCP_containment_breach seed=2 turns=14 reason=total_breach 9612e34e867cf773397b784524d7fad4ec8ff12055329734a488461fa0cae85a
SCP_dr_light vs SCP_black_lodge_cell seed=1 turns=20 reason=liberation f3db0d5a38efaa1007137bbad3634623ae010deaecf43653a5b016f4d763c538
SCP_dr_light vs SCP_black_lodge_cell seed=2 turns=20 reason=liberation 61c693941eb9db15e021ab91e35fdc75746deddcc11afd2143d9960f21c45a4a
SCP_dr_light vs SCP_discordwell_gambit seed=1 turns=31 reason=containment e3f7040d6473000d5ca2b9210786369a5c1794ab7c9110b05c22b501f24201a2
SCP_dr_light vs SCP_discordwell_gambit seed=2 turns=18 reason=liberation 8688ab7d41e4722eded58b7180ef02b7b11f42df9e4a926bb33c6dfc7aa46b47
SCP_blacksite_interrogation vs SCP_black_queen_cell seed=1 turns=15 reason=burnout d3a7ff9cc0d711e6b136bd533da11d43f6ec600c4404e275b4d4825de7e5e9a2
SCP_blacksite_interrogation vs SCP_black_queen_cell seed=2 turns=10 reason=liberation f2b1da28fa7ac15ce01ab55ee53e2622d700ae9c6eaea0e222094181686fa92e
SCP_blacksite_interrogation vs SCP_containment_breach seed=1 turns=15 reason=burnout 778de5d2ddc55ff3df542e3a5bbbe30fb1909282fc86825184e7826542197238
SCP_blacksite_interrogation vs SCP_containment_breach seed=2 turns=12 reason=liberation 7b8543aa7c2c3ed5ebab474a6a8f4b9a11933c447d7742f8af6c33685f40c281
SCP_blacksite_interrogation vs SCP_black_lodge_cell seed=1 turns=11 reason=burnout 87292c8f3bc80e25c90e8d42bacfba493d2247183f3291ab8eb2c90bb00fb00a
SCP_blacksite_interrogation vs SCP_black_lodge_cell seed=2 turns=12 reason=liberation 8e0a76df144342fd5b3c64a665cf09fa2296d59ec77153c1d7e36c0e01bbcff4
SCP_blacksite_interrogation vs SCP_discordwell_gambit seed=1 turns=13 reason=burnout 714d777fdb83cd427a3e254101f569af04867320a1258250d89de03402851a8d
SCP_blacksite_interrogation vs SCP_discordwell_gambit seed=2 turns=16 reason=liberation d002240f1b99904da079412b9d3fe882dac01f96dad0e9e93cb3616079365f22
```

### 2. `tests/test_scp_actions.py`

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_actions.py -s
SCP property: 8 games, 446 decision points, 4311 enabled actions applied to forks, 10157 refusals, 35.6 s
  enabled met: {'activate': 113, 'advance': 175, 'break': 1, 'contain': 15, 'decline': 8, 'discard': 113, 'draw': 348, 'end_turn': 419, 'gain': 348, 'infiltrate': 859, 'neutralize': 2, 'play': 1903, 'rez': 7}
  refused met: {'activate': 869, 'advance': 1016, 'break': 390, 'contain': 1168, 'decline': 394, 'discard': 890, 'draw': 517, 'end_turn': 446, 'gain': 517, 'infiltrate': 1129, 'neutralize': 809, 'play': 1622, 'rez': 390}
replay: 997 decisions over 10 games
SCP fork ms (median of 5): {4: 3.58, 8: 3.54, 12: 3.28}
26 passed in 40.62s
```

A second run under another hash seed gave the same counts.

**2.1 Regressions, failing at the base.** The three regression tests import `scp_actions`, which needs names that later commits add to `scp.py`. The brief's literal form reverses the whole `scp.py` diff, so it stops at collection:

```
$ git diff 8ced7db79..HEAD -- src/engine/scp.py | git apply -R
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_actions.py -k "second_contain or freed_anomaly"
E   ImportError: cannot import name 'BREAK' from 'src.engine.scp'
1 error in 0.75s
$ git checkout -- src/engine/scp.py
```

So I reversed the fix itself instead: the source change of commit `81d933a2f`. That commit is the only change to `advance` and `contain`.

```
$ git show 81d933a2f -- src/engine/scp.py | git apply -R
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_actions.py -k "second_contain or freed_anomaly"
E       AssertionError: assert (True, '', [E...mestamp=128)]) == (False, 'Anom...n a cell', [])
E       AssertionError: assert (True, '') == (False, 'Anom...ot in a cell')
E       AssertionError: assert (True, '') == (False, 'Anom...ot in a cell')
FAILED tests/test_scp_actions.py::test_a_second_contain_is_refused - Assertio...
FAILED tests/test_scp_actions.py::test_contain_of_a_freed_anomaly_is_refused
FAILED tests/test_scp_actions.py::test_advance_of_a_freed_anomaly_is_refused
3 failed, 23 deselected in 0.72s
$ git checkout -- src/engine/scp.py && git status --short     # clean
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_actions.py -k "second_contain or freed_anomaly"
3 passed, 23 deselected in 0.66s
```

The tests also failed when I first wrote them, before the fix: `3 failed in 0.39s`. I also ran the brief's three probes at the base before any edit (`probes.py`):

- A second contain was accepted: points 2 → 4.
- A contain of a freed anomaly was accepted: points 0 → 2.
- An advance of a freed anomaly was accepted: it spent 1 Funding (50 → 49) and put heat 1 on a card in the discard.

**2.2 Each decision on a built position.**

- Rez:
  - accepted: the layer is rezzed and Funding goes 10 → 6;
  - declined: the layer passes and the anomaly is freed;
  - unaffordable (3 Funding against a rez of 4): no stop, and an `SCP_LAYER_ENCOUNTER` with `rezzed: False`.
- Break:
  - accepted: Cells go 5 → 4 and the run reaches access;
  - declined: the barrier ends the run;
  - unbreakable: no stop, and the layer fires.
- Neutralize:
  - with two breakers: the Foundation picks the newer one, which goes to the discard, and the older one stays in the rig;
  - with one: no stop, and it is trashed;
  - with none: 1 damage.
- Discard:
  - The Insurgency holds 7 cards with a limit of 5 and gets two `discard` decisions. Each chosen card goes.
  - The Foundation's `main` follows, with 4 AP and one more card in hand.
  - Site-19 Command's limit is 6: from 7 cards there is one decision.
- `end_turn` at a pending `break` stop is refused with "A run is in progress", and the digest is unchanged.

**2.3 Legacy driver parity.** The test uses three positions:

- a cell with Blast Door, MTF Response Team (rezzed) and Surveillance Grid, against Field Infiltrator and Ghost;
- HQ with Tripwire Sensor and Containment Field;
- a cell with Kill-on-Sight Order (rezzed) and Amnestic Mist, against Saboteur. This position sets `rng_seed`, because both subroutines discard at random.

On each position, one fork runs `infiltrate` with recording policies and another runs `begin_run` answered by hand. Both give the same events and the same `state_facts`. Together the positions meet 5 rez stops, 3 break stops and 1 neutralize stop, with both answers at rez and at break.

**2.4 Property.** The output above covers 8 games (every third of the 24 pairings) and 446 decision points. At every point:

- exactly one seat had a non-empty list, and it held at least one enabled action;
- each of the 4,311 enabled actions was applied to its own `fork` and accepted;
- the 10,157 refusals each left the SCP digest unchanged. They are every listed disabled action, each refused with exactly its reason, plus 20 near misses per point, taken round-robin by kind;
- every label had at most 6 words and no id.

Each of the 13 action kinds was met at least once enabled and at least once refused. The run took 35.6 s. The test prints the time and does not assert it, because a wall-clock bound fails on a loaded machine.

**2.5 Replay.** Two subprocesses use `PYTHONHASHSEED` 1 and 2 and seed the global `random` with 1 and 2. Both use `rng_seed` 500 and policy seed 7, and each plays 10 games through `apply`. Their 997 per-decision SCP digests are equal. A third subprocess with `rng_seed` 900 gives a different list.

**2.6 Fork.** The game is Sentry-Aggro against Discordwell's Gambit with `rng_seed` 8, forked at turns 4, 8 and 12.

- Stepping the fork two turns through `apply` leaves the original's SCP digest unchanged and changes the fork's.
- No object, zone, player or player record of the fork is the original's.
- A fork taken at a pending `rez` is answered in the fork. The original keeps its stop, its unrezzed layer and its digest, and its `run` dict is not the fork's.
- Fork times, median of 5: turn 4 3.58 ms, turn 8 3.54 ms, turn 12 3.28 ms. The test asserts at most 15 ms at turn 8.

**2.7 RNG.**

- The game is Site-19 Containment against Black Queen Cell, seed 4, with `rng_seed` 7. Reseeding the global `random` to 5 after setup leaves the medium-bot game identical turn by turn.
- At the base, the same reseed changed the game, with or without `rng_seed`: Containment 6 and Liberation 6 at turn 19 became Containment 8 and Liberation 0 at turn 21. `probe_rng.py` tried 41 global reseeds: 25 gave the first game and 16 the second. After step 1, with `rng_seed` 7, all 41 give one game.
- With no `rng_seed`, two games under one global seed match, and `game_rng` returns the `random` module.
- `redeal_pools` on a fork sets `state._rng`, and `game_rng` returns it.

**2.8 Imports.** An `ast` walk of `src/engine/scp_actions.py` finds imports of `dataclasses`, `typing`, `src.engine.scp` (with `REZ`, `BREAK` and `NEUTRALIZE`) and `src.engine.types`, and nothing under `src.ai` or `src.server`.

### 3. Existing SCP tests and the recordings

```
$ PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp.py tests/test_scp_cards.py tests/test_scp_selfplay.py tests/test_scp_balance.py tests/test_scp_server.py tests/server/test_client_state_snapshots.py
116 passed in 35.83s
```

The `[scp]` recording passes unchanged, so I recorded nothing and have no difference to name. The recorder sets `state.rng_seed` before the server's `setup_scp_game`, yet the recording holds. The likely reason (a guess): the recorder seeds the global `random` with the same seed just before. If nothing draws in between, `random.Random(seed)` and the seeded global stream give the same shuffle and the same later draws.

### 4. No global draw left

```
$ git grep -nE "random\.(choice|shuffle|randint|random|sample|randrange)\(" -- src/engine/scp.py src/engine/scp_turn.py src/engine/scp_actions.py; echo $?
1
```

### 5. The server imports

```
$ PYTHONPATH=. python3 -c "import src.server.main"; echo $?
0
```

### 6. suite_diff

The suite ran at `c0a19d086` with the coordinator's `run_suite.py`, and `suite_diff.py` compared it with `base2/base.xml`:

```
$ tail -1 after.pytest.log
253 failed, 12733 passed, 205 skipped, 149 xfailed, 53 warnings in 202.06s (0:03:22)
$ python3 suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
NEW      tests.test_scp_actions::<26 ids, each "passed">
13314 base ids, 13340 after, 26 differences
```

- The 26 differences are the 26 new ids in `tests/test_scp_actions.py`, and all of them passed. The base log has `253 failed, 12707 passed`.
- No existing id changed outcome, so there were no differing ids to rerun.
- The 17 direct-run files exit as they did at the base.
- `suite_diff` exits 1 only because of the new ids.

## The API as built

`src/engine/scp_actions.py` imports only `src.engine`:

```python
MAIN, DISCARD = "main", "discard"          # REZ, BREAK, NEUTRALIZE come from scp.py
DECISION_KINDS = (MAIN, REZ, BREAK, NEUTRALIZE, DISCARD)
ACTION_KINDS: dict[str, tuple[str, ...]]   # the action kinds each decision takes
MAX_LABEL_WORDS = 6

@dataclass(frozen=True)
class SCPDecision:
    seat: str
    kind: str

@dataclass(frozen=True)
class SCPAction:
    seat: str
    kind: str          # main: gain draw play advance contain activate infiltrate end_turn
                       # rez: rez decline · break: break decline · neutralize · discard
    card: Optional[str] = None
    place: Optional[tuple] = None     # ("new",) | ("cell", int) | ("central", "hq"|"research"|"archives")
    disabled_reason: Optional[str] = None
    label: str = field(default="", compare=False)
    @property
    def id(self) -> str               # "play:<card>:cell/2", "infiltrate:central/hq", "end_turn"

def start(game) -> tuple[bool, str, list[Event]]
def decision(game) -> Optional[SCPDecision]
def legal_actions(game, seat: str) -> list[SCPAction]
def apply(game, action: SCPAction) -> tuple[bool, str, list[Event]]
def state_facts(game) -> dict
```

`apply` matches an action by `(seat, id)` against `legal_actions`, so a caller's `label` and `disabled_reason` do not matter. Before the match, it refuses with "Game is over", "Game has not started" or "Not your decision". An action that is not listed gets one of these short reasons:

- the decision: "A run is in progress", "Discard down to your hand limit first", "No run decision is pending", "No discard is pending";
- the run: "Not the layer being met", "Not a breaker in the rig";
- the card or its place: "Card not in hand", "No such cell", "Cell already holds an anomaly", "No such central", "Anomalies go in cells", "This card takes no place";
- advance, contain and activate: "Not your anomaly", "Anomaly is not in a cell", "Not your installed card", "No activated ability";
- the run target: "Only the Insurgency runs", "Bad target";
- anything else: "Not a legal action".

`end_turn` sets `ending_turn`. Once the hand is within its limit, either at once or after the last `discard`, `apply` runs `tm.finish_turn(seat)`. Then, unless the game is over, it runs `tm.begin_turn(<the other seat>)`.

New in `src/engine/scp.py`:

```python
def game_rng(state)                                     # state._rng, else Random(rng_seed) stored, else the random module
def open_cell(state, player_id) -> int                  # a new empty cell's id
REZ, BREAK, NEUTRALIZE = "rez", "break", "neutralize"
NEUTRALIZE_CHOOSER = FOUNDATION
def begin_run(game, runner, target) -> tuple[bool, str, list[Event]]
def run_decision(state) -> Optional[tuple[str, str, str]]   # (seat, kind, layer id)
def answer_run(game, choice) -> list[Event]             # True/False at rez and break; an operative id at neutralize
def hand_limit(state, player_id) -> int                 # max_hand or MAX_HAND
def discard_card(game, player_id, card_id) -> list[Event]
```

`infiltrate`, `discard_to_max`, `deal_damage`, `play_card`, `advance`, `contain`, `activate_ability`, `gain_credits`, `draw_action` and `setup_scp_game` keep their signatures. `infiltrate` is now `begin_run` with each stop answered by its policies. The rez policy is asked only at a layer the Foundation can pay for. Before, it was also asked at an unaffordable layer and its answer was dropped. Both policies in the codebase are pure, so nothing they return changes. The private helpers are `_advance_run`, `_meet_rezzed`, `_end_layer`, `_runner_of_run`, `_operatives`, `_trash_operative`, `_rez_cost` and `_cell_holding`.

New on `SCPTurnManager` (`src/engine/scp_turn.py`):

```python
def begin_turn(self, player_id: Optional[str] = None) -> list[Event]
def finish_turn(self, player_id: str) -> list[Event]
```

`run_turn` is `begin_turn`, then the unchanged handler, then `finish_turn`. `_run_human_turn`, `execute_action`, `set_ai_handler` and `set_ai_player` are unchanged.

The pending state sits in the player records only while it is in use: the runner's `"run"` (`target`, `layers`, `at`, `pending`, `rezzed`, `broken`, `ended`) and the active seat's `"ending_turn"`. Neither key is in `_player_defaults`. The server's `client_fields` copies named keys only, so neither key reaches the client.

## Where this differs from the brief

- `SCPAction.label` is a field with `compare=False`, not a property. A label needs the card's name and the break cost, which the other fields do not hold. The label takes no part in equality or in the id.
- `start` returns `(ok, reason, events)`, as `apply` does, and refuses a started game with "Game already started". `decision` returns None before `start`.
- `begin_run` also refuses a run while another is in progress, with "A run is in progress". The legacy driver never meets this.
- `state_facts` also holds `active_player` and `turn_number`. `state_digest` does not read either.
- The API needed two small public helpers:
  - `scp.open_cell` opens the new cell that a layer placed `("new",)` goes into. `play_card` alone would put the layer on the last cell.
  - `scp.hand_limit` gives the hand limit. `discard_to_max` and `decision` both read it.
- `legal_actions` lists no `play` for a hand card of a kind `play_card` cannot play, because `play_card` would spend the AP before it refused. No such card is in the pool.

## Questions

- **Who picks the breaker a sentry trashes?** I set `NEUTRALIZE_CHOOSER = FOUNDATION`, as in Netrunner, where the Corp chooses the program that a subroutine trashes. Setting it to `INSURGENCY` moves the decision to the runner and changes nothing else. The legacy driver still trashes the oldest breaker.

## Open items, reproduced before the change

- A card leaves the hand at random at end of turn. Probe: a Site-19 Command hand of 7 with a limit of 6. Over 6 global seeds, `discard_to_max` removed 4 different cards. The API now makes this the `discard` decision. The server still calls `discard_to_max` until SCP-4 and SCP-5.
- Contain scored twice, contain scored a freed anomaly, and advance accepted a discarded anomaly: see 2.1.
- `state_digest` is blind to SCP state: see Breaks for other units.
- The fork cost: 3.54 ms at turn 8 (82 objects, 30 interceptors), against the brief's 4.1 ms probe and PLAN §1.3's 15 ms limit.

## Test ids added or changed in outcome

These 26 ids are new and all pass:

- `tests.test_scp_actions::test_a_second_contain_is_refused` (regression)
- `tests.test_scp_actions::test_contain_of_a_freed_anomaly_is_refused` (regression)
- `tests.test_scp_actions::test_advance_of_a_freed_anomaly_is_refused` (regression)
- `tests.test_scp_actions::test_rez_accepted_rezzes_the_layer_and_pays`
- `tests.test_scp_actions::test_rez_declined_lets_the_layer_pass`
- `tests.test_scp_actions::test_an_unaffordable_layer_passes_without_a_rez_stop`
- `tests.test_scp_actions::test_break_accepted_pays_cells_and_the_run_goes_on`
- `tests.test_scp_actions::test_break_declined_fires_the_subroutine`
- `tests.test_scp_actions::test_an_unbreakable_layer_fires_without_a_break_stop`
- `tests.test_scp_actions::test_neutralize_with_two_breakers_trashes_the_chosen_one`
- `tests.test_scp_actions::test_neutralize_with_one_breaker_trashes_it_without_a_stop`
- `tests.test_scp_actions::test_neutralize_with_no_breaker_deals_one_damage`
- `tests.test_scp_actions::test_discard_asks_for_each_card_over_the_limit_then_the_other_seat_moves`
- `tests.test_scp_actions::test_site19_command_keeps_six`
- `tests.test_scp_actions::test_end_turn_within_the_limit_passes_the_turn_at_once`
- `tests.test_scp_actions::test_end_turn_is_refused_while_a_run_is_pending`
- `tests.test_scp_actions::test_start_refuses_a_started_game`
- `tests.test_scp_actions::test_infiltrate_with_policies_equals_begin_run_answered_by_hand`
- `tests.test_scp_actions::test_property_every_listed_action_applies_and_everything_else_is_refused`
- `tests.test_scp_actions::test_one_rng_seed_replays_the_same_games_under_any_hash_seed_and_global_random`
- `tests.test_scp_actions::test_fork_is_independent_and_cheap`
- `tests.test_scp_actions::test_a_fork_at_a_pending_rez_is_answered_without_touching_the_original`
- `tests.test_scp_actions::test_with_rng_seed_the_global_random_changes_nothing`
- `tests.test_scp_actions::test_without_rng_seed_one_global_seed_still_replays`
- `tests.test_scp_actions::test_game_rng_returns_the_rng_redeal_pools_sets`
- `tests.test_scp_actions::test_the_rules_api_imports_only_the_engine`

No existing test changed outcome, and no test was deleted.

## Not done

Nothing the brief asked is left undone.

## Breaks for other units

- **For CORE-2 and SCP-6:** `src.ai.core.fork.state_digest` reads no SCP state. Probed at the base: a Gain takes credits 5 → 7 and leaves the digest equal. The digest also misses AP, heat, cells, rez state and the win counters. `scp_actions.state_facts` supplies the SCP side. An SCP digest is the sha256 of `[state_digest(game), renumber(state_facts(game), game_ids(game))]` in canonical JSON; see `scp_digest` in `tests/test_scp_actions.py`. CORE-2's SCP replay check should use it.
- **For CORE-2:** after this unit, a seeded SCP game with `state.rng_seed` set draws from `state._rng`. A result that CORE-2 records at its own head from such a game can differ after the merge. A game that seeds only the global `random` (the tournament, the server, the legacy tests) is unchanged.
- **For SCP-4 and SCP-5:** the server still calls `discard_to_max`, so a random card still leaves a player's hand (PLAN §3.1). It also still calls `infiltrate` with the bot's rez policy. Routing the server through `apply` turns both into decisions.
- **Already at the base:** `play_card` spends the AP and credits before it refuses a card of a kind it cannot play. No card in the pool reaches this path.
