# Notes: the story's pictures fill the window (branch pelagic/openings, worktree ~/wt/openings)
Started 2026-12-22 17:23 UTC. My server: port 5341, `kill 1489995` stops it, log /tmp/openings-serve.log.
17:25 What a player sees today: the three pictures of the introduction (client/intro.ts, shell Intro.tsx) and the ending page (won, lost). Nothing in content/ sets MapRules.scenes or ActDef.ending, so there are NO scenes at an act's start and NO pictures before a won ending, though views.tsx `Pictures` would draw them. The words for them stand in bible/story.ts (a2-open, a3-open, a3-end).

17:57 state
- Done: the three opening pictures, the ending won and lost, and the shared panel for act scenes / ending pictures all fill the window. Words on a strip across the foot (client/scenes.tsx ScenePage). Pictures are new drawings in skin/story/.
- Shell: one optional field, Intro.draw; a game without it draws as before.
- Checked on the page: press anywhere, Enter, Escape, SKIP, the ? (keeps the screen), phone taps; motion off is still; planted ending pictures at both sizes. story.browser.ts: no faults at 1728x934 and 844x390.
- pelagic/screen d6a5925b9 merged in; four typechecks clean. Whole suites and the size of the first load run on w2.
- Weak: content has no act scenes and no ending pictures (words are in bible/story.ts: a2-open, a3-open, a3-end), so nobody sees them. A picture with no words (a3-end's third) would get an empty strip on a desk. At 667x375 and 2560x1080 the design box leaves the page's ground beside the picture, as on every Pelagic page. At 1024x768 the sides are cropped.
