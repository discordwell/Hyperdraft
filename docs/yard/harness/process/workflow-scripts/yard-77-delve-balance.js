export const meta = {
  name: 'yard-delve-balance-read',
  description: "The second game's balance read for the owner, who has played its slice on Hard and asked what the balance shows: his own recorded runs read fight by fight, the simulated players over many seeds, what a strong player can solve, and how much hidden enemy intent costs and whether it has an answer; one synthesis in plain words, each claim checked independently against the logs",
  phases: [
    { title: 'Read', detail: "his runs, the players' runs, the solved lines, the hidden intent: four readers" },
    { title: 'Write', detail: 'one balance read for the owner' },
    { title: 'Check', detail: 'every claim re-derived from the raw record' },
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


// ---- yard-77: the second game's balance read, in the worktree yard-bal (branch yard-delve-balance, cut from the slice's lane head)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-bal`
const LOGS = `${MAIN}/yard/playtests/runlogs`
const OUT = 'yard/notes/delve-balance'

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's second game is The Buried Sun (id delve): a roguelike deckbuilder with no energy, where cards are laid on a row of blocks (a card's width is its cost), one Work fires the row left to right, ore is dug and spent at a forge to raise cards by tier, and noise brings more foes. Its first browser slice is built (three acts on the chassis's run layer). On 2026-12-10 the owner played it himself on Hard: his runs are recorded in ${LOGS} (the files whose head names the game delve; he may add more while you work: read the folder again before you finish). He lost to Act 1's boss on his first run, in Act 2 on his second, in Act 3 on his third. Afterwards he wrote: "I think Act One being a pushover when you know what you're doing. The first, I literally jumped right in so I did not know what I was doing. I kind of got my shit kicked in, which is as it should be. I think the balance there, at least, is fine. As long as you can undo that turn, I think not needing an undo button is fine because of clicking it: being able to click something and pull it back up until you commit. I'm curious to see what you find from the balance. I'll play one more game now that I have a strategy that I think I figured out. Blocking out enemy intent is really annoying. Maybe that's kind of the point." This run answers "what you find from the balance". His standing words on balance (${MAIN}/docs/yard/BRIEF.md 5.10 to 5.12, 5.16 and 5.23: read them): tune on Hard against the best play, Regular derived from it; do not nerf the best option for variety's sake; a self-evaluation must find what a strong human finds; build bold; a first blind run losing and Act 1 easy for one who knows the game is right. So the read is not "is it too easy": it is what decides a run, where the game is already solved and by what, what is never worth taking, where a fight is decided before it starts, and what hiding a foe's intent does.

Where: the git worktree ${T} (branch yard-delve-balance, cut from the slice's head; run commands from its yard/ folder; pnpm is installed). The game: yard/games/delve (content, mechanics/course and mechanics/noise, bible/ with the synthesis and forks, players/, test/); the tools: pnpm sim:runlog (reads recorded runs through the game's own engine: node packages/sim/bin/runlog.ts <files> --out <dir> --bot none gives each run's turns account and decisions), pnpm sim:runs and the other sim commands (read packages/sim/bin and games/delve/players for how the game's players are run; T5's reports under ${W}/yard-trunk/yard/runs/delve/results/T5/ show how the mechanic stage measured its first minute and forks), pnpm play:session (the text game by typed turns, with a forecast verb). You change no game file: you measure. Scripts and tables you write go under ${OUT}/ (commit and push the branch); scratch in your session's scratchpad, never /tmp. The machine is shared and loaded: at most 2 workers for simulations, and say how long each took; never stop a process by pattern (pkill): only one whose id you started. Never write under ${W}/yard-trunk, ${W}/yard-trunk-lanes or ${MAIN}. Never run codex login or logout, bare sr, sr setup, sr login or sr switch; never use bare git stash, reset --hard, clean or rebase. Every number you report says what it was measured on (which player, which difficulty, how many seeds, which seeds), and whether a difference is larger than seed noise (give the interval or the paired count). A number from 20 seeds is a hint, not a finding: say so. Keep a notes file (named in your task) and continue from it when it exists.`

phase('Read')
const READS = [
  { id: 'his-runs', notes: 'his-runs', task: `Read the owner's recorded runs, every one, fight by fight (replay them with sim:runlog; the turns account names every action and what it did). For each run: the seed, the fights in order, for each fight the Works it took, the health he lost and to what, what he laid in what order and how the order mattered, what stood on the course, what he dug and what noise he made and what it woke, what he raised at the forge and when (and ore he carried unspent), each card reward offered and what he took or skipped, and what ended the run: the last three Works before he fell, told exactly, and the decision earlier in the run that most led there. Across runs: how his play changed from the first to the last (what he learned), the cards and rows he came to rely on, what he never used (Undo; which cards; the forge's which offers; lights), how long a Work took him and where he slowed down (his look lists say what he hovered: a block's tooltip 875 times in four runs: before which decisions?). Then play his seeds yourself with the game's strongest player on the same difficulty and say, fight by fight, where it did better than he did and why, and where he did better than it. Write ${OUT}/his-runs.md with a table a person can read in two minutes and the detail under it.` },
  { id: 'players', notes: 'players', task: `Measure the game against its simulated players on Hard and on Regular: every player the game ships (random, greedy, the searching player, whatever games/delve/players and packages/players give it), at least 200 seeds each where a run is cheap and 100 where it is not (say which), the same seeds for every player. For each: the share of runs that clear each act and win, where runs end (by fight), health at each boss, Works per fight, ore dug and spent, cards raised to which tier by which act, the size of the deck, noise made and foes it brought. Then the spread: how far apart are the weakest and the strongest player (a game where random play wins is flat; one where only search wins is a wall), act by act, and Hard against Regular. Then the owner's own seeds with each player. The first game's shape for comparison is in ${MAIN}/docs/yard/BRIEF.md section 6 (survival by act at one win in four). Write ${OUT}/players.md with the tables and what they say in five sentences.` },
  { id: 'solved', notes: 'solved', task: `Find where the game is already solved. The lookers who played the slice reported that after one forge raise every Act 1 fight on Hard ends in one to three Works (Three Wolves fell on the first Work to Swing Through with a Pail of Daylight; the bear on the first; the boss on the third), that digs on a winning turn are free, and that the forge raised two cards in one visit. Test each by play and by simulation, and look for more: a row that wins every fight of an act whatever the foes; a card that is in every winning deck and one that is in none (pick rate and win rate by card and by tier, with the count behind each); a forge order that dominates; a fight decided by its first hand; noise that never matters or always kills; walls that make a fight unlosable; a difficulty step (Hard's Rubble, its numbers) that changes nothing a strong player does. For each line found: how to play it in one sentence, how often it wins and against what, and what in the rules makes it so. The owner does not want the best option nerfed for variety: say for each whether it is a strong option among several (fine) or the only thing worth doing (the game is smaller than it looks), and what the smallest change would be that keeps it strong and gives it a rival. Write ${OUT}/solved.md.` },
  { id: 'hidden', notes: 'hidden', task: `The owner wrote: "Blocking out enemy intent is really annoying. Maybe that's kind of the point." Find out which. Read the rules for it (the Fell's dark, the foe behind the front, the Noon Hall, lights: Lampstone, Light the Room, Pail of Daylight; the forks in games/delve/bible/forks.json fell-light and fell-turn; the synthesis's reasons). Measure, per area and per fight: the share of foe turns whose intent a player cannot read at the moment he commits a row; what it costs to read it (a card, its width on the row, a slot in the deck, a fork of the forge) and what that card would otherwise do; how much health knowing is worth (the game's strongest player with and without the hidden intents shown to it, the same seeds: the difference is the price of the dark); and whether the hidden moves vary enough that reading them changes the row a strong player lays (if a foe's hidden move is nearly always the same, the hiding hides nothing and is only a missing number; if it swings a fight and no light is on offer, it is a coin flip). Then the owner's own runs: how many of his foe turns were hidden, did he carry or lay a light, did he take one when offered, and how much of the health he lost came from hidden moves against read ones. Say plainly: is hiding in this game a problem the player solves (and can he see that he has the means, on the screen, at the moment he needs them), a tax he pays, or noise; and the smallest changes that would make it the first (name two or three, with what each costs, without removing the dark). Write ${OUT}/hidden.md.` },
]
const reads = (await parallel(READS.map((r) => () => unit(() => step(`bal:read:${r.id}`, `${HEAD}

Notes file: ${OUT}/${r.notes}.notes.md. Your part: ${r.task}

Return the findings worst first, each one sentence with its number and what it was measured on.`, { phase: 'Read', schema: S({ findings: ARR, tables: STR, measured_on: STR, not_measured: ARR, least_sure: ARR, commit: STR }) }))))).map((x, i) => ({ id: READS[i].id, x }))
const got = reads.filter((r) => r.x)

phase('Write')
const read = got.length ? await unit(() => step('bal:write', `${HEAD}

Notes file: ${OUT}/read.notes.md. Four readers have finished their parts${got.length < 4 ? ` (${4 - got.length} stopped: say what is therefore not known)` : ''}; their files are ${OUT}/his-runs.md, players.md, solved.md and hidden.md, and they said, worst first: ${got.map((r) => `[${r.id}] ${cut(r.x.findings, 1500)}`).join(' ')}
Write the balance read for the owner: ${OUT}/READ.md. He reads by eye and wants few words: one page he can take in at a glance, then the detail for whoever builds from it. First read ${LOGS} again: if he has played since (he said he would, with a strategy he had worked out), read the new run as the first reader read the others and say what his strategy was and how it went.
The page, in this order: (1) what decides a run in this game, in three sentences; (2) his runs in one small table (run, where it ended, what ended it, the one decision that most led there) and what he learned between the first and the last; (3) the players' table (share clearing each act and winning, weakest to strongest, Hard and Regular) and what the spread says; (4) where the game is solved, each line in one sentence with how often it wins, marked as a strong option among several or the only thing worth doing; (5) hidden intent: what it costs, whether it has an answer, and the verdict in one sentence; (6) what I would change, at most five things, each with the smallest change, what it is meant to do, and the measure that will show whether it did, and what I would leave alone and why (his words: Act 1's curve is right; no Undo button is needed; do not nerf the best option for variety). No hedging words, no method on the page: numbers with what they were measured on in a footnote line. Where two readers disagree, measure again yourself and say which is right. Under the page, the detail: every finding with its table and where its script is. Commit and push.`, { phase: 'Write', schema: S({ page: STR, new_run: STR, changes: ARR, leave: ARR, disagreements: ARR, not_known: ARR, commit: STR }) })) : null

phase('Check')
const check = read ? await unit(() => step('bal:check', `${HEAD}

You are the independent check of a balance read another agent has just written for the owner: ${OUT}/READ.md. You wrote none of it. Notes file: ${OUT}/check.notes.md. Its author reported: ${cut(read, 2500)}
Take every number and every claim on the page's first part (not the detail) and derive it again from the raw record by your own route: the owner's runs from the log files themselves (replay them; do not read the readers' tables first), the players' rates from your own simulation on seeds the readers did not use (as many as theirs), each solved line by playing it yourself in the text game on three seeds, the hidden-intent price from your own paired run. Mark each claim: holds, holds but weaker (give your number), or does not hold (say what the record shows). A claim that rests on fewer than 100 seeds and is stated as a finding is marked. Read the recommendations against the owner's own words quoted above and in BRIEF 5.10 to 5.12, 5.16 and 5.23: does any of them harden Act 1 for the expert, nerf the best option for variety, add an Undo button, or remove the dark; does any rest on a claim that did not hold. Correct the page where a number is wrong (say what you changed), and write ${OUT}/check.md. Say plainly for the maintainer what on the page he can repeat to the owner as measured, and what is still a guess. Commit and push.`, { phase: 'Check', schema: S({ holds: ARR, weaker: ARR, fails: ARR, corrected: ARR, against_his_words: ARR, verdict: STR, commit: STR }) })) : null

return finish({ reads: Object.fromEntries(reads.map((r) => [r.id, r.x && { findings: r.x.findings, not_measured: r.x.not_measured }])), read, check })
