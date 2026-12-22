# T1b report: Clankers and MTG gates into pytest

Goal: four per-card gates that only ran as `__main__` scripts now run under pytest, one test id per card, and the
Clankers interceptor gate that fired synthetic events and passed dead effects is gone.

Base `7fdc571e67599f7c97b07503807635ac48429d84`, branch `hd-w1/T1b`.

## What changed for a caller

- `pytest tests/test_clan_text_drift.py tests/test_mha_interceptors.py tests/test_otj_interceptors.py
  tests/test_one_piece_interceptors.py` collects 600 tests. At the base it collected 0.
- A card whose check fails shows as a strict xfail whose reason names the break and the card's setup `file:line`.
  The `file:line` comes from `inspect` at collection, so it follows the source. A card that starts passing fails the
  run until it leaves `KNOWN_FAILURES`; a card that starts failing and is not in it fails the run.
- `python3 tests/<file>.py` for the four files now imports and exits 0 with no output; the runners are gone.
- `tests/test_clan_interceptors.py` is deleted.

## Commits

1. `00b556497` test(clankers): delete the synthetic-event interceptor gate
2. `c6492bab8` test(clankers): run the CLAN text-drift check under pytest, one test per card
3. `a1b803962` test(mtg): run the One Piece interceptor gate under pytest, one test per wired card
4. `2d58ab822` test(mtg): run the MHA interceptor gate under pytest, one test per wired card
5. `8c567b9c3` test(mtg): run the OTJ interceptor gate under pytest; stage crimes and saddles as the engine does
6. this report

## Files changed (added / removed lines)

| File | + | - |
|---|---:|---:|
| `tests/test_clan_interceptors.py` (deleted) | 0 | 1669 |
| `tests/test_clan_text_drift.py` | 16 | 50 |
| `tests/test_mha_interceptors.py` | 72 | 77 |
| `tests/test_one_piece_interceptors.py` | 23 | 66 |
| `tests/test_otj_interceptors.py` | 163 | 80 |
| `docs/draft-door/wave-1/reports/T1b.md` (this file) | new | 0 |

## Counts per file

| File | Collected | Passed | Skipped | Xfail (strict) | Base `__main__` run |
|---|---:|---:|---:|---:|---|
| `test_clan_text_drift.py` (every CLAN card) | 151 | 107 | 44 | 0 | 151 cards, 44 skipped, 0 drift |
| `test_one_piece_interceptors.py` (wired cards) | 107 | 97 | 10 | 0 | 97 pass, 10 skip, 0 fail |
| `test_mha_interceptors.py` (wired cards) | 121 | 25 | 63 | 33 | 25 pass, 33 fail, 0 error |
| `test_otj_interceptors.py` (wired cards) | 221 | 45 | 74 | 102 | 34 pass, 113 fail, 0 error |

Skips carry the reason the check already gave: the file's `SKIPPED_CARDS`, or for MHA and OTJ the harness's own
"non-creature setup", "aura / equipment / ongoing static" and "static lord effect" branches. The static-lord branch
still checks that setup registers an interceptor and fails if it does not; it reports a skip, as at the base,
because it does not prove the effect.

## The OTJ harness bugs (fixed, with regression evidence)

Two bugs in `tests/test_otj_interceptors.py` kept crime and saddle triggers from ever firing under the gate:

- `fire_crime` sent payload key `committer_id`. The engine (`src/engine/crime.py:152-157`) and
  `make_crime_committed_trigger` (`src/cards/interceptor_helpers.py:5353`) use `player`. `fire_crime` now emits the
  event the engine's own `detect_crime` builds.
- `has_saddle` matched only "whenever this creature attacks while saddled", so Mounts that name themselves
  ("Whenever Calamity attacks while saddled") or trigger on becoming saddled never reached `fire_saddle_attack`, whose
  `SADDLE_BECOMES_SADDLED` event also sent `mount_id` where `src/engine/plot_saddle.py:375-380` sends `object_id`.

Eleven cards fail the base's check and pass the head's test: Blood Hustler, Deepmuck Desperado, Freestrider Lookout,
Hardbristle Bandit, Lazav, Familiar Stranger, Magda, the Hoardmaster, Marauding Sphinx, Marchesa, Dealer of Death,
Raven of Fell Omens, Stubborn Burrowfiend, Vadmir, New Blood. The bug is in the test file, so the
`PYTHONPATH=<base> pytest <head test>` method does not apply; the base side runs the base file's own `run_card`.
Their per-card test ids are the regression tests.

## How the xfail reasons were found

A scratch script wrapped each failing card's `setup_interceptors`, recorded the interceptors it registered, which
ones ran and what they returned, and whether a pending choice opened. Each failure falls in one kind:

| Kind | MHA | OTJ | Is it a card break? |
|---|---:|---:|---|
| trigger waits for an event the check does not stage (upkeep, end step, spell cast, damage, another permanent entering or dying, a block, life loss) | 11 | 28 | no, the check does not stage it |
| trigger matches none of the events the check sends (custom filter) | 6 | 6 | no, the check does not stage it |
| static ability only (QUERY / TRANSFORM / PREVENT interceptors) | 5 | 11 | no, emits no event to see |
| activated ability only | 0 | 10 | no, the check activates nothing |
| trigger opens a choice the check never answers | 1 | 10 | no, the check answers no choice |
| trigger emits only event types the check does not count (TARGET_CHOSEN, LOOK_AT_TOP, IMPULSE_DRAW, MANA_ADDED, GRANT_KEYWORD...) | 3 | 5 | no, the check's list is narrow |
| trigger fires and returns no event | 7 | 22 | sometimes: 4 OTJ setups say "engine gap"; others may lack board state the harness does not build (guess) |
| not implemented: setup returns no interceptor | 0 | 10 | yes, each with its "engine gap" comment |

So most of the 135 xfails are the check's blind spots, not dead cards. The reasons say which.

## Proofs

Scratch dir for every file named below: the unit's scratch folder `hd/w1/T1b/` under the session scratchpad.

1. **Collection** (each file alone, at the head):
   `PYTHONPATH=. python3 -m pytest -p no:cacheprovider --collect-only -q <file>`
   ```
   tests/test_clan_text_drift.py: 151 tests collected in 0.65s
   tests/test_mha_interceptors.py: 121 tests collected in 0.67s
   tests/test_otj_interceptors.py: 221 tests collected in 0.64s
   tests/test_one_piece_interceptors.py: 107 tests collected in 0.71s
   ```
   At the base the same four files collect nothing: `no tests ran in 1.27s` (run twice from the base checkout).
2. **Every test passes or is a strict xfail with a reason:**
   `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_clan_text_drift.py tests/test_mha_interceptors.py tests/test_otj_interceptors.py tests/test_one_piece_interceptors.py`
   ```
   274 passed, 191 skipped, 135 xfailed in 3.87s
   ```
   No `__main__`, `sys.exit` or `sys.path` left in the four files: `grep -n "__main__\|sys.exit\|sys.path" <four files>` exit 1.
   `ruff check --select F` on the four files: `All checks passed!`
3. **suite_diff** (the coordinator's `run_suite.py` at head `8c567b9c3`, then `suite_diff.py base.xml after.xml
   --deleted tests/test_clan_interceptors.py --direct base_direct.txt after_direct.txt`):
   ```
   base:  253 failed, 12141 passed, 24 skipped, 53 warnings in 170.14s
   after: 253 failed, 12415 passed, 215 skipped, 135 xfailed, 53 warnings in 230.11s
   suite_diff exit 1: 12418 base ids, 13018 after, 601 differences
       600 NEW   (all in the four files: clan_text_drift 107 passed + 44 skipped, mha 25 passed + 96 skipped,
                  otj 45 passed + 176 skipped, one_piece 97 passed + 10 skipped; JUnit records xfail as skipped)
         1 DIRECT tests/test_clan_interceptors.py: exit 0 -> missing
   ```
   No base id changed outcome or vanished. The nonzero exit is the 600 new ids, which the brief expects.
   Reruns: the 600 new ids have no base outcome to rerun. Two head runs (`PYTHONHASHSEED=1` and `2`,
   `--junitxml`) give the same outcome for all 600 ids: 0 differ. No flaky id.
4. **OTJ harness regression** (bug in the test file, so the base side runs the base file's own check):
   base: `git show 7fdc571e:tests/test_otj_interceptors.py > base_otj_gate.py`, then from the base checkout
   `run_card(name)` for the 11 cards returns `fail` for every one.
   head: `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -v "tests/test_otj_interceptors.py::test_card_emits_an_effect[<name>]" ...`
   ```
   ...::test_card_emits_an_effect[Vadmir, New Blood] PASSED [100%]
   ============================== 11 passed in 0.96s ==============================
   ```
5. **Strict xfail bites both ways** (throwaway copy of the OTJ file in scratch, with Akul taken out of
   `KNOWN_FAILURES` and Blood Hustler, a passing card, put in):
   ```
   [XPASS(strict)] planted (src/cards/outlaws_thunder_junction.py:2467)
   FAILED .../probe_otj.py::test_card_emits_an_effect[Akul the Unrepentant]
   FAILED .../probe_otj.py::test_card_emits_an_effect[Blood Hustler]
   ```
6. **The drift check can still fail**: planting "Reclaim 7" in Brace Plate's text,
   `check_drift` returns `["text says 'Reclaim 7' but no _gain_scrap(7) in code"]`; the real text returns `[]`.
7. **The xfail reason renders with its location** (`pytest -rx`):
   ```
   XFAIL tests/test_otj_interceptors.py::test_card_emits_an_effect[Akul the Unrepentant] - not implemented: setup returns no interceptor (engine gap: complex activated sacrifice ability not engine-tracked) (src/cards/outlaws_thunder_junction.py:3348)
   ```

## Tests deleted

`tests/test_clan_interceptors.py` held no pytest test, so no test id is deleted. Its direct run (`python3
tests/test_clan_interceptors.py`, exit 0 at the base) becomes `missing`.

Deletion search, before `git rm`: `grep -rn "test_clan_interceptors" .claude scripts prompts src frontend/src Makefile
deploy.sh Dockerfile` exit 1 (no hit); `git grep -n "test_clan_interceptors" HEAD -- .codex` exit 1.

## Outcomes changed

No test id present at the base changed outcome or disappeared (suite_diff, proof 3). The 600 ids are new; the
brief expects them. The deleted file's direct run went from exit 0 to `missing`.

Against the base's `__main__` runners, which were not pytest ids: OTJ's 11 cards above went from fail to pass
(harness fix). MHA's and OTJ's static-lord cards stay skipped, as the base runner reported them.

## Not done

- The brief is done as written. I did not strengthen the checks themselves (the brief says keep each check's
  assertion): One Piece's checks pass when a card registers any interceptor, the MHA/OTJ static-lord branch is a
  text heuristic, and the MHA/OTJ effect list misses several real effect event types. The xfail reasons name these
  gaps card by card for whoever widens the checks.

## Breaks for others

- OTJ: 10 cards are not implemented (setup returns no interceptor, each with an "engine gap" comment); 22 OTJ and
  7 MHA triggers fire and return no event. No wave-1 unit owns `src/cards/outlaws_thunder_junction.py` or
  `src/cards/custom/my_hero_academia.py`; the plan's T20 (per-card effect gate) is the nearest owner.
- The MHA and OTJ checks are blind to upkeep, end-step, spell-cast, damage and block triggers, pending choices,
  activated abilities and several effect event types (96 of the 135 xfails). Widening them is tests.md T1/T20 work,
  not this unit's.
- Clankers has no per-card effect test now that `tests/test_clan_interceptors.py` is gone. CLK-3 to CLK-6 bring the
  behavior tests on the real turn path (the brief says so).
- T2 can now select these four files by game marker; they collect under pytest.

## Each xfail with its reason

Format: file, card, reason (setup location).

- `test_mha_interceptors` `All For One, Quirk Thief`: its ETB trigger fires and returns no event (src/cards/custom/my_hero_academia.py:5861)
- `test_mha_interceptors` `All Might, One For All Apex`: its ETB trigger opens a choice this check never answers (src/cards/custom/my_hero_academia.py:5563)
- `test_mha_interceptors` `Best Jeanist, Fiber Master`: its trigger waits for another permanent entering, which this check does not stage (src/cards/custom/my_hero_academia.py:256)
- `test_mha_interceptors` `Cementoss, Concrete Hero`: its trigger matches none of the ETB, attack or death events this check sends (src/cards/custom/my_hero_academia.py:4518)
- `test_mha_interceptors` `Dabi, Cremation`: its trigger waits for the upkeep, which this check does not stage (src/cards/custom/my_hero_academia.py:1146)
- `test_mha_interceptors` `Deku, Full Cowl 100%`: its attack trigger fires and returns no event (src/cards/custom/my_hero_academia.py:4846)
- `test_mha_interceptors` `Deku, Full Cowl Combat`: its attack trigger emits only TARGET_CHOSEN, TARGET_REQUIRED, which this check does not count (src/cards/custom/my_hero_academia.py:5622)
- `test_mha_interceptors` `Deku, Inheritor of One For All`: its trigger waits for the upkeep, which this check does not stage (src/cards/custom/my_hero_academia.py:2216)
- `test_mha_interceptors` `Edgeshot, Ninja Hero`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/custom/my_hero_academia.py:61)
- `test_mha_interceptors` `Eraserhead, Underground Hero`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/custom/my_hero_academia.py:210)
- `test_mha_interceptors` `Eri, Rewind`: its ETB trigger fires and returns no event (src/cards/custom/my_hero_academia.py:4989)
- `test_mha_interceptors` `Gentle Criminal`: its trigger waits for damage being dealt, which this check does not stage (src/cards/custom/my_hero_academia.py:3429)
- `test_mha_interceptors` `Hatsume Mei, Babies of Genius`: its ETB trigger fires and returns no event (src/cards/custom/my_hero_academia.py:5913)
- `test_mha_interceptors` `Kirishima, Red Riot`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/custom/my_hero_academia.py:1780)
- `test_mha_interceptors` `League of Villains Grunt`: its trigger waits for an opponent losing life, which this check does not stage (src/cards/custom/my_hero_academia.py:1397)
- `test_mha_interceptors` `Lunch Rush, Cook Hero`: its trigger matches none of the ETB, attack or death events this check sends (src/cards/custom/my_hero_academia.py:3361)
- `test_mha_interceptors` `Mineta, Grape Rush`: static ability only (QUERYx1,TRANSFORMx1): it emits no event for this check to see (src/cards/custom/my_hero_academia.py:4780)
- `test_mha_interceptors` `Moonfish, Blade Villain`: its trigger waits for damage being dealt, which this check does not stage (src/cards/custom/my_hero_academia.py:4197)
- `test_mha_interceptors` `Nezu, UA Principal`: its trigger waits for the upkeep, which this check does not stage (src/cards/custom/my_hero_academia.py:724)
- `test_mha_interceptors` `Overhaul, Yakuza Boss`: its ETB trigger fires and returns no event (src/cards/custom/my_hero_academia.py:4040)
- `test_mha_interceptors` `Power Loader, Support Teacher`: its trigger matches none of the ETB, attack or death events this check sends (src/cards/custom/my_hero_academia.py:4315)
- `test_mha_interceptors` `Ragdoll, Wild Wild Pussycats`: its ETB trigger emits only LOOK_AT_TOP, SEARCH_LIBRARY, which this check does not count (src/cards/custom/my_hero_academia.py:4583)
- `test_mha_interceptors` `Re-Destro, Liberation Leader`: its trigger matches none of the ETB, attack or death events this check sends (src/cards/custom/my_hero_academia.py:1532)
- `test_mha_interceptors` `Recovery Girl, Healing Hero`: its trigger matches none of the ETB, attack or death events this check sends (src/cards/custom/my_hero_academia.py:4378)
- `test_mha_interceptors` `Shigaraki Tomura, Handless`: its trigger matches none of the ETB, attack or death events this check sends (src/cards/custom/my_hero_academia.py:4915)
- `test_mha_interceptors` `Shigaraki, Decay Lord`: its trigger waits for damage being dealt, which this check does not stage (src/cards/custom/my_hero_academia.py:1096)
- `test_mha_interceptors` `Shinso, Mind Control`: its trigger waits for damage being dealt, which this check does not stage (src/cards/custom/my_hero_academia.py:767)
- `test_mha_interceptors` `Sir Nighteye, Foresight's Edge`: its ETB trigger fires and returns no event (src/cards/custom/my_hero_academia.py:5753)
- `test_mha_interceptors` `Stain, Hero Killer`: its attack trigger fires and returns no event (src/cards/custom/my_hero_academia.py:4109)
- `test_mha_interceptors` `Tetsutetsu, Real Steel`: its trigger waits for a block, which this check does not stage (src/cards/custom/my_hero_academia.py:1848)
- `test_mha_interceptors` `Toga, Blood Obsession`: its trigger waits for damage being dealt, which this check does not stage (src/cards/custom/my_hero_academia.py:1178)
- `test_mha_interceptors` `Toga, Bloody Mimicry`: its ETB trigger emits only TARGET_REQUIRED, which this check does not count (src/cards/custom/my_hero_academia.py:5799)
- `test_mha_interceptors` `Tokoyami, Dark Shadow`: static ability only (QUERYx2): it emits no event for this check to see (src/cards/custom/my_hero_academia.py:2356)
- `test_otj_interceptors` `Akul the Unrepentant`: not implemented: setup returns no interceptor (engine gap: complex activated sacrifice ability not engine-tracked) (src/cards/outlaws_thunder_junction.py:3348)
- `test_otj_interceptors` `Ambush Gigapede`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:699)
- `test_otj_interceptors` `Annie Flash, the Veteran`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:1356)
- `test_otj_interceptors` `Archangel of Tithes`: not implemented: setup returns no interceptor (engine gap: no support for "creatures can't attack/block unless paying X") (src/cards/outlaws_thunder_junction.py:2126)
- `test_otj_interceptors` `Archmage's Newt`: its trigger waits for damage being dealt, which this check does not stage (src/cards/outlaws_thunder_junction.py:2296)
- `test_otj_interceptors` `Armored Armadillo`: activated ability; this check activates nothing (src/cards/outlaws_thunder_junction.py:2132)
- `test_otj_interceptors` `Aven Interrupter`: its ETB trigger fires and returns no event (engine gap: exile-and-plot a spell on the stack, plus opponent cost increase) (src/cards/outlaws_thunder_junction.py:2163)
- `test_otj_interceptors` `Baron Bertram Graywater`: its trigger waits for another permanent entering, which this check does not stage (src/cards/outlaws_thunder_junction.py:1449)
- `test_otj_interceptors` `Boneyard Desecrator`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:2479)
- `test_otj_interceptors` `Breeches, the Blastmaker`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:3382)
- `test_otj_interceptors` `Bristlepack Sentry`: not implemented: setup returns no interceptor (engine gap: conditional attack-as-though-no-defender not engine-tracked) (src/cards/outlaws_thunder_junction.py:2978)
- `test_otj_interceptors` `Bristly Bill, Spine Sower`: its trigger waits for another permanent entering, which this check does not stage (src/cards/outlaws_thunder_junction.py:2984)
- `test_otj_interceptors` `Bruse Tarl, Roving Rancher`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:1515)
- `test_otj_interceptors` `Cactarantula`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:3010)
- `test_otj_interceptors` `Cactusfolk Sureshot`: its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends (src/cards/outlaws_thunder_junction.py:3390)
- `test_otj_interceptors` `Calamity, Galloping Inferno`: its attack trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:2666)
- `test_otj_interceptors` `Canyon Crab`: its trigger waits for the end step, which this check does not stage (src/cards/outlaws_thunder_junction.py:1922)
- `test_otj_interceptors` `Claim Jumper`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:424)
- `test_otj_interceptors` `Colossal Rattlewurm`: not implemented: setup returns no interceptor (engine gap: conditional flash on battlefield. Trample wired via abilities list) (src/cards/outlaws_thunder_junction.py:3034)
- `test_otj_interceptors` `Cunning Coyote`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:955)
- `test_otj_interceptors` `Deadeye Duelist`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:2699)
- `test_otj_interceptors` `Desperate Bloodseeker`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:734)
- `test_otj_interceptors` `Discerning Peddler`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:999)
- `test_otj_interceptors` `Doc Aurlock, Grizzled Genius`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:3452)
- `test_otj_interceptors` `Drover Grizzly`: its attack trigger emits only GRANT_KEYWORD, which this check does not count (src/cards/outlaws_thunder_junction.py:3072)
- `test_otj_interceptors` `Duelist of the Mind`: static ability only (QUERYx2): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2099)
- `test_otj_interceptors` `Dust Animus`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:2171)
- `test_otj_interceptors` `Eriette, the Beguiler`: not implemented: setup returns no interceptor (engine gap: aura-attach trigger + control-conditional-on-attached not engine-tracked) (src/cards/outlaws_thunder_junction.py:3465)
- `test_otj_interceptors` `Fblthp, Lost on the Range`: its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends (src/cards/outlaws_thunder_junction.py:2374)
- `test_otj_interceptors` `Forsaken Miner`: static ability only (PREVENTx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2494)
- `test_otj_interceptors` `Freestrider Commando`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:3090)
- `test_otj_interceptors` `Frontier Seeker`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:432)
- `test_otj_interceptors` `Geralf, the Fleshwright`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:628)
- `test_otj_interceptors` `Geyser Drake`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2380)
- `test_otj_interceptors` `Ghired, Mirror of the Wilds`: not implemented: setup returns no interceptor (engine gap: granting activated abilities to other creatures not engine-tracked) (src/cards/outlaws_thunder_junction.py:3471)
- `test_otj_interceptors` `Giant Beaver`: its attack trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:3120)
- `test_otj_interceptors` `Gila Courser`: its attack trigger emits only IMPULSE_DRAW, which this check does not count (src/cards/outlaws_thunder_junction.py:2794)
- `test_otj_interceptors` `Goldvein Hydra`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:1227)
- `test_otj_interceptors` `Harrier Strix`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:529)
- `test_otj_interceptors` `Hellspur Brute`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2805)
- `test_otj_interceptors` `Hollow Marauder`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:870)
- `test_otj_interceptors` `Honest Rutstein`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:1526)
- `test_otj_interceptors` `Intrepid Stablemaster`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:3147)
- `test_otj_interceptors` `Inventive Wingsmith`: its trigger waits for the end step, which this check does not stage (src/cards/outlaws_thunder_junction.py:1946)
- `test_otj_interceptors` `Irascible Wolverine`: its ETB trigger emits only IMPULSE_DRAW, which this check does not count (src/cards/outlaws_thunder_junction.py:1101)
- `test_otj_interceptors` `Iron-Fist Pulverizer`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:1863)
- `test_otj_interceptors` `Jem Lightfoote, Sky Explorer`: its trigger waits for the end step, which this check does not stage (src/cards/outlaws_thunder_junction.py:1590)
- `test_otj_interceptors` `Kaervek, the Punisher`: its crime trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:2500)
- `test_otj_interceptors` `Kambal, Profiteering Mayor`: not implemented: setup returns no interceptor (engine gap: token-batch ETB triggers + token copy of opponent token not engine-tracked) (src/cards/outlaws_thunder_junction.py:3527)
- `test_otj_interceptors` `Kellan, the Kid`: not implemented: setup returns no interceptor (engine gap: zone-of-cast trigger + free-cast permission not engine-tracked) (src/cards/outlaws_thunder_junction.py:3533)
- `test_otj_interceptors` `Kraum, Violent Cacophony`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:1633)
- `test_otj_interceptors` `Laughing Jasper Flint`: its trigger waits for the upkeep, which this check does not stage (src/cards/outlaws_thunder_junction.py:3539)
- `test_otj_interceptors` `Lilah, Undefeated Slickshot`: not implemented: setup returns no interceptor (engine gap: prowess + alternative-resolution exile-to-plot not engine-tracked) (src/cards/outlaws_thunder_junction.py:3584)
- `test_otj_interceptors` `Magebane Lizard`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:2843)
- `test_otj_interceptors` `Malcolm, the Eyes`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:1651)
- `test_otj_interceptors` `Nurturing Pixie`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:1957)
- `test_otj_interceptors` `Obeka, Splitter of Seconds`: its trigger waits for damage being dealt, which this check does not stage (src/cards/outlaws_thunder_junction.py:3602)
- `test_otj_interceptors` `Omenport Vigilante`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2233)
- `test_otj_interceptors` `Ornery Tumblewagg`: its attack trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:3161)
- `test_otj_interceptors` `Outcaster Greenblade`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:1249)
- `test_otj_interceptors` `Outcaster Trailblazer`: its ETB trigger emits only MANA_ADDED, which this check does not count (src/cards/outlaws_thunder_junction.py:1257)
- `test_otj_interceptors` `Overzealous Muscle`: its crime trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:2551)
- `test_otj_interceptors` `Peerless Ropemaster`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:573)
- `test_otj_interceptors` `Prairie Dog`: its trigger waits for the end step, which this check does not stage (src/cards/outlaws_thunder_junction.py:1935)
- `test_otj_interceptors` `Railway Brawler`: its trigger waits for another permanent entering, which this check does not stage (src/cards/outlaws_thunder_junction.py:1310)
- `test_otj_interceptors` `Rakdos, the Muscle`: its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends (src/cards/outlaws_thunder_junction.py:3724)
- `test_otj_interceptors` `Rattleback Apothecary`: its crime trigger emits only GRANT_KEYWORD, which this check does not count (src/cards/outlaws_thunder_junction.py:2564)
- `test_otj_interceptors` `Raucous Entertainer`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:3270)
- `test_otj_interceptors` `Reckless Lackey`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:2887)
- `test_otj_interceptors` `Resilient Roadrunner`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:2914)
- `test_otj_interceptors` `Riku of Many Paths`: not implemented: setup returns no interceptor (engine gap: modal-spell mode count not engine-tracked) (src/cards/outlaws_thunder_junction.py:3784)
- `test_otj_interceptors` `Rodeo Pyromancers`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:2021)
- `test_otj_interceptors` `Rooftop Assassin`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:821)
- `test_otj_interceptors` `Ruthless Lawbringer`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:1693)
- `test_otj_interceptors` `Satoru, the Infiltrator`: its ETB trigger fires and returns no event (engine gap: detection of "wasn't cast or no mana was spent" not engine-tracked) (src/cards/outlaws_thunder_junction.py:3818)
- `test_otj_interceptors` `Selvala, Eager Trailblazer`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:1701)
- `test_otj_interceptors` `Servant of the Stinger`: its trigger waits for damage being dealt, which this check does not stage (src/cards/outlaws_thunder_junction.py:2579)
- `test_otj_interceptors` `Shackle Slinger`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:2411)
- `test_otj_interceptors` `Shepherd of the Clouds`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:440)
- `test_otj_interceptors` `Silver Deputy`: its ETB trigger fires and returns no event (src/cards/outlaws_thunder_junction.py:1803)
- `test_otj_interceptors` `Slickshot Lockpicker`: its ETB trigger fires and returns no event (engine gap: flashback grant to a graveyard card not engine-tracked) (src/cards/outlaws_thunder_junction.py:2419)
- `test_otj_interceptors` `Slickshot Show-Off`: its trigger waits for a spell being cast, which this check does not stage (src/cards/outlaws_thunder_junction.py:1826)
- `test_otj_interceptors` `Slickshot Vault-Buster`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2427)
- `test_otj_interceptors` `Spinewoods Armadillo`: its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends (src/cards/outlaws_thunder_junction.py:3295)
- `test_otj_interceptors` `Spring Splasher`: its attack trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:659)
- `test_otj_interceptors` `Sterling Keykeeper`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:2260)
- `test_otj_interceptors` `Sterling Supplier`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:293)
- `test_otj_interceptors` `Stingerback Terror`: static ability only (QUERYx2): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2928)
- `test_otj_interceptors` `Stoic Sphinx`: static ability only (QUERYx1): it emits no event for this check to see (src/cards/outlaws_thunder_junction.py:2437)
- `test_otj_interceptors` `Taii Wakeen, Perfect Shot`: its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends (src/cards/outlaws_thunder_junction.py:3848)
- `test_otj_interceptors` `Terror of the Peaks`: its trigger waits for another permanent entering, which this check does not stage (src/cards/outlaws_thunder_junction.py:1132)
- `test_otj_interceptors` `The Gitrog, Ravenous Ride`: its trigger waits for damage being dealt, which this check does not stage (src/cards/outlaws_thunder_junction.py:3477)
- `test_otj_interceptors` `Tinybones, the Pickpocket`: its trigger waits for damage being dealt, which this check does not stage (src/cards/outlaws_thunder_junction.py:2587)
- `test_otj_interceptors` `Tomb Trawler`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:4052)
- `test_otj_interceptors` `Unscrupulous Contractor`: its ETB trigger opens a choice this check never answers (src/cards/outlaws_thunder_junction.py:2595)
- `test_otj_interceptors` `Vengeful Townsfolk`: its trigger waits for another creature dying, which this check does not stage (src/cards/outlaws_thunder_junction.py:396)
- `test_otj_interceptors` `Vial Smasher, Gleeful Grenadier`: its trigger waits for another permanent entering, which this check does not stage (src/cards/outlaws_thunder_junction.py:1720)
- `test_otj_interceptors` `Visage Bandit`: its ETB trigger fires and returns no event (engine gap: enter-as-a-copy choice not modeled) (src/cards/outlaws_thunder_junction.py:2455)
- `test_otj_interceptors` `Voracious Varmint`: activated ability only; this check activates nothing (src/cards/outlaws_thunder_junction.py:3334)
- `test_otj_interceptors` `Vraska, the Silencer`: its trigger waits for another creature dying, which this check does not stage (src/cards/outlaws_thunder_junction.py:3903)
- `test_otj_interceptors` `Wrangler of the Damned`: its trigger waits for the end step, which this check does not stage (src/cards/outlaws_thunder_junction.py:1768)
- `test_otj_interceptors` `Wylie Duke, Atiin Hero`: its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends (src/cards/outlaws_thunder_junction.py:3926)
