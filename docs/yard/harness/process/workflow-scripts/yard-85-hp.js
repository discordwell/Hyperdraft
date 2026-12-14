export const meta = {
  name: 'yard-harness-hp',
  description: "YARD harness unit HP: what unit HO left open and what the live games' last rounds asked (a scene on reaching a row of the map and a stop that gives a prize; a gate that a map game's rules can be met; the routes measure pooled over draws of filler; the shell's frame for a game dressed as something watched; a reading for painted scenes; the balance read after the owner plays; the checks the live games' next stages wait on); three builders, then an independent check that merges them",
  phases: [
    { title: 'Build', detail: 'three builders, disjoint files' },
    { title: 'Check', detail: 'independent: merges all three, then each item by its own break' },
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


// ---- yard-85: HP, in the worktrees yard-hp-a, yard-hp-b and yard-hp-c (branches of the same names, cut from the trunk after HO's merge)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const BEAST = `${TRUNK}/yard/runs/beast`
const DELVE = `${TRUNK}/yard/runs/delve`
const WT = (x) => `${W}/yard-hp-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it: the first (four-dollars, "Her Mark", the reference, drawn by yard/packages/client), the second (delve, a block world, drawn by the shell, yard/packages/shell; its mechanic is being built in text, T4, after its fourth mechanic round) and the third (beast: a parody host of challenge videos who is a monster loose in a containment site and cages everything; its story and style have passed and its mechanic T3 is being drafted; its run is travelled on a map of the Site's floors). The owner's aim (${MAIN}/docs/yard/BRIEF.md 5.27): "take all of the iterations that I've done on both this and her mark and use that because ultimately what I want to do is be able to one-shot these roguelikes." He will not playtest for defects (5.9), so what a check passes must really be right; a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand (5.18, 5.20); words a player reads follow docs/yard/harness/WORDS.md (5.21, 5.22). The harness names no game: a fix is for any game, with the game's own data in the game's folders. The last unit, HO, is on the trunk: read yard/notes/harness-HO.md whole (what it built, "Not answered", "Not built"), then harness-HO-check.md, and harness-HO-c.md for the map. This unit closes what HO left open and the asks to the harness still open in ${BEAST}/asks.jsonl and ${DELVE}/asks.jsonl (status open, to harness; pnpm yard ask --game <id> --list from ${TRUNK}/yard prints them; each says in full what was seen and what is wanted).

Where: the git worktree ${WT(x)} (branch yard-hp-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hp-${x}); fetch and merge origin/yard-trunk before you finish (the live games' run records land there while you work). Three builders work side by side; yours owns ${files}. Keep out of the others' files; a line you need in one of theirs goes in your report for the checker, who merges all three. A new check of yours needs its ledger row: append the row to yard/harness/ledger/rows.json with pnpm yard note or by the ledger's own tools and touch no other row; the checker merges the three ledgers by reading both sides. Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live runs: read only; stages are working there now), and never edit yard/games/delve, yard/games/beast, yard/runs or yard/packages/client. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation: an image tool is tested with a stand-in command, never the real one. The machine is shared and loaded, with 40 GB of disk free: at most 2 workers, one browser at a time, ports outside 4832 to 4870; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern. Scratch files go under ${W}/yard-hp-scratch/${x}/ (it exists; outside every checkout), never /tmp. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token and no path that names an account in anything you write. Reproduce each item on the fixture game (yard/games/stub-map for the map), the stub or a scratch copy before you change anything, and show it gone after, with a plant or a test that holds it. Name the data shape first for anything new and write down what you set aside. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })
const FIN = `Finish: pnpm typecheck clean (33 projects at your base); the suites of what you touched; node_modules/.bin/vitest run --config harness/test/vitest.config.ts (363 pass at your base), --config harness/brief/test/vitest.config.ts (84), --config harness/checks/story/test/vitest.config.ts (50), --config harness/test/dryrun/vitest.config.ts (31; about eight minutes); pnpm yard ledger check ok; the first game's text digest and trace gate unchanged; pnpm game for the first game, the stub and stub-map at 2 workers.`

phase('Build')
const [A, B, C] = await parallel([
  () => unit(() => step('hp:build:map', `${HEAD('a', 'yard/packages/core, yard/packages/protocol, yard/packages/sim, yard/packages/players, yard/packages/discover, yard/games/stub-map and the other fixture games as your examples, yard/harness/checks/content and the bands that read the routes result (find them: yard/harness/targets.ts routes.line, bold.spike-proved, bold.routes), with their plants')}

Your unit: HP-A, the run on a map and the routes measure. Notes file: yard/notes/harness-HP-a.notes.md. Report: yard/notes/harness-HP-a.md. In this order:
1. beast's ask T2-plan-settled, the two things HO's map could not say. (a) A scene that plays on reaching a row of the map whatever room is taken (the third game's story plays one at a row of each floor, and its two rooms every path runs through are where an act's midpoint and late scene play: docs/yard/beast/story/synthesis.md section 6, read only). Give the core the event and the content the way to declare it (a scene by row, with the other run layers' scenes untouched), the text game prints it, the players pass it, a save taken on it resumes on it. (b) A stop whose kind gives a prize with no fight (the story's Stores room; every game of this kind has one): what a stop's kind may do becomes data a game declares from the core's actions (a fight, a harder fight, a rest, a study, the shop, a prize, the last fight), with the game's own word and its own pay for each, so a game adds a kind without a change in the core. Say what the third game's A1 writes for its seven kinds, and check its whole settled plan (rows 0 to 12, one room on rows 0, 1, 6 and 10, a rest row at 11, the stair at 12, a kind shown as Unknown, a flag only for a hard fight walked past, held by a later fight's enemy slot) can be declared with no gap; where one remains, close it or say exactly what is missing.
2. A map whose rules cannot be met is made anyway after forty tries, and only a game's own test says so (harness-HO.md, "Not built"). Make it a harness check for every game whose content declares a map (at the stage that writes the content and after: read how checks name their stages): over many seeds and every act, the map's own faults are empty, every stop reaches the last fight, every route meets a real choice, and every kind the game declares appears often enough to be met (state the measure). With a plant. Show it pass on stub-map and fail on rules that cannot be met.
3. The routes measure reads one draw of filler. pnpm discover:routes (packages/discover) draws four hands of three filler cards from the pool's cards that are not scalers, at one seed, and the bands bold.spike-proved and bold.routes read that one draw. In the second game's fourth mechanic round (${DELVE}/results/T3/r4/p0/referee.md, finding 1, read it whole) the starter's scaler read "arranged" at the tool's own seed and "self-starting" at 4 of 12 seeds, because the pool's common cards feed its count: a pass today can turn when the pool changes. Decide, with what you set aside, what filler is for a scaler whose count common cards feed (cards that do not touch the scaler's count; or the reading pooled over many draws with the share of draws that start by themselves printed; or both readings printed side by side) and make the tool and the bands read it so that the verdict does not turn on the seed: the same verdict at twenty seeds on the fixture, and a plant scaler that starts by itself only on some draws fails. The owner's test is in ${MAIN}/docs/yard/BRIEF.md 5.24 ("that guy just kind of scales by itself"; "you want them to have more than one way"): a scaler that needs nothing arranged must fail, a scaler that needs its partners must pass, and a pool where any three common cards are its partners must be said plainly as what it is. Print what the new reading says of the second game's lane as it stands (${W}/yard-trunk-lanes/gameplay, read only, on a scratch copy).
4. The players on a map: HO measured a planned route against a random one on a copy of the fixture whose fights hurt (56% against 25%). Make that measure a band a map game is held to at the stage that sizes its fights (a map whose choices do not matter breaks the owner's golden rule in spirit: BRIEF 5.27), with its line stated in targets and a plant; say what line and why.
${FIN}`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hp:build:frame', `${HEAD('b', 'yard/packages/shell (all of it), yard/tools/art, yard/harness/checks/art and yard/harness/checks/screen with their plants, yard/harness/scaffold')}

Your unit: HP-B, the shell's frame and the art check's scenes. Notes file: yard/notes/harness-HP-b.notes.md. Report: yard/notes/harness-HP-b.md. Read the asks in full in ${BEAST}/asks.jsonl. In this order:
1. beast's ask T6-video-bar. The third game's screen is dressed as a video its hero hosts: the kept style's packet (docs/yard/beast/style/packet-gloss.md section 2, read only) and its composed screens (${W}/yard-trunk-lanes/graphics/art-runs/yard-beast/style/gloss/screens, read only: look at 1-the-Deep-Cells-fight and 4-the-run at 2560 wide) show a top bar with the host's picture at its left, dress items that are a glyph, a number and one short word and are neither a resource nor a control (one of them counts something in the run's state), a second line under the bar labelled Route in three parts filled by the share of the run done, the stage standing inside a rounded window on a page, a scene's picture and lines drawn in that same window, a caption over the stage when someone speaks, and an end-turn control that is the game's own drawing with the plain words End turn. The shell's run bar draws a glyph and a number with the word in a tooltip (packages/shell/src/ui/RunBar.tsx). Answer the ask's question first, in the report and in the shell's own documents: which of these a game's skin and client draw themselves and which the shell gives, by one rule a later game can apply (what must be checked by the screen checks is the shell's or is declared to it; pure dress is the skin's). Then build what the shell gives, for any game: name the data shape first (what a game declares for its bar: a picture, items marked as dress with a word, a progress line of parts; a frame the stage and a scene both stand in; a speaker's caption), keep every existing game's screens pixel for pixel (the second game's and the fixture's gfx and input loops unchanged), and make the screen checks read it: a dress item is never counted as a resource or a control and never looks pressable (a check that fails one that does), a word shown at rest counts toward the words-at-rest line, the Route line fires nothing. Show it on the fixture in a real browser at 1024 by 768 and 1440 by 900.
2. The owner asked that a fight read at a glance as something being watched while every control keeps its plain meaning (the third game's notes LN17, LN18, LN24, LN26, LN28 in ${BEAST}/late-notes.md, read only). Whatever the shell gives for (1) must let a game do that loudly: say, with two composed examples on the fixture, how far a skin can dress the frame before a screen check stops it, and that the checks stop the right things (a control whose meaning is lost, a fake control, a fight harder to read).
3. beast's ask T6-scene-line: no line of the art check holds a scene, a painted picture shown whole on a screen (an intro picture, an act's close); both painted drafts moved their scenes out of the screens folder so nothing read them. A reading for a folder of scenes: its hues held to the style's own, and a busy line of a scene's own recorded on scenes the owner has accepted (the first game's intro and act pictures are accepted: read them, read only, and record from them where the game's references allow), so a scene is measured as a scene and never hidden from the screens' lines; a scene found under a style with no reading fails rather than passes unread. With a plant. Say what it reads of the third game's kept scenes and the second game's, read only.
4. HO's defeat look that stays left one thing: the cage seen arriving from above waits on the mechanic stage's word. Do not build it; say what the stage table would need if it is asked.
${FIN} Also the shell's suites, pnpm gfx and pnpm gfx:input on the fixture games.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hp:build:checks', `${HEAD('c', 'yard/harness (all of it but checks/art, checks/screen, checks/content, scaffold and the routes bands), DESIGN.md and the stage texts, yard/tools/play-server and what reads a recorded run')}

Your unit: HP-C, the stop page's balance read and the checks the next stages wait on. Notes file: yard/notes/harness-HP-c.notes.md. Report: yard/notes/harness-HP-c.md. In this order:
1. The balance read after the owner plays (the row B5.23-balance-read, told to A6 and F3, waiting on a stop part; BRIEF 5.23 and 5.24 whole). When he plays a stop's build, the play server records his runs (yard/tools/play-server; the records are in ${MAIN}/yard/playtests/runlogs, read only: the owner's own runs of the first two games are there). The next stop page, and a command the session can run the moment he says he played, reads them and says in plain words and few numbers: how far each run got and where it ended, which cards and choices he took most and which never, which one line of play did most of his damage and what share (his complaint "it just kind of happens" was one card dealing most of it), how much of each fight's intent was hidden from him and whether he used the answer the game gives, how his results sit against the reference player's on the same seeds and difficulty (replayed from the record where the record allows), and what in it departs from the targets. It is a reading for the maintainer and the owner, never a gate. Prove it on his recorded runs of the second game (read only) and on a scratch game; a record of an older build that cannot be replayed is said so, never guessed.
2. On the first game's stop page, 36 lines by speakers its cast does not name read "Someone", with a note under the box that quotes workshop ids ("road_kid"): nothing of the workshop reaches a page the owner reads. Show each such speaker by the words the game itself gives where it has any (a name in a line's own data, the scene's words), else by place in the story, and move the ids to the maintainer's part of the page.
3. The checks the live games' next stages wait on. pnpm yard ledger check counts 72 every-game rows waiting on checks not built, 13 of them told meanwhile (HN's lessons: yard/notes/hn-audit/LESSONS.md and lessons.json; harness-HO-check.md lists the 32 a new game meets nowhere). The third game reaches T4, T5, T7 and T8 next and the second game T5, T7, T8 and then A1 to A3, G1 and G2. Order the waiting rows by the stage that decides them, nearest first, and build as many as you can do rightly, each bound with a plant that fails it and shown passing or failing truly on the first game and the fixture: a check that cannot be right for every game stays told and is said so. For each row you leave, one line: why, and whether it is told. Two rows are decided by no stage (L46, another model family plays; B5.15-rl, a trained player): say for each what would hold it and what it costs, and build neither.
4. The session's own instruction (${MAIN}/.claude/skills/yard/SKILL.md came with HO's merge): where this unit changes what the session does, give the exact sentence.
${FIN}`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B || C) ? await unit(() => step('hp:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HP-check.md; the unit's report yard/notes/harness-HP.md (its first screen for the owner in plain words: what a new game now gets that it did not; then each ask by id with one sentence that answers it in the words its answer will carry and the commit, each item built without an ask, what is not built, what each live game's lanes or client must change to use it, and the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice, the pnpm yard ask --answer lines written out whole, each on its own line starting with a dash and one backtick). Notes: yard/notes/hp-check.notes.md. Scratch: ${W}/yard-hp-scratch/check/. Builder A${A ? ` says: ${cut(A, 2400)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2400)}` : ' stopped: its items are not built; say so'}. Builder C${C ? ` says: ${cut(C, 2400)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hp-a): git fetch; merge origin/yard-hp-b, origin/yard-hp-c and origin/yard-trunk by hand, reading both sides (the ledger's rows above all: no row of the trunk put back to an older state, which pnpm yard ledger check now fails); make the changes each left for you (lines for the stage texts within each text's 500 words); pnpm typecheck, the four harness suites and pnpm yard ledger check at the merged head.
1. The map: the third game's settled plan (docs/yard/beast/story/synthesis.md section 6) written as rules on a scratch game, with a scene on a row and a prize stop: 500 seeds of your own walked by your own code, a scene met on every route at its row, a save on the scene resumed, the text game read by hand on five maps, each player finishing. Rules that cannot be met fail the new check; stub-map passes it.
2. The routes measure: twenty seeds on the fixture give one verdict; your own plant scaler that starts by itself on some draws fails; a scaler that needs its partners passes; read what it says of the second game's lane on a scratch copy and say whether it agrees with the referee's table in ${DELVE}/results/T3/r4/p0/referee.md finding 1.
3. The route band: a map whose choices do not matter fails it, the fixture whose fights hurt passes it; is the line one a real game can meet and a flat one cannot?
4. The frame: in a real browser at both sizes on the fixture, the bar's picture, dress items, the progress line, the window, a scene inside it, a caption; every existing game's gfx and input loops unchanged; your own breaks (a dress item drawn as a button, a control whose words are gone, a caption over a control, the stage too small to read inside the window): each is stopped by a check or you say it is not.
5. Scenes: a folder of scenes is read; a busy scene and a scene off the style's hues fail; a scene with no reading fails rather than passes.
6. The balance read: on the owner's recorded runs of the second game (read only), read the page as he would: is every sentence true against the record (check three by hand), plain, and short? An old record says it cannot be replayed.
7. The new checks: each one's plant fails it; each run on the first game and the fixture; any that would stop a stage a live game has already passed (say which and whether that is right).
8. The first game: text digest, the trace gate, pnpm game at 2 workers.
9. The live games, read only (${BEAST}, ${DELVE}): which briefs of their next stages change, and what the session must do by hand at the merge, if anything.
Push yard-hp-a. Say plainly which asks are answered, which are not, and what is still not held for a new game.`, { phase: 'Check', schema: S({ merged: STR, map: ARR, routes: ARR, route_band: ARR, frame: ARR, scenes: ARR, balance_read: ARR, new_checks: ARR, first_game: STR, live_games: ARR, answered: ARR, not_answered: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, C, check })
