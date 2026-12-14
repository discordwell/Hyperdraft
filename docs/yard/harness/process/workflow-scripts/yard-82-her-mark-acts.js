export const meta = {
  name: 'yard-her-mark-acts',
  description: "The first game, Her Mark: one wave of the story's build after the words build (an act's units from the story's build documents, every line taken from the words table under the game's voice), split by an architect into builders whose paths never overlap, built side by side, integrated with the records re-recorded once, looked at independently by play, fixed, and a build left to play",
  phases: [
    { title: 'Split', detail: 'the architect reads the units and the trunk, and splits the wave by paths' },
    { title: 'Build', detail: 'builders side by side in one worktree, no commits' },
    { title: 'Integrate', detail: 'one integrator: commits, records, words tools, loops, plants' },
    { title: 'Look', detail: 'an independent look by play, then the fixes and the build' },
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

// ---- yard-82: Her Mark, one wave of stage 4 after the words build (args: { wave, units, extra, out }), in the worktree yard-her-acts
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-her-acts`
const WORDS = `${MAIN}/docs/yard/noir/words`
const V3 = `${MAIN}/docs/yard/noir/story-v3`
const V2 = `${MAIN}/docs/yard/noir/story-v2`
const ART = `${W}/yard-wb/art-runs/yard-noir/final/B-frozen-words3`
const A = args || {}
const WAVE = A.wave || 'a'
const OUT = `${MAIN}/art-runs/yard-noir/review/${A.out || 'play-build-her-mark'}`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is Her Mark, a film noir roguelike deckbuilder (Harrow, 1931): Ida Pruitt, who cannot read, brings Augie Sloane the 1921 paper that put her daughter Dot on account to the Ragman, and the witness who signed it is Augie. The owner asked for the story to be rebuilt (${MAIN}/docs/yard/BRIEF.md 5.14: one villain met early, a recurring cast, any run's pieces reading as intended, cutscenes at the seams between acts, every optional objective paying, no enemy painting reused for another person; 5.17: the old hook out of everything), and on 2026-12-08 asked that the game be carried to its end without waiting for him (5.20). Stage 1 of the build (the old hook out, the new title, intro and ending), stage 4's first wave (the run's frame and the seams) and the words build (Act 1 and the seams in the new voice, played cold and fixed: ${MAIN}/yard/notes/words-build.md) are on the trunk. Acts 2 and 3 still tell the earlier story, so every run contradicts itself at both seams until they are built. This run builds one wave of what is left. The documents are the specification, read them before you write: ${V3}/BUILD.md (section 0's rules bind you; section 5's table says, unit by unit, which of this story's lines replace the earlier plan's), ${V2}/BUILD.md (each unit as written: its files, what it does, its check, what it must not touch; its paths are older, so find each file where it lives now), ${V3}/STORY.md (the words, to the letter), ${V2}/STORY.md where a row is unchanged, and ${T}/yard/notes/her-mark-1.md and her-mark-4a.md (what stage 1 and the first wave landed and renamed).

The words, which stand over every document above wherever they differ. On 2026-12-09 the owner read the game's lines and called them "absolutely insane" and "claudeslop" (BRIEF 5.21), then said "Period talk is fine, BTW." (5.22). The standard is ${MAIN}/docs/yard/harness/WORDS.md (ten rules: a line is one a person would say aloud; no line exists to carry a fact for the plan or for a check; understood cold; plain whole sentences; less; no screen with one choice; nothing from the workshop; the period's talk stays in mouths and names; a line the owner worded is his). The game's voice is ${WORDS}/VOICE.md. Every string a player reads is decided in the table ${WORDS}/words.json: a unit takes each line from the table's entry by key (its plan: and new: entries are the lines for what is not built yet), never from STORY.md's or a BUILD document's quoted wording, and ${WORDS}/BUILD-WORDS.md says how (section 0 binds you; section 3's table says how each unit of the story's plan changes: no case card, so FOLLOW goes straight to the fight and a case no lead card names shows its name over the fight's first frame; no office page on an act's first day; arrivals drawn in the office; a lead card carries one short speech by whoever brought it, beside their face; a close is one short speech by the person in the portrait; words on a picture are set in code; W11 and W13 for this wave's pictures). Who says each line is data (the speakers and the lead bringers, held by packages/players/test/story.test.ts "the speakers"). A line the table lacks for something you must build is written under VOICE.md, read aloud, entered in the table with its reason, and listed in your report for the maintainer: never left as the old wording. Every per-line word limit in the BUILD documents is retired (WORDS rule 6: budget the screen, never the sentence). When your strings are in, the words tools must pass (from yard/: the census, sections, join and apply --check commands and tools/words/bible.ts --check, as ${MAIN}/yard/notes/words-build.md and words-build.w12.md run them), so the table, the bible and the game stay equal.

This wave (${WAVE}): ${A.units}
${A.extra || ''}

The maintainer's rulings, which stand over the documents where they differ: the card Marked Bill and the relic Marked Deck keep their names (the idioms; a written exception in the vocabulary test, with this reason); the relic's id float stays; foes are numbered only beside a twin (Words.foeNumbers "twins"). The game has ONE tuning now (the owner, 5.19): never bring back a second tuning's chooser, and never change a number to make a story unit pass: a number the story needs moved is listed for the tuning wave with its reason. No unit grows the game past the documents: no new card, relic or enemy the documents do not name.

Where: the git worktree ${T} (branch yard-her-acts, cut from the trunk; run commands from its yard/ folder; pnpm is installed). The game's id stays four-dollars in every path for now (a later harness stage renames it). Do not touch yard/harness or anything on yard/harness/check-files.txt (a story check that reads the game wrongly after your change is listed for the maintainer with the line that shows it, not edited), the anchor game, yard/games/beast, yard/games/delve, yard/games/stub, yard/packages/shell, yard/runs, or the records the census lists as records. Rules: every string a player reads is the table's, by key; the owner reads by eye (BRIEF 5.4): few words, symbols and numbers, and words on a picture are set in code in a measured box, never painted. A picture a unit needs and the art folder lacks is a stand-in drawn in code and listed with its key for the art run: generate no image. An owner's detail keeps its dated comment in code, never in player text. Every real defect gets a regression test. Use at most 2 workers for a sim and one browser at a time; the machine is shared, and a timeout under load is run again alone before it is called a failure. Never git stash, reset, clean or rebase. Close every browser and server you start, and start or stop none on ports 4832 to 4870. Never stop a process you did not start, and never by pattern. Scratch files go under ${W}/yard-hm-scratch/acts-${WAVE}/ (make it), never /tmp and never the session's shared scratch folder. Keep notes in yard/notes/her-mark-4${WAVE}.<your part>.notes.md and continue from them if they exist. The repository is public: no keys or tokens. Write plainly.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, departures: ARR, numbers_for_tuning: ARR, standins: ARR, open: ARR, summary: STR })

phase('Split')
const plan = await unit(() => step(`hm4${WAVE}:split`, `${HEAD}

Your task: the split. You write no game code. First bring the branch to the trunk: git fetch, then merge origin/yard-trunk into yard-her-acts (it should be a fast-forward or clean; if not, resolve taking the trunk's side outside this game's content and client, and say what you did), pnpm install if the lockfile moved, and push.

Then read every unit of this wave in both build documents and find each of its files where it lives on this branch today. Write ${T}/yard/notes/her-mark-4${WAVE}.split.md: for each unit, its files as they are now, what it changes in types that another unit reads (write those types and signatures out in full: they are the contract between the builders), its check, and anything in the documents that no longer fits the code as it stands (a file gone, a rule already built, a line stage 1 settled), with your ruling. Then split the wave into two or three parts for builders who work side by side in this one worktree: no file is in two parts; a shared file (a store, a types file, a catalog) belongs to one part and the other part's needs of it are written into that part's task. Order inside a part follows the documents' order. Commit the note and push. Return the parts: each with an id (a short word), its units, its paths and its task in full sentences, complete enough that a builder who reads it and the documents needs nothing else.`, { phase: 'Split', model: 'opus', schema: S({ merged: STR, misfits: ARR, parts: { type: 'array', items: { type: 'object', properties: { id: STR, units: STR, paths: STR, task: STR }, required: ['id', 'units', 'paths', 'task'] } }, contract: STR, commit: STR }) }))

phase('Build')
const PARTS = (plan && plan.parts) || []
const built = await Promise.all(PARTS.map((u) => unit(() => step(`hm4${WAVE}:build:${u.id}`, `${HEAD}

${PARTS.length - 1} other builder(s) are working in this same worktree right now on their own paths: write only yours, do not commit, do not edit yard/package.json or a loop's step list (list the lines you need for the integrator), and run your own tests, not the whole of pnpm game. The architect's note is ${T}/yard/notes/her-mark-4${WAVE}.split.md: its contract section holds the types the parts share; build to it, and if it is wrong say so in your report and build what is right.

Your part: ${u.id}. Units: ${u.units}. Paths: ${u.paths}.
${u.task}

Finish by running your units' checks as the documents word them and reporting each line as passed, failed or not run with the reason. List every number you would have changed for the tuning wave, and every picture drawn as a stand-in with its key.`, { phase: 'Build', schema: R }))))

phase('Integrate')
const done = PARTS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = PARTS.length > 0 && await unit(() => step(`hm4${WAVE}:integrate`, `${HEAD}

Your task: integrate what the builders left uncommitted and make the loops green. You commit (one commit a unit, paths named) and push the branch (git push -u origin yard-her-acts); you do not push to yard-trunk.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 900)} Built: ${cut(x.r.built, 1100)} Lines asked for: ${cut(x.r.lines_for_integrator, 800)} Departures: ${cut(x.r.departures, 500)} Numbers for tuning: ${cut(x.r.numbers_for_tuning, 400)} Stand-ins: ${cut(x.r.standins, 400)} Open: ${cut(x.r.open, 500)}`).join('\n')}
${done.length < PARTS.length ? 'A builder did not come back: ' + PARTS.filter((u, i) => !built[i]).map((u) => `${u.id} (${u.units})`).join(', ') + '. Do its units yourself from the documents and the split note before integrating.' : ''}

1. Sort every changed path to its unit; join the parts where they meet.
2. Re-record once: the trace (pnpm game:soak; say which items moved and why: a story unit moves words and people, and a unit that changes a case, an enemy or a calendar moves play, which you list by unit), the frames (pnpm game:frames), the text digest (pnpm sim:text-digest) and the wiki's baseline if its words changed. Then the words tools: the census, rekey for what this wave built (the table's plan: and new: entries become built entries), apply --check, sections, join and bible.ts, as ${MAIN}/yard/notes/words-build.md and words-build.w12.md run them, until all pass and a second run changes nothing.
3. pnpm game green and inside its budget. pnpm gfx and pnpm gfx:input with YARD_ART_OUT=${ART} on a port outside 4832 to 4870: list each picture that changed and why. The reds standing on the trunk before this wave are listed in ${MAIN}/yard/notes/words-build.md ("Still open, worst first" and "The loops at the fix's head": the fight-staging and words-at-rest classes of pnpm gfx, and the scry panel's jump that stops gfx:input's resize sweep): fix each at its cause in the client if this wave's screens touch it, else list it as still red; never mark one as known.
4. The story checks on content (pnpm yard check --stage T2 --game four-dollars and the checks ${V3}/BUILD.md section 7 maps to this wave's units): say which findings this wave cleared and which stand, by check.
5. Plants, each removed after: for each unit's check, break the thing it guards once and see the check fail. A plant that stays green is a missing test: add it.
6. Write ${T}/yard/notes/her-mark-4${WAVE}.md: what landed by unit and commit, each check line, each plant, what moved in the trace, the pictures that changed, the stand-ins with their keys, the numbers listed for tuning, what is open. Commit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, trace: STR, pictures_changed: ARR, still_red: ARR, story_checks: STR, numbers_for_tuning: ARR, standins: ARR, loops: STR, open: ARR, summary: STR }) }))

phase('Look')
const look = integ && await unit(() => step(`hm4${WAVE}:look`, `${HEAD}

Your task: an independent look, as the owner would meet the game. You change no code. Report: ${T}/yard/notes/her-mark-4${WAVE}-look.md (commit it and push).

What the integrator says landed: ${cut(integ.summary, 1500)} Stand-ins: ${cut(integ.standins, 500)} Open: ${cut(integ.open, 600)}

Build the client with the real art (pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build), serve it on a port outside 4832 to 4870, and play in a real browser at 1440x900 by mouse and at 1024x768. Reach every screen and line this wave built (the expert bot may play fights through the session driver and you may start from fixtures or recorded saves to reach a late screen, but you read every story string and make every day choice yourself, and at least one seam or new case is played straight through by hand). Read as someone who has never seen the documents: after each new scene say what you understood had happened and why. Judge, worst first: a line that needs the documents to be understood; a scene whose pieces contradict each other on some route (try at least three different routes through the wave's cases: the story must read as intended from any run's pieces); an optional step that pays nothing or whose pay is not shown; a person on another person's painting; a line nobody would say aloud, a line with no face beside it, a line said only so the player learns a fact, or a word that names the old hook ("carbon"); anything clipped or unreadable at 1024x768; a seam that drags or can be skipped into a broken state; anything the wave broke (saves from before, run recording, the motion levels, the wiki). Say plainly whether the owner, who asked for a story that holds together from pieces, would say this wave's part does.`, { phase: 'Look', model: 'opus', schema: S({ report: STR, understood: ARR, routes: ARR, defects: ARR, verdict: STR, commit: STR }) }))

const fix = look && await unit(() => step(`hm4${WAVE}:fix`, `${HEAD}

Your task: fix what the look found, then leave the build. The look: ${cut(look.report, 2000)}; routes ${cut(look.routes, 800)}; defects ${cut(look.defects, 4000)}; verdict ${cut(look.verdict, 600)}.

1. Fix each defect at its cause with a regression test; a defect in a line is fixed in the table (${WORDS}/words.json, under VOICE.md, with its reason in the entry's why) and applied by the words tools, and each such line is listed for the maintainer with its old wording. pnpm game, pnpm gfx and pnpm gfx:input green but for the reds listed as standing. Fetch and merge origin/yard-trunk (take the trunk's side under yard/games/delve, yard/games/stub, yard/packages/shell, yard/harness, yard/runs and docs/yard/delve; if the trunk re-recorded the trace, re-record once more on the merged head and say what moved), rerun the loops, commit and push yard-her-acts.
2. The build: in ${T}/yard run pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build; copy packages/client/dist/ to a new folder beside ${OUT}, write its BUILT-FROM.txt (branch, commit, date, the art folder, what this wave added in three lines), then swap it into ${OUT} with two renames (make ${OUT} if it does not exist), keeping a replaced build in your scratch folder. Start or stop no server.`, { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, story_lines_changed: ARR, numbers_for_tuning: ARR, loops: STR, build_folder: STR, commit: STR }) }))

return finish({ plan, built: Object.fromEntries(PARTS.map((u, i) => [u.id, built[i]])), integ, look, fix })
