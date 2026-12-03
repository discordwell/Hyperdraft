# Client run screens notes

Run: client run screens (packages/client/src/run, test/run), 2026-12-03. Spec: docs/yard/noir/ui/SPEC.md §7.

## Scope
- The task names `src/ui/run`; the skeleton's README gives the run area `src/run/` (no `src/ui/`
  exists). Took `src/run/` and `test/run/` as mine, to keep the skeleton's layout table true.
- Base: df4825ee. Skeleton screens exist for every run view (plain React, functional, unstyled).

## Expected behaviour (written before building)
- Title: plate with code rain, HYPERDRAFT YARD over "Four Dollars", "Harrow, 1931"; CONTINUE shows
  the save's act, day, HP, case; NEW RUN; guided cellar first on first launch; WIKI new tab;
  SETTINGS; CREDITS; profile line (runs played) once a run has finished.
- New run: REGULAR / HARD with one line each; HARD links the wiki's difficulty page; when a save
  exists, says the run in progress will be replaced.
- Board reads as a case file: lead cards as manila folders with a typed slip, hint glyph tab,
  OPEN TO DAY / LAST DAY, PAYS, IF COLD, same-case and pushed-out-tomorrow warnings,
  must-follow line; calendar with past days' labels from the journal; day line from leadGone.
- Off-duty: REST shows the sampled heal; STUDY names how many upgrades; FENCE shows gold.
- Study: each pair before/after with changed words underlined, UPGRADE, + stamp after.
- Fence: Rosa, list price struck when discounted, NEED n MORE, SOLD, removal dialog.
- Reward: receipt (case, turn, heal, gold, relic), 3 faces at reading size, SKIP; boss relic tiles.
- Over: won/lost header, account: act and day reached, the case that ended it, cases closed with
  turns and HP cost, deck, relics, seed + COPY, AGAIN/NEW RUN.
- Settings: volume per bus, speed, motion (applied: reduced-motion attribute), margin notes.

## Progress
- Built: style.ts (run CSS from tokens only, installed once), parts.tsx (RunScreen, DeckStrip, Bulb, Rain,
  useAnim), account.ts (daysDone, dayLine, runAccount, LCS changedWords). Rewrote Title, NewRun, Board,
  Calendar, LeadCard, Rest, Reward, Fence, Study, Over, Room9, Settings, Credits, IntroCard, Drawers.
- Shared changes (additive, small): journal.ts gains optional hp/turn/closeHeal; session.ts fills them and
  records a run's cold open in the profile when the run starts (was: only at run end, so an abandoned run
  dealt the same cold open again; regression test test/run/account.test.ts).
- Fixed: NewRun's difficulty link pointed at wiki/difficulty.html; the page is wiki/mechanics/difficulty.html.
- Fixed: AGAIN after a Hard loss started a Regular run; it keeps the run's difficulty now.
- Board: "+N LEADS" sticky button never showed (sticky inside an absolute-children scroller); now a pair
  of scroll buttons on the day line's right. Lead text fits its folder by stepping 14 -> 11 px (useFitText),
  since spec says the whole text shows; long Act 1 texts overflowed at 1024 and with 5 leads at 1440.
- Fence at 1024: one row of six hand-size faces, Rosa as a strip at the bottom (spec said two rows of three;
  0.8x faces cut text, two rows did not fit 732 px).
- Verified in Chromium (scratch script, built site): title first/continue, new run, intro, board day 2/10 at
  both sizes, rest beat, drawers, study before/after, fence + remove dialog + bought, reward + ghost, boss
  relic, over won/lost, Room 9, casebook. Dev server HMR reloads (other runs' edits) broke long flows; used
  a scratch build + static server instead.
- Title: a finished run's save no longer shows as CONTINUE (HP 0 for a loss read as a continue, against the
  owner's "no continue after a loss"); it shows THE LAST RUN'S ACCOUNT, opening the summary, and NEW RUN is
  primary. NEW RUN's "replaces the run in progress" line only shows for an unfinished run.
- Won summary: the ending panel shows only when real art or a stand-in exists (the typeset placeholder read
  "ENDING"); otherwise a CASE CLOSED stamp and Fenn's last line (story §5).
- e2e/run-screens.spec.ts (new file in the shared e2e folder): title save/profile, NEW RUN over a save, board
  folders whole at both sizes + Rest, Study diff + stamp, lost Hard run (Room 9, account, title, AGAIN on Hard).
  Ran it with run.spec and screens.spec on port 4319 through a scratch config (4318 was in use): 11 passed.
- Checks at the end: pnpm typecheck clean; vitest packages/client 22 files, 96 tests passed.

## Not done
- The WIKI link is `wiki/index.html` beside the page (a theme token); the client build does not put the wiki
  there, so on the built site it 404s until hosting places packages/wiki/dist at wiki/.
- Leaving leads (cold, sour, pushed out) are not animated off the board: the board draws the newest
  observation, so a gone lead is already gone; the day line says what happened. Arrivals pin in.
- Walking the beat (rule 111) is drawn but not seen in a browser: no driven run reached it.
- Room 9's "Mayor" scene stays ineligible until the profile records Hale seen (Act 3).
- 8e6d34ea: e2e check that a five-lead board at 1024 (greedy seed 7, day 10) scrolls to its last lead; 6/6 passed.
