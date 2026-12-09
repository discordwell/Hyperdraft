export const meta = {
  name: 'yard-hook',
  description: 'The first game\'s hook and title, replaced: the owner has twice called the four dollars weak. Five independent hooks with titles, three critics, a census of every place the four dollars lives, and a ranked recommendation for the maintainer to decide from',
  phases: [
    { title: 'Draft', detail: 'five hooks from five angles, and the census' },
    { title: 'Judge', detail: 'three critics, then a ranked recommendation' },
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


// ---- yard-45: the first game's hook and title, replaced
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const J = `${W}/yard-join`
const V2 = `${MAIN}/docs/yard/noir/story-v2`
const OUT = `${MAIN}/docs/yard/noir/story-v3`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir roguelike deckbuilder set in Harrow, 1931, in three acts, called Four Dollars. Its hook and title are a washerwoman, Ida Pruitt, bringing a private detective, Augie Sloane, four dollars. The owner has now called that hook wrong twice, and it goes. His words, binding (${MAIN}/docs/yard/BRIEF.md 5.14 and 5.17):
> I think the $4 is the problem: it's totally inconsistent. It would make sense if it were a little bit of a parody but this seems to be played completely straight otherwise. It's kind of weird. It's not a bad story hook. It just doesn't fit.
> So when the story is updated, make cracking fixes because there's still the $4. This is why we want to decide the story in advance because now the $4 theme is baked into everything and I think it's pretty weak.
Between those two messages the story was rewritten (${V2}/STORY.md, with its outlines, critiques and for-the-harness.md) and that rewrite chose to keep the four dollars, as a debt, and to keep the title (its section 2). The owner's second message overrules that choice. Everything else in the rewrite stands unless a new hook needs it changed: one villain behind three acts, the recurring cast, the cases, the cutscenes at the seams, the ritual. The owner's other rulings on story are in BRIEF 5.14: a written story with one villain and a recurring cast; whatever pieces a run shows must read as intended; cutscenes between acts; the story is played straight.

What a hook is here: the reason this case is Augie's from the first panel, stated in one sentence, whose stakes fit a story played straight; one person or one object that the run carries from its first panel to its last (rule 11 of ${V2}/for-the-harness.md) and that the title names or follows. It must tie to the villain's scheme, give the last boss a reason to fall that the player feels, and sit naturally on what the player does (opening cases, following leads, filling a case's steps, drinking, the same case begun again every run: the game's Room 9 refrain "from the top"). The game as built is in ${J}/yard (packages/content-noir for the story's strings and cases, packages/client for the intro, the office and the end screens); the pictures are in ${MAIN}/art-runs/yard-noir/final/B (41 of the rewrite's pictures were painted yesterday: ${MAIN}/yard/notes/art-topup-4.notes.md).

Where: write only under ${OUT}/ (make the folder if it is missing), your own file. Read everything else; change nothing else; do not commit; run no git command that writes. The repository is public: no keys or tokens in anything you write. Write plainly: short sentences, the result and not the story of finding it. Read ${MAIN}/docs/design/brand.md before proposing a title.`

const R = S({ file: STR, hook: STR, titles: ARR, title: STR, why_it_fits: STR, changes_to_story: ARR, pictures: ARR, risks: ARR })

const ANGLES = [
  { id: 'person', task: 'Your angle: the hook is a person. The run is about getting one named person back, or finding what was done to her, and the title follows her or what holds her. Dot Pruitt is the obvious one in the rewrite; say whether she is the right one.' },
  { id: 'object', task: 'Your angle: the hook is an object of power that the villain needs and the city fears: the book of names, the paper, the thing Dot lifted. Everyone wants it, Augie has it or is hired to find it, and the title names it.' },
  { id: 'city', task: 'Your angle: the hook is a small job that opens onto the whole city. A routine piece of work for a client who is not what they seem, and by the end of Act 1 it is plain what the job really was. The title names the place, the institution or the arrangement.' },
  { id: 'augie', task: 'Your angle: the hook is Augie Sloane himself. His name is on the paper too, or he signed something, or he was there in 1921. The case is one he cannot refuse because it is already his. The title follows what he owes or what he did.' },
  { id: 'free', task: 'Your angle: none given. Find the strongest hook you can for this story and this game, even where it changes more of the rewrite than the other angles would; say exactly what it changes and why that is worth it.' },
]

phase('Draft')
const [drafts, census] = await Promise.all([
  Promise.all(ANGLES.map((a) => unit(() => step(`hook:${a.id}`, `${HEAD}

Your task: one hook for this game, worked out whole, in ${OUT}/hook-${a.id}.md. ${a.task}

First say in five lines why the four dollars fail, from the owner's two messages and from the game as a player meets it (is it the smallness of the sum beside a story of bought children and a town in hock, the fee, a number as a title promising a wry tone, a hook that is an anecdote and not a stake?). Then:
1. The hook in one sentence, and the same in the eight to twelve words a player would say to a friend.
2. The intro, panel by panel, in the words the player reads (the rewrite's panels and word budgets are in ${V2}/STORY.md; keep its budgets).
3. The thread: a table of every moment the hook's person or object is on screen from the first panel to the ending (Act 1's call, the Act 1 boss, each seam's cutscene, Act 3, the ending, the office between cases, the refrain when a run starts again), with the line said there. It must never recur by coincidence.
4. Three titles, each two or three words at most, each checked against existing films, novels and games so it is not somebody's famous title (search; say what you found), and your pick with the reason. A title that needs explaining fails.
5. What changes in the rewrite, section by section, and what stays word for word. Be exact: which cases, which lines, which people, the relic named Four Dollars, the office prop, the end screens.
6. The pictures: which existing pictures still serve, which need repainting, which new ones are needed (look at the intro and story panels in the art set before you say).
7. The risks: where this hook could read as weak, as parody, or as a coincidence, and the line or beat that guards against each.
Be bold: a hook the owner would repeat to someone. Do not hedge between two; choose.`, { phase: 'Draft', schema: R })))),
  unit(() => step('hook:census', `${HEAD}

Your task: the census of the four dollars, in ${OUT}/census.md. Find every place the four dollars, the phrase, the title Four Dollars or an identifier built from them lives, in ${J}/yard (code, content, tests, the wiki's data and pages, the client's screens, the text game, the manifests under games/, the harness's fixtures and ledger rows), in ${MAIN}/docs/yard, in the art set and its catalog and briefs (${MAIN}/art-runs/yard-noir and ${J}/yard/tools/art), in the audio credits, and in anything that names the game to the outside (the shelf, a page title, a URL path, the play server). Count them by kind and list them:
1. Words a player reads (every string, with its file and what screen shows it).
2. Pictures that show the four dollars or exist because of them (look at each candidate picture; a prompt is not evidence).
3. Identifiers: ids, file and folder names, keys in saves and run logs, the game's id in manifests and commands. For each say what breaks if it changes (a save, a recorded run, a trace record, a URL someone has) and whether a rename needs a migration.
4. Documents and tests that quote it.
Then say what a sweep would be for a new hook and title: which changes are text only, which need a picture, which need a migration, a safe order, and what should not be renamed at all because nothing a player sees depends on it (the owner's ruling for later games is that no identifier should carry the title or the hook; say what it would cost to make that true here and whether it is worth it). The join branch is being changed by another run right now: read only.`, { phase: 'Draft', model: 'opus', schema: S({ file: STR, counts: ARR, player_words: { type: 'number' }, pictures: ARR, identifiers: ARR, sweep: ARR, do_not_rename: ARR }) })),
])

const got = ANGLES.map((a, i) => ({ id: a.id, r: drafts[i] })).filter((x) => x.r)

phase('Judge')
const LENSES = [
  { id: 'owner', task: `Your lens: the owner. Read his two messages again and BRIEF 5.10, 5.14 and 5.17. For each hook: would he call it weak, odd or a parody? Does its stake fit a story played straight? Would he repeat it to someone? Is the title one he would be glad to see on a shelf beside other games? Say which hook he would have picked on day one, had it been shown to him then, and why.` },
  { id: 'pieces', task: `Your lens: a run is a handful of the story's cases in an order the player chose. Apply the rules of ${V2}/for-the-harness.md to each hook: does the hook read as intended from any handful, is the hook's person or object traced from the first panel to the last with no gap and no coincidence, does every act's boss fall for a reason the player has felt, and does starting the run again still make sense with this hook? Play three imagined runs for each (a short loss in Act 1, a win that skipped most optional cases, a win that saw everything) and say what the player understood.` },
  { id: 'cost', task: `Your lens: cost and the game as built. Read ${OUT}/census.md${census ? '' : ' (it may be missing: the census did not come back; then read the code yourself)'}. For each hook: how many of the rewrite's cases, lines and people change, how many pictures are repainted or new (the owner's image plan may end within days, so count them), what it does to the mechanic's words (cases, leads, steps) and to the 41 pictures painted yesterday, and which hook reuses the most of what exists without being the weaker for it.` },
]
const crit = await Promise.all(LENSES.map((l) => unit(() => step(`hook:judge:${l.id}`, `${HEAD}

Your task: judge the hooks. You wrote none of them. Read every ${OUT}/hook-*.md in full. ${l.task}

The hooks: ${got.map((x) => `${x.id}: "${cut(x.r.hook, 300)}" (title: ${cut(x.r.title, 60)})`).join('; ')}.

Write ${OUT}/judge-${l.id}.md: each hook's strongest point and worst fault under your lens, a ranking with reasons, the best single idea in each losing hook that the winner should take, and for each title whether it stands on its own. Try to break your first choice before you keep it.`, { phase: 'Judge', schema: S({ file: STR, ranking: ARR, first: STR, why: STR, grafts: ARR, titles: ARR, worst_faults: ARR }) }))))

return finish({ drafts: got.map((x) => ({ id: x.id, hook: x.r.hook, title: x.r.title, titles: x.r.titles, why: x.r.why_it_fits, changes: x.r.changes_to_story, pictures: x.r.pictures, risks: x.r.risks })), census, judges: crit.filter(Boolean) })
