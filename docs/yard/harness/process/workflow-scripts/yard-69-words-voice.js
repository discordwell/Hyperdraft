export const meta = {
  name: 'yard-her-mark-words-voice',
  description: 'Her Mark, the words: the owner called the game\'s text insane and overlong. A census of every string a player reads, a cold read by readers who have seen no documents, then four writers rewrite the first act\'s opening in competing voices, judged blind beside the original; one voice and a cut plan come out',
  phases: [
    { title: 'Census', detail: 'every string a player reads, in the order shown, with what was seen before it' },
    { title: 'Cold read', detail: 'three readers who have seen no documents, each on a different model' },
    { title: 'Voices', detail: 'four writers, the same opening, competing voices and cut plans' },
    { title: 'Judge', detail: 'blind, the original among the candidates; then one voice sheet' },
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


// ---- yard-69: Her Mark's words, part 1 (census, cold read, voice bakeoff), in the worktree yard-words
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-words`
const OUT = `${T}/docs/yard/noir/words`
const STD = `${T}/docs/yard/harness/WORDS.md`

const GOAL = `Goal: HYPERDRAFT YARD's first game is Her Mark, a film noir roguelike deckbuilder (Harrow, 1931: Augie Sloane, an ex-cop, is asked by Ida Pruitt, a laundress who cannot read, to find her daughter Dot; the paper that sold the girl ten years ago carries Augie's own signature as witness). On 2026-12-09 the owner opened the build, read the opening line "Read me this carbon. Bring my Dot home." and wrote: "my guy these words are absolutely insane and you added a whole bunch of claudeslop text as well." He is right, and the cause is known: the story was built to checks (a critic asked that the line name the prop on every run; a budget cut every line to about twelve words; judges ranked hooks and structure and nobody read a sentence aloud). The standard the game's text is now held to is ${STD}: read it whole before anything else. The owner reads by eye and wants few words (he has said so since the start: symbols, numbers, pictures; text is the last resort). What is kept unless he says otherwise: the premise, the title, the cast, what happens in each act, cutscenes at the seams between acts, and every optional step paying. What changes: how it is told, and how much of it is told in words at all.`

const RULES = `Where: the git worktree ${T} (branch yard-words, cut from the trunk; run commands from its yard/ folder; pnpm is installed). The game's id is four-dollars in every path. The story as it stands in the game: yard/packages/content-noir/src/story/ (act1.ts, act2.ts, act3.ts, tell.ts, joins.ts, channels.ts), yard/packages/content-noir/src/ (people, words, telling, the acts' cases, the cards' and relics' names), yard/games/four-dollars/bible/, and the client's own strings under yard/packages/client/src. The story's plan, including lines not built yet (three more waves of it are planned, and one is being built right now on another branch): docs/yard/noir/story-v3/STORY.md and BUILD.md. Another team is building in the worktree ${W}/yard-story: never write there, and in this part of the work change no game code, content or test at all: you write only under docs/yard/noir/words/ and yard/tools/words/ (a census tool), plus your notes. Never git stash, reset, clean or rebase. Commit what you write with paths named and push (git push -u origin yard-words). The machine is shared and loaded: no simulations, no browser. The repository is public: no keys or tokens. Write plainly. Keep notes in docs/yard/noir/words/notes/<your label>.md and continue from them if they exist.`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

${GOAL}

${RULES}`

// ---------------------------------------------------------------------------------------------------------------
phase('Census')
const census = await unit(() => step('words:census', `${HEAD}

Your task: the census. Nothing can be rewritten or cut until every string a player reads is on one list, in the order a player meets it.

1. Build a small tool, yard/tools/words/census.ts, that reads the game's own content and writes ${OUT}/census.json: one row for every string a player can read. Take the strings from the data (import the game's pack and story tables, walk them), not by hand, so the list is complete and can be made again after the content changes. For the client's own strings (titles, buttons, notices, tooltips, empty states, the new-run screen, the recording notice, settings, the ending and loss screens) read the client's source; where a string cannot be reached from data, list it by file and line. Each row: a stable key (the content's own path to the string, so a later tool can replace it by key), the text, its word count, the kind of screen it shows on (intro panel, a case's opening, a case's close by each outcome, a line a person says on a channel, a passage in the office, a seam panel, an act card, the ending, a card's or relic's or enemy's name, a tooltip, a button, a notice), who speaks or narrates, when a player sees it (every run; once a profile; only when a named case is drawn; only on a named outcome or flag), and the picture it stands on if any, described in a clause from the art list (docs/yard/noir/story-v3/art-list.md and the catalog).
2. Add the lines the plan holds that are not built yet (docs/yard/noir/story-v3/STORY.md: the seams, the calls, the day passages, Acts 2 and 3 as planned), keyed by where the plan puts them and marked planned. Rules text on cards, relics and statuses is listed with its counts but marked rules: it is not rewritten for voice here.
3. Write ${OUT}/census.md for a person: first the totals (strings and words by kind of screen; how many words a player reads in the first ten minutes of a first run on the most likely route, in the first act, and in a whole won run, with how you counted), then the first run's text in the order met, through the end of Act 1, each line with its kind and count. That ordered read-through is what the cold readers get.
4. Write ${OUT}/first-run.md: only what a player sees, in order, from opening the game to the end of Act 1 on one likely route (name the route and seed if you take one from a recorded run under yard/playtests or the trace): for each screen, one line saying what is on screen (the picture in a clause, the controls), then the words exactly as shown. No keys, no commentary, no documents' names: a reader of this file must know nothing a player would not.
Run the tool twice and show the output is the same. Commit and push.`, { phase: 'Census', schema: S({ tool: STR, strings: STR, words_by_kind: ARR, first_ten_minutes: STR, act1_words: STR, whole_run_words: STR, planned_not_built: STR, first_run_file: STR, surprises: ARR, commit: STR }) }))

// ---------------------------------------------------------------------------------------------------------------
phase('Cold read')
const READERS = [
  { id: 'a', model: 'opus', who: 'someone who plays deckbuilders and has never read a detective novel' },
  { id: 'b', model: 'sonnet', who: 'someone who skips text in games unless it earns the seconds it takes' },
  { id: 'c', model: 'haiku', who: 'a friend of the owner, shown the game on his laptop, reading each line aloud' },
]
const COLD = (r, file, extra) => `Read ${WORKER}/worker.md before anything else (it is about how to work here; it says nothing about the game).

You are ${r.who}. You are helping test a game's text. You know nothing about this game: do not open any file except the ones named here, and do not search the repository. Read ${file} from top to bottom, once, as a player meets it.

For every line of words a player would read, answer three questions, briefly and bluntly, giving no credit for cleverness:
1. Would a person say this, as written, out loud, to the person in front of them (or, for narration, telling it to someone across a table)? yes or no; if no, what would a person say instead, in your own plain words.
2. In your own words, what does it mean, and who is speaking to whom? If you are not sure, say what you guessed and which word lost you.
3. If this line were simply gone, would you, as a player, miss anything you need? yes or no, and what.
Then, at the end: what do you think is going on in this story so far, in three sentences; which five lines were the worst and why; which lines, if any, were good and why; how the amount of text felt (too much, about right, too little) and where you started skimming; and any word or name used before you had been told what it is.
${extra || ''}
Write your full answers to ${OUT}/cold/${r.id}.md (make the folder), and return the summary: in said_no_lines, every line you answered no to on question 1, quoted exactly as shown.`

const cold = census ? await parallel(READERS.map((r) => () => step(`words:cold:${r.id}`, COLD(r, `${OUT}/first-run.md`), { phase: 'Cold read', model: r.model, schema: S({ said_no_lines: ARR, said_no_count: STR, not_understood: ARR, could_go: STR, worst: ARR, good: ARR, amount: STR, story_so_far: STR }) }))) : []
// A reader is seated when the owner's quoted line is among the lines they said nobody would say. They are never told which line that is.
const seated = READERS.filter((r, i) => cold[i] && (cold[i].said_no_lines || []).some((l) => /carbon/i.test(l) && /read me/i.test(l)))
log(`cold readers who flagged the owner's quoted line: ${seated.map((r) => r.id).join(', ') || 'none'} of ${READERS.length}`)

// ---------------------------------------------------------------------------------------------------------------
phase('Voices')
const STANCES = [
  { id: 'told', stance: 'Augie is telling this to a police lieutenant across a desk, years of habit in how a cop gives a statement: plain, in order, what he saw and did. Narration is that statement. People in it talk the way people of their work and schooling talk.' },
  { id: 'picture', stance: 'The picture and the board tell the story; words are captions of last resort. Most screens have no sentence at all, or one. Find how few words the first act can carry and still be understood and felt, and say what the pictures, names and icons must then carry.' },
  { id: 'talk', stance: 'Almost everything in words is somebody talking to Augie, heard the way real people talk: Ida the laundress, a cook, a pawnbroker, a girl of nineteen. Narration is a clause or nothing. Each person sounds like nobody else, and nobody sounds like a writer.' },
  { id: 'warm', stance: 'A plain storyteller\'s voice with some warmth and a little dry humour where a tired detective would have it: full easy sentences, no tough-guy posing, nothing clipped. The player should like Augie by the second screen.' },
]
const coldSum = cut(cold.map((c, i) => c && `Reader ${READERS[i].id} (${READERS[i].who}). Lines nobody would say (${c.said_no_count}): ${cut(c.said_no_lines, 1200)}. Not understood: ${cut(c.not_understood, 700)}. Could go: ${c.could_go}. Worst: ${cut(c.worst, 700)}. Good: ${cut(c.good, 300)}. Amount: ${c.amount}.`).filter(Boolean).join('\n'), 7000)
const voices = census ? await parallel(STANCES.map((v) => () => step(`words:voice:${v.id}`, `${HEAD}

Your task: write this game's opening again, in one voice, as a candidate. Three other writers are doing the same with other voices; blind readers who know nothing of the game will read all of them beside the original.

Your voice: ${v.stance}

What cold readers said of the text as it stands (their full answers are in ${OUT}/cold/):
${coldSum}

Read ${OUT}/census.md and ${OUT}/first-run.md, the story as it is told now (the content's story files and docs/yard/noir/story-v3/STORY.md for what happens and who the people are), and the standard again. Then write, under ${OUT}/voices/${v.id}/:
1. voice.md, one page: how this game talks, as rules a second writer could follow without you, with three lines that are right and three that are wrong for each rule, and how each named person talks (Augie, Ida, Dot, and three others you meet in Act 1), each from who they are. No rule may be a word count for a line.
2. cut.md: for each kind of screen in the census, what text it carries in your version: which kinds lose their text entirely, which keep one sentence, which keep more and why the player needs it. Give the first act's total words before and after. The owner said a whole bunch of text was added; a version that keeps the amount is not an answer. But a story the player cannot follow is not an answer either: say what carries each fact that you take out of the words (the picture, a name, an icon, a later line).
3. first-run.md: the same first run as ${OUT}/first-run.md, screen by screen in the same order and the same plain format (what is on screen, then the words exactly as shown; a screen whose words you cut still appears, with no words), in your voice, from opening the game to the end of Act 1. Change what is said and how much; do not change what happens, who the people are, or what any fight or reward is. Where the picture must change to carry a fact, say so in the screen's description line in brackets.
4. Read your first-run.md aloud to yourself line by line before you finish: every line a person would not say gets rewritten. Then list, honestly, the three lines you are least sure of.
Commit and push your folder.`, { phase: 'Voices', schema: S({ voice: STR, words_before: STR, words_after: STR, cut_summary: STR, carries: ARR, least_sure: ARR, sample: ARR, commit: STR }) }))) : []

// ---------------------------------------------------------------------------------------------------------------
phase('Judge')
const cands = STANCES.map((v, i) => ({ v, r: voices[i] })).filter((x) => x.r)
// Blind labels: the original is among them, unlabeled as such.
const LABELS = ['K', 'M', 'P', 'R', 'T']
const blind = await unit(() => step('words:blind-pack', `${HEAD}

Your task: make the blind pack for the judges. You judge nothing and change no words.
Copy these files to ${OUT}/blind/ under the given letters, byte for byte except that any bracketed note about a changed picture is kept: ${OUT}/first-run.md as ${LABELS[2]}.md; ${cands.map((c, i) => `${OUT}/voices/${c.v.id}/first-run.md as ${[LABELS[0], LABELS[1], LABELS[3], LABELS[4]][i]}.md`).join('; ')}. Check that no file names its writer, its voice, a document, or says which is the original; if one does, remove only that mention. Write ${OUT}/blind/KEY.md with which letter is which (the judges are told not to open it). Commit and push. Return the key.`, { phase: 'Judge', model: 'haiku', schema: S({ key: STR, files: ARR, commit: STR }) }))

const JUDGES = [
  { id: 'j1', model: 'opus', who: READERS[0].who },
  { id: 'j2', model: 'sonnet', who: READERS[1].who },
  { id: 'j3', model: 'haiku', who: READERS[2].who },
  { id: 'j4', model: 'opus', who: 'someone who reads a lot of crime fiction and has no patience for imitation of it' },
  { id: 'j5', model: 'sonnet', who: 'someone for whom English is a second language, fluent in everyday speech' },
]
const judged = blind ? await parallel(JUDGES.map((j) => () => step(`words:judge:${j.id}`, `Read ${WORKER}/worker.md before anything else (it is about how to work here; it says nothing about the game).

You are ${j.who}. You are helping choose the text for a game. You know nothing about this game: open no file except the ones named here (never KEY.md), and do not search the repository.

Five versions of the same opening of the same game are in ${OUT}/blind/: K.md, M.md, P.md, R.md and T.md. Each shows, screen by screen, what is on screen and then the words a player reads. What happens is the same in all five; the words differ, and so does how many there are. Read each one whole, in the order ${['K, M, P, R, T', 'T, R, P, M, K', 'P, K, T, M, R', 'M, T, K, R, P', 'R, P, M, T, K'][JUDGES.indexOf(j)]}.

For each version: (1) list every line a person would not say as written, with what a person would say; (2) say in two sentences what is going on in the story and whether you had to guess; (3) say where you started skimming or wanted the words gone, and where you wanted a word that was not there; (4) quote its best line and its worst.
Then rank the five from the one you would most want on screen while playing to the least, with one sentence each. Say which single version reads most like a machine wrote it, and why. Say what the best version still gets wrong, and which lines of the others you would take into it.
Write your full answers to ${OUT}/judges/${j.id}.md and return the summary.`, { phase: 'Judge', model: j.model, schema: S({ ranking: ARR, most_machine: STR, followed: ARR, best_still_wrong: ARR, take_from_others: ARR, skim_points: ARR }) }))) : []

const sheet = blind && await unit(() => step('words:voice-sheet', `${HEAD}

Your task: decide the game's voice and its cut plan from the blind judging, and write them so that five writers can rewrite the whole game the same way. You are the referee: you wrote none of the candidates.

The key (which letter was which; ${LABELS[2]} was the original): ${cut(blind.key, 600)}
The judges (full answers in ${OUT}/judges/):
${cut(judged.map((g, i) => g ? `${JUDGES[i].id} (${JUDGES[i].who}): ranking ${cut(g.ranking, 500)}; most like a machine: ${g.most_machine}; best still wrong: ${cut(g.best_still_wrong, 500)}; take from others: ${cut(g.take_from_others, 500)}; skim: ${cut(g.skim_points, 300)}` : `${JUDGES[i].id}: no answer`).join('\n'), 7000)}
The candidates' own notes: ${cut(cands.map((c) => `${c.v.id}: ${c.r.voice} Words ${c.r.words_before} to ${c.r.words_after}. ${c.r.cut_summary}`).join('\n'), 3000)}
The cold read of the original: ${cut(coldSum, 2500)}

1. Check the judging first. A judge who ranked the original (${LABELS[2]}) first or second, or who did not list its "Read me this carbon" line among the lines nobody would say, is set aside: say who and why. If the original did not come last or next to last among the judges left, stop and say so plainly at the top of your report: the standard is not being read the way the owner reads it.
2. Pick the base voice by the judges left, and graft what they asked for from the others. Where judges split, decide and give the case for the other side.
3. Write ${OUT}/VOICE.md, at most two pages: how this game talks (rules a writer can follow, each with right and wrong lines taken from the candidates, never a word count for a line); how each recurring person talks; what each kind of screen carries in words (the cut plan: which kinds have no words, one sentence, more) and what carries each fact taken out of the words; the terms of the story's own and where the game first shows each one before any line uses it; and the lines the judges liked best, as touchstones.
4. Write ${OUT}/first-run.md's successor, ${OUT}/first-run.new.md: the first run through the end of Act 1 in the decided voice (start from the winner, apply the grafts and every fix the judges asked for), in the same plain format.
5. Write ${OUT}/voice-decision.md: the judges' table, who was set aside, the decision, each graft and its source, the words in the first act before and after, what a picture must now carry (each a line for the art list), and what you are least sure the owner will like, worst first.
Commit and push.`, { phase: 'Judge', schema: S({ judging_sound: STR, original_rank: STR, base: STR, grafts: ARR, set_aside: ARR, words_before: STR, words_after: STR, pictures_must_carry: ARR, opening_lines: ARR, least_sure: ARR, commit: STR }) }))

return finish({ census, cold, seated: seated.map((r) => r.id), voices: Object.fromEntries(cands.map((c) => [c.v.id, c.r])), blind, judged, sheet })
