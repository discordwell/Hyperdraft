# told lane: notes (observe, ahead, counts, scales, the text game's words)
- (start) Read all. Branch pelagic/told in ~/wt/told. Others only just started; writing against types.ts and floor.ts headers.
- 06:14 written in the worktree: scales.ts (countsRead, fallScales), say.ts (playWords, actWords, readPlay, readAct, saidOf), ahead.ts, observe.ts (FallView, narrate, tell, amountNow, eatsAhead). Not run yet. lead put Plays.read/Acts.read/TypedAt in core (9f9a87e7f). Next: counts.ts, names.ts in protocol, tests, merge the lanes.
- turn flags are `turn.miss`, `turn.wake`, `turn.ending` (round, 06:12).
- 06:22 committed on pelagic/told: all five files, protocol names.ts (typed plays and acts), protocol ahead.ts ("try <command>" in play.ts and session.ts), test/say.test.ts, test/ahead.test.ts (random fights, timing). Waiting on kernel's verbs, mana.ts, hand.ts, play.ts to run anything. round has test/helpers/hunt.ts (`withHunt`, `withCards`, `stage`). Next: test/observe.test.ts (eats, plates, text), then play whole fights by text and mend the words.
- 06:33 merged kernel a9e5366ba: say, observe, ahead tests pass (random fights told ahead = done). test/zz-tmp.test.ts is my throwaway (stats to /tmp/told_out.txt), never commit. Next: play by text, mend words, protocol test for typed plays, timing on a busy floor.

06:54 done-list stands. observe/ahead/say/counts/scales and the text game are on pelagic/told 5f2d991fa. Tests: say, ahead, observe, typed, scales. Left to others: Block words (lead), helpers/fixture.ts + game.test.ts + value.test.ts (old ink module).
