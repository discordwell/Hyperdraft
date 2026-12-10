export const meta = {
  name: 'yard-harness-hn',
  description: "YARD harness unit HN: everything the owner said while iterating on the earlier games is carried by the harness into a new game (an audit of every remark against what a new game's stages are told and checked for, then the gaps closed as rows, brief lines and checks, then an independent cold read of a new game's briefs)",
  phases: [
    { title: 'Audit', detail: 'six readers, one source each, read only' },
    { title: 'Join', detail: 'one gap list, each gap tried against what a new game is told' },
    { title: 'Build', detail: 'two builders, disjoint files' },
    { title: 'Check', detail: 'independent: merges both, reads a new game cold' },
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


// ---- yard-83: HN, in the worktrees yard-hn-a and yard-hn-b (branches of the same names, cut from the trunk at 8505dccdf)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const WT = (x) => `${W}/yard-hn-${x}`
const MEM = '/Users/discordwell/.claude/projects/-Users-discordwell-Projects-HYPERDRAFT/memory'
const AUD = 'yard/notes/hn-audit'

const GOAL = `Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it: the first (four-dollars, "Her Mark", the reference), the second (delve, a block world) and the third (beast, started 2026-12-10, at its story and style stages). The owner said on 2026-12-10 (${MAIN}/docs/yard/BRIEF.md 5.27, the run's row LN20): "the point of this is both because I like the concept but mostly it's to test the harness. I want you to take all of the iterations that I've done on both this and her mark and use that because ultimately what I want to do is be able to one-shot these roguelikes." So: every instruction, complaint, verdict and preference he gave while the first two games were built must reach a NEW game through the harness, with nothing said twice: as a check that gates a stage, a line in the briefs of the stages it bears on, a default the scaffold writes, or a judge the stage names. A remark that lives only in a game's own rows (scope game:four-dollars or game:delve), in a note a maintainer filed by hand, in a saved lesson, or in a row whose holder is "pending" reaches no new game today. The owner's words are in ${MAIN}/docs/yard/BRIEF.md (section 5, dated, verbatim; 5.1 to 5.27), the ledger is yard/harness/ledger/rows.json (228 rows: id, quote, rule, mark, binding, scope, holder; held.ts and schema.ts say what a holder is; pnpm yard ledger check reads it), the stages a brief-held row is carried to are yard/harness/intake/carry.json, the checks are yard/harness/checks (registry.ts), and the briefs are written by yard/harness/brief/generate.ts from yard/harness/stages/*.md.`

const RULES = (x) => `Where: the git worktree ${WT(x)} (branch yard-hn-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live runs: read only), and never edit yard/games/delve, yard/games/beast, yard/runs or yard/packages/client. Never run git stash, reset, clean or rebase. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation. The machine is shared and loaded, with 47 GB of disk free: at most 2 workers, no browser unless your item needs one, ports outside 4832 to 4870; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern. Scratch files go under ${W}/yard-hn-scratch/${x}/ (it exists; outside every checkout), never /tmp. The repository is public: no key or token in anything you write. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.`

const HEAD = (x) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

${GOAL}

${RULES(x)}`

// ---- Audit: six readers, each one source, each writes one table and changes nothing else
const TABLE = `Write one table, a row for each distinct remark of the owner in your source (split a message into its remarks; join repeats): (1) his words, quoted, with where they are (BRIEF section, row id or file); (2) the lesson for ANY roguelike deckbuilder the harness builds, in one plain sentence, or "this game's alone" with the reason (a fact of one game's theme, cast or numbers is that game's alone; the reason he asked for it is usually a lesson for every game: "the card that pays for being played last behind anything" is a first-game card, and "no card scales by itself with nothing arranged" is the lesson); (3) what holds the lesson for a new game TODAY, found by looking, not by guessing: the ledger row ids that carry it with each row's scope and holder kind, the registered check ids that would fail on it for a game with no rows of its own (grep yard/harness/checks and the registry; say at which stage each gates), the stage texts and brief lines that say it (grep yard/harness/stages and yard/harness/brief), a scaffold default; (4) the gap, exactly one of: none (a gate or a carried brief line holds it for every game) | pending (a row exists, every-game, and nothing holds it: holder pending or none) | scoped (held or written for one game only) | by-hand (it reached a later game only because a maintainer filed a note by hand: name the note) | missing (no row at all) ; (5) what should hold it: check:<an existing id, or a new id with what it would read and whether that is cheap> | brief:<the stages whose briefs must say it> | default:<path the scaffold writes> | judge:<which reader at which stage>, preferring a check wherever a machine can read it, and a brief line carried to the stages that decide it otherwise. Be exact and short; no cell over two sentences. Change no file but your table and your notes. Return the counts and the ten gaps you judge would cost a new game most.`
const ASCHEMA = S({ file: STR, remarks: STR, counts: STR, worst_gaps: ARR, could_not_read: ARR })
const reader = (key, source) => () => unit(() => step(`hn:audit:${key}`, `${HEAD('a')}

You are one of six readers of the audit. You write only ${AUD}/${key}.md (make the folder) and your notes file ${AUD}/${key}.notes.md, and you commit and push nothing: the join step commits the folder. Your source: ${source}

${TABLE}`, { phase: 'Audit', schema: ASCHEMA }))

phase('Audit')
const audits = await parallel([
  reader('first-game-rows', `the 82 ledger rows whose scope is game:four-dollars (yard/harness/ledger/rows.json), read beside docs/yard/harness/owner-ledger.md (the first sweep of his words, 2026-12-02 to 12-06) and BRIEF 1 to 5.12. For each row: is the rule a fact of that one game, or a lesson that any game needs? A row scoped to the first game that is a lesson is the commonest gap.`),
  reader('pending-rows', `the every-game ledger rows whose holder is pending or none (about 58), and the every-game rows held by a default or a stop: for each, does anything a new game runs or reads carry it today, and what is the cheapest thing that would? Read yard/harness/ledger/H2.notes.md for why they were left pending.`),
  reader('brief-late', `${MAIN}/docs/yard/BRIEF.md sections 5.13 to 5.27 (2026-12-06 to 12-10: the roguelike story from pieces, tuning on Hard against the best play, bold design and one step further, the site and its picker, anonymous run records, the words a person would say (also docs/yard/harness/WORDS.md and ${MAIN}/docs/yard/noir/words/), the first run that loses, hidden intent, scaling with more than one arranged way to break the game, a first hand with a defence, a last boss that acts, harder fights that pay and are marked, the run page drawn so the choice is plain, an introduction of pictured screens, the block world's look, the third game's premise and tone, the map of branching paths). Every remark, not only the headings.`),
  reader('second-game', `the second game's run, read only: ${TRUNK}/yard/runs/delve/late-notes.md (61 rows; the owner's and the maintainer's, many of them the owner's words carried by hand into one game: each of those is a by-hand gap unless an every-game row and holder now carry it), ${TRUNK}/yard/runs/delve/asks.jsonl and ${TRUNK}/yard/runs/beast/asks.jsonl (what stages asked the harness for), ${TRUNK}/yard/runs/beast/late-notes.md (LN12 to LN16 and LN24 are a maintainer's notes for one game: which of them is a rule for every game that takes a real person's kind of work as a send-up, a licensed source, or a second run of a panel stage?), and yard/notes/harness-H*.md "not built" lists.`),
  reader('saved-lessons', `the lessons saved outside the repository about how he wants these games built, read only: every file ${MEM}/feedback_*.md and ${MEM}/project_hyperdraft_yard.md (each is his words with why and how to apply), and the Key Findings at the bottom of ${MAIN}/claudepad.md. Also the balance findings he was told and accepted (yard/notes on tuning; BRIEF 5.23 and 5.24): what the lab measures for scaling (yard/notes/harness-HJ.md: discover:routes, the bold bands) and whether a new game's mechanic and tuning stages are gated on them without a note by hand.`),
  reader('what-a-new-game-is-told', `the other side of the audit: what a new game is told and checked for with no row of its own. In ${W}/yard-hn-scratch/audit/ make a scratch game (read yard/harness/test/dryrun/session.ts and yard/harness/brief/test for how the tests write briefs with a scratch runs folder; do not touch the real runs) and write the briefs of EVERY stage of the graph for it (T0 to F8, first round). For each stage list: the ledger row ids its briefs name and the sentence each is given; the checks that gate it and the checks that are advisory (harness/graph.ts and the registry); the judges and readers it names. Then the reverse map, which the join step will lean on: for every every-game row of the ledger, the stages whose briefs name it and the checks bound to it, and a list of every-game kept rows that reach NO brief and NO check. Your table's rows are ledger rows here, not remarks; keep the five columns where they fit. Say how long a stage's briefs are in lines and which are near their page limit (harness/brief/test holds the limits), because every carried line costs room.`),
])

phase('Join')
const got = audits.filter(Boolean)
const join = got.length >= 4 ? await unit(() => step('hn:join', `${HEAD('a')}

You are the join step of the audit, and its adversary. Six readers each wrote a table under ${AUD}/ in this worktree (first-game-rows, pending-rows, brief-late, second-game, saved-lessons, what-a-new-game-is-told); ${got.length} of 6 returned: ${cut(got, 4200)}. Read all the tables whole. Notes file: ${AUD}/join.notes.md.
1. Merge them into one list of lessons, ${AUD}/LESSONS.md and ${AUD}/lessons.json (one object a lesson: id (a short slug), lesson (one plain sentence), quotes (his words, each with its source), rows (ledger ids that carry it now, with scope and holder kind), today (what a new game is told or gated on, from the what-a-new-game-is-told table, or "nothing"), gap (none | pending | scoped | by-hand | missing), hold (check:<id> | brief:<stages> | default:<path> | judge:<who at which stage>), new_check (true when the check does not exist), cost (small | medium | large), stages (the stages it bears on)). The same lesson found by three readers is one entry.
2. Try every gap before you keep it: open the checks and the stage texts yourself and look for the thing that would catch it for a game with no rows of its own. A reader who said "missing" without grepping is wrong half the time; a reader who said "none" because a row exists whose holder is pending is wrong too. Mark each kept gap with what you ran or read.
3. Order the gaps by what they would cost a new game the owner plays cold (he will not playtest for defects; a lesson he already paid for, met again, is the worst outcome), and split them into two build lists with no file in common: A, the ledger and the briefs (rows re-scoped to every game or newly written, with his words as the quote; holders that bind: a brief line carried to the stages that decide it, an existing check; the stage texts where a rule belongs in the text itself), and B, new checks worth building now (a machine can read it from the game's data, the facts a loop already records, or a screen's frame; small or medium; each with the stage it gates and a plant), at most twelve, the rest named as pending with the check they wait for.
4. Say what the audit could not read or settle, and which lessons conflict with each other (his later words outrank his earlier ones; say which).
Commit ${AUD}/ with paths named and push (git push -u origin yard-hn-a).`, { phase: 'Join', schema: S({ lessons: STR, gaps: STR, list_a: ARR, list_b: ARR, conflicts: ARR, unread: ARR, commit: STR }) })) : null

phase('Build')
const BS = S({ built: ARR, rows: STR, for_checker: ARR, not_built: ARR, open: ARR, commit: STR })
const TAIL = (x, files) => `Commit as you go with paths named and push (git push -u origin yard-hn-${x}); fetch and merge origin/yard-trunk before you finish (another harness unit, HM: a set of lanes for each game, a scratch folder for each seat, is landing on the trunk while you work: it changes yard/harness/run, cmd, brief and stages; read both sides of any conflict and keep both). Two builders work side by side; yours owns ${files}. Keep out of the other's files; a line you need in one of theirs goes in your report for the checker, who merges both. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words; docs/yard/harness/WORDS.md is the standard for any sentence a brief gives a seat to write to a player. Finish: pnpm typecheck clean; node_modules/.bin/vitest run --config harness/test/vitest.config.ts (310 pass at your base), --config harness/brief/test/vitest.config.ts (74), --config harness/checks/story/test/vitest.config.ts (50), --config harness/test/dryrun/vitest.config.ts (29; about five minutes); pnpm yard ledger check ok; pnpm game for the first game and the stub at 2 workers.`
const [A, B] = join ? await parallel([
  () => unit(() => step('hn:build:ledger', `${HEAD('a')}

Your unit: HN-A, the ledger and the briefs. Notes file: yard/notes/harness-HN-a.notes.md. Report: yard/notes/harness-HN-a.md. The audit is ${AUD}/LESSONS.md and lessons.json in this worktree (git pull first); the join step says: ${cut(join, 3000)}. Its list A is yours. In this order:
1. The rule that keeps this from happening again, in structure and not in a note: a remark the owner makes about one game is a lesson for every game unless the row says why it is that game's alone. Name the data shape first (a field on a game-scoped row that holds the reason; where intake's reading gives it: harness/intake/types.ts Remark has everyGame; what pnpm yard note --by maintainer must give when it files the owner's words for one game), make pnpm yard ledger check fail on an owner's game-scoped row with no reason, and fill the reason for the rows the audit says are truly one game's. A maintainer's note that carries the owner's words into one game by hand (the second game's scaling rows carried to the third as LN13 and LN14 are the case) must have nowhere to live but an every-game row. Write the design and what you rejected in docs/yard/harness/DESIGN.md beside the ledger's sections.
2. Close list A: re-scope the lessons to every game (keep the game's own row where the game's fact differs from the lesson, and add the lesson as its own row with his words), write the missing rows with his words exactly as BRIEF has them (the ledger check holds a quote against its source: read how, and add BRIEF's later sections as a source if they are not one), and bind each: an existing check where one reads it; else a brief line carried to the stages that decide it (carry.json), written so a seat that has never seen the earlier games knows what to do and what the owner said when it went wrong, in one or two sentences; a rule that belongs in a stage's own text goes there. Leave a row pending only with the check it waits for named (list B's, or a later unit's).
3. Room: the briefs have page limits (harness/brief/test). Do not raise a limit to make room; say a rule once where it is decided and by id elsewhere; if a stage's carried rows no longer fit, group them under the stage's own headings and show the before and after line counts for every stage in your report.
4. The proof, as a test that stays: for a scratch new game with no rows of its own, every kept every-game row held by a brief line is named in the brief of each stage it is carried to, and no kept every-game row is held by nothing unless it names what it waits for. Then render every stage's briefs for a scratch game into ${W}/yard-hn-scratch/a/briefs/ and say, lesson by lesson from lessons.json, where a new game now meets it.
5. Say what the third game's stages will now be told that they were not (its story T2 and style T6 are about to run again and its mechanic T3 is next), and what its hand-filed notes LN13 and LN14 become.
${TAIL('a', 'yard/harness/ledger, yard/harness/intake, yard/harness/brief, yard/harness/stages, yard/harness/cmd/note.ts and ledger.ts, and DESIGN.md')}`, { phase: 'Build', schema: BS })),

  () => unit(() => step('hn:build:checks', `${HEAD('b')}

Your unit: HN-B, the checks. Notes file: yard/notes/harness-HN-b.notes.md. Report: yard/notes/harness-HN-b.md. The audit is on the branch yard-hn-a (git fetch; read it with git show origin/yard-hn-a:${AUD}/LESSONS.md and lessons.json; do not merge that branch). The join step says: ${cut(join, 3000)}. Its list B is yours: lessons a machine can hold, each built as a registered check with a plant that fails it and a clean case that passes, gating the stage where the thing is decided, advisory earlier where the data is not there yet (read harness/checks/registry.ts and two recent checks with their plants, e.g. the bold bands of yard/notes/harness-HJ.md and screen.intro-read, for the house shape; the harness names no game, and a check reads the game's own data, the facts a loop records, or a frame). Build them in the join's order, the cheapest and most costly-if-missed first; for each say what it reads, what a game must declare for it (the shell's Game type or the contract, if anything), and prove it on the fixture game or the stub, and by running it read-only against the first two games' data to see what it says of them (a check that fails the first game on something the owner has accepted is wrong or needs the row's reason: say which). Among them, unless the join found them already held: the golden rule of a map of branching paths (the owner, BRIEF 5.27: the paths and the kind of every stop are seen ahead, so a route through the act can be planned: read from the run's map as the shell draws it, at every size; it asks nothing of a game whose run has no such map); a harder fight is marked before it is chosen and pays more than a plain one (5.24); the last boss does something every turn (5.24: "just kind of sits around and does nothing"); no page before the game with one choice (5.21); a first hand is never without a defence against a first-turn attack, or the game says why (5.24). Do not edit yard/harness/ledger/rows.json or carry.json: for each check give the checker the exact row id and holder line that binds it. What you do not build, name with what it would read.
${TAIL('b', 'yard/harness/checks, yard/harness/plants, yard/harness/graph.ts and targets.ts, yard/loops, yard/packages/shell (src, gfx, test), yard/packages/lint')}`, { phase: 'Build', schema: BS })),
]) : [null, null]

phase('Check')
const check = (A || B) ? await unit(() => step('hn:check', `${HEAD('a')}

You are the independent checker and the one who merges. You built none of this, and you fix only small defects, each with a test. Report: yard/notes/harness-HN-check.md; the unit's report yard/notes/harness-HN.md (for the maintainer and, in its first screen, for the owner in plain words: how many of his remarks were read, how many a new game already met, how many it meets now and by what, how many are one game's alone, what is still pending and what it waits for; then each lesson by id with where a new game meets it; what each live game's lanes must do to use it; the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice). Notes: yard/notes/hn-check.notes.md. Scratch: ${W}/yard-hn-scratch/check/. Builder A${A ? ` says: ${cut(A, 2600)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2600)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hn-a): git fetch; merge origin/yard-hn-b and origin/yard-trunk by hand, reading both sides; bind each of B's checks to its row as B asks; pnpm typecheck, the four harness suites, pnpm yard ledger check at the merged head.
1. The cold read, which is the unit's proof. Make a scratch new game with a theme of your own choosing (not one of the three) and write every stage's briefs. Then, WITHOUT reading the audit first, take the owner's words in ${MAIN}/docs/yard/BRIEF.md section 5 from the top, remark by remark, and for each ask: would a team that had only these briefs and these gates have made the mistake he complained of, or missed the thing he asked for? Answer from the brief's own lines and by running the check on a plant where there is one. Only then compare with ${AUD}/lessons.json and list what the audit missed. Every "yes, they would repeat it" is a finding; fix the small ones (a row, a carried line) with the test that holds them and name the rest.
2. The structure: file an owner's remark for one scratch game with no reason through intake and through pnpm yard note: the ledger check fails and says what to give; with a reason it passes; with everyGame it lands in the next scratch game's briefs.
3. The briefs still fit: every stage's brief against its page limit, before and after; read three stages' briefs whole (the mechanic T3, the acts A4, the slice T7) as the seat would and say whether the carried rules read as one voice or as a pile, and what you cut.
4. Each new check: its plant fails, its clean case passes, it asks nothing of a game that has no such thing, and what it says of the first two games' data read-only.
5. The first game: text digest, the trace gate, pnpm game at 2 workers, its wiki byte for byte against the trunk.
6. The third game, read only (${TRUNK}/yard/runs/beast): which rows its next stages' briefs will gain, whether any new gate would stop a stage it has already passed (say which and whether that is right), and what its hand-filed notes LN13 and LN14 now duplicate.
Push yard-hn-a. Say plainly which lessons a new game now meets, which it still does not, and why.`, { phase: 'Check', schema: S({ merged: STR, cold_read: ARR, missed_by_audit: ARR, structure: ARR, briefs_fit: ARR, checks: ARR, first_game: STR, third_game: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ audits: got.length, join, A, B, check })
