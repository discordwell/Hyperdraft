export const meta = {
  name: 'yard-wiki-overhaul',
  description: 'YARD: the game wiki made visual and interlinked, in the shared harness so every YARD game gets it: player-facing rules and manual that state only the end result, art on every card, enemy, relic, case and person, an at-a-glance card gallery, and every keyword and status linked inline with a hover tooltip and a glossary page; then an independent look and its fixes',
  phases: [
    { title: 'Build', detail: 'player text, pictures, gallery, links and tooltips', model: 'opus' },
    { title: 'Look', detail: 'an independent read and look, then the fixes', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wiki'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const ART = `${MAIN}/art-runs/yard-noir/final/B-frozen-acts`
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders; its first game, Four Dollars (a film noir detective deckbuilder, three acts), ships a rules wiki built by yard/packages/wiki into the client (yard/packages/client/dist/wiki/, linked from the title screen; the hosted site serves it at /roguelike/four-dollars/wiki/). The owner played the game and said of the wiki, 2026-12-06 (binding; also in ${MAIN}/docs/yard/BRIEF.md 1.7 in spirit):
"Also wiki should show a lot more pictures with the cards. It should be much more visual in general although obviously wiki can have a lot of text."
"Also when you have the rules, that is not how you write. ... when you're writing something you don't include the process of achieving it. You only write about the end result. The wiki, like the rules and the way that it happened, doesn't matter and you want to be clear. You want to be both precise and concise."
"Also pages in the wiki should be linked. If I click on a status effect, and this is code that can be in common for other roguelikes, but if, say, a card gives a status effect, then hovering over should give a tooltip. Also clicking on it should take me to a page that explains all the status effects. You can look at other wikis and how they're interlinked but the idea is that I want to be able to see at a glance what all the cards do."
Earlier standing rules for the wiki (BRIEF 1.7): every card, enemy and exact mechanic is documented, no strategy, and the mechanics work exactly as the wiki says (the wiki is checked against the engine by \`pnpm wiki:check\`; that check stays and stays green).

Where: the git worktree ${ROOT} (branch \`yard-wiki\`, made from \`yard-acts\`, which holds all three acts; a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run from its \`yard/\`). Other runs work in other worktrees (yard-core2 retunes Act 1; the main line is ${MAIN}): never touch them. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-wiki\`. Keep progress in the notes file your task names (append; continue from it if it exists). Do not write claudepad.md. The art is in ${ART}: build the client with \`YARD_ART_OUT=${ART}\`. Checks: \`pnpm game\` (it runs wiki:check) after each change, \`pnpm gfx\` for the client, and your own browser screenshots of wiki pages on port 4831 (close the browser when done). Change no rule or number of the game.`

const result = await unit(async () => {
  phase('Build')
  const build = await step('wiki:build', `${HEAD}

Your task: build it. Notes file: ${ROOT}/yard/notes/wiki-v2.notes.md.

1. Look first: build the wiki as it is (\`pnpm wiki:build\`), open its pages in a browser, and read the rules page, the manual, a card page, an enemy page, a case page and the index. List what a player sees that is process, not result (dated owner quotes, ruling and lint numbers, "rewritten", change logs, design tags like [R: ...] [J] [D] [owner], words such as "now", "no longer", "since"), and how the rules page is produced from the design bible (docs/yard/noir/bible/01-mechanics.md). Then look at two or three well-regarded game wikis (for example the Slay the Spire and Balatro wikis) for how they lay out a card list, a card page, keywords and statuses, and how they interlink; note what to take.
2. Player text that states only the result. The design bible stays the design document, history and all; the player reads separate text. Give the wiki and the manual a player-facing source for every rule (keep each rule's number as a stable anchor so wiki:check and links keep working), written precise and concise: what the game does, in the fewest exact words, no dates, quotes, rulings, tags or history. The manual stays under 12,000 words. wiki:check must still prove every rule against the engine; if a rule's player wording and the bible's wording differ in meaning anywhere, the engine decides and you say which.
3. Pictures everywhere a thing has one: every card with its art (the frozen set's card art; the game's own card face where it reads better), every enemy with its figure and its intents as the game shows them (symbol and number), every relic with its picture, every case with its place, its people and its enemies, every person and recurring character with their bust. Images come from the game's own art folder by relative path so the wiki works inside the client and on the hosted site, and the wiki says nothing is missing when a picture is missing (it shows the game's drawn stand-in).
4. At a glance: a card gallery page with every card as a picture and its text, filterable and sortable without reloading (by deck or archetype, type, cost, symbol, rarity, act), upgraded face on hover or toggle; the same kind of index for enemies and relics. The index page leads to them.
5. Interlinked: one glossary for every keyword, status, symbol and term (Block, Exposed, Shaken, Bleeding, Grit, Drunk, Drink, Scry, Fill, Hunch, Floor, Exhaust, a symbol's name, a step, a wave, and so on), each with its own anchor on a statuses-and-keywords page and its own short definition. Everywhere such a term appears in card text, relic text, enemy intents, case text and rules, it is a link to that page with a hover (and focus and long-press) tooltip giving the definition, and symbols are drawn as the game's own symbol glyphs with the name in the tooltip. Build this in the harness, not in Four Dollars: the term list, the linker and the tooltip are generic code in packages/wiki driven by data the game's content supplies, with a test that a new term in the content appears linked without code changes, so the next YARD game gets it for nothing. Cards, enemies, relics, cases and people link to each other wherever one names another.
6. A "how this game differs" page that the index leads with. The owner, 2026-12-06: "you should just describe the primary mechanics and the way that it's different from a standard roguelike deck builder. I had this idea of 'Oh I'm going to read the whole thing before playing' but I should be able to get as much information so I can conceivably streak never-seen-before games without having to spend forever." One page, readable in a few minutes, for a player who already knows Slay-the-Spire-style deckbuilders: what is standard in a line or two (energy, a hand of five, Block, statuses, choosing your path), then what is different and how it changes play (dual-use cards: play for the effect or spend for the symbols, never both; the case and its steps in beats; symbols; the spend limit and the Floor; Hunch; waves with a tell and passing by fighting; held symbols; drinking and Drunk; the lead board and days off; elites as chosen risk), each item linked to its full rules. The harness gives every game this page's slot.
7. Common terms across games. The owner: "Everyone knows what draw is but what behaviors are going to be consistent enough across games that we can actually use keywords for them?" Make the glossary two-layered in the harness: a canonical term set every YARD game shares for genre-standard behaviours (decide the list from what Four Dollars and the standard genre share: for example draw, discard, exhaust, retain, scry, block, energy, upgrade, a temporary card, damage over time, a growing attack bonus, taking more damage, dealing less damage), and per-game names that map onto them (Four Dollars' Grit is the shared attack bonus; Exposed is taking more damage). A game's tooltip shows its own name and, where it maps, the familiar behaviour in a few words; terms with no shared meaning (Hunch, the Floor, Drunk) are marked as the game's own. The canonical list and the mapping live in the harness so the next game writes only its mapping; report which Four Dollars terms map and which are its own.
8. The look: the game's style B (pulp cover, the client's skin tokens, its fonts), readable on a phone, no orange-and-black drift; one stylesheet.
9. Prove it: \`pnpm game\` green (wiki:check included), \`pnpm gfx\` green, a test that fails when any glossary term in card or relic text is left unlinked, a test that fails when process words (a list you keep, such as owner quotes, rule-history phrases, design tags) appear in player text, and screenshots of the index, the card gallery, a card page, an enemy page, a case page, the statuses page, the how-this-game-differs page and a tooltip open, at 1440 by 900 and 390 by 844, in ${ROOT}/yard/packages/client/shots/wiki/.
Commit, and report what was built, the screenshots, word counts of the manual and rules before and after, and what is left.`,
    { phase: 'Build', model: 'opus', schema: S({ built: ARR, process_found: ARR, other_wikis: ARR, shots: ARR, words: STR, left: ARR, tests: STR, commit: STR }) })

  phase('Look')
  const look = await step('wiki:look', `${HEAD}

Your task: an independent look at the new wiki, without trusting its builder. You fix nothing. Report: ${ROOT}/yard/notes/wiki-v2-look.md (commit it), shots in ${ROOT}/yard/packages/client/shots/wiki/look/.

The builder says: ${cut(build.built, 2500)}; left ${cut(build.left, 800)}.

Build the client with the real art and open the wiki in a real browser at 1440 by 900 and at 390 by 844.
1. As a player who has just started: can you see at a glance what every card does; find a card from a run by its picture; learn what a status on a card means by hovering and then by clicking through; get from an enemy to the cases it appears in and back. Time it, and name every dead end.
2. Read the rules page, the manual and twenty pages chosen across cards, enemies, relics, cases and people, as an editor: every sentence that tells process or history instead of result, every sentence longer than it needs to be, every term that should be a link and is not, every claim you doubt (check it against the game, in the text game \`pnpm play\` or the engine).
3. Every picture: present, the right one, not stretched or cut; what is missing.
4. Is the linker and glossary really generic: read the code and say what a second YARD game would have to write to get the same wiki.
Return the defects worst first with the page and what you expected.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, defects: ARR, generic: STR, commit: STR }) })

  const fix = await step('wiki:fix', `${HEAD}

Your task: fix what the look found. Notes file: ${ROOT}/yard/notes/wiki-v2.notes.md (append). Its report: ${ROOT}/yard/notes/wiki-v2-look.md. Its defects, worst first: ${cut(look.defects, 7000)}. On being generic: ${cut(look.generic, 1500)}.

Fix each at its cause, with a test where a test can hold it; then \`pnpm game\` and \`pnpm gfx\` green, fresh screenshots of the pages you changed, and commit. Last, build the client with the real art (\`YARD_ART_OUT=${ART} pnpm client:build\`) and say which commit it was built from. Report what is fixed and what is left.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, tests: STR, commit: STR }) })

  return { build, look, fix }
})
return finish({ result })
