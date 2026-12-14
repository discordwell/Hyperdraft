export const meta = {
  name: 'yard-her-mark-words-all',
  description: 'Her Mark, the words, part 2: every string a player reads rewritten or cut in the voice the blind judging chose, section by section, each read cold by a reader who has seen no documents and revised until it reads; then one editor joins them into a keyed table with the build plan for the screens and pictures, and an independent check',
  phases: [
    { title: 'Sections', detail: 'every row of the census in exactly one section' },
    { title: 'Write', detail: 'five writers, one section each' },
    { title: 'Cold read', detail: 'a reader with no documents, then a revision, twice' },
    { title: 'Join', detail: 'one editor: the keyed table, the totals, the build plan' },
    { title: 'Check', detail: 'independent: coverage by tool, routes read aloud' },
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


// ---- yard-70: Her Mark's words, part 2 (every string, by section), in the worktree yard-words
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-words`
const OUT = `${T}/docs/yard/noir/words`
const STD = `${T}/docs/yard/harness/WORDS.md`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is Her Mark, a film noir roguelike deckbuilder (Harrow, 1931). On 2026-12-09 the owner read its opening line, "Read me this carbon. Bring my Dot home.", and wrote: "my guy these words are absolutely insane and you added a whole bunch of claudeslop text as well." The standard every game's text is now held to is ${STD}. Part 1 of the answer is done and decided: a census of every string (${OUT}/census.json, census.md; the tool is yard/tools/words/), a cold read, four competing voices judged blind beside the original (which every judge ranked last), and the decision: ${OUT}/VOICE.md (how this game talks, what each screen carries in words, the story's terms and where each is first shown), ${OUT}/voice-decision.md (the judges, the grafts, what the pictures must now carry, what the owner may still not like) and ${OUT}/first-run.new.md (the first act on the owner's own route, written that way). Read the standard, VOICE.md, voice-decision.md and first-run.new.md whole before anything else: they bind you, and first-run.new.md's lines stand as written unless a reader in this part finds a fault in one. This part rewrites or cuts every other string of the game the same way. What is kept: the premise, the title, the cast, what happens in each act, cutscenes at the seams between acts, every optional step paying, any run's pieces reading as intended whatever cases it drew. What changes: how it is told and how much is told in words. The owner reads by eye: when in doubt, fewer words and a picture.

Where: the git worktree ${T} (branch yard-words; run commands from its yard/ folder; pnpm is installed). The game's id is four-dollars in every path. The story as built: yard/packages/content-noir/src/ (story/, the acts' cases, people, words), yard/games/four-dollars/bible/, the client's strings under yard/packages/client/src. The story's plan for what is not built yet (Acts 2 and 3 are being rebuilt to it; other teams are building parts of it now in ${W}/yard-story, which you never write to): docs/yard/noir/story-v3/STORY.md and BUILD.md. The plan says what happens; its quoted lines are not binding and are rewritten under VOICE.md. In this part nobody changes game code, content or tests: you write only under docs/yard/noir/words/ and yard/tools/words/. Never git stash, reset, clean or rebase. Commit what you write with paths named and push (git push origin yard-words); other writers are committing to the same branch at the same time, so add only your own paths and pull with a merge (never a rebase) if the push is refused. No simulations, no browser. The repository is public: no keys or tokens. Write plainly. Keep notes in docs/yard/noir/words/notes/<your label>.md and continue from them if they exist.`

// ---------------------------------------------------------------------------------------------------------------
phase('Sections')
const SECTIONS = [
  { id: 'act1', what: 'Act 1: every case in its pool on every outcome and flag (lead cards, openings, lines, closes, step names, room names), its people, its boss, its days off and passages, beyond the route first-run.new.md already wrote' },
  { id: 'act2', what: 'Act 2, as the plan rebuilds it (built rows and planned rows): its call, cases, people, water, boss' },
  { id: 'act3', what: 'Act 3 as the plan rebuilds it, the ritual, the last boss, the ending on a won run, and Room 9 (the scenes after a death)' },
  { id: 'seams', what: 'everything between: the title and new-run screens, the black beat, the intro panels in every variant, the act cards, the cutscenes that close and open each act, the office (captions, passages, arrivals), days off, walk lines, the loss and won screens' },
  { id: 'chrome', what: "the game's own words (VOICE.md rule 7): buttons, labels, headings, notices, pencil notes and the tutorial, tooltips, settings, the map, log lines, screen-reader labels, the record notice; and the names of cards, relics, enemies, intents and steps wherever one breaks the standard (slang in a step name, two names for one thing, a name a newcomer cannot read)" },
]
const sections = await unit(() => step('words2:sections', `${HEAD}

Your task: split the census so that five writers can work side by side with no row in two hands and none in nobody's. Add to the census tool (yard/tools/words/) a sections command that writes ${OUT}/sections/<id>.keys.json for these five sections, deciding by each row's act, kind and key, and fails if any row that is not rules or glossary text is in no section or in two:
${SECTIONS.map((s) => `- ${s.id}: ${s.what}`).join('\n')}
Rules and glossary rows (the exact text on cards, relics, statuses and intents) are in no section: they are not rewritten for voice. Write ${OUT}/sections/README.md: each section's row and word counts, built and planned, and for each section the order a player meets its rows on a likely route (so a writer can lay out a read-through), taken from the tool's own walk of the run. Where a row's act or kind in the census is wrong, fix the census tool, not the list. Run it twice; show the two outputs are the same. Commit and push.`, { phase: 'Sections', schema: S({ counts: ARR, unplaced: STR, tool: STR, commit: STR }) }))

// ---------------------------------------------------------------------------------------------------------------
const READERS = [
  { model: 'opus', who: 'someone who plays deckbuilders and has never read a detective novel' },
  { model: 'sonnet', who: 'someone who skips text in games unless it earns the seconds it takes' },
  { model: 'haiku', who: "a friend of the game's maker, shown the game on a laptop, reading each line aloud" },
]
const coldPrompt = (r, s, round) => `Read ${WORKER}/worker.md before anything else (it is about how to work here; it says nothing about the game).

You are ${r.who}. You are helping test a game's text. Open only the two files named here, and do not search the repository.

First read ${OUT}/first-run.new.md once, as a player meets it: it is the start of the game, and it is not what you are judging. Then read ${OUT}/sections/${s.id}.read.md from top to bottom: a later part of the same game, screen by screen (what is on screen, then the words exactly as shown).

For every line of words in the second file, answer three questions, bluntly, with no credit for cleverness:
1. Would a person say this, as written, out loud, to the person in front of them? yes or no; if no, what would a person say, in your own plain words.
2. In your own words, what does it mean, and who is speaking to whom? If unsure, say what you guessed and which word lost you.
3. If this line were gone, would you as a player miss anything you need? yes or no, and what.
Then: what is going on in this part, in three sentences; any name, place or term used before you were told what it is; where you started skimming; the five worst lines and why; anything that reads as if a machine wrote it, and why.
Write your full answers to ${OUT}/cold2/${s.id}.r${round}.md (make the folder) and return the summary: in said_no_lines, every line you answered no to on question 1, quoted exactly.`
const COLD_SCHEMA = S({ said_no_lines: ARR, not_understood: ARR, could_go: ARR, worst: ARR, machine: ARR, skim: STR, story: STR })

phase('Write')
const done = sections ? await pipeline(SECTIONS,
  (s) => step(`words2:write:${s.id}`, `${HEAD}

Your section: ${s.id}: ${s.what}. Its rows are the keys in ${OUT}/sections/${s.id}.keys.json (look each up in census.json); ${OUT}/sections/README.md has the order a player meets them. Four other writers have the other sections; write no row that is not yours, and where your lines depend on another section's (a person first met there, a term first shown there) follow VOICE.md's tables and say what you assumed.

Write, under ${OUT}/sections/:
1. ${s.id}.words.json: one entry for every key of yours: { key, old, new, why } where new is the string as it will be shown, or null when the string is cut, and why is a clause (which rule of VOICE.md, or what now carries it: a picture, a symbol, another line by key). A string you keep unchanged has new equal to old and says why it passes. A new string the screen needs and no row holds (a lead card's one line where an office passage carried it before; a painted paper's words) is an entry with a key of the form new:<screen>:<slot>, old null, and where it goes. Nothing in a new string may be a word count's work: write the sentence the person would say, then cut whole sentences, never words out of one.
2. ${s.id}.read.md: your section as a player meets it on one likely route, screen by screen, in first-run.new.md's exact format (what is on screen in italics, with any change the picture needs in brackets; then the words as shown; a screen with no words keeps its heading). For a section with many drawn cases, the route takes the cases a run most likely meets, and a second part lists every other case's lines the same way under its case's name, so a reader sees every line once.
3. ${s.id}.pictures.md: what a picture or the interface must now carry for your section, one line each, in the manner of voice-decision.md's list.
4. ${s.id}.facts.md: every fact the story needs a player to have from your section (from the bible, yard/games/four-dollars/bible/story.ts, and the plan), and for each where a player now gets it: a line by key, or a picture. A fact nothing carries any more is listed as lost, with whether the story still reads without it.
Read your read-through aloud, line by line, before you finish; rewrite every line a person would not say. Count your section's words before and after with yard/tools/words/tally.ts or the census's word rule. Commit your four files and push.`, { phase: 'Write', schema: S({ rows: STR, cut: STR, words_before: STR, words_after: STR, new_strings: STR, lost_facts: ARR, assumed: ARR, least_sure: ARR, commit: STR }) }),
  (w, s, i) => step(`words2:cold:${s.id}:r1`, coldPrompt(READERS[i % 3], s, 1), { phase: 'Cold read', model: READERS[i % 3].model, schema: COLD_SCHEMA }).then((c) => ({ w, c })),
  (x, s) => step(`words2:revise:${s.id}:r1`, `${HEAD}

Your section: ${s.id}. Another writer wrote it (${OUT}/sections/${s.id}.words.json, .read.md, .pictures.md, .facts.md) and a reader who has seen no documents has read it cold (${OUT}/cold2/${s.id}.r1.md). You revise it. The reader's summary: lines nobody would say: ${cut(x.c.said_no_lines, 2500)}. Not understood: ${cut(x.c.not_understood, 1200)}. Could go: ${cut(x.c.could_go, 1200)}. Worst: ${cut(x.c.worst, 1000)}. Reads as a machine's: ${cut(x.c.machine, 800)}. Skimming: ${x.c.skim}. What they took the story to be: ${x.c.story}. The writer was least sure of: ${cut(x.w.least_sure, 600)}.

For each thing the reader raised: fix it in the four files (the line rewritten as a person would say it, or cut, or the term shown before it is used), or say in one clause why it stands (the reader misread a screen description; a later line answers it). Where the reader's telling of the story is wrong, the words or pictures failed: find where. Do not add words to explain; prefer a cut or a picture. Keep every key. Then read the whole read-through aloud once more yourself. Commit and push. Return what changed.`, { phase: 'Cold read', schema: S({ changed: STR, stands: ARR, words_after: STR, commit: STR }) }).then((rv) => ({ ...x, rv })),
  (x, s, i) => step(`words2:cold:${s.id}:r2`, coldPrompt(READERS[(i + 1) % 3], s, 2), { phase: 'Cold read', model: READERS[(i + 1) % 3].model, schema: COLD_SCHEMA }).then((c2) => ({ ...x, c2 })),
  (x, s) => ((x.c2.said_no_lines || []).length + (x.c2.not_understood || []).length === 0
    ? Promise.resolve({ ...x, rv2: null })
    : step(`words2:revise:${s.id}:r2`, `${HEAD}

Your section: ${s.id}. It has been written, read cold, revised, and read cold a second time by a different reader (${OUT}/cold2/${s.id}.r2.md). You make the last revision. The second reader: lines nobody would say: ${cut(x.c2.said_no_lines, 2500)}. Not understood: ${cut(x.c2.not_understood, 1200)}. Could go: ${cut(x.c2.could_go, 1000)}. Worst: ${cut(x.c2.worst, 800)}. Reads as a machine's: ${cut(x.c2.machine, 800)}. What they took the story to be: ${x.c2.story}.

Fix each in the four files, or say in a clause why it stands. Prefer a cut or a picture to more words. Keep every key. Commit and push. Return what changed and what you left for the editor.`, { phase: 'Cold read', schema: S({ changed: STR, stands: ARR, for_editor: ARR, words_after: STR, commit: STR }) }).then((rv2) => ({ ...x, rv2 }))),
) : []

// ---------------------------------------------------------------------------------------------------------------
phase('Join')
const got = SECTIONS.map((s, i) => ({ s, x: done[i] })).filter((y) => y.x)
const join = got.length > 0 && await unit(() => step('words2:join', `${HEAD}

Your task: join the five sections into the one table the builders will apply, and write the plan for what the screens and pictures must change. You are the editor: you wrote none of the sections.

The sections (files under ${OUT}/sections/, cold reads under ${OUT}/cold2/):
${got.map((y) => `- ${y.s.id}: ${cut(y.x.w.rows, 200)} Words ${cut(y.x.w.words_before, 120)} to ${cut((y.x.rv2 && y.x.rv2.words_after) || y.x.rv.words_after, 120)}. Lost facts: ${cut(y.x.w.lost_facts, 300)}. Second reader still said no to: ${cut(y.x.c2.said_no_lines, 500)}. Left for you: ${cut((y.x.rv2 && y.x.rv2.for_editor) || [], 400)}`).join('\n')}
${got.length < SECTIONS.length ? 'Sections that did not come back and are NOT in the table (say so at the top of your report): ' + SECTIONS.filter((s, i) => !done[i]).map((s) => s.id).join(', ') : ''}

1. Read all five read-throughs in the order a run meets them, after first-run.new.md, as one game. Fix what only shows across sections: one name for one person, house or case everywhere; a term used in one section before the section that shows it; a fact told twice; a person who talks differently in two acts; the seams between acts reading as one story. Change lines in the sections' own files and say which.
2. Write ${OUT}/words.json: every census key that is not rules text, with { key, old, new, why, section }, new null for a cut, plus the new: entries, plus first-run.new.md's lines keyed to their census rows. Extend the tool (yard/tools/words/) with a check that fails if a key of the census is missing from words.json, appears twice, or has a new string that still holds a word VOICE.md's terms table bans ("carbon" in a mouth, a rule number, a workshop word). Run it green.
3. Write ${OUT}/WORDS.md for a person: the totals first (words a player reads in the first ten minutes, in Act 1 and in a whole won run, before and after, counted the same way as census.md; screens with no words; strings cut, kept, rewritten, new), then the whole game's story text in play order, old beside new, by screen.
4. Write ${OUT}/BUILD-WORDS.md: the plan for the builders, as units in the form of docs/yard/noir/story-v3/BUILD.md (each: what it changes, the files as they are on this branch, its check, what it must not touch): applying words.json to the content, bible and tests by key (a tool, so it can be run again after another branch lands); each interface change the voice needs (no case-card screen; arrivals shown in the office with no page; the lead card's portrait and line; drawn states on the map and the steps; the first fight's demonstration; names once a profile; anything the sections' pictures files add), each with the screen checks it must keep green; the pictures to paint or draw, one line each with its key, joined from the sections' pictures files, marked paint (a new picture), set in code (words on a paper, a sign, a ledger row), or exists; and the order to build in so that Act 1 can be played first. Say which units of story-v3/BUILD.md this replaces or changes (its day passages, its calls, its panel lines), unit by unit.
5. Write ${OUT}/facts.md: every fact the story needs, from the sections' facts files and the bible's story checks, and where a player now gets it; anything lost, and your ruling on each.
Commit and push.`, { phase: 'Join', schema: S({ totals: STR, cross_fixes: ARR, keys: STR, check: STR, build_units: ARR, pictures: STR, replaces: ARR, lost: ARR, least_sure: ARR, commit: STR }) }))

phase('Check')
const check = join && await unit(() => step('words2:check', `${HEAD}

You are the independent checker. You wrote none of this. Report: ${OUT}/check.md (commit and push).

The editor says: totals ${cut(join.totals, 600)}; keys ${cut(join.keys, 300)}; the tool's check: ${cut(join.check, 300)}; lost facts ${cut(join.lost, 500)}; least sure ${cut(join.least_sure, 500)}.

1. Coverage by tool: run the census again on this branch and the editor's check; then your own count: every non-rules key in census.json is in words.json once; no new string holds "carbon" in a person's mouth, a rule number, an id, or a workshop word. List what fails.
2. Read aloud: take 120 strings from words.json where new differs from old, spread over the five sections and every kind of screen (take every fifteenth by key order, then add every line a second reader still said no to). For each: would a person say it; is it understood from what a player has seen by then (find where each name and term in it is first shown); is it needed. List each failure with the line a person would say.
3. Pieces: write out three different runs through Act 1 (three sets of drawn cases, one that meets none of first-run.new.md's cases after the cold open) and one through each of Acts 2 and 3, from words.json and the sections' read-throughs, and read each as a player: does the story read as intended from those pieces alone; is any fact needed later never given on that route; does any line assume a case the run did not draw.
4. The plants: put the original line "Read me this carbon. Bring my Dot home." into a copy of words.json, a rule number into another, and a string of 60 words onto a lead card in a third: does the tool's check catch each. A plant it passes is a missing check: add it to the tool with a test.
5. Volume: is the whole run's count honest (recount it yourself from words.json along the tool's route), and where is the game still wordy: name the ten screens with the most words after the rewrite.
Fix small faults in the files; list large ones. Say plainly for the maintainer: is this ready to build, and what would the owner still wince at, worst first, quoting the lines.`, { phase: 'Check', schema: S({ coverage: STR, read_aloud_failures: ARR, pieces: ARR, plants: ARR, volume: STR, wordiest: ARR, fixed: ARR, verdict: STR, wince: ARR, commit: STR }) }))

return finish({ sections, done: Object.fromEntries(got.map((y) => [y.s.id, { before: y.x.w.words_before, after: (y.x.rv2 && y.x.rv2.words_after) || y.x.rv.words_after, r1_no: (y.x.c.said_no_lines || []).length, r2_no: (y.x.c2.said_no_lines || []).length }])), join, check })
