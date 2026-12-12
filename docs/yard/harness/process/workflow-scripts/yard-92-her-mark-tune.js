export const meta = {
  name: 'yard-her-mark-tune',
  description: "The first game, Her Mark: the tuning wave after the story's last wave. The whole game read on Hard against the strongest play, each out-of-band number given a cause that a cheap probe tests before anything moves, Act 2 then Act 3 then the whole run tuned in order, an independent check on other seeds, a look by play, the fixes, a build to play and the one integration test",
  phases: [
    { title: 'Read', detail: 'the trunk merged in; the reference player certified on the rebuilt acts; the baseline and each cause, probed' },
    { title: 'Tune', detail: 'Act 2, then Act 3, then the whole run and the easier setting derived' },
    { title: 'Check', detail: 'an independent check on the confirm seeds, and a look by play' },
    { title: 'Finish', detail: 'the fixes, the records, the build, pnpm full once' },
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


// ---- yard-92: Her Mark's tuning wave (story v2 BUILD.md section 5), in the worktree yard-her-acts
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-her-acts`
const WORDS = `${MAIN}/docs/yard/noir/words`
const V3 = `${MAIN}/docs/yard/noir/story-v3`
const V2 = `${MAIN}/docs/yard/noir/story-v2`
const ART = `${W}/yard-wb/art-runs/yard-noir/final/B-frozen-words3`
const OUT = `${MAIN}/art-runs/yard-noir/review/play-build-her-mark-tuned`
const N = `${T}/yard/notes`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is Her Mark, a film noir roguelike deckbuilder in three acts (Harrow, 1931). Its story build ended with wave d (${N}/her-mark-4d.md; read its first screen, "Numbers for the tuning wave" and "Open"). What is left before the owner plays the whole game is the tuning wave: ${V2}/BUILD.md section 5, "What tuning must answer", thirteen questions, which ${V3}/BUILD.md section 6 keeps whole. The owner will not playtest for defects: the game has to be right when he sits down. The smallest change that meets the goal is a short list of number and rule changes, each with a cause that was tested before the change was made.

The owner's words bind, and they are in ${MAIN}/docs/yard/BRIEF.md (read sections 5.2 to 5.4, 5.10, 5.19 and 5.23 to 5.29 whole before you measure anything). In short, and the BRIEF's own sentences stand over this summary:
- Tune on Hard against the strongest play. The easier setting is never tuned: it is derived from Hard at the end. The game has ONE tuning: never bring back a second tuning or a chooser.
- "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes / Even an AI player should be able to beat hard." The lines are in ${T}/yard/harness/targets.ts (hard.beatable is his; hard.band's upper edge and the others marked proposed are the maintainer's and stand until he moves them).
- A first run played blind on Hard losing is right, and Act 1 being easy once it is known is right: an expert's easy Act 1 is no finding.
- Never nerf the best option for variety, and never a cap. A build too strong for its band meets enemy growth first. Tune down from strong, slightly. Build bold: power spikes stay.
- A boss threatens the player on his own turns. A first-turn kill by a very strong deck is "rare but awesome" and fails nothing. More copies of a route's card not lifting it is fine; small decks being stronger is fine.
- A harder fight pays more than a plain one, and the pay is the reason to choose it. Every optional step pays.
- A weak card, a dull fight or a number out of its band is data: "Play smart. Try to figure out a theory for why this stuff does it." Find the cause, test it with the cheapest probe that could disprove it, and only then change anything. A round is never thrown out because a card was bad.
- The simulated players make the plain play. A player that stalls, ignores a card or refuses a fight for a fixed reason is a defect of the player: fix it in the sim with a behaviour test, and never tune the game around it.
- The text is the mechanic: a card, enemy, relic or rule does what its words say, and its words say what it does.

The standing rules for tuning are the harness's own, written from every earlier pass: ${T}/yard/harness/stages/A6.md ("Every seat holds to": a low win rate is a player finding first; a cause before a change; power meets power; the proposal gate and what it refuses; the ratchet; every kept change marked eases or hardens), F2.md (getting good on the whole run) and F3.md (tuning the whole run). Her Mark has no harness run, so no command of the run layer applies (no pnpm yard advance, stage, ask or note); hold to those three texts as if this wave were those stages, write the changes table as ${N}/her-mark-5-changes.tsv, and read each band with the check or measure the texts name (pnpm yard check --check <id> --game four-dollars works for a check; a check that writes under yard/runs/four-dollars leaves files you delete before you commit). The measures and what each can and cannot see are in ${T}/yard/notes/harness-HS.md, harness-HT.md and harness-HJ.md, and ${T}/yard/loops/README.md: pnpm sim:runs, sim:ab (paired seeds, an interval), sim:fights, sim:cause (who is to blame for a loss), sim:ends (a fight that cannot end, or is slow, with its seed, its board and why), sim:growth, sim:cases, sim:damage, sim:coverage, sim:loops, and the lab's pnpm discover:routes, discover:census, discover:growth, discover:boss, discover:strength, discover:tiers. The checks that read them: fights.every-fight-ends, content.boss-threatens, fights.boss-acts, fights.harder-pays, bold.far-stronger, content.player-cause, balance.growth-pays.

What the story's waves measured and left for this wave (directions, not baselines: measure again):
- Mayor Hale on Hard kills 7 of the 13 expert runs that reach him (54%; 42% on wave b's content). The deck arrives at about 27 of 70 HP. Wave b's levers: the Deep Shift's Dig 10, The Hum's Shaken, Hale's 210 HP x 1.1, his Grit, Hold Him Under 8 x 2, the Divers' 12 Block (now always on Hale).
- The Ashworth House, the last boss, on Hard: 6 of 6 won, 18 to 73 turns (mean 34), 0 to 15 HP lost (mean 5). It is long and no threat, and it can be won by beating everyone without its ending's steps. A last boss that asks nothing fails the owner's rule above.
- Graves at the Mirrors can stall a deck that cannot break him (113 turns). The harness unit HT read it (${T}/yard/notes/harness-HT-check.md, item 2): on Regular, run seed 1000052, the expert, Ashworth's Mirrors cannot end. Graves is already down, the deck cannot fill the open steps, the room refills, the Faceless Guest's health comes back between 3 and 26 seventeen times, and the player stands at Grit 798: both the expert and a search five times as wide are still going at turn 100 with no health lost. fights.every-fight-ends fails it as the game's. The Ashworth House is slow on five seeds (20 to 69 turns, all won). A run of the expert on Regular (1063003) stalls in the house against the 100-turn cut. The owner's rule for a fight nobody can finish: the fix is in the rules (what repeats costs more each time, so the fight comes to an end one way or the other); a turn limit or a skip is not allowed.
- The trace's 101 items take 1,725 to 1,831 s on two workers, past the trace gate test's 600 s and 2,400 s; pnpm game:soak's trace gate step fails on its timeouts. The gate must fit again without dropping an item (the long fights are the cause; a fight that ends sooner because it now threatens is the fix that also fixes this).
- Act 1's optional pays are 10 gold and a heal of 3 where story v2's C1p said 15 and 5. The heal between acts is 90% on Hard where question 1 assumed 80%. The Ball's Serve the papers starts one higher for a run that closed Big Sal.
- An exhibit a fight gives (a named thing: Mr. Ashworth's letter, Big Sal's ledger page and seven more) is shown in the Casebook and on the Ball's tile and not on the fight's receipt. The owner asked of a fight "does that give you any reward?": the receipt shows what a fight gave (the whole-run step builds it, in the client, with the table's words).
- The maintainer ruled on 2026-12-11 that a named thing is one of a kind and never counts as "less" pay (sim fight-pay.ts ONE_OF_A_KIND), so fights.harder-pays passes on the trunk; whether an exhibit is worth more to a run than all an elite pays is yours to measure and say.

Where: the git worktree ${T} (branch yard-her-acts; run commands from its yard/ folder; pnpm is installed). The game's id stays four-dollars in every path. You may change the game's numbers and rules (yard/packages/content-noir, yard/packages/mechanics where a rule is the game's, yard/games/four-dollars), the simulated players (yard/packages/players, yard/packages/sim) with a behaviour test for each change, the client only where a changed rule or number is drawn (yard/packages/client), the wiki and the bible so both stay true of the game, and the records. Do not touch yard/harness (a check that reads the game wrongly is listed for the maintainer with the line that shows it; never edit a check or a target to pass), the anchor game, yard/games/beast, yard/games/delve, yard/games/stub, yard/packages/shell, yard/runs, or yard/games/four-dollars/release.json (the release pin moves only on the owner's yes).

Rules of the work:
- Try a change as an override first (--content path=JSON, --tuning path=value) on paired dev seeds; write it into the content only when the probe supports it. A probe that disproves an idea is a result: record it with its numbers.
- Every comparison pairs runs by seed, gives a 95% interval, names the player (the reference first, always) and the seeds, and is labelled measured, inferred or guess. Dev seeds for work, the confirm pool to confirm, never the frozen pool. Run-to-run differences smaller than the interval are not findings.
- When a change moves what a card, a relic, a day or a deck is worth, refit the run policy before reading run-level numbers and say why the refit was needed. Fight-level numbers need none.
- No new card, relic or enemy unless a question cannot be answered without one; then one, bold, with its reason, and a line for the art run (its key and two sentences a painter could work from; generate no image). No story line changes: a line a changed rule makes false is changed in the table (${WORDS}/words.json, under ${WORDS}/VOICE.md) and applied by the words tools, and listed.
- The wiki's rules and examples are regenerated and pnpm wiki:check passes; the manual stays under 12,000 words; a rule's number stays when its sentence changes. Every real defect gets a regression test. An owner's detail keeps its dated comment in code, never in player text.
- The machine has 16 cores and is shared: use at most 6 workers for a sim while the load average is under 12, else 3; one browser at a time; a timeout under load is run again alone before it is called a failure. Never git stash, reset, clean or rebase. Never stop a process you did not start, and never by pattern. Close every browser and server you start, on a port outside 4832 to 4899. Scratch files go under ${W}/yard-hm-scratch/tune/ (make it), never /tmp. The repository is public: no keys or tokens. Commit as you go on yard-her-acts and push it (git push origin yard-her-acts); never push to yard-trunk or main.
- Keep notes in the notes file your task names, appended as you go, and continue from them if they exist. Write plainly: the result, not the process.`

const NUM = S({ changed: ARR, bands: ARR, causes: ARR, probes_that_failed: ARR, player_defects: ARR, records: STR, loops: STR, open: ARR, commit: STR, summary: STR })

phase('Read')
const read = await unit(() => step('hm5:read', `${HEAD}

Your task: the read. Notes: ${N}/her-mark-5.read.notes.md. Report: ${N}/her-mark-5-read.md (commit and push).

1. Bring the branch to the trunk: git fetch, merge origin/yard-trunk into yard-her-acts (it holds this branch's wave d already, the harness unit HT and the pay ruling; it should be clean), pnpm install if the lockfile moved, pnpm game to see where it stands, push.
2. The certificate, before any number is believed (F2.md): is the reference player good at Acts 2 and 3 as the story rebuilt them? Read its fights with the Deep Shift, the Divers and Hale's water, the Ball's papers, Graves, the kit and each form of the Ashworth House. Find what a strong person would do that it does not (a step it never takes, a piece of the kit it never uses, water it stands in, a stall it could end). pnpm sim:cause on its losses says whether the player or the game is to blame. Fix each player defect in the sim with a behaviour test, refit if the fix moves what a day is worth, and say what the reference now is. If the reference cannot be trusted on a fight, say which numbers of this wave are untrusted because of it.
3. The baseline, on Hard, the reference first and each weaker rung after: the whole run on the dev pool. By act: survival, where deaths fall, HP as each act starts and as its boss starts, turns and HP lost by fight kind against the bands, how often each case, elite and boss form is met, the build that leaves each act. Then each of section 5's thirteen questions with its number, or what is missing to answer it.
4. For every number out of its band, and for each item in the list above: a cause, labelled measured, inferred or guess, and the cheapest probe that could disprove it. Run the probes for every cause you would act on (overrides on paired seeds). Write the cause table: the number, the theory, the probe, what it showed.
5. The plan for the three tuning steps that follow you, in order (Act 2; Act 3; the whole run and the easier setting): for each, the changes you propose as the proposal gate words them (target, overrides, cause, what is expected), worst first, and what must not be touched because a probe showed it is not the cause.`, { phase: 'Read', schema: S({ merged: STR, certificate: STR, player_defects: ARR, baseline: STR, questions: ARR, causes: ARR, probes_that_failed: ARR, plan_act2: ARR, plan_act3: ARR, plan_run: ARR, untrusted: ARR, open: ARR, commit: STR, summary: STR }) }))

phase('Tune')
const said = (r) => r ? `${cut(r.summary, 1200)} Changed: ${cut(r.changed, 1200)} Bands: ${cut(r.bands, 900)} Disproved: ${cut(r.probes_that_failed, 600)} Open: ${cut(r.open, 600)}` : 'did not come back: read its notes file and the branch log, and do what it left'
const act2 = read && await unit(() => step('hm5:act2', `${HEAD}

Your task: tune Act 2 on Hard. Notes: ${N}/her-mark-5.act2.notes.md.

The read (${N}/her-mark-5-read.md, whole): ${cut(read.summary, 1500)} Certificate: ${cut(read.certificate, 700)} Untrusted: ${cut(read.untrusted, 500)} Its plan for you: ${cut(read.plan_act2, 3000)} Disproved already: ${cut(read.probes_that_failed, 800)}

Questions 3 to 7 of section 5 and Act 2's part of 1, 5 and 12: the first fights after the heal still bite; the Fall pays and costs; the late case on day 11 and the rally before the boss are not a cliff; the deadlines force a fight the player would not have chosen only as often as the bands allow; Down Number Nine sits in the midpoint's band; Mayor Hale is the act's largest share of deaths and inside the boss band, by a cause: say why the deck arrives at 27 of 70 HP (which fights take it, and whether that is the act's price or one fight's) before you move Hale. The order of work is A6.md's: cards, statuses and scaling; enemy growth; fights (spread, pace, elites); the economy. Each kept change goes in the changes table with its seeds and interval. Finish with pnpm game green and the trace re-recorded if play moved (say which items), commit, push.`, { phase: 'Tune', model: 'opus', schema: NUM }))

const act3 = act2 && await unit(() => step('hm5:act3', `${HEAD}

Your task: tune Act 3 on Hard. Notes: ${N}/her-mark-5.act3.notes.md.

The read (${N}/her-mark-5-read.md, whole): ${cut(read.summary, 1200)} Its plan for you: ${cut(read.plan_act3, 3000)} Disproved already: ${cut(read.probes_that_failed, 800)}
Act 2's step: ${said(act2)}

Questions 8 to 11 of section 5: the Ball with no exhibits is hard and not a wall, and with them is shorter; Graves is inside the elite band and no deck can be stalled by him (find why a deck cannot break him and what a strong person would do; a fight that cannot end is a defect of the fight's rules, and the answer is a rule that makes him come to the player, never a turn cap); the kit's pieces by route and difficulty; the last boss. The Ashworth House must threaten on its own turns in every one of its ten forms (pnpm discover:boss and content.boss-threatens read it), be the largest share of Act 3's deaths, last as long as the boss band says and not 34 turns, and be won through its ending's steps: say why beating everyone wins it today and whether the story wants that (${V3}/STORY.md), then make the steps the reason the fight ends well, by what they pay or what refusing them costs, not by forbidding the other way. An every-elite run that answers every weapon should still find him a fight. Read the worst kit too (the book, the chalk and one top-up). Finish with pnpm game green, the trace re-recorded if play moved, the trace gate's two tests timed (say where the time goes now), commit, push.`, { phase: 'Tune', model: 'opus', schema: NUM }))

const run = act3 && await unit(() => step('hm5:run', `${HEAD}

Your task: tune the whole run, derive the easier setting, and leave the records. Notes: ${N}/her-mark-5.run.notes.md. Report: ${N}/her-mark-5.md (the wave's report; commit and push).

The read: ${cut(read.summary, 1000)} Its plan for you: ${cut(read.plan_run, 2500)}
Act 2's step: ${said(act2)}
Act 3's step: ${said(act3)}

1. The whole run on Hard with the reference, on the dev pool and then the confirm pool: the win rate against hard.beatable and hard.band, where runs die by act and fight, and F3.md's bands. Questions 1, 2 and 12: the heal between acts (what HP Acts 2 and 3 start on, and whether 90% is right against the story's 80%: measure both); The Float against that heal; every optional step's pay across the three acts, the hot tip and its elite. A change here is tried as the proposal gate words it; if the win rate is out of its band, the cause first (which act, which fight, which build), and power meets growth before anything is cut.
2. The receipt shows what a fight gave: an exhibit a fight gives is named on its receipt with the table's words (client; a test; no new line outside the table). Then say, with numbers, what an exhibit is worth to a run against what an elite of its act pays.
3. The skill ladder: each weaker rung pays clearly more than the one above it, and a blind first run on Hard (the newcomer rung, no notes) mostly loses while it can win Act 1. If it cannot, say which fight stops it and why.
4. The easier setting, derived from Hard by the game's one rule for it (say the rule and its numbers), never tuned on its own. Read it once with the newcomer and the reference and say what a first-time player meets.
5. The trace gate fits its tests again (600 s and 2,400 s on two workers) with all 101 items: by the fights ending as tuned, and where that is not enough by making the gate's tests cheaper per item without dropping one; say what you did and the new times. pnpm game and pnpm game:soak green.
6. The records once, on the final content: the trace (which items moved and why, by change), the frames (pnpm game:frames), the text digest, the wiki's rules, examples and baseline, the bible where a number it states moved (bible.ts --check and the words tools' five checks pass; rekey plans nothing).
7. The report, first screen: the game's numbers on Hard against each of the owner's sentences above (one line each: met, with the number; or not, with why); then each of the thirteen questions answered in a line; then the changes table in plain words, each with its cause and what the probe showed; what a probe disproved; what is open, worst first; what the owner may want to overrule.`, { phase: 'Tune', model: 'opus', schema: NUM }))

phase('Check')
const both = run ? await Promise.all([
  unit(() => step('hm5:check', `${HEAD}

Your task: an independent check of the tuning. You change no game number. Notes: ${N}/her-mark-5.check.notes.md. Report: ${N}/her-mark-5-check.md (commit and push).

What the wave says it did is in ${N}/her-mark-5.md and ${N}/her-mark-5-changes.tsv. Do not take its word: you are looking for what is wrong.
1. On the confirm pool, with your own commands, measure again every band the report says is met, and every "before and after" of a kept change (paired seeds, the interval). List each that does not reproduce.
2. Read the changes table against the proposal gate: a cut with no growth tried first, a cap, a change that offsets another, a change read on a weaker rung than the reference or on an untrusted reading, a cause that was never tested, a number moved to make a test pass.
3. Attack the certificate: play the reference's hardest fights yourself in the text game (pnpm play --game four-dollars) or step them with your own driver, and find a line it misses. A stronger line that changes a band is the most useful thing you can find.
4. The text is the mechanic: for each changed card, enemy, relic and rule, its words on the card, in the wiki and in the manual against what the engine does (the truth tests, pnpm wiki:check, and your own reading of five of them in play).
5. Plants: for each test this wave added, break what it guards once and see it fail; restore with git checkout -- <file>. A plant that stays green is a missing test: list it.
6. The loops at the head: pnpm game, pnpm game:soak, pnpm typecheck. Say what is red and whether the wave made it so.`, { phase: 'Check', schema: S({ not_reproduced: ARR, gate_breaches: ARR, stronger_lines: ARR, text_faults: ARR, plants_green: ARR, loops: STR, verdict: STR, report: STR, commit: STR }) })),
  unit(() => step('hm5:look', `${HEAD}

Your task: a look by play, as the owner would meet the tuned game. You change no code. Report: ${N}/her-mark-5-look.md (commit only that file and your notes, and push).

Build the client with the real art in a scratch copy of the branch if another agent's build would collide (pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build), serve it on a port outside 4832 to 4899, and play in a real browser at 1440x900 by mouse. First a blind run on Hard, by hand, every choice yours, as someone who has read nothing: say where you died or won, what killed you, and whether you knew why (the owner: losing a blind first run on Hard is right, and not knowing why you lost is a defect). Then a second run on Hard using what the first taught you, as far as it goes. Then, from saves or the session driver, reach Mayor Hale, Graves and two forms of the Ashworth House and play each by hand. Judge, worst first: a fight that asks nothing of you; a boss who does nothing on his turns; a fight that drags; a number on screen that is not what happens; a harder fight whose pay you could not see before choosing it; an exhibit or optional pay you were not shown; a card that is never worth taking and one that is always taken; a death you could not have seen coming; anything a tuned number broke on screen (a chip cut off, a forecast wrong). Say plainly whether Hard reads as hard and fair, and whether Act 1 once known is easy as the owner said it should be.`, { phase: 'Check', model: 'opus', schema: S({ report: STR, blind_run: STR, second_run: STR, bosses: ARR, defects: ARR, verdict: STR, commit: STR }) })),
]) : [null, null]
const [check, look] = both

phase('Finish')
const fix = run && (check || look) && await unit(() => step('hm5:fix', `${HEAD}

Your task: fix what the check and the look found, leave the build, and run the one integration test. Notes: ${N}/her-mark-5.fix.notes.md. Add a section "After the check and the look" to ${N}/her-mark-5.md.

The check: ${check ? `${cut(check.verdict, 700)} Not reproduced: ${cut(check.not_reproduced, 1500)} Gate breaches: ${cut(check.gate_breaches, 1500)} Stronger lines: ${cut(check.stronger_lines, 1500)} Text faults: ${cut(check.text_faults, 1000)} Plants green: ${cut(check.plants_green, 800)} Loops: ${cut(check.loops, 500)}` : `did not come back: read ${N}/her-mark-5.check.notes.md`}
The look: ${look ? `${cut(look.verdict, 700)} Blind run: ${cut(look.blind_run, 800)} Bosses: ${cut(look.bosses, 1200)} Defects: ${cut(look.defects, 3000)}` : `did not come back: read ${N}/her-mark-5-look.md if it exists`}

1. Each finding: fix it at its cause with a regression test, or say with evidence why it is not a defect. A number that did not reproduce is measured a third time on fresh confirm seeds and the report says which reading stands. A stronger line the check found goes into the reference player with a behaviour test, and every band it moves is read again; a band it pushes out of its line is tuned by the same rules as before. A gate breach is undone or justified in the changes table.
2. Fetch and merge origin/yard-trunk (take the trunk's side under yard/harness, yard/games/delve, yard/games/beast, yard/games/stub, yard/packages/shell, yard/runs and docs/yard/delve; if the trunk re-recorded the trace, re-record once more on the merged head and say what moved). The records once more if anything moved. pnpm game, pnpm game:soak, pnpm typecheck, then pnpm gfx and pnpm gfx:input with YARD_ART_OUT=${ART}: green but for the reds ${N}/her-mark-4d.md lists as standing; list each picture a tuned number changed and look at it.
3. The build: pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build; copy packages/client/dist/ to a new folder beside ${OUT}, write its BUILT-FROM.txt (branch, commit, date, the art folder, what this wave changed in five lines a player would notice), then swap it into ${OUT} with two renames (make ${OUT} if it does not exist). Start or stop no server.
4. Last, once: YARD_ART_OUT=${ART} pnpm full (the one integration test, the owner's: the whole game in a browser at the very end). Report its result exactly: each step, what failed with its output, and whether a failure is this wave's, the story waves' or the base's. Fix what is this wave's and run it once more; do not chase the rest, list it. Commit and push.`, { phase: 'Finish', model: 'opus', schema: S({ fixed: ARR, not_defects: ARR, bands_after: ARR, loops: STR, pictures_changed: ARR, build_folder: STR, full: STR, open: ARR, commit: STR, summary: STR }) }))

return finish({ read, act2, act3, run, check, look, fix })
