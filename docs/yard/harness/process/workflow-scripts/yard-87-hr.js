export const meta = {
  name: 'yard-harness-hr',
  description: "YARD harness unit HR: what the third game's mechanic needs of the core before it is built (a defeat that is a cage, enemies not defeated at zero, a card speaking to a module, a count of rooms on a map, a route's later cost planned for), a row's scene and a room walked past drawn by the shell, the chassis's words the second game's play round faulted, and the runner's gaps (a job the session is told of, a scales statement that agrees with the data, a shorter balance read, more of the waiting checks); three builders, then an independent check that merges them",
  phases: [
    { title: 'Build', detail: 'three builders, disjoint files' },
    { title: 'Check', detail: 'independent: merges all three, then each item by its own break' },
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


// ---- yard-87: HR, in the worktrees yard-hr-a, yard-hr-b and yard-hr-c (branches of the same names, cut from the trunk after HP's merge)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const BEAST = `${TRUNK}/yard/runs/beast`
const DELVE = `${TRUNK}/yard/runs/delve`
const WT = (x) => `${W}/yard-hr-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it: the first (four-dollars, "Her Mark", the reference, drawn by yard/packages/client), the second (delve, a block world, drawn by the shell, yard/packages/shell; its mechanic T3 is being drafted a fifth time after its play round found one card winning every run) and the third (beast: a parody host of challenge videos who is a monster loose in a containment site and cages everything; its story and style have passed and its mechanic T3 is in its second round: every card is loud and frightens the room, frightened things run into one open pen, the end-turn control shuts or holds its door, and nothing is killed; its run is travelled on a map of the Site's floors; read ${TRUNK}/yard/runs/beast/results/T3/r1/p0/synthesis.md and referee.md for what it asks of the core). The owner's aim (${MAIN}/docs/yard/BRIEF.md 5.27): "take all of the iterations that I've done on both this and her mark and use that because ultimately what I want to do is be able to one-shot these roguelikes." He will not playtest for defects (5.9), so what a check passes must really be right; a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand (5.18, 5.20); words a player reads follow docs/yard/harness/WORDS.md (5.21, 5.22). The harness names no game: a fix is for any game, with the game's own data in the game's folders. The last unit, HP, is on the trunk: read yard/notes/harness-HP.md whole (what it built, "Not answered", "Not built"), then harness-HP-check.md ("Still not held for a new game"), and harness-HP-a.md for the map. Another unit, HQ, is working now in ${W}/yard-hq on a new measure and check for one ability far stronger than a game's others (new files under yard/packages/sim or discover and yard/harness/checks/balance, a line in targets.ts): never write in that worktree, and keep out of what it is building. This unit closes what HP left open and the asks to the harness still open in ${BEAST}/asks.jsonl and ${DELVE}/asks.jsonl (status open, to harness; pnpm yard ask --game <id> --list from ${TRUNK}/yard prints them; each says in full what was seen and what is wanted).

Where: the git worktree ${WT(x)} (branch yard-hr-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hr-${x}); fetch and merge origin/yard-trunk before you finish (the live games' run records land there while you work). Three builders work side by side; yours owns ${files}. Keep out of the others' files; a line you need in one of theirs goes in your report for the checker, who merges all three. A new check of yours needs its ledger row: append the row to yard/harness/ledger/rows.json with pnpm yard note or by the ledger's own tools and touch no other row; the checker merges the three ledgers by reading both sides. Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live runs: read only; stages are working there now), and never edit yard/games/delve, yard/games/beast, yard/runs or yard/packages/client. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation: an image tool is tested with a stand-in command, never the real one. The machine is shared and loaded, with 30 GB of disk free: at most 2 workers, one browser at a time, ports outside 4832 to 4870; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern. Scratch files go under ${W}/yard-hr-scratch/${x}/ (it exists; outside every checkout), never /tmp. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token and no path that names an account in anything you write. Reproduce each item on the fixture game (yard/games/stub-map for the map), the stub or a scratch copy before you change anything, and show it gone after, with a plant or a test that holds it. Name the data shape first for anything new and write down what you set aside. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.`


const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })
const FIN = `Finish: pnpm typecheck clean but for games/delve/client and its test (they fail on the trunk: the second game's screen code still names an operation its mechanic dropped, and its own lane mends it); the suites of what you touched; node_modules/.bin/vitest run --config harness/test/vitest.config.ts (380 pass at your base), --config harness/brief/test/vitest.config.ts (84), --config harness/checks/story/test/vitest.config.ts (50), --config harness/test/dryrun/vitest.config.ts (31; about eight minutes); pnpm yard ledger check ok; the first game's text digest and trace gate unchanged; pnpm game for the first game, the stub and stub-map at 2 workers.`

phase('Build')
const [A, B, C] = await parallel([
  () => unit(() => step('hr:build:core', `${HEAD('a', 'yard/packages/core, yard/packages/protocol, yard/packages/sim, yard/packages/players, the routes measure in yard/packages/discover (its existing files only), yard/games/stub-map and the other fixture games as your examples, yard/harness/checks/content, the mechanic contract page docs/yard/harness/X4-contract.md')}

Your unit: HR-A, the core. Notes file: yard/notes/harness-HR-a.notes.md. Report: yard/notes/harness-HR-a.md. Read each ask in full in ${BEAST}/asks.jsonl and ${DELVE}/asks.jsonl. The third game's mechanic is built in the engine at its next stage, T4, and three of these stand in its way. In this order:
1. beast T3-caged: a third way for an enemy to leave a fight, caged, beside killed and fled: through the event fold, the narration, the view and the fight's end, with several removed at one press settled once. A game states its word for it; the first two games' traces and text do not move.
2. beast T3-zero-say: a game whose enemies are not defeated when their bar is spent (the third game's things stay on the board at their nerve until a door shuts on them): the game states it, and its module removes them. Whatever in the core, the players and the lab assumes an enemy at zero is gone is found and made to read the statement (name each place).
3. beast T3-card-mech: a card speaking to a mechanic module (the ask gives the shape: an operation in the card's slot carrying an event and a number), with the card's target carried too (the first round's referee, finding 2: a module must know whom an aimed card was aimed at), rendered into the card's text from data as every operation is, read by the fire census and the scales statement.
4. beast T3-routes-shape: what the routes measure needs of a module like the third game's to read its routes before the pool is written (the ask says what was seen). Make the measure read a game whose fights are not won by damage if that is what stands in the way, or say exactly what the game's module must state.
5. A count of a kind on a floor (harness-HP.md, "Not built"): a map's rules may say how many stops of a kind an act holds (the third game wants three hard rooms a floor, reachable by more than one way), the generator places to meet it, and content.map-made fails rules whose counts cannot be met.
6. A route's later cost: the reference player's route planner scores a stop walked past that raises a flag a later fight reads (the third game's hard room left behind comes back at the gate), so that content.route-gain reads such a map rightly: on HP's check the planned route won 48% of Hard runs and a random one 72% on such a plan. Prove it on the fixture plan in yard/games/stub-map/content/plan.ts with fights that hurt.
7. The second game's two asks of the chassis's words (delve T5-chassis-words-r6, T5-moves-first-turn): a line that carries the first game's word for a closed lead into another game, a held piece's intent quoted whole before "does nothing now", and the moves line that marks no opener on a fight's first turn when the game's rule says a repeating foe opens on its first move. Words a player reads follow docs/yard/harness/WORDS.md; the first game's text digest does not move.
8. delve T3-lock-sandbox: inside a sandbox the worker lock counts every core of the machine (12 where 8 are given). Read the ask; fix what the lock counts.
9. From harness-HP-check.md: the routes measure's share of hands moves with the seed more than its interval says (63% and 24% at two seeds), and the partner search pads a route with a partner that adds nothing at about half of seeds. Fix each at its cause, with the test that shows it.
10. The third game's second mechanic round filed five more asks of the core and the lab while this unit was being written (beast T3-card-aim, T3-played-out, T3-plan-about, T3-map-rules, T3-routes-size: read each in full; T3-card-aim is item 3's target, T3-map-rules may already be answered by HP's fix of a kind that stands only on a row every path runs through: check and say; T3-played-out is a card that cannot be played twice in one turn where every card is free; T3-routes-size is a base of the arm's own size for the routes measure). Answer each, or say exactly why not. Its third round is running and may change what it asks: build what any game could use, not one game's rule.
Say exactly what the third game's T4 and A1 write to use items 1 to 6, with one worked example on a fixture.
${FIN}`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hr:build:shell', `${HEAD('b', 'yard/packages/shell (all of it), yard/harness/scaffold, yard/harness/checks/screen with its plants, yard/games/stub-frame and the fixture clients, docs/yard/harness/X5-shell.md')}

Your unit: HR-B, the shell and the client template. Notes file: yard/notes/harness-HR-b.notes.md. Report: yard/notes/harness-HR-b.md. In this order:
1. A row's scene on screen (harness-HP.md, "Not built"): the core plays a scene on reaching a row of the map and the text game says it, but the client template draws none and no check reads that a game's screen does. The template draws it (the shell's SceneWindow, HP-B's), a screen check fails a game whose content declares row scenes and whose screen never shows one, with a plant; shown on the map fixture in a real browser at 1024 by 768 and 1440 by 900.
2. What a route left behind, drawn (the owner's golden rule for a map, ${MAIN}/docs/yard/BRIEF.md 5.27: every path and every stop's kind seen ahead so a course can be planned): a stop walked past that left a flag a later fight reads is marked on the map as such, its count can stand in the run bar, and the later fight's stop shows what waits there, each from data the core already gives (a passed stop's been and kind, the run's flags); the game's skin may draw the mark its own way (the third game chalks an arrow). screen.map-shows-ahead reads it.
3. The template draws a relic choice, a prize's and a harder fight's, as buttons named TAKERELIC (harness-HP.md): draw them as what they are, with the thing's picture, name and what it does, taken or left, as the first game's reward page does in its own client (read it, read only: yard/packages/client).
4. A stage whose figures shrink in a small window while its words, cards and controls still fit (harness-HP-check.md, "Still not held"): a check that reads a figure's drawn height against the line the art check already holds for a composed screen's figure band, so a framed stage too small to read fails.
5. beast T3-hand-fan (read it in full in the asks file): a hand far larger than the fan holds today, up to fifteen cards, on the fight's screen at 1024 by 768, every card readable and reachable by pointer, keys and touch, the words-at-rest and overlap checks still true. The third game's hand rule may change in its third round; build what any game with a large hand could use.
6. The second game's and the third game's first play is a slice built on this template at T7: read harness/stages/T7.md and yard/notes/harness-X5.md "A game's T7, step by step", build the fixture's client from the template as a new game would, and fix whatever in the template a new game would have to work round (each with a test or a gfx frame). Say what you found.
${FIN} Also the shell's suites, pnpm gfx and pnpm gfx:input on the fixture games.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hr:build:runner', `${HEAD('c', 'yard/harness (all of it but checks/screen, checks/content, checks/balance, scaffold and the routes bands), DESIGN.md and the stage texts, yard/tools/play-server and what reads a recorded run')}

Your unit: HR-C, the runner. Notes file: yard/notes/harness-HR-c.notes.md. Report: yard/notes/harness-HR-c.md. In this order:
1. A job the session is told of. Since HO the runner starts a stage's job itself, detached (cmd/advance.ts startJobs, run/job-start.ts), and the session that runs advance hears nothing when it ends: it has to watch a process id by hand. Give it one command that waits for a game's running job and exits when the job's process has exited, printing the job's last lines and what to run next (the session runs it in the background and is told when it exits), have the launch line print it, and give the exact sentence for the session's instruction (${MAIN}/.claude/skills/yard/SKILL.md comes with the merge: edit it in your branch).
2. mechanic.scales reads only that a statement exists. The second game's T4 verifier made five breaks of what a scaling card says it grows with (${DELVE}/results/T4/r3/p0/verifier.md, breaks S01 to S05) and the gate caught one. The check reads that each statement agrees with the card's data: every card whose operation grows with a count states one, the count it states is the one its operation reads, and no card states a count it does not read. With plants for each.
3. The balance read (HP-C's; harness-HP-check.md, part 6): 606 words on the second game, three phrases a person stops on, and a tie cut silently at three. The owner reads by eye and wants few words: the first screen of it is at most a dozen short lines (how far, what did the work and its share, what was never taken, what was hidden, where it departs from the targets), the rest behind it; a tie says it was cut. Check it against his recorded runs (${MAIN}/yard/playtests/runlogs, read only).
4. L26 is bound to engine.promise-examples, which does not read what the row asks (deck manipulation used twice beats once): bind the row to what holds it, or say it is told.
5. The waiting checks, on from HP-C: pnpm yard ledger check counts the every-game rows waiting on checks not built. The third game reaches T4, T5, T7 and T8 next and the second game T4, T5, T7, T8 and then A1 to A3, G1 and G2. Nearest stage first, build as many as you can do rightly, each bound with a plant and shown passing or failing truly on the first game and a fixture; a check that cannot be right for every game stays told, with one line saying why.
6. Two things the session met at the last merges, to make impossible: a note written by pnpm yard note without --by, --mark or --held in a report's command list (say what the command defaults to and make a report's commands whole), and pnpm yard back refusing a maintainer's note with no word of what to do (it needs one of the owner's notes: say so in its refusal, with the owner's notes that bear on the stages named).
${FIN}`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B || C) ? await unit(() => step('hr:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HR-check.md; the unit's report yard/notes/harness-HR.md (its first screen for the owner in plain words: what a new game now gets that it did not; then each ask by id with one sentence that answers it in the words its answer will carry and the commit, each item built without an ask, what is not built, what each live game's lanes or client must change to use it, and the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice and each whole: every pnpm yard ask --answer and pnpm yard note line with all its flags, each on its own line starting with a dash and one backtick). Notes: yard/notes/hr-check.notes.md. Scratch: ${W}/yard-hr-scratch/check/. Builder A${A ? ` says: ${cut(A, 2400)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2400)}` : ' stopped: its items are not built; say so'}. Builder C${C ? ` says: ${cut(C, 2400)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hr-a): git fetch; merge origin/yard-hr-b, origin/yard-hr-c and origin/yard-trunk by hand, reading both sides (the ledger's rows above all; the trunk may by now hold unit HQ: read its report yard/notes/harness-HQ.md if so and keep both units' work); make the changes each left for you; pnpm typecheck, the four harness suites and pnpm yard ledger check at the merged head.
1. The third game's mechanic on a scratch game: a small module whose enemies stay at zero until a door shuts on them, removed caged several at a press, with a card that speaks to the module and carries its target: a whole fight in the text game, the trace gate's determinism on it, a save mid-fight resumed, each shipped player finishing, the fire census and the scales statement reading the card. The first two games' traces and text digests unchanged.
2. The routes measure on that scratch game (no damage wins its fights): does it read a planted route that needs its partners and a planted one that starts by itself?
3. The map: a count of three hard rooms a floor on 500 seeds of your own (always three, reachable by more than one way); counts that cannot be met fail content.map-made; the planner on the fixture plan whose hard rooms come back at the last fight: the planned route now beats a random one, and a flat map still fails the band.
4. In a real browser at both sizes on the map fixture: a row's scene drawn; a stop walked past marked, its count in the bar, what waits at the last fight shown; a relic taken and left; your own breaks (a declared scene never drawn, a mark missing, a framed stage with figures too small): each stopped by a check or you say it is not.
5. The second game's two word asks: read the lines in the text game on its lane's content (read only, on a scratch copy).
6. The job: on a scratch run, the wait command exits when the job does, prints what to run next, and a job that dies with no result says so. mechanic.scales: your own five breaks of a scaling card's statement, each caught. The balance read on the owner's recorded runs of the second game: a dozen lines or fewer on its first screen, each true against the record (check three by hand).
7. The new checks: each one's plant fails it; any that would stop a stage a live game has already passed (say which and whether that is right).
8. The first game: text digest, the trace gate, pnpm game at 2 workers.
9. The live games, read only (${BEAST}, ${DELVE}): which briefs of their next stages change, and what the session must do by hand at the merge, if anything.
Push yard-hr-a. Say plainly which asks are answered, which are not, and what is still not held for a new game.`, { phase: 'Check', schema: S({ merged: STR, mechanic: ARR, routes: ARR, map: ARR, browser: ARR, words: ARR, runner: ARR, new_checks: ARR, first_game: STR, live_games: ARR, answered: ARR, not_answered: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, C, check })
