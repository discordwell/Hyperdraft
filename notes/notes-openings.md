# Notes: the story's pictures fill the window (branch pelagic/openings, worktree ~/wt/openings)
Started 2026-12-22 17:23 UTC. My server: port 5341, `kill 1489995` stops it, log /tmp/openings-serve.log.
17:25 What a player sees today: the three pictures of the introduction (client/intro.ts, shell Intro.tsx) and the ending page (won, lost). Nothing in content/ sets MapRules.scenes or ActDef.ending, so there are NO scenes at an act's start and NO pictures before a won ending, though views.tsx `Pictures` would draw them. The words for them stand in bible/story.ts (a2-open, a3-open, a3-end).
