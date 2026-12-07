export const meta = {
  name: 'yard-drinking-redesign',
  description: 'YARD: rebuild drinking as play now, pay later (owner, 2026-12-03) on its own branch: rules and card texts, three critics, the build, an independent check with measurements',
  phases: [
    { title: 'Design', detail: 'rules, drink cards and drinking relics rewritten to the ruling', model: 'opus' },
    { title: 'Critique', detail: 'balance and locks, wording and screen truth, the owner\'s intent' },
    { title: 'Revise', detail: 'accepted findings folded in', model: 'opus' },
    { title: 'Build', detail: 'engine, content, text, wiki, bots, tests', model: 'opus' },
    { title: 'Verify', detail: 'independent check, fire gate and measurements', model: 'opus' },
    { title: 'Fix', detail: 'what the check found', model: 'opus' },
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
const TREE = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-drunk'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const BIBLE = `${TREE}/docs/yard/noir/bible`
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }

const RULING = `THE RULING (the maintainer's, carrying out the owner's direction of 2026-12-03; ${TREE}/docs/yard/BRIEF.md section 5.1 has the owner's own words).

The owner said: "drinking can have multiple costs, accumulating. the idea is that it affects you on the next turn (and you drop one drink/turn) so it's a 'play now pay later' that actually makes sense sometimes when you need to burst down an enemy or defend yourself. Costing you accumulated progress isn't great; maybe it has a % chance of blocking out some cards or of attacks missing that goes up as you get more drunk." Earlier (BRIEF 1.4): drinks are the energy cards, stronger than ordinary energy because drunkenness limits them; the player burns off one drink a turn; past two drinks something bad happens; relics boost the upside of being drunk and soften the downside, so a player who finds them wants more booze.

What that becomes:
1. A Drink card gives its energy now and adds Drunk, as today. Drunk no longer touches the spend limit: rule 84 and the Drunk clause of rule 23 go. Nothing bad happens on the turn you drink.
2. The bill. As your turn starts, your Drunk is read before it drops by 1. For each point it is above 2 (the free line): each card you draw in that start-of-turn draw has a 20% chance to come up Blurred, and you have a 25% chance to be Reeling for that turn. So at Drunk 3 it is 20% and 25%, at Drunk 4 it is 40% and 50%. Then Drunk drops by 1 as before. A night at Drunk 4 is therefore paid over two turns.
3. Blurred: a Blurred card cannot be played or spent this turn. Blur ends when the turn ends or the card leaves your hand. Only the start-of-turn draw is rolled: a card kept from last turn and a card drawn later in the turn are never Blurred.
4. Reeling: the first Attack card you play that turn misses. A card that misses deals no damage, and the rest of its text happens. It is still a played card. Reeling ends when a card has missed or the turn ends.
5. Everything is rolled as the turn starts, by keyed rolls, and shown before the player acts. Nothing is rolled when a card is played. So a hand card's text (which comes from a copy of its play) shows a miss, the forecast stays true, and the player can plan round the bill: throw the cheap punch first, lean on the cards that came up clear. During the enemy turn and in the end-turn forecast the screen says what the coming turn's odds are from the Drunk it will start with.
6. Ending the encounter on the turn you drink pays nothing (Drunk clears at encounter end, as today). That is the owner's "burst down an enemy".
7. The cap stays 4 (rules 81, 143), Drink N stays 1 or 2 (lint 3), Drunk still clears between encounters. Blurred and Reeling are not statuses.
8. Numbers live in core's \`tuning\` as integers (basis points): the free line (2), the cap (4), Blur per point (2000), Reeling per point (2500), and one switch, whether a Blurred card can still be spent (default: no). They are starting values for measurement.
9. Relics and cards: no relic or card may erase the bill for nothing, and none may put the player in a state that lasts the rest of an encounter with no way out (pilot 1 lost a run to Hair of the Dog plus a drink at Drunk 3). At least two drinking relics must turn a cost into an upside, so their finder wants more booze. Every card and relic keeps its name and id (art is being made by name); texts may change. Counts stay: 100 reward cards with 8 drinks, 56 relics with 8 drinking relics, the same rarities.`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders, proven first on a film noir detective game set in Harrow, 1931. The owner wants a game that works and is fun on the first try, and has two standing complaints about earlier work: cards were samey, and mechanics did not do what their text promised. This run rebuilds one mechanic, drinking, to the owner's new direction.

Where you work: ${TREE} is a git worktree on its own branch, yard-drunk, and this run is the only thing editing it. The game is in ${TREE}/yard (read yard/README.md, then the parts of yard/DESIGN.md you need); the design is in ${BIBLE} (01-mechanics.md numbered rules, 04-cards-and-relics.md the set). Run every command from ${TREE}/yard. Never work in, or cd to, any other checkout of this repository.
- Commit on this branch as you go (\`git add -- <paths>\`, \`git commit -m "..." -- <paths>\`). Never push, stash, reset, rebase or switch branches.
- The branch will be merged into a tree where other runs are changing yard/packages/client and yard/packages/sim. So do not edit yard/packages/client at all, and keep changes to yard/packages/sim small and additive (new files and new named entries over rewrites).
- Simulations: \`--workers 4\`, never more; the machine is shared. Timing-sensitive tests can flake under load; rerun before believing a timeout.
- Keep progress in the notes file your task names (append as you go; if it exists, continue from it).
- Every real bug you fix gets a regression test. Where code encodes the owner's direction, mark it with a comment dated 2026-12-03.

${RULING}`

const result = await unit(async () => {
  phase('Design')
  const design = await step('design', `${HEAD}

Your task: rewrite the design text to the ruling. You change documents only: ${BIBLE}/01-mechanics.md and ${BIBLE}/04-cards-and-relics.md. Notes file: yard/notes/drunk-design.notes.md.

Part 1 (01-mechanics.md):
- The Drink paragraph at the top, rules 13, 23, 80 to 84, 143 and any other rule that mentions Drunk or the spend limit's Drunk penalty. Keep rule numbers stable: rewrite in place, mark a deleted rule as deleted with its number kept, add new numbered rules at the end of the section (the file has 164). One plain sentence per rule. Mark the rule that fixes the order "(order)" as the file does, and say exactly when Drunk is read, when cards are rolled and when Drunk drops.
- The numbers table row for Drunk, the archetype paragraphs that lean on the old penalty (Bruiser "shrugs off Drunk", Fixer "extra spends offset Drunk"), the worked example in section 7 where it cites rule 84, the op and modifier lists in section 8 (\`drunkThreshold\` and any new op, amount, condition or modifier the new texts need; name each and give its text form), Fork 3 (its default is now this rule; its alternatives are the Blur-can-be-spent switch and the two percentages), and a change-log section at the end dated 2026-12-03.

Part 4 (04-cards-and-relics.md): every card and relic whose text, note or "skip when" reads the old penalty. At least: the 8 drinks' notes, Black Coffee, Dutch Courage, Mean Drunk, Rotgut, Sacramental Wine, and the drinking relics Hip Flask, Swizzle Stick, Bar Tab, Breath Mints, Iron Liver, Hair of the Dog, Rosa's Tab, Bootlegger's Truck and the boss relic Gin Mill; the vocabulary entries V34c, V34d and any other that names rule 84; section 11's pairings; the declined-critic notes that argue from the old rule.
- Breath Mints as written would erase every bill, Hair of the Dog as written is the lock, and Iron Liver, Rosa's Tab and Bootlegger's Truck are about spends. Redesign each inside its name. Each must change a rule or open a line, not nudge a number, and no two may do the same job. Two or more must turn Blurred or Reeling into something the player wants (for example a text that fires when a card misses, or one that lets Blurred cards be used some other way), so that a player who finds them drinks to 4 on purpose.
- Check Gin Mill's drawback is still real, and that Black Coffee still earns its slot.
- For each changed card, keep the columns the table has (including the "skip when" and the note saying what line it opens).

Before you finish, check your own text against these and fix what fails: no line where drinking past 2 is free every turn; no state a player cannot leave; no always-pick drinking relic; every keyword you use is defined by a numbered rule; nothing in parts 1 and 4 still describes the old penalty (grep for "spend limit" near "Drunk").

Commit. Return the full new text of every rule you changed or added, and of every card and relic you changed, as they now read.`,
    { phase: 'Design', model: 'opus', schema: S({ rules: ARR, cards_and_relics: ARR, new_vocabulary: ARR, open_questions: ARR, commit: STR }) })

  phase('Critique')
  const LENSES = [
    { key: 'balance', model: 'opus', brief: `You are the balance and degenerate-play critic. Try to break the new drinking rules and the redesigned cards and relics. Look for: a line where drinking past 2 costs nothing turn after turn (count energy gained against the expected Blurred cards and missed attacks); a relic or pair that makes the bill pure upside with no cost; any state the player cannot get out of for the rest of an encounter; a loop that lint 12 or rule 160 would have to catch (yard has \`pnpm sim:loops\`); a relic that is now dead or an always-pick; a drink that is strictly better than another; Gin Mill and Hip Flask in a deck that never drinks. Work each claim through with numbers from the texts. The engine still runs the old rule, so reason from the text; you may read the code and data in yard/packages to check what a card does.` },
    { key: 'clarity', model: 'opus', brief: `You are the wording and screen-truth critic. The owner's standing complaint is mechanics that do not do what their text says, and the owner's rule for the wiki is: plain approximate odds are fine, but ordering and timing must be exact (BRIEF 1.7). For each new or changed rule and text ask: could two careful readers disagree about what happens, and when? Cases to try: Drunk 4 as an encounter starts (Gin Mill) and turn 1; an enemy intent that adds Drunk; a card kept in hand from last turn; a card drawn later in the turn; a relic that draws extra at the start of turn; Reeling with a multi-hit Attack, with an Attack that also gains Block or applies a status, with a Drink that is an Attack (Needle Beer), with a card that deals damage but is not an Attack, with a Habit that deals damage; a missed card and "whenever you play an Attack" or kill triggers; what the hand text of an Attack shows while Reeling, before and after another Attack is played; what the end-turn forecast can truthfully say about next turn; whether a bot's sampled future could see next turn's rolls. Also read the texts as a new player would and flag any keyword used before a rule defines it.` },
    { key: 'intent', model: null, brief: `You are the critic for the owner's intent and for fun. Read BRIEF sections 1.4 and 5.1 and the pilot's report (${TREE}/yard/notes/tier2-pilot-1.md, the parts on drinks and on Hair of the Dog). Judge the new design against what the owner asked for: is a drink a real "play now, pay later" choice that is right sometimes and wrong sometimes, including to burst an enemy down and to defend; are there several costs that pile up as Drunk climbs; does nothing cost accumulated progress; do the relics make a finder want more booze; are the drink cards and drinking relics unlike one another (the owner's complaint is samey cards); does anything feel bad in a way a player would call unfair (an all-Blurred hand, a missed finishing blow) and is the answer to that in the player's hands? Say where the design is timid and where it is too cute. Propose the smallest text changes that fix what you find.` },
  ]
  const critiques = (await parallel(LENSES.map((l) => () => step(`critic:${l.key}`, `${HEAD}

You change no files. ${l.brief}

Read ${BIBLE}/01-mechanics.md (the Drink paragraph, rules 13, 23, 80 to 84, 143, the new rules at the end, the change log) and ${BIBLE}/04-cards-and-relics.md (the 8 drinks, Black Coffee, Dutch Courage, Mean Drunk, the drinking relics, Gin Mill) as committed on this branch. The designer's summary of what changed: ${JSON.stringify({ rules: design.rules, cards: design.cards_and_relics, open: design.open_questions }).slice(0, 9000)}

Return findings only where you can show the problem with a worked case. For each: what goes wrong, the case, how sure you are, and the smallest change that fixes it. Say also what you checked and found sound.`,
    { phase: 'Critique', ...(l.model ? { model: l.model } : {}), schema: S({ findings: ARR, sound: ARR }) })))).filter(Boolean)

  phase('Revise')
  const revise = await step('revise', `${HEAD}

Your task: fold the critics' findings into the design text (${BIBLE}/01-mechanics.md and 04-cards-and-relics.md; documents only). Notes file: yard/notes/drunk-design.notes.md.

Three critics read the design. Their findings: ${JSON.stringify(critiques.map((c) => c.findings)).slice(0, 24000)}

For each finding decide: accept and change the text, or decline with a reason a reader can check. A finding inside the ruling's numbered points 1 to 9 can be accepted only if it does not contradict the owner's own words; where a critic shows the ruling itself is wrong, do not change it: report it under \`for_the_maintainer\` with the case. Keep every name, id and count. After the changes, reread both parts once for anything that now disagrees with itself. Commit.

Return the final text of every rule, card and relic this redesign changed (the whole list, not only this pass), so the builder can work from your result alone.`,
    { phase: 'Revise', model: 'opus', schema: S({ rules: ARR, cards_and_relics: ARR, vocabulary: ARR, accepted: ARR, declined: ARR, for_the_maintainer: ARR, commit: STR }) })

  phase('Build')
  const build = await step('build', `${HEAD}

Your task: build the redesign. Notes file: yard/notes/drunk-build.notes.md. The design text is committed in ${BIBLE} (parts 1 and 4); the designer's final list: ${JSON.stringify({ rules: revise.rules, cards: revise.cards_and_relics, vocabulary: revise.vocabulary }).slice(0, 16000)}

First run \`pnpm typecheck\` and \`pnpm test\` to see the starting state, and read how the engine holds a turn start (core), the drink operation and Drunk (mechanics/src/drink), the spend limit (mechanics/src/case), keyed rolls, \`observe\`, \`cannotPlay\`, the hand text made from a copy of the play (core/src/text/hand.ts), the forecast (core/src/engine/forecast.ts) and the public sample (core/src/engine/public-sample.ts).

Build, in this order, with the suite green after each:
1. Engine. Remove the Drunk penalty from the spend limit. At turn start read Drunk before it drops, roll Blurred per card of the start-of-turn draw and Reeling once, by keyed rolls that depend on the run seed, the encounter, the turn and the card's place in that draw, so the same game replays the same way and a roll never moves because some other roll was added. Blurred as data on the card in hand; Reeling as data on the turn. \`cannotPlay\` names Blurred as the reason, and legality and the screen share it. A miss deals no damage and the rest of the card happens. The numbers and the spend switch come from \`tuning\`.
2. Screen truth. The observation shows Drunk, the free line, which hand cards are Blurred, whether you are Reeling, and the coming turn's odds in plain words whenever Drunk is above the line or the forecast says it will be. An Attack's hand text while Reeling shows what it will really do. The forecast (end the turn on a copy, run the enemy turn) must not reveal next turn's rolls: it shows odds. The public sample that bots search on must redraw next turn's rolls, never read them. Add these to protocol's truth tests (protocol/test/truth) and to the hidden-state tests.
3. Content. Every changed card and relic in content-noir, each through the closed set of typed operations (one execute and one text function per operation; add an operation, amount, condition or modifier only where the design's vocabulary names one). Each changed card and relic gets a test of its own text against its behaviour. Lints 3, 12 and 13 pass; \`pnpm sim:loops\` finds nothing new.
4. Text and wiki. Regenerate the wiki's rules data (\`pnpm --filter @yard/wiki rules\`), update or replace every executable example that showed the old penalty, add one example in which a bill is paid (a Blurred card and a miss on a fixed seed) and one in which the encounter ends on the drinking turn, then \`pnpm wiki:build\`, \`pnpm wiki:check\` and \`pnpm wiki:manual\`. The wiki states the odds plainly ("about 1 card in 5 for each point above 2") and the order exactly.
5. Bots (yard/packages/sim, small and additive). T2 searches one turn, so it cannot see a bill that lands next turn: give its leaf evaluation a term for Drunk above the line when the encounter is not over, fitted on dev seeds with \`pnpm sim:ab --workers 4\` and checked on the confirm pool. Bots still see only the observation and public samples.
6. Tests for the mechanic itself: the order at turn start; Drunk 3 and 4 odds measured over many seeds within tolerance; kept and later-drawn cards never Blurred; Reeling consumed by the first Attack only; a missed multi-hit, a missed Attack with a second effect, Needle Beer; the encounter ending on the drinking turn; an enemy adding Drunk; Gin Mill's turn 1; a property test that no reachable state leaves the player unable to end the turn, and that Blur never outlasts the turn.

Finish with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\`, \`pnpm sim:coverage\` and \`pnpm sim 2000 200\`, all passing, and commit. Report what you could not build as designed and why; do not quietly build something else.`,
    { phase: 'Build', model: 'opus', schema: S({ built: ARR, not_as_designed: ARR, tests: STR, sim: STR, commits: ARR }) })

  phase('Verify')
  const verify = await step('verify', `${HEAD}

You are the independent check on the drinking rebuild. You did not write it. Change nothing under yard/packages (you may add throwaway scripts under yard/verify-drunk/, which you do not commit); write your report to yard/notes/drunk-verify.md and commit only that. The builder reports: ${JSON.stringify(build).slice(0, 5000)}

1. Text against behaviour. For every rule the redesign changed or added (${BIBLE}/01-mechanics.md, the change log dated 2026-12-03 lists them) and every changed card and relic in part 4, make the engine do the thing and compare with the text, the wiki page and the text screen (\`pnpm play\`, \`pnpm play:session\`). Use the cases a careful reader would try: Gin Mill's turn 1, an enemy adding Drunk, a kept card, a card drawn mid-turn, a multi-hit miss, a miss with a second effect, Needle Beer while Reeling, the hand text before and after the miss, the forecast's claim about next turn against what then happens over 200 seeds, the encounter ending on the drinking turn.
2. Hidden information. Show that the bot's public sample cannot tell which cards will be Blurred next turn (compare samples against the real next turn over many seeds: agreement must match chance).
3. Fire gate. Over 300 T2 runs of Act 1 with \`--workers 4\`: how often each of the 8 drinks, Black Coffee, Dutch Courage, Mean Drunk and each drinking relic and Gin Mill fired; how many turns started at Drunk 3 and at 4; how many cards came up Blurred and how many attacks missed; and whether any redesigned relic's own text ever did anything. A card or relic that never fired is a finding.
4. What it did to the game, paired on dev seeds with \`pnpm sim:ab --workers 4\`: Act 1 win rate, HP as the boss starts and drinks played per encounter, for T2 and for the fallible dial at epsilon 10, on this branch against the commit it started from (\`git merge-base yard-drunk hyperdraft-yard-design-64a80661\`; build the old side in a scratch copy, do not touch any other checkout); Bourbon forced in and forced out (\`--prefer\`, \`--omit\`) on this branch; and the same headline numbers with the Blur-can-be-spent switch on. State what limits each number (T2 won about 96% of Act 1 before this change, so win rate may not move; say which measure can see the change).
5. Leftovers: grep the repository's yard and docs/yard trees for text that still describes the old penalty.

Report each finding with its evidence and a label: measured, inferred or guess.`,
    { phase: 'Verify', model: 'opus', schema: S({ report: STR, defects: ARR, text_mismatches: ARR, never_fired: ARR, measurements: ARR, leftovers: ARR }) })

  let fix = null
  const todo = [...verify.defects, ...verify.text_mismatches, ...verify.never_fired, ...verify.leftovers]
  if (todo.length) {
    phase('Fix')
    fix = await step('fix', `${HEAD}

Your task: fix what the independent check found in the drinking rebuild. Notes file: yard/notes/drunk-build.notes.md. Its report is yard/notes/drunk-verify.md. Findings: ${JSON.stringify(todo).slice(0, 14000)}

Reproduce each before you change anything. A real defect gets a regression test. For a card or relic that never fired, find out which of three things is true and say so: its effect is wrong, nothing in the engine calls it, or the bots never choose it; fix the first two, and for the third give the bot's evaluation what it needs or report the card as a design problem. Finish with \`pnpm typecheck\`, \`pnpm test\`, \`pnpm lint\`, \`pnpm wiki:check\` and \`pnpm sim:coverage\` passing, and commit.`,
      { phase: 'Fix', model: 'opus', schema: S({ fixed: ARR, not_fixed: ARR, tests: STR, commits: ARR }) })
  }
  return { design, critiques, revise, build, verify, fix }
})
return finish({ result })
