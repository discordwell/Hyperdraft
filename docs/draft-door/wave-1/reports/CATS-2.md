# CATS-2 report: dead Cats LLM path and stale process documents

Branch `hd-w1/CATS-2`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Written 2026-12-12.

## What changed for a caller

- `from src.ai.cats_llm_adapter import CatsLLMAdapter` now raises `ModuleNotFoundError`.
- `scripts/play/cats_llm_demo.py` and `scripts/play/cats_llm_tournament.py` are gone.
- pytest collects 7 fewer ids, all from `tests/test_cats_llm.py`.
- A player sees nothing different. No server or client path imported the adapter.

## Commits

1. `c114cba10` Delete the Cats LLM adapter, its two scripts and its mock-only test
2. `b4963d51b` Delete the stale Cats process documents
3. This report.

## Files changed (added / removed)

| File | + | - |
|---|---|---|
| `src/ai/cats_llm_adapter.py` | 0 | 638 |
| `scripts/play/cats_llm_demo.py` | 0 | 209 |
| `scripts/play/cats_llm_tournament.py` | 0 | 269 |
| `tests/test_cats_llm.py` | 0 | 227 |
| `docs/games/cats_punchlist.md` | 0 | 251 |
| `docs/games/cats_phase1_retro.md` | 0 | 39 |
| `docs/games/cats_phase2_retro.md` | 0 | 41 |
| `docs/games/cats_5phase_skills_analysis.md` | 0 | 93 |
| `docs/games/cats_10phase_skills_analysis.md` | 0 | 94 |
| `docs/games/cats_llm_tournament_results.md` | 0 | 92 |
| `docs/games/cats_deckbuilding_pass.md` | 0 | 60 |
| `docs/games/cats_claude_strategy.md` | 0 | 152 |
| `docs/draft-door/wave-1/reports/CATS-2.md` | this file | 0 |

Total before the report: 12 files, 2165 lines removed.

## Proofs

**Rule grep at the base, before deleting.** Every owned path and basename, in `.claude`, `.codex`, `scripts`, `prompts`, `Makefile`, `deploy.sh`, `Dockerfile`, `src` and `frontend/src`, searched in the HEAD tree so the sparse checkout hides nothing:

```
git grep -nE 'cats_llm_adapter|CatsLLMAdapter|cats_llm_demo|cats_llm_tournament|test_cats_llm|cats_punchlist|cats_phase1_retro|cats_phase2_retro|cats_5phase_skills_analysis|cats_10phase_skills_analysis|cats_llm_tournament_results|cats_deckbuilding_pass|cats_claude_strategy' HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src
```

The hits outside the owned files are the three the brief names, and none of them imports anything:

```
prompts/ultra_ai/cats.md:129:These come from earlier LLM-vs-LLM tournament play (`docs/games/cats_llm_tournament_results.md`):
scripts/play/clankers_llm_tournament.py:4:decks. Mirrors the cats_llm_tournament.py shape.
src/ai/clankers_llm_adapter.py:43:    """Inlined `claude -p` shellout (mirrors cats_llm_adapter.py pattern)."""
```

No module in `src/server` or `src/ai` loads adapters dynamically: `git grep -nE "import_module|__import__" HEAD -- src/server src/ai | grep -i "adapter\|llm"` prints nothing.

**No importer at the head.** `git grep -n "cats_llm_adapter\|CatsLLMAdapter" HEAD -- ':!docs'` prints one line:

```
HEAD:src/ai/clankers_llm_adapter.py:43:    """Inlined `claude -p` shellout (mirrors cats_llm_adapter.py pattern)."""
```

That line is a docstring in a CLK-2 file that this unit may not touch. It is not an import. `PYTHONPATH=. python3 -c "import src.ai.cats_llm_adapter"` ends with `ModuleNotFoundError: No module named 'src.ai.cats_llm_adapter'`.

**Cats tests.** `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats*.py`:

- At the head: `49 passed in 3.64s`.
- At the base (`hd-bots`, 7fdc571e6): `56 passed in 3.25s`.
- The difference of 7 is the `tests/test_cats_llm.py` ids.

**suite_diff.** `run_suite.py` at `b4963d51bfe97932b4484b1c111e0f729681c908` (pytest: `253 failed, 12134 passed, 24 skipped`, the same 253 failures as the base), then:

```
python3 suite_diff.py base.xml after.xml --deleted tests/test_cats_llm.py --direct base_direct.txt after_direct.txt
12418 base ids, 12411 after, 0 differences
exit 0
```

The suite ran at the last code commit. The report commit adds only this file.

## Test ids deleted (7, all in `tests/test_cats_llm.py`)

- `tests.test_cats_llm::test_llm_adapter_constructs`
- `tests.test_cats_llm::test_llm_adapter_returns_valid_choice_with_mock`
- `tests.test_cats_llm::test_llm_adapter_fallback_on_error`
- `tests.test_cats_llm::test_llm_adapter_pile_choice_with_mock`
- `tests.test_cats_llm::test_llm_adapter_pile_choice_accepts_short_name`
- `tests.test_cats_llm::test_llm_adapter_choose_activations_returns_empty`
- `tests.test_cats_llm::test_llm_adapter_invalid_slot_falls_back`

## Outcomes changed

None. suite_diff found 0 differences beyond the deleted file, so no id needed reruns for flakiness.

## Not done

Nothing. The brief was done as written.

## Breaks for others

These citations of the deleted files now point to nothing. None is an import.

- `prompts/ultra_ai/cats.md:129` cites `docs/games/cats_llm_tournament_results.md` (CATS-3).
- `src/ai/clankers_llm_adapter.py:43` and `scripts/play/clankers_llm_tournament.py:4` mention the Cats LLM files in comments (CLK-2).
- `docs/strategy/cats.md:115` cites `docs/games/cats_punchlist.md` (CATS-9).
- `docs/yard/research/hyperdraft-lessons.md:35,41,62,130`, `docs/yard/research/notes/hyperdraft-lessons.notes.md:179-181` and `docs/sets/clan_balance_plan.md:856` cite the deleted Cats documents and script as sources. The plan names no unit for them. The files are still in git history at 7fdc571e6.
