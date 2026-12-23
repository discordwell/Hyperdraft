# SCP-1 report: dead SCP tooling and retired-game leftovers

Branch `hd-w1/SCP-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`.

No player sees a change. Code that called `scp.rec`, `scp.add_liberation`, `scp.add_containment` or `scp.BREACH_FREE_MULTIPLIER` now gets an `AttributeError`, but no such code exists. A freed anomaly still adds its full breach value to Total Breach.

## Commits

1. `5a21c41c2c73671f14b10f0292fe0ea05ef25b95` chore(scp): delete dead SCP scripts and retired-game docs
2. `38f9c7d239d302957f11015765a110c0654d5955` chore(scp): delete uncalled scp.py helpers and the 1.0 breach multiplier
3. this report

## Files changed (added / removed lines)

| File | + | - |
|---|---|---|
| `docs/decks/antimemetic_cold_war_plan.md` (deleted) | 0 | 97 |
| `docs/decks/goi_frontline_plan.md` (deleted) | 0 | 144 |
| `docs/decks/secure_contain_research_plan.md` (deleted) | 0 | 137 |
| `docs/decks/veil_control_plan.md` (deleted) | 0 | 106 |
| `docs/design/scp_rules.md` | 4 | 4 |
| `docs/sets/foundations_beyond.md` (deleted) | 0 | 868 |
| `docs/sets/foundations_beyond_art_prompts.txt` (deleted) | 0 | 904 |
| `docs/sets/foundations_beyond_dread_tone_report.md` (deleted) | 0 | 167 |
| `scripts/play/scp_archetype_winreasons.py` (deleted) | 0 | 41 |
| `scripts/play/scp_breach_probe.py` (deleted) | 0 | 47 |
| `src/engine/scp.py` | 0 | 20 |
| `tests/test_scp_selfplay.py` | 0 | 19 |
| `docs/draft-door/wave-1/reports/SCP-1.md` (this file) | new | 0 |

In `scp.py`, the `breach = int(round(breach * BREACH_FREE_MULTIPLIER))` line is deleted rather than inlined. Both branches above it already give an `int` (`value` comes from `int(...)`, and the override goes through `int(...)`). So `int(round(breach * 1.0)) == breach`, and the line did nothing. `scp_rules.md` drops the deleted probe's path at `:331`. It also drops the constant's name at `:289` and `:332`, and `:289` now says what the code does: "a freed anomaly adds its full breach value to Total Breach".

## Proofs

1. **No caller remains (brief's grep).** I searched the whole tree at head and left out `docs/draft-door/`, the plan and notes that name these files as history:

   ```
   $ git grep -n "BREACH_FREE_MULTIPLIER\|add_liberation\|add_containment\|scp_art_manifest\|scp_breach_probe\|scp_archetype_winreasons" HEAD | grep -v "^HEAD:docs/draft-door/"
   HEAD:.codex/skills/card-art-director/SKILL.md:18:- SCP example manifest: `frontend/public/scp_art_manifest.json`
   HEAD:.codex/skills/card-art-director/SKILL.md:19:- SCP manifest exporter: `scripts/art/scp_art_manifest.py`
   HEAD:.codex/skills/card-art-director/SKILL.md:43:  frontend/public/scp_art_manifest.json \
   HEAD:art-runs/mnr/production/_generate_slices.py:21:MANIFEST_PATH = REPO_ROOT / "frontend/public/scp_art_manifest.json"
   HEAD:art-runs/mnr/production/slice-0{1,2,3}-notes.md:7, art-runs/mnr/style-packet.md:9 (notes citing the manifest)
   HEAD:frontend/public/scp_art_manifest.json:2:  "schema_version": "hyperdraft.scp_art_manifest.v1",
   ```

   All the remaining hits belong to the manifest, which I did not delete (see Not done). The other `docs/draft-door/` hits are `PLAN.md:453`, `dead-code.md:111`, `games/scp.md:159,161,162,167,213` and `wave-1/SCP-1.md:12,16,17,30`.

   ```
   $ git grep -nP "(?<![\w.])rec\(" HEAD -- '*.py'
   HEAD:yard/notes/screen-look-3-tools/play3.py:125:    def rec(self, **kw):
   HEAD:yard/notes/screen-look-4-tools/play3.py:125:    def rec(self, **kw):
   ```

   These two hits define unrelated YARD methods. Nothing calls the deleted `scp.rec`. The search `git grep -nP "scp\.(rec|add_liberation|add_containment|BREACH_FREE_MULTIPLIER)\b|getattr\(..."` matched only `scripts/play/scp_breach_probe.py`, which is now deleted.

   For each deleted path's basename, I searched `.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src` at head:

   ```
   scp_archetype_winreasons: 0 hits · scp_breach_probe: 0 · veil_control_plan: 0 · antimemetic_cold_war_plan: 0
   goi_frontline_plan: 0 · secure_contain_research_plan: 0 · foundations_beyond.md: 0
   foundations_beyond_art_prompts: 0 · foundations_beyond_dread_tone_report: 0
   ```

   The retired deck names (`veil_control|antimemetic_cold_war|goi_frontline|secure_contain_research`) appear nowhere in those places. Before the deletion, `scp_archetype_winreasons.py` failed to import: `ImportError: cannot import name 'run_one_game' from 'scripts.play.scp_tournament'`.

2. **The names are gone.** This check prints the names that still exist:

   ```
   $ PYTHONPATH=. python3 -c "from src.engine import scp; print([n for n in ('rec','add_liberation','add_containment','BREACH_FREE_MULTIPLIER') if hasattr(scp, n)])"
   []
   ```

3. **The free-to-breach value is unchanged, on the engine path (`infiltrate` → `_free_anomaly`).**

   ```
   $ PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_scp.py::test_infiltrate_undefended_cell_frees_anomaly tests/test_scp.py::test_sarkic_breach_bonus_hits_events_not_freeing tests/test_scp_cards.py -k "free_anomaly or sarkic_breach_bonus_hits_events or keter_breach_on_free"
   3 passed, 51 deselected in 0.81s
   ```

4. **SCP tests.** `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_scp*.py`
   - At base: `106 passed in 9.83s`.
   - At head: `105 passed in 10.32s`. The one missing test is the deleted `test_report_win_split`.

5. **suite_diff.** I ran `run_suite.py` at `38f9c7d239d302957f11015765a110c0654d5955` (see `after.head`). This report is the only commit after it.

   ```
   $ python3 .../hd/base/suite_diff.py .../hd/base/base.xml .../hd/w1/SCP-1/after.xml --deleted --direct .../hd/base/base_direct.txt .../hd/w1/SCP-1/after_direct.txt
   MISSING  tests.test_scp_selfplay::test_report_win_split (was passed)
   12418 base ids, 12417 after, 1 differences
   ```

   The brief expects exactly this one difference. No test id changed outcome, and the direct-run files show no difference. Pytest totals:
   - Base: `253 failed, 12141 passed, 24 skipped`.
   - Head: `253 failed, 12140 passed, 24 skipped`.

   The 253 failures were already there at the base. No test id differs apart from the deleted one, so nothing needed a rerun for flakiness.

## Tests deleted

- `tests/test_scp_selfplay.py::test_report_win_split`. It printed the win split. Its one assert, that every game in the matrix has a winner, repeats `test_all_games_terminate_with_a_winner`. Its docstring line ("It also prints the win-reason / per-faction split") is deleted with it.

No test file was deleted.

## Outcomes changed

- `tests.test_scp_selfplay::test_report_win_split`: passed → gone. I deleted it on purpose (see above).

No other test id changed outcome. I found no flaky test.

## Not done

- **`frontend/public/scp_art_manifest.json` is not deleted.** The brief's rule says a hit outside the files I own stops a deletion, and this file has two such hits:
  - `.codex/skills/card-art-director/SKILL.md:18` names the manifest as the "SCP example manifest", and `:43` uses it as the input of the skill's "Default slice command for SCP".
  - `art-runs/mnr/production/_generate_slices.py:21` reads it as `MANIFEST_PATH`, and four `art-runs/mnr/` notes cite it.

  Deleting the manifest would also add a missing path to DC-1's `tests/test_tool_paths.py`, which reads every tracked file under `.codex/`. PLAN §2.6 names no unit for this caller. The unit that deletes the manifest must also change or retire the skill's SCP example and `art-runs/mnr/` (`dead-code.md` §H lists `art-runs/mnr/` as a leftover too).

## Breaks for others

- `.codex/skills/card-art-director/SKILL.md:19` names `scripts/art/scp_art_manifest.py`, and that file does not exist at the base. This was already broken. The plan names no owner, and DC-1's tool-path baseline should list it.
- `scripts/new_set/art_chatgpt_runner.py:25`, `:31` and `:78` use `foundations_beyond` as the example `--set` slug, but that set is retired (`src/cards/scp/foundations_beyond/` is gone). This is a stale docstring and help text only. The plan names no owner.
