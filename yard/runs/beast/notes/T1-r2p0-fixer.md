# T1 r2 p0 fixer: notes

- 2026-12-10: started. Late notes read: LN6 to LN12, no new rows. No open ask addressed to words.
- Findings to fix (verifier r2): 1 `entries.py check` passing unsettled untested; 2 tail rule bypassable (reads only the first char after the last tag); 3 licence.md:363-366 untagged tail; 4 "Beast Animations" cited to R1-R4/R31 that do not name it; 5 eight small untested rules. Also genre R47 "holds loosely" (only the task force gains tickets by damaging SCPs).
- F2 fixed: readers.untagged_tail now lists a sentence after any later stop and a space (any opening: lower-case, code span, link, bracket, quote), not only one that opens right after the tag with a capital or digit; a small abbreviation list (e.g., p., vs.) ends no sentence; reported line and text read from the block's text. On the data it lists exactly the verifier's two blocks: licence.md:364 and format.md:9.
- F3 fixed: licence.md "What it means for beast" tagged per sentence; pointer cited to the rows (licence-8 to -11, emblem licence-7). format.md legend: tag moved to the legend's end.
- F4 fixed: fan wiki page "Beast Animations" read via its API (revision 23265: formerly MrBeast 3 and MrBeast 2, inactive). Added format R57; format.md 6.1, research.md finding 12, belongs format-5 why cite it; research.md belongs table reprinted from belongs.py table (one row changed).
- genre R47 tightened: both sides win tickets by escorts, only the task force by damaging SCPs (wikitext read via API, revision 8970).
- Late notes re-read: LN6 to LN12, unchanged.
- F1 and F5 tests added: entries Check gains an unsettled entry (SCP-682) and its exit 1; Rule gains _image tag, footer licence, revision before; tools gain tail shapes (12 listed, 3 kept, wrapped-line line), empty owner + match twice, whole words; refs gain the asked Commons width (= measure.py W), a 1700x1080 upscale, a refused medium.
- Mutation run on a scratch copy (scratchpad fixer-r2/mut, muts.py): 16 breaks, each caught by its new test (the r1 tail rule, digit start, bold lead, tail line, abbreviations, stop rule, opening marks; whole words, empty owner, match twice; check unsettled, _image, footer, revision before; Commons 1280, medium).
- research.md gate counts updated: 208 blocks / 144 citations, 1,170 / 1,294; tests 32 / 28 / 34. All checks: tags 0, lint 0 (263 rows), check 4.4 0, suites OK, references 41 / 243 / 0 failed.
- Late notes re-read: LN6 to LN12, unchanged. No open ask to words. Next: report.
- Report written: run/results/T1/r2/p0/fixer.md. Late notes read at the end: LN6 to LN12, no new row.
