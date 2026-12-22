const COMMON = `Read (a local file) before anything else.

GOAL. Pelagic is a roguelike deckbuilder in the deep sea. Its rules engine was made anew on 2026-12-22; its fight screen was made for the old rules and has just been finished by its own maker. You join the two, so that he can open the game and play the new starter, the two first builds (Bones and Rise), the ink and the mana stones, by mouse, with every number shown before it happens.

READ FIRST, in this order: ~/coordinator/contract/CLIENT.md (the plan: what each file does, what breaks, how each new rule looks on the screen, who owns which file, the shapes agreed; it is the contract), ~/coordinator/reference/pelagic-screen.md (what the owner decided about this screen: it stands, word for word), docs/yard/pelagic/anew/rules.md (the law), docs/yard/BRIEF.md section 5.99 (what he told another agent of every game: it binds this one), and the engine's side: yard/games/pelagic/mechanics/{types,how}.ts, mechanics/fall/{observe,ahead,say,words}.ts. The board ~/coordinator/board.md has the last word where it is newer: read its last 60 lines, and write there as "HH:MM <lane> -> <lane>: ...".

RULES.
- You write only the files of your lane (CLIENT.md section 4). A wish for another's file is a line on the board. The engine (mechanics/, content/) is not yours: a fault there goes on the board as "-> lead" with the case that shows it, unless it is a line or two that the page plainly needs; then mend it, say so on the board.
- The rule for playing a card (fight.tsx) is shared with the other games: change it only as the plan's (a) to (f) say.
- Nothing that the owner decided is undone: the list at the top of CLIENT.md. No words where a picture says it. A number shown is the number that comes.
- Look at what you make: play it in a browser with a real mouse at 1728 by 934 (packages/shell/gfx/browser.ts starts one; the site's dev server or a build, see yard/README.md), take pictures, open them. At most ONE browser run of the whole client at a time over all lanes: the shell's browser slot keeps that by itself; say on the board when a run of yours will take more than three minutes. A phone in landscape is looked at once, at the end of your lane.
- The machine is busy. Typecheck: \`npx tsc -p games/pelagic/client/tsconfig.json --noEmit\` and \`npx tsc -p games/pelagic/client/test/tsconfig.json --noEmit\` from yard/. Suites run on the worker: \`~/coordinator/on-worker.sh <your worktree> "npx vitest run --config games/pelagic/client/vitest.config.ts --maxWorkers=4"\` (it takes your last commit).
- LAND SMALL AND OFTEN. When a piece of yours works: commit; \`git merge pelagic/screen\`; typecheck; look that a fight still opens, a card goes down by drag, a fish is placed, END TURN brings the next turn; then \`git push . HEAD:pelagic/screen\` (a fast-forward; if it is refused, merge again). The lead hosts pelagic/screen as it stands, several times today, so it must always be playable.
- Commits: plain messages beginning "pelagic: ", no Co-Authored-By line. Never git stash, reset, clean, rebase, force; do not push to origin. Never stop a process you did not start. The repository is public: no machine name, address, key or private path in it, and nothing about how the owner plays. When the owner asked for an exact detail, keep its dated comment. A real bug gets one test; a tiny mend none. Do not start agents. No stage loop (\`pnpm yard advance\`).
- Notes in ~/coordinator/notes-screen-<lane>.md as you go; continue from them if they exist.
- One pass of making and one look of your own: no second round of polish. Report when your list stands.`

const REPORT = { type: 'object', required: ['branch', 'commit', 'stands', 'missing', 'weak'], properties: {
  branch: { type: 'string' }, commit: { type: 'string', description: 'full sha' }, stands: { type: 'string', description: 'what a player can do now, in a few lines' },
  missing: { type: 'array', items: { type: 'string' } }, weak: { type: 'array', items: { type: 'string' }, description: 'what you think is weak on the screen, plainly' } } }
const FOUND = { type: 'object', required: ['faults', 'joys', 'checked'], properties: {
  faults: { type: 'array', items: { type: 'object', required: ['what', 'expected', 'got', 'repeat', 'severity'], properties: {
    what: { type: 'string' }, expected: { type: 'string' }, got: { type: 'string' }, repeat: { type: 'string', description: 'seed and steps, or a picture\'s path' }, severity: { type: 'string', enum: ['stops play', 'a number lied', 'unclear', 'small'] } } } },
  joys: { type: 'string' }, checked: { type: 'string' } } }

phase('Step 0')
const zero = await step('step0', `${COMMON}

YOU ARE STEP 0, alone in client/ until you are done; five builders wait for you, so take the shortest way that is right. Your worktree is ~/wt/screen on branch pelagic/screen-0 (make it if it is not there: \`git worktree add ~/wt/screen -b pelagic/screen-0 pelagic/main\`, then a sparse checkout of art-runs/yard-delve/final/voxel docs/design docs/yard scripts yard, then \`pnpm install --frozen-lockfile --prefer-offline\` in yard/). Merge origin/play/pelagic-b (the finished screen; where its engine files conflict with the new engine, the new engine's stand; where the shell conflicts, look at what each side wanted). Then do CLIENT.md section 4 "Step 0" whole, with section 2's table and the agreed shapes and stubs, and hook in the sound (audio: one line in index.tsx, its table, the one assertion).
DONE when: both typechecks are clean; a fight opens and ends by mouse (lay a source, cast, place a fish, END TURN, win and take a card); the stones of Act 2 can be chosen by plain buttons; the walked frames reach Act 3. Then make the branch the lanes start from: \`git branch pelagic/screen HEAD\` (or fast-forward it), and say on the board "step0 -> all: branch from pelagic/screen <sha>".`, { phase: 'Step 0', schema: REPORT })

phase('Build')
const LANES = [
  ['reading', `YOUR LANE: 1, Reading (shape, engine, turn, after, slice, undo, gestures, index). Section 3.1 whole and first: \`ahead(t, held)\` for a card, an Act, an ink and a fish, because all the others show what it answers; land it within your first hour. Then the draft with r, h2 and a guard beside s or e; strikes by ref; After from Told; undo of Acts, ink and stones; the test "what is promised is what comes" over random plays, Acts and inks.`],
  ['hand', `YOUR LANE: 2, Hand (new play.ts, fight, table, cards, skin, new stones.tsx, spent.tsx). In this order: 3.2 (drop a card on what it is for; any number; the spent pile), 3.3's hand side (young or whole), 3.4 ink (~/wt/toys/yard/games/pelagic/toys/ink is the ink toy, made on the same water: take its arms, its cloud and its timing), 3.10, the stones drawn.`],
  ['water', `YOUR LANE: 3, Water (board/board, hold, live, stand, pins, measure, size, water; body). In this order: Rise and Act (3.5, 3.6), rings and pale shapes for what a held card would do (3.1, 3.3), a lane for each strike by ref and who makes room on a full floor (3.8, 3.3), then the eat notice, the three stages and the arrivals (3.9).`],
  ['motion', `YOUR LANE: 4, Motion (beats; board/scene, draw, skin-paint, cast, sea, stage). In this order: strikes one after another as the engine tells them (3.8), joins, sinkings, making room, ink in the water, Sting, Dazzle, growth, Rise, Act; long chains (five in full, then a counter, always hurried by a press); stages and arrivals; the drawing of the two green buttons. Every follower has a figure of its own now with its own strike: use it.`],
  ['between', `YOUR LANE: 5, Between fights and words (stops, shop, gang, views, bar, grid, behind, words, glyphs, art, flat, facts, hard, intro, credits, dress; skin/ui.ts, skin/windows.ts). 3.11; the marks (Act, Rise, Stung, Dazzled, stages, stones); the scripted frames; words by the wiki's own terms; the first fight's guide in the shell's own way (the tutorial of GameClient, wiki/Tutorial.tsx: a few steps, each a few words beside the thing to touch), because he asked of every game for "the explanation of idiosyncratic mechanics at the beginning": here strike, guard, eat, and ink; and the weight of the page: keep it light: measure what the first screen and the first fight wait for, gzipped, and put off what the first fight does not need (the sound's beds, the wiki, later acts).`],
]
const built = await parallel(LANES.map(([name, brief]) => async () => ({ lane: name, ...(await step(`build:${name}`, `${COMMON}

STEP 0 IS DONE: ${zero.stands} (missing: ${zero.missing.join('; ') || 'nothing'}). Your worktree is ~/wt/scr-${name} on branch pelagic/scr-${name}, cut from pelagic/screen (make it as step 0 made its own if it is not there).

${brief}`, { phase: 'Build', schema: REPORT })) })))

phase('Play')
const played = await step('play', `${COMMON}

THE FIVE LANES HAVE LANDED on pelagic/screen: ${JSON.stringify(built.filter(Boolean).map((b) => ({ lane: b.lane, stands: b.stands, missing: b.missing, weak: b.weak })), null, 1)}
YOU PLAY IT, with a real mouse at 1728 by 934, in a worktree of your own (~/wt/scr-play, detached at pelagic/screen), as someone who has never seen the new rules: the title, a new run on Hard, the first three fights whole, a reward each, a Rest or a shop; then from a start you set, one fight in Act 2 with a real Bones deck and one with a real Rise deck (games/pelagic/players/decks.ts). Before you let anything go, note what the screen promises, and after, whether it came. Look at pictures of every new thing: a held card over each thing it can name, ink of one, two and three cards, young and whole, a full floor, Rise, Act, stones, a dark hunter, a hunter that strikes twice, a foe that will eat, a chain of twenty. Then ten minutes on a phone in landscape. Faults first; then in \`joys\` what was a pleasure. Change nothing in the repository.`, { phase: 'Play', effort: 'high', schema: FOUND })

phase('Mend')
const mended = played.faults.length === 0 ? null : await step('mend', `${COMMON}

THE SCREEN IS WHOLE on pelagic/screen, and a player found these faults:
${JSON.stringify(played.faults, null, 1)}
All of client/ is yours now. Worktree ~/wt/scr-mend, branch pelagic/scr-mend from pelagic/screen. Repeat each, find its first cause, mend it there; those that stop play and numbers that lied first. If one follows the plan or the owner's own decision, say so and leave it. Then play one fight whole by mouse, and land on pelagic/screen.`, { phase: 'Mend', schema: REPORT })
return finish({ zero, built, played, mended })
