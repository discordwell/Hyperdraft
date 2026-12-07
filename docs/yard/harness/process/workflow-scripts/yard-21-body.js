
// ---- yard-21: right-click to see a card upgraded; look before you spend a day off
const HUB = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hub'
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B). The owner is playing it and asked on 2026-12-06 (${MAIN}/docs/yard/BRIEF.md 5.9 once written; quoted here, binding):
> when I right-click on a card, I should be able to see the upgraded version or what it would look like upgraded. I should be able to back out if I want to check the study to see what I can upgrade before forcing a spend. Now if I see the shop once I've seen the inventory, you can't really back out, and same for healing.
The maintainer's reading: (1) anywhere a card is shown (hand, the deck and every pile, a card reward, the Fence's wares and its removal picker, Study's picker, the wiki inside the client if it shows cards), right-click shows that card's upgraded face (an upgraded card shows that it is already upgraded), with what changes marked, and closes on release, Esc or any click; long-press does the same on touch; the browser's context menu never opens over a card; a keyboard path exists (for example holding a key while a card is focused or hovered). (2) Study, Rest and the Fence can be entered and looked at without spending the day: Study shows every card it can upgrade with its upgraded face, Rest shows the heal, the Fence shows its wares, prices and removal; BACK (and Esc) returns to where you came from with the day unspent until you do the thing (upgrade a card, rest, buy or remove); re-entering shows the same wares (no rerolling by backing out: the Fence's roll is keyed by act and visit, rule 129, so a backed-out look must not count as a visit). After the first thing done there, the day is spent and the screen says so. The current "ask" card before a day off (the hub look's fix) becomes this look-first scene rather than a second prompt.

Where: the git worktree ${HUB} (branch \`yard-hub\`, the newest client; pnpm installed; run commands from its \`yard/\`). Work only there and commit as you go; push when your step is green (\`git push\`). Never run git stash, reset --hard, clean or rebase. Leave yard/packages/client/public/audio/CREDITS.md and src/audio/manifest.gen.ts uncommitted if the music step rewrites them. Another run is changing game rules and cards on another branch (yard-core2); keep your core changes small and additive so they merge.

The two loops (BRIEF 5.6, binding: "just a gameplay loop and a graphics loop"; "We'll do the full integration test once at the very end"; yard/loops/README.md): rules and observation changes are proven in the gameplay loop (\`pnpm game\`; \`node packages/sim/bin/trace.ts\` must stay byte-identical unless a rule changed, and a change re-records it with \`--write\` and says why), screens in the graphics loop (\`pnpm gfx\`, \`pnpm gfx:input\`), with YARD_ART_OUT=${ART} for any client build. Every real defect gets a regression test; the owner's asks are marked in code with a dated comment (2026-12-06). The owner reads by eye (BRIEF 5.4): few words, symbols and numbers, tooltips for the rest. Close every browser and server you start. Do not touch ${MAIN}/art-runs/yard-noir/review/play-build-1204 (the owner's live build; the maintainer refreshes it).`

const peek = async () => {
  phase('Build')
  const build = await step('peek:build', `${HEAD}

Your task: build both. Notes file: ${HUB}/yard/notes/peek.notes.md (append as you go; continue from it if it exists).

1. Read how a day off is taken today in core (packages/core/src/run/off-duty.ts, observe.ts StudyView and FenceView, the bible rules on Study, Rest and the Fence in docs/yard/noir/bible/01-mechanics.md around rules 105 to 112, 129) and in the client (packages/client/src/run/hub: Office, CityMap, District, the DayOffAskCard, the Fence and Study screens). Decide the smallest correct shape: for example a look that the board observation already carries (StudyView's upgrades, the heal, the Fence's wares for this act's next visit, computed without spending or rolling anything new), or a BACK action on the Study and Fence screens legal until the first upgrade, purchase or removal. Whatever you choose, the hidden-information tests hold (the look shows only what entering would show), the bots are unaffected unless you say why, and the rule text says it in the player's words (rule numbers stay).
2. The upgrade preview: one component used everywhere a card face is drawn, reading the card's upgraded face from the observation (add it to the card view if it is missing; a contract change proven by \`pnpm game\`).
3. Tests: a core test that backing out of a look leaves the run byte-identical and the Fence's wares the same on re-entry; gfx:input specs that right-click a card in the hand, the deck view, a reward and the Fence and see the upgraded face (and the context menu suppressed), long-press on touch, Esc closes; that Study, Rest and the Fence each open, show their contents, and BACK returns with the day unspent (the day strip and days-off pips unchanged), then that doing the thing spends it. Each test fails on today's code.
4. \`pnpm game\`, \`pnpm gfx\`, \`pnpm gfx:input\` green; screenshots at 1440x900 and 1024x768 of the preview on a card in hand, in a reward and in Study, and of each day-off scene before and after committing, in ${HUB}/yard/packages/client/shots/peek/. Commit and push.`,
    { phase: 'Build', model: 'opus', schema: S({ design: STR, built: ARR, contract: ARR, rules_changed: ARR, tests: STR, shots: ARR, open: ARR, commit: STR }) })

  phase('Look')
  const look = await step('peek:look', `${HEAD}

Your task: an independent look as the owner would play it. You change no code. Report: ${HUB}/yard/notes/peek-look.md (commit it and push).

What the builder says it did: ${cut(build.design, 1200)}; built ${cut(build.built, 2000)}; open ${cut(build.open, 600)}.

Build the client with the real art, serve it, and play it in a browser at 1440x900 by mouse and at 1024x768 by touch: right-click every kind of card you can find (hand, deck, draw, discard and exhausted piles, a reward, the Fence's wares and removal, Study's picker, an already-upgraded card, a curse or junk card with no upgrade, a drink card) and say whether the preview shows the right face, marks what changed, never covers what you needed, and closes as expected; then enter Study, Rest and the Fence from the office, the map and a district, look, back out, check the day is unspent and that the Fence shows the same wares on re-entry, then commit and check the day is spent. Look for any way to reroll or to learn something entering would not show. Compare with the owner's three sentences, one row each: met, partly or not, with screenshots. List defects worst first.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, owner_table: ARR, defects: ARR, commit: STR }) })

  const fix = await step('peek:fix', `${HEAD}

Your task: fix what the independent look found. Notes file: ${HUB}/yard/notes/peek.notes.md.

The look: ${cut(look.report, 2500)}; table ${cut(look.owner_table, 1200)}; defects ${cut(look.defects, 4000)}.

Fix each defect at its cause with a regression test, rerun \`pnpm game\`, \`pnpm gfx\` and \`pnpm gfx:input\` green, take fresh screenshots of what changed, commit and push. Say what you left and why.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, tests: STR, commit: STR }) })

  return { build, look, fix }
}

const result = await unit(peek)
return finish({ result })
