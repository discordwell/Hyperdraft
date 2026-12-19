# T1 r1 p0 fixer: the verifier's nine findings, fixed

Stage T1 (research), game `pelagic`, round r1, part p0, 2026-12-19. The words lane, on `b77a9f0a8`, uncommitted (the
stage's end commits). Every path below is from the lane's root, or `run/` for the run folder. "The folder" is
`docs/yard/pelagic/research/`. Notes: `run/notes/T1-r1p0-fixer.md`.

## What was fixed

| # | Finding (worst) | Fix | Regression test |
|---|---|---|---|
| 1 | The Nauctis copy check misses the guide's whale falls (2) | The quote is checked in the owned unit's saved copy of the guide (owned R4): whale demigods' "fallen carcasses create pockets of divinity across the ocean floor". New belongs row `owned-38` (a copy-check row). owned.md sections 1, 2, 5, 6 and Q-owned-6 name it. research.md findings 1 and 9, 4.3's "What the frames must clear" (F-deep-3 kept to the real whale fall, with no god in it), 4.4, section 5, the section 8 Nauctis row and 9.1 name it too. deep.md's F-deep-3 and Q-deep-6 say the same. | `test_research.py` Owned.test_nauctis_s_copy_checks_cover_every_nauctis_row |
| 2 | The belongs list lacks Magic's card art and rules text (2) | New rows `owned-39` (card art, read by eye) and `owned-40` (rules text wording, read by eye against Scryfall's text). Sources: Scryfall's notice, "The literal and graphical information ... including card images" (owned R23), and the Fan Content Policy, which lists "pictures", "artwork" and "text" as Wizards' IP (owned R29). owned.md section 2's two rows now point at them, and research.md section 5 says "owned's 40 belongs rows". | Owned.test_each_thing_ln2026_names_has_a_home |
| 3 | `answer` is not tested for its numbers (2) | Seven tests. Section 7.2's three printed outputs must equal `answer`'s whole output. Its other quoted runs are pinned. S is checked against R3's fit, written in the test apart from `table.py`. A second pip and a gold spell must each ask more, and the largest colour must be named first. | `mana/test_table.py` Answer (7 tests) |
| 4 | The D2 test knows three of Magic's Steam apps (1) | MAGIC_APPS now holds all eight apps that Wikidata gives a Steam application ID (P1733). Steam's appdetails returned screenshots for five of them on 2026-12-19: 49470, 97330, 213850, 316010 and 2141910. Commons file titles, less "File:" and the extension, are checked against `titles/` (the 139 committed titles: no hit). | Data.test_a_magic_reference_under_any_name_is_found (213850, 97330 and "File:Black Lotus.jpg" planted) |
| 5 | 4.4's names check reads five of its bullets (1) | `names_4_4` reads every bullet except "Kept off" and "The owner's own words", and fails if a named bullet is missing. | Names.test_a_magic_name_planted_in_section_4_4_is_found (a card title planted in the frames bullet) |
| 6 | The land drops rest on a reading that is not Karsten's text (1) | `table.py` now follows R1's six-card rule word for word: bottom a spell "if we drew three or more spells". `tables.json` was rebuilt. The R1 checks do not change. Three on-the-draw cells move up by one (3CCC at 30 cards, 1CCCC at 32, 5CC at 39), and so do the land drops. mana.md section 4 is now `md`'s output. 3.3 states the other reading and what it would change. The numbers in 5.1, 5.4 and 7.2 and the findings were measured again: 15 cards 76.2% and 49.4%, 40 cards 72.3% and 52.4%, three colours 64.3% and 43.8%, and 78.1%. research.md finding 6 was updated to match. | Hypergeometric.test_london (the brute force's bottoming is now written from the text), Hypergeometric.test_a_six_bottoms_a_spell_once_it_holds_three, Tables.test_mana_md_section_4_is_what_md_prints |
| 7 | "Her Mark's Diver" does not use the word "deep" (1) | `yard/packages/content-noir/src/act2/enemies.ts` holds both the Deep Shift and the Diver. what-binds.md item 3, its copy row and R7, and research.md finding 11 and section 8, now name the Deep Shift (house-61). The count of three holds. | Binds.test_every_spent_deep_name_is_named |
| 8 | kin and foe lean opposite on the computer's play (1) | Re-read at the sources (kin R5, foe R22). Duels' "excellent 99% of the time" is the makers' aim, and Forge's wiki says "easy to overcome knowing its weaknesses". kin's headline, research.md 2.2 and finding 4 now say only what the sources hold. research.md 10.2 lists the lean and sends the measure to T5 (Q-foe-4, Q-foe-5). | none: a reading of sources, with no rule in code or data for a test to hold |
| 9 | An untagged directive, look.md (1) | Reworded so that it ends in its own tag. A stricter tail rule then found four more caption tails (engine-costs.md 261, look.md 199 and 646, what-binds.md 142), and each was reworded to end in its tag. | Tags.test_no_claim_follows_a_block_s_last_tag, Tags.test_a_directive_after_the_last_tag_is_found |

Each test was shown to fail without its fix:

- The four `answer` breaks the verifier named, plus the old six-card reading, each fail the mana tests.
- Eight reverts of the research fixes, each on a copy of the folder, each fail their test.

Both runs are scripts in my scratch folder.

## Checks at the end (exit codes, all 0)

- `pnpm yard check --stage T1 --game pelagic` in the lane: `research.tags` passes, examined 2,021. 58 references, 276
  pictures, 0 failed.
- `tags.py --dir`: 11 files, 1,963 blocks, 2,323 citations, nothing listed.
- `belongs.py lint`: 9 files, 299 rows. `belongs.py check ... --section "4.4"`: no hit.
- `titles.py lint`, `names.py lint --research`, `refs.py verify` and `mana/table.py again`.
- `mana/test_table.py`: 24, OK.
- `test_research.py`: 15, OK, in 122 s. Each `titles.py check` call takes about 18 s.

The gate list in research.md carries these counts. No file shrank.

## Ask filed

- `T1-tags-tail-clause` (to the harness, `yard/tools/research/readers.py`): the gate's tail rule passes a lower-case
  clause after a tag's ":" or ";". That is how finding 9's directive and the four caption tails passed. Until the
  harness changes the rule, `test_research.py` holds the stricter rule for this folder. The gate does not depend on
  the ask.

## Decisions

- **Karsten's six-card rule is read as written.** The other choice was to keep "four or more" and disclose it. That
  reading brings a 4-source, 3-spell hand nearer his stated aim of three sources and three spells. Evidence: the
  mulligan is named `london-karsten-2022` and cited to R1, whose text says "three or more". Both readings pass every
  published check. To overrule: restore the `keep == 6` branch of `_london_bottom` to `min(k, max(0, s - 3))`, then
  rebuild `tables.json`. `test_a_six_bottoms_a_spell_once_it_holds_three` and the brute force will name each line to
  change.
- **The demigods are a copy-check row** (kind mechanic, no match strings). They are not a place or a name, because
  the guide names no place or person for them, and the overlap is with an idea: power drawn from a fallen body. To
  overrule: change `owned-38`'s kind.
- **Rules text is an eye row with no match strings.** Magic's zone and action words are an open question for T3
  (Q-owned-7), so they are not made match strings here. To overrule: add phrases to `owned-40`'s match.
- **Magic's Steam apps come from Wikidata**, and all eight are held, including the three that return no
  appdetails today. To overrule: edit MAGIC_APPS.

## Late notes

Read at the start, at each append to the notes and before this report: LN2001 to LN2035, none added while I worked.

## Done

- All nine findings are fixed at their cause, each in the folder, as listed above.
- Every fix but finding 8's has a regression test, and each test fails without its fix.
- The gate, the tools and both test files pass in the lane.
- The ask `T1-tags-tail-clause` is filed.

## Open

- Nothing of mine. The ask `T1-tags-tail-clause` waits on the harness and holds nothing up.
- Not re-read this round, as the verifier also left them:
  - foe R34 (Draftsim) and R36 (the determinization paper);
  - the parity rows beyond the two the verifier read;
  - the five look directions' distances and delve's 0.29. These need the other yard looks' screens.
