# T2 r2 p0 synthesis: notes

- 2026-12-19. Started. Lane: the gameplay lane of only-skating. Scratch: the stage's scratch, seat synthesis.
- Late notes read at start: 116 rows, LN257 to LN544. Mine beyond the launch list: LN534, LN543, LN535 (the hook is
  the owner's sentence, exactly), with LN494, LN505, LN506.
- Read: the brief, the three judges. Rows judge ranks 4, 2, 3, 1, codex; buildable 2, 1, 4, 3, codex; bold 3, 4, 1, 2,
  codex.
- Decided the frame of the work: every key of the bible stays (scenes, groups, follow-ups, page, parties, string
  paths), because the pack, the mechanics and the client read the bible by key. Lines, pictures, facts' wording, the
  parties' weapons and one party's name change. No fight is added to `page` this round: the send-back says the outline
  and parties stand, and a new piece needs a room and a foe that are T3's and T4's. Offered pieces go in the document.
- Base lines: draft-4's. Act 3's late scene: draft-1's conditional threat. The drop: draft-3's, once, as the boss opens
  (the pack already fights the lord in the bowl, with a Fill It In move). Gods in lower case (all three judges).
- Written: `bible/story.ts` (124 lines and 11 story strings, 1,077 words; the build had 156 and 20, 1,504 words),
  `game.json` hook (LN535), `bible/owner-words.json`, `bible/screens.json` (14 marks said again), `content/intro.ts`
  (the intro's answer), `content/act2.ts` (the foe's name, Bought Skater), tests in `test/story.test.ts` and
  `test/map.test.ts`.
- Research: the owner's description failed row grimdark-3 (the tagline). Q-grimdark-8 was T2's to answer. Narrowed the
  row to "there is only war", added his words to belongs/own.txt, amended research.md and grimdark.md where the old
  sentence became false, and the research's own test. Its 23 tests pass; the hook passes `belongs.py check`.
- Tests: the game's fast tests pass (31 files, 521 tests). The client's tests fail 10 of 199 in this lane: 9 fail at the
  base too (the gameplay lane's checkout holds no art run), and one is new: looked.test.tsx wants a loss line.
- Late notes re-read at this append: 116 rows, unchanged.
- Read every line aloud in play order. One changed for reading cold: the Bought's "Take one of my debts. They don't
  mind who pays." (it said "one of mine"). The first home now opens on Velvet's "Nice line down the steps, kid.".
- Written: `docs/yard/only-skating/words/VOICE.md` (five rules for a line, the people, the wrong lines, the list
  without the words of the parts' names), `docs/yard/only-skating/story/synthesis.md` (its tables printed from the
  bible and the screen marks by a script in scratch).
- Asks filed in `run/asks.jsonl`: `T2-client-pins` (graphics), `T2-lane-art` (harness), `T2-close-picture` (harness).
- Names: 35 rows taken from the draft seats' searches of today; 68 more searched by four workers in scratch, then
  merged into `research/names/searched.json`.
- Gate, first run on the new story: 15 of 17 pass. `research.names-searched` waits on the searches; `story.seams`
  (advisory) lists the content's order, as at the base.
- Late notes re-read at this append: 116 rows, unchanged.
- Names: 108 searched and judged today (35 from the draft seats, 73 here; MusicBrainz did not answer for 34). The
  research's names table printed again; `names.py lint --research` exits 0; the research's 23 tests pass.
- The mechanic's files are left as they were (their comments still say the Owing), so a story stage does not move the
  mechanic's hash.
- Late notes re-read: 118 rows. LN545 and LN546 came in at 17:20Z, both T3's. LN545 (three parts drawn at random at
  the opening choice) is named in the document's 6.4 and its hand-off to T3, and the test's guard steps aside when
  the pack shows three.
- Gate, last run: exit 0. 16 of 17 pass, all five gates. `story.seams` (advisory) lists the content's order, as at
  the base.
- Tests, last run: the game's fast tests 521 pass; the pack typechecks; the client's tests 10 of 199 fail in this
  lane (9 at the base, 1 for the loss line).
- Report written: `run/results/T2/r2/p0/synthesis.md`. Late notes re-read before finishing: 118 rows, unchanged.
