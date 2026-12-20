# T2 r4 p0, fixer: notes

- Start. Read the brief and the referee's report (`run/results/T2/r4/p0/referee.md`). Nine findings for the fixer; four for later stages (not mine).
- Lane: the gameplay lane of `only-skating`. The synthesis's work is uncommitted in the lane; I build on it.
- Late notes read at start: 201 rows, LN257 to LN629.
- Plan, one mend a finding: (1) gods' names in the intro's third picture and the Rest's blot, and "a blessing shows its god's name and sign" a must in the hand-off; (2) screens.json Neow and Rest marks say the act's god offers; (3) `price.later` names Act 1's two feats and that it grows; (4) Bailiffs listed in Act 4; (5) dated LN612 comment; (6) Velvet's shadow ends on the secret run; (7) `fight/skate-with` to `fight/redeem`; (8) the a4-free test holds the speaker; (9) search 4x4 and 8x4, mend the Lantern Men's row.
- Baseline in the lane: `test/story.test.ts` 79 of 79 pass.
- (9) done in the research list: searched "4x4" and "8x4" with names.py (MusicBrainz answered on the second and third try), taken recorded for both, the Lantern Men's row now says offered to T3 (synthesis 12). `names.py lint` passes.
- Harness gap found: `research.names-searched` reads only `name` and `title` strings of the bible's `story` export, so a name in `strings` (the feats) or in `gods` or `parties` goes unread. Filing ask `T2-names-strings` to harness.
- Late notes re-read at this append: 201 rows, last LN629, unchanged.
- Mends made: bible (intro's third picture and the pump room's blot name the gods by kind; `price.later` names Act 1's two feats and that it grows; Bailiffs in Acts 1 to 4; LN612 dated comments; Velvet's shadow ends in `a4-free`'s first picture; `fight/skate-with` to `fight/redeem`), screens.json (Neow and Rest site: the act's god makes the offer, a blessing shows its god's name and sign, the Rest's blot), synthesis (6.1, 6.2, 7.1 and 7.4 rows, 7.5, 8.1, 8.5, 8.6, 10, 12, 15, the cast table).
- Tests: story.test.ts 88 of 88. Each mend reverted alone fails its test (probe in my scratch, revert-probe.txt). Gate: 16 of 17, every gate passes; story.seams (advisory) fails on the pack alone, as before (LN547, T4's).
- Readers: map, acts, plan tests and five client tests pass; the game typechecks.
- Ask filed: T2-names-strings, to harness.
- Late notes re-read at this append: 201 rows, last LN629, unchanged.
- Late notes re-read before finishing: 201 rows, last LN629, unchanged. Report written: run/results/T2/r4/p0/fixer.md.
