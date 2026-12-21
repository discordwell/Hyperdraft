# HS-5 report: the opponent's secrets stay hidden, each weapon sits on its hero, and each seat's class and hero power show

Unit HS-5, wave 3, branch `hd-w3/HS-5`, base `7851c1f6f986837a3fc74d52d7ca87354c597205` (its code equals `hd-bots` at `2851400b8`). Written 2026-12-13.

## What a player and a caller see now

- **The opponent's secrets are a count by its hero.** The server sends a secret only to its controller. The other seat and a spectator get no name, id or rules text for it, only `mode_state.seats[<id>].secrets`. The board draws one `?` icon per secret by that hero, with the tooltip "2 secrets". At the base the human and a spectator received the bot's Explosive Trap by name, id and text, and the board drew it as a minion tile.
- **The player's own secrets** are icons by their own hero. Hover shows the card in the detail panel, and right-click pins it.
- **A weapon sits on its hero**, for both seats, whenever the seat holds one: a weapon card, or a durability with no card (Rogue's Dagger Mastery). The attack and durability come from `PlayerData` and have the tooltips "Weapon attack" and "Weapon durability". Hover and right-click on a weapon with a card show that card. At the base the opponent's Fiery War Axe was also a tile in its minion row, and a 0-attack weapon was hidden.
- **A row holds only minions** (`MINION` or `CREATURE`). A weapon or a secret is never offered as an attack target or counted as a Taunt wall.
- **Each seat's class shows** under its name ("Mage"), with the hero's name on hover. The opponent's hero power shows its cost, with "Fireblast (hero power, costs 2): Deal 1 damage." on hover. It is not a button and fires nothing.
- **The armor badge and the health number** have tooltips ("Armor", "Health").
- **Rematch** posts the state's `match_config`: the same variant, hero class, difficulty and decks. A deck or class that the original request left to the server is dealt again at random. A state with no `match_config` posts the old request.
- **A caller** (`GameStateResponse` in Hearthstone): `mode_state = {"seats": {<player id>: {"hero_name", "hero_class", "secrets", "weapon_id"}}}` for every seat and every viewer. `battlefield` holds no secret except the viewer's own. No other field changed.

## Commits, in order

```
b453e0e3a45bdb6c7306f55fe8e84b6b48c6f6b7 step 2  fix(hs): send each viewer only its own secrets, and each seat's hero, class, secret count and weapon
6bf47327abbd8cff1dfc07a9b3bbaa04e30b29c4 step 3  fix(hs-client): rows hold only minions; secrets, weapon, class and hero power at each hero
d66d5dcb4c0715091e001b3d3e31d837f92b7d5e step 4  fix(hs-client): Rematch replays the match that was made
5ae8475c218414dec6c91562f171e5f8736a5b48 step 5  docs(hs-prompt): the Ultra prompt reads the class and secrets where the state now sends them
f608bd18ed19d64d514f8717f4ac97211b35777a step 3  fix(hs-client): the opponent's hero power tooltip reads "<name> (hero power, costs N): <text>"
```

The step-1 tests went in with their steps: the server tests with step 2, the board tests with step 3, the Rematch test with step 4. Each was run failing before its change (below). The commit that adds this report comes after these.

## Files changed (added / removed)

| File | + | − |
|---|---|---|
| `src/server/modes/hs.py` | 43 | 0 |
| `tests/test_hearthstone_client_state.py` (new) | 114 | 0 |
| `frontend/src/components/game/HSModeState.ts` (new) | 43 | 0 |
| `frontend/src/components/game/HSGameBoard.tsx` | 27 | 9 |
| `frontend/src/components/game/HSHeroPortrait.tsx` | 99 | 13 |
| `frontend/src/components/game/HSGameBoard.test.tsx` (new) | 202 | 0 |
| `frontend/src/hooks/useHSGame.ts` | 5 | 5 |
| `frontend/src/pages/HSGameView.tsx` | 5 | 3 |
| `frontend/src/pages/HSGameView.test.tsx` | 15 | 0 |
| `prompts/ultra_ai/hearthstone.md` | 3 | 3 |
| `docs/draft-door/wave-3/reports/HS-5.md` (new) | this file | 0 |

`useHSGame.ts`: only `myMinions`, `opponentMinions` and the comment over `getAttackableTargets` changed. `HSGameView.tsx`: only `handleRematch` and its comment.

## The `mode_state` shape, as built

`HearthstoneModeAdapter.client_fields` (`src/server/modes/hs.py`) returns `battlefield` and `mode_state`. The class is the hero object's one subtype (`make_hero`). `weapon_id` is the seat's `WEAPON` object on the battlefield, or `None`. `secrets` counts the seat's `SECRET` objects on the battlefield. The example is the probe match: the bot (Jaina, Mage) set Explosive Trap and equipped Fiery War Axe. Command: `PYTHONPATH=. python3 <scratch>/probe_mode_state.py`.

```
ids: human 025408ce bot 477740d1 trap cf3acaa0 axe d6f8c769
human battlefield: ['Fiery War Axe']
human mode_state: {"seats": {"025408ce": {"hero_name": "Garrosh Hellscream", "hero_class": "Warrior", "secrets": 0, "weapon_id": null}, "477740d1": {"hero_name": "Jaina Proudmoore", "hero_class": "Mage", "secrets": 1, "weapon_id": "d6f8c769"}}}
bot battlefield: ['Explosive Trap', 'Fiery War Axe']
bot mode_state: {"seats": {"025408ce": {"hero_name": "Garrosh Hellscream", "hero_class": "Warrior", "secrets": 0, "weapon_id": null}, "477740d1": {"hero_name": "Jaina Proudmoore", "hero_class": "Mage", "secrets": 1, "weapon_id": "d6f8c769"}}}
spectator battlefield: ['Fiery War Axe']
spectator mode_state: {"seats": {"025408ce": {"hero_name": "Garrosh Hellscream", "hero_class": "Warrior", "secrets": 0, "weapon_id": null}, "477740d1": {"hero_name": "Jaina Proudmoore", "hero_class": "Mage", "secrets": 1, "weapon_id": "d6f8c769"}}}
```

`mode_state` is the same for every viewer. Only `battlefield` depends on the viewer.

## The opponent portrait's words at rest

Counted with `countWords` from `frontend/src/test/wordsAtRest.ts`, over the opponent section of `HSGameBoard`. The fixture is a Mage opponent with 2 armor, a Fiery War Axe, 2 secrets and Fireblast. The count is from a scratch vitest file, run with the client source reversed to the base and again at the head.

- Base: 4 words, `AI Opponent Deck: Hand:`.
- Head: 5 words, `AI Opponent Mage Deck: Hand:`. The one added word is the class. The secret icons (`?`), the weapon's numbers and the hero power's cost contain no letter, so they are not words.

## Proofs

All runs are from the unit's worktree root with `PYTHONPATH=.`. Vitest runs from `frontend/` through a scratch config that imports `frontend/vitest.config.ts` and sets only `root` and `cacheDir` (a scratch folder), with `--maxWorkers=2 --minWorkers=1`. `frontend/node_modules` is a link to hd-bots' packages and is not committed.

0. **Step 0, at the base.** The planner's probe (`probe_client_state.py`):
   ```
   human battlefield: [('Explosive Trap', True, ['SECRET'], None, None), ('Fiery War Axe', True, ['WEAPON'], 3, 2)]
   human  secret name in JSON: True secret id in JSON: True secret text in JSON: True
   spectator  secret name in JSON: True secret id in JSON: True secret text in JSON: True
   hero name in human's JSON: False
   mode_state: {}
   ```
   `npx vitest run --config <scratch>/vitest.hs5.config.ts src/pages/HSGameView.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx`: `Test Files 3 passed (3)`, `Tests 16 passed (16)`.

1. **The server tests fail at the base and pass at the head.** First `git diff 7851c1f6f..HEAD -- src/server/modes/hs.py | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_client_state.py --tb=line`, then `git checkout -- src/server/modes/hs.py`. `git status --short` printed nothing after the restore.
   - Base:
     ```
     tests/test_hearthstone_client_state.py:45: AssertionError: assert not ['Explosive Trap', 'Freezing Trap']
     tests/test_hearthstone_client_state.py:34: KeyError: 'seats'   (x3: fired secret, hero and class, weapon)
     4 failed in 1.31s
     ```
   - Head: `4 passed in 1.33s`.

2. **The client tests fail at the base and pass at the head.** First `git diff 7851c1f6f..HEAD -- frontend/src/components/game frontend/src/hooks/useHSGame.ts frontend/src/pages/HSGameView.tsx ':!*.test.tsx' | git apply -R`, which leaves the test files in place. Then `npx vitest run --config <scratch>/vitest.hs5.config.ts src/components/game/HSGameBoard.test.tsx src/pages/HSGameView.test.tsx`, then `git checkout --` the same paths. The status was clean after. These runs are at `f608bd18e`.
   - Base: `Tests 7 failed | 6 passed (13)`. The failures are tests 5-10 and 12:
     ```
     × holds only minions in the rows            Error: expect(element).not.toBeInTheDocument()   (the axe is a button tile)
     × one icon per secret                        Unable to find ... role "group" and name "2 secrets"
     × each weapon at its hero                    Unable to find an element with the title: Weapon attack.
     × the opponent's class and hero power        Unable to find an element with the text: Mage.
     × names the armor badge                      Unable to find an element with the title: Armor.
     × only minions and hero as targets           expected [ 'h-bot', 'm-croc', 'w-axe' ] to deeply equal [ 'h-bot', 'm-croc' ]
     × Rematch replays the match that was made    expected { mode: 'human_vs_bot', …(4) } to deeply equal { mode: 'human_vs_bot', …(11) }
     ```
     Test 11 (the state with no `mode_state`) and the 5 existing `HSGameView` tests passed.
   - Head: `Test Files 2 passed (2)`, `Tests 13 passed (13)`.

3. **The pages that render the board.**
   - `npx vitest run --config <scratch>/vitest.hs5.config.ts src/pages/HSGameView.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx src/components/game`: `Test Files 10 passed (10)`, `Tests 62 passed (62)`.
   - `npx tsc --noEmit`: exit 0, no output.
   - `npm run build -- --config <scratch>/vite.hs5.config.ts --outDir <scratch>/dist --emptyOutDir`: `✓ built in 1.86s`, exit 0.
   - `ls -laTR hd-bots/frontend/node_modules/.vite` before the first run and after the last build: `diff` printed nothing, so the mtimes were kept.

4. **The server and Hearthstone tests.**
   - `python3 -m pytest -q -p no:cacheprovider tests/server/test_game_log.py tests/server/test_client_state_fixes.py tests/server/test_mode_loop.py tests/server/test_match_config.py tests/test_hearthstone_client_state.py`: `29 passed in 2.62s`.
   - `scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 --plan hearthstone` printed `domain: hearthstone` and `frontend: vitest and build`. Its frontend step was not run from this worktree.
   - The pytest command it printed ran with `--junitxml` at the base (`hs.py` reversed as in proof 1) and at the head. Base: `4 failed, 5457 passed, 3 xfailed`. Head: `5461 passed, 3 xfailed`. Comparing the XML gave 5464 ids at both, and only the 4 new ids differ (failed -> passed).

5. **The server imports.** `python3 -c "import src.server.main"`: exit 0.

6. **No secret in any viewer's state.** The step-0 probe at the head:
   ```
   human battlefield: [('Fiery War Axe', True, ['WEAPON'], 3, 2)]
   human  secret name in JSON: False secret id in JSON: False secret text in JSON: False
   spectator  secret name in JSON: False secret id in JSON: False secret text in JSON: False
   bot battlefield: [('Explosive Trap', True, ['SECRET'], None, None), ('Fiery War Axe', True, ['WEAPON'], 3, 2)]
   bot  secret name in JSON: True secret id in JSON: True secret text in JSON: True
   hero name in human's JSON: True
   mode_state: {'seats': {... 'hero_name': 'Garrosh Hellscream', 'hero_class': 'Warrior' ...  'hero_name': 'Jaina Proudmoore', 'hero_class': 'Mage', 'secrets': 1, 'weapon_id': '0c54b56a'}}}
   ```
   The log check: test 1 searches the whole JSON, `game_log` included, for each secret's id, name and rules text, for the human and for a spectator. Neither the state nor the log names an opponent's secret.

7. **The recording.** `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.head.json` exited 0. The whole recording was compared field by field with `tests/fixtures/client_state/hearthstone.json.gz` (`load_fixture`):
   ```
   differences: 50
       50  .snapshots[].state.mode_state      ("<missing>" -> the seats map)
   battlefield types across the fixture: {'MINION': 190}
   50 {"seats": {"#2": {"hero_class": "Warlock", "hero_name": "Gul'dan", "secrets": 0, "weapon_id": null}, "#5": {"hero_class": "Rogue", "hero_name": "Valeera Sanguinar", "secrets": 0, "weapon_id": null}}}
   ```
   Each of the 50 snapshots gains `mode_state`, and nothing else differs. The cause is the new `client_fields`, which sends `mode_state` to every viewer. The recorded game has only minions on its battlefield, so `battlefield` is unchanged. Nothing was re-recorded, `--write` was not run, and no fixture was committed.

8. **suite_diff** at `f608bd18ed19d64d514f8717f4ac97211b35777a`, made with the run's `run_suite.py` and `suite_diff.py` against `base3`:
   ```
   250 failed, 14460 passed, 205 skipped, 163 xfailed, 51 warnings in 455.51s
   CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[hearthstone]: passed -> failure
   NEW      tests.test_hearthstone_client_state::test_a_fired_secret_is_revealed_and_leaves_the_count: passed
   NEW      tests.test_hearthstone_client_state::test_an_opponents_secrets_reach_no_other_viewer: passed
   NEW      tests.test_hearthstone_client_state::test_each_seat_names_its_hero_and_class: passed
   NEW      tests.test_hearthstone_client_state::test_each_weapon_is_named_on_its_seat: passed
   15074 base ids, 15078 after, 5 differences
   ```
   - The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` printed nothing).
   - Each differing id was run twice more at each commit. At hd-bots (`7851c1f6f`), `[hearthstone]` passed twice. At the head it failed twice, at `snapshot 0 (decision, human viewer) differs at .state.mode_state: unexpected in actual`. The 4 new ids passed twice at the head.
   - No differing id is flaky.

## Test ids added, deleted or changed

- Added (server): the 4 ids in `tests/test_hearthstone_client_state.py`, all passing. Each fails at the base (proof 1).
- Added (client): 7 vitest tests in `frontend/src/components/game/HSGameBoard.test.tsx` (tests 5-11) and 1 in `frontend/src/pages/HSGameView.test.tsx` (test 12). Tests 5-10 and 12 fail at the base. Test 11 is a guard and passes at both.
- Deleted: none.
- Changed on purpose: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]`, passed -> failed. Every Hearthstone snapshot now carries `mode_state` (proof 7). The wave's integration re-records it.

## Choices made

- **Test 10 drives the real hook.** The board test renders `HSGameBoard` with the props `useHSGame` gives, as `HSGameView` does, with the socket stubbed. So `getAttackableTargets` is the shipped one, and the test checks both the hook's list and what a click does.
- **Secret icons come only from the count.** A state with no `mode_state` (an old replay or feed) draws no secret icons, as test 11 asks. The viewer's own secret cards fill the first icons of its own count. A spectator sees every seat's secrets as plain icons, because it is sent no secret card.
- **Tooltips are `title` attributes.** The kit's `KeywordTip` links to the game's wiki glossary, which Hearthstone does not have yet (HS-10 moves the board onto the kit).
- **The rows are `role="region"`,** named "Opponent's minions" and "Your minions". These names are not visible text and add no words at rest.
- **The opponent's hero power wording** changed once after the first full suite run ("Armor Up!." read badly). The suite and the client proofs above were run again at `f608bd18e`.

## Not done

Nothing in the brief is left undone.

## Breaks met that belong to another unit

- `useHSGame.canUseHeroPower` reads `hero_power_cost || 2`, so a 0-cost hero power would count as 2 (HS-8, the client's play rules). The own hero-power button in `HSHeroPortrait` shows the same `|| 2`. I left it, because no served hero power costs 0.
