export const meta = {
  name: 'yard-harness-hs',
  description: "YARD harness unit HS: the harness's players play smart and its findings come with a cause (the owner, BRIEF 5.29): a search that lays a card anywhere and a check that no headline number moves under a wider player; a census that finds a dud card and says why; a reading that taking cards pays; a boss that threatens; a page that keeps no copy of an engine rule and renders every card; a judgment that carries tuning forward and does not redo a round; three builders, then an independent check that merges them",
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


// ---- yard-90: HS, in the worktrees yard-hs-a, yard-hs-b and yard-hs-c (branches of the same names, cut from the trunk after HQ's merge)
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const BEAST = `${TRUNK}/yard/runs/beast`
const DELVE = `${TRUNK}/yard/runs/delve`
const WT = (x) => `${W}/yard-hs-${x}`

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the runner is pnpm yard advance). Three games are in it: the first (four-dollars, "Her Mark", the reference, drawn by yard/packages/client), the second (delve, a block world: a row of blocks, cards laid on it and worked left to right; in its slice stage T5 now) and the third (beast: a host of challenge videos who cages everything; in its slice stage T5 now). The owner's aim (${MAIN}/docs/yard/BRIEF.md 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." He will not playtest for defects (5.9), so what a check passes must really be right; a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand (5.18, 5.20); words a player reads follow docs/yard/harness/WORDS.md (5.21, 5.22). The harness names no game: a fix is for any game, with the game's own data in the game's folders.

What this unit is for. On 2026-12-10 the owner read numbers the harness had printed about the second game and said (BRIEF.md 5.29, read it whole; the ledger's rows LN74, LN75, LN77, LN79, LN81, LN85, LN86, LN88, LN90 are his words as rules for every game, each waiting on a check: read each row in yard/harness/ledger/rows.json): "Maybe when you're playing and you notice that a card is bad, that's good data. It doesn't mean throw the round out. It means maybe that card needs retuning or, more importantly, maybe you should figure out why it's bad." "Something that's taking up space is not great. Also when you're playing Cairn, that had better fucking be in the very first position because otherwise what are you even doing?" "Play smart. Try to figure out a theory for why this stuff does it." And of a boss: "It means that he has to do things to threaten you, the player." Four readers and an independent check then found the causes: read ${TRUNK}/yard/notes/delve-why/WHY.md whole before anything else, above all "The theory, and the tests that hold it" and "Asks for the harness" (eleven asks, each with what it reads, what fails it, what it costs and what it would have found; the patches beside it are insertion-search.patch, card-tier-fix.patch, fix-face-cover.patch, test-light-leaves.patch). In short: the harness's search grew a row along one order and pruned set-up cards, so every number it printed about cards was wrong by half; its shipped expert never used the run's growth and won nothing; a card was a dud because a rule dealt it into the opening hand, which no measure looked at; taking any card cost a seventh of the wins and nobody had measured it; the page kept its own wrong copy of an engine rule; and the trunk carried a client with 44 red tests and a blank fight page. The last two units are on the trunk: read yard/notes/harness-HQ.md (the check bold.far-stronger and the measure pnpm discover:strength: "What is not built" is this unit's too) and yard/notes/harness-HR.md ("Not built"). The asks to the harness still open are in ${BEAST}/asks.jsonl and ${DELVE}/asks.jsonl (pnpm yard ask --game <id> --list from ${TRUNK}/yard prints them).

Where: the git worktree ${WT(x)} (branch yard-hs-${x}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin yard-hs-${x}); fetch and merge origin/yard-trunk before you finish (the live games' run records land there while you work). Three builders work side by side; yours owns ${files}. Keep out of the others' files; a line you need in one of theirs goes in your report for the checker, who merges all three. A new check of yours is bound to the ledger row it holds (the rows above wait on names like content.no-dud-cards-census: bind the row to your check's own id as unit HO's intake does, and touch no other row); the checker merges the three ledgers by reading both sides. Never run git stash, reset, clean or rebase. Never write under ${TRUNK} or ${W}/yard-trunk-lanes (the live runs: read only; stages are working there now), and never edit yard/games/delve, yard/games/beast, yard/runs or yard/packages/client: what a live game must change to use your work goes in your report as a note for its next stage, in one sentence. The model readers go through the signed-in command-line tools only: never run codex login or logout, never run sr (bare, setup, login or switch), never restart or reconfigure the local router, never write under ~/.codex or ~/.claude. No image generation. The machine is shared and loaded, with under 20 GB of disk free: at most 2 workers, every measuring run under the worker lock, one browser at a time, ports outside 4832 to 4870; a timeout under load is not a failure of the code (run the file alone before you call it one). Never stop a process you did not start, and never by pattern; close every process you start. Scratch files go under ${W}/yard-hs-scratch/${x}/ (it exists; outside every checkout; keep it small and delete what you no longer need), never /tmp. Every real defect gets a regression test, red before and green after. No comment and no string a player reads holds workshop words. The repository is public: no key or token and no path that names an account in anything you write. Reproduce each item before you change anything (on a fixture game, yard/games/stub, stub-map or stub-frame, or on a scratch copy of a live game read only) and show it gone after, with a plant or a test that holds it. For anything that is a measure: write your theory of what it will read on the second game before you run it, then run it, and say where you were wrong. Name the data shape first for anything new and write down what you set aside. Append progress to your notes file as you go and continue from it if it exists. Silence from a long test is not a hang.`

const SCHEMA = S({ built: ARR, answers: ARR, for_checker: ARR, first_game: STR, not_built: ARR, live_games: ARR, report: STR })

phase('Build')
const hsBuilt = await parallel([
  () => unit(() => step('hs:build:players', `${HEAD('a', 'yard/packages/core, yard/packages/sim, yard/packages/players, yard/packages/mechanics, yard/packages/protocol, yard/packages/lock and their tests (the search, the players, the runner of whole runs, the lab); notes yard/notes/harness-HS-a.notes.md; report yard/notes/harness-HS-a.md')}

You build the players. In order:
1. THE SEARCH LAYS A CARD ANYWHERE (WHY.md ask 1; LN90). Read how a turn search grows a line of play today (the chassis's turn search and what a defining module gives it: Mechanic.search and its grow step; the second game's is in yard/games/delve/mechanics/course, read only, and WHY.md's insertion-search.patch is the change that took its strong player from 61% to 88.5% of Hard runs). Say what the general fault is in the contract's own terms (growth along one order prunes any pair of plays whose worth is joint) and mend it where every game gets it: either the chassis's search widens through several orders by itself, or the contract gives a module the step and a contract test fails a module whose growth cannot reach a planted two-card set-up (the set-up card first, the card it lifts second, worth nothing apart). Docs: docs/yard/harness/X4-contract.md. A worked example on a fixture module. Her Mark's trace must not move unless you can show its search had the same fault (then say what moved and why, and leave re-recording to the checker).
2. A MEASURE SAYS WHEN ITS PLAYER IS THE CAUSE (ask 1's check; LN86, LN90). A reading any measure can ask for: the same arm with a wider player (the wider growth, or the same growth at several times the width), paired by seed, with the per-turn record compared. It fails when the wider search, scored by the same leaf, beats the play made by more than a small margin in more than a few turns of a hundred, or when the arm's headline moves beyond its interval. Built as a function the routes measure, the strength measure (HQ's, yard/packages/discover/src/strength*.ts) and a stage's job can call, and as a command (beside pnpm discover:routes). Builder B binds it as a check; give B its result's shape early, in a first commit of types alone, pushed at once.
3. THE MEASURING PLAYER USES THE RUN'S GROWTH (ask 2). The shipped expert on the second game prices the run's resource at nothing, never raises its cards and wins 0 of 500 Hard runs; a person won 2 of 5. A reading: the measuring player's rate on the bare starter and how much of the run's growth it uses (upgrades bought, services used, rewards taken: from the run's own record, game-neutral), beside a person's recorded runs where they exist (${MAIN}/yard/playtests/runlogs, read by the balance read: harness/stop/balance.ts is builder C's; ask C for a reader if you need one). It fails a measure whose player wins less than the person did or uses far less of the growth. And the mend where it is the harness's: how a game tells the players what a run's resource is worth (the second game's lane patched a flag in by hand: find how, and make it a member or a tuning the stage texts name).
4. A SELECTIVE DRAFTER (ask 5's player). Today a player takes none, takes the first offer, or follows a fixed list. A drafter that takes a card only when a measured table says the card lifts the deck it has (builder B's census writes the table: agree its shape with B in that first commit), and one that takes at random, so "does taking cards pay" can be read at all.
5. A STALL IS NOT A LOSS (ask 10): a run that ends at the stall cap with no health lost in its last ten turns is reported as a stall, apart from wins and losses, in every runner and measure that counts runs; a test on a planted player that waits.
6. THE --card TIER FAULT (ask 11): yard/packages/sim/src/harness.ts startingDeck gives no tier, so every sim:runs --card arm plays a game whose starter has a tier a tier down. WHY's card-tier-fix.patch is the fix; its regression test: a --card run's first hand shows the starter at the game's own tier. Say which printed numbers of the live games were made with --card.
7. LOST HEALTH NAMES ITS CARD (HQ's not-built 3): core's loseHp carries no source, so the strength measure cannot credit a module's damage to a card and reads the third game as untrusted. Give it a source the log keeps, the balance read's crediting and the strength measure read it (the strength files are yours for this; harness/stop/balance.ts is C's: leave C the line), and show on the herd fixture (yard/packages/sim/test/contract/herd.ts) that a module card's work is credited to it.
8. If time remains, HQ's not-built 1: the strength measure's starter's-work reading for each reward card (the starter with the card added), so a reward as strong as the second game's Drive Home fails as the starter's did.
Finish: typecheck clean (but games/delve/client, red on the trunk and not yours), your packages' suites, pnpm game --game four-dollars --workers 2 and the trace gate (say plainly whether Her Mark's trace moved), pnpm game for the fixtures, the harness suites (node_modules/.bin/vitest run --config harness/test/vitest.config.ts, --config harness/test/dryrun/vitest.config.ts). Return what you built item by item with its commit, each ask answered in one sentence, what the checker must merge or change in another builder's files, what moved for the first game, what is not built, and what each live game must change (one sentence each, for its next stage).`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hs:build:census', `${HEAD('b', 'yard/packages/discover (but its strength*.ts files, which are builder A\'s for this unit), yard/harness/checks/content, yard/harness/checks/balance, yard/harness/checks/bold, yard/harness/targets.ts, yard/harness/jobs, the stage texts yard/harness/stages/T1.md, T3.md, T5.md, A2.md, A3.md, A4.md, A6.md and the ledger rows your checks hold; notes yard/notes/harness-HS-b.notes.md; report yard/notes/harness-HS-b.md')}

You build what the harness reads of a game's cards and bosses, each as a measure any game runs with no code of its own (a command beside pnpm discover:routes and pnpm discover:strength, its result a stamped file, stale when the pool or the engine changes), a line in targets.ts with its source said truly (marked proposed where the owner gave no number), a check bound to its ledger row with plants that fail and plants that pass on a fixture game, the stages that gate it (the earliest stage at which a new game has enough built: say which and why), and a fault text in the owner's terms that says the cause, not only the number. Builder A is building the players these need (a wider search, a selective drafter, a reading of whether the player is the cause): A pushes their types in a first commit on origin/yard-hs-a; until they land, build against the players as they are and say which numbers wait on A. In order:
1. THE DUD CENSUS (WHY.md ask 3; LN79, LN81, LN85, LN86, LN88). For every card a player can be offered: three arms paired by seed with the strongest player (the deck; the deck and the card; the deck and a card that is never played). The card's pay is the second less the third; the price of a place in the deck is the first less the third. A card fails when its pay is not above nothing, unless it gives the run a resource that is mostly spent by the act's end and the deck ends the act stronger for it (LN81: a card weak in a fight is sound when it feeds the run). For a failing card the measure prints its parts, which is the theory of why: the same arm with the card kept out of any rule that deals cards first; with the card taking no place on the board where the game has places; with the card silent where it makes the risk module's noise; its pay by turn stood against how long fights last; the act where its runs are lost. Read it on the second game (a scratch copy, read only) and say whether it finds what WHY.md found by hand: Light the Room a dud by the opening hand, a place costing about fourteen points.
2. TWO PLAYERS ON EVERY CARD NUMBER (ask 4): the census with the strongest player and with the shipped expert; a card whose pay changes sign between them is flagged, and the stage explains it before any number moves.
3. TAKING CARDS PAYS (ask 5; LN75, LN77): arms that take none, take every first offer, take at random, and take by the census's table (A's drafter). It fails when no drafter beats taking none by the second act's boss; it never fails a route because more copies of its own card do not lift it. It prints the cost of the eleventh, twelfth and fifteenth card, live and dead, and how often the starter's cards that count or lift others meet in one hand, by act: the reading that told us the second game's starter is an engine and not weak basics.
4. A RULE THAT DEALS CARDS FIRST NAMES ITS CARDS (ask 6): for any content or module rule that orders the draw pile or deals a first hand, the census reruns each card the rule can reach both dealt first and dealt as any other card; a card the rule lowers the deck by is a fault of the rule.
5. A BOSS THREATENS (LN74; with B5.24-boss-acts): over the strongest player's fights with each boss and elite, for each of its turns: what it took or threatened (health, a status, someone who comes in, a change the player must answer), and how many of its turns did nothing. It fails a boss that idles (the second game's last boss "pauses for two turns and then he doesn't do stuff") and never fails one for being felled on the first turn by a very strong deck, which is "rare but awesome": it prints how often that happens for each route and flags it only when it is common. A plant: a boss that waits; a boss that ramps; a boss that dies on turn one to one deck in fifty.
6. THE STAGE TEXTS, each within its 500 words (harness/test/stage-texts.test.ts): T1's research reads how the reference games make a growing deck worth building against a thin deck's consistency (LN76); T3's referee gives two lists apart, what fails the gate's own words and what is tuning for later stages, and a finding about a card comes with its cause and the test of it (LN85, LN86); T5's fixer and A3 act on the census and retune a weak card and never drop it or redo the round for it; A2 and A4 for the boss reading.
Finish: typecheck clean (but games/delve/client), the suites of what you touched, the four harness suites (harness/test, harness/brief/test, harness/checks/story/test, harness/test/dryrun) and pnpm yard ledger check. Return what you built item by item with its commit, what each measure reads on the second and third games today (a table, read only, with your theory written before each run), what the checker must merge, what is not built, and what each live game must change.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hs:build:runner', `${HEAD('c', 'yard/packages/shell, yard/harness/scaffold, yard/harness/checks/screen, yard/harness/run, yard/harness/cmd, yard/harness/intake, yard/harness/brief, yard/harness/stop, yard/harness/shapes, yard/harness/graph.ts, the stage texts yard/harness/stages/T4.md, T7.md and T8.md, and the ledger rows your checks hold; notes yard/notes/harness-HS-c.notes.md; report yard/notes/harness-HS-c.md')}

You build the screen's checks and the runner's gaps. In order:
1. THE PAGE KEEPS NO COPY OF AN ENGINE RULE (WHY.md ask 7; the fault a person met: the second game's page said a light would leave a block and the engine kept it there). A generated test any game's client gets from the template with no code of its own: for every card kind, in every place a game names, lay or play the card, read what the page says will happen (its forecast words, its tooltips' claims about what stays, leaves, costs or hits), run the engine's own step, and compare. Say what "what the page says will happen" can be read from in general (the shell's forecast and the game's words from data) and what a game's client must expose for it. A plant on the frame fixture: a page that keeps its own rule and is wrong.
2. EVERY CARD RENDERS, AND THE TRUNK REFUSES A RED CLIENT (ask 8): a check that renders each screen with every card kind in hand, on the board and offered, and fails on a throw or a blank page (the second game's fight page went blank whenever its starter's scaler was in hand, after an engine operation was renamed, and reached the trunk with 44 red tests). And the stage end's loop: when a stage's merge changes a game's rules, that game's client typecheck and suite run and a red one refuses the merge with the line that names the operation the client does not know; say what you did about a client that is red on the trunk today (the second game's: the next screen stage mends it; the refusal must not strand the stages before it, so say exactly which stages' ends run it).
3. LOOK-ALIKE CARDS (ask 9): two cards or built things that share a glyph once played, or open with the same sentence, and differ in a rule the player watches (one stays, one leaves): flagged at T4 from the words and at T7 from the drawn page.
4. A JUDGMENT THAT CARRIES TUNING FORWARD (LN85; BRIEF 5.29 "It doesn't mean throw the round out"). Today a stage with no registered check waits for the session's judgment (advance --judged <stage>=pass|fail), and a fail opens the stage's next fix round, the third of which starts five fresh drafts (graph.ts, a stage's fix ladder). The session failed two mechanic rounds on findings their own referees said were not the gate's words, and the ladder then threw a round out. Mend it in the runner: the judge line prints the referee's two lists (builder B makes T3's referee write them apart; read them from the result where present); a pass can carry findings forward in the same command, each as a late note placed at the stage named, so nothing is lost by passing; a fail must say which of the gate's own words is not met, and a fail that names none is refused; and the rung of the ladder that starts fresh drafts is reached only when the failure is of the gate's words twice running, never from tuning findings. The regate that withdraws a judgment (cmd/advance.ts, trunk 12265e3b0 and 5e1f5c55f) stands: read it and its two tests first.
5. NOTE IDS (found 2026-12-10): pnpm yard note numbers a late note within its game (LN35 in one game, LN35 in another), the ledger's row ids are one space for all games, and a test fixture that copied the live ledger met a real id and refused a stage's end. Say what the id space should be and mend it once (a ledger id that carries its game where the note is one game's, or one counter for all), with the rows that exist keeping their meaning, the briefs and stop pages still printing them, and pnpm yard ledger check failing a clash.
6. A STAGE'S LANE THAT HOLDS AN OLDER ROUND (found 2026-12-10): after a send-back, the slice stage's lane held an earlier round's unmerged fixes, and merging the trunk into it conflicted; the runner said to merge by hand. Say what the runner should do at a send-back with a lane's unmerged checkpoint (list it, carry it as a patch the next round's first agent applies or drops with reasons) and build the least thing that makes the next send-back need no hand.
7. From unit HR's not-built list, as far as time allows: a way to mark a late note already written as the maintainer's; the Rest room that offers one thing or another in one stop is core's and is left.
Finish: typecheck clean (but games/delve/client), the shell's and scaffold's suites, the screen checks' tests, the four harness suites and pnpm yard ledger check; in a real browser on the frame fixture at both sizes for items 1 to 3. Return what you built item by item with its commit, what the checker must merge, what is not built, and what each live game must change.`, { phase: 'Build', schema: SCHEMA })),
])
const [A, B, C] = hsBuilt

phase('Check')
const check = (A || B || C) ? await unit(() => step('hs:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HS-check.md; the unit's report yard/notes/harness-HS.md (its first screen for the owner in plain words a person would say aloud, twenty lines at most: what the harness now catches before he plays that it did not, said against his own words quoted above, and what it still does not; then for the maintainer: each item built with its commit, each ask answered by id in the words its answer will carry, what is not built, what each live game's next stages meet and must change, and the exact commands the maintainer runs on the trunk after the merge, in order, each safe to run twice and each whole: every pnpm yard ask --answer and pnpm yard note line with all its flags (--by maintainer --placed <stage>, and --mark, --binding, --held and --alone where it is to be held), each on its own line starting with a dash and one backtick). Notes: yard/notes/hs-check.notes.md. Scratch: ${W}/yard-hs-scratch/check/. Builder A${A ? ` says: ${cut(A, 2600)}` : ' stopped: its items are not built; say so'}. Builder B${B ? ` says: ${cut(B, 2600)}` : ' stopped: its items are not built; say so'}. Builder C${C ? ` says: ${cut(C, 2600)}` : ' stopped: its items are not built; say so'}.
In this worktree (branch yard-hs-a): git fetch; merge origin/yard-hs-b, origin/yard-hs-c and origin/yard-trunk by hand, reading both sides (the ledger's rows above all); make the changes each left for you; pnpm typecheck, the harness suites (harness/test, harness/brief/test, harness/checks/story/test, harness/intake/test, harness/test/dryrun) and pnpm yard ledger check at the merged head.
1. The search: your own planted set-up pair on a fixture module, which the old growth misses and the new one finds; the second game on a scratch copy (read only): does its strong player now lay the card that lifts the cards to its right before them, and what does the bare starter win, against WHY.md's 61% and 88.5%? The first game's trace and text digest: unchanged, or moved for a reason you can state card by card.
2. The player-is-the-cause reading: a planted measure whose headline is the player's fault (it must fail) and one that is the card's (it must pass).
3. The dud census on the second game as the trunk holds it, read only: does it name Light the Room's cause without being told, and does it leave Struck Lode standing as a resource card? On the first game, whose pool the owner accepted: what fails, and can you defend each to him? Its cost in thread-hours.
4. Taking cards pays: on the second game it must fail today (taking every first offer wins almost nothing), with the reason printed; on the first game say what it reads.
5. The boss reading: the second game's last boss as the owner played it (his recorded runs: ${MAIN}/yard/playtests/runlogs) must fail as idle; a boss felled on its first turn in one run of fifty must pass.
6. The screen: your own breaks on the frame fixture in a real browser (a page that keeps its own wrong rule, a card kind the page cannot draw, two look-alike cards): each stopped by its check, or you say it is not.
7. The runner on a scratch run (the dry run's stub session): a pass that carries three findings forward files three notes at their stages; a fail that names none of the gate's words is refused; two fails on tuning findings never reach fresh drafts; the regate's two tests still pass. Note ids: a clash fails pnpm yard ledger check, and the live ledger reads clean.
8. Every new check: its plant fails it; any that would stop a stage a live game has already passed (say which, and whether that is right; the second and third games are in T5 now and must not be stranded by a check whose mend belongs to a later stage).
9. The live games, read only (${BEAST}, ${DELVE}): which briefs of their next stages change, and what the session must do by hand at the merge, if anything.
Push yard-hs-a. Say plainly which asks are answered, which are not, and what is still not held for a new game.`, { phase: 'Check', schema: S({ merged: STR, search: ARR, census: ARR, drafting: ARR, boss: ARR, screen: ARR, runner: ARR, new_checks: ARR, first_game: STR, live_games: ARR, answered: ARR, not_answered: ARR, still_not_held: ARR, maintainer_runs: ARR, defects: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, C, check })
