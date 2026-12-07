const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const BIBLE = `${ROOT}/docs/yard/noir/bible`
const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders, proven first on a film noir detective game set in Harrow, 1931. The owner wants a game that works and is fun on the first try, will not have time to playtest it, and has two standing complaints about earlier work: cards were samey, and mechanics did not do what their text promised. The deterministic TypeScript core, the full card and relic set, all of Act 1, search bots and a generated wiki exist in ${ROOT}/yard (read yard/README.md, then the parts of yard/DESIGN.md you need). The design is in ${BIBLE}: 01-mechanics.md (numbered rules, numbers, forks), 02-story.md, 03-build-and-evals.md, 04-cards-and-relics.md. At the start of this run: typecheck clean, 2,150 tests passing, wiki checks green.

Shared tree. Three other runs are editing ${ROOT}/yard at the same time: a balance run (core rules, sim, content numbers), a model-player run (protocol, a players package, the wiki), a client run (packages/client) and a read-only review. So:
- Edit only the paths your task names as yours. If you must change a file outside them, make the smallest change, and say so in your result.
- Commit only your own paths: \`git add -- <paths>\` then \`git commit -m "..." -- <paths>\`. If git reports index.lock, wait a few seconds and retry. Never run git stash, reset, checkout of files, clean, rebase or push.
- A test outside your paths may fail because another run is mid-change, and a module-resolution error may mean another run is installing packages. Rerun after a minute. Report a failure in someone else's path; do not fix it unless it is a one-line cause in your own change.
- Simulations: pass \`--workers 6\`, never more. The machine has 16 cores and is shared. Timing-sensitive tests can flake under load; rerun before believing a timeout.
- Keep progress in the notes file your task names (append as you go; if it exists, continue from it).
- Every real bug you fix gets a regression test. Mark anything the owner specified with a dated comment where the code encodes it (docs/yard/BRIEF.md lists the owner's asks).`

const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }, NUM = { type: 'number' }
