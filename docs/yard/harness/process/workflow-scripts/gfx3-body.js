const GFX_ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const GFX_ART = `${MAIN}/art-runs/yard-noir/final/B-frozen-1205c`
const GFX_HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (Harrow, 1931) with a browser client (yard/packages/client: React with a PixiJS stage, skin B "pulp"). The owner reads the game by eye (${MAIN}/docs/yard/BRIEF.md 5.4, binding): "there are way too many words ... I want the combat to be visual"; intents are a symbol and a number; statuses under each character; "I don't want a timer"; characters "change their positions relative to what they're doing"; a person a step mentions is in the picture and plainly not interactable; "it should still make sense". And on how the work is done (BRIEF 5.6, binding): "I want a super efficient setup: just a gameplay loop and a graphics loop"; "We'll do the full integration test once at the very end". The owner will not playtest for defects, so what the screen shows must be exactly what the rules will do, and every screen must make sense to the eye.

Where: the git worktree ${GFX_ROOT} (branch \`yard-screen\`, pnpm installed; run from its \`yard/\`). Start by merging the main line (\`git merge hyperdraft-yard-design-64a80661\`; it holds the joined trunk and should fast-forward). Another run is retuning the game in ${ROOT} at the same time and will be merged with this branch later by the maintainer: never touch that worktree or ${MAIN} (both read-only to you). Change no rule, number, card or case text; you change the client, how a case is staged (spots, poses, facing, who waits where), and words the screen shows. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-screen\`.

This run works in the graphics loop only. Read yard/loops/README.md first. \`pnpm gfx\` (about 100 s: the client's unit tests, then every frame in loops/frames.jsonl drawn with motion frozen, checked and photographed into contact sheets) and \`pnpm gfx --tag case:<id>\` or \`--tag screen:<kind>\` for one case or screen in seconds; \`pnpm gfx:input\` (about 50 s) for dragging, aiming, keys, touch and tooltips on loaded states. \`pnpm game:frames\` records the frames from real play when the game changes (about 30 s; it reads no client code). Never click a whole game through a browser and never run \`pnpm full\`. Art: \`export YARD_ART_OUT=${GFX_ART}\`. Port 4831 is yours. A browser your tools open is closed when the tool ends; a helper you start yourself is stopped before you finish (an hourly guard closes leftovers, but do not rely on it).

Rules:
- Fix a defect where it starts, not where it shows, and give each real defect the check in \`pnpm gfx\` or \`pnpm gfx:input\` (or a client unit test) that fails on the old code.
- The screen may not lie and may not guess: every symbol and number is read from the observation or the engine's own calls.
- Subtract first: what a change replaces is deleted with its styles, layout room and tests. Skin A keeps working.
- On a fight screen at most 30 visible words at rest, card text counted beside it; the screens between fights keep the targets yard/notes/screen-r4.notes.md set. No turn number and no timer anywhere a player looks.
- Colours only as tokens in the skin files; do not drift to orange and black.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish with \`pnpm gfx\` and \`pnpm gfx:input\` green, and commit.`

const graphics = async () => {
  const look = await step('look5', `${GFX_HEAD}

Your task: an independent look, from frames, without trusting the builders. You fix nothing. Report: ${GFX_ROOT}/yard/notes/screen-look-5.md (commit it), with the pictures you cite in packages/client/shots/v2/look5/.

What has not been looked at by anyone outside its builder: the screens between fights redrawn by eye (yard/notes/screen-r4.notes.md: the board of leads as picture, name, hook and symbols; Study with the change on the card; the Fence; the reward and the relic choice for one, two or three; Rest; the title and new run; the summaries), the new art on the stage (screen-a4.notes.md: Augie facing left, the standing look pose, the seven Debtor figures, people behind furniture, figures in windows, drains and doors, the voices' faces on their lines), the retuned game's rows of up to nine enemies (drawn and unit-tested only), the elite's choice of two relics, closed days off and hollow pips, and the 25 findings in packages/client/gfx/known.ts that the graphics builder and the check left for the maintainer.

1. Run \`pnpm game:frames\` and \`pnpm gfx\`, and look at every contact sheet and every frame's picture at 1440 by 900 yourself, case by case and screen by screen, against the case's words and the owner's sentences. Use \`pnpm game:frames --seed N --every K\` for any moment the main file does not hold (a whole case played every action, a board on every day), and draw it with \`pnpm gfx --frames <file>\` or the README's way. For each of the 27 cases, one line: does he face what he works on, stand and look where he watches, crouch only where he searches low; who stands behind what; who shows at a way before coming in and are they drawn there; is every speaker's face on their line; are two identical figures ever side by side where the story says they are different people; does a row of seven to nine read. For each screen between fights: could a new player choose from it at a glance; is any fact the old screen stated now unreachable; words against its target.
2. Each of the 25 known.ts findings: real, and whose (the screen's, the staging's, the art's), or not a defect, with your reason.
3. \`pnpm gfx:input\` and, by hand with its driver on loaded states only: turning a lead over, an upgrade, a purchase, a relic choice of two, a closed day off's tooltip, tooltips by long press at 1024 by 768.
4. Anything that reads as unfinished: a drawn stand-in where a painting should be, a debug look, a screen in another hand, an orange-and-black drift (measure the interface's hue share).
Return the defects worst first, each with the frame id, what you expected and what you saw, and its picture, marked as the screen's, the staging's or the art's; and the known.ts verdicts.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, cases: ARR, run_screens: ARR, known: ARR, defects: ARR, shots: ARR }) })

  const fix = await step('fix5', `${GFX_HEAD}

Your task: fix what the fifth look found. Notes file: ${GFX_ROOT}/yard/notes/screen-fix5.notes.md. Its report: ${GFX_ROOT}/yard/notes/screen-look-5.md. Its defects, worst first: ${cut(look.defects, 7000)}. Its verdicts on known.ts: ${cut(look.known, 2500)}.

Fix every defect that is the screen's or the staging's at its cause, worst first, each with its check. One that is the art's goes into ${GFX_ROOT}/yard/notes/screen-art-asks.md with exactly what is wanted; one that needs a rule or a number goes into ${GFX_ROOT}/yard/notes/screen-core-asks.md. Retire each known.ts entry the look judged fixed or not a defect, so the list holds only what is still open, each with its owner. Also the graphics side's own gap from yard/notes/loops-verify.md: the client's unit tests run the simulated players (SearchBot, randomPolicy) in 11 files inside \`pnpm gfx\`; make the ones that only need states read frames, and move those that test a session over many actions (save, undo, guided, account) to \`pnpm full\` or to a client tier \`pnpm gfx\` does not run, each listed with the reason. Then \`pnpm gfx\` and \`pnpm gfx:input\` green, timed once, and commit. Report what is fixed, what is left and why, and every file outside packages/client you changed (for the maintainer's merge with the retuning).`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, asks: ARR, moved_tests: ARR, outside_client: ARR, timings: STR, commit: STR }) })

  return { look, fix }
}

const [gameplay, graphicsResult] = await parallel([() => unit(game), () => unit(graphics)])
return finish({ gameplay, graphics: graphicsResult })
