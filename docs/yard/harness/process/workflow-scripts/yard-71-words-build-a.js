export const meta = {
  name: 'yard-her-mark-words-build-a',
  description: "Her Mark, the words build, part A: the owner's rulings put into the table (period talk kept in names, the lines he was shown), the tool that applies the table to the game by key, and the new pictures the voice needs painted (portraits, Act 1, the seams before Act 2), each checked independently",
  phases: [
    { title: 'Rulings', detail: "the owner's rulings and the check's open lines, in the table" },
    { title: 'Tool', detail: 'apply.ts: the table into the game by key, proved on a copy' },
    { title: 'Paint', detail: 'portraits and Act 1 pictures, one batch at a time' },
    { title: 'Check', detail: 'independent: the table, the tool, the pictures by eye' },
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


// ---- yard-71: Her Mark's words build, part A (rulings, the apply tool, the pictures)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-words`
const TA = `${W}/yard-words-art`
const OUT = 'docs/yard/noir/words'
const STD = 'docs/yard/harness/WORDS.md'

const HEAD = (where) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is Her Mark, a film noir roguelike deckbuilder (Harrow, 1931). On 2026-12-09 the owner read its opening line, "Read me this carbon. Bring my Dot home.", and wrote: "my guy these words are absolutely insane and you added a whole bunch of claudeslop text as well." The standard every game's text is now held to is ${STD}. Every string a player reads has since been rewritten or cut into one keyed table, ${OUT}/words.json (2761 entries; ${OUT}/WORDS.md is its reading copy, VOICE.md how the game talks, first-run.new.md Act 1 screen by screen, BUILD-WORDS.md the plan for building it: units W1 to W13, the pictures in its section 4, the order in section 5, check.md the independent check's report). Later the same day the owner wrote: "Tell me the story; tell me the words you're using so I can iterate on it Period talk is fine, BTW." He will edit lines himself; a line he words is his and is kept. This run is the first part of the build: nothing here changes the game's content or client yet, because another team is still rebuilding the story's screens in ${W}/yard-story (never write there); the table goes into the game once that lands.

Where: the git worktree ${where} (run commands from its yard/ folder; pnpm is installed; the game's id is four-dollars in every path). Use the tools the words work built (yard/tools/words/: census.ts, sections.ts, rewrite-section.ts, join.ts, voice.ts and their tests) and never edit words.json by hand: a string changes in its section's ${OUT}/sections/<section>.words.json and join.ts rebuilds the table. Do not touch yard/harness, yard/runs, yard/games/delve, the anchor game, docs/yard/BRIEF.md or the records. Never run codex login or logout, bare sr, sr setup, sr login or sr switch; never use bare git stash, reset --hard, clean or rebase. Scratch files go in your session's scratchpad, never /tmp. The repository is public: no key or token in anything you write. Keep a notes file (named in your task) that you append to as you go, and continue from it when it exists. Commit as you go and push your branch.`

// The painter starts at once, beside the table's two units: the image plan may end on 2026-12-12.
const paint = unit(() => step('wb:paint', `${HEAD(TA)}

Branch yard-words-art (cut from yard-words; the art folder art-runs/yard-noir is Git LFS, and this worktree holds pointers: pull only the files you need with git lfs pull --include, never the whole folder; pushing new art needs a token: ./infra/giftless/scripts/issue-token.sh --install discordwell/Hyperdraft, from the repository root, and never print it). Notes file: yard/notes/words-art.md. Your task is the part of unit W13 that BUILD-WORDS.md's step 4 needs, and then as much of the rest of section 4 as time allows: the image plan this is painted on may end on 2026-12-12, so paint in this order and keep everything kept as you go:
  1. the portraits (section 4, Portraits): first the faces Act 1's lines need (Big Sal, the Ragman, the Peacoat, Mrs. Daly, Mrs. Kowalczyk, the neighbor, the cobbler, the road kid, Fulton Street's kid if grown, the harbor policeman and the rest of that line, Augie with the paper), then Acts 2 and 3's;
  2. Act 1's pictures (the closes with the found thing in front, the fight-scene additions, the office arrivals, the lead cards' pictures, the boss forms' first frames, the day-off closes);
  3. the seams before Act 2 and the intro (the repaints section 4 names);
  4. Acts 2 and 3, the ending and Room 9.
How: read yard/tools/art (jobs.ts, people.ts, scenes.ts, hub.py, review.py, finals.ts, catalog.ts and their tests) and how the existing finals of this game were made (art-runs/yard-noir: the style the game ships is final/B; docs/yard/noir/style/ holds the style's rules and references), and add the jobs the way the existing ones are written. Images are generated only by python3 yard/tools/art/codex_image.py, with -j 3, one batch at a time: before each batch run pgrep -f codex_image.py and wait while another batch is running (other teams share the plan). Never run pulp_briefs.py --write. A prompt sent to the image service describes only the picture: no person's name outside the fiction, no project or repository name, no path.
Rules for every picture: it matches the shipped style and its measured hue spread (run the art check; the owner has said the default drift is orange and black: measure against the references before keeping anything); words are never painted: a paper, sign, ledger row, masthead or card that carries words is painted blank where the words go, with a flat area large enough for the string words.json gives it, because the words are set in code (W11); no child appears on screen anywhere (Dot is nineteen; Stanley, the road kid and Fulton Street's kid are youths in their late teens, never small children); no painting of one person is reused for another, and an enemy's painting is never a friend's; a portrait is that one person, at the bust framing and ground the existing busts use, so they sit beside a line; the gentleman in gray is painted in a gray homburg and gray gloves, his face never shown before Act 3.
Look at every result yourself (Read the image) before keeping it: reject and repaint a picture that is off style, has painted lettering, extra fingers or faces, a wrong period detail, or would not read at the size the screen shows it (a bust beside a line is small). Keep at most three attempts a picture; list what you could not get. Kept pictures go where finals go, with their manifest and catalog entries, by the tools (pnpm art:finals, pnpm art:catalog; pnpm yard art check and yard/tools/art's tests green). Do not change client code: a later unit wires the pictures; your catalog entries and keys are what it will use, so keep the keys section 4 proposes or say what you renamed.
Commit and push each batch once it is checked, so nothing is lost if the plan ends. Write yard/notes/words-art-report.md: every line of section 4 as painted and kept (with its key and file), painted and rejected, or not reached; the check's numbers; what you would repaint with more time.`, { phase: 'Paint', schema: S({ kept: ARR, rejected: ARR, not_reached: ARR, batches: STR, checks: STR, renamed: ARR, repaint: ARR, commit: STR }) }))

// ---------------------------------------------------------------------------------------------------------------
phase('Rulings')
const table = await unit(async () => {
  const rulings = await step('wb:rulings', `${HEAD(T)}

Branch yard-words. Notes file: ${OUT}/notes/rulings.md. Your task: put the maintainer's rulings below into the table through the section files, then rebuild and check it.

1. Period talk stays (the owner, 2026-12-09: "Period talk is fine, BTW."). The second part read VOICE.md's rule 4 too hard and took the period's words out of names: 'Yard Bull' became 'Railroad Cop', 'Jungle Buzzard' 'Camp Bully', 'Torpedo' 'Hired Gun', 'Flatfoot on the Take' 'Cop on the Take', 'Precinct Dick' 'Precinct Detective', 'the stoolie' 'the informer', 'the dry squad dick' 'the Prohibition detective', 'the harbor dick' 'the harbor detective', 'the gate bull' 'the gate guard', 'the yard bull' 'the railroad cop', 'Mack' 'Razor Man', 'Telephone Slug' 'Nickel for the Phone', 'Off his bindle' 'Go through his bedroll', 'Out past the bulls' 'Out past the railroad cops', 'the road kid' 'the young tramp', and a 'gray homburg' became a 'gray hat' or 'all in gray'. Find every entry whose reason is that a word is slang or of the period (search each why for slang, period, newcomer, homburg, and compare old with new), not only these. The ruling: the name of a person, an enemy, a card, a relic, a case or a step, and anything a character says, keeps its period word (restore the old name, or write a better period one where the old name had another fault such as two names for one thing; 'The Numbers Man' and 'The Packard on Pier Nine' stand). The game's own words stay plain: a button, a note that teaches, a tooltip's meaning, a label a player must read to act (SHOP stays on the button; whether the place on the map is called the Fence under its picture is yours to decide, and say which). One name for one thing still holds, in every act. Where a period name could leave a player unable to act, its tooltip or picture says what it is; no line explains it. Rewrite VOICE.md's rule 4 and its examples to say this, quoting the owner, and make voice.ts and its tests agree (a period word in a name must pass; the bans on "carbon", rule numbers, ids and workshop words stay).

2. The lines the owner was shown. On 2026-12-09 he was sent Act 1's spoken lines as first-run.new.md stood at commit eee8fbd86 (git show eee8fbd86:${OUT}/first-run.new.md), and the editor has changed 31 of them since. He is iterating from what he read. For each changed line decide once: the new line stands where a cold reader did not understand the shown one or it contradicted the story (the Ragman's close, Mrs. Daly's and Bridget's lines, the brakeman's); the shown line comes back where the change only smoothed it or made it plainer than a person talks. These are ruled: Augie's line on intro panel 4 is "I read her all of it but my name." (the judges' touchstone; the check found its replacement "states the turn outright"); "homburg" comes back wherever the man in gray is described by someone who saw him close, and he is painted in one. Write ${OUT}/owner-lines.md for the owner: Act 1 on his route in play order, each spoken line with who says it, and for every line that differs from what he was sent, the line he was sent under it and a clause of why it changed. Plain words, no key names, no rule numbers.

3. The check's open lines (check.md): fix the three read-aloud failures it listed and did not fix (the rest screen's HP sentence, the Casebook name "What the city pays its special police", the day-9 road kid's line); Tuesday's close on every Act 1 run is 37 words and VOICE.md lists its older form as his wrong line: cut it to what he would say to this man at his fire; the labels that are clauses become names; Sorkin's close says the soup kitchens only if he has a reason to. Leave card and relic rules text alone.

4. WORDS.md says, beside its totals, what the check found: the whole-run count walks the built Acts 2 and 3 and is a floor (the plan's story is nearer 1,200 words than 1,074).

Then: node tools/words/join.ts, join.ts --check, census.ts --check, sections --check, the tools' tests (pnpm exec vitest run --config tools/words/vitest.config.ts), tsc -p tools/words. Read Act 1's read-through aloud once more after your changes. Commit and push.`, { phase: 'Rulings', schema: S({ restored: ARR, kept_plain: ARR, shown_lines: ARR, fixed: ARR, fence: STR, checks: STR, least_sure: ARR, commit: STR }) })

  phase('Tool')
  const tool = await step('wb:apply', `${HEAD(T)}

Branch yard-words. Notes file: ${OUT}/notes/apply.md. The rulings unit before you has just changed the table (${cut(rulings, 1500)}). Your task is unit W1 of ${OUT}/BUILD-WORDS.md: the tool that applies words.json to the game by key, yard/tools/words/apply.ts, with its tests, exactly as W1 describes it (read W1, section 0 and section 5 whole). First merge origin/yard-trunk into yard-words (git fetch; git merge --no-ff origin/yard-trunk; resolve by hand if needed; pnpm install only if the lockfile moved) so the tool is built against the game as the trunk has it.

Build the tool, then prove it without leaving the game changed on this branch: in a scratch worktree or a throwaway local branch (deleted afterwards), run it over the built rows, then run the census again and join.ts --check on the new census, the content and client tests (from yard/: the fast gameplay tests, node_modules/.bin/vitest run --project 'game*' --tags-filter '!sweep'; the client's own tests), tsc, and run the tool a second time to show it changes nothing. Count: entries applied, cut fields removed, fields waiting on W3 or W4 (required fields the screens still show), bible lines matched and not matched, test quotes rewritten, entries it could not place and why. Fix the tool until what it cannot place is a short list a person can read. The team rebuilding the story in ${W}/yard-story will land first and move many of these strings: make the tool report, not fail, when a key's text is neither old nor new, so it can be run again on the merged trunk and say exactly what moved.

Commit only the tool, its tests, its notes and a report ${OUT}/notes/apply-report.md (what the dry run changed, by file, and the lists above). The regression test for the owner's report belongs to W1: add it where W1 says, in a form that passes now and still holds once the table is applied (the built game's strings never contain "carbon" once applied; until then it checks the table). Push.`, { phase: 'Tool', schema: S({ applied: STR, cut_fields: STR, waiting: ARR, bible: STR, unplaced: ARR, proof: STR, rerun: STR, commit: STR }) })
  return { rulings, tool }
})

// ---------------------------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------------------------
phase('Check')
const checkTable = table ? unit(() => step('wb:check-table', `${HEAD(T)}

Branch yard-words. You are the independent check of two units that have just finished; you did not write them. The rulings unit reported: ${cut(table.rulings, 2500)}. The tool unit reported: ${cut(table.tool, 2500)}. Notes file: ${OUT}/notes/check-a.md. Report: ${OUT}/check-a.md.

1. The rulings. Read ${OUT}/owner-lines.md as the owner would: is every spoken line of Act 1 on his route there, in play order, with its speaker, and does each differing line show what he was sent (compare with git show eee8fbd86:${OUT}/first-run.new.md yourself)? Read every restored period name where a player meets it (the sections' read-throughs): does any leave a player unable to act; is one thing still called one name across all three acts; did a period word creep into a note, a button or a tooltip's meaning? Read the fixed lines aloud. Plant three faults through a section file in a copy of the tree (the original "Read me this carbon. Bring my Dot home."; a rule number; a period name on a button) and show which the checks catch; a plant that should be caught and is not is a missing check: add it with a test.
2. The tool. In a scratch worktree, run apply.ts on the built rows yourself and judge the result as a reader, not by its own check: open twenty changed strings in the content and the client where they now stand, spread over Act 1, the seams and the chrome, and confirm each is the table's new text in the right field and nothing beside it moved; confirm a cut removed the field and not its neighbor; run the fast gameplay tests, the client's tests and tsc on the applied tree; run the tool twice; then break it on purpose (a key whose text is neither old nor new; an entry whose old text occurs twice in a file; a client key whose line number has moved by three lines) and say what it does in each case. Leave no applied change on the branch.
Fix small faults; list large ones. Say plainly whether the table and the tool are ready for the build that follows the story team's merge, and what would go wrong first.`, { phase: 'Check', schema: S({ owner_lines: STR, names: ARR, plants: ARR, tool: ARR, breaks: ARR, fixed: ARR, open: ARR, verdict: STR, commit: STR }) })) : null

const painted = await paint
const checkArt = painted ? await unit(() => step('wb:check-art', `${HEAD(TA)}

Branch yard-words-art. You are the independent look at the pictures a painter has just kept; you did not paint them. The painter reported: ${cut(painted, 3000)}. Its report is yard/notes/words-art-report.md. Notes file: yard/notes/words-art-check.md; write your findings there and commit it.

Open every kept picture and look at it (Read the image; pull it from LFS if it is a pointer), beside two of the game's existing finals of the same kind (a bust beside existing busts, a close beside an existing scene) and beside the line of section 4 of ${OUT}/BUILD-WORDS.md that asked for it. For each: is it the thing asked for; is it in the shipped style, or would a player see at a glance that it came from another hand (line weight, grain, palette, how faces are drawn); is any lettering painted where the plan sets words in code, and is the blank area there large and flat enough for its string (look the string up in words.json); does anyone read as a child; is a face reused from another person; is the gentleman's face hidden; does it read at the size its screen shows it (shrink a bust to 96 pixels high and look again). Run the art check and the art tools' tests yourself and give the numbers, the hue spread against the references first. Mark each picture keep, repaint (and what to change, in the words a painter needs) or drop. You paint nothing yourself. Say what the wiring unit must know: keys, sizes, which pictures have a blank for words and where.`, { phase: 'Check', schema: S({ keep: ARR, repaint: ARR, drop: ARR, style: STR, checks: STR, wiring: ARR, verdict: STR, commit: STR }) })) : null

return finish({ table, checkTable: checkTable ? await checkTable : null, painted, checkArt })
