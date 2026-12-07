export const meta = {
  name: 'yard-trunk-b-and-variants',
  description: 'YARD: the second half of the one trunk (the bold Act 1 retune with loose and extra loose joins the client, the lab and the harness), the client changes the retune asks for, and loose and extra loose selectable in the browser with every run recorded; then an independent check and its fixes',
  phases: [
    { title: 'Join', detail: 'merge the gameplay retune; schema 12; loops green' },
    { title: 'Client', detail: 'the tuning choice in the browser, the retune\'s client asks' },
    { title: 'Check', detail: 'independent, by reading and by playing both tunings' },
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


// ---- yard-34: trunk part B (yard-core2 joins) in its own worktree, then the client asks and V1
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const J = `${W}/yard-join`
const D = `${J}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders; its first game is Four Dollars (film noir). The owner played it on Hard and said (2026-12-06, ${J}/docs/yard/BRIEF.md 5.10 and 5.11, binding; read 5.10 to 5.15): "this is all built very conservatively ... there's nothing that feels like it's going to absolutely pop off", asked for it bolder, and: "make it loose ... additionally go and make it extra loose. And let me play both the loose and the extra loose ones." A retune built exactly that on the gameplay branch yard-core2 (new Act 1 cards and spikes, summon counts, enemy growth, named tunings loose and extra loose; notes in ${W}/yard-core2/yard/notes: tune-cards.notes.md, tune-extra-loose.notes.md, act1-tuned.notes.md, gameplay-client-asks.md, break-*.md). It has never been in a browser. This work puts it there: the owner's next sitting is with these two builds.

Where: the git worktree ${J} (branch yard-join, created from the trunk branch yard-trunk, which holds the client with three acts, the scry panel, rarity marks, enemy patterns, resizing, run recording, the strategy lab, the wiki, and the harness's first units under yard/harness; run commands from ${J}/yard; run pnpm install first if node_modules is missing). Work only there. Commit as you go, adding paths by name, and push the branch (git push -u origin yard-join). Never run git stash, reset --hard, clean or rebase. Never write in ${W}/yard-core2 or ${W}/yard-trunk (other agents are building harness units in yard-trunk right now; their work joins yours at the end). Sims and loops at 4 workers at most. The repository is public: no hostnames, addresses, keys or account names. Every real defect gets a regression test; the owner's asks are marked in code with a dated comment, never in player text. The owner reads by eye: few words, symbols and numbers, tooltips for the rest; read ${J}/docs/design/brand.md before writing words a player sees. The two loops: rules in pnpm game (the trace gate, node packages/sim/bin/trace.ts, re-recorded with --write only when a rule changed, saying why), screens in pnpm gfx and pnpm gfx:input with YARD_ART_OUT=${ART} and the port your task names. Close every browser and server you start. If ${J}/yard/notes/owner-late-notes.md or ${W}/yard-trunk/yard/notes/owner-late-notes.md exists, read it before you start and before you finish; it outranks this brief.`

const run = async () => {
  phase('Join')
  const join = await step('trunk:merge-b', `${HEAD}

Your task: join the gameplay retune to the trunk. Notes file: ${J}/yard/notes/trunk.notes.md (it records the first half; append).

1. Confirm the start is green (pnpm game). Then merge the branch yard-core2 at its head (say which commit). The trunk already holds that branch up to 2562539f, so the conflicts come from its commits since: the bold card set, statuses (rule 76 Exposed kept through the first drop), summons, enemy sizes, named tunings (core tunings.ts, Game.tunings, RunState.tuning, gameForRun, the sims' --tuning), the turn record, leaf and policy refits. Read both sides of every conflict; never take a file whole from one side unread. Where both sides changed a rule the newer owner instruction wins: the trunk's scry (one panel, stacking, a short pile shuffles; rules 85 to 90) is the scry; the retune's cards, enemies and numbers are the cards, enemies and numbers; the trunk's just-in mark and its client stay.
1b. The retune only ever held Act 1; the trunk holds three acts. Its tests now read Acts 2 and 3 for the first time (the summons counts in content-noir/test/summons.test.ts; lints that run on every act). ${W}/yard-core2/yard/notes/acts-growth-targets.md lists, item by item, what Acts 2 and 3 need: do every item a test demands (one call brings one person; the caps), with the owner's words in a dated comment, and list the rest (enemy growth by act for the bold decks) in the notes for the whole-run tune that follows; do not tune Acts 2 and 3 here. Extra loose names Act 1 content only: say so in the notes.
2. The save schema: the trunk is at 11 and the retune moved to 11 for a different shape (rule 76's exposedFresh), so the joined trunk is 12, with every fixture moved.
3. The strategy lab (packages/discover) and the anchor game (packages/content-anchor: the owner's well-tuned build, frozen; its content must stay byte-identical and its tests green; it plays under the joined engine, so name any engine change that moves it) must still pass their tests. The harness's yard ledger check stays green. The wiki's player text follows the joined rules and cards (the wiki states loose's numbers; say so where a tuning differs only if the wiki already has a place for it).
4. Loops: pnpm game green; trace re-recorded for loose and for extra loose; pnpm game:frames for both tunings; pnpm wiki:build clean; the manual under its 12,000-word cap by tightening, never by dropping a rule; pnpm gfx and pnpm gfx:input green on port 4881 (frames re-recorded where the screens legitimately changed, each change looked at).
5. git rev-list shows no commit of yard-core2 unreachable from yard-join. List in the notes what the client now needs (from gameplay-client-asks.md and the first half's list in trunk.notes.md), each as done by the merge, or still to do.`,
    { phase: 'Join', model: 'opus', schema: S({ merged: STR, conflicts: ARR, schema: STR, anchor: STR, loops: STR, client_todo: ARR, open: ARR, commit: STR }) })

  phase('Client')
  const client = await step('trunk:client-b', `${HEAD}

Your task: the client side of the retune, and both tunings in the browser (BUILD.md unit V1 in ${D}/BUILD.md section 3; read it and DESIGN.md 5.6). Notes file: ${J}/yard/notes/variants.notes.md.

The merger says: ${cut(join.merged, 600)}; schema ${cut(join.schema, 300)}; still to do in the client: ${cut(join.client_todo, 3500)}; open: ${cut(join.open, 1200)}.

1. The choice. A new run chooses its tuning beside Regular and Hard, from the game's own list (name, title, one sentence), loose first; the address can preselect it (?variant=extra-loose); Play again keeps it; the run bar and the page title show a non-default tuning and the build's commit; a save names its tuning and loads under no other (the engine's content hash already differs: show the player a plain sentence, not a crash); the run log's header records it and pnpm sim:runlog replays a recorded run under it to the same final hash. BUILD.md V1 asks for a variant to be a file of overrides read into the same structure as a named tuning, with the override helpers in core: build that on what the retune made (do not fork it), and keep one word in front of the player (the retune's titles).
2. The retune's client asks, each done or given a reason: Rest's sign reads BoardView.restHeals; the Exposed chip's fresh mark; rarity read from the card face; the six new cards (airtight_case, dead_to_rights, method, on_the_payroll, rub_salt_in, throw_the_book) have no painting: give each the game's drawn stand-in for a missing card picture and list them for the art run (generate no image); optional steps' reward parts drawn on the band; the Act 1 boss heal on the reward screen; anything else the notes list.
3. The play copy: tools/play-server lists every tuning of the game on its page, each marked "draft, not measured", and records each run with its tuning; logs go where the server is told.
4. Tests as V1's check words them (client tests for the address, the title and the refused save; a recorded run replays), gfx:input specs for choosing a tuning by mouse and by touch at 1440x900 and 1024x768, and frames for the new-run screen. pnpm game, pnpm gfx and pnpm gfx:input green on port 4882. Then play it yourself in a browser on a build with the real art: one run on each tuning through its first fight and first reward, read back from its log with pnpm sim:runlog. Screenshots to ${J}/yard/packages/client/shots/variants/.`,
    { phase: 'Client', model: 'opus', schema: S({ built: ARR, asks: ARR, art_needed: ARR, tests: STR, played: STR, open: ARR, commit: STR }) })

  phase('Check')
  const check = await step('trunk:check-b', `${HEAD}

Your task: an independent check, as the owner would meet it. You fix nothing beyond a one-line slip; you report. Report: ${J}/yard/notes/trunk-check-b.md (commit it by name, push).

The merger: ${cut(join.merged, 500)}; conflicts ${cut(join.conflicts, 2500)}; anchor ${cut(join.anchor, 500)}; loops ${cut(join.loops, 500)}. The client builder: built ${cut(client.built, 2000)}; asks ${cut(client.asks, 1500)}; played ${cut(client.played, 600)}; open ${cut(client.open, 800)}.

(a) For each conflicted file read the result against both parents and say whether anything either side added is missing or doubled (rules, tests, exports, cards, enemies, observation fields). Tests deleted or skipped by these commits, each with its reason or flagged. (b) Every card's text is its mechanic under both tunings: for each card extra loose changes, the printed face in the client and the text game shows extra loose's number, and the engine does that number (pick ten at random and play them in the text game; the retune's tunings test covers the rest: read it). (c) The owner's standing asks still hold on the joined build, by test and by eye: the one-panel stacking scry, staged cards survive a scry, rarity by frame, every enemy's pattern on hover and in the wiki, the just-in mark, graceful resizing, look-before-you-spend on days off, right-click shows the upgraded face (and under extra loose it shows extra loose's upgrade). (d) Build the client with the real art, serve it with the play server on port 4883, and play in a browser at 1440x900: one run on each tuning to the end of Act 1 or death on Hard, choosing the tuning on the new-run screen, then confirm each run was recorded with its tuning and replays. Say what each tuning felt like to play against what the retune's notes claim (the spikes arrive, the numbers on screen match). (e) Rerun pnpm game, pnpm gfx and pnpm gfx:input on port 4883. List defects worst first with file and line; separately, anything a player would trip on that is not a defect.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, defects: ARR, trips: ARR, lost: ARR, loops: STR, commit: STR }) })

  if (!check.defects.length && !check.lost.length) return { join, client, check, fix: null }
  const fix = await step('trunk:fix-b', `${HEAD}

Your task: fix what the independent check found. Notes file: ${J}/yard/notes/trunk.notes.md.

The check: ${cut(check.report, 2500)}; defects ${cut(check.defects, 6000)}; lost ${cut(check.lost, 1500)}; a player would trip on ${cut(check.trips, 2000)}.

Fix each defect at its cause with a regression test. Fix the trips that are small; list the rest. Rerun pnpm game, pnpm gfx and pnpm gfx:input on port 4881; commit by named paths; push. Say what you left and why.`,
    { phase: 'Check', model: 'opus', schema: S({ fixed: ARR, left: ARR, loops: STR, commit: STR }) })
  return { join, client, check, fix }
}

const result = await unit(run)
return finish({ result })
