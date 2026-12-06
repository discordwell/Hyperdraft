export const meta = {
  name: 'yard-model-players',
  description: 'YARD phase 4b players: a session driver and a manual, wiki case pages and run-level examples, then newcomer runs of Act 1 by Haiku, Sonnet, Opus and Codex, triage by replay, and fixes',
  phases: [
    { title: 'Tools', detail: 'session driver, manual export, wiki case and flag pages, run-level examples', model: 'opus' },
    { title: 'Play', detail: 'newcomer runs of Act 1 across four model tiers' },
    { title: 'Triage', detail: 'replay every claim, dedupe, classify', model: 'opus' },
    { title: 'Fix', detail: 'reproduced bugs, wording, missing information', model: 'opus' },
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
const RUNS = `${ROOT}/yard/playtests/pilot-1`
const PLAYERS = [
  { id: 'haiku-1', model: 'haiku', seed: 101 }, { id: 'haiku-2', model: 'haiku', seed: 102 }, { id: 'haiku-3', model: 'haiku', seed: 103 }, { id: 'haiku-4', model: 'haiku', seed: 104 },
  { id: 'sonnet-1', model: 'sonnet', seed: 101 }, { id: 'sonnet-2', model: 'sonnet', seed: 102 }, { id: 'sonnet-3', model: 'sonnet', seed: 103 }, { id: 'sonnet-4', model: 'sonnet', seed: 104 },
  { id: 'opus-1', model: 'opus', seed: 101 }, { id: 'opus-2', model: 'opus', seed: 102 }, { id: 'opus-3', model: 'opus', seed: 103 }, { id: 'opus-4', model: 'opus', seed: 104 },
]
const CODEX = [{ id: 'codex-1', seed: 101 }, { id: 'codex-2', seed: 102 }, { id: 'codex-3', seed: 103 }]

const result = await unit(async () => {
  phase('Tools')
  const toolsP = unit(() => step('driver', `${HEAD}

Your paths: yard/packages/players (new), yard/packages/protocol, yard/playtests/ (new), and the scripts block of yard/package.json. Notes file: yard/notes/players.notes.md.

The owner cannot playtest, so model players are the playtesters (${BIBLE}/03-build-and-evals.md section 4, Tier 2; docs/yard/research/llm-players.md). A model player sees the game only through the text protocol: the screen, the legal actions by name, and computed consequences. Build what lets a model play a whole run across many separate shell calls and lets us trust what it reports.

1. A session driver, \`pnpm play:session\`. \`new --dir D --seed N [--hard]\` starts a run and writes its state and an empty log under D. \`act --dir D "<command>; <command>; ..."\` applies the commands in order, stops at the first one rejected (saying which, why, and the legal actions), appends every applied action to D/log.jsonl with a line number, the state hash before and after and what happened, and prints what happened and then the current screen. \`show --dir D\` prints the screen. \`replay --dir D [--to LINE]\` rebuilds the state from the seed and the log and fails loudly on any hash mismatch. \`summary --dir D\` prints the result so far: won, lost or in progress, the day, HP, deck, relics, HP lost per encounter and turns per encounter, as JSON. Commands are the same names the text game already accepts. State on disk is the plain serializable game state.
2. Screen economy. A model reads every screen it is sent, so the default \`act\` output is what changed plus the current screen, with a \`--brief\` form that leaves out card text already shown this encounter. Do not hide anything a player needs: intents, Incoming, the case track, the spend limit, Drunk, the Heat turn.
3. The player briefs, as files under yard/packages/players/briefs/: \`newcomer.md\` (you have read the manual and nothing else; play one run to the end through the session driver; think before each turn; keep a notes file in your run folder and reread it when you lose track; do not read source code, tests, the design documents or other players' folders) and \`report.md\` (what to hand back: the result; and a list of observations, each one of confusion, wording, missing information, suspected bug, or exploit, each tied to a log line number, with what you expected and what happened; three decisions you found hardest and why; which cards and relics you took and skipped and why in a line each; no ratings of fun).
4. A report schema and \`pnpm play:triage --runs DIR\`: collects every run folder's summary and report.json, replays each log, and writes one table of results per player tier and one list of observations grouped by kind, each with its replayed screen at the cited line, so a claim can be checked against what the player actually saw.
5. A Codex runner, yard/packages/players/bin/codex-player.sh RUNDIR SEED, which plays from whatever copy of yard/ the script itself lives in, takes the manual from RUNDIR/../manual.md, and touches RUNDIR/DONE when it ends: it runs \`codex exec\` on model gpt-6.2-sol (the headless non-interactive form; check \`codex exec --help\` for the flags on this machine; never run \`codex login\` or \`codex logout\`) with the newcomer brief, the manual path, the report brief and the run folder, and a wall-clock limit of 3 hours, writing its transcript into the run folder. Prove it with a 3-turn smoke run and say exactly what command worked.
6. Prove the driver: a test plays a whole run through new/act/replay with the greedy bot's choices and checks the replayed state equals the live one, and a rejected command changes nothing.

Run \`pnpm typecheck\` and \`pnpm test\`, and commit your paths.`,
    { phase: 'Tools', model: 'opus', schema: S({ commands: ARR, codex_command: STR, briefs: ARR, tests: STR, not_done: ARR, commit: STR }) }))

  const wikiP = unit(() => step('wiki-2', `${HEAD}

Your paths: yard/packages/wiki, yard/packages/core/src/examples and its tests, yard/packages/content-noir/src/examples, ${BIBLE}/03-build-and-evals.md section 3, and the scripts block of yard/package.json. Notes file: yard/notes/wiki-2.notes.md (read yard/notes/wiki.notes.md first).

The owner's ask (docs/yard/BRIEF.md section 1.7): every game ships a manual and a read-only wiki showing the cards, the enemies and what they do, and exactly how the mechanics work, with no strategy; plain sentences, approximate odds and "never repeats" are fine, exact only where order or timing changes a plan; nothing that looks like a state machine. "One of the unique things that makes it my dream game is that you can read up on what to expect."

1. The manual: \`pnpm wiki:manual\` writes one Markdown file, yard/packages/wiki/dist/manual.md, from the same data as the site: how a turn goes, the case track, spending and the spend limit, Hunch and the Floor, drinking, statuses, Heat and Stalling, the run (days, leads, off-duty actions, rewards, the Fence), the order-of-play rules, then every card, relic and Act 1 enemy as compact tables, then a glossary. It is what a first-time player reads before playing, and what a model newcomer is given, so it holds no case walkthroughs and nothing from Acts 2 and 3. Aim for under 12,000 words; say what you cut to get there. The site links to an HTML rendering of it.
2. Case pages and a flags page, behind spoiler folds by act. The maintainer rules that the wiki shows them: a case page gives its steps, enemies, what the Scene does and when in plain sentences, its Heat turn, its rival and reward, and which leads reach it; the flags page says in a sentence what sets each flag and what it changes. Scene sentences get the same odds checks as enemy sentences. The lead board in the game still hides all this (rule 112); the wiki is where a player reads up.
3. A run-level example format in core's examples, so rules about days, leads, rewards, the Fence, Study, Rest and difficulty (about rules 99 to 150) can each have a worked example: a starting run state, actions, and typed checks on the day, the board, gold, deck, relics and offers. Then write examples until every numbered rule that states behaviour has one, and raise the coverage baseline. For a rule that cannot have one (a definition, a rule about content authoring), mark it as such in the rules data with a reason instead of leaving it uncovered, and show the list on the checks page.
4. The site line in ${BIBLE}/03-build-and-evals.md section 3 still says Astro with Starlight; correct it to what was built and why (your predecessor's notes have the reason).

The balance run is adding rules (a 6th-Heat-turn Stalling rule, a 30-plays-a-turn rule) and changing rule text while you work; regenerate the rules data before your final check and cover the new rules too. Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm wiki:build\`, read ten generated pages and the whole manual as a first-time player would, fix what is not plain, and commit your paths.`,
    { phase: 'Tools', model: 'opus', schema: S({ done: ARR, not_done: ARR, manual: STR, manual_words: NUM, rule_coverage: STR, pages: STR, commit: STR }) }))

  const [tools, wiki] = [await toolsP, await wikiP]
  if (!tools || !wiki) return { tools, wiki, note: 'tools did not finish; no model player was run' }

  const FROZEN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-pilot-1'
  const frozen = await step('freeze', `${HEAD}

Model players are about to play whole runs over several hours while other runs change the engine in ${ROOT}/yard. A run must not have the rules change under it, so make a frozen copy of the game at the current commit for them to play.

1. In ${ROOT}, check that HEAD has both the session driver (\`pnpm play:session\`) and the manual command (\`pnpm wiki:manual\`) committed. Record the commit hash.
2. Create a git worktree of that commit at ${FROZEN} without the repository's large art folders: \`git worktree add --no-checkout --detach ${FROZEN} <hash>\`, then inside it \`git sparse-checkout init --cone\`, \`git sparse-checkout set yard docs/yard\`, \`git checkout --detach <hash>\`. If ${FROZEN} already exists as a worktree of this repository at some commit, remove it with \`git worktree remove --force ${FROZEN}\` first; touch no other worktree.
3. In ${FROZEN}/yard run \`pnpm install --offline\` (fall back to \`pnpm install --frozen-lockfile\`), then \`pnpm typecheck\`, \`pnpm test\` and \`pnpm wiki:manual\`. If the tests fail there at that commit, stop and report exactly what failed; do not patch the frozen copy.
4. \`mkdir -p ${RUNS}\`, copy the manual to ${RUNS}/manual.md, and write ${RUNS}/FROZEN with the commit hash and the frozen path.
5. Smoke test from ${FROZEN}/yard: start a session in ${RUNS}/_smoke with seed 1, apply three actions, replay it, then delete ${RUNS}/_smoke.

Change nothing in ${ROOT}/yard itself.`,
    { phase: 'Tools', model: 'opus', effort: 'medium', schema: S({ commit: STR, dir: STR, manual: STR, tests: STR, ok: BOOL }) })
  if (!frozen.ok) return { tools, wiki, frozen, note: 'the frozen copy did not pass its checks; no model player was run' }
  const GAME = `${FROZEN}/yard`

  phase('Play')
  const brief = (p) => `You are a playtester for a single-player card game. Your whole brief is the file ${GAME}/packages/players/briefs/newcomer.md, and what to hand back is in ${GAME}/packages/players/briefs/report.md. Read both now, then the manual at ${RUNS}/manual.md. Read nothing else on this machine: no source code, no tests, no design documents, no other player's folder. That matters more than winning, because the point is to learn what a first-time player who has only read the manual runs into.

Your run folder is ${RUNS}/${p.id}. Start with \`cd ${GAME} && pnpm play:session new --dir ${RUNS}/${p.id} --seed ${p.seed}\`, then play with \`cd ${GAME} && pnpm play:session act --dir ${RUNS}/${p.id} "..."\` until the run is won or lost. Keep notes in ${RUNS}/${p.id}/notes.md as you go. If a command is rejected, read why and choose again; never edit the files in your run folder by hand. When the run ends, write ${RUNS}/${p.id}/report.json in the shape report.md gives, and return it.`
  const REPORT = S({ result: STR, day_reached: NUM, final_hp: NUM, observations: { type: 'array', items: S({ kind: STR, log_line: NUM, expected: STR, happened: STR }) }, hardest_decisions: ARR, picks: ARR })
  const claude = PLAYERS.map((p) => () => unit(() => step(`play:${p.id}`, brief(p), { phase: 'Play', model: p.model, schema: REPORT }).then((r) => ({ ...p, report: r }))))
  const codex = CODEX.map((p) => () => unit(() => step(`play:${p.id}`, `Run one command and report. \`cd ${GAME} && bash packages/players/bin/codex-player.sh ${RUNS}/${p.id} ${p.seed}\` plays one run of a card game with another model and can take up to 3 hours: run it in the background and wait for it with repeated Bash calls of at most ten minutes each (\`until [ -f ${RUNS}/${p.id}/DONE ] || ! pgrep -f "${p.id}" >/dev/null; do sleep 30; done\`). Do not play the game yourself and do not read the source code. When it has finished, run \`cd ${GAME} && pnpm play:session summary --dir ${RUNS}/${p.id}\` and return the summary, whether ${RUNS}/${p.id}/report.json exists, and the last 40 lines of the transcript if the run did not end in a win or a loss. The runner's notes: ${String(tools.codex_command).slice(0, 800)}`,
    { phase: 'Play', model: 'sonnet', effort: 'low', schema: S({ finished: BOOL, summary: STR, report_exists: BOOL, tail: STR }) }).then((r) => ({ ...p, model: 'gpt-6.2-sol', report: r }))))
  const played = (await parallel([...claude, ...codex])).filter(Boolean)
  log(`${played.length} of ${PLAYERS.length + CODEX.length} model players returned a report`)

  phase('Triage')
  const triage = await step('triage', `${HEAD}

You own yard/notes/tier2-pilot-1.md and yard/packages/content-noir/test/tier2/ (new). You change no engine code in this step.

${played.length} model players (Haiku, Sonnet, Opus, and gpt-6.2-sol through Codex) each played Act 1 as a newcomer who had read only the manual. Their run folders are under ${RUNS}: log.jsonl, notes.md, report.json. They played a frozen copy of the game at ${GAME} (commit in ${RUNS}/FROZEN), so replay there: \`cd ${GAME} && pnpm play:triage --runs ${RUNS}\` and \`pnpm play:session replay\` on each. Write your tests in ${ROOT}/yard against the current code, and say if a defect is already gone there.

A model player's claim is quarantined until a replay reproduces it (${BIBLE}/03-build-and-evals.md, Tier 2). For every observation of kind suspected bug or exploit: replay to the cited line, read the screen the player saw and the rule, and classify it as a real defect (the game did something other than its text and rules say; write a failing test for it under your test folder as \`it.fails\`), a rule that is true but that the player could not have known from the manual and the screen (missing information), wording, or the player's mistake. Group duplicates. For confusion and wording observations, quote the exact text that misled.

Also check each run's process: did the player read anything it was told not to (its transcript will show; say so and discount that run), did any run get stuck or loop, how many actions and rejected commands.

Then the numbers, per model tier: runs won, the day and case of each death, HP at each elite and at the boss, HP lost per encounter against the T2 bot's on the same seeds (\`pnpm sim:runs --bot t2 --seeds 101,102,103,104 --workers 6\`, run in the frozen copy), minutes of play if the logs carry times, and which cards and relics were taken. Four runs a tier is too few to state a win rate; say what the sample does and does not show.

Write yard/notes/tier2-pilot-1.md: the defects with their tests, the missing-information and wording list in order of how many players hit each, exploits, the per-tier table, and the three changes that would most help a first-time player. Commit your paths.`,
    { phase: 'Triage', model: 'opus', schema: S({ report: STR, defects: ARR, missing_information: ARR, wording: ARR, exploits: ARR, per_tier: STR, discounted_runs: ARR, top_changes: ARR, commit: STR }) })

  phase('Fix')
  const fix = (triage.defects.length + triage.missing_information.length + triage.wording.length) === 0 ? null : await step('fix', `${HEAD}

Your paths: yard/packages/protocol, yard/packages/players, yard/packages/wiki, and yard/packages/core or yard/packages/content-noir only for a defect's root cause. Notes file: yard/notes/tier2-fix.notes.md.

Model players played Act 1 as newcomers and a triage step replayed their claims. Its report is yard/notes/tier2-pilot-1.md, with a failing \`it.fails\` test per real defect under yard/packages/content-noir/test/tier2/.

Fix every real defect at the first place the system went wrong, and turn its test into a plain passing test. Then fix the missing-information and wording items that two or more players hit, or that cost a player a run: put the missing fact on the screen where the decision is made, or in the manual if it is a rule, in one plain sentence. Do not add strategy advice anywhere. Do not change balance numbers; list anything that looks like a balance problem for the maintainer instead. For each item you decline, say why.

Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm wiki:build\`, replay every pilot log to its last line that still replays (a fix may legitimately change what happens after it; report where each log diverges), and commit your paths.`,
    { phase: 'Fix', model: 'opus', schema: S({ fixed: ARR, declined: ARR, balance_notes: ARR, tests: STR, commit: STR }) })

  return { tools, wiki, frozen, played, triage, fix }
})
return finish({ result })
