export const meta = {
  name: 'yard-bible-synthesis',
  description: 'YARD phase 2d: write the mechanics bible from the winning base and grafts, then the story bible, then referee both',
  phases: [
    { title: 'Mechanics', detail: 'base B plus grafts and judge fixes' },
    { title: 'Story', detail: 'base A plus grafts, fitted to the mechanics' },
    { title: 'Referee', detail: 'replay the playtest, check story against rules, fix in place', model: 'opus' },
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
const DR = `${ROOT}/docs/yard/noir/drafts`
const BIBLE = `${ROOT}/docs/yard/noir/bible`

const SYNTH_SCHEMA = {
  type: 'object',
  properties: {
    path: { type: 'string' }, words: { type: 'number' },
    grafts_applied: { type: 'array', items: { type: 'string' } },
    grafts_declined: { type: 'array', items: { type: 'string' } },
    defects_fixed: { type: 'array', items: { type: 'string' } },
    open_forks: { type: 'array', items: { type: 'string' } },
    requests: { type: 'array', items: { type: 'string' } },
  },
  required: ['path', 'words', 'grafts_applied', 'grafts_declined', 'defects_fixed', 'open_forks', 'requests'],
}
const REF_SCHEMA = {
  type: 'object',
  properties: {
    fixed: { type: 'array', items: { type: 'string' } },
    unresolved: { type: 'array', items: { type: 'string' } },
    playtest_replays: { type: 'boolean' },
    leads_checked: { type: 'number' },
    verdict: { type: 'string', enum: ['CONSISTENT', 'CONSISTENT_AFTER_FIXES', 'INCONSISTENT'] },
  },
  required: ['fixed', 'unresolved', 'playtest_replays', 'leads_checked', 'verdict'],
}

const result = await unit(async () => {
  phase('Mechanics')
  const mech = await step('synth:mechanics', `Read ${WORKER}/worker.md before anything else.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder. Three designers wrote competing mechanics drafts and three judges ruled on them. Write the mechanics part of the design bible: the one document the engine, the content, the wiki and the playtest bots will all be built from. The owner reviews it next, so it must be complete, internally consistent and plainly written.

Work in ${ROOT}. Read docs/yard/BRIEF.md (items marked "(owner)" are binding; section 1.7 on the wiki and sections 5 and 6 matter most), ${DR}/_brief-mechanics.md, the three judge reports ${DR}/judge-mechanics-play.md, judge-mechanics-proof.md and judge-mechanics-build.md, then the three drafts ${DR}/mechanics-a.md, mechanics-b.md and mechanics-c.md.

The maintainer's rulings:
- Draft B is the base. All three judges chose it. Keep its spine: a spend limit of 2 cards a turn, drunkenness above 2 lowering that limit, one rule for how an encounter ends, the Scene acting through intents, pairs set when cards are drawn, and the five symbols as the only categories the game counts.
- Apply every graft and fix every defect the judges name, unless two judges disagree or a graft would break the base's spine. Where judges disagree, decide and say why. In particular: add a symbol floor so no deck can soft-lock; take draft A's lead layer (visible lifespan, what going cold does, one hint symbol beside the text), its keyed random rolls, its rare pity timer and upgraded offers, and its measured numbers where they beat judgment; take draft C's check for victory after every hit and every step, and its red-pencil warning on leads that hold an elite.
- Keep the act calendar simple. One choice a day unless the evidence in the reports says shifts are needed. State the count of encounters per act and per run, and the run length it implies.
- Support what a story needs, cheaply: an optional step on a case track, a Scene intent that rewrites a step once, an opponent with its own visible progress meter that the player races, and run flags that a later encounter can read.
- Hard difficulty must be hard for an expert who plans well, not only bigger numbers (BRIEF.md section 5).
- Every rule is one plain sentence a wiki can print, and every ordering or timing rule is explicit. No rule may exist only in an example.
- Everything the judges list under forks to prototype goes in a section of its own: the default the bible ships with, the alternatives, and the simulation measurement and threshold that settles each.

Write ${BIBLE}/01-mechanics.md, 7,000 to 10,000 words, with these sections: the design in one page; the numbered rules; the numbers (economy table and a table per act); archetypes; the content plan (how many cards, relics, enemies, elites, bosses, encounters and leads, by act and rarity); content samples carried over from the base and corrected (the starter deck, at least 25 reward cards, 10 relics, 6 enemies, 3 encounters); the maid-in-the-wine-cellar playtest replayed exactly under the final rules, with the draw pile order stated so it can become an executable example; the operation vocabulary; the forks to prototype; the order in which to cut hooks if playtests show overload; and a change log listing each graft applied or declined and each defect fixed.

Append working notes to ${BIBLE}/notes/01-mechanics.notes.md and continue from it if it exists. Before you finish, replay the playtest line by line against the numbered rules and fix every mismatch. Create no other files, edit nothing else, and do not commit.

Return the path, the word count, the grafts applied, the grafts declined with reasons, the defects fixed, the open forks, and (as requests) anything the story will need to know or must not assume.`, { phase: 'Mechanics', schema: SYNTH_SCHEMA, effort: 'high' })

  phase('Story')
  const story = await step('synth:story', `Read ${WORKER}/worker.md before anything else.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder. Three writers wrote competing story drafts and three judges ruled on them. Write the story part of the design bible: the world, cast, cases, leads and enemies that the content authors and the artists will build from. The owner reviews it next.

Work in ${ROOT}. Read docs/yard/BRIEF.md (items marked "(owner)" are binding), docs/design/brand.md, ${DR}/_brief-story.md, the mechanics bible ${BIBLE}/01-mechanics.md in full (an encounter, a lead and a case track mean exactly what it says they mean), the three judge reports ${DR}/judge-story-voice.md, judge-story-game.md and judge-story-art.md, then the three drafts ${DR}/story-a.md, story-b.md and story-c.md.

The maintainer's rulings:
- Draft A is the base. All three judges chose it. Keep its grounded Acts 1 and 2, its planted and explained-away clues, and the Act 3 rupture. Nothing supernatural appears on screen before Act 3.
- Apply every graft and fix every defect the judges name unless it breaks that spine. From B, take the best lead copy and the telegraphed boss ideas. From C, take the best lines and the enemies that give a combat deck a job in an investigation. Act 3 must not be stock: give its threat a face and its enemies an identity.
- Every character is an adult. No child or teenager is sexualized, endangered for effect, or a target the player can hit; rewrite or replace any that the judges flagged, and keep the pulp edge. Do not joke about real mass harms. The owner's act lists stand: street criminals of every kind in Act 1, the mob and corrupt unions in Act 2, the occult elite in Act 3.
- Every archetype must find leads that suit it in every act. The judges found Act 1 starved of boot steps and Act 3 short of a lead for a combat deck. Fix both.
- Every lead, spine scene and boss is written as data the mechanics bible can run: its ordered steps in that bible's notation, the enemies present, the Scene's intents, lifespan, what going cold does, and the one hint symbol. Use the optional step, the step that rewrites once, the racing opponent and run flags only where the mechanics bible supports them.
- The drunk second-layer backgrounds from draft B are not in scope. List them under ideas held for later, with their cost.
- Death restarts the whole run. Keep the between-runs scenes that move the story on after a death.

Write ${BIBLE}/02-story.md, 6,000 to 8,000 words: the pitch and tone with sample narration; the detective; the city and its five districts; the three cases with their spine scenes, bosses and twists; the foreshadowing plan; recurring characters; at least 18 leads with text exactly as the player reads it (at least 9 for Act 1), including one chain of three and one lead that splits into a combat route and an investigation route; the enemy roster of about 25 types plus elites and bosses, each with a look an artist can draw and a silhouette that differs from the others; names and flavour lines for 20 cards, 10 relics and 6 drinks; the between-runs scenes; an art list counting the characters, poses and backgrounds this story needs; ideas held for later; and a change log of grafts applied or declined and defects fixed.

Append working notes to ${BIBLE}/notes/02-story.notes.md and continue from it if it exists. Create no other files, edit nothing else, and do not commit.

Return the path, the word count, the grafts applied, the grafts declined with reasons, the defects fixed, the open forks, and (as requests) every place where the story needs something the mechanics bible does not yet provide.`, { phase: 'Story', schema: SYNTH_SCHEMA, effort: 'high' })

  phase('Referee')
  const ref = await step('referee', `Read ${WORKER}/worker.md before anything else.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder. Its design bible now has a mechanics part and a story part, written by different authors. Before the owner reviews it and an engine is built from it, find and fix every place where the two parts, or a part and itself, disagree.

Work in ${ROOT}. Read docs/yard/BRIEF.md, then ${BIBLE}/01-mechanics.md and ${BIBLE}/02-story.md in full.

The story's author asked the mechanics for these: ${JSON.stringify(story.requests)}
The mechanics' author told the story this: ${JSON.stringify(mech.requests)}

Check, doing the arithmetic yourself:
1. Replay the maid-in-the-wine-cellar playtest line by line against the numbered rules, from the stated draw pile order. Every draw, cost, symbol, hit and status must follow from a numbered rule.
2. Every sample card, relic and enemy: can it be executed from its text and the operation vocabulary alone, and do its numbers agree with the tables?
3. Every lead, spine scene and boss in the story: are its steps written in the mechanics' notation, is each step fillable by at least two routes, do its enemies exist in the roster, and does it use only mechanics the rules define? Count the leads you check.
4. Symbol coverage: across each act's leads and spine scenes, total the steps by symbol. Flag any symbol under 12% or over 30% of an act.
5. The owner's binding items in BRIEF.md (marked "(owner)", plus sections 1.7, 5 and 6): is any contradicted or missing?
6. Rules that exist only in an example, terms used but never defined, and two names for one thing.

Fix what you find in place, in whichever file is wrong, with the smallest edit that makes them agree. When the story needs a mechanic the rules lack, add the rule if it is cheap and plain, otherwise change the story. Add a section "Referee" at the end of each file listing what you changed. Edit no other file and do not commit.

Return what you fixed, what you could not resolve and why, whether the playtest now replays exactly, how many leads you checked, and a verdict.`, { phase: 'Referee', schema: REF_SCHEMA, model: 'opus', effort: 'high' })
  return { mech, story, ref }
})

return finish({ result })
