export const meta = {
  name: 'yard-harness-hh',
  description: "YARD harness unit HH: what the HG check left open: a gate that reads facts written before it took the trunk, a cold read that fails period talk in a mouth and passes it on a button, four guards cut from stage texts, asks a fixer names in other forms, and the shell asks filed after HG began (keys under the intro, a lost tooltip, a neighbour's wrapper read as a veil, card text that leaves a third of the face blank, the keyline in a walk, a drag across a resize, the pace with motion off); two builders, then an independent check that merges them",
  phases: [
    { title: 'Build', detail: 'two builders, disjoint files' },
    { title: 'Check', detail: "independent: merges both, then the second game's slice on the real path" },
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


// ---- yard-75: HH, in the worktrees yard-hh-a and yard-hh-b (branches of the same names, cut from the trunk at HG's merge)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const RUN = `${W}/yard-trunk/yard/runs/delve`
const WT = (x) => `${W}/yard-hh-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Its second game (id delve, drawn by the client shell, yard/packages/shell) is at the end of its first browser slice (stage T7). The last harness unit, HG, answered most of what that stage asked of the harness and is on the trunk: read yard/notes/harness-HG.md and, whole, its independent check yard/notes/harness-HG-check.md with yard/notes/hg-check.notes.md: the check proved on the real path what is still wrong and gives exact lines. This unit closes that list and the asks still open to the harness in ${RUN}/asks.jsonl (status open, to harness; each says what was seen and what is wanted; the slice's reports under ${RUN}/results/T7/ explain them). The owner has asked that both games be carried to the end without waiting for him (${MAIN}/docs/yard/BRIEF.md 5.18, 5.20: a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand; 5.9: he will not playtest for defects, so what a check passes must really be right; 5.21 and 5.22 on words: the standard is docs/yard/harness/WORDS.md, and "Period talk is fine, BTW."). The harness names no game, and a fix that only moves a game's problem into the game is not an answer.

Where: the git worktree ${WT(x)} (branch yard-hh-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hh-${x}); fetch and merge origin/yard-trunk before you finish. Two builders work side by side; yours owns ${files}. Keep out of the other's files; a line you need in one of theirs goes in your report for the checker, who merges both. Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only; a look-fix round is working in ${W}/yard-trunk-lanes/graphics now), and never edit yard/games/delve, yard/runs/delve or yard/packages/client (the first game's client, which another team is changing). The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. The machine is shared and loaded: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure; never stop a process by pattern (pkill): only one whose id you started. Scratch in your session's scratchpad, small; git lfs pictures stay pointer files unless a step reads them. Every real defect gets a regression test, every new check a plant it must catch, and every stage text you change still passes yard/harness/brief/test. The first game (four-dollars) must read and play exactly as before unless an item says otherwise: say how you showed it (its text digest leaves out the item 'run expert regular 1063010', which stalls for hours in Act 3). The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })

phase('Build')
const [A, B] = await parallel([
  () => unit(() => step('hh:build:gate', `${HEAD('a', 'yard/harness (run, cmd, checks, plants, stages, readers, brief, shapes), yard/loops, docs/yard/harness')}

Your unit: HH-A. Notes file: yard/notes/harness-HH-a.notes.md. Report: yard/notes/harness-HH-a.md. In this order (the first stands between the slice and its gate today):
1. The check's defect 1. The gate merges the trunk into the lane and then reads facts the round wrote before the merge; when the merge changed the module that writes facts, every screen gate reads "examined 0" and a fix round opens on nothing the stage did (this is what opened T7's second round, and HG's own merge will set it off again). Mend the gate at the cause: facts a gate reads are the ones written by the facts module the gated tree holds; when they are not (the walker's id differs, or the build's), the gate records them again itself before it reads them, says so in its log, and a screen gate that examines nothing fails as "nothing examined", never as the stage's defect, and opens no fix round. Reproduce it first on a copy of the lane's real records as the check did; plants for each case.
2. Defect 5: an open item names its ask in the forms fixers really write (read the fixers' reports under ${RUN}/results/T7/ for the forms: in parentheses, in a list, after "waiting on"); an item is "waiting" only when what it describes is the ask's own subject, so an own defect that mentions a filed ask in passing still goes round: decide the rule (the shapes' ITEMS take an ask field, as HG-A left for the integrator: is it there; the fixer's duty in harness/brief/roles.ts says to name it), and hold it with the check's cases.
3. Defect 4: the four guards cut from the stage texts to fit the page come back in other words within the page: F6 (a fix that moves a band is not made; nothing new is built), J1 (it builds nothing new), T7 (the slice takes nothing from another game's). Then read every other text HG changed against its version before HG (git diff 7be0fcdf0..HEAD -- yard/harness/stages) for any other guard lost to the word limit.
4. Defect 3: the cold-read check is inverted on WORDS.md's rule about a game's own way of talking: it fails period talk in a speaker's mouth (a word the reader has not been taught, as "yard bull" in "The yard bull ran him off the freight, so he walked the rest.") and never fails a period word on a button (labels are sampled one in three and readers pass it). Mend both: the reader is told the game's period and trade, and that a period word in what a person says or in a name is not a fault when the sentence around it is one a person would say (the third question still asks whether the player loses something they need); the game's own words to the player (buttons, labels, notes, tooltips' meanings) are all read, not sampled, against the list of period and trade words the game's voice page states, by rule first and reader second. Names are on the route (the check found none of 165 were). Calibrate again on the first game's old and new lines (origin/yard-words:docs/yard/noir/words/words.json; that branch has since restored its period names: fetch it) with the check's own three cases as plants, and give the rates. Say what F5 and F6 now tell a fixer to do with a failed line, so they cannot strip a game's voice: a line fails on "would a person say it" or "understood cold", never on a period word alone.
5. Defect 6 and the table: yard/notes/harness-HG.md's table gains the asks it missed, each with what answers it or that it is open.
Finish: tsc clean for the harness, the harness suites (unit, stage, lanes-run, machine, briefs, screen and readers, shell, contract, dry run), pnpm full on the fixture game.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hh:build:shell', `${HEAD('b', 'yard/packages/shell (src, gfx, test), yard/harness/scaffold, yard/packages/core, yard/packages/protocol')}

Your unit: HH-B. Notes file: yard/notes/harness-HH-b.notes.md. Report: yard/notes/harness-HH-b.md. Each is an open ask; reproduce each in a real browser on the fixture game (or the bench) before you change anything, and show it gone after:
1. T7-intro-keys (the worst): no key reaches the game, and no undo, while the run's introduction is drawn over the page, or under any layer that takes the page (a drawer, a held cutscene); a plant that presses a game key under the intro must change nothing.
2. T7-tip-nested: a tooltip inside a tooltip's anchor (a card's rarity corner inside the card) no longer loses the outer one.
3. T7-cover-wrapper (the check's defect 2, with its one-clause mend): an element that holds a neighbouring card is not a veil over this one; it needs a facts plant (an overlapping fan must read shown; a real veil over the fan must still read hidden).
4. T7-card-text-fill: a card's text is sized to its face: the numbers that decide a turn are not the smallest text on the screen while a third of the face is blank; measure before and after on the fixture and on a scratch build of the second game's slice (branch yard/delve/T7, read only), at 1024, 1280 and 1440.
5. T7-keyline-walk: the keyline follows the body through a walk (no dark double behind a figure walking back from a blow); frames before and after.
6. T7-drag-resize: a card held mid-drag keeps to the pointer across a resize.
7. T7-off-pace, ruled by the maintainer: with motion off, a turn's replay is brisker, not only stiller: no wind-up lead and no hit stop, and each hold only as long as its number needs to be read (state the rule and the times; a game's beats can read the level); the play spec's checks at OFF still pass.
8. T7-shell-words: the three shell words a newcomer trips on, under WORDS.md (a rarity's tooltip says what the rarity means for the player, the settings drawer's last heading, the names on a card's face).
9. What HG left of T5-chassis-text (listed in yard/notes/harness-HG.md, "not built"): "HP" beside a game's "health"; "Exhausted: N" on a game with things standing on a board; a lone foe's number; a status named in an intent before its note; the story line that says no story yet: each by the game's Words, never its id, and the first game's text unchanged.
Finish: tsc clean for every package you touched, their tests, the shell's suites, pnpm gfx and pnpm gfx:input on the fixture game, the first game's text digest and trace gate, pnpm game for the first game at 2 workers.`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B) ? await unit(() => step('hh:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HH-check.md; the unit's report yard/notes/harness-HH.md (each ask by id with one sentence that answers it in the words its answer will carry and the commit, each item built without an ask, what is not built, what delve's lanes must change to use it). Notes: yard/notes/hh-check.notes.md. Builder A (the gate, the asks rule, the stage texts, the cold read)${A ? ` says: ${cut(A, 2200)}` : ' stopped: its items are not built; say so'}. Builder B (the shell)${B ? ` says: ${cut(B, 2200)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hh-a): git fetch; merge origin/yard-hh-b and origin/yard-trunk by hand, reading both sides; make the changes each left for you; tsc for the workspace (pnpm typecheck) and the harness suites at the merged head.
1. The gate, on the real path: copy the second game's run folder and its graphics lane as they stand into scratch (never write to the live ones), merge this branch into the copy's lane as the gate would take the trunk, and run the stage's gate (pnpm yard check --stage T7 --game delve against the copy): does it record the facts again by itself, say so, and then judge the slice on what it draws; what is red, and is each red the harness's (a defect here), delve's own (name the file), or a plant doing its job. Then the case HG's check reproduced: facts from an older walker left in place.
2. The asks rule: a made-up run folder with open items in each form the real fixers wrote (take ten from ${RUN}/results/T7/*/p*/fixer.md), one own defect that mentions a filed ask in passing, one that names an ask that does not exist.
3. The cold read: your own sample of the first game's lines; the owner's line planted mid-act ("Read me this carbon. Bring my Dot home.": must fail); "The yard bull ran him off the freight, so he walked the rest." in a hobo's mouth (must pass); "Yard Bull" as an enemy's name (must pass); "YARD BULL" as a button's label (must fail). Read ten answers: a reader's, or boilerplate.
4. The stage texts: read each changed one as the agent who will be handed it.
5. Builder B's items, each by your own break in a real browser on the fixture: a game key and Ctrl+Z under the intro; the nested tooltip; a fan of overlapping cards and a real veil; a walk after a blow; a drag across a resize; a turn at OFF timed against LIGHT.
6. The first game: text digest without the stalled item, the trace gate, pnpm game at 2 workers, its wiki byte for byte.
Push yard-hh-a. Say plainly for the maintainer: which asks are answered, which are not, and what T7's gate will do when it is next run on the live lane.`, { phase: 'Check', schema: S({ merged: STR, gate: ARR, asks_rule: ARR, cold_read: ARR, texts: ARR, shell: ARR, first_game: STR, answered: ARR, not_answered: ARR, delve_must: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, check })
