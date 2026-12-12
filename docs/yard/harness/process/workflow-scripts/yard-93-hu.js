export const meta = {
  name: 'yard-harness-hu',
  description: "YARD harness unit HU: a stop the owner can play from and read by eye; a stage that is not sent round again for a reason one line states; content a screen gate reads held at a stage whose lane can mend it; the golden rule read on a game with no map; long fights read from the lookers' own runs; the two games' fifty open asks to the harness (the shell's controls and cards, the text game's words, the measures); three builders, then an independent check that merges them",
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


// ---- yard-93: HU, in the worktrees yard-hu-a, yard-hu-b and yard-hu-c (branches of the same names, cut from the trunk after HT's merge)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const BEAST = `${TRUNK}/yard/runs/beast`
const DELVE = `${TRUNK}/yard/runs/delve`
const WT = (x) => `${W}/yard-hu-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it: the first (four-dollars, "Her Mark", the reference, drawn by yard/packages/client; its tuning wave is running now on the branch yard-her-acts and re-records its trace), the second (delve, a block world: a row of blocks, cards laid on it and worked left to right; through its screen stage T7 and waiting for the owner at stop 1; its next stages are A1 and G1) and the third (beast: a host of challenge videos who cages everything; in round 3 of its screen stage T7 now). The owner's aim (${MAIN}/docs/yard/BRIEF.md 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." He will not playtest for defects (5.9), so what a check passes must really be right; a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand (5.18, 5.20); words a player reads follow docs/yard/harness/WORDS.md (5.21, 5.22); he reads by eye, with few words (5.4). The harness names no game: a fix is for any game, with the game's own data in the game's folders.

What this unit is for. Harness unit HT (yard/notes/harness-HT.md and harness-HT-check.md on the trunk: read both whole before anything else, above all "What is not built" and the check's "Not held") left a list, and on 2026-12-11 the second game's screen stage closed after eleven rounds and 21.9 agent-hours against 8.9 planned, and reached its stop with these gaps, each found by the session doing something by hand that the harness should have done:
(1) The stop cannot be played from its page. The page's play command (pnpm yard play --game delve) fails from the trunk's checkout, whose cones held no art run while the game's client imports its art manifest; tools/play-server/serve.ts failed the same way; the page says "No play copy is recorded for this stop". The session built in the lane's folder and served from there by hand (ask T8-play-sparse; the session has since added art-runs/yard-delve/final/voxel to the trunk checkout's cones by hand, which no new game gets).
(2) The stop page is not one an owner with little time reads. It opens on the story, then twenty composed style screens, then 170 lines of story, and its "Open, worst first" is a wall of check ids and ask ids (${DELVE}/stops/1/page.md: read it whole, without its pictures). The owner plays first and reads second, by eye.
(3) A whole fix round was opened for one sentence. The stage's end failed on a file that shrank by more than half with no stated reason (guard.ts diff.shrink): round 9 had moved eight tests to another file and said so in its commit's subject. The rule is read only at a stage's end, after every other gate check passes; no brief names --shrinks (ask T7-shrink-early). The session stated the reason with a checkpoint and regated; the trunk now lets a regate take a commit that changes no file (b696f2229).
(4) A screen gate read content no earlier stage is held to. screen.harder-way failed rounds 9 and 10 on what a harder fight pays and on a run page with one way: content and core, which T7's lane could not write and whose owning stages come after T7 (${DELVE}/results/T7/r10/p0/premise.md, probes P1 to P3; asks T7-pay-order, T7-forced-day).
(5) The owner's golden rule passes on nothing. "Paths and each stop's kind visible ahead, so a route through the act can be planned" (BRIEF 5.27; ledger LN22): screen.map-shows-ahead and screen.scene-shown pass on "examined 0" for a game whose run page offers branching ways and declares no map; three lookers found the page shows only the next row (ask T7-map-gate-zero).
(6) A regate read stale records. The third game's regate after HT read round 2's frames record, made before the shell's fix, and failed screen.truth again on it (${BEAST}/journal.jsonl, gate|T7|r2|regate1).
(7) Both games have open asks to the harness: 20 for delve, 32 for beast (pnpm yard ask --game delve --list and --game beast --list from the trunk's yard/, read only; each ask's whole text is in runs/<game>/asks.jsonl).

Where: the git worktree ${WT(x)} (branch yard-hu-${x}, cut from the trunk at HT's merge; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push origin yard-hu-${x}); fetch and merge origin/yard-trunk before you finish (the live games' run records land there while you work). Three builders work side by side; yours owns ${files}. Keep out of the others' files; a line you need in one of theirs goes in your report for the checker, who merges all three. A new check of yours is bound to the ledger row it holds (pnpm yard ledger: read how units HS and HT bound theirs, and touch no other row). Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes or ${W}/yard-her-acts (the live runs and the first game's tuning: read only), and never edit yard/games/delve, yard/games/beast, yard/games/four-dollars, yard/runs, yard/packages/client or yard/packages/content-noir: what a live game must change to use your work goes in your report as a note for its next stage, in one sentence. The first game's records (its trace and text digest) must not move from a harness change: its tuning wave is re-recording them now, and a second cause of movement would be read as tuning. A chassis word or rule that a game needs different becomes something the game gives in its data, with the first game's value what it does today. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation. The machine has 16 cores and is shared with two live runs: at most 2 workers, every measuring run under the worker lock, one browser at a time, ports outside 4832 to 4899; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern; close every process you start. Scratch files go under ${W}/yard-hu-scratch/${x}/ (it exists; outside every checkout; keep it small and delete what you no longer need), never /tmp. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token and no path that names an account in anything you write. Reproduce each item before you change anything (on a fixture game, yard/games/stub, stub-map or stub-frame, the dry run's scratch repository, or a scratch copy of a live game read only) and show it gone after, with a plant or a test that holds it. For anything that is a measure: write your theory of what it will read before you run it, then run it, and say where you were wrong. Name the data shape first for anything new and write down what you set aside. An ask you answer is answered for every game; one that is not the harness's (it asks for a game's own content or tuning) is said so with the stage it belongs to. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, live_games: ARR, report: STR })

phase('Build')
const huBuilt = await parallel([
  () => unit(() => step('hu:build:runner', `${HEAD('a', 'yard/harness/run, yard/harness/cmd, yard/harness/stop, yard/harness/brief, yard/harness/shapes, yard/harness/intake, yard/harness/readers, yard/harness/graph.ts, yard/harness/jobs, yard/tools/play-server, yard/loops, yard/packages/lock, the stage texts yard/harness/stages/T7.md, T8.md, G2.md and G4.md, and their tests; notes yard/notes/harness-HU-a.notes.md; report yard/notes/harness-HU-a.md')}

You build the runner and the stop. In order:
1. A STOP THE OWNER CAN PLAY FROM (gap 1; ask T8-play-sparse). When a stage that ends before a stop passes, the harness leaves a play copy while its lane still holds everything the build needs: the built client in a folder the run records (say where, outside the checkout's tracked files or tracked small: decide by size and say why), with what it was built from. pnpm yard play --game <id> serves the recorded copy when the stop has one and builds only when asked; the play server learns a game's title from the manifest and imports no client code; the stop page names the command that works from the trunk's checkout and says the port. A checkout whose cones lack what a game's client imports is found before a stop, not at it: say how (the lanes' own holdCones rule, read for the trunk's checkout too, or a check at the stage's end). Show it on the dry run's scratch repository with a fixture game whose client imports a file outside the default cones.
2. THE STOP PAGE, READ BY EYE (gap 2). The first screen is what an owner with five minutes needs, in this order: how to play it (the command and the address), three to six pictures of the game as it now plays (the stage's own frames at one size, not the style stage's compositions), what changed since he last looked in at most six lines a person would say aloud, the five worst open things in plain words with no check id or ask id, and what is his to decide. Everything else (the whole story as told, the style's compositions, every open item with its ids, the look, the numbers) is below, folded, each fold's heading a plain sentence with a count. Write the rule for "plain words" as data the page's writer applies (an open item's words come from its finding's first sentence; an id is shown only in the folded part), and test it on the second game's stop as the trunk holds it (${DELVE}, read only: write the page into your scratch folder and read it as he would). The stop's own gate (T8) holds the first screen to a word count you set from WORDS.md, with a plant.
3. A REASON ONE LINE STATES IS ASKED FOR AT ONCE (gap 3; ask T7-shrink-early). A checkpoint that shrinks a tracked source file by more than half with no --shrinks says so as it commits, with the command that states it; the fixer's, the integrator's and the builder's duty lines name --shrinks; and a stage's end whose only faults are of the kind the session can state without changing a file (an unstated shrink) prints the command for the session and holds the gate, opening no round. Say which other end faults are of that kind (read guard.ts whole) and treat each the same way or say why not. The dry run shows it.
4. A REGATE READS RECORDS OF THE CODE IT RUNS (gap 6). A gate's screen checks read frames and facts a round recorded. After a harness fix to what makes those records (the shell's frames pass, the facts, the input loop), a regate must not read the old record as if it were new: each record carries what made it (the engine, the shell and the client, as HT's checker did for the measures: read its staleness stamps), and a regate remakes a stale record where the lane can (its own loops) or fails naming the record and the command, never the check the record feeds. Show it on the dry run.
5. THE ASKS IN YOUR FILES: delve T7-input-port (the input loop takes a free port when its own is held), T7-browser-slot (slots.browsers has no holder in code: packages/lock pools sim workers only), T7-cold-read-seat-2 (the cold read seats one reader of the two it needs and asks no line). Each reproduced, mended, tested and answered in one sentence.
6. WHY ELEVEN ROUNDS. Read the second game's T7 from its journal and results (${DELVE}/journal.jsonl; results/T7/r1 to r11; STATUS.md's bill): for each round, what sent the stage round again, and whether the harness could have known before the round started (a gate whose mend was another lane's; a note; a harness fault; a ceiling). Write the table. For each class that items 1 to 4 and builder B's item 2 do not already mend, mend it or say what would. This is the measure of whether the next game's screen stage takes three rounds.
Finish: typecheck clean, the harness suites (harness/test, harness/brief/test, harness/intake/test, harness/test/stage, harness/test/lanes-run, harness/test/dryrun) and pnpm yard ledger check. Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge or change in another builder's files, what moved for the first game (nothing, or what and why), what is not built, and what each live game must change (one sentence each, for its next stage).`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hu:build:content', `${HEAD('b', 'yard/packages/core but its text folder (core/src/text is builder C\'s), yard/packages/sim, yard/packages/players, yard/packages/mechanics, yard/packages/discover, yard/harness/checks/content, yard/harness/checks/balance, yard/harness/checks/bold, yard/harness/checks/fights, yard/harness/checks/players, yard/harness/checks/mechanic, yard/harness/checks/screen/harder-way.check.ts and map-shows-ahead.check.ts and scene-shown.check.ts with their tests and plants, yard/harness/targets.ts, the stage texts yard/harness/stages/T3.md, T4.md, T5.md, A1.md, A2.md, A3.md, A4.md and A6.md, and the ledger rows your checks hold; notes yard/notes/harness-HU-b.notes.md; report yard/notes/harness-HU-b.md')}

You build what the harness holds a game's content and rules to, and when. In order:
1. CONTENT A SCREEN GATE READS IS HELD WHERE IT CAN BE MENDED (gap 4; ask T7-pay-order). For every screen gate (harness/checks/screen), list what it reads that is the content's or the core's and not the page's (what a fight pays; how many ways a run page offers; whether a map shows ahead; what an intent holds). Each such property gets a content-level check at the earliest stage whose lane can mend it (fights.harder-pays is held at A4 and F1 only, and T7's gate read the same pay first: hold it at T5; a board that offers one way and nothing else: a check on the board itself, read through the engine with no page), with a plant, and the screen gate's fault names that check when the content is the cause. Then show that the second game's two T7 faults would each have failed at T5 on its content as it stood before round 10 (git history of the trunk, read only).
2. A DAY WITH ONE WAY GOES STRAIGHT ON (ask T7-forced-day). The core's board lists one way and nothing else on a day it forces (packages/core/src/run/days.ts dayActions, rules 120 and 132), so every game and the text game show a page with one choice, which the owner ruled out (BRIEF 5.21). The second game's client works round it (games/delve/client/engine.tsx packStep: read it, and its test one-way.test.tsx, for what "straight on" must keep: the reward before it names the fight that follows; a raise at the forge is still offered there; no fight is skipped). Build it in the core so the board never offers a page with one way and nothing else, for every game, the sims and the text game. The first game's trace and text digest must not move: find out whether its forced days reach a board today and either show its play is unchanged, or make the rule something a game states with the first game's value what it does now. A contract test on a fixture; and one sentence for the second game's next stage on taking its workaround out.
3. THE GOLDEN RULE ON A GAME WITH NO MAP (gap 5; ask T7-map-gate-zero; ledger LN22). A game travels either on a map (content.map) or by days with leads. For a map, screen.map-shows-ahead reads the page. For days with leads the rule still asks that a player can plan: say what "ahead" is there in the engine's own terms (the days left, each day's kind where the content fixes it, the act's forced days and its boss, what each lead on offer leads to), make the engine's view carry it for every game (the text game prints it), and make the check read it on the page: a run page that offers branching ways and shows nothing of what follows fails, and "examined 0" on a game that travels is a fail, never a pass. The same for screen.scene-shown on an act's end with no picture or scene. Plants on stub and stub-map. Say what the first game's board shows today and whether it passes (read only), and what the second game must draw.
4. LONG FIGHTS FROM THE RUNS PEOPLE AND LOOKERS PLAYED (HT not-built 1 and 5). fights.every-fight-ends reads the measuring player's runs, and on the third game that player dies a room before the loop a looker met (Cell Nine, run seed 1001515). Read recorded runs too (the owner's runlogs, a stage's lookers' runs under its results, the session driver's runs): every fight in them past the fence or cut at the cap is replayed and judged as HT's reading does, and a fight a person or a looker could not end fails the gate with its run named. FightOut carries a cut fight so the census and the routes count it apart from a loss. Show it fail the third game's Cell Nine on a scratch copy.
5. A NUMBER READ WHERE NOBODY WINS SAYS SO (HT check, "Not held" 3). On the second game's build today every player loses every run by the second act, and every measure was still read and printed. A measure whose measuring player wins no run at the point the measure reads (or under a floor you set from the measure's own interval) is untrusted and says why; say at which stage a new game must have a player that wins through the acts it has (the stage graph: read what T5, A4 and A5 ask) and hold it there. Also pnpm sim:growth as a check that compares only people's runs of the same build (HT not-built 6).
6. THE OPEN ASKS IN YOUR FILES: delve T3-routes-tier, T3-wave-leaf, T5-census-smith, T7-card-words-budget (a target and a check that hold a card's words to a budget, from WORDS.md and the first game's cards as measured); beast T4-hero-speaker, T4-map-act-leads, T4-owed-line, T4-door-heads, T4-probe-held, T4-probe-dares, T5-relic-value, T5-search-order, T7-cold-open-plan, T7-junk-words (the part that is the core's). Each: reproduce, mend for every game, test, answer in one sentence; one that is another builder's goes in your report with the builder's letter.
Finish: typecheck clean, your packages' suites, pnpm game --game four-dollars --workers 2 and the trace gate (say plainly whether the first game's trace moved; it must not), pnpm game for the fixtures, the harness suites (harness/test, harness/checks/screen/test for the three checks you own, harness/test/dryrun) and pnpm yard ledger check. Return what you built item by item with its commit, each ask answered in one sentence, what each new check reads on the three games today (a table, read only, your theory written before each run), what the checker must merge, what is not built, and what each live game must change.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hu:build:screen', `${HEAD('c', 'yard/packages/core/src/text, yard/packages/protocol, yard/packages/shell, yard/packages/wiki, yard/packages/lint, yard/harness/scaffold, yard/harness/checks/screen (but harder-way, map-shows-ahead and scene-shown, which are builder B\'s), yard/harness/checks/page, yard/harness/checks/words, yard/harness/checks/art, yard/tools/art, the stage texts yard/harness/stages/T6.*.md, and the ledger rows your checks hold; notes yard/notes/harness-HU-c.notes.md; report yard/notes/harness-HU-c.md')}

You build the shell every new game is drawn by, and the words the chassis prints. Both live games' lookers kept finding the same faults in the shell, round after round, and each game's lane mended its own copy or filed an ask: a fault mended once in the shell is one no later game meets. Read every open ask to the harness of both games whose path is under your files, and the lookers' findings they cite. In order:
1. A TOOLTIP ON EVERY CONTROL, AND NONE IN THE WAY (delve T7-tip-every-control, T7-tip-shell-more, T7-tip-press, T7-plate-tip; beast T7-kind-tip, and its fixer's mends 13 in ${BEAST}/results/T7/r2/p0/fixer.md). Every control the shell draws anchors a tooltip that says what it does; a screen check reads it on every frame (a control with none fails, with a plant); a tooltip over a control closes when the control is pressed and none opens while a replay plays; a plate's tooltip takes the game's own line; a card's kind tag does not say the card's name again.
2. CARDS THAT FIT (delve T7-names-width, T7-names-fit-room; beast T7-fan-names, T7-name-break, T7-hand-wells; delve's T7-width-opening: page.look-alike reads 46 pairs alike because every card's words open with the same phrase). A card's name never breaks inside a word and is never cut; a hand of the largest size the game can hold fits at every size of the grid or the hand's layout changes (say the rule: the two games' lanes each wrote one, the second game's in games/delve/client/table.tsx on the trunk, the third game's in games/beast/client/fight.tsx in its lane's folder ${W}/yard-trunk-lanes/graphics, which is live and read only: read both, take what is general); with names on, a face whose marks need more lines than its box holds gets room by a stated rule, and the check that says "fits" measures the drawn words, not the box. page.look-alike compares what differs, not a shared opening.
3. THE STAGE AND THE SCENE (delve T7-rest-bare; beast T7-scene-click, T7-scene-steady, T7-attack-hold, T7-undo-look, T7-offer-words, T7-sweep-press). Each reproduced on the frame fixture, mended in the shell or the scaffold, tested.
4. THE TEXT GAME'S WORDS (delve T5-unless-held; beast T4-relic-words, T4-money-words' rest and the relic word: "Choose a relic:", "relics:", the Ahead line's "gold", T4-cage-words' rest, T5-clear-line, T5-status-count, T5-trophy-leave, T5-close-speaker, T5-card-now, T5-offer-gloss, T7-unknown-ahead, T7-junk-words' words). For each: a word the game gives in its data (Words, as HT's builder C did: read harness-HT-c.md), or a line the chassis prints wrongly for every game. The first game's text digest holds.
5. THE ART CHECKS (beast T7-style-screens-scenes, T7-batch-floor): each reproduced and mended in tools/art with its test.
6. The scaffold a new game's client starts from carries every general mend of items 1 to 3, so the fourth game starts with them: the template's own tests show each.
Finish: typecheck clean, the shell's, protocol's, core text's, wiki's, lint's and scaffold's suites, the screen, page and words checks' tests, pnpm gfx and pnpm gfx:input on the frame fixture (one browser, a port outside 4832 to 4899), the harness suites (harness/test, harness/checks/screen/test, harness/checks/story/test, harness/test/dryrun) and pnpm yard ledger check; pnpm game --game four-dollars --workers 2 with its trace and text digest unchanged. Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge, what is not built, and what each live game must change (the lanes' own copies that can now be taken out, one sentence each).`, { phase: 'Build', schema: SCHEMA })),
])
const [A, B, C] = huBuilt

phase('Check')
const check = (A || B || C) ? await unit(() => step('hu:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HU-check.md; the unit's report yard/notes/harness-HU.md (its first screen for the owner in plain words a person would say aloud, twenty lines at most: what the harness now does that it did not, said against the seven gaps above, and what it still does not; then for the maintainer: each item built with its commit, each ask answered by id in the words its answer will carry, what is not built, what each live game's next stages meet and must change, and the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice and each whole: every pnpm yard ask --answer and pnpm yard note line with all its flags (--by maintainer --placed <stage>; a note is placed at a stage the game has not finished: read each game's STATUS.md for where it stands; a note for a round that is running ends with "This adds to the round's work; every other finding of the round is still the round's."), each on its own line starting with a dash and one backtick, with no dollar sign and no backtick inside it). Notes: yard/notes/hu-check.notes.md. Scratch: ${W}/yard-hu-scratch/check/. Builder A${A ? ` says: ${cut(A, 2600)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2600)}` : ' stopped: its items are not built; say so'}. Builder C${C ? ` says: ${cut(C, 2600)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hu-a): git fetch; merge origin/yard-hu-b, origin/yard-hu-c and origin/yard-trunk by hand, reading both sides (the ledger's rows above all); make the changes each left for you; pnpm typecheck, the harness suites (harness/test, harness/brief/test, harness/checks/story/test, harness/intake/test, harness/test/stage, harness/test/lanes-run, harness/checks/screen/test, harness/test/dryrun) and pnpm yard ledger check at the merged head; pnpm game --workers 2 with the first game's trace and text digest unchanged against the trunk's records.
1. The stop: on the dry run's scratch repository, a stage before a stop leaves a play copy; pnpm yard play serves it from a checkout whose cones lack the art; your own planted client that imports a file outside the cones is found before the stop. Then write the second game's stop page into your scratch folder from the trunk's run (read only) and read its first screen as the owner: could he play within a minute, and does any line of it need a check's or an ask's name to be understood? Count its words.
2. The shrink: your own planted shrink in a scratch run is said at the checkpoint; at the stage's end it holds the gate and prints the command, and opens no round; stated, the gate passes.
3. The regate: your own stale record in a scratch run is remade or named, and the check it feeds is not failed on it.
4. Content before screens: plant each of the second game's two faults (a harder fight that pays nothing a word could draw; a board with one way) on a fixture and show the content check fails at T5, and the screen gate's fault names it.
5. A day with one way: on a fixture and in the text game, no board offers one way and nothing else; the first game's play unchanged.
6. The golden rule: a fixture with days and leads whose page shows nothing ahead fails; "examined 0" on a game that travels fails; what the three games read today.
7. Long fights from recorded runs: the third game's Cell Nine (run seed 1001515) on a scratch copy fails the gate from the looker's run.
8. The shell: on the frame fixture in a browser, your own control with no tooltip fails; a hand of the largest size fits at 1024 by 768 with no name cut or broken in a word; a pressed control's tooltip closes. Then build the second game's client on a scratch copy of the trunk with the merged shell and look at five frames: is anything worse than before?
9. Every new check: its plant fails it; any that would stop a stage a live game has already passed (say which, and whether that is right: the second game is at stop 1 and the third in T7, and neither may be stranded by a check whose mend belongs to another stage or lane).
10. The live games, read only (${BEAST}, ${DELVE}): which briefs of their next stages change, and what the session must do by hand at the merge, if anything.
Push yard-hu-a. Say plainly which asks are answered, which are not, and what is still not held for a new game.`, { phase: 'Check', schema: S({ merged: STR, stop: ARR, shrink: ARR, regate: ARR, content: ARR, one_way: ARR, golden_rule: ARR, long_fights: ARR, shell: ARR, new_checks: ARR, first_game: STR, live_games: ARR, answered: ARR, not_answered: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, C, check })
