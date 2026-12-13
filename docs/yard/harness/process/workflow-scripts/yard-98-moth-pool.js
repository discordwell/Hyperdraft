export const meta = {
  name: 'yard-98-moth-pool',
  description: 'Widen the Moth game\'s card pool: map the engine vocabulary, tools and a measured baseline; three designers (pairs, routes, turns) and one planner; build; tune with the game-playing players; then an independent check that tries to refute it',
  phases: [{ title: 'Map' }, { title: 'Design' }, { title: 'Build' }, { title: 'Tune' }, { title: 'Check', model: 'opus' }],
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
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const WT = `${W}/yard-moth-pool`
const GAME = `${WT}/yard/games/mothlight`
const SCR = '/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const OWNER = `The owner's words, 2026-12-13, whole (he dictates; names can be garbled):
"Anyhow I do feel like a lot of the games, not so much Hermark but some of the other games, suffer from a limited card pool. Especially now, in the Miner game, the card pool is tight. You can definitely tell it's well balanced but you can tell that it's limited. The same for the Moth game. The Moth game feels a lot more samey though.
Honestly we just need to have a lot more breadth and this is where you really need to use that game-playing harness because as you add more cards, the trick is to add cards that work with existing cards in synergistic ways. Not everything has to be a super obvious synergy. Not everything has to be spelled out as a synergy.
For example the Matic and the Strike Twice: that's a strong synergy because you're playing a car that costs 2 spaces twice with a 1-space card. It's a good synergy because you're not explicit. There's no explicit mechanic that says, 'Hey this is a synergy. Come look at me.'
I want you to look at the three non-Hermark games and improve the card selection."
(The example is from his Miner game: a card that takes two spaces of a row, fired twice by a card that takes one. Nothing on either card names the other.)
Standing words of his that bind this work: tune on Hard against the strongest play, Regular is derived; never fix a strong option with a cap; a weak card is data, so find out why it is weak before changing it; a power-up is priced by what holding it costs (one that keeps no place in the deck or the turn is stronger than one that does); a route that is one thing done again and again is a fault even when it is strong; a core mechanic needs many cards and relics acting on it (Slay the Spire's poison, shivs and exhaust are his measure); every count on screen is explainable after play; no line of play lets the player wait in safety; few words on a card, said as a person would say them; a design example shows the idea, never exact numbers.`

const HEAD = (seat) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: Mothlight is a small roguelike deckbuilder in the HYPERDRAFT YARD workspace (a pnpm workspace under yard/: packages core, mechanics, sim, players, discover, shell and others; a game is a content pack plus a client). Its owner played it and says its card pool is limited and its runs feel the same. The job of this run is to give Mothlight a much broader card selection whose cards work with one another, with many synergies left unstated for the player to find, proved by the workspace's own game-playing players and not by reading. The game today: ${GAME}/content/cards.ts (23 cards, 12 relics), content/index.ts (five foes reskinned for three acts, the economy), mechanics/wick.ts (end the turn with exactly 1 energy for +2 Grit), client/ (its own drawn client), test/.

${OWNER}

Your seat: ${seat}

Where: the git worktree ${WT} (branch yard-moth-pool, cut from the branch the game lives on; sparse: yard and docs/yard). Run commands from ${WT}/yard. Another session owns this game's live checkout at ${W}/big-fluffy-claude-going-64a80661: never write there, and never write under ${W}/yard-trunk, ${W}/yard-trunk-lanes, ${W}/yard-her-acts, ${W}/hd-bots or ${W}/hd-w1. Other games share the packages: a change under yard/packages must leave every other game's behaviour as it is (prefer no change there at all; a card that needs a new engine op is worth less than one built from what the engine has). Commit as you go with paths named, and push (git push origin yard-moth-pool). Never run git stash, reset, clean or rebase. Never stop a process by pattern (pkill, killall): only a process id you started. Scratch files go under ${SCR}/ (make your own folder there), never /tmp. Never generate pictures and never call an image model: a new card is drawn the way the client draws the cards it has. The machine is shared with several long runs: at most 2 workers for any measurement, and a quiet long run is not a hang. Append progress to your notes file as you go and continue from it if it exists. This workspace's rule: every real bug you find gets a regression test. Player-facing words: plain, short, sayable aloud; no workshop words on a card.`

const MAP = S({ notes: STR, vocabulary: ARR, client_needs: ARR, tools: ARR, baseline: ARR, sameness: ARR, limits: ARR })
const DESIGN = S({ file: STR, cards: ARR, relics: ARR, synergies: ARR, needs_engine: ARR })
const PLAN = S({ file: STR, cards: ARR, relics: ARR, unstated: ARR, cut: ARR, measures: ARR })
const BUILT = S({ commits: ARR, cards: ARR, relics: ARR, tests: ARR, not_built: ARR, report: STR })
const TUNED = S({ commits: ARR, baseline_vs_now: ARR, synergies_measured: ARR, changed: ARR, dead_or_dominant: ARR, sameness: ARR, not_done: ARR, report: STR })
const CHECK = S({ verdict: STR, refuted: ARR, mended: ARR, held: ARR, not_held: ARR, play_copy: STR, report: STR })

phase('Map')
const map = await unit(() => step('moth:map', `${HEAD(`the mapper. You change no game file; you write ${WT}/yard/notes/moth-pool-map.md and return its substance.`)}

Do, in order:
1. Install (pnpm install --frozen-lockfile --prefer-offline in ${WT}/yard) and run the game's own tests, so you know the checkout works.
2. Vocabulary. Read yard/packages/core (its Op, Amount, count, condition, trigger, keyword, status and relic passive types, as they are on THIS branch) and list everything a card or relic can already do with no engine change, each with one example line. List separately what the first game (yard/packages/content-noir, yard/games/four-dollars) uses that Mothlight does not. This list is what three designers will design from: be exact, and name the file and type for each entry.
3. The game as it plays. Read the 23 cards as a system: which counts they read (unspent energy, cards played this turn, cards exhausted), the wick rule, the three statuses, Grit; what decks the game can make today and why its runs feel alike (write the two or three decks a strong player ends on, from measurement, not from reading).
4. The client. Say exactly what a new card needs to be drawn like the existing ones (yard/games/mothlight/client: art, glyphs, sprites, skin): which files, whether a card's face is drawn from data or needs an entry per card, and what a card with a new kind of effect would need. No pictures are generated in this run.
5. The tools. Find every way this branch can play the game without a person (yard/packages/sim, players, discover, loops/game.ts, harness tools) and run each on Mothlight. Say for each: the command, what it measures, how long it takes at 2 workers, and whether it works on Mothlight as it stands (fix a tool only if the fix is small and breaks nothing; otherwise report it). The run needs at least: the strongest player's wins by act on Hard and on Regular over a fixed seed set; how often each card is taken when offered and what taking it does to the win rate; and a way to play a fixed deck against a fixed fight (to measure two cards together against each apart).
6. The baseline, measured now and saved under ${SCR}/map/: wins by act on Hard and Regular for the strongest player (say the seeds and the interval), each card's take rate and worth, and a number for sameness that the later stages can move (for example the share of winning runs whose final deck shares its five most played cards, or the count of distinct deck kinds among winning runs: choose it, define it in one sentence, measure it).
Return what a designer and a tuner need without opening your notes: the vocabulary as lines, the client's needs, each tool with its command, the baseline numbers with their seeds, the sameness number with its definition, and every limit you hit.`, { label: 'moth:map', phase: 'Map', schema: MAP }))

const mapSaid = map ? `The mapper's findings (its notes: ${WT}/yard/notes/moth-pool-map.md; read them whole first): ${cut(map, 9000)}` : `The mapper stopped: read ${WT}/yard/notes/moth-pool-map.md if it exists, and do its items 2 to 5 yourself first.`

phase('Design')
const LENSES = [
  ['pairs', `the designer of PAIRS. Design from two-card and three-card combinations that nothing on the cards announces, in the manner of the owner's example: a card that repeats, moves, copies, refunds, delays or re-triggers something, set beside cards for which that is worth far more than it looks. Start from the counts the game already reads (unspent energy, cards played this turn, cards exhausted, the wick's exactly-1-energy rule) and find the cards that make two of those counts pull against or feed one another.`],
  ['routes', `the designer of ROUTES. Design three or four new ways to build a deck that the engine already supports and the game does not have, each with its makers, its payoffs and at least two bridge cards that sit in two routes at once, so that a run's offers send it somewhere different from the last run. Each route must have more than one decision in it and something to decide late in a run; a route that is one count stacked higher each turn is a fault the owner has named.`],
  ['turns', `the designer of TURNS. Design from the single turn: the wick asks the player to end on exactly 1 energy, so design cards that change what a turn's energy, hand and order are worth (costs that move, cards that are better first or last or alone, cards that pay for holding or for emptying the hand, cards that turn Block or a status into something else), and the relics that reshape a whole run. Also name every card of the 23 that should change, with the reason measured or argued from the map's numbers.`],
]
const designs = await parallel(LENSES.map(([key, lens]) => () => unit(() => step(`moth:design:${key}`, `${HEAD(`${lens} You change no game file; you write ${WT}/yard/notes/moth-pool-design-${key}.md.`)}

${mapSaid}

Propose 30 to 40 cards and 6 to 10 relics from your lens, in the game's own world (a moth with a lantern crossing a night coast: light, oil, wick, glass, sea, fog, bells, birds). For each: its name, rarity, cost, exact effect in the engine's own vocabulary (the map's list; mark any that needs an engine change and say what), its upgrade, the words on its face (as few as the existing cards carry), and which cards (old or proposed) it is strong with and why. Mark each synergy STATED (a card's text names the thing) or UNSTATED (nothing does); most should be unstated. Price every lasting or repeating lift by what holding it costs. Before you write a card down, test the idea cheaply where the map gives you a tool for it: a proposed pair played in a fixed deck against a fixed fight, together and apart. A pair you measured is worth three you argued. Say for each of the game's present decks what your cards do to it, and name the deck kinds your cards make possible that do not exist today. Two other designers work beside you from other lenses; overlap is fine.
Return the file, each card as one line (name: cost, effect), each relic as one line, each synergy as one line with STATED or UNSTATED and MEASURED or ARGUED, and what needs an engine change.`, { label: `moth:design:${key}`, phase: 'Design', schema: DESIGN }))))

const got = designs.filter(Boolean)
const plan = got.length ? await unit(() => step('moth:plan', `${HEAD(`the pool's planner. You change no game file; you write ${WT}/yard/notes/moth-pool-plan.md, the one plan the builder builds from.`)}

${mapSaid}

Three designers wrote proposals, each from its own lens: ${WT}/yard/notes/moth-pool-design-pairs.md, moth-pool-design-routes.md and moth-pool-design-turns.md (${got.length} of 3 returned). Read all three whole. Choose one pool from them: about 45 to 60 new cards (so the game holds 70 to 85) and 10 to 15 new relics, with the changes to the present 23 that the designers argued well. Choose for the whole, not card by card: every deck kind has its makers, payoffs and bridges at each rarity; no card is another with a bigger number; the commons carry the routes (a route that needs a rare to start is not a route); each present count (unspent energy, cards played, cards exhausted, the wick) has more cards and relics acting on it than today, and say the share against the reference in ${WT}/docs/yard/research/reference-mechanic-share.md if that file exists on this branch. Keep a list of at least fifteen UNSTATED synergies the pool is built around, each naming its cards and what measuring it would show (together against apart), for the tuner to measure and the checker to try to refute. Prefer cards the engine can already express; take an engine change only where a route cannot exist without it, and say what it would cost every other game. Write, for each card: id, name, rarity, cost, exact effect and upgrade in the engine's vocabulary, the face's words, its route or routes. Say what you cut and why, in one line each.
Return the file, every card and relic as one line, the unstated list, the cuts, and the measures the tuner must take.`, { label: 'moth:plan', phase: 'Design', schema: PLAN })) : null

phase('Build')
const built = plan ? await unit(() => step('moth:build', `${HEAD(`the builder. You own ${GAME}/ (content, mechanics, client, test) and, only where the plan says an engine change is needed, the smallest change under yard/packages with a test that every other game plays as before; notes ${WT}/yard/notes/moth-pool-build.notes.md; report ${WT}/yard/notes/moth-pool-build.md.`)}

${mapSaid}

The plan: ${WT}/yard/notes/moth-pool-plan.md (read it whole; the planner's summary: ${cut(plan, 5000)}).

Build the plan's pool. Every card and relic is in the content, is offered in play as its rarity says, is drawn by the client like the cards the game has (the map says what that needs; a card the client cannot draw is not built), and carries the plan's few words. Tests: each new kind of effect proved by a test that plays the card and reads the state; every card played once by a test that finds no card whose effect does nothing; the present tests still pass, or are changed only where the plan changes a present card, saying which. Keep the game's present foes and economy as they are: the tuner moves numbers after measuring. Run the game's tests, the workspace typecheck for the projects you touched, and one whole run by a player from the map's tools on Hard, before you report. Where the plan asks for something the engine cannot do and the change would touch other games, build the nearest card the engine can do and say so.
Return the commits, each card and relic built as one line, the tests, what is not built and why, and where the report is.`, { label: 'moth:build', phase: 'Build', schema: BUILT })) : null

phase('Tune')
const tuned = built ? await unit(() => step('moth:tune', `${HEAD(`the tuner. You own the numbers in ${GAME}/content and its tests; notes ${WT}/yard/notes/moth-pool-tune.notes.md; report ${WT}/yard/notes/moth-pool-tune.md. The owner said of this kind of work: "this is where you really need to use that game-playing harness".`)}

${mapSaid}

The plan: ${WT}/yard/notes/moth-pool-plan.md. The builder's report: ${WT}/yard/notes/moth-pool-build.md (summary: ${cut(built, 3500)}).

Measure the new pool with the map's tools on the map's seed sets, then on fresh seeds, and tune it:
1. Difficulty stays where it was. The strongest player's wins by act on Hard, against the map's baseline: inside the baseline's interval, or moved on purpose with the reason. If the strongest player cannot use the new cards (it plays the new pool worse than a plain deck where a person plainly would not), say so and mend the player's knowledge of the cards where this branch allows, and do not tune cards to a player that cannot see them.
2. Every card earns its place: taken when offered at a rate above a floor you state, and worth something when taken. A card that is never taken or never played is data: find why (cost, the count it reads never rises, its partner is too rare, the player cannot see it) and change the cause. A card taken nearly always is too strong or the rest of its rarity is too weak: say which, and never fix it with a cap.
3. Every unstated synergy of the plan's list, measured together against apart in a fixed deck and in whole runs. Keep the ones that are real, strengthen or cut the ones that are not, and write the table.
4. Runs differ. The map's sameness number, before and now; and the deck kinds among winning runs, each with its share. No one kind should be most of the wins.
5. The owner's standing faults, each looked for and said plainly: a line that waits in safety; a fight no deck can finish; a route that is one count stacked; a lift that costs nothing to hold.
Change numbers, costs and rarities; change a card's effect only with the reason written. Each change with the measurement before and after. Report honestly what is still weak or strong, and what you could not measure.
Return the commits, the baseline against now, each synergy with its measurement, what you changed and why, what is still dead or dominant, the sameness numbers, and what is not done.`, { label: 'moth:tune', phase: 'Tune', schema: TUNED })) : null

phase('Check')
const check = built ? await unit(() => step('moth:check', `${HEAD(`the independent checker. You built none of this. Try to refute it; mend only small defects, each with a test; notes ${WT}/yard/notes/moth-pool-check.notes.md; report ${WT}/yard/notes/moth-pool-check.md and, for the owner, ${WT}/yard/notes/moth-pool.md.`)}

${mapSaid}

The plan ${WT}/yard/notes/moth-pool-plan.md, the builder's report ${WT}/yard/notes/moth-pool-build.md, the tuner's report ${WT}/yard/notes/moth-pool-tune.md (${tuned ? `summary: ${cut(tuned, 3500)}` : 'the tuner stopped: its measurements are yours to take, at least items 1, 2 and 3 of its brief, and say plainly that the pool is built and untuned if you cannot'}).

Check, writing your theory before each run:
1. The claims, on seeds neither the builder nor the tuner used: wins by act on Hard and Regular against the baseline; five of the unstated synergies chosen by you, together against apart; the sameness number.
2. Every card and relic: in the content, offered, played in self-play at least once across your runs (a card that is never played by any player in any run is dead until shown otherwise), drawn by the client (open the game in a browser if this branch gives you a way, or render the card faces with the client's own tests; a face that overflows, clips or shows no art is a defect).
3. Unstated means unstated: no card of an unstated synergy names its partner or the count's trick in its words. And the words: read every new face aloud; mend any that a person would not say, and any that runs long.
4. The owner's standing faults, looked for with your own plants: a deck that waits in safety, a fight that cannot end, a dominant card (taken nearly always), a dead card.
5. Other games untouched: if anything under yard/packages changed, the first game's and every fixture's tests still pass and their recorded traces are the same.
6. A play copy the owner can open: build the game's client the way this branch builds it and say the exact command that serves it and the folder it serves from (serve nothing yourself and leave no process running).
Then write ${WT}/yard/notes/moth-pool.md for the owner: what the pool is now (the counts, the deck kinds, the synergies worth knowing about named without spoiling how to find them all), what was measured, and what is still not right, in plain short sentences with the numbers that matter.
Return your verdict (pass, or what fails), what you refuted, what you mended, what holds, what does not, the play copy's command, and where the reports are.`, { label: 'moth:check', phase: 'Check', schema: CHECK, model: 'opus', effort: 'high' })) : null

return finish({ map, designs, plan, built, tuned, check })
