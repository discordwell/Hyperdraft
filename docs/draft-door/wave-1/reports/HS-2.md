# HS-2 report: hero power, end overlay, header turn, Mirror Image Taunt

Unit HS-2, branch `hd-w1/HS-2`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Written 2026-12-12.

## What a player sees now

1. Clicking the hero power sends `HS_HERO_POWER` with `targets: []` and spends its mana. Before, the button passed its click event to `useHeroPower(targetId)`. `JSON.stringify` then threw "Converting circular structure to JSON" and no request was sent.
2. Victory and Defeat show "Rematch" and "Back to Draft". Escape goes to the Draft page, and Tab stays on the two buttons. The overlay is z-[70], above the header strip (z-30) and a pinned card panel (z-[60]). Once the game is over it is nobody's turn, so End Turn, plays and the hero power behind the overlay are disabled, and the status reads "Game over". The overlay moved from `HSGameBoard` to `HSGameView`, so spectator and replay boards no longer draw their own Victory or Defeat over the page.
3. The header crumb shows `TURN <turn_number>`. Before, it read `gameState.turn`, which the server never sends.
4. A `CREATE_TOKEN` token dict's `keywords` become keyword abilities when it has no `abilities`. `OBJECT_CREATED` already used this rule, and the two handlers now share the conversion and the keyword-state flags. Mirror Image's 0/2s have Taunt, the client receives `keywords: ['taunt']`, and an attack at the Mage's hero is refused while they stand.

## Commits

```
211fa9100163496cb818f8fe6bdde300ee4aa086 fix(engine): CREATE_TOKEN tokens get the keywords their payload names
4f5591664e87009af69488ebd7e53853453b99ca fix(hs-client): hero power fires, the end screen has a way out, the header shows the turn
ccd89c2b1db66c87c726b307817b108eb8aeee21 test(hs-client): the hero-power test names the base error it guards against
4c24e712ca810038db3c90c0d17654b7c1e8e341 fix(hs-client): the end overlay sits above a pinned card panel
```
The commit that adds this report comes after these.

## Files changed (added / removed)

| File | + | − |
|---|---|---|
| `src/engine/pipeline/handlers/zone.py` | 37 | 40 |
| `tests/test_hs_token_keywords.py` (new) | 143 | 0 |
| `frontend/src/components/game/HSHeroPortrait.tsx` | 4 | 1 |
| `frontend/src/components/game/HSGameBoard.tsx` | 0 | 16 |
| `frontend/src/hooks/useHSGame.ts` | 3 | 2 |
| `frontend/src/pages/HSGameView.tsx` | 133 | 4 |
| `frontend/src/pages/HSGameView.test.tsx` (new) | 180 | 0 |
| `docs/draft-door/wave-1/reports/HS-2.md` (new) | this file | 0 |

The brief named `frontend/src/hooks/useHSGame.test.ts` "or next to the component". The test renders the real `HSGameView` (with `useHSGame`, `HSGameBoard`, `HSHeroPortrait` and `matchAPI`, over a mocked `fetch`), so it lives at `frontend/src/pages/HSGameView.test.tsx`.

## Proofs

1. **Engine regression test fails at the base.** Run from the base checkout so its `pytest.ini` (`pythonpath = .`) points at the base's `src`:
   `cd hd-bots && PYTHONPATH=<hd-bots> python3 -m pytest -p no:cacheprovider -q -c <hd-bots>/pytest.ini --rootdir=<hd-bots> <HS-2>/tests/test_hs_token_keywords.py`
   ```
   FAILED ::test_mirror_image_tokens_have_taunt_and_guard_the_mage[human_path]
   FAILED ::test_mirror_image_tokens_have_taunt_and_guard_the_mage[bot_path] - A...
   FAILED ::test_unleash_the_hounds_hounds_have_charge - AssertionError: assert ...
   FAILED ::test_create_token_keywords_follow_the_object_created_rule - Assertio...
   4 failed in 0.78s
   ```
   The failing line is `assert has_ability(image, "taunt", game.state)`: the tokens exist but have no keyword.
2. **Engine regression test and the HS suites at head.** `python3 -m pytest -p no:cacheprovider -q tests/test_hs_token_keywords.py tests/test_hearthstone*.py` gives `590 passed, 2 warnings in 4.09s`.
3. **What the client receives.** A scratch probe creates an HS match through `create_match`, plays Mirror Image on the human path and prints `get_client_state(human).battlefield`:
   ```
   == base
   client battlefield: Mirror Image 0/2 keywords=[]
   client battlefield: Mirror Image 0/2 keywords=[]
   == head
   client battlefield: Mirror Image 0/2 keywords=['taunt']
   client battlefield: Mirror Image 0/2 keywords=['taunt']
   ```
4. **Client test fails at the base.** The four source files were restored from the base, the test was run, and the files were then checked out from HEAD again: `npx vitest run src/pages/HSGameView.test.tsx`
   ```
   × sends the hero power with no DOM event and no targets  → expected 'Converting circular structure to JSON…' to be null
   × shows the turn number in the header  → Unable to find an element with the text: /TURN 7/
   × ends with Rematch and Back to Draft, and Escape goes to the Draft page  → Unable to find ... role "dialog" and name "Victory!"
   × Back to Draft leaves a lost game  → Unable to find ... role "dialog" and name "Defeat"
   × Rematch starts a new Hearthstone match in the same variant and opens it  → Unable to find ... role "button" and name "Rematch"
   Tests  5 failed (5)
   ```
   The hero-power error came from the base portrait alone. The other four failures came from all four base files.
5. **Client tests at head**, with the other two pages that render `HSGameBoard`: `npx vitest run src/pages/HSGameView.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx` gives `Test Files 3 passed (3)` and `Tests 16 passed (16)`.
6. **Types and build.** `npx tsc --noEmit -p .` exits 0. `npm run build` exits 0 with `✓ built in 1.82s`.
7. **suite_diff.** `run_suite.py` ran at `ccd89c2b1`, and `after.head` records `4c24e712c`. The one commit between them changes only `frontend/src/pages/HSGameView.tsx` (`git diff --stat ccd89c2 4c24e712c` shows 1 file, frontend), so the Python code the suite ran is the head's.
   ```
   253 failed, 12145 passed, 24 skipped, 53 warnings in 168.35s (0:02:48)
   NEW      tests.test_hs_token_keywords::test_create_token_keywords_follow_the_object_created_rule: passed
   NEW      tests.test_hs_token_keywords::test_mirror_image_tokens_have_taunt_and_guard_the_mage[bot_path]: passed
   NEW      tests.test_hs_token_keywords::test_mirror_image_tokens_have_taunt_and_guard_the_mage[human_path]: passed
   NEW      tests.test_hs_token_keywords::test_unleash_the_hounds_hounds_have_charge: passed
   12418 base ids, 12422 after, 4 differences
   ```
   The only differences are the 4 new tests. No existing test id changed outcome, and all 26 direct-run files exit as at the base. The 253 failures are the base's own.

## Which token paths change meaning

A static census, an AST scan of every `Event(type=EventType.CREATE_TOKEN, ...)` in `src/`, found:
- 54 emission sites put `keywords` in the token dict with no `abilities`. These are the sites that change.
  - Hearthstone, 9 sites:
    - Mirror Image (taunt), Feral Spirit's wolves (taunt) and the classic Gnoll (taunt).
    - Huffer and Misha from Animal Companion (charge, taunt) and Unleash the Hounds (charge).
    - Stormrift's Phoenix Ember (charge) and Riftborn Phoenix (divine shield).
  - MTG custom sets, 45 sites in 11 files: `man_of_pider` 17, `harry_potter` 8, `attack_on_titan` 5, `princess_catholicon` 5, `studio_ghibli` 3, `fae_but_mid` 2, and one each in `lord_of_the_rings`, `marvel_avengers`, `my_hero_academia`, `star_wars` and `temporal_horizons`. Their tokens now carry the flying, reach, haste, first strike, trample, menace, vigilance, defender or protection their payload and card text name.
- Every other site is unchanged. 15 sites pass `abilities` and keep them as given. 143 pass neither key. 116 flat payloads plus 17 flat payloads with `keywords` have no `token` key, which the handler ignores as before. 4 sites could not be resolved statically: two `marvel_avengers` helpers whose two callers pass no keywords, the generic `game.py` `create_token` effect, and Depths' Decoy Buoy.
- Pokémon, Yu-Gi-Oh, Cats, Clankers, Depths, Finance, Minecraft and SCP pass no `keywords` to `CREATE_TOKEN`, so their token paths do not change. Minecraft's `make_minecraft_token` passes none, and Depths passes a `CardDefinition` as the token.
- No test's outcome changed (suite_diff above).

## Tests deleted

None.

## Outcomes changed

None beyond the 4 new tests listed in suite_diff.

## Not done

- **Rematch keeps the variant and the player name only.** The difficulty and the hero class go to their defaults: Medium, and the variant's default class (Pyromancer in Riftclash). The client state carries neither value, and the Draft page (`Home.tsx`, FE-0's file) does not keep the create request. Carrying them needs Home or the server to remember the request. A player who picked Hard Cryomancer gets a Medium Pyromancer rematch.
- **No targeted hero-power flow was added.** None existed before. `useHeroPower(targetId?)` keeps its signature for one, and the engine ignores a hero-power target anyway (`hearthstone.md §6` break 7).

## Breaks for others

- A flat `CREATE_TOKEN` payload (no `token` key) makes a nameless "Token" with no power or toughness: `'Token' None None []` for aetherdrift's Thopter shape. There are 133 such sites, 17 of them with keywords, in the MTG real and custom sets. The plan names no owner; the next `src/engine/pipeline/**` owner is MC-6 (W6), else an MTG unit.
- A `CREATE_TOKEN` token with string `abilities` (`man_of_pider` "{T}: ...", "Crew 2"; `one_piece` `['first_strike']`) makes `has_ability` raise `AttributeError: 'str' object has no attribute 'get'`. This is an MTG card-data fix for an MTG unit.
- `gameStore.saveConnection` and `clearSavedConnection` call `localStorage` without try/catch. Where storage is blocked, `setConnection` throws and no match can start. The plan names no owner (store file).
- For the coordinator: the brief's base-failure command (`PYTHONPATH=<hd-bots> python3 -m pytest <worktree test>`) imports the worktree's own `src`, because `pytest.ini`'s `pythonpath = .` puts the worktree's rootdir first. Run it from the base checkout with `-c <hd-bots>/pytest.ini --rootdir=<hd-bots>` (proof 1).
- HS-5 builds on this: the end overlay now lives in `HSGameView.tsx` (`HSEndOverlay`), not in `HSGameBoard.tsx`.
