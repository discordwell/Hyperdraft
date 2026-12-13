export const meta = {
  name: 'yard-combo-block-world',
  description: "Join block world's two lines of work, Codex's branch and the harness's trunk, into one game that keeps the better of each: both lines read and every collision listed; each choice decided before anything is merged; the merge made and tested; an independent checker who plays it in a browser and looks for anything either line lost; the findings mended and a page written for the owner",
  phases: [
    { title: 'Map', detail: "Codex's line read commit by commit; the trunk's changes in the same places and a trial merge" },
    { title: 'Decide', detail: 'what the joined game keeps at every collision, with reasons' },
    { title: 'Join', detail: 'the merge, the work a textual merge does not do, the suites, block world in a browser' },
    { title: 'Check', detail: 'independent: nothing of either line lost, block world played whole, the other games open', model: 'opus' },
    { title: 'Mend', detail: "the checker's findings fixed and the owner's page written" },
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

const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const WT = `${W}/yard-combo`
const SCR = `${W}/yard-combo-scratch`
const TRUNK = `${W}/yard-trunk`
const MAIN = `${W}/big-fluffy-claude-going-64a80661`
const CODEX = 'hyperdraft-yard-design-64a80661'
const BASE = '1a541e848'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const HEAD = (seat) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders (yard/ in this repository). Its second game is block world ("The King Below", id delve: you lay cards as Works on a course of blocks; a forge raises cards between fights). Two lines of work on it have parted, and the owner wants them joined into one game that keeps the better of each and plays whole. His words, 2026-12-13: "Yeah you should combo the Blockworld Codex's stuff. You should combine that work with your work. Take the best of both and make sure that it all plays together nicely."

The two lines, which parted at commit ${BASE}:
- CODEX'S LINE is the local branch ${CODEX} (head a79c75b48; it is checked out in ${MAIN}, which is another program's live checkout: read it there or through git, and never write, commit, stash or check out anything in it). The owner had Codex make these changes directly, so each one is something he asked for: block world, the Beast and Her Mark staged in animated 3D with 3D casts and shelf covers; The King Below's story interruptions taken out and saved runs kept; card drops that must be deliberate, across the shell; the front door, the shelf and the wikis simplified; a fifth game, Mothlight; and release pins (yard/games/<id>/release.json) that name the builds the public shelf serves. 443 files since the parting.
- THE HARNESS'S LINE is the branch yard-trunk (checked out in ${TRUNK}: read only). Since the parting it gave block world its map of branching paths, the run's money on the top bar, its sound and music and a credits page, its pilot and rules stages, and many shell fixes (the card fit, tooltips, a kept card); it tuned Her Mark and merged that; it rebuilt the Beast's mechanic as a cage; and it started two more games (last-train, only-skating). About 300 commits.
What went wrong for the owner: he played Codex's line and could not see his money anywhere, because the bar that shows it is on the harness's line only (docs/yard/BRIEF.md section 5.40 and 5.41 on the trunk: read both).

Your seat: ${seat}.

Where you work: the git worktree ${WT} (branch yard-combo, cut from the trunk's head; its yard/ folder has pnpm installed; block world's pictures are checked out under art-runs/yard-delve/final/voxel). Scratch files go under ${SCR}/<your seat>/ (outside every checkout), never /tmp. Keep a notes file there, append to it as you go, and continue from it if it exists.

Rules that bind every seat:
- Never write under ${MAIN}, ${TRUNK}, ${W}/yard-trunk-lanes, ${W}/yard-hw-a, ${W}/yard-hw-b, ${W}/yard-hw-c, ${W}/yard-moth-pool, ${W}/hd-bots, ${W}/hd-w3 or ${W}/hd-front. Never cd to /Users/discordwell/Projects/HYPERDRAFT.
- Never run git stash, git reset --hard, git clean or git rebase. Never stop a process you did not start, and never by pattern. Close every process you start. Servers already run on ports 4832 to 4926, 5273 and 8130: use others.
- No release pin moves: every yard/games/<id>/release.json ends as Codex's line has it, byte for byte, and where the trunk has none, as Codex's line has it. Nothing is deployed. Nothing is pushed but the branch yard-combo.
- No image generation, and no change to a picture file. No codex or sr login or logout, and never restart the local router.
- The machine is shared with six long runs: at most 2 workers, one browser at a time, and a test that times out under load is run again alone before it is called a failure.
- Every real defect gets a regression test that fails without its fix. Words a player reads follow docs/yard/harness/WORDS.md. The repository is public: no key or token in anything you write.
- Git LFS: set GIT_LFS_SKIP_SMUDGE=1 for every git command that checks files out, so no picture set is downloaded by accident; a picture you need is fetched by name with git lfs pull --include.
- Say what is true now, with the command and its output; a guess is labelled a guess.`

phase('Map')
const MAPPED = S({ report: STR, areas: { type: 'array', items: S({ area: STR, what: STR, why: STR, files: STR }) }, risks: ARR })
const maps = await parallel([
  () => unit(() => step('combo:map:codex', `${HEAD('the reader of Codex\'s line. You change no tracked file but your report')}
Read every commit of ${CODEX} since ${BASE} (git log --first-parent and each commit's diff; 156 commits, many of them merges of the harness's line of that day, which are not Codex's own: tell them apart). Write ${WT}/yard/notes/combo-codex.md: one row per change Codex made, grouped by area (the shell; block world's game and client; Her Mark; the Beast; Mothlight; the front door, shelf and wikis under frontend/ and yard/packages/wiki; the sim, core and players; the build scripts, Makefile and lock file; the release pins; docs), each with what it does for a player or a builder, why (the commit's own words, and what in the diff shows it), the files, and anything it took out that the harness's line still uses. For block world, play its line once to see it: build its client from a scratch copy of the branch (git worktree add --detach under ${SCR}, GIT_LFS_SKIP_SMUDGE=1, sparse to yard and block world's pictures, pnpm install, then pnpm yard play --game delve --build --port <free>), open it in a real browser, start a run and reach the second fight, and write what a player sees that the harness's line does not have, and what is missing (the money on the bar, the map, sound). Remove that scratch worktree when done. Commit your report on yard-combo naming its path, and push.
Return the report's path, the areas, and the risks of joining that you saw.`, { phase: 'Map', schema: MAPPED })),
  () => unit(() => step('combo:map:trunk', `${HEAD('the reader of the harness\'s line and of where the two collide. You change no tracked file but your report')}
1. Read what yard-trunk changed since ${BASE} in every file or folder that ${CODEX} also changed since ${BASE} (git diff --name-only ${BASE} ${CODEX} gives Codex's files; for each, git log ${BASE}..yard-trunk -- <path>), and in block world's game, client, audio and tests whether Codex touched them or not. Write ${WT}/yard/notes/combo-trunk.md: one row per change of the harness's line in those places, with what it does for a player or a builder, the stage or harness unit that made it and the check or test that holds it.
2. A trial of the join, to list where the lines collide: in a scratch worktree under ${SCR} (detached at yard-trunk, GIT_LFS_SKIP_SMUDGE=1), run git merge --no-commit --no-ff ${CODEX} and list every conflicted path with a line on what each side did there; then the files both changed that git joined without a conflict, where the join may still be wrong (a function one side renamed and the other calls; a test that pins a number the other moved; the lock file; a registry or an index both added a line to). git merge --abort and remove that worktree.
3. Block world's pool stage is at work on a third line: the branch yard/delve/A3 in ${W}/yard-trunk-lanes/gameplay (read only). List the files it changed against yard-trunk that Codex's line also changed, so the join can be made in a way that stage can take.
Commit your report on yard-combo naming its path, and push.
Return the report's path, the areas (each collision as an area: what each side did), and the risks.`, { phase: 'Map', schema: MAPPED })),
])
const [codexMap, trunkMap] = maps

phase('Decide')
const PLAN = S({ plan: STR, decisions: { type: 'array', items: S({ where: STR, keep: STR, why: STR, cost: STR }) }, for_owner: ARR, order: ARR })
const plan = await unit(() => step('combo:decide', `${HEAD('the one who decides, before anything is merged. You change no tracked file but the plan')}
The reader of Codex's line returned: ${cut(codexMap, 5000)}
The reader of the harness's line and the collisions returned: ${cut(trunkMap, 5000)}
Read both reports whole (${WT}/yard/notes/combo-codex.md and combo-trunk.md), then open the code wherever a row is not plain. Write ${WT}/yard/notes/combo-plan.md: for every collision and every place one line took out what the other uses, what the joined game keeps, in one sentence, with the reason and what it costs. How to choose:
- A change the owner asked Codex for stands (3D staging, the story's interruptions out, saved runs kept, deliberate drops, the simpler front door and wikis, the release pins). Where it took something out by the way that he did not ask to lose (the money on the bar is the known one), the joined game has both.
- A fix or a feature of the harness's line that a check or a test holds stands (the map with its paths and stop kinds seen ahead, the bar's money, sound and credits, the card fit, tooltips), drawn inside Codex's staging where both touch one page.
- Where both lines made the same kind of thing two ways, keep the one a player is better served by and say what you looked at to tell; where you cannot tell without the owner, keep Codex's (it is the later word of his) and list it for him.
- Her Mark's recorded trace and text digest (packages/sim/test/trace, test/text) are the harness's and must not move by the join unless a rule Codex changed moves them; say which, if any.
- The Beast's game on the trunk is its new mechanic, the cage; Codex's 3D work was made on the older pen. Say what of Codex's Beast work the cage can carry (the stage, the cast, the cover) and what is left for the Beast's own picture stage, which the owner has said is to be redone in 3D.
- Mothlight comes into the trunk as Codex's line has it. A branch that widens its card pool exists (yard-moth-pool, cut from Codex's line at b7823f0ca): say whether the join should take it now or after, and why.
Then the order of work for the one who merges: what to resolve first, which suites to run after each part, and what the browser check must look at.
Return the plan's path, the decisions, what is listed for the owner, and the order.`, { phase: 'Decide', schema: PLAN, effort: 'high' }))
if (!plan) return finish({ codexMap, trunkMap, plan: null })

phase('Join')
const JOINED = S({ head: STR, merged: BOOL, resolved: ARR, changed_beyond_merge: ARR, suites: ARR, not_done: ARR, build: STR, report: STR })
const joined = await unit(() => step('combo:join', `${HEAD('the one who joins the two lines, in ' + WT)}
The plan: ${WT}/yard/notes/combo-plan.md (read it whole, and both maps beside it). Its decisions: ${cut(plan.decisions, 6000)}. Its order: ${cut(plan.order, 2000)}.
Do it:
1. In ${WT}: GIT_LFS_SKIP_SMUDGE=1 git merge --no-ff --no-commit ${CODEX}. Resolve every conflict by the plan, reading both sides whole, never by taking one side of a file wholesale unless the plan says that file is one side's. Where the plan did not foresee a conflict, decide by its rules and add the decision to the plan's file under "Decided at the join". Bring the lock file to one that installs (pnpm install; say what changed). Commit the merge with a message that lists the decisions in a line each.
2. Then the work a textual merge does not do: what one line took out that the joined game keeps (the bar's money inside Codex's staging; the map; sound and credits), what one line renamed that the other calls, the tests each side pinned. Each as its own commit naming its paths, with a test where one can hold it.
3. Until green: pnpm typecheck; the harness suites (harness/test, harness/brief/test, harness/intake/test, harness/test/stage, harness/test/lanes-run, harness/test/dryrun); pnpm yard ledger check; pnpm game for each game the trunk has (four-dollars, delve, beast, last-train, only-skating) and for mothlight; the shell's and the client's suites; Her Mark's trace gate once at the end (it is slow: run it alone and say plainly whether a line moved).
4. Block world in a real browser, on the joined build (pnpm yard play --game delve --build --port <free>): a new run from the title to the end of the second fight and on to the map, with the page's own controls. Write down what you saw of each: the money on the bar on every page, the map with its paths, Codex's 3D staging, no story interruption where Codex took them out, a card that must be dropped on purpose, sound after the first press, a reload in the middle of a fight that comes back to the same fight. A thing missing is fixed and looked at again.
5. Write ${WT}/yard/notes/combo.md: the join's report, results first, with each decision, each fix beyond the merge, the suites' last lines, what the browser showed, and what is not done. Push yard-combo.
Do not merge into yard-trunk and do not touch ${MAIN}: the session does both after the check.
Return the head, whether the merge is committed, what you resolved, what you changed beyond the merge, the suites, what is not done, the play command for the joined build, and the report's path.`, { phase: 'Join', schema: JOINED }))
if (!joined) return finish({ codexMap, trunkMap, plan, joined: null })

phase('Check')
const VERDICT = S({ holds: BOOL, findings: { type: 'array', items: S({ what: STR, proof: STR, worst: { type: 'integer' }, side: STR }) }, played: ARR, lost: ARR, checked: ARR, report: STR })
const verdict = await unit(() => step('combo:check', `${HEAD('the independent checker of the join. You built none of it, you change no tracked file but your report, and your job is to refute it')}
The one who joined returned: ${cut(joined, 6000)}
Try to refute the join, by running and by playing, not by reading alone:
1. NOTHING OF EITHER LINE IS LOST. From the two maps (${WT}/yard/notes/combo-codex.md, combo-trunk.md) take every row and find it in the joined tree: by its test passing, or by looking at it in the running game. A row you cannot find is a finding with the side that lost it. Check the release pins byte for byte against Codex's line (git diff ${CODEX} yard-combo -- 'yard/games/*/release.json' must print nothing).
2. BLOCK WORLD PLAYS WHOLE. Build the joined client yourself and play it in a real browser as a person would, with the mouse: a whole Act 1 if the machine allows, at least four fights, a trader, a forge raise and a rest. At every page: is the money on screen; do the 3D stage and the page's controls sit together with nothing covering a control or the hand; does the map show the paths and each stop's kind ahead; is there sound; does a reload come back where it was. Then at 1024 by 768 and at 2560 by 1440. Then start a run on Codex's line's build (the pinned one, if you can build it in scratch) and load its save in the joined build: the owner asked for saved runs to be kept.
3. THE OTHER GAMES STILL OPEN AND PLAY: Her Mark, the Beast and Mothlight, each from its title through one fight, in the joined build; the two new games' text games still play (pnpm play --game last-train --seed 1, and only-skating).
4. THE SUITES, run yourself: typecheck, the harness suites, pnpm game for delve and four-dollars, and git diff ${TRUNK}'s head against yard-combo for packages/sim/test/trace and packages/sim/test/text: a moved line is a finding unless the report explains it by a rule Codex changed.
5. WHAT THE POOL STAGE WILL MEET: a trial merge of yard-combo into a scratch copy of the branch yard/delve/A3 (a detached scratch worktree; never the lane): list each conflict, so the session knows before that stage's end.
Write ${WT}/yard/notes/combo-check.md and commit it on yard-combo naming its path. Give each finding its proof (the command and what it printed, or the screenshot's path in your scratch folder), how bad it is (3 a game cannot be played or a run is lost, 2 a defect a player meets or something a line had is gone, 1 small), and which side it concerns.
Return whether the join holds, the findings, what you played, what was lost, what you checked, and the report's path.`, { phase: 'Check', schema: VERDICT, model: 'opus', effort: 'high' }))

phase('Mend')
const mended = await unit(() => step('combo:mend', `${HEAD('the last seat: you mend what the checker proved, in ' + WT + ', and write the page the owner reads')}
The one who joined returned: ${cut(joined, 3500)}
The checker returned: ${cut(verdict, 7000)}
1. Every finding at 2 or 3: reproduce it, fix it at its cause with a regression test, look at it again in the browser where it was seen; or show by a run that it is not a defect. Findings at 1: fix the cheap ones and list the rest. If the checker returned nothing, run its five checks yourself first.
2. Run again: typecheck, the harness suites, pnpm yard ledger check, pnpm game for every game, and block world in the browser from the title through two fights.
3. Bring ${WT}/yard/notes/combo.md up to date, and put first a page for the owner in plain words a person would say aloud, at most twenty-five lines: what the joined block world has from each line; what was chosen where the two differed, and why, a line each; what he should look at first when he plays; what is still not right; and what is his to decide. Then the command that serves the joined build.
4. Push yard-combo. Do not merge into yard-trunk and do not touch ${MAIN}.
Return the head, what you fixed, what is open, the suites' last lines and the play command.`, { phase: 'Mend', schema: S({ head: STR, fixed: ARR, open: ARR, suites: ARR, play: STR, report: STR }) }))

return finish({ codexMap, trunkMap, plan, joined, verdict, mended })
