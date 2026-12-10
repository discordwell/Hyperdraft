export const meta = {
  name: 'yard-harness-hk',
  description: "YARD harness unit HK: two things the owner's words on the second game need and the harness lacks: a way for his words to send a run back to a stage already done (that stage done again, the stages after it revised on what changed, what stands kept), and an art route that builds pictures from models and renders them (voxel figures and scenes through Blender or a renderer of our own, chosen by three competing prototypes judged blind), each checked independently",
  phases: [
    { title: 'Prototype', detail: 'three ways to build and render a voxel cast, side by side' },
    { title: 'Judge', detail: 'three lookers rank the sheets blind' },
    { title: 'Build', detail: 'the redirect command; the built art route from the winning prototype' },
    { title: 'Check', detail: 'independent: merges both, then the second game on scratch copies' },
  ],
}
// ---- Standard workflow prefix: outage-safe and revivable (2026-11-21) ----
// Paste after `export const meta = {...}`. Call step() wherever the script would call agent().
// Keep the DONE line exactly as it is: `wf_revive.py rerun` replaces that one line.
const DONE = (args && args.done) || {} // wf-revive:done
const STOPPED = []          // { label, why } for every unit that stopped; return it with the results
const PROBE_WAIT_MIN = [2, 5, 10, 20, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30] // about 5.5 h, plus each probe's own retries
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let gate = null             // while set, the API is thought to be down; resolves true when a probe answers
let apiGone = false         // set when the last probe failed: no new stage starts in this run
let probes = 0             // probe labels end in :tryN so wf_revive.py treats them as one stage, "probe"

function waitForApi(why) {
  if (gate) return gate
  log(`[outage] ${why}. New stages wait until a probe answers.`)
  gate = (async () => {
    for (const minutes of PROBE_WAIT_MIN) {
      const ok = await agent('Reply with the single word: ok', { label: `probe:try${++probes}`, model: 'haiku', effort: 'low' }).catch(() => null)
      if (ok !== null) return true
      await sleep(minutes * 60000)
    }
    return false
  })().then((up) => {
    gate = null
    apiGone = !up
    log(up ? `[outage] the API answers again (probe ${probes}).` : '[outage] still down after the last probe: remaining stages stop.')
    return up
  })
  return gate
}

function stop(label, why) {
  STOPPED.push({ label, why })
  log(`[stopped] ${label}: ${why}. Its unit goes no further; revive it with revive-workflow-agents.`)
  const e = new Error(`unit stopped at ${label}: ${why}`)
  e.unitStopped = true
  throw e
}

// One stage of one unit. Labels must be stable and unique: `build:<unit>`, `verify:<unit>:r2`.
// Returns the agent's result. Never returns null: a stage without a result throws, so no later stage runs.
// In pipeline() that drops the item and skips its remaining stages; in parallel() the thunk resolves to null;
// in plain sequential code wrap each unit in unit().
async function step(label, prompt, opts = {}) {
  const had = DONE[label]
  if (had !== undefined && !(had && had.$wait)) return had
  while (gate) await gate
  if (apiGone) stop(label, 'not started: the API did not come back')
  const call = had === undefined
    ? agent(prompt, { ...opts, label })
    : agent(`An agent outside this run is finishing the stage "${label}". Wait for the file ${had.$wait}: run \`until [ -s ${had.$wait} ]; do sleep 20; done; cat ${had.$wait}\` as one Bash call with a ten-minute limit, and again each time it times out. The file holds one JSON object, which is this stage's result. Return that same object as your result: the same keys with the same values. Do nothing else.`,
      { schema: opts.schema, phase: opts.phase, label: `${label}:wait` })
  let value = null
  let why = 'no result (an API error, an outage, or a skip)'
  try { value = await call } catch (e) {
    why = String((e && e.message) || e)
    if (!/^agent (stalled|lost its reply|abandoned)/.test(why)) throw e   // a script or spawn error: fail loudly
  }
  if (value === null || value === undefined) {
    waitForApi(`${label} returned no result`)
    stop(label, why)
  }
  return value
}

// For sequential code: `const a = await unit(async () => { ...one unit's step() calls... })`.
// A stop becomes null, so the other units go on.
async function unit(run) {
  try { return await run() } catch (e) { if (e && e.unitStopped) return null; throw e }
}
// End the script with `return finish({ ...results })`. If a probe is out, the run ends when the API answers,
// so the run's completion notice tells the main session that it can revive the stopped units now.
async function finish(result) {
  if (gate) await gate
  return { ...result, stopped: STOPPED }
}
// ---- end of prefix
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-core2'
const SCREEN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)


// ---- yard-79: HK, in the worktrees yard-hk-a (the redirect) and yard-hk-b (the built art route), cut from the trunk
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const RUN = `${W}/yard-trunk/yard/runs/delve`
const WT = (x) => `${W}/yard-hk-${x}`
const PROTO = `${WT('b')}/yard/notes/hk-proto`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). The owner played the second game's first slice (id delve: a block-world game where cards are laid on a row of blocks and one Work fires the row) and wrote on 2026-12-10 (${MAIN}/docs/yard/BRIEF.md 5.25, with 5.24 and 5.3; read them): "Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something. It's like a decent roguelike. I just expected more Minecraft reference and less like, 'Oh you're underground and chasing down the sun.'" The maintainer's reading: the mechanic stands; the theme and the look are redone (the block-world sandbox itself: gather, mine, craft, build, last the night, go deeper; figures and world built of cubes and rendered, not painted); and nothing is taken that is Minecraft's own (its name, its creatures and characters, its textures, its interface's look, its music, its own place and item names): a voxel look is a kind of game, the game's creatures, names and blocks are its own. The harness lacks two things this needs, and this unit builds them for every game: the harness names no game.

Where: the git worktree ${WT(x)} (branch yard-hk-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed; Blender is installed (/opt/homebrew/bin/blender, /Applications/Blender.app): the bare command blender --version hung for two minutes from a shell here, so find how to run it headless with no window and a timeout around every call (try /Applications/Blender.app/Contents/MacOS/Blender -b ...) and say what works). Commit as you go with paths named and push (git push -u origin yard-hk-${x}); fetch and merge origin/yard-trunk before you finish. Your files: ${files}. Other harness units are at work now on the branches yard-hi-a, yard-hi-b (harness/run/state.ts afterGate, harness/readers, harness/shapes, packages/lint, packages/shell) and yard-hj, yard-hj-b (packages/discover, packages/sim, harness/targets.ts, the bold checks, stage texts for the mechanic and the pool): keep your changes to those files small and apart, and say in your report where a merge will meet theirs. Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live runs: read only), and never edit yard/games/delve, yard/runs or yard/packages/client. Never run codex login or logout, never run sr (bare, setup, login or switch), never restart the local router. The machine is shared and loaded: at most 2 workers, one browser and one Blender at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure; never stop a process by pattern (pkill): only one whose id you started. Scratch in your session's scratchpad, small; pictures you keep go where the art tools keep pictures (Git LFS: this worktree holds pointers; pushing new art needs a token: /Users/discordwell/Projects/HYPERDRAFT/infra/giftless/scripts/issue-token.sh --install discordwell/Hyperdraft, and never print what it stores). Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test (a page at most, no game named, no number restated). The first game (four-dollars) must read, play and look exactly as before: say how you showed it. The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

// The redirect starts at once; the art route waits for its prototypes.
const redirect = unit(() => step('hk:build:redirect', `${HEAD('a', 'yard/harness/cmd (a new command and note intake), yard/harness/run (the state\'s step back and reopen; keep out of afterGate), yard/harness/brief (the briefs of a stage that goes round again), yard/harness/stop, yard/harness/stages only where a text must say what a second pass keeps, docs/yard/harness/DESIGN.md, the yard skill (.claude/skills/yard/SKILL.md)')}

Your unit: HK-A, the owner's redirect. Notes file: yard/notes/harness-HK-a.notes.md. Report: yard/notes/harness-HK-a.md.
Today the owner's words reach stages still to run (late notes, yard note apply) and stages running; a kept instruction that bears on a stage already done reaches nobody: the run has no way back but the one a stage asks for itself (state.ts stepBack, bounded, with reopen of the stages after it). On the second game he has said, after playing the slice, that the theme and the look are wrong and the mechanic is right (the story stage and the style stage are done; the mechanic's three stages and the slice follow them). Build the way back:
1. Intake says so. When a reading places a kept instruction or complaint of the owner's on a stage that is done, note intake does not file it silently: it prints which done stages it bears on, the earliest of them, and the one command that takes the run back.
2. The command (name it plainly; it is the owner's, run by the session on his words, never by a stage): takes the run back to the named stage or stages with the owner's note as the reason. A stage the words bear on is done again ("again": a new round whose brief holds his words, the stage's last result as what is being replaced, and what in it he did not fault). Every done or running stage after it goes round "following": its brief holds what changed before it (the note, and the earlier stage's new result beside its old one once that exists) and says: your last result stands as your base; change what follows from the change, keep everything else, say what you kept and why, and show your gate again. A panel stage that follows (drafts, judges, a synthesis) does not draw fresh drafts: its synthesis seat revises the standing synthesis and its critics read the revision; one that is done again draws fresh. A stage whose kept result the note says stands (here: the mechanic) can be named as kept, and then it only follows. Stops between are reached again. The step-back bounds do not bind the owner; the journal and decisions say who sent the run back and why; run twice, the second does nothing. A stage running when the run goes back is not orphaned without a word: say what happens to its lane's uncommitted work (checkpointed as the round's, so the next round starts from it).
3. The order holds: a following stage waits for the stage before it to finish its new round, as the graph's needs say, and lanes' merges are as for any round.
4. The stop page and the yard skill say how an owner's "this is wrong, go back" is taken (the skill's table of what the owner says during a run gains the row).
Prove it on a fixture run made by yard new (a scratch runs folder), driven by the scripted shapes the harness's own tests use, from intake through the first stop: send it back to the story stage with a note that keeps the mechanic; show each stage's next brief, the order they launch in, and that the mechanic stage follows and does not redraw; then on a scratch copy of the second game's real run folder (never the live one) print what the command would do, stage by stage, for the owner's words above with the mechanic kept. Finish: tsc clean for the harness, the harness suites (unit, stage, lanes-run, machine, briefs, dry run), pnpm full on the fixture game.`, { phase: 'Build', schema: S({ built: ARR, command: STR, on_fixture: ARR, on_delve: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR }) }))

phase('Prototype')
const SUBJECTS = `the same five things, so the sheets can be compared: (1) a young miner in a knitted cap and scarf with a pick, the player's figure, in three poses: idle, mid-swing, hit; (2) a wolf-like beast of this world, original (not a wolf from any game), idle and lunging; (3) a boss: a hill of stone blocks that has stood up, three times the miner's height, idle and slamming; (4) a ground for a fight seen from the side: a night hillside of blocks with a line of sky, wide (the figures stand on it), with the row of six blocks along the floor that cards are laid on; (5) a card's picture: a pickaxe biting a seam of ore, at 3:1. All in one palette led by cold blue and green with one warm light, never orange on black (the owner has named that as a fault of earlier work). Each figure faces right, stands on a baseline, has a readable silhouette at 250 px tall and at 96 px, and a dark keyline; nothing copies another game's creatures, characters or textures: flat or simply shaded cube faces of our own colours, no pixel-art textures lifted from anywhere`
const ROUTES = [
  { id: 'blender', how: 'Blender, headless: models as data (cubes with a colour, grouped into parts with pivots; a pose is rotations and offsets of parts), built into meshes by a script, lit by a fixed rig, rendered with a transparent ground to PNG (Eevee or Cycles: choose by look and by seconds a picture), a keyline by Freestyle or by an edge pass' },
  { id: 'raster', how: 'a renderer of our own in Node with no dependency beyond what the workspace has: the same kind of model data, drawn by sorting cube faces under a fixed three-quarter or side-on camera, with flat shading by face, ambient occlusion between touching cubes, a keyline from the silhouette, written straight to PNG' },
  { id: 'webgl', how: 'three.js in the headless Chromium the workspace already has (Playwright): the same kind of model data built into instanced cubes, a fixed camera and lights, a transparent canvas screenshotted to PNG, with a keyline pass; say whether the same code could draw the figure live in the game\'s client' },
]
const protos = (await parallel(ROUTES.map((r) => () => unit(() => step(`hk:proto:${r.id}`, `${HEAD('b', `only the folder ${PROTO}/${r.id}/ (code, models, pictures, notes); two other prototypes work beside you in their own folders: do not commit, do not touch anything else; the builder who follows commits the winner`)}

You are one of three prototypes of an art route that builds pictures from models instead of painting them. Yours: ${r.how}. Notes file: ${PROTO}/${r.id}/notes.md.
Build the smallest whole thing: a model format an agent can write by hand in an afternoon for a cast of thirty (say how many lines a figure takes and how a pose is said), the renderer, and ${SUBJECTS}. Then look at every picture yourself (Read the image) at full size and shrunk to 96 px tall, beside each other, and fix what a player would wince at: a figure that reads as a pile of boxes and not as a person or a beast, limbs that do not read, a pose that does not say what it is, mud colours, a jagged or missing keyline. The hard part is the modelling, not the camera: spend your time there, and say honestly how good a figure an agent can model this way and how long each took.
Leave in your folder: sheet.png (all five subjects, every pose, on one sheet on a plain mid-grey ground, with no labels that say which route made it), each picture as its own PNG with transparency, the model files, the command that renders everything from nothing, and report.md: seconds per picture, what the format cannot say, what you would need to animate (a walk of four frames: try one for the miner and say what it cost), what breaks at a boss's size, what installing it on another machine takes.`, { phase: 'Prototype', schema: S({ sheet: STR, per_picture_seconds: STR, format: STR, honest: STR, cannot: ARR, command: STR }) }))))).map((x, i) => ({ id: ROUTES[i].id, x }))
const made = protos.filter((p) => p.x)

phase('Judge')
const LETTERS = ['K', 'M', 'R']
const JUDGES = [
  { model: 'opus', who: 'an art director who has shipped voxel games and dislikes clones' },
  { model: 'sonnet', who: 'a player choosing between three games by their screenshots' },
  { model: 'opus', who: 'the animator who will have to pose thirty of these figures and keep them alike' },
]
const verdicts = made.length ? (await parallel(JUDGES.map((j, ji) => () => unit(() => step(`hk:judge:${ji + 1}`, `Read ${WORKER}/worker.md before anything else (it is about how to work here).

You are ${j.who}. Three teams each built the same five subjects as voxel models and rendered them: a young miner (idle, mid-swing, hit), a beast (idle, lunging), a boss made of stone blocks (idle, slamming), a night hillside ground with a row of six blocks along its floor, and a card picture of a pick biting ore. Their sheets, under letters that hide who made them: ${made.map((p, i) => `${LETTERS[i]}: ${PROTO}/${p.id}/sheet.png`).join('; ')}. Open each sheet and each picture beside it in its folder (Read the image; look at the figures at full size and shrunk to about 96 px tall). Open no code and no notes: judge the pictures.
For each sheet say: does each figure read at a glance as what it is, in each pose; would you call the look charming, plain or ugly, and why; do the figures belong to one world; is anything a copy of a game you know (say which, and what makes it so); how does it hold at 96 px; is the keyline clean. Then rank the three, best first, and say what the best should take from the others. Blunt, worst first within each sheet, no credit for effort.`, { phase: 'Judge', model: j.model, schema: S({ ranking: ARR, per_sheet: ARR, graft: ARR, copies: ARR, verdict: STR }) }))))).filter(Boolean) : []

phase('Build')
const built = (made.length && verdicts.length) ? await unit(() => step('hk:build:art', `${HEAD('b', 'yard/tools/art (a built route beside the painted one), yard/games/<id>/art where a game states its models, yard/harness/checks/art and the art check where a built picture is read, yard/harness/stages (the style stage and its seats, the cast stage, the art batch, the slice), docs/yard/harness/DESIGN.md section 7')}

Your unit: HK-B, the built art route. Notes file: yard/notes/harness-HK-b.notes.md. Report: yard/notes/harness-HK-b.md. Three prototypes are in ${PROTO}/ (${made.map((p, i) => `${p.id} was shown to the judges as ${LETTERS[i]}`).join('; ')}; each folder has its report.md, models, renderer and sheet). The judges, who saw only pictures under letters, said: ${verdicts.map((v, i) => `[${i + 1}] ${cut(v.ranking, 200)} ${cut(v.verdict, 500)} graft: ${cut(v.graft, 300)}`).join(' ')}. The prototypes said of themselves: ${made.map((p) => `[${p.id}] ${cut(p.x.honest, 400)} seconds: ${cut(p.x.per_picture_seconds, 120)}`).join(' ')}
1. Choose the route (the judges' ranking by points, then the cost of a cast of thirty with four poses each, then what it takes to install and to keep) and say why in three sentences; take from the others what the judges named. If the best look and the best upkeep are two different routes, say what each would cost and choose.
2. Make it the harness's second art route, beside painting, for any game whose style says "built": a model is data in the game's art folder (figures with parts and poses; grounds; a card's or relic's small scene), one command renders every final from nothing (and only what changed), and what comes out is exactly what the painted route gives the rest of the harness: the same keys, poses, manifest with feet on the baseline and anchors, the same finals folder and freeze, the catalog the client reads. The art check reads built pictures (hue spread, vibrancy, busyness, coverage, consistency, likeness between two figures: say which of its measures mean something for a built picture and which need a new line, measured on the prototypes' pictures), and a new one holds what a model route can get wrong: a figure that does not stand on its baseline, a pose that is the idle again, two figures built from one model with a colour swapped (the owner: every enemy has a picture of its own).
3. The stage texts, within their page and naming no game: the style stage can choose a built style (its treatments are then rendered from two or three models, not painted, and it says what is built and what is drawn in code); the cast stage and the art batch, for a built style, author models and render, look at every picture, and redo by rule as painting does; no image plan is spent on a built picture.
4. A line every built style holds, in the style stage's text and as a looker's question: a kind of look is anyone's; a particular game's creatures, characters, textures and interface are not: the stage lists what belongs to one game from its research and checks its models against it.
5. Prove it: render the five prototype subjects through the finished route into a scratch game folder made by yard new, run the art check on them, and build the fixture's client with them so a figure stands on a stage (a screenshot at 1440x900 and 1024x768, read by you).
Commit the winning prototype's folder too (the others stay as notes: commit their report.md and sheet.png only). Finish: tsc clean for the art tools and the harness, the art tools' tests and the art check's, the briefs suite, pnpm game for the first game at 2 workers, and the first game's art check unchanged.`, { phase: 'Build', schema: S({ route: STR, why: STR, built: ARR, art_check: STR, proof: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR }) })) : null

const redirected = await redirect

phase('Check')
const check = (built || redirected) ? await unit(() => step('hk:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HK-check.md; the unit's report yard/notes/harness-HK.md (what now exists and where, by command and check; exactly what the session runs to take the second game back, in order; what is not built). Notes: yard/notes/hk-check.notes.md. The redirect's builder${redirected ? ` says: ${cut(redirected, 2500)}` : ' stopped: say its items are not built'}. The art route's builder${built ? ` says: ${cut(built, 2500)}` : ' stopped or the prototypes failed: say what exists'}.
In this worktree (branch yard-hk-a): git fetch; merge origin/yard-hk-b and origin/yard-trunk by hand, reading both sides (the trunk may now hold the harness units HI and HJ and a third game's run: resolve with care in harness/run/state.ts, the stage texts and harness/checks); pnpm typecheck and the harness suites at the merged head.
1. The redirect on the real case, in scratch (copy ${RUN} and never write to the live run): run the command for the owner's words with the mechanic kept; read every brief it would hand out, as the agent who gets it: does the story stage know what he faulted and what he did not; does the style stage know it may build; does the mechanic stage know it keeps its rules and changes names and the starter's scaler (late note LN44); does the slice know which of its client stands. Then break it: send a run back twice; send it back to a stage not yet run; send it back while a stage is running with uncommitted work in its lane; name a kept stage that is before the redone one.
2. The art route cold: write a sixth subject yourself in its model format from the stage text alone (a cave bat-thing with wings folded and spread), render it, run the art check; then plant the new check's three faults. Shrink every figure to 96 px and say what reads. Read the pictures against the line in BRIEF 5.25: is anything a particular game's creature, character or texture.
3. Time and upkeep: a cast of thirty with four poses each, rendered from nothing: how long, and what on another machine.
4. The first game: its art check, pnpm game at 2 workers: unchanged.
Push yard-hk-a. Say plainly for the maintainer: is the harness ready to take the second game back to its story and style stages, and the exact commands, in order.`, { phase: 'Check', schema: S({ merged: STR, redirect: ARR, briefs: ARR, breaks: ARR, art: ARR, plants: ARR, time: STR, first_game: STR, defects: ARR, commands: ARR, verdict: STR, commit: STR }) })) : null

return finish({ redirected, protos: Object.fromEntries(protos.map((p) => [p.id, p.x && { honest: p.x.honest, seconds: p.x.per_picture_seconds }])), verdicts: verdicts.map((v) => ({ ranking: v.ranking, verdict: v.verdict })), built, check })
