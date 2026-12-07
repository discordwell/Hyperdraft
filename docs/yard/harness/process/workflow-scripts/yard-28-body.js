
// ---- yard-28: a card shows its rarity; the client's leftover faults
const HUB = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hub'
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B). The owner is playing it and said on 2026-12-06 (${MAIN}/docs/yard/BRIEF.md 5.14's additions, binding):
> Also card rarity should have a visual indication. Some sort of visual indication
Cards have a rarity (common, uncommon, rare, plus starters, Junk and others), and CardFace.tsx draws a small diamond for rare and an outline diamond for uncommon in one corner on some faces. The owner did not see it. The maintainer's reading: every card face, everywhere a card is drawn (hand, piles, rewards, the Fence, Study, the scry panel, the upgrade peek, the wiki's card pages and tooltips), shows its rarity at a glance, without a word, in a way that survives the card being small, dimmed or upgraded, reads for a colour-blind player (shape or material as well as colour), fits the skin (pulp paperback, printed paper and ink; read the skin's own rules and docs/yard/noir/style and ui), and does not fight the card's type colour or its cost. Slay the Spire's answer is the colour of the name banner and the frame's trim; find this game's own (for example the name band's trim, a foil corner, a stamped mark by the cost), and make a rare feel like a find when it is offered. A legend where a player would look (the wiki's glossary, a tooltip on the mark).

Also the client's leftover faults, found by earlier independent looks and not yet fixed:
1. Coach hints stay drawn over other screens: "Spend a card for its symbols instead." runs off the right edge at 1024; map and district hints sit over the Fence's look; "The map is the way out." stays over the Study and Rest looks.
2. During a choice END TURN is disabled but drawn at full strength.
3. At 1920x1080 a reward's three cards sit right of centre.
4. With about ten cards in the window, its chips in the left column wrap to a third row and the draw and discard counters cover it; stacking scries make big windows likelier (a compact form: the first few and +N, opening the whole window on a press).
5. The office's tags (STUDY, DECK, CASE FILE) sit below their click areas, so clicking a tag does nothing.
6. Study's third row is cut off at 900 px high with no cue that it scrolls; "Days off are earned" is clipped at 1024.
7. A card that deals damage once per card played this turn reads "Deal 5 damage 0 times." in the hand before anything is played: correct and ugly. Reword what the live text shows (the rule text generator is in core's text/render.ts; the wording must stay generated and true).
8. Below 1024x768 the whole screen now scales down, to 60% at the floor: say whether text is still readable there and whether a different floor or a rearranged small layout is better.

Where: the git worktree ${HUB} (branch \`yard-hub\`, the newest client and the copy the owner plays; pnpm installed; run commands from its \`yard/\`). Work only there and commit as you go; push when your step is green. Never run git stash, reset --hard, clean or rebase. Leave yard/packages/client/public/audio/CREDITS.md and src/audio/manifest.gen.ts uncommitted. Other runs are on other branches: yard-ux (window resizing and the run log: stay out of how the stage and layout respond to a resize) and yard-core2 (cards and rules). Keep core changes minimal.

The two loops (BRIEF 5.6; yard/loops/README.md): \`pnpm game\` for rules and text, \`pnpm gfx\` and \`pnpm gfx:input\` for screens, with YARD_ART_OUT=${ART} for any client build. Every real defect gets a regression test; the owner's asks are marked in code with a dated comment (2026-12-06, BRIEF 5.14). The owner reads by eye (BRIEF 5.4): few words, symbols and numbers. The machine is busy: at most 2 heavy processes. Close every browser and server you start. Do not touch anything under ${MAIN}/art-runs/yard-noir/review (the owner's live builds).`

const tidy = async () => {
  phase('Build')
  const build = await step('tidy:build', `${HEAD}

Your task: build it. Notes file: ${HUB}/yard/notes/tidy.notes.md (append as you go; continue from it if it exists).

Rarity first. Make three candidate treatments as real cards in the browser (a sheet with a common, an uncommon, a rare, a starter and a Junk card of each type, at hand size, reward size and the small pile size, plain, dimmed and upgraded), photograph the sheets, and choose by looking: which reads at a glance at the smallest size, in greyscale, and beside the type colours. Say why in the notes, keep the sheets in ${HUB}/yard/packages/client/shots/rarity/, then build the chosen one into the one card component every face uses, the reward and Fence offers (a rare offered should feel like a find: a restrained flourish, no timer), and the wiki's cards. Checks in the graphics loop: every card face in every recorded frame carries the rarity mark its card has, and the three rarities differ by more than colour. Then the eight faults, each fixed at its cause with a test that fails on today's code. \`pnpm game\` (item 7 changes generated text: the wiki and any trace follow), \`pnpm gfx\` and \`pnpm gfx:input\` green. Commit and push.`,
    { phase: 'Build', model: 'opus', schema: S({ rarity: STR, sheets: ARR, fixed: ARR, tests: STR, open: ARR, commit: STR }) })

  phase('Look')
  const look = await step('tidy:look', `${HEAD}

Your task: an independent look as the owner would play it. You change no code. Report: ${HUB}/yard/notes/tidy-look.md (commit it and push).

The builder says: rarity ${cut(build.rarity, 1200)}; fixed ${cut(build.fixed, 2500)}; open ${cut(build.open, 600)}.

Build the client with the real art, serve it, and play from the first case through a reward, a scry, the map, Study, Rest and the Fence at 1440x900, 1024x768 and 1920x1080. Rarity: without reading the notes, can you tell a common from an uncommon from a rare in the hand, in a reward, at the Fence, in the deck drawer, in the scry panel and in the upgrade peek, at a glance, in a greyscale screenshot, and on a dimmed card; does it fit the pulp skin; does a rare offer feel like a find. Then each of the eight faults: gone or not, with screenshots. One row for the owner's sentence and one per fault: met, partly or not. Defects worst first.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, table: ARR, defects: ARR, commit: STR }) })

  const fix = await step('tidy:fix', `${HEAD}

Your task: fix what the independent look found. Notes file: ${HUB}/yard/notes/tidy.notes.md.

The look: ${cut(look.report, 2500)}; table ${cut(look.table, 1500)}; defects ${cut(look.defects, 4000)}.

Fix each defect at its cause with a regression test, rerun \`pnpm game\`, \`pnpm gfx\` and \`pnpm gfx:input\` green, take fresh screenshots of what changed, commit and push. Say what you left and why.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, tests: STR, commit: STR }) })

  return { build, look, fix }
}

const result = await unit(tidy)
return finish({ result })
