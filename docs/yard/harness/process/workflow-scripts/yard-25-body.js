
// ---- yard-25: scry that shows everything at once and stacks; staged cards kept; the clipped move-on button
const HUB = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hub'
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B). The owner is playing it (two runs on Hard) and said on 2026-12-06 (${MAIN}/docs/yard/BRIEF.md 5.12, binding; the words between the list and the last paragraph were dictated, so "issue 3" most likely means "if you scry 3"):
> minor UI stuff:
> - The side button to move on sometimes was clipped.
> - The tooling for scry, for picking cards: issue 3, it should show you all the cards at once.
> - If you then add additional, it should show you where you've placed the cards and your extra cards.
> - When I do card scry it shouldn't move cards that I've placed in the (I guess) symbol box back into the main deck.
> When I scry it should pop out and then I see all the cards at once. I don't have to click through them one by one. And remember that it's stacking. So if I scry 3, I can't get back cards that I've put in the discard. But if I, say, scry 3, take 2 of them, rearrange them, and put 1 into the discard, and then I scry 3 again, then I should actually see 5 cards (with the default positioning of the 2 that I've already placed). Then I see the next 3 and I can move them in between the first few. The basic idea is that I want to make it at least somewhat synergistic. Right now it's anti-synergistic because once you scry and you scry again, you're just reordering an order you already made. Much of the time
And a moment later:
> Oh and when my draw pile is too small, scrying should force a shuffle.
The maintainer's reading: (1) A scry opens one panel that shows the whole window (the cards already placed on top of the draw pile, in their order, rule 85) together with every newly revealed card, all at once; the player arranges all of them freely (drag, or tap a card then a slot; a keyboard path) and discards any they choose; a discarded card does not come back; one confirm ends it. Today rules 86 and 87 reveal one card at a time and place each; reword rules 85 to 90 (numbers kept) so that scrying again is better than scrying once: decide, and say in the rule, whether a card kept by an earlier scry can be discarded by a later one (the maintainer leans yes: the owner asks for bolder design, BRIEF 5.10), what the default positions are (earlier cards keep their places, new ones go below or above: choose what reads best and say so), that a scry asking for more unseen cards than the draw pile holds shuffles the discard pile in beneath what is there and goes on revealing (today rule 90 says it does not shuffle: the owner overrules it; the window and the cards already revealed stay on top in their order, cards discarded by this same scry are decided after the shuffle so they are not among the shuffled, and a scry with nothing left anywhere reveals what there is), and how the cards that count the window (Stakeout-like "per card in your window", "if your window shows 4") read under it. (2) Whatever the owner had staged before the scry (cards placed in the spend slots, "the symbol box") stays exactly where it was through the scry and after it. Reproduce what happens today first. (3) The button that moves on (find every such button: after a reward, after a story panel, on the map, in the Fence, in Study, on the between-acts card, in a fight) is never clipped at any window size a desktop browser is likely to have: the owner's window size is unknown, so sweep widths 1024 to 1920 and heights 600 to 1200, including short and narrow ones and browser zoom at 110% and 125%.

Where: the git worktree ${HUB} (branch \`yard-hub\`, the newest client and the copy the owner plays; pnpm installed; run commands from its \`yard/\`). Work only there and commit as you go; push when your step is green (\`git push\`). Never run git stash, reset --hard, clean or rebase. Leave yard/packages/client/public/audio/CREDITS.md and src/audio/manifest.gen.ts uncommitted. Another run is changing cards, statuses and enemies on another branch (yard-core2, where the save schema is already 10 and enemies have a justIn mark); keep core changes to the scry rule and what it needs, so the two merge.

The two loops (BRIEF 5.6, binding: "just a gameplay loop and a graphics loop"; "We'll do the full integration test once at the very end"; yard/loops/README.md): rules and observation changes are proven in the gameplay loop (\`pnpm game\`; \`node packages/sim/bin/trace.ts\` is re-recorded with \`--write\` when a rule changes, saying why), screens in the graphics loop (\`pnpm gfx\`, \`pnpm gfx:input\`), with YARD_ART_OUT=${ART} for any client build. Every real defect gets a regression test; the owner's asks are marked in code with a dated comment (2026-12-06, BRIEF 5.12). The owner reads by eye (BRIEF 5.4): few words, symbols and numbers, tooltips for the rest; no on-screen timer. The manual has a 12,000-word cap and is near it. Close every browser and server you start. Do not touch ${MAIN}/art-runs/yard-noir/review/play-build-1204 (the owner's live build; the maintainer refreshes it).`

const scryRun = async () => {
  phase('Build')
  const rule = await step('scry:rule', `${HEAD}

Your task: the rule and the engine, in the gameplay loop only (no client work). Notes file: ${HUB}/yard/notes/scry.notes.md (append as you go; continue from it if it exists).

1. Read rules 85 to 90 in docs/yard/noir/bible/01-mechanics.md, the scry op and its choice in packages/core (and the topdeck op, scryBonus, the window counts), how the observation carries a scry choice, and how the bots, the search and the text game answer one. Reproduce in a test what the owner describes: scry 3, keep 2, discard 1, scry 3 again, and what the player may and may not do today.
2. Redesign it as the reading says: one choice that carries the whole window and all newly revealed cards, answered once with an arrangement and a set of discards. Keep hidden information exact (only cards a scry revealed are shown; an unseen card below the window stays unseen), keep it deterministic and replayable, and keep the action small enough that the search bots can still enumerate or sample it (say how the bots choose, and measure that they are no weaker with it: the expert and the legwork forced build on 200 paired seeds). Rules 85 to 90 reworded in the player's words, numbers kept; the bible's examples, the wiki pages and rules data regenerated; the text game shows the whole window and takes one answer.
3. Tests that fail on today's code: the owner's example (the second scry offers five cards with the first two in their places and the discarded one gone); a later scry rearranging earlier cards; discards are final; a scry larger than the unseen cards left shuffles the discard in and reveals on, the window kept on top; the hidden-information property test for the new choice. \`pnpm game\` green, the trace re-recorded once and explained. Write what the client must draw (fields, the panel, default positions, the confirm) in the notes for the next step. Commit and push.`,
    { phase: 'Build', model: 'opus', schema: S({ rule_text: STR, design: STR, contract: ARR, bots: STR, tests: STR, client_must_draw: STR, open: ARR, commit: STR }) })

  const build = await step('scry:client', `${HEAD}

Your task: the client. Notes file: ${HUB}/yard/notes/scry.notes.md.

The rule step: ${cut(rule.rule_text, 1200)}; design ${cut(rule.design, 1500)}; contract ${cut(rule.contract, 1200)}; what the client must draw ${cut(rule.client_must_draw, 1500)}; open ${cut(rule.open, 500)}.

1. The scry panel (replace src/encounter/ScryTray.tsx's one-at-a-time flow): it pops out over the fight, shows every card at once at a size the text can be read (the cards already in the window marked as placed, in their order; the new ones marked new), the draw order made plain by position and a number (which is drawn first), a discard zone, drag to reorder and to discard, tap-then-tap for touch, keys for the keyboard, one confirm, and right-click or long-press still peeks a card's upgrade (the peek layer from the last change). It works at 1024x768 with eight cards and by touch. Few words.
2. Staged cards: reproduce "it shouldn't move cards that I've placed in the symbol box back into the main deck" (stage cards to spend, then play a card that scries, and one that makes any other choice) and fix it at its cause: staging survives every choice a card opens, and what was staged is still legal after it or is put back with a visible reason.
3. The move-on button: find every button that moves the game on and every place it can be clipped (the sweep in the goal); fix the layout at its cause (not a per-size patch), and add a check to the graphics loop that fails when any such button's box is not wholly inside the viewport and unobscured, at the swept sizes.
4. Tests in gfx:input that fail on today's code for 1, 2 and 3; \`pnpm game\`, \`pnpm gfx\`, \`pnpm gfx:input\` green; screenshots at 1440x900 and 1024x768 of the panel on a first scry and on a second scry that stacks, in ${HUB}/yard/packages/client/shots/scry/. Commit and push.`,
    { phase: 'Build', model: 'opus', schema: S({ built: ARR, staged_cause: STR, clipped: ARR, tests: STR, shots: ARR, open: ARR, commit: STR }) })

  phase('Look')
  const look = await step('scry:look', `${HEAD}

Your task: an independent look as the owner would play it. You change no code. Report: ${HUB}/yard/notes/scry-look.md (commit it and push).

What the builders say: rule ${cut(rule.rule_text, 800)}; built ${cut(build.built, 2000)}; staged cards ${cut(build.staged_cause, 500)}; clipped ${cut(build.clipped, 800)}; open ${cut([rule.open, build.open], 600)}.

Build the client with the real art, serve it, and play it in a browser at 1440x900 by mouse and at 1024x768 by touch, on Hard, with a deck that scries a lot (use the test hook to start with Snoop, Canvass, Tip-Off and the Pocket Loupe): scry 3, keep 2 in a new order, discard 1, scry 3 again and check you see five with the first two where you left them; scry with cards staged to spend; scry when the draw pile is nearly empty and check the discard is shuffled in and the scry goes on; scry 6 with a window of 4; check the draw that follows takes the card the panel said was first. Then walk a run from the first case to the Fence at 1024x600, 1280x720, 1366x768, 1512x982 and 1920x1080 and at 125% zoom, and photograph every button that moves on. Compare with each of the owner's sentences, one row each: met, partly or not, with screenshots. Say whether scrying twice now feels better than scrying once, and whether the panel is quick to use (count the clicks for the owner's example). List defects worst first.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, owner_table: ARR, defects: ARR, commit: STR }) })

  const fix = await step('scry:fix', `${HEAD}

Your task: fix what the independent look found. Notes file: ${HUB}/yard/notes/scry.notes.md.

The look: ${cut(look.report, 2500)}; table ${cut(look.owner_table, 1500)}; defects ${cut(look.defects, 4000)}.

Fix each defect at its cause with a regression test, rerun \`pnpm game\`, \`pnpm gfx\` and \`pnpm gfx:input\` green, take fresh screenshots of what changed, commit and push. Say what you left and why.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, tests: STR, commit: STR }) })

  return { rule, build, look, fix }
}

const result = await unit(scryRun)
return finish({ result })
