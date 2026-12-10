export const meta = {
  name: 'yard-harness-hj',
  description: "YARD harness unit HJ: the owner's rule for scaling in every game (more than one way to break the game, each one arranged; a scaler that reaches its height with any cards beside it is a fault), built into the lab, the targets and the design stages, with three checks his play of the second game asked for (a boss whose turns change nothing, a first turn with no answer, a harder fight that pays and shows its pay); two builders, then an independent check on both games",
  phases: [
    { title: 'Build', detail: 'the scaling measure; the fights checks' },
    { title: 'Check', detail: 'independent: merges both, then both games as they stand' },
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


// ---- yard-78: HJ, in the worktrees yard-hj (branch yard-hj) and yard-hj-b (branch yard-hj-b), cut from the trunk at HH's merge
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const WT = (x) => (x === 'a' ? `${W}/yard-hj` : `${W}/yard-hj-b`)
const BR = (x) => (x === 'a' ? 'yard-hj' : 'yard-hj-b')

const HEAD = (x, files) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme, stage by stage (yard/harness; docs/yard/harness/DESIGN.md, "The stage graph"; the lab is pnpm discover, packages/discover; the targets are yard/harness/targets.ts). On 2026-12-10 the owner played the second game's first slice (id delve, The Buried Sun: cards laid on a row of blocks, one Work fires the row left to right, a forge raises cards by tier) five times on Hard and wrote (${MAIN}/docs/yard/BRIEF.md 5.24, with his words in full; read 5.3, 5.10 to 5.12 and 5.16 too): "The drive home, the card that scales off of how many actions happen before it, is really good. There are two ways of mega scaling: Temper and that guy, and that guy just kind of scales by itself. This feels a little bit like it's solved. [...] I don't know if this needs to be a separate harness or a design harness or what but you need to look at how you are getting scaling. Keep in mind that you want some scaling. You want the player to feel like they're breaking the game a little bit but you want them to have more than one way of doing that. And you don't want something where it's just 'use it by itself' or like the card that gets more powerful when you just place it at the end. That's all you need to do. I know I said that I wanted things that are powerful in conjunction with other stuff and the problem is, this is powerful in conjunction with other stuff. It's just that it can be like any: you don't have to do much to set it up. It just kind of happens. You just put it at the end. That's all the strategic decision-making and then press this button to kick ass." And: "if you don't get defense, that's in your first turn and they're attacking the first turn. That's really rough [...] The final boss just kind of sits around and does nothing. [...] It's cool that you have some fights that are harder than others but does that give you any reward? Because generally if you're fighting tougher enemies, you get something for it." The harness made this happen: it proves a bold pool by "a spike in every deck: the starter deck plus one card clears the growth line" (targets.ts bold.spike-proved, bold.growth-ratio, bold.goes-off, bold.systems-multiply; the bold critic of the pool stage; the mechanic stage's drafts and judges), which rewards exactly the card that needs nothing beside it. This unit makes the harness ask for what he asked for, in every game: the harness names no game, and delve and the first game (four-dollars, Her Mark) are only the cases it is proved on.

Where: the git worktree ${WT(x)} (branch ${BR(x)}, cut from the trunk; run commands from its yard/ folder; pnpm is installed). Commit as you go with paths named and push (git push -u origin ${BR(x)}); fetch and merge origin/yard-trunk before you finish. Two builders work side by side; yours owns ${files}. Keep out of the other's files; a line you need in one of theirs goes in your report for the checker, who merges both. Another harness unit (HI) is at work on the branches yard-hi-a and yard-hi-b in harness/run, harness/readers, harness/shapes, packages/lint and packages/shell: keep out of those files. Never run git stash, reset, clean or rebase. Never write under ${W}/yard-trunk or ${W}/yard-trunk-lanes (the live run: read only), and never edit yard/games/delve, yard/runs or yard/packages/client. Never run codex login or logout, never run sr (bare, setup, login or switch), never restart the local router. The machine is shared and loaded: at most 2 workers, one browser at a time, ports outside 4832 to 4850; a timeout under load is run again alone before it is called a failure; never stop a process by pattern (pkill): only one whose id you started. Scratch in your session's scratchpad, small. Every new check has a plant it must catch and a floor or line measured on real games with its sample stated, as targets.ts does for every row (read how its rows are written: what, value, from, heldBy, the note that says how to move it); every stage text you change still passes yard/harness/brief/test (a page at most, no game named, no number restated). The first game must read and play exactly as before: say how you showed it. The repository is public: no keys or tokens in anything written to it. Write plainly. Append progress to your notes file as you go and continue from it if it exists.`

const SCHEMA = S({ built: ARR, measure: STR, on_delve: ARR, on_first_game: ARR, for_checker: ARR, first_game: STR, not_built: ARR, open: ARR, commit: STR })

phase('Build')
const [A, B] = await parallel([
  () => unit(() => step('hj:build:scaling', `${HEAD('a', 'yard/packages/discover, yard/harness/targets.ts, yard/harness/checks (the bold checks and a new one for routes), yard/harness/stages (the mechanic stage\'s drafts, judges and synthesis; the forks stage; the pool stage and its critics; the players-at-the-game stage), docs/yard/harness/DESIGN.md')}

Your unit: HJ-A, the scaling measure. Notes file: yard/notes/harness-HJ-a.notes.md. Report: yard/notes/harness-HJ-a.md.
1. Say what a route is, so a tool can find one. A scaler is anything whose effect grows with a count the game keeps (cards fired before it, a tier, a status's stacks, things standing, turns passed, a pile's size); a route is a scaler with what feeds it. Find scalers from the effects as data (the pool is effects; core's ops name what they read), not from a list a designer writes; a module's own scaler (a mechanic that reads its own state) states what it reads through the contract if the lab cannot see it (say what the smallest contract member is, write it into your report for the checker, and do not edit packages/core yourself).
2. Measure what a route needs. For each scaler, by the lab's own players on the game's own fights: its growth (the lab's growth line, as bold.growth-ratio reads it) in three decks: the starter plus the scaler; the starter plus the scaler plus the partners that feed it best (found by search over the pool, a small set, named); and the scaler among filler drawn at random from the pool. From these: is it self-starting (it clears the line with filler: "just put it at the end"), arranged (it clears the line only with partners, and names them), or dead. Also what arranging costs in play: the turns before it pays, and what the deck gives up meanwhile.
3. Measure the routes against each other: how many separate routes are arranged and clear the line (two routes that need the same partners are one); each route's share of the strongest player's winning decks over whole runs; and whether two winning decks look alike (the lab's sameness measure, read on decks).
4. Targets and checks, with lines measured and stated, never guessed: a pool passes when at least a stated number of separate arranged routes clear the line (the owner: more than one way; propose the number from what good games of the kind have, the research briefs in docs/yard/research have their growth, and say why), no route is self-starting, and no route holds more than a stated share of the strongest player's wins. bold.spike-proved changes with it: a spike is proved with its partners, and a card that clears the line with filler alone is the fault this unit exists to find (keep the owner's earlier ask alive: things that are powerful in conjunction; build bold; no cap for safety: the fix for a self-starting scaler is never a cap, it is a count the player has to arrange). Plants for each (a self-starting scaler; two routes that are one; one route that takes every win).
5. The stage texts: the mechanic stage's drafts name the routes the mechanic gives and what each asks the player to arrange, and its judges read for "a route that asks nothing"; the pool stage's bold critic and its lab step use the new measure; the players-at-the-game stage's "solved" finding names the route. Each within its page.
6. Prove it on both games as they stand (read only): on delve at the slice's head (branch yard/delve/T7: Drive Home, Temper and whatever else the tool finds) the measure must say what the owner said from play, with numbers; on the first game it must find its known routes and say which are arranged. Where the tool disagrees with what a player would say, the tool is wrong: fix it or say what it cannot see.
Finish: tsc clean for the packages you touched and the harness, the discover and harness suites, the briefs suite, pnpm game for the first game at 2 workers.`, { phase: 'Build', schema: SCHEMA })),

  () => unit(() => step('hj:build:fights', `${HEAD('b', 'yard/packages/sim (new measures and their commands), yard/harness/checks (new checks for fights and the run page; not the bold checks), yard/harness/stages (the acts stage, the run-layer stage, the screens stages), yard/packages/core only where a fact is missing from the observation')}

Your unit: HJ-B, three checks from the owner's play. Notes file: yard/notes/harness-HJ-b.notes.md. Report: yard/notes/harness-HJ-b.md.
1. A boss that does nothing ("The final boss just kind of sits around and does nothing."). Measure, for every boss and elite of a game, under the game's strongest player and under a careless one: the share of its turns that change nothing the player must answer (no health taken or threatened beyond what the player's standing defence absorbs without choice, no arrival, no status, nothing on the board moved); and whether the fight asks for a different row or hand from its first third to its last (a fight that is one puzzle solved once is flat). A check fails a boss above a measured line; the line comes from both games' bosses as they stand and the fixture, stated with its sample. Plant: a boss that mends and waits.
2. The first turn ("if you don't get defense, that's in your first turn and they're attacking the first turn. That's really rough"). Measure, for every fight: whether its foes hit on the first turn; over the opening hands the game deals (the starter, and decks as they stand at that point of a run), the share that hold no answer (a card that prevents or absorbs, by the effects as data), and what the first turn then costs in health against a hand that has one. Report it per fight and per act; a check lists (advisory at first: say why, and what would make it a gate) the fights where a stated share of opening hands lose a stated share of health before the player has made one choice that mattered. The owner also wrote that a first blind run losing and Act 1 being easy for one who knows the game is right (BRIEF 5.23): this check is about luck the player cannot answer, never about difficulty.
3. A harder fight pays, and the page says so ("does that give you any reward? Because generally if you're fighting tougher enemies, you get something for it"; "I don't know what the hard fight is"). A check on the content: a fight the game marks harder (its elite, by the game's own word) pays more than a plain one of its act, by the rewards as data. A check on the page (the facts the shell's pages state; read how the screen checks read facts): where the player chooses among ways on, each harder way is marked and its pay is drawn on the choice before it is taken, and a page that offers one way is a page with one choice (docs/yard/harness/WORDS.md rule 8). The stage texts for the acts and the run layer say both, within their page.
4. Prove each on both games as they stand (read only; delve at the slice's head, branch yard/delve/T7): the numbers for delve's last boss (Aldous Stowe) and each other boss, for the first turn of each of delve's fights on Hard, and what delve's elite pays against a plain fight; the same for the first game. Where a measure disagrees with what a player would say, fix the measure or say what it cannot see.
Finish: tsc clean for the packages you touched and the harness, the sim and harness suites, the briefs suite, the first game's text digest and trace gate if you touched packages/core, pnpm game for the first game at 2 workers.`, { phase: 'Build', schema: SCHEMA })),
])

phase('Check')
const check = (A || B) ? await unit(() => step('hj:check', `${HEAD('a', 'the merge, as the checker: you fix only small defects, each with a test')}

You are the independent checker and the one who merges. You built none of this. Report: yard/notes/harness-HJ-check.md; the unit's report yard/notes/harness-HJ.md (what now exists and where, by check and command; what each game's next stages must do to use it; what is not built). Notes: yard/notes/hj-check.notes.md. Builder A (the scaling measure)${A ? ` says: ${cut(A, 2500)}` : ' stopped: say its items are not built'}. Builder B (the fights checks)${B ? ` says: ${cut(B, 2500)}` : ' stopped: say its items are not built'}.
In this worktree (branch yard-hj): git fetch; merge origin/yard-hj-b and origin/yard-trunk by hand, reading both sides (the trunk may now hold harness unit HI: resolve with care in harness/checks and the stage texts); make the changes each builder left for you (a contract member the scaling measure needs goes in now, with the contract's doc and gate); pnpm typecheck and the harness suites at the merged head.
1. Play before you measure. Play delve's slice yourself in the text game (pnpm play:session, from a scratch worktree of branch yard/delve/T7 merged with this one) for two runs on Hard: one built on Drive Home laid last behind whatever is in hand, one that refuses it. Say what you found by play; then run the scaling measure and say whether it tells the same story with numbers: is Drive Home called self-starting, is Temper a separate route, how many routes clear the line, what share of the strongest player's wins each takes. Then the owner's own recorded runs (${MAIN}/yard/playtests/runlogs, the files whose head names delve; read with pnpm sim:runlog): which routes did his winning and losing decks ride.
2. Break the measure: a scaler that needs one specific partner and nothing else (arranged, or free?); a scaler whose count is turns passed (self-starting?); a card that is strong but does not scale (must not be called a route); two scalers fed by the same partners; a pool of ten routes each weak. For each say what the tool said and whether a designer would agree.
3. The fights checks on both games: Stowe and each other boss by your own count from a recorded fight against the tool's share; the first turn on three fights by dealing 200 opening hands yourself; the elite's pay by reading the content. The page check on a scratch build of delve's slice and on the fixture: a harder way unmarked, a pay not drawn, a page with one way.
4. The first game: what the measures say of it (its routes, its bosses, its first turns), read as a player who knows it: right, or noise. Its text digest, trace gate, pnpm game at 2 workers: unchanged.
5. The stage texts: read each changed one as the designer who will be handed it. Would it still produce "the card that gets more powerful when you just place it at the end"? Would it now produce a pool with no scaling at all, or a cap (the owner: "you want some scaling"; no cap for safety)?
Push yard-hj. Say plainly for the maintainer: what the harness now asks of a pool and a boss, what it found on delve and on the first game, and what the next design stage of each should be told.`, { phase: 'Check', schema: S({ merged: STR, play: ARR, measure_vs_play: ARR, breaks: ARR, fights: ARR, first_game: ARR, texts: ARR, defects: ARR, for_delve: ARR, for_first_game: ARR, verdict: STR, commit: STR }) })) : null

return finish({ A, B, check })
