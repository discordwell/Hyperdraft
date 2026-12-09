export const meta = {
  name: 'yard-harness-hg',
  description: "YARD harness unit HG: what the second game's slice stage asked of the harness (the graphics loops on a game with no pending choice, the input spec on a game whose first fight can be lost, a shell game's own client tests, the shell's plate, card and unread stamp, the template's beats, the mechanic's events and forecast), the words standard as a check with the owner's quoted line planted, and asks that leave the look-fix loop; three builders side by side, one integrator, an independent check on the second game's slice as it stands",
  phases: [
    { title: 'Build', detail: 'three builders, disjoint files' },
    { title: 'Join', detail: 'one integrator: the three branches and the trunk' },
    { title: 'Check', detail: "independent, on the second game's slice" },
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


// ---- yard-72: HG, in the worktrees yard-hg-a, yard-hg-b, yard-hg-c (branches of the same names, cut from origin/yard-hf)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const RUN = `${W}/yard-trunk/yard/runs/delve`
const WT = (x) => `${W}/yard-hg-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Its second game (id delve, drawn by the client shell, yard/packages/shell) has just built its first browser slice at stage T7, and that stage filed asks to the harness that its gate cannot pass without: read every open ask addressed to the harness in ${RUN}/asks.jsonl (status open; each says what was seen and what is wanted), with the slice's reports ${RUN}/results/T7/r1/p0/verifier.md, integrator.md and fixer.md where they explain one. The owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand; 5.9: he will not playtest for defects, so what a check passes must really be right), and on 2026-12-09 he rejected the first game's text as written to checks (BRIEF 5.21; the standard that came of it is docs/yard/harness/WORDS.md). This unit answers those asks generally: the harness names no game, and a fix that only moves delve's problem into delve is not an answer.

Where: the git worktree ${WT(x)} (branch yard-hg-${x}, cut from the last harness unit's branch, origin/yard-hf, whose independent check is still running: read yard/notes/harness-HF.md first, and fetch and merge origin/yard-hf and origin/yard-trunk before you finish). Run commands from its yard/ folder; pnpm is installed. Commit as you go with paths named and push (git push -u origin yard-hg-${x}). Three builders work side by side in three worktrees; yours owns ${files}. Keep out of the other two's files; where your item needs a line in one of theirs, write what you need in your report for the integrator and do not make the change. Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only; the slice's lane is ${W}/yard-trunk-lanes/graphics, where a look-fix round is working now), and never edit yard/games/delve, yard/runs/delve or yard/packages/client (the first game's client, which another team is changing). The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. The machine is shared and loaded: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure; pkill by pattern is forbidden (the last unit's checker stopped another team's run that way): stop only a process whose id you started. Keep scratch in your session's scratchpad and small; git lfs pictures stay pointer files unless a step reads them. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test (a page at most, no game named, no number restated). The first game (four-dollars) must read and play exactly as before unless an item says otherwise: say how you showed it. The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

const BUILD_SCHEMA = S({ built: ARR, answers: ARR, for_integrator: ARR, first_game: STR, not_run: ARR, open: ARR, commit: STR })

phase('Build')
const builds = await parallel([
  () => unit(() => step('hg:build:loops', `${HEAD('a', 'yard/loops, yard/harness (run, cmd, stop, checks, plants, stages, readers excepted where builder C is named), yard/tools/play-server, yard/packages/shell/gfx, yard/package.json and the vitest configs')}

Your unit: HG-A, the loops and the gate. Notes file: yard/notes/harness-HG-a.notes.md. Report: yard/notes/harness-HG-a.md. These stand between the slice and its gate, so they come first, in this order:
1. T7-plants-no-choice: a plant that needs a kind of frame a game can never show (delve has no pending choice) must not make the drawing loop unpassable, and must not go unproved either: decide where such a plant is proved (the fixture game the harness makes, which can show every kind) and how the loop says, per game, which plants it proved on the game's own frames and which the fixture carries. A plant skipped silently is a defect.
2. T7-play-off-still, T7-play-first-fight and T7-play-loses-first: the input spec waits for stillness before every settings press; and it reaches every page kind on any game, by a rule that is not luck: a run that ends before every page kind was seen starts another, from a seed list the spec derives and prints, with a policy that can win a first fight a naive player loses (the shell's own progress rule is not enough on delve: read how its first fight is lost). It says in its output which seeds it played and what each reached, and it fails when no run within a stated bound reaches a page kind.
3. T7-client-tests and T7-delve-typecheck: a game the shell draws has its client's own tests and their typecheck run by the graphics loop, found by rule from the game's folder, never by a list of games.
4. T7-screen-truth: the facts carry, for each figure, the statuses and the intent the observation holds beside what the page draws, and for each drawn control its action key; new screen checks compare them (a status the state holds and the page does not draw; an intent whose number differs; a control whose action is not legal), each with plants and a floor measured on the first game's frozen build and the fixture.
5. T5-test-timeout: a test that times out inside a loop under load is run again alone before the stage's end calls it the stage's failure, as the brief already says of people.
6. T7-stop-play and T7-play-chooser: the stop page names a command that exists and serves the slice; for a game that is not in tuning the play server opens the default variant straight in, the others staying reachable by address (tools/play-server/serve.ts straightIn was changed on 2026-12-09 for the owner's report that a page with one choice stood before the game: keep its dated comment and its tests).
7. Asks out of the look-fix loop: harness/run/state.ts opens another look-fix round for any item a fixer leaves open, up to the limit, even when the item is one only another lane or the harness can fix and an ask for it is already filed. An open item that names an ask that is filed and open no longer opens a round; it is listed with its ask at the stage's end, and an item that names an ask which does not exist is a failure. Plants for each case.
Finish: tsc clean for the harness and the shell, the harness suites (unit, stage, lanes-run, machine, briefs, screen and readers, shell, dry run), pnpm full on the fixture game, pnpm gfx and pnpm gfx:input for the fixture and, read only, against a scratch worktree of the slice's branch (yard/delve/T7 as committed, merged with your branch): say exactly what is still red there and whose it is.`, { phase: 'Build', schema: BUILD_SCHEMA })),

  () => unit(() => step('hg:build:shell', `${HEAD('b', 'yard/packages/shell/src and its tests, yard/harness/scaffold, yard/packages/core, yard/packages/protocol, yard/packages/wiki, docs/yard/harness/X4-contract.md and X5-shell.md')}

Your unit: HG-B, the shell, the template and the contract. Notes file: yard/notes/harness-HG-b.notes.md. Report: yard/notes/harness-HG-b.md. The mechanic contract's last unit is on the trunk (X4c: yard/notes/harness-X4c.md and harness-X4c-check.md; read both, and its open list). Items:
1. T7-card-name-ink: the shell's Card holds a two-line title's ink, and the clipping check sees ink above a line box (a plant that cuts capitals must fail it).
2. T7-unread-chip: a hidden intent's stamp is a chip the facts read, on any game.
3. T7-plate-guard: the plate's shield takes the game's word and tip.
4. T7-template-beats: the template's cue table (three faults in the ask), so a game that copies it winds a figure up before its hit and shows a blocked hit; the bench fixture proves each.
5. T7-mech-about: a module's event says what it is about (the card, the block, the enemy), so a screen can stamp, fly and count cue by cue; the first game's events and its trace are unchanged.
6. T5-forecast-member: the contract's member for a turn's forecast, the smallest that lets the shell draw "what is shown is what happens" for any module; delve's own function is the model (read it; do not edit delve: say in your report the lines delve's next stage changes to use the member).
7. T5-contract-members and T5-found-tier: X4-contract.md says every member the gameplay lane added and what a found card's tier is, and mechanic.contract holds each (a plant per member, as X4c's check did).
8. T5-chassis-text: the chassis's text on a game with its own words (the three faults in the ask), by the game's Words, never by its id; and X4c's nit (the text game's mend says what lands) and its gate-reach gap (the contract's probe reaches a state where the risk module has something told or owed, so a risk say that writes the defining module's state only then is caught).
9. T5-wiki-hint: the wiki reads core's caseHint and the game's word for an elite's lead.
Finish: tsc clean for every package you touched, their tests, the harness's contract and shell suites, the first game's text digest and trace gate (the digest's item 'run expert regular 1063010' stalls for hours in Act 3 on the trunk: leave it out, as X4c's check did, and say so), pnpm game for the first game at 2 workers, the first game's wiki built and compared byte for byte.`, { phase: 'Build', schema: BUILD_SCHEMA })),

  () => unit(() => step('hg:build:words', `${HEAD('c', 'yard/harness/stages (the stage texts), yard/harness/readers and its tests, yard/harness/checks where a new words check lives, docs/yard/harness/WORDS.md and DESIGN.md')}

Your unit: HG-C, the words standard as part of the harness. Notes file: yard/notes/harness-HG-c.notes.md. Report: yard/notes/harness-HG-c.md. Read docs/yard/harness/WORDS.md whole (it quotes the owner), ${MAIN}/docs/yard/BRIEF.md 5.21 and 5.22 ("Period talk is fine, BTW."), and how the first game's words were then redone, on the branch yard-words (git fetch origin yard-words; read with git show origin/yard-words:<path>, never check it out: docs/yard/noir/words/VOICE.md, voice-decision.md, check.md, and the tools under yard/tools/words/, which are that game's own). What went wrong was the process: a critic asked that a line name a prop, a budget cut every line to a word count, judges ranked hooks and structure, and nobody read a sentence aloud; then the repair over-corrected and took the period's own words out of names until the owner said period talk was fine.
1. The stage texts that produce or judge words a player reads (the story's drafts, judges, synthesis and revise; the slice; the content stage; the wiki; the final stages: read every text under yard/harness/stages and decide which) cite WORDS.md and say what it changes for that stage: no per-line word limit anywhere (a screen has a budget, a sentence does not); no instruction that a line must carry a named fact; a game's own way of talking (its period, its trade) is kept in what people say and in the names of people, enemies, cards and places, and the game's own words to the player (buttons, notes, tooltips) stay plain; a line the owner worded is his and is kept. Remove any instruction in a stage text that would produce the old fault (search them for word counts, "hook", "name the", "must mention").
2. A cold-read check on player lines, in the readers' stage (the signed model readers the last two units built): a reader that has seen none of the game's documents is shown a line with only what a player would have seen before it (the page's picture and the lines before it on the route) and answers WORDS.md's three questions. The owner's quoted line, "Read me this carbon. Bring my Dot home.", is planted among a game's lines on every run, with a second plant that is a workshop word on a button ("draft, not measured") and a third that is a 60-word speech; a reader that passes a plant is not seated, as the standard says. What it costs per run is stated and bounded (a sample by rule over the route, every new or changed line first), answers are filed and signed as the others are, and a line read once is not read again until it or what precedes it changes. Calibrate it on the first game's old lines against its new ones (both are in origin/yard-words:docs/yard/noir/words/words.json, old and new for every key): the old opening must fail and the new must pass; give the rates over a sample of 60 pairs and say honestly what the check cannot tell.
3. Where the check gates: decide (the slice's stage and the content stage as advisory with the list shown at the stop; the final stages as a gate, or otherwise) and say why; DESIGN.md's stage graph and the stage texts agree with what you built.
Finish: tsc clean for the harness, the briefs suite, the readers' suites, the dry run.`, { phase: 'Build', schema: BUILD_SCHEMA })),
])

const [A, B, C] = builds
const done = [A && 'a', B && 'b', C && 'c'].filter(Boolean)

phase('Join')
const join = done.length ? await unit(() => step('hg:join', `${HEAD('a', 'the merge: every file, as the integrator')}

You are the integrator. The builders have finished: ${done.map((x) => `yard-hg-${x}`).join(', ')}${done.length < 3 ? ' (a builder that is not listed stopped: its items are not built; say so)' : ''}. Their reports: yard/notes/harness-HG-a.md in this worktree, and git show origin/yard-hg-b:yard/notes/harness-HG-b.md, origin/yard-hg-c:yard/notes/harness-HG-c.md. What they left for you: A: ${cut(A && A.for_integrator, 1200)} B: ${cut(B && B.for_integrator, 1200)} C: ${cut(C && C.for_integrator, 1200)}
In this worktree (branch yard-hg-a): git fetch; merge origin/yard-hg-b and origin/yard-hg-c, then origin/yard-hf and origin/yard-trunk, resolving by hand and reading both sides; make the changes the builders left for you; then run everything once at the merged head: tsc for the whole workspace (pnpm typecheck), the harness suites (unit, stage, lanes-run, machine, briefs, screen and readers, shell, contract, dry run), pnpm full on the fixture game, pnpm game for the first game at 2 workers, the first game's trace gate. Fix what the merge broke, with a test where it was a real defect. Write yard/notes/harness-HG.md: each ask by id with one sentence that answers it in the words the ask's answer will carry (what now exists and where), each item built without an ask, what is not built, and what delve's lanes must change to use it (by file). Push yard-hg-a.`, { phase: 'Join', schema: S({ merged: STR, changes: ARR, answers: ARR, delve_must: ARR, checks: STR, open: ARR, commit: STR }) })) : null

phase('Check')
const check = join ? await unit(() => step('hg:check', `${HEAD('a', 'nothing: you are the independent checker, and you fix only small defects, each with a test')}

You are the independent checker. You built none of this. Report: yard/notes/harness-HG-check.md (commit and push to yard-hg-a). Notes: yard/notes/hg-check.notes.md. The integrator says: ${cut(join, 3500)}

1. The slice. Make a scratch worktree of the second game's slice as its lane has committed it (branch yard/delve/T7; if the look-fix round has committed since, take its head), merge yard-hg-a into it, and run the slice's gate as the harness runs it: pnpm gfx --game delve, pnpm gfx:input --game delve, the screens tool, pnpm yard check --stage T7 --game delve. Whatever is red: is it the harness's (a defect here), delve's own (name the file, for its fixer), or a plant doing its job? The input spec must reach a reward, the run layer and an ending by gestures: watch it do so twice and give the seeds.
2. Each ask, on the real path, by a break of your own: a status chip removed from delve's fight; an intent number changed; a laid card's control made a dead control; a two-line title's capitals cut; the hidden intent's stamp; a client test of delve made to fail (does the graphics loop go red); a timeout under load. For the look-fix rule: a made-up run folder with an open item that names a filed ask, one that names no ask, one that names an ask that does not exist.
3. The words check: run it on the first game's old lines and its new ones yourself, with your own sample; plant the owner's line in the middle of the new Act 1; plant a period name ("Yard Bull") as an enemy's name and as a button's label: the first must pass and the second fail. Read ten of the reader's answers: are they a reader's, or boilerplate?
4. The stage texts: read each changed one as the agent who will be handed it. Would it still produce "Read me this carbon"? Would it now strip a game's own voice?
5. The first game: text digest without the stalled item, the trace gate, pnpm game at 2 workers, its wiki byte for byte.
Say plainly for the maintainer: which asks are answered, which are not, and what T7's gate will do when it is next run.`, { phase: 'Check', schema: S({ slice: ARR, breaks: ARR, words: ARR, texts: ARR, first_game: STR, defects: ARR, answered: ARR, not_answered: ARR, verdict: STR, open: ARR, commit: STR }) })) : null

return finish({ A, B, C, join, check })
