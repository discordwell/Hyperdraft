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
