export const meta = {
  name: 'yard-her-mark-words-build-a2',
  description: "Her Mark, the words build, part A2: the ten pictures the independent look sent back painted again with the plate additions the painter did not reach, and the apply tool made ready for the story team's merge (keys that follow a string when its file's lines move, the census current)",
  phases: [
    { title: 'Repaint', detail: 'ten repaints and the plate additions, then an independent look' },
    { title: 'Re-key', detail: 'the tool follows a moved string; the census current; checked by breaks' },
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


// ---- yard-73: Her Mark's words build, part A2 (repaints in yard-words-art; the tool's re-key step in yard-words)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-words`
const TA = `${W}/yard-words-art`
const OUT = 'docs/yard/noir/words'

const HEAD = (where) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is Her Mark, a film noir roguelike deckbuilder (Harrow, 1931). On 2026-12-09 the owner rejected its text as written to checks ("my guy these words are absolutely insane and you added a whole bunch of claudeslop text as well"; later: "Period talk is fine, BTW."). Every string a player reads has been rewritten or cut into one keyed table, ${OUT}/words.json (reading copy WORDS.md; how the game talks, VOICE.md; the build plan, BUILD-WORDS.md, units W1 to W13 and the pictures in its section 4; the standard, docs/yard/harness/WORDS.md). The first part of the build is done: the owner's rulings are in the table, a tool applies the table to the game by key (yard/tools/words/apply.ts; ${OUT}/notes/apply-report.md), and 159 pictures were painted or painted again on the branch yard-words-art (yard/notes/words-art-report.md) and looked at independently (yard/notes/words-art-check.md; the table's own check is ${OUT}/check-a.md). This run closes what those two checks left open, before the words go into the game.

Where: the git worktree ${where} (run commands from its yard/ folder; pnpm is installed; the game's id is four-dollars in every path). Another team is rebuilding the story's screens in ${W}/yard-story (never write there; read it with git show origin/yard-story:<path> or a scratch worktree). Do not touch yard/harness, yard/runs, yard/games/delve, the anchor game, docs/yard/BRIEF.md or the records. Never run codex login or logout, bare sr, sr setup, sr login or sr switch; never use bare git stash, reset --hard, clean or rebase; never stop a process by pattern (pkill): only one whose id you started. Scratch files go in your session's scratchpad, never /tmp. The repository is public: no key or token in anything you write. Keep a notes file (named in your task), append to it as you go, and continue from it when it exists. Commit as you go and push your branch.`

phase('Repaint')
const art = unit(async () => {
  const painted = await step('wb2:repaint', `${HEAD(TA)}

Branch yard-words-art (the art folder art-runs/yard-noir is Git LFS and this worktree holds pointers: pull only the files you need with git lfs pull --include; the last painter left the push token set up, and if a push is refused for an expired token, run /Users/discordwell/Projects/HYPERDRAFT/infra/giftless/scripts/issue-token.sh --install discordwell/Hyperdraft and never print what it stores). Notes file: yard/notes/words-art-2.md. Read yard/notes/words-art-check.md whole (its repaint list gives each change in a painter's words, and its wiring list says what the blanks must hold) and words-art-report.md (how the batches were run, where staging and finals live, the not-reached list).
1. Paint again the ten pictures the look sent back (close.dots_room, close.sal, close.anchor with its plate bg.case.closing_time_at_the_anchor, close.numbers_man, lead.fish_trucks, close.last_call, close.hill_account, close.stewards_report, card.sneaky_pete), each as the check words it. For every picture that carries a blank for words set in code, look the string up in words.json and size the blank for it at the smallest screen the game ships (1024 wide): Act 1's key fact, the ledger row on close.sal, must be readable there.
2. Then the painter's not-reached list, where a picture can answer it without a decision that is not yours: the landlady caught mid-word in Dot's room; the Act 2 and Act 3 fight-scene additions that are a figure or a prop of their own (each its own picture with a manifest entry, never a change to a plate's stage cut); the name plates' portraits for the enemy kinds, under the names the table now holds (the period names are back: Yard Bull, Jungle Buzzard, Torpedo, Flatfoot on the Take, Precinct Dick, Mack, Nightbird: each portrait shows what its name means). Leave, and list with why: anything that needs a plate's stage cut measured again, the cufflink on Augie's cuff (the client draws it), and bg/act/2 (plates carry no people).
3. The picture briefs in the sections' files still call the chalk boy "the road kid", which is also the jungle enemy's name: his corner portrait (bust/road_kid, office/glass/road_kid) must not be the enemy's face. Look at both beside the jungle's enemy and repaint if they could be taken for one person.
Rules, as before: images only by python3 yard/tools/art/codex_image.py, with -j 3, one batch at a time, after pgrep -f codex_image.py shows no other batch (wait if one runs); never pulp_briefs.py --write; a prompt describes only the picture (no real person's name, no project or repository name, no path); words are never painted; nobody reads as a child; no face is reused for another person and an enemy's painting is never a friend's; the gentleman in gray keeps his face hidden; the shipped style and its measured hue spread hold (run the art check before keeping anything). Look at every result yourself before keeping it; at most three attempts a picture. Repaints of existing files are painted to staging and swapped in only after passing. Kept pictures go in by the tools with manifest and catalog entries; freeze the finals as the last painter did; yard/tools/art's tests and the game's art tests green. The four falls the art check fails (char.gus, peacoat, picket_captain and sandhog .defeat, feet off their manifest baseline) are a standing fault of the base under a new rule: fix them here by the tool that sets a final's feet on its baseline if that is all it takes, and say what you did. Commit and push each batch. Add to yard/notes/words-art-report.md what changed.`, { phase: 'Repaint', schema: S({ repainted: ARR, added: ARR, left: ARR, falls: STR, checks: STR, commit: STR }) })
  const looked = await step('wb2:look', `${HEAD(TA)}

Branch yard-words-art. You are the independent look at a second round of painting; you painted none of it. The painter reported: ${cut(painted, 3000)}. Notes file: yard/notes/words-art-check-2.md (commit and push it). The first look is yard/notes/words-art-check.md: read its repaint list, then open each picture it sent back and each picture added since (git log shows them; pull from LFS what is a pointer) and look at it beside two shipped finals of its kind. For each repaint: is the fault the first look named gone, and did the repaint bring a new one. For each blank that carries words: look the string up in ${OUT}/words.json, and say the type size it allows at a 1024-wide screen; under about 14 px is a failure for a fact the story needs. For each new portrait: is it that person, does its name's meaning show, does it read at 96 px, is it anyone else's face. No painted words, no child, the gentleman's face hidden. Run the art check and the art tests yourself and give the numbers. Mark each keep, repaint (in a painter's words) or drop; you paint nothing. End with the list the wiring unit needs for everything on this branch: key, file, size, and each blank's box (or quad, where it tilts) with the key of its string.`, { phase: 'Repaint', schema: S({ keep: ARR, repaint: ARR, drop: ARR, checks: STR, wiring: ARR, verdict: STR, commit: STR }) })
  return { painted, looked }
})

phase('Re-key')
const tool = await unit(async () => {
  const built = await step('wb2:rekey', `${HEAD(T)}

Branch yard-words. Notes file: ${OUT}/notes/rekey.md. Read ${OUT}/check-a.md whole (its open list is your task), notes/apply-report.md and BUILD-WORDS.md W1.
1. The census is not current at this branch's head: the trunk merge moved 54 shared keys and added two, so census.ts --check fails and join.ts --check reports 100 problems on a fresh census. Make it current the right way: the table's entries follow their strings to the keys they now stand at (see 2), the two new strings get entries in their section (decided under VOICE.md), and every check passes at the head.
2. A re-key step. A client key is file:line, so when a file's lines move, the key moves and nothing follows it: the check measured that on origin/yard-story merged with this branch, about 250 client keys move, and apply.ts then applies none of them. Build the step (in the tools, with tests): for each table entry whose key no longer shows its old or new text, find where that text now stands; when it stands at exactly one key of the same file (or, for a content key, the same object), rename the entry's key there in its section file and say so; when it stands at none or at several, list it for a person with what stands there now. It also matches a line the story team has now built to the table's plan: entry for it (the plan's line, by its text and its case), and gives that entry the built key. It writes through the section files and join.ts, never words.json by hand; run twice, the second run changes nothing; a dry run prints the plan and writes nothing.
3. Prove it on the real case without leaving it on this branch: in a scratch worktree merge origin/yard-story with this branch (the check resolved three core and protocol conflicts to this branch's side for its measurement: say how you resolved them, since the real merge will meet the same), run the census, the re-key step, join.ts --check, then apply.ts --check and apply.ts, the fast gameplay tests (node_modules/.bin/vitest run --project 'game*' --tags-filter '!sweep'), the client's tests and pnpm typecheck. Give the counts: keys followed, plan lines matched, listed for a person (each with why), strings applied, tests failing and of what kinds (a test that quotes an old line is the apply tool's to rewrite; say which kinds remain for the build's units). Write ${OUT}/notes/rekey-report.md with the exact commands the merge's builder runs, in order.
4. The check's small open items: the shop sign's tooltip title in client/run/hub/dayoff.tsx has no census row (the census should read it); the ten strings apply.ts could not place: make the tool's report say for each exactly what a person changes, and where a small generalisation of the tool places them safely (a constant shared by keys the table words differently is split by the tool only if that is provably safe; otherwise it stays a person's), do that; BUILD-WORDS.md says what the builder must do by hand beside the tool (INTRO_VERSION, the speakers of W2).
Commit the tools, tests, section files, the table and the reports; no applied change to the game on this branch. Push.`, { phase: 'Re-key', schema: S({ census: STR, followed: STR, plan_matched: STR, for_a_person: ARR, proof: STR, tests_failing: ARR, commands: ARR, conflicts: STR, commit: STR }) })
  const checked = await step('wb2:rekey-check', `${HEAD(T)}

Branch yard-words. You are the independent check of the re-key step another agent has just built; you did not build it. It reported: ${cut(built, 3000)}. Notes file: ${OUT}/notes/rekey-check.md; report ${OUT}/check-a2.md (commit and push).
In scratch worktrees only: (1) repeat its proof from its own commands on origin/yard-story merged with this branch, and read thirty re-keyed entries where they now stand, spread over the client, the content and the shared lines: is each entry at the string it was written for, or did a look-alike take its key (two buttons with one label in a file; a line that occurs in two cases). (2) Break it on purpose: a file where a string moved and an identical string was added above it; a string the story team reworded slightly; a plan line built with one word changed; a file renamed. In each case it must list, not guess. (3) Apply the table on the merged tree and read Act 1's first ten screens' strings in the source where they stand: are they first-run.new.md's and owner-lines.md's words. (4) Plant the owner's line ("Read me this carbon. Bring my Dot home.") back into the applied game's intro and show which check fails.
Fix small faults with a test; list large ones. Say plainly whether the words build can now run on the merged trunk, and the first thing that will go wrong.`, { phase: 'Re-key', schema: S({ repeat: STR, read: ARR, breaks: ARR, act1: STR, plant: STR, fixed: ARR, open: ARR, verdict: STR, commit: STR }) })
  return { built, checked }
})

return finish({ tool, art: await art })
