export const meta = {
  name: 'yard-content-and-tools',
  description: 'YARD phase 4a: patch the rules, design and critique the full card and relic set, extend the vocabulary, then author content, bots and the wiki in parallel, integrate and verify',
  phases: [
    { title: 'Rules', detail: 'fold engine findings back into the bible; maintainer rulings' },
    { title: 'Set design', detail: 'full card and relic list, three critics, one revision' },
    { title: 'Vocabulary', detail: 'new operations and tuning knobs in core', model: 'opus' },
    { title: 'Build', detail: 'content authors, bots and metrics, wiki generator', model: 'opus' },
    { title: 'Integrate', detail: 'wire it, Tier 0 over everything, every card fires' },
    { title: 'Verify', detail: 'independent text-against-behaviour audit', model: 'opus' },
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

const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const BIBLE = `${ROOT}/docs/yard/noir/bible`
const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders, proven first on a film noir detective game set in Harrow, 1931. Its deterministic TypeScript core exists in ${ROOT}/yard and plays the game in text (read yard/README.md and yard/DESIGN.md). This run turns the starter content into the full card and relic set and all of Act 1, and builds the playtest bots and the wiki. The owner's two standing complaints about earlier work: cards were samey and not game-changing, and mechanics did not work as their text promised.

The design is in ${BIBLE}/01-mechanics.md (rules, numbers, archetypes, content plan, samples), 02-story.md (world, leads, enemies, names) and 03-build-and-evals.md (build and evals). Work in ${ROOT}.`

const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }, NUM = { type: 'number' }

const result = await unit(async () => {
  // ---------- Rules patch and set design run side by side: one edits the bible and engine, the other writes a new doc.
  phase('Rules')
  const rulesP = step('rules-patch', `${HEAD}

Building the core surfaced places where the mechanics bible was silent, wrong or self-contradicting. They are listed in yard/DESIGN.md section 5 ("Choices the bible leaves open", including 5.1) and in yard/VERIFY.md. Make the bible and the engine agree, so the wiki can be generated from rules that are true.

For each item: where the engine's reading is sound, rewrite the numbered rule in ${BIBLE}/01-mechanics.md so it says exactly what the engine does, in one plain sentence. Keep rule numbers stable; add new rules at the end of their section with new numbers. The maintainer rules differently on these, so change the engine and its tests to match, and write the rule:
1. Shown intents forecast the hit as it will land. The number beside an intent, and the "Incoming" total, already include every change that is certain to happen before the hit: the player's Exposed and Shaken dropping, and Heat. A player plans on that number, so it must be the true one.
2. Stalling must never pay, with or without enemies. From the Heat turn on, at the end of each enemy turn in which no enemy is on the board, the player loses HP equal to the number of Heat turns so far. State it as a rule and show it on the encounter screen like an intent.
3. The board never holds more than 4 leads that are not follow-ups. A lead pushed out at the cap vanishes; it never sours.
4. Block gained before your first turn of an encounter is not removed at the start of that turn.
5. Section 7.2's discard pile orders are corrected to what the rules produce.
6. Where section 6 prints symbols out of rule 1's order, reprint them in order.
7. Each enemy's stated odds in section 6.4 must be what its pattern produces within 5 points over 400 seeds; fix the sentence or the pattern, whichever reads better as a plain sentence.

Then run the full test suite, the wine cellar example and \`pnpm sim\`, and commit both the bible and the code. Add a short entry to the bible's change log.

Return what you changed in the bible, what you changed in the engine, the test results as printed, and anything you could not settle.`,
    { phase: 'Rules', schema: S({ bible_changes: ARR, engine_changes: ARR, tests: STR, unsettled: ARR, commit: STR }), effort: 'high' })

  phase('Set design')
  const DESIGN_DOC = `${BIBLE}/04-cards-and-relics.md`
  const designP = (async () => {
    const d1 = await step('set-design', `${HEAD}

Design the complete card and relic set: every one of the 100 reward cards and 56 relics in the content plan (mechanics bible section 5), plus the 3 Junk cards. Read docs/yard/research/card-craft.md first, then mechanics bible sections 2 to 6 and 8, and story bible section 11 for names and flavour (use its names where they fit). The 25 sample reward cards and 10 sample relics in mechanics section 6 are part of the set and keep their text unless you can show a defect.

What the set must achieve:
- Five archetypes (Bruiser, Legwork, Grifter, Fixer, Scholar) of 13 cards each (4 common, 6 uncommon, 3 rare), 10 bridge uncommons (one per archetype pair), 25 neutral (10 common, 10 uncommon, 5 rare; 8 of the 25 are drinks). 56 relics as the plan splits them.
- Game-changing over incremental. At least a third of uncommons and every rare should change how a turn or a run is played, not add numbers. A relic should change a rule or open a line of play. For each rare and each boss relic, write the sentence a player says after picking it up ("now I want to ...").
- Synergy without naming. A payoff reads a game quantity (Grit, Exposed, statuses on a target, window size, Drunk, Paired, different symbols, spend limit, energy left, cards spent this turn, steps filled, enemies on board). No card names an archetype or another card. For each archetype list at least four pairings where two cards that never mention each other combine, and say why.
- The dual-use tension. Symbols are a second cost axis: a strong effect may carry a symbol the deck needs for cases, so playing it hurts. Use symbol count and kind deliberately (mean 1.5 per card, about 12% wild, 40% of an archetype's symbols on its home symbol), and include cards that are better spent than played and cards that reward being spent.
- No auto-picks and no dead cards. For each card say when you would skip it. Flag the five cards you think are most likely to be auto-picks and the five most likely to be dead, and why you shipped them anyway.
- Every hook gets real support: drinks and Drunk, the scry window, pairs, Hunch, the Floor, Pocket, Both, Exhaust, Habits, optional steps, rivals.
- Every card and relic must be expressible as data. Read yard/packages/core/src/ops.ts and content.ts for the vocabulary that exists. Where a design needs an operation, value, condition, hook or keyword that does not exist, name it and specify it exactly (what it does, its text template, its ordering). Keep new vocabulary small and general: one new piece should serve several cards. At most 5 cards may need something only they use.
- Text is what the engine will generate, so write each card's text in the house grammar the samples use.

Write ${DESIGN_DOC}: a table per archetype and group with name, rarity, cost, type, symbols, text, upgraded text, role (enabler, payoff, bridge, utility), and a one-line design note; the relic tables likewise; the pairings; the vocabulary additions as a numbered list with exact specs; the risk flags; and counts that prove the plan's numbers are met. Append working notes to ${BIBLE}/notes/04-set.notes.md and continue from it if it exists. Create only those files. Do not commit.

Return the path, the counts by group and rarity, the vocabulary additions (one string each), and your auto-pick and dead-card flags.`,
      { phase: 'Set design', schema: S({ path: STR, counts: STR, vocabulary_additions: ARR, flags: ARR }), effort: 'high' })

    const LENSES = [
      { key: 'sameness', model: undefined, lens: 'sameness and impact. Sort every card by what it does, ignoring names. Which cards are the same card with different numbers? Which uncommons and rares would a player not notice in their deck? Which archetype plays like another? Which relics only add numbers? For each weak card or relic, write a replacement that changes play, in the house grammar, within the stated vocabulary.' },
      { key: 'balance', model: 'opus', lens: 'balance and pick rates. Cost every card against the baselines (mechanics bible section 3 and the starter deck): damage and Block per energy, value of a symbol, value of a card drawn, value of a spend. Find the auto-picks (taken in every deck), the dead cards (never taken), energy or draw loops that go infinite, combinations of two or three cards or relics that break the game, and cards whose upgrade is too large or too small. Check drinks against the Drunk rule: can a deck ignore the penalty for free? Give a corrected cost or text for each problem.' },
      { key: 'buildable', model: 'opus', lens: 'buildable and explainable. Read yard/packages/core/src/ops.ts, content.ts and text/. For every card and relic decide: expressible today, expressible with the listed vocabulary additions, or not expressible. Check each vocabulary addition: is it specified exactly enough to implement and to generate text for, does its ordering interact with rules 13, 21, 51 and 69, will a turn-search bot be able to value it, and is it general or a one-off? Check every text against the house grammar and rule 1 symbol order, and flag any card whose text a wiki reader could misread. Count cards that need one-off vocabulary.' },
    ]
    const crits = (await parallel(LENSES.map((l) => () => step(`set-critic:${l.key}`, `${HEAD}

A designer has written the full card and relic set at ${DESIGN_DOC}. You are one of three critics; the designer will revise once from your findings, then the set gets built. Read the set in full, with mechanics bible sections 2 to 6 and docs/yard/research/card-craft.md.

Your lens: ${l.lens}

Write ${BIBLE}/notes/04-critic-${l.key}.md with your findings, each one naming the card or relic, the problem, and the exact fix. Be specific and prefer fewer, sharper findings to a long list of nitpicks. Create only that file.

Return your ten most important findings as strings (name, problem, fix), a count of cards you judge fine as written, and the report path.`,
      { phase: 'Set design', schema: S({ findings: ARR, fine_count: NUM, report: STR }), model: l.model, effort: 'high' })))).filter(Boolean)

    return await step('set-revise', `${HEAD}

You designed the card and relic set at ${DESIGN_DOC}. Three critics have reviewed it: read ${BIBLE}/notes/04-critic-sameness.md, 04-critic-balance.md and 04-critic-buildable.md${crits.length < 3 ? ' (one or more may be missing; work from those present)' : ''}.

Revise the set once. Apply every finding that is right; where you decline one, say why in a "Declined" list at the end of the document. Replace weak cards outright instead of nudging numbers. Keep the plan's counts exact. Finalize the vocabulary additions as a numbered list with exact specs: what each does, its parameters, its text template, and where it sits in the turn order. Then recount everything and reread each text for the house grammar.

Edit ${DESIGN_DOC} in place. Do not commit: another engineer is committing in this checkout right now, and the next stage commits your files.

Return the path, the final counts, the final vocabulary additions (one string each, complete enough to implement from), and how many findings you applied and declined.`,
      { phase: 'Set design', schema: S({ path: STR, counts: STR, vocabulary_additions: ARR, applied: NUM, declined: NUM }), effort: 'high' })
  })()

  const [rules, design] = await Promise.all([rulesP, designP])

  // ---------- Vocabulary: one engineer, alone in core.
  phase('Vocabulary')
  const vocab = await step('vocabulary', `${HEAD}

The full card and relic set is designed in ${DESIGN_DOC}, and it needs these additions to the core's vocabulary:
${design.vocabulary_additions.map((v, i) => `${i + 1}. ${v}`).join('\n')}

Also read story bible sections 5, 8 and 10 for what Act 1's enemies, Scenes, rivals and cases need (enemy operations, Scene intents, on-fill effects), and add whatever Act 1 needs that the core lacks.

Implement each addition in yard/packages/core (and mechanics where it belongs): the type in the closed union, the execute function, the text function beside it, legal-action and observe support where a choice is involved, and tests named for what they prove, including one test per ordering claim. Keep each addition general. If a spec is ambiguous or would break determinism or search (for example a mid-turn choice with a large fan-out), implement the nearest sound version and report the difference.

Then add one more thing the playtest bots need: a \`tuning\` object in the content schema that holds the numbers the forks in mechanics bible section 9 vary (spend limit, cards drawn per turn, the Hunch thresholds, whether the Floor exists and what it pays, the Drunk level at which the penalty starts, the Heat turn offset), read by the engine everywhere those numbers are used, with the current values as defaults and a test per knob showing it changes behaviour.

Run the whole suite, the wine cellar example and \`pnpm sim\`. Update yard/DESIGN.md. Commit, including the uncommitted set design at docs/yard/noir/bible/04-cards-and-relics.md and the critic notes beside it.

Return what you added (one string each, with the exact data shape a content author writes), what differs from the spec, the test results as printed, and the commit.`,
    { phase: 'Vocabulary', schema: S({ added: ARR, differs: ARR, tests: STR, commit: STR }), model: 'opus', effort: 'high' })

  // ---------- Build: disjoint files.
  phase('Build')
  const CN = 'yard/packages/content-noir/src'
  const AUTHORS = [
    { key: 'cards-bruiser-grifter', owns: [`${CN}/cards/bruiser.ts`, `${CN}/cards/grifter.ts`], what: 'every Bruiser and Grifter reward card in the set' },
    { key: 'cards-legwork-fixer', owns: [`${CN}/cards/legwork.ts`, `${CN}/cards/fixer.ts`], what: 'every Legwork and Fixer reward card in the set' },
    { key: 'cards-scholar-bridges', owns: [`${CN}/cards/scholar.ts`, `${CN}/cards/bridges.ts`], what: 'every Scholar reward card and all 10 bridge cards' },
    { key: 'cards-neutral', owns: [`${CN}/cards/neutral.ts`, `${CN}/cards/junk.ts`], what: 'all 25 neutral reward cards including the 8 drinks, and the Junk cards' },
    { key: 'relics-a', owns: [`${CN}/relics/archetype.ts`, `${CN}/relics/drinking.ts`], what: 'the 20 archetype relics and the 8 drinking relics' },
    { key: 'relics-b', owns: [`${CN}/relics/neutral.ts`, `${CN}/relics/fence.ts`, `${CN}/relics/boss.ts`], what: 'the 13 case and neutral relics, the 5 Fence-only relics and the 10 boss relics' },
    { key: 'act1-enemies-spine', owns: [`${CN}/act1/enemies.ts`, `${CN}/act1/elites.ts`, `${CN}/act1/boss.ts`, `${CN}/act1/spine.ts`], what: 'every Act 1 enemy type, the three Act 1 elites, the Ragman with his Debtors, and the Act 1 spine: three cold-open cases, the midpoint case, and the three boss cases chosen by flags (story bible sections 5 and 10). Use ids that are the kebab-case of each name in the story bible, so other authors can refer to them' },
    { key: 'act1-leads', owns: [`${CN}/act1/cases.ts`, `${CN}/act1/leads.ts`, `${CN}/act1/street.ts`], what: 'the 12 Act 1 variant cases with all their lead texts (about 22, each case reachable from 1 or 2 texts; write the missing ones in the voice of story bible section 8), the chain, the split lead, the consequence leads with their flags, and the 8 street cases scaled for Act 1. Refer to enemies by the kebab-case of their story-bible names; another author is writing them' },
  ]
  const authorPrompt = (a) => `${HEAD}

The card and relic set is final in ${DESIGN_DOC}. The core's vocabulary was just extended for it: ${JSON.stringify(vocab.added)}. Where the engineer's version differs from the design: ${JSON.stringify(vocab.differs)}.

Your job: write ${a.what}, as content data, exactly as designed.
Files you own (create them; edit nothing else): ${a.owns.join(', ')}

- Read the existing content files in ${CN} (dsl.ts, cards/starter.ts, cards/rewards.ts, enemies.ts, cases/, leads.ts) and follow their shape. Some of your items already exist there as samples: do not duplicate them; list them in your report so the integrator can move them.
- Never write rules text by hand: the engine generates it. After writing each item, render its text with the engine and compare it with the designed text. Where they differ in meaning, your data is wrong. Where they differ only in wording, record it.
- In your own test file under yard/packages/content-noir/test/ (name it after your key), write for every item a test that plays it in a small hand-built state and asserts the effect: the amounts, the targets, the timing. A card whose effect is conditional gets a test for each branch. An enemy gets a test of its opening, its pattern and its stated odds over many seeds. A case gets a test that a one-symbol deck can close it and that its first three turns of incoming damage sit inside the act's band (mechanics bible section 3.3 and lint 8); tune openers and numbers until they do.
- If an item cannot be expressed with the vocabulary, do not approximate it silently and do not write a custom operation: leave it out and report exactly what is missing.
- Do not commit. Do not run install. Append notes to yard/notes/${a.key}.notes.md and continue from it if it exists.

Return your key, the ids you wrote, the items left out and what each needs, wording differences, the samples that already existed, and your test results.`
  const AUTHOR_SCHEMA = S({ key: STR, written: ARR, left_out: ARR, wording_differences: ARR, existing_samples: ARR, tests: STR })

  const simP = unit(() => step('build:sim', `${HEAD}

Build the playtest bots and the measurement harness in yard/packages/sim. You own that package only; a random and a greedy bot exist there. Read docs/yard/research/auto-balance.md and docs/yard/research/gap-search-bot-cost.md ("What this means for YARD" in each), and 03-build-and-evals.md section 4.

Build:
1. The turn-search bot (T2): within a turn, search over which cards to play, in what order and on which targets, with a transposition table and a beam, and score each leaf by choosing the best legal spend from what is left in hand, so spending never branches the tree. Scry placement is one card at a time, scored by a window-value term. Its evaluation must value health, Block against incoming damage, enemy health, case progress, statuses, the known window and Drunk. It sees only what the protocol's observation shows a player.
2. A run policy for everything outside encounters: which lead to follow or action to take, which card reward to take or skip, what to buy, what to upgrade and remove. Start with a transparent scoring function over the observation, with weights in one object.
3. Variants: archetype-forced (prefers one symbol's cards), Omit and Prefer for a named card or relic (never takes it, or always takes it when offered), and a fallible variant that picks among near-best plans at random with a keyed roll.
4. An encounter-search bot (C3) for audits: search across turns with sampled draws, with the rollout budget as a skill dial. It may be slow.
5. A worker pool on node:worker_threads with no new dependencies, running tasks of about 100 seeds each and returning compact stats; content and tuning overrides are passed per task, so a fork can be tested by changing a number.
6. Metrics, written as JSON and as a readable table: per run (won, act reached, day, health curve), per encounter (death, health lost, no-damage, turns, how it closed, zero-progress turns), per card (offered, picked, played when drawn, spent when held, effect-against-symbol share), per relic, per lead (offered, followed, went cold), per turn (number of legal plans, gap between best and second-best plan, class: forced, clear, close, trap), each mechanic's counter, and step calls and microseconds per decision.
7. Commands: \`pnpm sim:runs --bot t2 --runs N --seeds POOL [--tuning k=v] [--archetype X] [--omit id] [--prefer id]\`, and \`pnpm sim:ab\` that runs two configurations on the same paired seeds and reports the difference with a confidence interval and a sequential stop rule. Seed pools dev, confirm and frozen are fixed disjoint lists in the package.
8. Tests: the leaf spend scoring picks the same plan as full enumeration on random hands; T2 beats greedy and greedy beats random on win rate over paired seeds; the pool gives the same results as a single thread; a bot never reads the seed or hidden state (enforce by giving bots the observation only).

Measure and report T2's seconds per run on one thread and step calls per decision. The target is 2.5 seconds per run or less on real content; if you miss it, say where the time goes. You may not edit other packages: if core needs a change (an undo, a cheaper clone, a missing field in the observation), write it down for the integrator. Do not commit. Append notes to yard/notes/sim.notes.md and continue from it if it exists.

Return what is done, what is not, the measured speeds, T2 against greedy against random win rates on the content that exists, the commands, and requests for core.`,
    { phase: 'Build', schema: S({ done: ARR, not_done: ARR, speed: STR, ladder: STR, commands: ARR, core_requests: ARR }), model: 'opus', effort: 'high' }))

  const wikiP = unit(() => step('build:wiki', `${HEAD}

Build the wiki generator in yard/packages/wiki. You own that package only. Every HYPERDRAFT game ships a hosted, read-only wiki; the owner wants to read up on what to expect, and the wiki doubles as an end-to-end test that mechanics work as described. Read BRIEF section 1.7 in docs/yard/BRIEF.md, 03-build-and-evals.md section 3, and docs/yard/research/wiki-and-executable-rules.md ("What this means for YARD", including the part added after the Monster Train wiki was read).

The owner's guidance on tone, which is binding: the wiki is for understanding. It is exact where precision changes a plan (what always happens first, fixed timing, ordering such as whether damage over time lands before or after a turn) and plain everywhere else. Approximate odds with a plain rule ("about 30%, never twice in a row") are right. No state graphs, no next-move tables, no strategy advice.

Build:
1. A generator that reads content and the rules list and emits pages: one per card (with its upgrade), relic, enemy, status and keyword, and mechanic; sortable tables of all cards, relics and enemies with their numbers on Regular and Hard; one short page of ordering rules; a glossary; a page per case and lead is not wanted (spoilers), but each act's enemy roster is. Act 3 pages sit behind a spoiler fold. All rules text comes from the engine's text functions; the generator writes no rules text of its own. Enemy behaviour sentences are generated from the pattern data.
2. Worked examples on the pages: each example is one of the core's executable example objects; the page shows its setup, the actions and the result, with a caption written from its typed checks. Mechanics pages show the examples that cover their rules.
3. The numbered rules from mechanics bible section 2 must exist as data the generator reads, so the wiki and the bible cannot drift. If they exist only as Markdown, write the extraction (a script that parses the numbered rules out of 01-mechanics.md into a JSON file, with a test that the count and numbers are complete) and build from that.
4. Checks that fail the build: a numbered rule with no example covering it is listed in a coverage report (the build fails only above a threshold you set from today's coverage, so it can only get better); every example passes; stated odds are within 5 points of simulated frequencies over 400 seeds; every "always" and "never" in an enemy sentence holds across those simulated fights; no two cards have identical text and different effects, or identical effects and different text; every page a link points to exists.
5. A static site with client-side search that works from a plain file server and from a subpath. Astro with Starlight is the researched choice; you may add dependencies to this package only. If the install or build is heavy or fragile here, a small custom generator with a search index is acceptable: decide by trying, and say which you chose and why. The site must look deliberate: the game is black, cream and one spot colour, set in 1931.
6. Commands: \`pnpm wiki:build\` and \`pnpm wiki:check\`, and a test that the build succeeds on the content that exists.

Other authors are adding cards, relics and enemies to content-noir right now, so read content through its public index and assume it will grow. Do not edit other packages; write down what you need from core for the integrator. Do not commit. Append notes to yard/notes/wiki.notes.md and continue from it if it exists.

Return what is done, what is not, the page counts, rule coverage (covered of total), the commands, where the built site is, and requests for core.`,
    { phase: 'Build', schema: S({ done: ARR, not_done: ARR, pages: STR, rule_coverage: STR, commands: ARR, site_dir: STR, core_requests: ARR }), model: 'opus', effort: 'high' }))

  const authored = (await parallel(AUTHORS.map((a) => () => step(`author:${a.key}`, authorPrompt(a), { phase: 'Build', schema: AUTHOR_SCHEMA, model: 'opus', effort: 'high' })))).filter(Boolean)
  const [sim, wiki] = [await simP, await wikiP]

  // ---------- Integrate.
  phase('Integrate')
  const integ = await step('integrate', `${HEAD}

Eight content authors, a bot engineer and a wiki engineer worked in parallel on disjoint files since commit ${vocab.commit}, and none of them committed. Make it one working whole. Read the notes in yard/notes/.

Authors' reports: ${JSON.stringify(authored.map((a) => ({ key: a.key, left_out: a.left_out, wording_differences: a.wording_differences, existing_samples: a.existing_samples })))}
${authored.length < AUTHORS.length ? `These authors returned nothing; finish their files from ${DESIGN_DOC} and the story bible: ${AUTHORS.map((a) => a.key).filter((k) => !authored.some((x) => x.key === k)).join(', ')}.` : ''}
Bot engineer: ${JSON.stringify(sim ? { not_done: sim.not_done, core_requests: sim.core_requests, speed: sim.speed } : 'returned nothing; check yard/packages/sim and finish what is needed for the commands in its notes to run')}
Wiki engineer: ${JSON.stringify(wiki ? { not_done: wiki.not_done, core_requests: wiki.core_requests, rule_coverage: wiki.rule_coverage } : 'returned nothing; check yard/packages/wiki and finish what is needed for the build to run')}

In order, verifying each before the next:
1. Wire every new content file into content-noir's index. Move sample items out of the old sample files into their proper homes so nothing is defined twice, and delete the provisional cases the real Act 1 replaces.
2. For each item an author left out, add the missing vocabulary to core properly (execute, text, tests) and then the item. For each core request from the bot and wiki engineers, make the change if it is sound.
3. Typecheck. Make every test pass without deleting or skipping any.
4. Counts must match the content plan exactly: 100 reward cards by group and rarity, 56 relics by kind, the Junk cards, Act 1's enemies, elites, boss, spine cases, variant cases, leads and street cases. Add a test that asserts these counts.
5. Run the content lints from mechanics bible section 5 over everything and fix what fails.
6. Every card, relic and enemy action must fire: run the random and greedy bots and the turn-search bot over thousands of encounters and at least 500 runs of Act 1, with the Tier 0 checks on. Fix every crash and stuck state. Then list, from the metrics, every card never played, every relic whose trigger never fired, every enemy action never used, every lead never offered, every case never reached and every mechanic counter at zero. For each, find out whether the content, the engine or the bot is at fault, and fix content and engine faults.
7. Build the wiki over the full content and make its checks pass. Open ten generated pages across kinds and read them: is each one true and plain?
8. Record the first balance numbers without tuning anything: turn-search bot win rate through Act 1 on 300 dev seeds, by archetype-forced variant too; health lost per case; the turn classes; the ten most and least picked cards.
9. Update yard/README.md and yard/DESIGN.md, and commit in a few commits with clear messages.

Append notes to yard/notes/integrate-4a.notes.md and continue from it if it exists.

Return the commits, the test results as printed, the content counts, what never fired and why, the wiki's page count and rule coverage, the first balance numbers, the bots' measured speed, and what is still open.`,
    { phase: 'Integrate', schema: S({ commits: ARR, tests: STR, counts: STR, never_fired: ARR, wiki: STR, balance: STR, speed: STR, open: ARR }), effort: 'high' })

  // ---------- Verify.
  phase('Verify')
  const ver = await step('verify', `${HEAD}

The full card and relic set and Act 1 are now implemented (latest commits: ${JSON.stringify(integ.commits)}), with a generated wiki. You did not write any of it. Find where the game does not do what its text says. Do not trust the existing tests.

1. Take every rare, every boss relic, every card or relic that uses vocabulary added in this phase, and a random third of the rest. For each, read only its generated text (from the wiki or the text game), write down what you expect it to do in two concrete situations, then run those situations through the engine and compare amounts, targets and timing.
2. For each Act 1 enemy, elite and the boss: read the wiki sentence, then simulate 400 fights and check every "always", "never", "every Nth turn" and stated chance.
3. Play one full Act 1 run by hand through \`pnpm play\`, reading the wiki pages for what you meet. Note every moment where the game surprised you given what the wiki said, and every screen where you lacked information you needed to plan.
4. Read the ordering-rules page and test each sentence on it with the smallest state that tells right from wrong.
5. Check the design intent survived: pick the ten pairings ${DESIGN_DOC} is proudest of and confirm in the engine that each combination does what the document claims.

Write your tests as new files under yard/packages/*/test/verify-4a/ and your report as yard/VERIFY-4a.md. Fix nothing. Do not commit.

Return the defects (each with the item, its text, expected, actual and a reproduction), the surprises from your hand-played run, the pairings that failed, the report path, and a verdict. VERIFIED needs zero defects.`,
    { phase: 'Verify', schema: S({ defects: ARR, surprises: ARR, failed_pairings: ARR, report: STR, verdict: { type: 'string', enum: ['VERIFIED', 'NOT_VERIFIED', 'INCONCLUSIVE'] } }), model: 'opus', effort: 'high' })

  let fix = null
  if (ver.defects.length || ver.failed_pairings.length) {
    fix = await step('fix', `${HEAD}

An independent verifier found problems in the content and wiki (report: yard/VERIFY-4a.md; tests under yard/packages/*/test/verify-4a/).

Defects: ${JSON.stringify(ver.defects)}
Pairings that do not work as designed: ${JSON.stringify(ver.failed_pairings)}
Surprises during a hand-played run: ${JSON.stringify(ver.surprises)}

Reproduce each defect, trace it to the first place things went wrong, and fix it there: data, engine, text function or wiki generator. Where the verifier misread, fix the verifier's test and say so. Keep the verifier's tests. For each surprise, decide whether the wiki, the screen or the game should change, and make the change if it is small; list the rest. Rerun the whole suite, the wiki checks and 500 bot runs. Commit.

Return the commits, the test results as printed, what you fixed, what you declined and why, and what is still open.`,
      { phase: 'Verify', schema: S({ commits: ARR, tests: STR, fixed: ARR, declined: ARR, open: ARR }), effort: 'high' })
  }
  return { rules, design, vocab, authored: authored.map((a) => ({ key: a.key, written: a.written.length, left_out: a.left_out })), sim, wiki, integ, ver, fix }
})

return finish({ result })
