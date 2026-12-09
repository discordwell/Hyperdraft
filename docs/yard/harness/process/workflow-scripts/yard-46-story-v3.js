export const meta = {
  name: 'yard-story-v3',
  description: 'The first game\'s story with its new hook, decided by the maintainer: the detective witnessed the paper that sold the girl. The story written whole with its title, three critics, the revision with the story as data and its checks, then the pictures the hook needs',
  phases: [
    { title: 'Write', detail: 'STORY.md v3, the changes from v2, the picture list' },
    { title: 'Judge', detail: 'three critics' },
    { title: 'Finish', detail: 'the revision, the story as data with its checks, the pictures' },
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


// ---- yard-46: the first game's story, third version: the hook decided
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const J = `${W}/yard-join`
const N = `${W}/yard-new`
const V2 = `${MAIN}/docs/yard/noir/story-v2`
const V3 = `${MAIN}/docs/yard/noir/story-v3`
const ART = `${MAIN}/art-runs/yard-noir`

const DECISION = `The maintainer's decision (2026-12-08), from five competing hooks and three judges (${V3}/hook-*.md, judge-*.md, census.md: read all of them): the hook is the one in ${V3}/hook-augie.md. Ida Pruitt, who cannot read, brings Augie Sloane the 1921 paper that put her daughter Dot on account to the Ragman, and the witness who signed it is Augie. To a friend: "A detective hunts a missing girl. His own signature sold her." It was chosen over the client-who-is-the-villain hooks because this game is begun again every run: a hook that is a reveal is spent after the first run, and a hook that is a guilt stated in the first line ("Start with what I signed.") holds on the fiftieth; and because it is the only one where the case is Augie's by something he did. The faults the judges found in it are fixed, not accepted:
- The title is not Witness My Hand: in a game of cards "my hand" is a pun, and the owner's complaint about the old hook was a tone that winks. The title is Her Mark (the X a woman who cannot read made, with his name around it; the mark the Hill put on Dot's name; said straight), provided a search finds no famous film, novel or game of that name; the fallback is What I Signed. Check and say what you found.
- The villain is on screen in the intro. The owner once said he could not remember the villain's name. The hand that held the pen out to a young patrolman in 1921 wore gray gloves (take the gloves, the homburg and the line of a gentleman who "has something of mine" from ${V3}/hook-free.md); the gloves return at Act 1's close, at the Ball and behind the glass, so the man is known by sight on every run before he is named.
- No law lesson. One line carries the rule ("An X isn't a signature without a witness. I was the witness."), and no screen explains more.
- The carried object has one name that nothing else shares: Ida's carbon. "Paper" stays the trade's word for notes in general.
- The witness column is seen, not only said: the Ragman's book and the Trust's roll keep a witness beside every name, set in code on a picture the player sees on every run, and Augie finds his own name beside two years of them.
- The hook closes in play: a line on the step the player fills at the last boss, as the Ragman has one when Read the debts fills, and an ending line that every won run shows.
- Act 3's threat is felt and lands on Augie, not on Dot a second time: consider that a witness stands surety, so when Dot sues, the Hill calls the note on the man who witnessed it; Dot stays the plaintiff with her own name ("Dorothy Pruitt. Spell it right."). If you find a stronger way to make the last boss's fall felt without making Dot a prize twice, take it and say why.
- Augie's two years at the Ragman's stove are played straight: he did it, he never read one, he is not excused, and the run is what he does about it.
Everything else in the second story stands (${V2}/STORY.md with its outlines and for-the-harness.md): the villain behind three acts, the cast, the cases, the cutscenes at the seams, the ritual, the word budgets. The four dollars are gone from every line, picture and name; no sum replaces them and the hook carries no number.`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir roguelike deckbuilder set in Harrow, 1931, in three acts, until now called Four Dollars. The owner has twice called its hook wrong (${MAIN}/docs/yard/BRIEF.md 5.14 and 5.17, binding):
> I think the $4 is the problem: it's totally inconsistent. It would make sense if it were a little bit of a parody but this seems to be played completely straight otherwise. It's kind of weird. It's not a bad story hook. It just doesn't fit.
> So when the story is updated, make cracking fixes because there's still the $4. This is why we want to decide the story in advance because now the $4 theme is baked into everything and I think it's pretty weak.
His other rulings on story are in BRIEF 5.14: a written story with one villain and a recurring cast; whatever pieces a run shows read as intended; cutscenes between acts; played straight; few words on screen (5.4).

${DECISION}

Where things are: the game as built is in ${J}/yard (read only: another run is changing it); the pictures in ${ART}/final/B (41 of the second story's pictures were painted on 2026-12-07: ${MAIN}/yard/notes/art-topup-4.notes.md); the story checks as code and the first game's story as data on the harness's trunk, checked out for you at ${N} (yard/packages/lint/src/story, yard/harness/checks/story, yard/games/four-dollars/bible/story.ts). The repository is public: no keys or tokens in anything you write. Write plainly: short sentences, the result and not the story of finding it. Never git stash, reset, clean or rebase.`

phase('Write')
const write = await unit(() => step('v3:write', `${HEAD}

Your task: write the story whole, as the document the game will be built from. Files, all under ${V3}/ (do not commit; do not touch the hook-*, judge-* and census files):
1. STORY.md: the second story's document carried over section for section with the new hook worked through every part of it, so that a builder needs no other file: the hook and what stands under it, the intro panel by panel, the thread table of every moment Ida's carbon or the gray gloves are on screen, every act and case as the second story has them with each changed line in place, the seams' cutscenes, the last boss and the ending, Room 9 and the refrain when a run starts again, the office and its prop by act, the ritual, the names. Keep the second story's word budgets and count every new line. Where the decision above leaves you a choice, choose and say why in one line.
2. changes-from-v2.md: every line, case, person, step, relic and screen string that changes, old beside new, with its file in the built game (use ${V3}/census.md, its W1 to W25 and its identifier list, and add what it missed), and the identifiers to rename so that none carries the title or the hook.
3. art-list.md: every picture, as keep, repaint (what changes and why) or new (a painter's sentence), with the picture's key; look at each existing picture before you rule on it. The fewest new paintings that leave no painted picture contradicting its line.
4. title.md: the search for prior use of Her Mark and of What I Signed (films, novels, games, anything a player would know), what you found, and the title that stands; then the title screen's words and the shelf's one line.
Read the game's lines as the player meets them: a run shows the intro once per profile, the black beat and Act 1's call every run, a handful of cases in the order the player chose, each seam's cutscene, and one ending. Tell three runs as the player would tell them afterwards (a loss in Act 1, a win that skipped most optional cases, a win that saw everything) and fix what any of them did not understand.`, { phase: 'Write', schema: S({ files: ARR, title: STR, title_search: STR, hook_line: STR, choices: ARR, changed_lines: { type: 'number' }, pictures: ARR, open: ARR }) }))

phase('Judge')
const LENSES = [
  { id: 'owner', task: `Your lens: the owner. Read his words in BRIEF 5.4, 5.10, 5.14 and 5.17. Would he call this hook weak, odd or a parody anywhere it shows? Is there any line that winks, any sum, any place the old hook still shows through? Is the villain someone he would remember after one run, and why? Does every fight have a reason he would feel? Would he be glad of the title on a shelf? Read every line a player reads, in order, as someone who has never seen the documents.` },
  { id: 'pieces', task: `Your lens: a run is a handful of pieces. Apply every rule of ${V2}/for-the-harness.md to ${V3}/STORY.md: the hook's object traced from the first panel to the last with no gap and no coincidence, every boss's reason felt before its fight, each person introduced before they are named, nothing that reads wrongly when the pool cases around it are missing. Tell five runs (two losses, three wins with different handfuls) and list every line a player in one of them could not have understood, with the fix.` },
  { id: 'build', task: `Your lens: the builder and the painter. Check changes-from-v2.md against the built game in ${J}/yard file by file: is every string that shows the old hook listed, is every identifier, is anything listed that does not exist; what breaks (a save, a recorded run, the trace record, a test that quotes a line) and in what order should it change. Open every picture art-list.md rules on and say whether you agree. Count the image jobs. Say what the story checks will say: run them in your head against the rules in ${N}/yard/packages/lint/src/story and name each that would fail.` },
]
const crit = write ? await Promise.all(LENSES.map((l) => unit(() => step(`v3:judge:${l.id}`, `${HEAD}

Your task: judge the third story. You wrote none of it. Read ${V3}/STORY.md, changes-from-v2.md, art-list.md and title.md in full. ${l.task}

Write ${V3}/critique-${l.id}.md: the faults worst first, each with the line or place and the smallest fix, in the story's own word budgets; then what is right and must not be lost in revision. Do not commit.`, { phase: 'Judge', schema: S({ file: STR, faults: ARR, keep: ARR, verdict: STR }) })))) : []

phase('Finish')
const revise = write ? await unit(() => step('v3:revise', `${HEAD}

Your task: revise the third story from its critiques, then make it data and prove it. The writer's choices: ${cut(write.choices, 1500)}. The critics: ${crit.filter(Boolean).map((c) => `${cut(c.verdict, 400)} Faults: ${cut(c.faults, 1800)}`).join(' | ')}

1. Read ${V3}/critique-*.md in full and fix each fault in ${V3}/STORY.md, changes-from-v2.md, art-list.md and title.md, or say in one line why it stands. Keep what the critics say must not be lost. Count every changed line against its budget.
2. The story as data: in the worktree ${N} (branch yard-new, at the trunk's head; run commands from its yard/ folder; pnpm is installed) rewrite yard/games/four-dollars/bible/story.ts from the third story (it was written from the second), with the hook's object and its words as the hook check needs them. Run every story check (pnpm yard check --check story.<id> --game four-dollars for each of the fifteen, as yard/notes/harness-D2.notes.md shows) and the story tests. On the bible every gate must pass; a method default that fails is fixed in the story or dropped with a reason in the data, as the design allows. Checks that read the built game's content will fail where the game still shows the second story or the old hook: list those failures, they are the sweep's list. Commit your paths on that branch, paths named, and push it (git push origin yard-new). Change no file under yard/harness and none on yard/harness/check-files.txt.
3. Write ${V3}/BUILD.md: the order to build the story into the game once the join branch lands (the second story's ${V2}/BUILD.md is the base: carry its units over with the third story's changes, and add the sweep of the old hook from changes-from-v2.md: strings, pictures, identifiers with their migrations, the wiki, the title screen, the shelf), each unit with its paths, its check and what it must not touch.
Do not commit under ${MAIN}; the maintainer does.`, { phase: 'Finish', schema: S({ fixed: ARR, stands: ARR, title: STR, checks: STR, content_failures: ARR, build_units: ARR, pictures_to_paint: ARR, commit: STR }) })) : null

const art = revise ? await unit(() => step('v3:art', `${HEAD}

Your task: paint what the third story needs, in the main worktree ${MAIN}. The list is ${V3}/art-list.md as revised (its repaint and new rows): ${cut(revise.pictures_to_paint, 2500)}

Work exactly as art top-up 4 did (${MAIN}/yard/notes/art-topup-4.notes.md is the method: model sheets, inpainting from the existing picture where only an object changes, the matte, finals and the manifest; ${MAIN}/docs/yard/noir/style/packet-B.md is the style: an authentic pulp cover, white or cream light, less orange, calm). Paths you own: yard/tools/art/** (rows and tables), art-runs/yard-noir/** except every final/B-frozen-* folder, final/B-standin and review/, and your notes file yard/notes/art-topup-6.notes.md. Image generation only through python3 yard/tools/art/codex_image.py (the owner's own login), batch with -j 3 or single gen calls, one batch at a time on the whole machine: check with pgrep first and wait if another is running. Never run codex login or codex logout, bare sr, sr setup, sr login or sr switch, never restart the subrouter, and do not run pulp_briefs.py --write. If the wrapper says the session has no image tool or a usage limit is hit, stop and report exactly what failed; use no other image service. Words on a picture (the carbon's typed band, a witness column) are set in code by the client, never painted: paint the blank band they sit in.

Open every picture with the Read tool and judge it alone and in place; redo what fails with the reason recorded (at most three tries; one that still fails is listed and not shipped). The old hook's pictures are retired from the catalog, not deleted. Then pnpm art:catalog B and pnpm art:finals B (from ${MAIN}/yard), the art tool's tests, the trunk's art check read-only as top-up 4 ran it, a contact sheet under ${ART}/contact/topup-6/, and a copy of final/B whole to ${ART}/final/B-frozen-story3 (cp -R, removing an older copy at that path first). Commit your tracked paths locally, paths named; do not push. Report each picture delivered or not and every key and manifest field the client needs.`, { phase: 'Finish', model: 'opus', schema: S({ delivered: ARR, not_delivered: ARR, client_needs: ARR, check: STR, frozen: STR, commit: STR }) })) : null

return finish({ write, crit: crit.filter(Boolean), revise, art })
