export const meta = {
  name: 'yard-harness-hq',
  description: "YARD harness unit HQ: a check that finds one ability far stronger than a game's others (the owner on Drive Home), for every game and before a person plays: three measures prototyped side by side on the games as they stand, one built as a tool, a band and a gate, then an independent check with its own plants",
  phases: [
    { title: 'Probe', detail: 'three measures prototyped side by side on four cases' },
    { title: 'Build', detail: 'the measure, the band, the check, its stages and jobs' },
    { title: 'Check', detail: 'independent: own plants, the three games, the merge' },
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


// ---- yard-86: HQ, in the worktree yard-hq (branch yard-hq, cut from the trunk at b5d9d7b58)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const DELVE = `${TRUNK}/yard/runs/delve`
const WT = `${W}/yard-hq`
const SCR = `${W}/yard-hq-scratch`

const HEAD = (seat) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"). The owner played the second game's slice (delve, a block world) and found its starter's scaling card, Drive Home, did nearly everything: "that guy just kind of scales by itself. This feels a little bit like it's solved... It just kind of happens. You just put it at the end. That's all the strategic decision-making and then press this button to kick ass" (${MAIN}/docs/yard/BRIEF.md 5.24, read it whole with 5.9 to 5.11 and 5.23). Today, 2026-12-10, he asked: "So a better request might be: do we not have a harness check that would detect for something like drive home that's just much more powerful than the other abilities?" The true answer is: not one that would have caught it. What exists (read each): the routes measure pnpm discover:routes (yard/packages/discover) and the bands bold.spike-proved, bold.routes (stages A3, A6) and bold.one-route (A6, F3) in yard/harness/checks/bold with their lines in yard/harness/targets.ts (routes.*). They were built after he complained, and they leave four holes. (1) They read only scalers, effects that grow with a count the game keeps: a card that is simply far stronger than the rest is read by nothing. (2) They gate at the pool stage A3 and later, and he first plays at the slice (T7, after the fights are sized at T5): nothing before his first play reads it. (3) bold.one-route excuses a route the starter carries ("a route the starter itself carries rides every deck"), which is exactly Drive Home's case. (4) Nothing reads how much of the strongest player's work one card does: the stages measured Drive Home at 65% of the health the strongest player took off foes as built and 61% after the mechanic's fourth round (${DELVE}/results/T3/r4/p0/referee.md, read it whole: its tables are the best evidence there is), reported it as an open item, and no gate failed. This unit builds the check he asks for, for every game: the row is LN70 in ${DELVE}/late-notes.md and the every-game ledger row that names content.one-ability-far-stronger-census (yard/harness/ledger/rows.json), told meanwhile to T5, A3, A6 and F3.

What he wants from a game, which the check must serve and never fight (BRIEF 5.10, 5.11, 5.24; the ledger's rows on bold play): the player should feel he is breaking the game a little, by more than one way, and each way must be arranged, never free; the best option is not cut down for variety's sake; the answer to a card that is too strong is to make it need arranging or to raise its rivals, never a cap. So the check must fail a card that does most of the work with nothing arranged, and must pass a card that is the height of a deck built round it, however strong. A check that fails every strong card, or that a pinnacle deck's centrepiece fails, is wrong. He will not playtest for defects (5.9): what the check passes must really be right, and what it fails must be shown with the number, the card, the next strongest, and a fix in plain words.

Where: the git worktree ${WT} (branch yard-hq, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Your seat: ${seat}. Another harness unit, HP, is working now in ${W}/yard-hp-a, -b and -c on yard/packages/core, protocol, sim, players, discover, shell, the routes bands, yard/harness/checks/content and most of yard/harness: never write in those worktrees, put what you build in new files where you can, and keep edits to files that exist (targets.ts, a stage's job list, the ledger's rows) small and at one place, since the two units' branches meet on the trunk. Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live runs and lanes: read only; stages are working there now), and never edit yard/games/delve, yard/games/beast, yard/games/four-dollars, yard/runs or yard/packages/client. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation. The machine is shared and loaded, with 30 GB of disk free: every simulation holds its slots of the worker lock as the harness's own jobs do (read how yard/harness/run and the sim tools take it), at most 2 workers, and a timeout under load is not a failure of the code. Never stop a process you did not start, and never by pattern. Scratch files and scratch copies of games go under ${SCR}/ in your seat's folder (it exists; outside every checkout), never /tmp. Dev seeds to find a number and confirm seeds, never used to find it, to confirm it; no frozen seed. Every number you report carries its interval and the seeds it was read on. The repository is public: no key or token and no path that names an account in anything you write. No comment and no string a player reads holds workshop words. Append progress to your notes file as you go and continue from it if it exists. Silence from a long run is not a hang.`

const CASES = `The four cases every measure is read on, each on a scratch copy:
(a) The second game as the owner played it: yard/games/delve at the commit before the mechanic's fourth round was built (Drive Home's operation was then named follow and paid for every card that fired before it; find the commit with git log on yard/games/delve/mechanics, and say which). The right answer is: Drive Home fails, loudly, on the starter alone and on drafted decks.
(b) The second game with the fourth round built (the trunk's yard/games/delve now, or the lane ${W}/yard-trunk-lanes/gameplay read only): Drive Home counts things standing, 1, 3, 6 and 10 times its size. The referee read it at about 61% of the strongest player's damage. Say what your measure reads, and whether that is a card that needs arranging or one that still happens by itself.
(c) The first game, yard/games/four-dollars (its pool is yard/packages/content-noir), which the owner has played many times and tuned by hand: its strongest cards are ones he accepted. The right answer is a pass, or a fail you can defend to him card by card.
(d) The fixture game (yard/games/stub, and stub-map) with your own plants: one card far too strong with nothing arranged (must fail); one card that is the height of a deck built round three partners and worthless without them (must pass); a pool where every card is equally strong (must pass); a pool with two such heights (must pass).
For each case: what the measure printed, in a table; how long it took in thread-hours; how much the reading moves between two pools of seeds; and the earliest stage of the graph at which a new game has enough built for it to run (the fights are sized at T5 on the starter and a draft pack; the pool is written at A3).`

const PROBE_SCHEMA = S({ measure: STR, cases: ARR, cost: STR, noise: STR, earliest_stage: STR, false_alarms: ARR, misses: ARR, line_proposed: STR, verdict: STR, files: ARR })

phase('Probe')
const hqProbes = await parallel([
  () => unit(() => step('hq:probe:share', `${HEAD('probe-share; scratch ' + SCR + '/share/; notes ' + SCR + '/share/notes.md; you change nothing in the worktree: your prototype and its results stay in scratch')}

Your measure, prototyped and read, not argued: THE SHARE OF THE WORK. Over the strongest shipped player's fights and whole runs on Hard (yard/packages/players, yard/packages/sim: read how a run records what each card did, and add the least recording a prototype needs in your scratch copy), how much of what wins fights each card or ability does: the health taken off foes by source, and say what the like is for a card whose work is not damage (block that saved health, cards drawn, a status laid), since a guard card can be the one that is too strong. Then the shape that marks a card as far stronger than the rest: its share against the next card's, against its share of the deck's cards and of the plays made, and whether the share holds across decks that did not build for it (the starter alone, random drafts) or only in decks built round it. Say what a deck's centrepiece looks like in this measure and what a free ride looks like, and where the line between them falls on the cases.
${CASES}
Return what the measure is in two sentences, its table on each case, its cost, its noise, the earliest stage, each false alarm and each miss you found, the line you would set and what it is anchored to (the first game's accepted pool, and docs/yard/research/reference-spikes.md if the reference game's data says anything of one card's share), and your verdict on whether this measure alone answers the owner.`, { phase: 'Probe', schema: PROBE_SCHEMA })),

  () => unit(() => step('hq:probe:lift', `${HEAD('probe-lift; scratch ' + SCR + '/lift/; notes ' + SCR + '/lift/notes.md; you change nothing in the worktree: your prototype and its results stay in scratch')}

Your measure, prototyped and read, not argued: THE LIFT OF EACH CARD. For every card and ability of a pool, the starter's own included, play the strongest shipped player on Hard with the card as it is and with it swapped for a plain card of its cost and kind (say what plain means for each kind, from the pool's own median), and read the fall: in fights won, in turns to win, in health kept, in acts cleared. Two readings a card: its lift in the decks that hold it with nothing arranged (the starter, random drafts) and its lift in the best deck found for it (the lab, yard/packages/discover, searches partners: read it). A card far stronger than the rest shows as a lift many times the pool's median with nothing arranged; a centrepiece shows as a small lift alone and a great one with its partners. Budget: every card times many runs is dear, so find the cheapest honest design (fights before whole runs, paired seeds, a screen that drops plainly ordinary cards early) and say what it costs for a pool of 80 cards.
${CASES}
Return what the measure is in two sentences, its table on each case, its cost, its noise, the earliest stage, each false alarm and each miss you found, the line you would set and what it is anchored to, and your verdict on whether this measure alone answers the owner.`, { phase: 'Probe', schema: PROBE_SCHEMA })),

  () => unit(() => step('hq:probe:choice', `${HEAD('probe-choice; scratch ' + SCR + '/choice/; notes ' + SCR + '/choice/notes.md; you change nothing in the worktree: your prototype and its results stay in scratch')}

Your measure, prototyped and read, not argued: WHAT THE CARD ASKS OF THE PLAYER. The owner's words are about a decision that is not one: "You just put it at the end. That's all the strategic decision-making." Three readings, all from play of the shipped players: (1) how much better the strongest player does with the card than the careless and random players do with the same card in the same deck (a card that pays the same whoever holds it asks nothing; a card that pays the planner many times over asks a plan); (2) its worth by cost against the pool's own curve at its tier, as a distance from that curve in the pool's own spread, for every card and not only scalers (the routes measure's alone, among filler and with partners, widened to any card: read packages/discover/src and the routes result); (3) how often the strongest player takes it when offered and plays it when held, against the rest of the pool, since a card always taken and always played is a choice already made. Say which of the three separates a free ride from a centrepiece on the cases, and which only restates that a card is good.
${CASES}
Return what the measure is in two sentences, its table on each case, its cost, its noise, the earliest stage, each false alarm and each miss you found, the line you would set and what it is anchored to, and your verdict on whether this measure alone answers the owner.`, { phase: 'Probe', schema: PROBE_SCHEMA })),
])
const [P1, P2, P3] = hqProbes

phase('Build')
const built = (P1 || P2 || P3) ? await unit(() => step('hq:build', `${HEAD('the builder; notes yard/notes/harness-HQ.notes.md; report yard/notes/harness-HQ-build.md; scratch ' + SCR + '/build/; commit as you go with paths named and push (git push -u origin yard-hq)')}

Three probes each prototyped one measure on the same four cases; their scratch folders are ${SCR}/share, ${SCR}/lift and ${SCR}/choice (prototype code, results, notes: read them, and rerun what you build on). The share of the work${P1 ? `: ${cut(P1, 3000)}` : ' stopped with no result'}. The lift of each card${P2 ? `: ${cut(P2, 3000)}` : ' stopped with no result'}. What the card asks of the player${P3 ? `: ${cut(P3, 3000)}` : ' stopped with no result'}.

Build the check, in this order:
1. Decide, and write down with what you set aside and why (DESIGN.md, where the routes measure is described): which reading or readings make the verdict. Judge by the four cases, not by taste: the owner's Drive Home must fail; a centrepiece must pass; the first game must pass or fail defensibly; the verdict must hold between two pools of seeds; and it must be cheap enough to run before his first play. Two readings that must agree are better than one only if each catches a case the other misses: say which.
2. The measure as a tool of the harness that any game runs with no code of its own (a command beside the sim's and the lab's others; its result a file the check reads, stamped as the routes result is, stale when the pool or the engine changes). It reads every card and ability, the starter's included, with no card excused for being in the starter. A game's mechanic module that hides what a card does from the measure is a fault, not a pass.
3. The line, in yard/harness/targets.ts with its source said truly: anchored on the first game's accepted pool and on what the reference research holds, marked proposed where the owner has given no number, with the number printed on every stop page so he can move it. The fix a fault prints is in the owner's terms: make the card need arranging or raise its rivals; never a cap.
4. The check, bound to the ledger's row for LN70 (rename the census it waits on to the check's own id and bind it, as HO's intake does), with plants that fail it: a far-too-strong card with nothing arranged; the same card hidden in the starter; and plants that must pass: a centrepiece with its partners, a flat pool. Gate it where it first can be right before a person plays (T5 if the starter and the draft pack are enough, and say what it reads there), and at A3, A6 and F3; the stage's job runs the measure so the result is there when the gate reads (read how a stage's job is listed: harness/run, the stage texts). Show bold.one-route's excuse for a route the starter carries beside your check and say whether it should stay.
5. The stage texts: one line where a seat must act on a fault (T5's fixer, A3), within each text's 500 words; the brief prints what the check reads (Check.needs).
6. What it reads today, read only on scratch copies, in a table for the owner: the second game as he played it, the second game now, the first game, and the third game if it has cards yet (yard/games/beast). For the second game now, say plainly whether Drive Home still fails and what would make it pass.
Finish: git fetch and merge origin/yard-trunk; pnpm typecheck clean; the suites of what you touched; node_modules/.bin/vitest run --config harness/test/vitest.config.ts, --config harness/brief/test/vitest.config.ts, --config harness/checks/story/test/vitest.config.ts, --config harness/test/dryrun/vitest.config.ts (about eight minutes); pnpm yard ledger check ok; the first game's text digest and trace gate unchanged; pnpm game for the first game and the stub at 2 workers. Push.`, { phase: 'Build', schema: S({ decided: STR, set_aside: ARR, tool: STR, line: STR, check: STR, stages: ARR, reads_today: ARR, plants: ARR, not_built: ARR, open: ARR, commit: STR }) })) : null

phase('Check')
const check = built ? await unit(() => step('hq:check', `${HEAD('the independent checker; you built none of this and you fix only small defects, each with a test; notes yard/notes/hq-check.notes.md; scratch ' + SCR + '/check/')}

The builder says: ${cut(built, 3500)}. Its report is yard/notes/harness-HQ-build.md. Reports you write: yard/notes/harness-HQ-check.md, and the unit's report yard/notes/harness-HQ.md, whose first screen is for the owner in plain words and few numbers: the answer to his question (what the harness had, why it did not catch Drive Home, what it has now), a table of what the new check reads of each game today, the line and how he moves it; then for the maintainer what each live game's next stages meet, what is not built, and the exact commands to run on the trunk after the merge, in order, each safe to run twice.
1. Your own plants, not the builder's, on scratch copies of the fixture: a card that does most of the work with nothing arranged; the same in the starter; the same split over two copies; a far-too-strong guard card whose work is not damage; a far-too-strong card that costs nothing; a centrepiece that needs three partners; two centrepieces; a flat pool; a pool of five cards. For each: the verdict, and whether it is right.
2. The owner's case: the second game at the commit he played (the builder says which; check it is the right one by reading Drive Home's rule there), on confirm seeds the builder did not use. Does it fail, on the starter alone, with a message he would understand? Then the second game now: is the reading the builder's, and is its verdict defensible against the referee's tables (${DELVE}/results/T3/r4/p0/referee.md)?
3. The first game: the verdict, card by card where anything fails; if a card he has accepted fails, the line is wrong or the card is: say which and why.
4. Twice on two pools of seeds: does any verdict turn? Twenty seeds of the tool's own randomness on the fixture: one verdict.
5. Hidden work: a mechanic module whose card does its work where the measure cannot see it. Is it a fault?
6. The gate's place: on a scratch run of the fixture, the stage's job runs the measure and the gate reads it at the first stage the builder names and at A3; a stale result fails as stale; the cost in thread-hours beside the stage's other jobs.
7. The four harness suites, typecheck, the ledger check, the first game's text digest and trace gate, pnpm game for the first game and the stub at 2 workers.
8. The live games, read only (${TRUNK}/yard/runs/delve, ${TRUNK}/yard/runs/beast): which stage of each meets the new gate next, whether it will fail there today and whether that is right.
Fetch and merge origin/yard-trunk again at the end and push yard-hq. Say plainly whether the owner's question is now answered yes.`, { phase: 'Check', schema: S({ plants: ARR, owner_case: ARR, first_game: STR, seeds: STR, hidden: STR, gate: ARR, suites: STR, live_games: ARR, defects: ARR, maintainer_runs: ARR, not_held: ARR, verdict: STR, commit: STR }) })) : null

return finish({ P1, P2, P3, built, check })
