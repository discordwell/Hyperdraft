export const meta = {
  name: 'yard-act1-loose',
  description: "YARD Act 1 retune continued after summons and the Hard anchor, on the owner's 2026-12-06 notes (BRIEF 5.8, 5.10, 5.11): tuned on Hard against the strongest play; the economy put back; a damage census and a survey of other deckbuilders; five card designs built into one bold rework (loose) with enemy growth; an extra loose tuning and the switch between them; five players try to break both; the final independent check",
  phases: [
    { title: 'Arrivals' }, { title: 'Enemies' }, { title: 'Census' }, { title: 'Cards' }, { title: 'Break' }, { title: 'Check' },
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

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder (${ROOT}/yard; read yard/README.md and the parts of yard/DESIGN.md you need; the rules are numbered in ${ROOT}/docs/yard/noir/bible/01-mechanics.md; the owner's design is ${ROOT}/docs/yard/BRIEF.md sections 1.4 and 5, and what is marked (owner) there is binding). The owner will not playtest: the game has to work and be fun on the first try, and the only players before the owner are simulated ones and model players. Act 1 was diagnosed, the owner then redirected the design of an encounter (no timer; more or harder people arrive in waves with a tell; an ordinary case can be passed by fighting; steps come in beats; BRIEF 5.4), and that model, drinking's third design (BRIEF 5.3) and all 27 Act 1 cases are now built on it and checked. This run tunes that Act 1 against its strongest player, so Acts 2 and 3 can be built on it.

Read first: BRIEF 5.2, 5.3 and 5.4; ${MAIN}/yard/notes/design-v2/rulings.md (the maintainer's rulings 1 to 29; this copy is the newest: copy it over ${ROOT}/yard/notes/design-v2/rulings.md if they differ); ${ROOT}/yard/notes/design-v2/encounter-v2.md (the model); in ${ROOT}/yard/notes: game2-check.md (the game as built and independently checked, with what it left open), game2-players.notes.md (the simulated players as they are now, the stand-in bench, the refit, and the picture of Act 1 with the expert first: the reading this run starts from), act1-rulings.md (the targets and the older item-by-item rulings; where it speaks of Heat, Stalling, a "Defeat all" way or the Reeling knob, the model replaced it) and bots-check.md (the presets, the fight-by-fight tool, the refit command).

The baseline is the expert (the owner, 2026-12-04, BRIEF 5.2, quoted in the rulings: "you should always be playing as the expert. You should always be baselining it against the most skilled version of yourself"; "if you're getting good enough then figure out why the game is easy"). Every target is stated for the expert preset first and the weaker presets are read after as a check that skill pays; they are never the dial. As built and checked (game2-check.md, game2-players.notes.md; measured on 500 dev and 300 confirm seeds) the refit expert wins every Act 1 run and loses 15 HP in the whole act. Why, by the players' and the check's own reading: it takes its three Studies on days 2 to 4 and the Fence on day 5, so its first lead is met with six upgrades against enemies at the starter's numbers; 82 to 85% of its ordinary fights cost nothing (mean 0.6 HP, none over 10) and neither the draw nor the deck's growth changes that; it leaves a last enemy standing with the kill in hand at 38% of ordinary turn ends because one Block card covers him; it takes no elite (0.03 a run), and forced to take every one it loses 49 HP and 3% of runs for a build no better on the bench (-11.4 against -10.0), the relic being one at random; the boss costs it 10 HP over 9 turns; it never needs Rest. That is the finding to change, at its causes.

The targets, from the rulings (the owner's sentences bind; the numbers are the maintainer's, anchored on Slay the Spire's measured fights in docs/yard/research/gap-spire-run-data-act-and-fight-loss.md Table 2, and move by measurement):
- An ordinary case is tuned to a spread and never to a fixed cost (the owner: "Ordinary cases do not need to cost health. They should always have the potential. If your build is strong for where in the game you are, then you can get by but if you get a good draw you can get by, but with randomness. Ordinary hallway fights should cost health and often can cost a lot of health."). For the expert: 30 to 40% of ordinary fights clean (0 or 1 HP), a median near 2 HP and a mean of about 4, one in ten costing 11 HP or more, a rare death; the top third of decks by growth for the day pays about half of what the bottom third pays; the spread across shuffles with deck and case held fixed is wide.
- Length (the owner: "it's way too easy to just blitz through resolving fights ... Look up the general average number of rounds and see if we're way the fuck off"): an ordinary case lasts a median of 3 turns and a mean of 3.3 to 3.7, as Spire's Act 1 hallway fights do, not 2; no case closes in one turn more than about 5% of the time.
- Elites are the risk a strong player chooses (the owner: "elites drop better gear (they drop artifacts, the things that you will need to empower your build), then you want to be playing a more risky Act 1 intentionally"): 5 to 6 turns, 10 to 18 HP for the expert, a real chance to die when taken hurt; the risky route (every elite) loses a few points of Act 1 survival against the safe one and leaves with a clearly better build, and is the right call for a strong player over the run.
- The boss: 8 to 10 turns, 15 to 22 HP for the expert, the largest share of the act's deaths. The expert survives Act 1 about 90 to 95% at the risk it chooses.
- Rest is the valve and is meant to help: the expert should need it on about one free day in five.
- Each weaker preset pays clearly more than the one above it.
- An act is not tuned alone (the owner: "it is entirely possible to make a build that is great for Act One and then fucks you over later ... Are you making a proper build or are you just scraping by"): every report gives the build each preset leaves Act 1 with and its score on the stand-in bench, and final sizes wait for Acts 2 and 3.
The owner's standing complaint about an earlier game is that cards were "too samey and not game-changing enough" and that mechanics did not do what their text said.

Where: the git worktree ${ROOT} (branch \`yard-core2\`, pnpm installed; run commands from its \`yard/\`). Work only there, and start by merging the main line (\`git merge hyperdraft-yard-design-64a80661\`; it holds the joined trunk and should fast-forward). ${MAIN} is read-only to you. Another run is working on the browser client in ${SCREEN} at the same time (read-only to you). Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-core2\`.

This run works in the gameplay loop only (the owner, BRIEF 5.6, 2026-12-05: "I want a super efficient setup: just a gameplay loop and a graphics loop"; "We'll do the full integration test once at the very end"). Read yard/loops/README.md first. \`pnpm game\` (about 20 s) after every change; \`pnpm game:soak\` (about 70 s) before a step is called done; \`node packages/sim/bin/trace.ts\` tells you whether a change moved play at all (a speed change must leave it byte-identical; a game change re-records it with \`--write\` and says so in the commit). Never build or test the client and never start a browser: a change to a protocol type is a contract change, \`pnpm game\` compiles the client against it, and if that compile fails, write the client's ask into ${ROOT}/yard/notes/gameplay-client-asks.md (the field, what it means, which screen needs it) and leave the client alone. Sim tools default to 8 workers; use that and do not run two heavy jobs at once.

Rules:
- Try a change as an override first (\`--content path=JSON\`, \`--tuning path=value\`) on paired dev seeds, and write it into the content only when the probe supports it. A cheap probe that disproves an idea is a result: record it.
- After content changes that move what a deck or a day is worth, refit the run policy with the refit command before reading run-level numbers, and say that you did. Fight-level numbers come from the fight-by-fight tool. Every comparison pairs runs by seed, gives a 95% interval, names the preset (the expert first, always), and is labelled measured, inferred or guess. When a number says the expert has it easy, say why (which cards, which habit, which rule) before changing anything. Dev seeds for work, the confirm pool to confirm, never the frozen pool. A timeout under load is rerun alone before it is believed.
- If a simulated player does something no competent player would (stalls, ignores a new card, refuses a fight for a fixed reason), that is a bot defect: fix it in the sim with a behaviour test, do not tune the game around it.
- The text is the mechanic. A card, enemy, relic or rule does exactly what its words say; the wiki's rules and examples are regenerated (\`pnpm --filter @yard/wiki rules\`, \`pnpm wiki:check\`), the lints pass (every one), and the manual stays under 12,000 words. A rule's number stays when its sentence changes. Every real defect gets a regression test. A detail the owner specified keeps its dated comment.
- A new or changed card is done only when the simulated players take it and play it in whole runs (\`pnpm sim:coverage\`), not when its effect is correct.
- Anything new or changed that needs a picture (a card, an enemy, a case's place, a relic) gets a line in ${ROOT}/yard/notes/art-topup-2.md: its key, what it is, and one or two sentences a painter could work from. Do not generate images.
- Refit the run policy only when a change moves what a card, a relic, a day or a deck is worth, and say why each refit was needed; a refit round now takes about 40 minutes. Read numbers that do not depend on the policy (fight-level ones) without one.
- Keep progress in the notes file your task names (append as you go; continue from it if it exists). Do not write claudepad.md.
- Finish your step with \`pnpm game\` and \`pnpm game:soak\` green, then \`pnpm game:frames\` (so the graphics side can draw the game as it now is), and commit.`

const NUM = S({ changed: ARR, numbers: STR, probes_that_failed: ARR, open: ARR, tests: STR, commit: STR })

// ---- yard-23 (yard-22 with BRIEF 5.11: Hard first, optimal play, loose and extra loose): the Act 1 retune continued after its economy step and the arrival rule, on the owner's 2026-12-06 notes (BRIEF 5.8 and 5.10): build bold
const PRIOR = DONE
const fit = PRIOR.fit, fights = PRIOR.fights, mid = PRIOR.midcheck, economy = PRIOR.economy
if (!fit || !fights || !mid || !economy || !PRIOR.arrivals || !PRIOR.summons) throw new Error('DONE must hold fit, fights, midcheck, economy, arrivals and summons')
const HUB_PLAYED = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hub'

const OWNER = `The owner is playing the three-act build (the copy at yard-hub 17a6f39b: Act 1 tuned before this run's economy step, Acts 2 and 3 first-pass) and said on 2026-12-06. Binding as direction (${MAIN}/docs/yard/BRIEF.md 5.8 and 5.10, read both in full); the numbers are the maintainer's and move by measurement.

BRIEF 5.8:
> damage feels low and more to the point, it feels like there are not a lot of options for scaling damage. in general it's much easier to finish the cases than it is to fight. Which is fine. But the giving one, Expose, that ends after the turn ends, is fairly weak. Weaken, the status effect, should probably do a little bit more. Again it feels like even if I built a super-optimized deck, what would be my option for doing a big chunk of damage very quickly? It does not feel like there's anything whereas in Slay the Spire there's a lot, relatively speaking.
> when you defeat the current enemy and new enemies come in, they should not attack right away.

BRIEF 5.10, after two runs on Hard, the second lost close at the final boss:
> Okay the frustrating thing is that the only way to scale damage is the grit, the card that, when you discard it, boosts grit. That's an incredibly powerful card. I died on the final boss, hard mode, second run, and it was close. I feel like the overall difficulty is well-tuned for hard mode. The thing with damage: you can look at Slay the Spire, you can look at other roguelike deck builders. But it's more like there are multiple systems combining. In my run I had cards that hit multiple times, plus strength gain. This felt like the only way, really, because there's just not enough bleed. This is where you might want to look at, say, enemy scaling in other deck builder roguelikes. The thing is you actually balanced it reasonably well in terms of the enemies because the enemies don't get that much tougher over time.
> On a broader level the problem is that I want to say this is all built very conservatively, in the sense that there's nothing that feels like it's going to absolutely pop off and make your power level really spike. Like a demon form in Slay the Spire. everything that is excitingly overpowered is also balanced in the sense that you have to have the right conditions for it to be good. even the design of Mean Drunk: you put in a limit that said, "as long as your grit is no more than 3." Why? Why not just let Mean Drunk scale indefinitely? I'm not just saying that, as this is a request for a specific card. I'm saying that, as this is kind of the design philosophy: games are meant to feel like you're breaking the game a little bit, even if that's the design, if that makes sense.
> Also there are scenarios where you could absolutely get overwhelmed by a crowd of enemies. I'm not going to complain because this is fine as a design decision because one detective would get surrounded and I did kind of explicitly endorse it. But enemies spawning their equal-power-level enemies feels a little bit broken.
> [dictated; "Slay the Slayer" is Slay the Spire, "boulder" is "bolder"] Slay the Slayer enemies gain significantly in health over each act. The enemies here don't, not really. Which is kind of to be expected because you are doing a good job of balancing but you need to both allow for boulder play and plan for boulder play.

The maintainer's reading, binding on this run:
- Build bold. A built deck should feel like it breaks the game a little. No cap or condition exists only to keep a card safe (Mean Drunk's "Grit at most 3" and Bad Temper's 5 are the examples: the comment in bruiser.ts says they stop at 4 and 5 Grit because they are "fed without end"; that reasoning is overruled). Every cap that remains states, in the notes, the job it does that is not safety (for example a true infinite that would never end a turn). Each of the five decks gets at least one power that spikes, on Demon Form's shape (a play that makes every later turn stronger) and needs no narrow conditions to be good.
- Scaling comes from several systems that multiply, not from Grit alone: multi-hits times Grit (the owner's own winning line), Bleeding that stacks enough to be a plan, statuses that pay in damage, and others the designers find. Spending Spit on Your Hands for Grit stays strong; it should stop being the only road.
- Exposed outlasts the turn it is applied in; Shaken cuts more. Cracking a case stays the easier path than fighting.
- Enemies grow by act on Slay the Spire's shape, sized for the bold build, not the cautious one: a deck that never built falls behind, a deck that built still feels broken. Act 1 sets the curve that Acts 2 and 3 are later resized to (they live on another branch, yard-acts).
- Hard's overall difficulty is right as the owner played it: a strong human lost close at the final boss on the second run. Player power and enemy growth rise together so that verdict holds.
- Crowds stay, and the owner then corrected the summons step (2026-12-06, BRIEF 5.13): "Okay it doesn't have to be a test-enforced rule. The summons weaken their summoner. Honestly being able to call in one guy is fine. It's okay if you have somebody who's very easy to kill and he calls in a very hard person so then you want to kill him quickly. It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand." So there is no rule that a summon is lesser: a weak caller who brings a hard person is a good fight (kill the caller quickly). What is held is the count: one call brings one person, and no room's head count runs away.
- People who come in during your turn do not act in the enemy turn that follows (already built by the arrivals step).

BRIEF 5.11, asked why this run's economy step had cut healing and Study (read it in full; it also asks for harness tools, which another run designs):
> Okay here is the thing with Study. Yes, 2 cards upgraded is powerful. Fence sometimes beats Study if you have a lot of cash so you want to get the chance to improve your deck or buy an artifact. Rest is something that you do when you have to. you should assume that players are playing somewhat optimally in terms of what decisions they're making. Also you should be tuning on hard. If you're tuning on regular and then you're just throwing hard, it's like, "Oh no this is blah blah blah blah blah," when you have figured out how to play well. A good player, a player who plays with optimal strategy, should be able to beat hard. Even an AI player should be able to beat hard. If you're never tuning on hard, it's very easy to overwhelm. Look at how closely, in terms of total damage numbers, the Slay the Spire on Max Ascension and on Normal are. Best runs are likely to simply just go off. If you have the thing about roguelikes (and you can decide whether to correct this or not), the thing about roguelikes is that they tend to have a snowball effect. If you're powerful you end up taking more risks and by taking those risks you sort of increase your expected power. If you're not powerful you have to make less aggressive decisions in order to survive. You're basically hoping that your deck will find the tools that it needs to come online.
> now what you want to avoid is a scenario where Only the luckiest runs get through or only a run where you're initially lucky and you can just pure greed it will get through. Yeah heal after a case was strong because the rest power was kind of weak in comparison.
> Mostly this is going to involve self-evals. The problem is that self-evals have to get to make a good game. You have to get good at playing the game. One of the difficulties: I initially didn't want to say, "Oh you should change the power level of upgrading," or "The card that gives you a strength when you toss it is actually incredibly powerful (because tossing it can be done without spending it and you simply have to draw)."
> The deck that I did well with was draw-heavy, plus strength gain, plus multi-hit, and then plus big blocks. The problem is figuring out that level of optimal strategy is fun. So when you retune, kind of based around being swingier. I want you to make a mode where you take that and then you go a bit further. If I say, "The game feels tight and I want you to make it loose," and then I want you to additionally go and make it extra loose. And let me play both the loose and the extra loose ones.

The maintainer's reading of 5.11, binding on this run:
- Hard first. Every target in this run is stated and measured on Hard first, against the strongest play you can find; Regular is derived from Hard by a small step (as Spire's top Ascension sits close to its base game in raw numbers) and reported after, the weaker presets after that. Hard is never set by proportion from Regular without being measured.
- Optimal play, not one bot's habit. The shipped expert preset did not find the owner's winning deck (draw, Grit, multi-hits and big Block, with Spit on Your Hands discarded for Grit) nor what an upgrade is worth, and it takes no elites. Before trusting a number, say what the strongest line is and how you know: forced builds, the search bots at a higher budget, your own play with the text game. "The owner's deck" is a named benchmark build in every table.
- The days off are fine unequal: Study (2 upgrades) the usual pick, the Fence when gold is high, Rest when you must. No target asks a strong player to Rest at some rate; the "valve" target is withdrawn. The economy step's cuts are withdrawn as a starting point: Study back to 2 upgrades; heal after a case and after the boss back to what the owner played (Regular 5 and 75%, Hard 3 and 50%); healing is then set on Hard against the anchor, and if Rest is too weak beside the heal, Rest is what grows.
- Snowballing stays; luck is not the gate. Measure and hold, on Hard with the strongest play: the win rate when the first offers were poor (split runs by the quality of the first three rewards) is not near zero, and taking every greedy pick after an early lucky one is a real risk, not the only winning line.
- Swingier, as two tunings from one source tree. **loose** is the game this run builds (the bold cards, the multiplying systems, the spikes) and is the default. **extra loose** goes a step further in the same direction and is built by its own step after the cards. Both are played by the owner.
- Scry is being changed on another branch (BRIEF 5.12): a scry will show the whole window and every newly revealed card at once, all freely arranged, so scrying twice is better than once. Design scry cards for that; do not change the scry rule itself here.
- Late notes: before you start, and again before you finish, read ${ROOT}/yard/notes/owner-late-notes.md if it exists. The maintainer appends the owner's newest words there while this run is going, and they outrank this brief where the two differ.
When an owner-asked change lands in code, mark it with a dated comment (2026-12-06, BRIEF 5.8, 5.10, 5.11 or 5.13).`

const game = async () => {
  phase('Arrivals')
  const arrivals = await step('arrivals', `(cached: the arrival rule was built before BRIEF 5.10)`, { phase: 'Arrivals', model: 'opus', schema: NUM })

  phase('Enemies')
  const summons = await step('summons', `(cached: summons and the Hard anchor were done before BRIEF 5.11) ${''}`, { phase: 'Enemies', model: 'opus', schema: S({ changed: ARR, summoners: ARR, acts23_summoners: ARR, numbers: STR, anchor: STR, open: ARR, tests: STR, commit: STR }) })

  const counts = await step('summons:counts', `${HEAD}

${OWNER}

Your task: put the summons right after the owner's correction, before anything is measured. Notes file: ${ROOT}/yard/notes/tune-summons.notes.md (continue it). A census agent was stopped mid-work in this tree: the uncommitted changes under yard/packages/sim (damage.ts, damage-table.ts, its test) and yard/notes/tune-damage-census.notes.md and tune-research-bold.md are its unfinished work for the next step; leave those files exactly as they are and do not commit them.

The earlier step read "enemies spawning their equal-power-level enemies feels a little bit broken" as a rule that every summon must be lesser, and built: ${cut(summons.changed, 2500)}. The owner's correction is in the brief above: no such rule; one caller bringing one person is fine, even a hard one; the fault was "one guy who was calling two dudes" and head counts getting out of hand.
1. Delete the stat-line rule: summons.test.ts's "lesser than the summoner" assertions go (keep or write only what the correction asks: a test of counts).
2. Inventory every summon and call in Act 1 here, and read-only in Acts 2 and 3 on the yard-acts and yard-hub branches (the owner played all three acts, so the "one guy calling two dudes" may be there: find the likeliest candidates and say which): per source, how many a single action brings, how often, the cap, the most bodies the room can hold, and what the expert meets in practice (mean and P90 head count by turn). Fix the counts in Act 1: a single action brings one person; a caller's cap and a room's head count are small enough that numbers do not run away (decide the numbers by measurement, on Hard first; the Scene's rats and the boss's Debtors included). Write the Acts 2 and 3 fixes as a list in ${ROOT}/yard/notes/acts-growth-targets.md for the whole-run job.
3. Decide, fight by fight, whether the earlier step's replacements stay: the Nightbird (8 HP, never attacks) calling a Mack was the owner's "very easy to kill and he calls in a very hard person", so restore that shape (one Mack at a time is fine; say what happens when she falls); the Bagman and the Greenhorn replaced one-at-a-time calls that were not the fault: restore the Goon and the Pickpocket unless the new enemy makes the fight clearly better by your measurement, since each new enemy needs art (remove their art and client asks if they go). Rules, bible, wiki, lints, tests and the trace follow. Measure on Hard first, paired on dev seeds, the strongest line you can field and the expert preset: the elites' and boss's bands, deaths in those fights, act damage.`,
    { phase: 'Enemies', model: 'opus', schema: S({ changed: ARR, inventory: ARR, acts23: ARR, numbers: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Census')
  const [census, research] = await parallel([
    () => step('damage:census', `${HEAD}

${OWNER}

Your task: measure damage as it stands, on Hard first, so the card work has a baseline and a target. First put the economy back where the owner played it (Study 2 upgrades; heal after a case Regular 5, Hard 3; after the boss Regular 75%, Hard 50%: rules, bible tables, generated texts, tests and the trace follow, one commit, with the dated comment), since every later number stands on it. After that you change no game content; you may add a sim tool, a metric or a bot fix with a test. Notes file: ${ROOT}/yard/notes/tune-damage-census.notes.md; commit the tool and the notes. Another agent is writing ${ROOT}/yard/notes/tune-research-bold.md at the same time; do not touch it.

The arrival rule changed: ${cut(arrivals.changed, 800)}. Summons, after the owner's correction: ${cut(counts.changed, 1000)}. The Hard anchor (the build the owner played): ${cut(summons.anchor, 1200)}.

1. The ceiling. For the expert preset's leaving builds after Act 1 (300 dev seeds), and for forced builds that commit to damage in each of the five decks (bruiser, grifter, scholar, fixer, legwork: take every damage card and Grit or Bleeding source offered, upgrade attacks first), measure per encounter: damage dealt per turn (median, P90, max), the largest single turn, Grit and Bleeding reached by turn 3 and turn 6, how many turns to defeat each elite and each form of the boss when the bot is told to fight rather than crack, and the share of fights the build can pass by fighting. Show the same for the starting deck. Also the owner's deck as a named forced build (draw-heavy, Grit with Spit on Your Hands discarded for it, multi-hits, big Block): how far it gets today on Hard, beside the expert preset, and what the expert preset does differently from it (which picks, which plays, how often it discards Spit, how many upgrades and elites it takes). And luck: split the strongest line's Hard runs by the quality of the first three rewards (define it from forced in-and-out values) and report survival and act damage by quartile.
2. The reference. From the repo's research (docs/yard/research/gap-spire-run-data-act-and-fight-loss.md, spire-economy.md, card-craft.md) and your knowledge of Slay the Spire (say which is which and label guesses), what a committed Spire deck can do by the end of Act 1 and in Acts 2 and 3: typical and best single-turn damage, turns to kill Act 1 elites and bosses, and the cards that make it so (Strength scaling such as Inflame, Spot Weakness, Demon Form, Limit Break; big hits such as Heavy Blade, Bludgeon, Whirlwind with energy; multiplied turns such as Catalyst on Poison, Corpse Explosion, Glass Knife; the Silent's and the Defect's engines). And Spire's enemy HP by act (normal, elite, boss; Act 1, 2, 3, with Ascension's raise), as the ratio this game's acts should keep. Scale it to this game's enemy HP (the bible's HP table) and its spend-or-play economy (about 40% of cards are spent, so a deck plays fewer cards for their text).
3. The gap. Per deck: what route to a big turn and what route to scaling it has today, and what it lacks; which cards are damage dead ends (a number with no way to grow); every cap or condition in a card's or relic's text or trigger (Mean Drunk's Grit at most 3, Bad Temper's 5, every "if", "at most", "once per", "up to"): list each with what it guards and whether that guard is safety only; how much Exposed and Shaken change real fights at today's values and durations, and what 2 turns of Exposed, Exposed at 75%, Exposed lasting until its owner's next turn ends, and Shaken at 33% or 40% would change, as overrides on paired seeds; Bleeding as it stands (sources, stacks reached, damage share). Propose targets for the build step at the expert preset: a committed Act 1 build's P90 and best single turn, its turns to kill an elite and the boss, the same for the leaving build at the start of Act 2, the enemy HP growth per act those builds call for, Hard's and Regular's survival for the strongest line and for the expert preset, and the bottom luck quartile's floor.`,
      { phase: 'Census', model: 'opus', schema: S({ ceiling: STR, reference: STR, gap: STR, caps: ARR, statuses: STR, targets: ARR, enemy_growth: STR, tools: STR, commit: STR }) }),
    () => step('research:bold', `${HEAD}

${OWNER}

Your task: research, not a build. You write one file and change nothing else, and you do not commit (another agent commits in this tree): ${ROOT}/yard/notes/tune-research-bold.md.

The owner asks to look at Slay the Spire and other roguelike deckbuilders for (a) how several damage systems combine and multiply, (b) cards that make a power level spike (Demon Form), (c) how enemies scale across acts, and (d) how summoners and their summons are sized. Cover at least Slay the Spire, Monster Train, Balatro, Wildfrost, Cobalt Core, Griftlands, Inscryption, Across the Obelisk, Roguebook and Dicey Dungeons, plus the repo's own research (docs/yard/research). Mostly from your knowledge; label each claim known, checked (a page you opened) or guess; at most a handful of web fetches, and if a site refuses automated fetches do not retry it.

For each game: (a) its damage axes and how they multiply (Strength times multi-hit, Poison and Catalyst, Balatro's chips times mult and the x-mult jokers, Monster Train's multistrike and rage and its Champion upgrades), and what keeps a broken build fun rather than solved (true infinites allowed or not, the enemy's answer, Ascension); (b) the spike cards and relics and what they cost to set up; (c) enemy HP and damage by act or ring or floor, as numbers where known, the ratio from first to last, and how the game plans for a bold build (Spire's Act 3 elites and the Heart, Monster Train's later rings, Balatro's ante growth); (d) summoners: how much weaker a summon is than its summoner, how many at once, what happens when the summoner falls. Also (e): difficulty tiers: how close the top tier is to the base game in raw numbers (Spire's Ascension 20 against Ascension 0: enemy HP, damage, healing, starting penalties, as numbers), Monster Train's Covenant 25, Balatro's stakes; and (f) snowballing and luck: how each game lets a strong run take more risk for more power, what it gives a weak start to come back with, and what share of top players' losses are decided by the first few offers, where known. Close with what this game should take, in its own terms: Grit (rule-book Strength), Bleeding (Poison), Exposed (Vulnerable), Shaken (Weak), Drunk, spend-or-play, the window and steps of a case, and the five decks (bruiser, grifter, scholar, fixer, legwork). Name three multiplying systems this game could have, the Demon Form of each deck, and an enemy HP curve by act.`,
      { phase: 'Census', model: 'opus', schema: S({ file: STR, systems: ARR, spikes: ARR, enemy_curves: STR, summoners: STR, take: ARR }) }),
  ])
  if (!census) stop('damage:census', 'no result')

  phase('Cards')
  const ANGLES = [
    ['burst', 'the big turn: how a built deck does a big chunk of damage very quickly, in one or two turns (the owner\'s question). Spire\'s answers are Limit Break, Heavy Blade, Bludgeon, Whirlwind with energy, Catalyst, Corpse Explosion, Glass Knife; find this game\'s own (a spend that pays a play, a Defeat step that cashes a kill, Drunk as fuel, the room cleared as a payoff now that newcomers wait a turn). Every deck gets at least one route'],
    ['multiply', 'scaling from systems that multiply: across a fight and across a run. Grit times multi-hits (the owner\'s own line, which should become a real archetype with more pieces), a doubler of Grit or of a turn (Limit Break\'s shape), Bleeding that stacks enough to be a plan and a way to cash or double it (Catalyst\'s shape), attacks that grow each play, a payoff that counts the deck. At least two systems per deck that combine with each other, and the numbers they reach must matter against Act 2 and Act 3 HP'],
    ['statuses', 'Exposed, Shaken and Bleeding: change their rules so they matter (Exposed outlasts the turn it is applied in; Shaken cuts more; Bleeding stacks to a real threat; say exactly how, as rule text, and probe the values), then the cards that apply, extend, spread, multiply and cash them in, and the Grifter (lips) given damage through statuses rather than a copied Attack'],
    ['spikes', 'power that spikes, the owner\'s Demon Form: per deck, at least one card or relic that makes every later turn stronger and needs no narrow condition; and the cap audit: every cap or condition the census lists, with your verdict (remove, loosen, or keep with the job it does that is not safety). Mean Drunk scales without limit. Rare and boss relics are where a run should feel broken; design several that do'],
    ['turn', 'cards that change the shape of a turn and trade safety for power: what order you play in, when you spend instead of play, when to clear the room now that newcomers wait a turn, drinks consumed and what they cost next turn, health as a resource, bringing the next people in early, an all-in turn that leaves you open'],
  ]
  const designs = (await parallel(ANGLES.map(([key, angle]) => () => step(`cards:design:${key}`, `${HEAD}

${OWNER}

Your task: a design, not a build. You write one file and change nothing else, and you do not commit: ${ROOT}/yard/notes/tune-cards-design-${key}.md. Four other designers are working from other angles at the same time; do not read their files.

The census of damage as it stands: ceiling ${cut(census.ceiling, 1500)}; reference ${cut(census.reference, 1200)}; gap ${cut(census.gap, 1800)}; caps ${cut(census.caps, 1200)}; statuses ${cut(census.statuses, 1000)}; targets ${cut(census.targets, 800)}; enemy growth ${cut(census.enemy_growth, 600)}. Research on other deckbuilders: ${research ? `${research.file}; what to take ${cut(research.take, 1500)}` : 'missing, work from your own knowledge'}. The economy step reports the act as it now stands: ${cut(economy.numbers, 1000)}. Newcomers now wait a turn: ${cut(arrivals.changed, 600)}. Summons call one at a time: ${cut(counts.changed, 500)}.

The owner's complaint about an earlier game was that its cards were "too samey and not game-changing enough". The older rulings (act1-rulings.md items 12, 15, 16, 17) also ask for: every payoff card to have a floor on both faces; the same-template pairs merged (Elementary and Theory, Cold Feet and Beat Him to It, Off the Books and Second Opinion; Stakeout and Crowd Control off the "Block plus per X" template); the cards weak everywhere reworked (act1-diagnosis.md item 16, act1-diagnosis-sim.md section 6); Black Coffee given a new job (0 of 83 offers; game2-drink.notes.md). BRIEF 5.10 overrules any earlier ruling that asked for a cap or a narrow condition only to keep a card safe.

Read every card in the content (packages/content-noir/src/cards), the relics, and the mechanics vocabulary the engine already has (packages/mechanics; DESIGN.md), then sort the reward pool by template. On greed, the owner (BRIEF 5.3): "You kind of want to be as greedy as you can get away with but often taking a card that will be useful later, if it's not useful now (if you're waiting for a piece on a combo), that's often bad because sometimes that combo just never shows up and it's a dead card." So a combo piece has a floor, and no single later-paying card is the obviously right pick; a spike card is good the turn it lands and better every turn after. On drinks (BRIEF 5.3) drink cards "can be more powerful than otherwise would be because of the drawback"; build on the current drinking and do not redo it.

Your angle: ${angle}. Propose cards (and relics where a relic is the right home, since relics are what an elite is risked for) for the slots the merges and dead cards free and for any card you would replace outright. For each: name (in the game's voice: Harrow, 1931, a detective's kit), type, cost, symbols, rarity, both faces' exact text in the engine's vocabulary (say plainly if it needs a new mechanic and whether that is worth a rule), which deck wants it and why another might too, the decision it creates on the turn it is drawn, what it does to a fight when it works (in numbers against the census's targets: does it make the build feel broken?), whether it pays now or later, and its floor. Probe the three you think strongest as overrides if the vocabulary allows, on paired seeds at the expert preset first and one weaker preset: act damage, the largest turn, turns to kill an elite, the bench score of the builds that took them, and whether the bots play them. For every card and relic give two sets of numbers: **loose** (the default game: swingy, bold) and **extra loose** (a step further the same way: bigger scaling, cheaper spikes, a looser condition), and say which you expect the owner to prefer and why. Fewer, sharper cards beat many.`,
    { phase: 'Cards', model: 'opus', schema: S({ file: STR, cards: ARR, strongest: ARR, probes: STR, caps_verdicts: ARR, needs_new_mechanic: ARR }) })))).filter(Boolean)
  if (designs.length < 4) stop('cards:design', `only ${designs.length} of 5 designs came back`)

  const cards = await step('cards:build', `${HEAD}

${OWNER}

Your task: the damage, status, spike and card rework, built from five independent designs, and the enemy growth that plans for it. Notes file: ${ROOT}/yard/notes/tune-cards.notes.md. Commit the designers' and the researcher's notes files with your first commit.

The census's targets: ${cut(census.targets, 1000)}; its gap: ${cut(census.gap, 1200)}; its caps: ${cut(census.caps, 1200)}; enemy growth: ${cut(census.enemy_growth, 800)}. Research: ${research ? `${research.file}; enemy curves ${cut(research.enemy_curves, 800)}; take ${cut(research.take, 1200)}` : 'missing'}. The Hard anchor: ${cut(summons.anchor, 1000)}. The designs: ${designs.map((d) => d.file).join(', ')}. Their own strongest picks: ${cut(designs.map((d) => d.strongest), 4000)}. Cap verdicts: ${cut(designs.map((d) => d.caps_verdicts), 1500)}. New mechanics they ask for: ${cut(designs.map((d) => d.needs_new_mechanic), 1500)}.

Judge first, in your notes: lay the five designs side by side and choose the set that best answers the owner's sentences: several scaling systems that multiply in every deck, a Demon Form-shaped spike in every deck, a big turn, Exposed, Shaken and Bleeding that matter, no cap kept only for safety, and "not samey, game-changing", while every card stays something its text fully describes. Prefer a card that creates a decision over one that is merely strong; a new mechanic earns a rule only if several cards and a later act can use it. Keep the pool's size and its spread across types, costs, symbols and the five decks within what the content lints ask.

Then build: the Exposed, Shaken and Bleeding rule changes (rule text keeping their numbers, rule 65's order, rule 47's shown number, the client's ask if what it draws changes), the caps removed or loosened (Mean Drunk uncapped), the spikes, the merges, the floors on both faces (the upgraded face never worse than the base at any state), the reworked and new cards and relics, Black Coffee's new job, the Grifter's damage. Each with its tests, its wiki page regenerated, and its line in art-topup-2.md (a changed card whose picture no longer fits its name or action needs a new brief). A true infinite that would never end a turn is the one thing the engine must stop (say how, with a test); anything short of that is allowed to feel broken.

Then plan for the bold build. Bold builds will shorten fights: that is the reward the owner asks for. Keep the ordinary-case targets for the expert's typical deck through the early act, let a committed build close fights faster as the act goes on, and grow Act 1's late fights (elites, boss) so that a deck that never built falls behind while a built one still feels broken; resize and say so. Write ${ROOT}/yard/notes/acts-growth-targets.md: the enemy HP and damage growth by act (normal, elite, boss), on Spire's ratios scaled to this game, for the whole-run job that resizes Acts 2 and 3 on yard-acts. The census step put the economy back where the owner played it (Study 2; heal 5 and 75%, Hard 3 and 50%). Set healing on Hard against the anchor with the new cards and enemy growth in; if Rest is too weak beside the heal after a case, Rest is what grows; no target asks for a Rest rate. The manual is at 11,999 of its 12,000-word cap, so each rule you add needs a cut.

Then measure, on Hard first with the strongest line you can find (the owner's deck and each forced deck beside the refit expert; say which is strongest and what the refit expert still misses), Regular after: refit the run policy with labels that look past the act; against the census's targets, the ceiling again (P90 and largest turn, turns to kill each elite and boss, per forced deck, and the owner's multi-hits-plus-Grit line); for every new or changed card, pick rate at the expert and one weaker preset, play rate when drawn, and forced in and out (act damage, the largest turn, and the leaving build's bench score, paired), and whether it pays now, later or both; every relic by what holding it does to the bench; the five forced decks against each other (none far behind the best); the fire census (every card taken and played in whole runs); Hard against the anchor; survival and act damage by first-three-rewards luck quartile; and the whole act on 200 confirm seeds against the targets, Hard and Regular. A card nobody takes or plays after the refit is not done: fix the card or the bot, and say which.`,
    { phase: 'Cards', model: 'opus', schema: S({ chosen: ARR, built: ARR, dropped: ARR, statuses: STR, caps: ARR, spikes: ARR, growth: STR, economy_verdict: STR, numbers: STR, ceiling: STR, decks: STR, census: STR, open: ARR, tests: STR, commit: STR }) })

  const extra = await step('variant:extra', `${HEAD}

${OWNER}

Your task: the extra loose tuning, and the switch that selects it. Notes file: ${ROOT}/yard/notes/tune-extra-loose.notes.md.

What was just built is **loose**, the default: ${cut(cards.built, 2500)}; spikes ${cut(cards.spikes, 600)}; caps ${cut(cards.caps, 500)}; growth ${cut(cards.growth, 500)}; numbers ${cut(cards.numbers, 800)}; open ${cut(cards.open, 600)}. The five designs each gave extra loose numbers: ${designs.map((d) => d.file).join(', ')}.

1. The switch. One source tree carries named tunings: a tuning is a set of overrides on the content's numbers, costs, caps, rarities, economy and enemy sizes (never a fork of the card list or of the rules' structure), chosen when a run starts and written in the run's state so a save, a replay and the trace know it. The sim and its tools, the text game and the client build can each select it (say how: a field of the new-run action, an env var for a build's default); the wiki shows which tuning its numbers are for. Keep it generic: the next game built on this harness gets tunings the same way. Default is loose, so every existing test and the trace hold without change. Write the client's ask (a build per tuning, or a choice on the new-run screen, and the tuning's name on the top bar) in gameplay-client-asks.md.
2. Extra loose. Go a step further than loose in the same direction, on purpose and visibly: bigger and faster scaling, cheaper or stronger spikes, the remaining caps opened where a turn still ends, more generous upgrades, relics and offers, and enemies grown again to plan for it so Hard still asks for a built deck. It should feel clearly more broken than loose within the first few cases, not like loose with 5% more. List every difference from loose in one table (the owner will play both and compare).
3. Measure both, Hard first with the strongest line, Regular after: survival, act damage, the ceiling (P90 and largest turn, turns to kill each elite and the boss), the five forced decks and the owner's deck, luck quartiles, the leaving builds on the bench. The gameplay loop's gates pass for both tunings (\`pnpm game\` with the default; the soak, coverage and frames at least once with extra loose selected).`,
    { phase: 'Cards', model: 'opus', schema: S({ switch_design: STR, differences: ARR, numbers_loose: STR, numbers_extra: STR, client_ask: STR, open: ARR, tests: STR, commit: STR }) })

  phase('Break')
  const PLANS = [
    ['owner', 'the owner\'s own winning deck: draw-heavy, Grit (Spit on Your Hands discarded for it), multi-hits and big Block; then whatever the new pool adds to it'],
    ['unlucky', 'the comeback: take runs whose first three rewards are poor (use a tool to find such seeds) and try to win anyway by skill; then the opposite, an early lucky pick followed by every greedy choice, and see whether greed is punished'],
    ['multi', 'the owner\'s own line grown up: multi-hits times Grit, with every multiplier the new pool offers'],
    ['bleed', 'Bleeding and the statuses: stack, spread and cash in, Exposed and Shaken in support'],
    ['spike', 'the spikes and the rare and boss relics: take every Demon Form-shaped card and power relic, and find the most degenerate combination of them; try each deck\'s spike'],
  ]
  const breaks = (await parallel(PLANS.map(([key, plan]) => () => step(`break:${key}`, `${HEAD}

${OWNER}

Your task: break the game, as a player chasing the most broken Act 1 run. You change no code and do not commit; you write one file: ${ROOT}/yard/notes/break-${key}.md. Two other players are trying other plans at the same time; do not read their files.

What was built: ${cut(cards.built, 2500)}; spikes ${cut(cards.spikes, 800)}; caps ${cut(cards.caps, 600)}; statuses ${cut(cards.statuses, 600)}.

Your plan: ${plan}. The extra loose tuning exists beside the default loose: ${cut(extra.switch_design, 500)}; differences ${cut(extra.differences, 1200)}. Play at least four whole Act 1 runs with the text game, on Hard, two on loose and two on extra loose, by your own choices (use the forced-build tools where a seed does not offer the pieces, and say so). Report, quoting the log: the biggest single turn and how; turns to kill each elite and the boss; the moment the build started to feel broken (which act, which fight, which card); whether it felt like breaking the game a little (the owner's aim) or like solving it (nothing left to decide), and why; any true infinite, any turn that would not end, any card or relic that did other than its words; what a deck that never built faced in the same fights; and loose against extra loose: which is more fun and why, and whether extra loose still asks anything of you on Hard.`,
    { phase: 'Break', model: 'opus', schema: S({ file: STR, biggest_turn: STR, felt: STR, loose_vs_extra: STR, infinites: ARR, defects: ARR }) })))).filter(Boolean)

  phase('Check')
  const check = await step('check', `${HEAD}

${OWNER}

Your task: the final independent check of the retuned Act 1. Report: ${ROOT}/yard/notes/act1-tuned.md (commit it, with the break-*.md files). You may fix a defect you find, with a test; anything that is a design choice goes in the report for the maintainer.

What the steps say. Economy: ${cut(economy.changed, 1000)}; ${cut(economy.numbers, 700)}. Arrivals: ${cut(arrivals.changed, 700)}; ${cut(arrivals.numbers, 500)}. Summons: ${cut(counts.changed, 700)}; ${cut(counts.numbers, 400)}; anchor ${cut(summons.anchor, 800)}. Census targets: ${cut(census.targets, 700)}. Cards: built ${cut(cards.built, 2500)}; statuses ${cut(cards.statuses, 500)}; caps ${cut(cards.caps, 500)}; spikes ${cut(cards.spikes, 600)}; growth ${cut(cards.growth, 600)}; economy verdict ${cut(cards.economy_verdict, 500)}; ${cut(cards.numbers, 900)}; ceiling ${cut(cards.ceiling, 700)}; decks ${cut(cards.decks, 500)}. Extra loose: ${cut(extra.switch_design, 400)}; ${cut(extra.differences, 1000)}; loose ${cut(extra.numbers_loose, 600)}; extra ${cut(extra.numbers_extra, 600)}. The breakers: ${cut(breaks.map((b) => [b.file, b.biggest_turn, b.felt, b.loose_vs_extra, b.infinites, b.defects]), 4500)}. Still open by their own account: ${cut([fit.open, fights.open, economy.open, arrivals.open, summons.open, counts.open, cards.open], 2500)}.

0. The owner's sentences, one row each, met, partly or not, with the evidence. BRIEF 5.8: damage no longer low; options for scaling damage; a big chunk of damage very quickly from a super-optimized deck, on Spire's scale; Exposed no longer fairly weak and lasting past the turn; Shaken doing a little more; cracking still the easier path; newcomers after a cleared room not attacking right away. BRIEF 5.10: Grit no longer the only road; several systems that combine (multi-hits plus Grit among them); enough Bleeding to be a plan; something that pops off and spikes power in every deck, like Demon Form; nothing exciting gated by narrow conditions; Mean Drunk and every other cap (list every remaining cap and its job); breaking the game a little; Hard as well-tuned as the owner found it (against the anchor); crowds kept; no single enemy calling two, head counts not out of hand, and a weak caller of a hard person still allowed (BRIEF 5.13); enemies that grow by act and a plan for bold play. BRIEF 5.11: Study at 2 and the days off unequal with no Rest target; tuned on Hard first, Regular a small step from it; a player with optimal strategy beats Hard, and so does an AI player (say which and how often); the strongest line known, and whether the harness's own players find the owner's deck and the Spit discard; best runs go off; not only the luckiest runs get through, and early luck plus pure greed is not the only way (luck quartiles); swingier; loose and extra loose both playable, with the table of their differences.
1. The targets, measured by you on 500 confirm seeds for loose and 300 for extra loose, on Hard first then Regular, the strongest line and the expert first and every other preset after, with the run policy refit on dev only: survival, where deaths fall, every ordinary case against each line of the rulings' spread (clean share, median, mean, P90, deaths, growth thirds, draw spread) and its length (median and mean turns, one-turn closes) beside Spire's row, elites taken per run and the safe route against the risky one, elites and boss against their bands, act damage, HP after the boss fight and into Act 2, off-duty mix and the valve, drinking (how often each preset is at 3 or more drinks, what it costs and when it pays), the five forced decks with their ceilings, and for each preset the build it leaves with and its bench score; Hard against the anchor. One table: target, measured, in or out. Then the same headline on 300 dev seeds, and say whether dev and confirm agree within the pool noise.
2. Is it still easy for the expert, and why; skill pays (the gaps between presets and what they are made of); proper build or scraping by (the spread of leaving builds on the bench and which Act 1 choices separate them); does a built deck feel broken while an unbuilt one falls behind.
3. No timer: no cost or arrival a player cannot see coming from the picture and its tell. Sameness: sort the final reward pool by template and list any two cards that are still one card. List every card, relic and case no preset takes, plays or meets.
4. Text against mechanics: Exposed, Shaken, Bleeding, the arrival rule and summons first (apply, watch the stacks drop, and check every shown number against what then happens), drinking (3, 5 and 10 drinks), uncapped scaling at large values (Grit 30, Bleeding 50: numbers shown, no overflow, turns end), then every changed or new card, relic, enemy, case and rule against a traced run. The mutation check: break three of the new rules or cards on purpose and confirm a test fails.
5. Play it as an expert with the text game: two whole Act 1 runs by your own strongest choices, one built for damage. Report the biggest turn you managed and how, where it was easy and why, where you had a real decision, what was tedious, what was fun, and anything that did other than its words, quoting the log. Compare with the expert preset on the same seeds.
6. The gameplay loop's gates: \`pnpm game\`, \`pnpm game:soak\`, \`pnpm sim:coverage\`, \`pnpm game:frames\`. Do not build or test the client, do not merge into the main line, and do not run \`pnpm full\`.
7. For the maintainer: every contract change and what the client must now draw (copy gameplay-client-asks.md into the report), the art top-up (every key with no picture), and what Acts 2 and 3 inherit and should be resized to (acts-growth-targets.md, with your view of it).

Return the report, the table, every defect, and the head commit.`,
    { phase: 'Check', model: 'opus', schema: S({ report: STR, owner_table: ARR, target_table: STR, skill: STR, defects: ARR, played: STR, client_asks: ARR, art_topup: ARR, suite: STR, head: STR }) })

  return { arrivals, summons, counts, census, research, designs, cards, extra, breaks, check }
}

const gameplay = await unit(game)
return finish({ gameplay })
