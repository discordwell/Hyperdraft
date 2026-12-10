export const meta = {
  name: 'yard-harness-ho',
  description: "YARD harness unit HO: what unit HN left open and what the third game's story and style asked (a remark binds as a carried brief line until its check exists; the story shown plainly at the stop; the slice held to a pictured intro; a run travelled on a map of branching paths in the core, the text game and the players; a new game's own wiki manual; the art tools' and the runner's open asks); three builders, then an independent check that merges them",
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


// ---- yard-84: HO, in the worktrees yard-ho-a, yard-ho-b and yard-ho-c (branches of the same names, cut from the trunk at b6362b032)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const BEAST = `${TRUNK}/yard/runs/beast`
const DELVE = `${TRUNK}/yard/runs/delve`
const WT = (x) => `${W}/yard-ho-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it: the first (four-dollars, "Her Mark", the reference, drawn by yard/packages/client), the second (delve, a block world, drawn by the shell, yard/packages/shell; in its mechanic stage T3) and the third (beast, started 2026-12-10: its story T2 is being drafted again and its style T6 follows). The owner's aim (${MAIN}/docs/yard/BRIEF.md 5.27): "take all of the iterations that I've done on both this and her mark and use that because ultimately what I want to do is be able to one-shot these roguelikes"; and for the third game a run travelled on "a more normal map where it has branching paths", whose golden rule is "you can see roughly what's ahead... you can see the paths in advance so you can basically plot your way out through the act", drawn as "an in-universe map" of the place. He will not playtest for defects (5.9), so what a check passes must really be right; a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand (5.18, 5.20); words a player reads follow docs/yard/harness/WORDS.md (5.21, 5.22). The harness names no game: a fix is for any game, with the game's own data in the game's folders. The last unit, HN, audited everything he has said into 143 lessons and closed most gaps (read yard/notes/harness-HN.md whole, then harness-HN-check.md "still not held"; yard/notes/harness-HM.md for the unit before). This unit closes what HN left open and the open asks to the harness in ${BEAST}/asks.jsonl and ${DELVE}/asks.jsonl (status open, to harness; each says what was seen and what is wanted; pnpm yard ask --game <id> --list from ${TRUNK}/yard prints them).

Where: the git worktree ${WT(x)} (branch yard-ho-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-ho-${x}); fetch and merge origin/yard-trunk before you finish (the live games' run records land there while you work). Three builders work side by side; yours owns ${files}. Keep out of the others' files; a line you need in one of theirs goes in your report for the checker, who merges all three. Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live runs: read only; stages are working there now), and never edit yard/games/delve, yard/games/beast, yard/runs or yard/packages/client. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation: an image tool is tested with a stand-in command, never the real one. The machine is shared and loaded, with 45 GB of disk free: at most 2 workers, one browser at a time, ports outside 4832 to 4870; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern. Scratch files go under ${W}/yard-ho-scratch/${x}/ (it exists; outside every checkout), never /tmp. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token and no path that names an account in anything you write. Reproduce each item on the fixture game, the stub or a scratch copy before you change anything, and show it gone after, with a plant or a test that holds it. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })
const FIN = `Finish: pnpm typecheck clean; the suites of what you touched; node_modules/.bin/vitest run --config harness/test/vitest.config.ts (351 pass at your base), --config harness/brief/test/vitest.config.ts (83), --config harness/checks/story/test/vitest.config.ts (50), --config harness/test/dryrun/vitest.config.ts (29; about five minutes); pnpm yard ledger check ok; the first game's text digest and trace gate unchanged; pnpm game for the first game and the stub at 2 workers.`

phase('Build')
const [A, B, C] = await parallel([
  () => unit(() => step('ho:build:runner', `${HEAD('a', 'yard/harness/intake, yard/harness/ledger, yard/harness/brief, yard/harness/cmd, yard/harness/run, yard/harness/stop, yard/harness/stages, yard/harness/graph.ts, yard/harness/shapes, and DESIGN.md')}

Your unit: HO-A, the runner. Notes file: yard/notes/harness-HO-a.notes.md. Report: yard/notes/harness-HO-a.md. In this order:
1. The biggest hole HN named. Intake (harness/intake; DESIGN 1.5's table; apply.ts bind) files every remark of the owner but an example as waiting on a check nobody has written (a "census ... (pending harness)"). The game being built hears it through late-notes.md; the NEXT game hears nothing until a harness unit builds that check, which HN's check showed with its row LN64. Wanted: a kept remark that is every game's binds at once to something a new game meets: a line in the briefs of the stages the reading names (carry.json), in the lesson's sentence with his words, and stays so until a check is bound to it, when the line may shrink to the id; the check it waits for is still named, so the ledger check keeps listing what is unbuilt. A remark with no stages named is refused with what to give, or carried to the stages its mark implies (say which rule and why). Name the data shape first (what a holder is while both a carried line and a pending check hold a row: read ledger/held.ts and schema.ts), change DESIGN 1.5 with what you rejected, and migrate the every-game rows that are pending today where a stage decides them (HN's count: 48 waiting; most are said in stage prose already: do not say a rule twice in one brief). Proof as tests that stay: an owner's every-game remark filed through intake for scratch game alpha appears in scratch game beta's briefs of the named stages with no step by hand; the same through pnpm yard note; a remark with its reason (alone) appears in neither. Room: no stage text over its 500 words, and show the before and after line counts of every stage's first-round brief.
2. The story shown to the owner plainly (BRIEF 5.22: "Tell me the story; tell me the words you're using so I can iterate on it"; the row B5.22-story-shown waits on harness/stop/story.ts). At a stop, the page gives the story as it will be told, in order, in the words the game uses: the hook, each act's way in, every spoken line with who says it, each ending, as plain text he can write over, with nothing of the workshop in it (read how the first game did it by hand: ${MAIN}/docs/yard/noir/words/owner-lines.md, and how a stop page is built: harness/stop). It reads the game's own bible and words table through what every game declares; a game that declares no lines yet says so in one sentence. Bind the row, with a plant.
3. The slice is held to its pictured intro. The owner's first play of a new game is T7's slice; screen.intro-pictured gates from G4 only (harness-HN-check.md). Gate it where he first plays, with a stand-in picture allowed there and named on the stop page, and say what that asks of T7's seats in their brief.
4. delve's ask T6-job-launcher: a job part's launch line tells the session to run the job in the background and then record it; the stage's end then counted the job's own launcher shell as a process in the lane (L83) and a round was spent on nothing; and a launch recorded by mistake could not be set right. Fix the cause: who waits for a job (the runner itself, a recorded process id the end excludes and waits on, or a launch line that cannot be recorded before the job exits: pick by what cannot be done wrong) and the stage texts and the skill text (${MAIN}/.claude/skills/yard/SKILL.md is the session's instruction: give the exact new sentence for it in your report; do not edit it). The trunk already refuses --launched <stage>=job for a workflow round (cmd/advance.ts, with its dry-run test): keep that.
5. From harness-HN-check.md "partly met": 5.18 (a harness gap fixed in the harness, not by hand) and the balance read after the owner plays are told to no stage; say for each whether a line in head.md or a stop part holds it, and do the small ones.
${FIN}`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('ho:build:tools', `${HEAD('b', 'yard/tools/art, yard/tools/research, yard/harness/checks/art and the art check under yard/tools/art/check, yard/packages/wiki, yard/packages/shell/src/fight and the stage that plays a figure (not the run pages), yard/harness/scaffold, yard/harness/plants for your checks')}

Your unit: HO-B, the tools. Notes file: yard/notes/harness-HO-b.notes.md. Report: yard/notes/harness-HO-b.md. Each ask is in the asks files in full; read it there. In this order:
1. A new game's wiki and manual are its own (HN's check: "a new game's wiki manual is still Her Mark's text"; packages/wiki/src/manual.ts names the first game's hero; BUILD X5; the owner: every game ships a visual wiki, cards, enemies and exact mechanics, every keyword linked, nothing of strategy, only what is true now). The wiki builds for any game from what the game declares (its content pack, its mechanic's own words, its words table), with the first game's wiki byte for byte what it is now (it is the reference: its text moves to its own data, not into a condition). wiki.pages (HN-B) then runs for a game drawn by the shell: show it on the stub or the fixture, and read-only on delve.
2. beast T6-sidecar-paths: the image tool writes absolute paths into each picture's provenance file, which name the account in a public repository; a style seat rewrote 93 files by hand. The tool writes paths from the repository's root (and ~ for the home folder) at the source, a check fails a provenance or measure file under a game's art that holds an absolute path, and a one-time command fixes files already written (run on a scratch copy; the live folders are the lanes'). Test with a stand-in command for the image model: never the real one.
3. beast T6-batch-orphans: the image tool's batch, when stopped, leaves the sessions it started running outside the image lock (six at once, against the limit of three). A batch that is stopped stops what it started and nothing else (its own children by process group or recorded ids, never by pattern), releases the lock, and says what it stopped; a batch that finds sessions it does not own leaves them and says so. Test with a stand-in that sleeps.
4. beast T6-art-hint: with no art block in a game's manifest the art checks fail with a fix that cannot work. The fault says what is true (the game names no art run yet) and what the stage does about it; advisory before the stage that writes the block.
5. delve T6-screens-strong: the art check holds a style's strong colour on its cast only, and a composed screen can be half dull and pass. Read a composed screen for the share of its area in the style's strong colours against the style's own stated floor (the style's table, not a number in the harness), with a plant; say what it reads of delve's kept screens and the first game's, read only.
6. beast T6-cage-stays: a game whose defeat is not a death (the third game cages its foes) needs a defeat pose that stays on the stage for the rest of the fight, not a figure taken away. What a game declares for it in the shell's stage, drawn at the three motion levels, and counted by the screen facts so a crowded stage is still checked. Show it on the fixture.
7. beast T2-titles-list: a game's research may keep a list of titles its names must miss (HM built the check; titles/<list>.json). The research tools get the command that fills such a list from a source the game's research names (a page list read through the tools the research stage already uses, with where and when read), and T1's text tells the stage to make it when the theme draws on a body of named works. You cannot edit beast's folders: say exactly what its lane runs.
${FIN}`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('ho:build:map', `${HEAD('c', 'yard/packages/core (src/run and its tests), yard/packages/protocol, yard/packages/sim, yard/packages/players, yard/packages/shell/src (the run pages, RunMap, game.ts and page.ts; not the fight stage), yard/packages/shell/gfx and test for those, yard/packages/content-stub or the fixture game as your example, yard/harness/checks/screen for the map')}

Your unit: HO-C, the map. Notes file: yard/notes/harness-HO-c.notes.md. Report: yard/notes/harness-HO-c.md. Read beast's ask T2-site-plan in full (${BEAST}/asks.jsonl), yard/notes/harness-HN-b.md part 1 (the shell's RunLayer.map, MapFacts and RunMap, and the gate screen.map-shows-ahead, built last unit), and packages/core/src/run (the run layers the core has today: the first game's lead board, the second game's choice of three). In this order:
1. A run travelled on a map of branching paths, as a run layer of the core any game can declare. Name the data shape first and write it down with what you rejected: an act is rows of stops joined by paths; each stop has a kind from the game's own list (a fight, a harder fight, a shop, a rest, an event, a prize, the act's last fight: the game names and words its kinds, the core fixes none but the last fight); the whole act's map exists from the act's first moment, made from the run's seed, so the same seed gives the same map; the player stands on one stop and may go on only along a path from it. What the generator promises, each as a property test over many seeds: every stop can be reached and reaches the last fight; paths do not cross in a way a drawing cannot show (say your rule); every act offers real choices (no map that is one line; state the measure); a game's rules of spacing hold (for instance no two harder fights in a row, a rest before the last fight, the first row plain fights: as data the game gives, with sensible defaults a game may override). The golden rule is structural: the state a client is given holds every stop's kind and every path from the start; nothing of the map is hidden unless a game marks a stop's kind hidden on purpose, and then the map says "unknown" and the check counts it. Harder fights pay more and say so before they are chosen (BRIEF 5.24: read how screen.harder-way and the pay rows hold it today and make the map's stops meet them).
2. Saved and resumed: a run saved on any stop resumes on it with the same map (the save's schema; a save of the other run layers is untouched). The engine's promises (determinism, the trace gate) hold for a run on a map.
3. The text game (packages/protocol) prints the map so a reader and a model player can plan a route: every row, every stop's kind, every path, where you stand, in few lines; and delve's ask T3-text-moves is yours too, since you own the text game: where a game's rule lets the order of a foe's moves be known, the text game prints it (read the ask; the rule is the game's own data).
4. The players (packages/players, packages/sim): every shipped player can travel a map (the newcomer takes any path; the stronger ones weigh what is ahead: say how), the lab's measures run on a map run, and one measure is new: how much a planned route beats a random one for the reference player, since a map whose choices do not matter breaks the rule in spirit.
5. The shell: the run page draws the core's map through RunLayer.map with no adapter a game must write (if HN-B's MapFacts and the core's shape differ, one of them changes: say which and why), the place's picture under it so a game can make it a thing of its world (the third game's is the Site's own floor plan with the course plotted on it), where you stand and where you can go plain at every size, keyboard and touch as the shell's other pages. Show a whole act travelled on the fixture or the stub in a real browser at 1024 by 768 and 1440 by 900, and screen.map-shows-ahead passing on it and failing on a plant that hides a path.
6. Say exactly what a game declares to use the map (types and one worked example), what the third game's stages (its mechanic T3, the mechanic in text T4, its slice T7, its rules A1) must write, and what in the stage texts should tell them so: you do not own yard/harness/stages; give the lines for the checker.
${FIN} Also the shell's suites, pnpm gfx and pnpm gfx:input on the fixture game.`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B || C) ? await unit(() => step('ho:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HO-check.md; the unit's report yard/notes/harness-HO.md (in its first screen, for the owner in plain words: what a new game now gets that it did not; then each ask by id with one sentence that answers it in the words its answer will carry and the commit, each item built without an ask, what is not built, what each live game's lanes or client must change to use it, and the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice, the pnpm yard ask --answer lines written out whole). Notes: yard/notes/ho-check.notes.md. Scratch: ${W}/yard-ho-scratch/check/. Builder A${A ? ` says: ${cut(A, 2400)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2400)}` : ' stopped: its items are not built; say so'}. Builder C${C ? ` says: ${cut(C, 2400)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-ho-a): git fetch; merge origin/yard-ho-b, origin/yard-ho-c and origin/yard-trunk by hand, reading both sides; make the changes each left for you (C's lines for the stage texts among them, within each text's 500 words); pnpm typecheck, the four harness suites and pnpm yard ledger check at the merged head.
1. Intake: on a copy of the harness with two scratch runs, file an owner's every-game remark for alpha through intake and through pnpm yard note; read beta's briefs for it at the stages named; file one with a reason and find it in neither; bind a check to the first and read the line again. Then your own breaks: a remark naming no stage; a remark naming a stage already done; the same remark filed twice. Count the every-game rows still held by nothing a new game meets, before and after, and list them.
2. The story at a stop: build the stop page for the first game (read only) and for a scratch game with a small bible; read it as the owner would: is it the story in order in the game's own words, with every spoken line and its speaker, and nothing of the workshop? A plant line missing from the page fails.
3. The slice's intro: a scratch game's T7 gate fails with a page of words and passes with two pictured screens, one a stand-in the stop page names.
4. The job launch: on a scratch run with a job part, do it wrong every way you can (record before the job exits; record a workflow round as a job; run the job twice): each is refused or harmless, and the stage ends.
5. The map, the unit's largest item. Property tests rerun with your own seeds; a hand-read of ten maps printed by the text game (can you plan a route from the text alone?); a run saved mid-act and resumed; the first game's and the second game's saves and traces untouched; each player finishes a map run on the stub; the route measure printed; in a real browser at both sizes, a whole act travelled by keyboard and by touch, where you stand and where you can go plain, the picture under it; screen.map-shows-ahead fails on a hidden path, a stop with no kind drawn, and a map the game draws in its own markup with the declaration missing.
6. The tools: the wiki for the stub is its own text and the first game's is byte for byte the trunk's; a provenance file with an absolute path fails and the tool no longer writes one (stand-in model); a stopped batch leaves no session of its own and touches no other's; the art hint; the strong-colour read with its plant and what it says of the two games' kept screens; the defeat pose that stays, at the three motion levels; the titles command on a small list.
7. The first game: text digest, the trace gate, pnpm game at 2 workers, its wiki byte for byte against the trunk.
8. The live games, read only (${BEAST}, ${DELVE}): which briefs of their next stages change, whether any new gate would stop a stage already passed (say which and whether that is right), and what the session must do by hand at the merge, if anything.
Push yard-ho-a. Say plainly which asks are answered, which are not, and what is still not held for a new game.`, { phase: 'Check', schema: S({ merged: STR, intake: ARR, story_stop: ARR, slice_intro: ARR, job: ARR, map: ARR, tools: ARR, first_game: STR, live_games: ARR, answered: ARR, not_answered: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, C, check })
