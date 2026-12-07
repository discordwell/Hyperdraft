export const meta = {
  name: 'yard-trunk-a-and-first-units',
  description: 'YARD: the first half of the one trunk (the client branch takes in the discovery tool, the screen fixes and the wiki; the gameplay retune joins later), checked independently; and the two harness units that need no trunk: the owner ledger as data, and the reference game research',
  phases: [
    { title: 'Trunk', detail: 'merge three branches into yard-trunk, then an independent check' },
    { title: 'Ledger', detail: 'the 162 rows and later notes as data; a blind second marking' },
    { title: 'Research', detail: 'the reference game at its top difficulty; each figure verified' },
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


// ---- yard-31: trunk part A (hub + meta + screen + wiki), and harness units H2 and R1
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-trunk`
const H = `${MAIN}/docs/yard/harness`
const ART = `${MAIN}/art-runs/yard-noir/final/B`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders; its first game is Four Dollars (film noir). The harness design is decided (${H}/DESIGN.md, the build plan ${H}/BUILD.md, the owner's one page ${H}/README.md; the owner's words are in ${MAIN}/docs/yard/BRIEF.md, sections 5.10 to 5.15 the newest, binding). Building starts with one trunk: the first game's branches, which grew apart over five days, become one line of code.

Rules for every task here: never run git stash, reset --hard, clean or rebase; never add files with a catch-all (add the paths you changed by name); never touch the worktree ${W}/yard-core2 (a tuning run is working and measuring there) and run nothing heavier than 4 workers at once for the same reason. The repository is public: no hostnames, addresses, keys or account names in anything you write. Every real defect gets a regression test. Write plainly: short sentences, the result and not the story of finding it. Close every browser and server you start. If ${T}/yard/notes/owner-late-notes.md exists, read it before you start and again before you finish; it outranks this brief where they differ.`

const trunk = async () => {
  phase('Trunk')
  const merge = await step('trunk:merge-a', `${HEAD}

Your task: the first half of the trunk (BUILD.md section 2, unit U0, steps 2 to 5 without yard-core2). Work in the git worktree ${T} (branch yard-trunk, created from yard-hub at 1ed105aa, the newest client with three acts, the scry panel, rarity marks, enemy patterns, resizing and the run log). Notes file: ${T}/yard/notes/trunk.notes.md (append as you go; continue from it if it exists).

1. Run pnpm install in ${T}/yard and confirm the starting point is green: pnpm game. Record the counts.
2. Merge, one at a time, committing each merge: yard-meta (edda6a69: the strategy-discovery tool, packages/discover, content-plant, content-probe; it was branched from the gameplay branch at 2562539f, so it also brings that branch's gameplay work up to that commit: expect the larger conflicts here, in core state, observe, scry and the search player), then yard-screen (a1f1edee, 9 commits of screen fixes from 2026-12-04; some may be superseded by later client work: keep what is still true, and list what you dropped and why), then yard-wiki (fee5fb78, 9 commits: the visual wiki). Read both sides of every conflict before resolving it; never take one side of a file wholesale without reading what the other side changed. Where both sides changed a rule, the newer owner instruction wins: yard-hub's scry (one panel, stacking, a short draw pile shuffles the discard in; rules 85 to 90) is the scry; the gameplay side's cards, enemies and numbers are the cards, enemies and numbers. The save schema: both sides moved it to 10 for different reasons, so the trunk takes 11. The manual has a word cap (12,000); keep under it by tightening, never by dropping a rule.
3. After each merge: pnpm game green (the trace gate, node packages/sim/bin/trace.ts, re-recorded with --write when a rule changed, saying why in the commit), the discovery tool's own tests green, pnpm wiki:build clean. After the last: pnpm gfx and pnpm gfx:input green with YARD_GFX_PORT=4861 and YARD_ART_OUT=${ART} (frames re-recorded where the screens legitimately changed, each change looked at, not rubber-stamped).
4. Prove nothing was lost: git rev-list shows no commit of yard-meta, yard-screen, yard-wiki, yard-acts, yard-ux or yard-hub unreachable from yard-trunk. List in the notes anything the client now needs from the gameplay side that it does not yet show (for example a mark for an enemy that has just come in, new enemies with no figure), from ${W}/yard-core2/yard/notes/gameplay-client-asks.md if it exists (read only).
5. Set .github/workflows/yard.yml to manual start only (workflow_dispatch), if it is not already: the owner does not use hosted runners.
6. Commit and push the branch (git push -u origin yard-trunk). Do not merge into main and do not push to main; the maintainer does that after the gameplay retune joins.

Another agent is writing new files under ${T}/yard/harness/ while you work. Leave that folder alone and never add it to a commit.`,
    { phase: 'Trunk', model: 'opus', schema: S({ merged: ARR, conflicts: ARR, dropped: ARR, schema: STR, loops: STR, trace: STR, client_asks: ARR, open: ARR, commit: STR }) })

  const check = await step('trunk:check-a', `${HEAD}

Your task: an independent check of a merge. You fix nothing unless it is a one-line slip; you report. Report file: ${T}/yard/notes/trunk-check-a.md (commit it by name and push the branch yard-trunk).

The merger says: merged ${cut(merge.merged, 800)}; conflicts ${cut(merge.conflicts, 2500)}; dropped ${cut(merge.dropped, 1200)}; loops ${cut(merge.loops, 600)}; open ${cut(merge.open, 800)}.

In ${T}: (a) for each conflicted file, read the result against both parents (git show of each side) and say whether anything either side added is missing or doubled: rules, tests, exports, card or enemy entries, observation fields; (b) the owner's scry (BRIEF 5.12: every card shown at once in one panel, scries stack, staged cards stay staged, a short draw pile forces a shuffle) still holds, by test and by reading; rarity marks, every enemy's pattern on hover and in the wiki, resizing and run recording still hold; (c) the discovery tool still knows no game (its no-game-import test), and its planted-combo test passes; (d) rerun pnpm game, and pnpm gfx and pnpm gfx:input with YARD_GFX_PORT=4862 and YARD_ART_OUT=${ART}; (e) git rev-list for unreachable commits of the merged branches; (f) tests deleted or skipped by the merge commits, each with its reason or flagged. List defects worst first, each with file and line.`,
    { phase: 'Trunk', model: 'opus', schema: S({ report: STR, defects: ARR, lost: ARR, loops: STR, commit: STR }) })

  if (!check.defects.length && !check.lost.length) return { merge, check, fix: null }
  const fix = await step('trunk:fix-a', `${HEAD}

Your task: fix what the independent check of the merge found, in ${T} (branch yard-trunk). Notes file: ${T}/yard/notes/trunk.notes.md.

The check: ${cut(check.report, 2500)}; defects ${cut(check.defects, 5000)}; lost ${cut(check.lost, 2000)}.

Fix each at its cause, with a regression test where it is a real defect; rerun pnpm game, and pnpm gfx and pnpm gfx:input with YARD_GFX_PORT=4861 and YARD_ART_OUT=${ART}; commit by named paths and push the branch. Say what you left and why. Leave ${T}/yard/harness/ alone.`,
    { phase: 'Trunk', model: 'opus', schema: S({ fixed: ARR, left: ARR, loops: STR, commit: STR }) })
  return { merge, check, fix }
}

const ledger = async () => {
  phase('Ledger')
  const rows = await step('harness:H2', `${HEAD}

Your task: build unit H2 of BUILD.md (section 3, "H2. The ledger and the targets as data"; read H1 above it for the LedgerRow type and DESIGN.md sections 1.3 to 1.5, 3.2, 3.4 and 3.8 in full). You write only these new files and you do not commit: ${T}/yard/harness/ledger/rows.json, ${T}/yard/harness/targets.ts, ${T}/yard/harness/check-files.txt, and your notes at ${T}/yard/harness/ledger/H2.notes.md. Another agent is merging branches in that worktree; touch nothing outside yard/harness/ and run no git command that writes.

Sources: ${H}/owner-ledger.md (162 rows, 16 principles), BRIEF 5.13 to 5.15 for the rows since, and the numbers DESIGN.md names. The quote in each row is the owner's own words about the game or the method, copied exactly from the BRIEF or the ledger (never paraphrased, never a hostname, key or account name).

The mark is the heart of this unit, and the place the first game went wrong five times: a hedged sentence ("maybe", "something like", "I don't know", "for example") is an example and never a pin; a complaint about one thing fixes that thing and makes a list, not a rule; "The rules are guidelines, they're not 100%" was said about rarity; a flat instruction ("I don't want a timer") is kept; a number said plainly is an owner number; a number the maintainer proposed carries its dagger and can never be a gate or a band. Give every row its binding and holder as DESIGN.md 1.5 and 3.2 define them. The seven rows BUILD.md names must carry the marks it names. Where you cannot tell an instruction from an example, mark it loose and list it in the notes for the owner's marks page: a wrong loose costs a list, a wrong kept costs a wrong gate.

Check your own work before you finish: validate rows.json against the LedgerRow type with a small script kept beside the notes; every proposed number of the ledger is still marked proposed; no row holds a gate on a loose binding.`,
    { phase: 'Ledger', model: 'fable', schema: S({ files: ARR, rows: STR, marks: STR, unsure: ARR, summary: STR }) })

  const blind = await step('harness:H2:blind', `${HEAD}

Your task: a blind second marking, the check BUILD.md gives unit H2. You write only ${T}/yard/harness/ledger/H2-blind.md and you run no git command that writes.

Read DESIGN.md sections 1.3 to 1.5 (how a note is marked: example, complaint, instruction, guideline, owner-number, verdict, philosophy, direction, question; binding kept or loose) and the owner's words in ${MAIN}/docs/yard/BRIEF.md. Do not open ${T}/yard/harness/ledger/rows.json or H2.notes.md yet. From ${H}/owner-ledger.md and BRIEF 5.13 to 5.15 take 30 rows: the 7 that BUILD.md's H2 names, 8 more that the two design checks argued over (${H}/DESIGN-check-ledger.md findings 6, 7 and 8 name them: the drinking table, "no clock", the story method, rarity as guideline, the summons sentence among them), and 15 spread evenly through the rest. For each, from the owner's exact words alone, give your mark and binding with one line of why.

Only then open rows.json and compare, row by row: agree, or differ with both readings and which the owner's words support. Then validate the whole of rows.json against the LedgerRow type in BUILD.md H1 and the three rules (seven named rows carry their named marks; every proposed number is still proposed and none is a gate or band; no loose row holds a gate), and list every violation.`,
    { phase: 'Ledger', model: 'opus', schema: S({ file: STR, agree: STR, differ: ARR, violations: ARR, summary: STR }) })

  if (!blind.differ.length && !blind.violations.length) return { rows, blind, settle: null }
  const settle = await step('harness:H2:settle', `${HEAD}

Your task: settle the differences a blind second marking found in the ledger data. You write only under ${T}/yard/harness/ (rows.json, targets.ts, check-files.txt, ledger/H2.notes.md) and you run no git command that writes.

The second marker: ${cut(blind.summary, 1500)}; differences ${cut(blind.differ, 6000)}; violations ${cut(blind.violations, 3000)}. Its file: ${T}/yard/harness/ledger/H2-blind.md.

For each difference go back to the owner's exact words in ${MAIN}/docs/yard/BRIEF.md and rule. Where the two readings both stand, the row is loose and goes on the list for the owner's marks page (in H2.notes.md, under a heading "For the owner's marks page", one line each: the words, the reading taken, the other reading). Fix every violation. Rerun the validation script.`,
    { phase: 'Ledger', model: 'fable', schema: S({ changed: ARR, for_owner: ARR, summary: STR }) })
  return { rows, blind, settle }
}

const research = async () => {
  phase('Research')
  const found = await step('harness:R1', `${HEAD}

Your task: build unit R1 of BUILD.md (section 3, "R1. Research"; read it, and DESIGN.md 3.4 and 5.2 on reference figures and their populations, and 5.5 on spikes). You write only: ${MAIN}/docs/yard/research/reference-parity.md, reference-matched-figures.md and reference-spikes.md, the data files ${T}/yard/harness/reference/*.json, and notes at ${MAIN}/docs/yard/research/notes/reference/R1.notes.md. You do not commit. What already exists and must not be redone: ${MAIN}/docs/yard/research/ (the first game's research, a Spire run-data brief among it; list the folder first).

Why: the first design banded the strongest player on Hard with the reference game's beginner figures (its tables were headed "A0 / first run"). The owner: "you should be tuning on hard... A good player, a player who plays with optimal strategy, should be able to beat hard"; "Slay the Spire enemies gain significantly in health over each act"; and of spikes, "Like a demon form in Slay the Spire". So for the reference game (Slay the Spire) at its top difficulty and for winning runs by strong players, find and tag each figure as read (from a source that states it), counted (from data you counted) or inferred (your arithmetic, shown): how its top difficulty differs from its base in raw numbers (the parity table); win rates of strong players at the top difficulty per character, with who and how many runs; enemy HP and damage growth per act, normal, elite and boss; fight length in turns and HP lost per act for winning runs; how often a winning deck "goes off" (scaling per turn through a fight, the big turn) with the cards and relics that do it, each written as a passing control a spike check can be proved on (card, upgrade, turn-by-turn numbers on a starter deck and in a built deck); day-off choices of strong players (smith against rest) by act. Two or three other deckbuilders (Monster Train, Balatro or the like) only where they state a figure Spire lacks. Every figure carries its population (difficulty, player skill, sample, year, version) and its source. Some wikis refuse automated fetches: Fandom pages answer api.php?action=parse&prop=wikitext over curl. Fetch at most a few pages at a time.`,
    { phase: 'Research', model: 'opus', schema: S({ files: ARR, parity: STR, figures: ARR, controls: ARR, gaps: ARR, summary: STR }) })

  const verify = await step('harness:R1:verify', `${HEAD}

Your task: verify a research unit claim by claim. You write only ${MAIN}/docs/yard/research/notes/reference/R1-verify.md and corrections to the three reference files and the json files named below; you do not commit.

The researcher says: ${cut(found.summary, 1500)}; figures ${cut(found.figures, 4000)}; controls ${cut(found.controls, 2500)}; gaps ${cut(found.gaps, 1000)}. Files: ${MAIN}/docs/yard/research/reference-parity.md, reference-matched-figures.md, reference-spikes.md and ${T}/yard/harness/reference/*.json.

For every figure: open its source yourself and confirm the number, its population and its tag (read, counted or inferred); redo each inferred figure's arithmetic; play each passing control forward by hand turn by turn from the card's published text. Mark each confirmed, corrected (with the right value) or unsupported (then it is removed from the json and listed as a gap). A figure whose population is not the top difficulty or not strong players may stay only labelled as such and never as a band for the strongest player. Fetch at most a few pages at a time; Fandom pages answer api.php?action=parse&prop=wikitext over curl.`,
    { phase: 'Research', model: 'opus', schema: S({ file: STR, confirmed: STR, corrected: ARR, removed: ARR, summary: STR }) })
  return { found, verify }
}

const [t, l, r] = await Promise.all([unit(trunk), unit(ledger), unit(research)])
return finish({ trunk: t, ledger: l, research: r })
