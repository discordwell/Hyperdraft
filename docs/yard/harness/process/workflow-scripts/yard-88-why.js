export const meta = {
  name: 'yard-delve-why',
  description: "YARD, the second game: the owner played Light the Room and found it broken and a dud, and asked that the harness's players play smart and that findings come with a theory of why. Four readers side by side (the reported fault reproduced to its cause; a tested theory of why the card is weak; whether the harness's players make the plain play; how the reference games make a growing deck worth it), then an independent check that tries to refute each, then one page",
  phases: [
    { title: 'Read', detail: 'four readers side by side, read only, each in its own scratch' },
    { title: 'Check', detail: 'independent: reruns the repro and the measures, tries to refute each theory' },
    { title: 'Page', detail: 'one page: the causes, the notes to file, the asks' },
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


// ---- yard-88: why (the second game's weak card, the players' plain play, deck size), read only; scratch yard-why-scratch
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const TRUNK = `${W}/yard-trunk`
const SCR = `${W}/yard-why-scratch`
const OWNER = `The owner's words, 2026-12-10, after the mechanic's fifth round printed that two cards lose every run and gave no cause:
"So here's the thing. Maybe when you're playing and you notice that a card is bad, that's good data. It doesn't mean throw the round out. It means maybe that card needs retuning or, more importantly, maybe you should figure out why it's bad. For example, Light the Room seemed kind of broken. It didn't disappear sometimes and even when it did it's still largely a dud. It's still not doing that much and it's taking up space. Something that's taking up space is not great. Also when you're playing Cairn, that had better fucking be in the very first position because otherwise what are you even doing? Play smart. Try to figure out a theory for why this stuff does it."
And the same day: "generally small decks are stronger because they are more consistent. It's better to have one copy of each card than two copies of each card. To compensate for this and to force players to do things, this is why you have empty rubbles so the effect is lessened when you increase your deck size. This is also why the starter cards, at least inspired, are weak attacks and blocks that are sort of the basic for any deck." ("empty rubbles" is dictation nobody could read; "at least inspired" is probably "at least in Spire".) And: "Struck Load is weak but it's okay because it gives you a source of ore so it's kind of a play when you're ahead, to be able to upgrade your cards."`

const HEAD = (seat, dir) => `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness that builds roguelike deckbuilders from a theme (yard/harness). Its second game is a block world, id delve (yard/games/delve: a row of blocks called the course, cards laid on it and worked left to right; rules in yard/games/delve/mechanics/course/, the wiki and manual in yard/games/delve/wiki, the mechanic's document in docs/yard/delve/mechanic/synthesis.md). The owner played its slice in a browser and told us what he saw. Your work is to find out WHY, with a theory written down first and then tested, so the game's next stages can act on a cause and not on a number.

${OWNER}

Where: read the trunk's checkout ${TRUNK} (branch yard-trunk; the built game the owner played is yard/games/delve there, and its client yard/games/delve/client). You change NOTHING in ${TRUNK} or in any lane (${W}/yard-trunk-lanes/*: the mechanic's sixth round is working in ${W}/yard-trunk-lanes/gameplay now; read it only if you need round 5's rule, and say when you did). Your seat: ${seat}. Your scratch folder is ${dir}/ (make it; every file you write is in it; for a copy of the code that you can patch and run, make a detached git worktree of the trunk inside it: GIT_LFS_SKIP_SMUDGE=1 git -C ${TRUNK} worktree add --detach ${dir}/wt yard-trunk, then GIT_LFS_SKIP_SMUDGE=1 git -C ${dir}/wt sparse-checkout set --no-cone '/*' '!/frontend/' '!/assets/', then pnpm install --frozen-lockfile in ${dir}/wt/yard; remove it with git -C ${TRUNK} worktree remove --force ${dir}/wt when you finish, keeping your patches as .patch files). Append progress to ${dir}/notes.md as you go and continue from it if it exists. Write your report to ${dir}/report.md.

Rules of this machine: it is loaded (other work runs beside you), so heavy jobs run with at most two workers and under the harness's worker lock where the tool takes it (the runner and pnpm discover:routes do); never stop a process you did not start, never by pattern; close every process you start and say so; no server on ports 4832 to 4870 (the owner's builds are served there: read them, never restart them); nothing in /tmp; never git stash, reset --hard, clean or rebase; you commit nothing.
The owner's recorded runs of this game are in ${MAIN}/yard/playtests/runlogs/ and ${MAIN}/yard/playtests/owner-runs/ (jsonl; yard/tools/play-server and the harness's balance read, pnpm yard balance, know the format): they are evidence of what he saw.
Write for a reader who was not here: plain sentences, every claim with its evidence (a file and line, a seed and the steps, a table), measured apart from argued.`

const R = S({ theory: STR, tested: ARR, cause: STR, evidence: ARR, proposed: ARR, not_done: ARR, report: STR })

phase('Read')
const reads = await parallel([
  () => unit(() => step('why:fault', `${HEAD('the fault: Light the Room did not go away sometimes', SCR + '/fault')}

Your question: "Light the Room seemed kind of broken. It didn't disappear sometimes." Reproduce what he saw and find its cause.
1. First say what the rules, the card's own words on screen, its tooltip, the wiki and the manual each say should happen to a Light the Room once laid (does it stand for the fight, leave at its end, leave when a foe breaks it, come back to the hand, get used up) and what a person would expect from the screen. Where these disagree, that is already a finding.
2. Find every play of Light the Room in his recorded runs and say what happened to it each time, turn by turn.
3. Write down your theories of what "didn't disappear sometimes" was, most likely first (an engine rule that keeps it standing in some case; the client drawing a card that is gone, or not drawing its leaving; a click that lifts it back; a standing thing carried into the next fight or the next act; a rule that is right and a screen that does not say so). Then test each: headless in the engine (yard/games/delve/test has the style of test) and in a real browser on your own build of the client served from your scratch on a port outside 4832 to 4870 (the harness's play server: node yard/tools/play-server/serve.ts; the paradev browser skill or playwright from the repo's own gfx loop drives it), at 1440x900 by mouse.
4. For the cause you find: the file and line, the smallest failing test that holds it (written in your scratch copy, kept as a patch, run and shown red), and the fix in one paragraph. If you find more than one fault, each gets the same. If you cannot reproduce it, say exactly what you tried and what the nearest thing a player could have seen is.
Return your theory, what you tested, the cause, the evidence, what you propose and what you did not do.`, { phase: 'Read', schema: R })),

  () => unit(() => step('why:dud', `${HEAD('the dud: why Light the Room is weak, and whether Struck Lode does its job', SCR + '/dud')}

Your question: "even when it did it's still largely a dud. It's still not doing that much and it's taking up space. Something that's taking up space is not great." The mechanic's fifth round measured it (docs and results: ${TRUNK}/yard/runs/delve/results/T3/r5/p0/referee.md, "What each road is won by": Light the Room added to the starter won 0 of 200 Hard runs where the bare starter won 14%, and cleared Act 1 in 92% where the starter cleared 100%; Struck Lode 0 of 200 and 81%) and gave no cause.
1. Write your theory of why first, in the game's own terms: what a block of the course is worth in a fight of three to four Works (what the next best card in that block does), what Light the Room pays for it over the fight (it lights every foe and pulses its count times five, growing by one a Work, and rings), what else it costs (noise, a place in the hand and the deck, the turn it is laid). Put numbers on each side from the rules before you run anything.
2. Test the theory with arms on the harness's own runner in your scratch copy (the strongest shipped player, Hard, dev seeds, each arm paired by seed with the bare starter; read first whether that player lays the card at all and where, since a card the player never lays or lays badly tells you about the player and not the card): the card as built; the card taking no block (standing beside the course, as the mechanic's Temper does in round 5); the card paying at once at a higher count; a card that does nothing in the same block (so the block's price is read alone); and any arm your theory names. Say which arm makes it a card a deck wants, and which shows the theory wrong.
3. Struck Lode: the owner accepts it as weak in a fight and sound as a source of ore, a play when ahead. Read whether it does that job: how much ore it yields in a run for a player who is ahead, what that ore buys at the forge, and whether a deck that takes it when ahead ends stronger than one that does not. If it does not do the job he believes it does, say so with the numbers.
4. From what you found, say in two or three sentences what makes a card of this game a dud, as a rule the harness could check on every offered card of any game (the owner: a thing that takes up a place and does little; a weak card is fine when it gives the run a resource).
Return your theory, what you tested, the cause, the evidence, what you propose and what you did not do.`, { phase: 'Read', schema: R })),

  () => unit(() => step('why:plain', `${HEAD('the plain play: do the harness players play smart', SCR + '/plain')}

Your question: "when you're playing Cairn, that had better fucking be in the very first position because otherwise what are you even doing? Play smart." A Cairn stands and lifts everything to its right by a tier, so the first place of the row is plainly right. The mechanic's fifth round's referee could not say whether a second and third Cairn are worthless or only unplayed by the pilot ("The pilot plans one Work and walks each road through probe terms at a quarter weight").
1. Read the harness's players for this game (yard/games/delve/players, yard/packages/players, the search in the course module) and say how each decides where a card is laid.
2. Measure, on the trunk's built game and from the fifth round's own run files where they exist (${W}/yard-trunk-lanes/gameplay/docs/yard/delve/mechanic/synthesis/r5/ read only, and the referee's scratch named in its report): of all Cairns laid by the strongest player, how many stand in the first place of the row; when not, where and why (the block was taken, the search scored it lower, a tie broken wrong). The same for the other plain plays of this pool you can name from the rules (what lifts things to its right goes left; what counts things to its left goes right; a thing that stands is laid before a move that reads it; a light before what hits the lit). List each plain play, how often the player makes it, and the cost in runs won when it does not (pair by seed against a player patched to make it).
3. Write your theory of the cause of each miss before you patch, then patch the player in your scratch copy to make the plain play and read again whether a second and a third Cairn lift the road. The owner has since said that more copies not lifting a road is fine by him; what matters here is whether the fifth round's numbers were the cards' or the player's.
4. Say what the harness should check on every game so a measure is not trusted while its player misses a play a person sees at once: a concrete check (what it reads, at which stage, what fails it), not a wish.
Return your theory, what you tested, the cause, the evidence, what you propose and what you did not do.`, { phase: 'Read', schema: R })),

  () => unit(() => step('why:decks', `${HEAD('the reference games: what makes a growing deck worth it', SCR + '/decks')}

Your question is the owner's suggestion: "You might want to do research on this." Read how the reference deckbuilders make taking cards worth it when a small deck is stronger by being consistent. This is web research plus a reading of what the yard already holds (docs/yard/research/ on the trunk: read it first and do not repeat it).
1. Slay the Spire first, then Monster Train, Balatro and one or two others of your choice: what in each game's rules makes a player add cards (weak starter strikes and defends; enemies whose health and damage outgrow the starter; card removal as a priced service; draw and energy that let a bigger deck still find its pieces; curses and status cards that punish; relics and rules that pay for deck size or for variety; elites and bosses that ask for a particular answer). For each: the mechanism, a source (a wiki page, a developer's talk or post, data from run databases where they exist), and how strong the evidence is. Fandom pages that refuse a fetch still answer api.php?action=parse&prop=wikitext over curl.
2. What the community's and the developers' own words say about thin decks: when the thinnest deck wins, when it loses, and what the designers did about it.
3. Try to read the owner's garbled phrase: "this is why you have empty rubbles so the effect is lessened when you increase your deck size". List the candidates a dictation engine could have made that from (card removals, energy relics, enemy scaling, and whatever else fits the sentence), with which fits his sentence best and why. Do not pretend to certainty.
4. Then hold the second game against it, reading only: its starter (yard/games/delve content and the mechanic's document), what a reward card adds, what removal and the forge cost, how its foes grow by act. In the fifth round a road's first card with no reward ever taken won 54% to 68% of Hard runs and the smith's deck took no card at all. Say which of the reference games' mechanisms the second game lacks or has too weakly, as theories to test, most likely first.
5. Say in a few lines what the harness's research stage (T1) and mechanic stage (T3) should ask of every new game about this, in words that fit any game.
Keep the connections down: fetch one page at a time. Return your theory, what you tested (here: what you read), the cause as you see it, the evidence with its sources, what you propose and what you did not do.`, { phase: 'Read', schema: R })),
])
const [FAULT, DUD, PLAIN, DECKS] = reads

phase('Check')
const checked = await unit(() => step('why:check', `${HEAD('the independent check', SCR + '/check')}

Four readers each wrote a theory and tested it; their folders are ${SCR}/fault, ${SCR}/dud, ${SCR}/plain and ${SCR}/decks (report.md, notes.md, patches, results). What each returned:
The fault${FAULT ? `: ${cut(FAULT, 2500)}` : ' stopped with no result'}
The dud${DUD ? `: ${cut(DUD, 2500)}` : ' stopped with no result'}
The plain play${PLAIN ? `: ${cut(PLAIN, 2500)}` : ' stopped with no result'}
The reference games${DECKS ? `: ${cut(DECKS, 2500)}` : ' stopped with no result'}

You did not write any of it. Try to refute each, in your own scratch copy:
1. The fault: apply its failing test to a clean copy and see it red for the reason given; apply the proposed fix and see it green and nothing else of yard/games/delve's tests red; then try the owner's sentence against it: would this cause make a person say "it didn't disappear sometimes"? If another cause fits his words better, find it.
2. The dud: rerun two of its arms on seeds it did not use; check that its player really lays the card where the report says; say whether the theory survives and what it leaves unexplained.
3. The plain play: rerun the count of Cairns in the first place on other seeds; check the patched player is not simply stronger everywhere for a reason other than the plain play.
4. The reference games: open three of its sources and check each says what the report says; name any claim with no source.
Return, for each of the four: holds, holds in part or does not hold, with what you ran; and the list of sentences in the reports that are said more strongly than the evidence gives.`, { phase: 'Check', schema: S({ fault: STR, dud: STR, plain: STR, decks: STR, overstated: ARR, ran: ARR, report: STR }) }))

phase('Page')
const page = await unit(() => step('why:page', `${HEAD('the page', SCR + '/page')}

Four readers and an independent check have finished; their folders are ${SCR}/fault, ${SCR}/dud, ${SCR}/plain, ${SCR}/decks and ${SCR}/check. The check returned: ${checked ? cut(checked, 4000) : 'nothing (it stopped): read the four reports with more doubt and say so'}.

Write one page, ${SCR}/WHY.md, for two readers.
The first screen (twenty lines at most) is for the owner, who reads by eye and wants few words: for each thing he said, what we found and why it happens, in plain words a person would say aloud, with the one number that shows it; what was only argued is marked so; no workshop words, no file names on this screen.
The rest is for the maintainer and the game's next stages:
- For the second game's stages, the notes to file, each as ONE sentence that could be given to pnpm yard note (it must not contain the words "the owner"; it cites the ledger rows LN78, LN85 to LN90 by id where it rests on them), with the stage it belongs to (T3 the mechanic's rules, T4 the modules, T5 the slice and its play rounds, T7 the client) and the evidence file it rests on. A fault a person reported gets its fix and its regression test named.
- For the harness, the asks: each check or player change that would have found this before a person did, for every game (what it reads, at which stage, what fails it, what it costs), most useful first.
- What is still not known, and the cheapest test that would settle each.
Return the first screen's text whole, the notes, the asks and the open questions.`, { phase: 'Page', schema: S({ first_screen: STR, notes: ARR, asks: ARR, open: ARR, page: STR }) }))

return finish({ fault: FAULT, dud: DUD, plain: PLAIN, decks: DECKS, check: checked, page })
