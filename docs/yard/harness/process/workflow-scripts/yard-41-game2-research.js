export const meta = {
  name: 'yard-game2-research',
  description: 'The second YARD game (a block-world deckbuilder, working id delve), stage T1: eight readers on the genre, deckbuilders that do not play like the reference, crafting and building as mechanics, siege rhythm, the look, the story sources, the owner\'s standing rulings and what the engine can carry; then one synthesis, an independent check of its claims, and the gaps filled',
  phases: [
    { title: 'Read', detail: 'eight readers, one file each' },
    { title: 'Synthesis', detail: 'research.md with every claim tagged' },
    { title: 'Check', detail: 'sampled claims re-read, gaps named and filled' },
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


// ---- yard-41: the second game (working id delve), stage T1 research, run by hand because yard new is not built yet
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const J = `${W}/yard-join`
const TR = `${W}/yard-trunk`
const OUT = `${MAIN}/docs/yard/delve/research`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD is a harness for building roguelike deckbuilders. Its first game is Four Dollars (film noir, three acts). The owner asked on 2026-12-07 for a second game (${MAIN}/docs/yard/BRIEF.md 5.16; quoted here, binding):
> I want to go ahead and make another roguelike three-act structure using the harness tools that you have. This one should play differently from both SCS and the... It shouldn't just be a basic clone but it shouldn't have the same symbol mechanic as the detective one. This one is going to be themed around Minecraft.
The maintainer's reading, which binds you: "SCS" is Slay the Spire. The second game is an original game in the block-world genre: a world of blocks to dig, things to craft, nights to survive, deeper places to reach. It takes none of Minecraft's name, creatures, characters, textures, interface look or music: that game and its neighbours are read as references, the way the first game's research read its genre, and nothing that belongs to one game is carried into ours. Its defining mechanic must make a turn's decision different from Slay the Spire's (play cards for energy against shown intents) and from Four Dollars' (a case open during the fight whose steps fill when cards carrying the matching symbol are played). The working id is delve; the title, the world and the mechanic are decided by later stages, not by you.

This is stage T1, research, of the harness's stage graph (${TR}/yard/harness/graph.ts; the design is ${TR}/docs/yard/harness/DESIGN.md). Its gate: every claim is tagged read (you read it at the source and give the source), counted (you counted it and say how), inferred (it follows from named claims) or judged (your opinion, labelled); the stage as a whole cites at least 40 references. Research informs and does not decide: end with what the findings mean for the later stages and the forks they open, each fork with what would settle it. What binds any YARD game is in ${MAIN}/docs/yard/BRIEF.md (5.4 few words and visual combat; 5.10 build bold: no cap kept only for safety, a spike in every deck, scaling from several systems that multiply, enemies that grow by act; 5.11 tune on Hard against optimal play, snowballing is the genre; 5.14 a written story with one villain and a recurring cast, cutscenes between acts, every monster its own skin, optional objectives always pay, rarity with a visual convention): read those sections before you write a recommendation.

Where: write only your own file under ${OUT}/ (make the folder if it is missing) and nothing else. Do not commit and run no git command that writes. Read code and documents only; build nothing. Web reading: fetch at most a few pages at a time; a page that refuses automated reading is skipped or reached another way (a Fandom wiki that refuses a fetch still answers its api.php with action=parse and prop=wikitext over curl); never paste long passages, summarise and cite. Put no name, project or account of the owner into any request to an outside service. The repository is public: no hostnames, addresses, keys or account names in anything you write. Write plainly: short sentences, the finding and not the story of finding it. Every file ends with two lists: its references (title, where, what it was used for) and "belongs to one game" (names, creatures, characters, looks and terms that are one game's property or signature and must not appear in ours, beside the generic word to use).`

const R = S({ file: STR, findings: ARR, means_for_later: ARR, forks: ARR, references: { type: 'number' }, belongs_to_one_game: ARR, not_reached: ARR })

const READERS = [
  { id: 'genre', file: 'genre.md', task: `Your subject: the block-world survival and crafting genre as players live it. Read about the genre's founder and at least five neighbours (side-on and top-down digging games, block builders with a story, harsher survival games in block worlds, a cave game). Find: the loop minute by minute and hour by hour (punch a tree, a first tool, a first shelter before dark, a first night, a mine, better ore, a forge, a portal to a worse place, a last boss); the moments players name years later and why (the first night, the first rare ore, a fall into lava with everything carried, a cave opening into a vast room, a base that grew); what the tiers of material mean as a ladder of power; what danger is like (dark, depth, hunger, falling, being far from home, what you carry being lost); what the day and night cycle does to pace. Then sort every element into generic to the genre (a pickaxe, a furnace, ore, a zombie as an idea) and one game's own. Say which of the genre's fantasies a card game with fights can carry and which it cannot.` },
  { id: 'deckbuilders', file: 'deckbuilders.md', task: `Your subject: roguelike deckbuilders whose turns are not Slay the Spire's. Read at least fifteen (the lane and floor games, the sacrifice games, the poker-hand game, the counter-and-companion game, the ship with positions, the dice games, the inventory-grid games, the grid tactics games, the tile-queue game, the town or tower defence deckbuilders, the dual-deck negotiation game, the purge-for-energy game, the board-loop game, and the sequel to the reference game for what it changed). For each: what the player decides in one turn, the defining mechanic in two sentences, what scales and how runs go off, how long a fight and a run take, and what reviewers and players say makes it different or samey. Build a table of the kinds of turn decision (sequence, position, timing, commitment, risk, building something that stays, managing a clock). Then say which kinds a digging, crafting and building theme makes natural, with the closest existing game for each and what that game shows about pitfalls. Do not design our mechanic; give the map.` },
  { id: 'craft', file: 'craft-build-dig.md', task: `Your subject: crafting, building and digging as mechanics in card and board games, and in small digital games built on cards. Read at least twelve: the game where cards stack on cards to make things; the card-crafting games where a card is assembled from parts; the trash-and-upgrade family of the first deckbuilder (the card that turns one treasure into a better one); the push-your-luck delve games (noise, depth, getting out); the bag builders; the mine-then-defend dome game; the tile-laying loop game; the backpack games; the official tabletop and card adaptations of block-world games (how each turned digging, crafting and building into rules, and what reviewers said worked and did not). For each: the rule in two sentences, what decision it creates, where it gets fiddly or solved. Then answer: what makes crafting a decision and not a recipe lookup; what makes a thing you built matter in a fight three turns later; how depth can be a risk dial; and which of these are close to Four Dollars' symbols-fill-steps mechanic (a recipe filled by matching symbols is that mechanic again and is ruled out: say which candidates fall to this and which do not).` },
  { id: 'siege', file: 'siege-and-space.md', task: `Your subject: fights with a place in them, and fights with a clock: prepare by day and hold by night, lanes, floors, walls, things that stay on the board. Read at least ten games (card-driven tower defences, the train with floors, grid fighters with cards, the wave-defence miners, the kingdom builders with a night attack, lane fighters). For each: what stays between turns and between fights, how the player reads the threat, how long a turn takes, what the degenerate line is (the turtle, the solved opening, the one tower) and how the game answers it, and how well a computer player handles it (published bots, community solvers, or the designers' own words). Then: what a prepare-and-hold rhythm needs to stay tense for 12 to 15 fights an act over three acts; what keeps placement readable with few words on a screen 1024 pixels wide; and what such a mechanic costs in interface and in a search bot, from the examples.` },
  { id: 'look', file: 'look.md', task: `Your subject: how a block world can look without looking like one game. Read and look at twelve or more references: block and voxel games with their own look, brick toys, dioramas and tilt-shift miniatures, papercraft and woodblock cubes, isometric pixel art, low-poly worlds, and how card games in miniature worlds frame cards, intents and health. For each: palette (name the dominant hues and how wide the spread is), light, line, how creatures are built from blocks or not, how the interface sits in the world. The owner has said of earlier work "all of your designs are primarily orange/black" (see ${MAIN}/docs/yard/BRIEF.md and the first game's art notes under ${MAIN}/docs/yard/noir): so measure hue spread in words for each reference and propose at least four directions that differ in dominant hue and in light, none of them the founder game's 16-pixel textures or its interface. Read the first game's art lessons (${MAIN}/docs/yard/BRIEF.md section 6: one image a pose, never sheets; the harness's art checks in ${TR}/docs/yard/harness/DESIGN.md section 7) and say what an image model does well and badly with blocky subjects (straight grids, repeated cubes, consistent creatures across pictures, text), from what is published and from the first game's record, and what that means for which direction can be produced at 300 to 500 pictures.` },
  { id: 'story', file: 'story-sources.md', task: `Your subject: what a block-world game's story can be made from that is not one game's lore. Read: mining folklore across countries (the knockers and their kin, the mountain spirits, the kobolds a metal is named for, the saint of miners, what miners would not say or do underground); the real language and practice of mines (shoring, the face, drifts and stopes, the canary and the lamp, firedamp, tailings, the cage, strata and what lies in which) as a source of terms only this subject has; myths of made worlds and made people (clay, golems, builders of the world, the deep as the place things were put away); frontier and homestead stories (the first winter, the claim, the company store). Then, from the owner's rulings on story in ${MAIN}/docs/yard/BRIEF.md 5.14 and the first game's second story (${MAIN}/docs/yard/noir/story-v2/STORY.md and for-the-harness.md, read for its method, not its content): what a three-act descent needs (one villain met early, a recurring cast of about eight, a reason every fight happens, pieces that read as intended in any order a run deals them, a cutscene at each seam); offer four story frames that differ in tone (one warm, one eerie, one comic, one grand), each in ten lines with its villain, and say which tones the genre's players expect. Offer, do not choose.` },
  { id: 'binding', file: 'what-binds.md', task: `Your subject, from the repository only, no web: everything already decided that binds a second YARD game. Read ${MAIN}/docs/yard/BRIEF.md in full (sections 5.1 to 5.16), the harness ledger (${TR}/yard/harness/ledger/rows.json: each row's mark, binding and whether it holds every game or the first only) and ${TR}/docs/yard/harness/DESIGN.md sections 1.5, 5.5, 6.1 to 6.7 and 7.1 to 7.5. Write: (1) every owner ruling that holds for any game, one line each with its section, sorted by what it governs (fights on screen, words, power and tuning, story, rewards, art, wiki, tools), and beside each whether a check enforces it today; (2) rulings that were about the first game only; (3) what each theme stage must hand over to pass its gate (T2 story, cast and world; T6 style; T3 mechanic; T4 mechanic in text; T5 probes; T7 the slice), in the gate's own terms; (4) which of Four Dollars' structures a second game inherits by default (three acts, the map, the hub and days off, upgrades and removal, relics, potions-like items, difficulty tiers, named tunings) and which of those are the first game's own design that the second should rethink so it is not a reskin, with your reasons; (5) the contradictions and gaps you find between rulings, each with the reading you would take.` },
  { id: 'engine', file: 'engine-costs.md', task: `Your subject, from the code only, no web: what the engine can carry for a second game and what each kind of new mechanic would cost. Read, in ${J}/yard (the newest code; read only, change nothing there): packages/core (state, actions, the step function, observe, effects, statuses, scenes, summons, the run layer), packages/mechanics (the two mechanic modules, case and drink, and how they plug in), packages/content-probe and packages/content-anchor (other packs on the same core), packages/sim (the search pilot, the bots, the evaluation), packages/protocol and packages/client (how a fight is observed and drawn; the stage; what is general and what names the first game). The planned generalising units are in ${TR}/docs/yard/harness/BUILD.md (X1 a game argument, X3 words as data, X4 the mechanic contract, X5 the client shell, M2 art from tables): read them. Write a table: for each candidate kind of mechanic (a row or grid of places where things are put and stay; structures with their own health that persist through a fight or a run; a resource gathered in a fight and spent in it or carried out; cards made or changed in the middle of a fight, and between fights; cards with a number of uses that wear out; a clock inside a fight with phases such as day and night; waves of enemies arriving on a schedule; depth as a dial the player sets before a fight), say what exists already that it can reuse, what it needs in core state, actions and observation, what it does to the search bots (branching, hidden information, evaluation), what it needs on screen, and a size (small, medium, large) with the files named. Then say which generalising units must land before stage T4 (the mechanic playable in the text game) can run for a new game, and the shortest honest path to a second pack that compiles, plays in text and passes the gameplay loop.` },
]

phase('Read')
const read = await Promise.all(READERS.map((r) => unit(() => step(`t1:${r.id}`, `${HEAD}

${r.task}

Your file: ${OUT}/${r.file}. Tag every claim as the gate requires. Return the file's path, your findings, what they mean for the later stages, the forks, your reference count, the "belongs to one game" list and what you could not reach.`, { phase: 'Read', model: 'opus', schema: R }))))

const got = READERS.map((r, i) => ({ id: r.id, file: r.file, r: read[i] })).filter((x) => x.r)

phase('Synthesis')
const synth = await unit(() => step('t1:synthesis', `${HEAD}

Your task: the stage's one document, ${OUT}/research.md, from the readers' files. Read every file under ${OUT}/ in full (the summaries below are only a map).

${got.map((x) => `- ${x.file}: ${cut(x.r.findings, 700)} Forks: ${cut(x.r.forks, 400)}`).join('\n')}
${got.length < READERS.length ? 'Readers with no result: ' + READERS.filter((r, i) => !read[i]).map((r) => r.id).join(', ') + '. Say so at the top; their subjects are gaps.' : ''}

Write: (1) twelve to twenty findings that should change what the later stages do, each with its tag and the file and reference it rests on, strongest first; (2) the space of defining mechanics as the readers mapped it: the kinds of turn decision the theme makes natural, for each the closest existing games, the pitfalls they show, what the engine would need (from engine-costs.md) and whether it is ruled out as a copy of the reference game's turn or of Four Dollars' symbols on steps; do not pick one; (3) what binds, in one page, from what-binds.md; (4) the story frames and the look directions on offer, each in three lines, with what would choose between them; (5) one merged "belongs to one game" list with the generic word beside each entry; (6) the forks left open, each with the measure or probe that would settle it and the stage that owns it; (7) every reference in one numbered list (count them; the gate needs 40 or more) and every subject a reader could not reach. Where two readers disagree, say so and say what would settle it. Write no recommendation that the files do not support.`, { phase: 'Synthesis', model: 'opus', schema: S({ file: STR, findings: ARR, mechanic_space: ARR, forks: ARR, references: { type: 'number' }, disagreements: ARR, gaps: ARR }) }))

phase('Check')
const check = synth && await unit(() => step('t1:check', `${HEAD}

Your task: an independent check of the stage's document. You did not write it. Read ${OUT}/research.md and the reader files. Report: ${OUT}/check.md.

1. The gate: is every claim in research.md tagged, does each read claim name a source that says it, are there 40 or more distinct references? Re-read the sources of at least fifteen read claims chosen from the findings that matter most and say for each: holds, overstated or wrong.
2. The "belongs to one game" list: name anything missing that a later stage could carry in by habit (a creature, a term, an interface habit, a sound), and anything listed that is in fact generic.
3. What is missing: a neighbouring game nobody read that would change a finding, a kind of mechanic the map leaves out, a ruling of the owner's that what-binds.md misread (read ${MAIN}/docs/yard/BRIEF.md 5.10, 5.11, 5.14 and 5.16 yourself), a cost in engine-costs.md that the code does not support (open the files it names in ${J}/yard).
4. For each fault, the smallest piece of further reading or correction that would close it.`, { phase: 'Check', model: 'opus', schema: S({ gate: STR, claims_checked: ARR, wrong_or_overstated: ARR, missing: ARR, gap_briefs: ARR, file: STR }) }))

const amend = check && await unit(() => step('t1:amend', `${HEAD}

Your task: close the gaps the independent check found, then make ${OUT}/research.md final. Unlike the readers you may edit any file under ${OUT}/.

The check (${OUT}/check.md, read it in full): gate ${cut(check.gate, 500)}; wrong or overstated ${cut(check.wrong_or_overstated, 2000)}; missing ${cut(check.missing, 2000)}; gap briefs ${cut(check.gap_briefs, 2500)}.

Do each gap brief: the further reading, with its claims tagged and its references added to the file it belongs to; correct each wrong or overstated claim where it stands and wherever research.md repeats it. Then recount the references and restate the gate's three lines at the top of research.md as met or not met. Say what you left open and why.`, { phase: 'Check', model: 'opus', schema: S({ closed: ARR, left: ARR, references: { type: 'number' }, gate: STR }) }))

return finish({ read: got.map((x) => ({ id: x.id, findings: x.r.findings, forks: x.r.forks, means: x.r.means_for_later })), synth, check, amend })
