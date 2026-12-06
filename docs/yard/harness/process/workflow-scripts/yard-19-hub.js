export const meta = {
  name: 'yard-office-and-city',
  description: 'YARD Four Dollars: an introduction to the run, and between cases Augie\'s office with a painted city map of Harrow: districts with character where the day\'s leads are found, buildings for Study, Rest and the Fence, a real shop scene, a card before each case and transitions between screens. Designed first, then painted and built side by side, joined, looked at by a first-time player, and fixed',
  phases: [
    { title: 'Design', detail: 'the office, the map, the districts, the buildings, the shop, the intro, the transitions', model: 'opus' },
    { title: 'Make', detail: 'the art and the screens, side by side, then joined', model: 'opus' },
    { title: 'Look', detail: 'a first-time player from the title to the second day, then the fixes', model: 'opus' },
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
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hub'
const MAIN = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const ACTS = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-acts'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const ART_FROZEN = `${MAIN}/art-runs/yard-noir/final/B-frozen-hub`
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }
const cut = (v, n) => (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, n)
const DESIGN = `${ROOT}/docs/yard/noir/bible/hub/office-and-city.md`

const GOAL = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: Four Dollars is HYPERDRAFT YARD's film noir detective roguelike deckbuilder (Harrow, 1931; three acts), fully illustrated in style B "pulp" (authentic pulp-cover gouache, made less busy, not mostly orange and black; rain only where it rains). The owner played it for the first time on 2026-12-06 and said (binding):
"The game needs an intro and when you're going between cases ... The whole point is that you go back to your office between cases and then you see a map of the city. There are options like different areas. You can draw a city map and it's like, 'Oh you go down to the docks,' and then it'll show you what is happening there. Or you could go down to Uptown or Merchant's District. The town should have some character. But then you can click on specific buildings for the upgrade, rest, and shop options. And then a shop screen obviously."
And before that: "it needs some transition and it needs an introduction. The player needs to understand, especially when you're thrust into the middle of a case and it's like, 'What the fuck is this shit?' I almost like that idea." Then (binding): "each case needs to have some text. No, there needs to be a story transition as to why we're going from these scenarios to each other so you get to figure that out. Does each scenario open up two leads specifically? Are those leads randomly generated? Is it something where each scenario has a 'how' and then the 'what' is random? ... the 'how' being the thing where it's like, 'Oh you saved the maid from the rats and now she taught now. Now the dame opens her lips and she says,' and then the 'what' is well, something that makes sense leading to whatever the next possible options are."
How leads work today (rules 114 to 122, 147, 149, 185): three leads on the board on day 2, then one new lead each day from day 3 to 10, drawn at random from the act's pool (a street lead when the pool is spent or the drawn case is already on the board); follow-up leads that a case names join when it closes; the midpoint on day 4; two elite leads on rolled days; the board holds four. A lead's text is a standalone rumour, so nothing in the story says why the next case follows this one. Their earlier standing direction still binds: few words on screen, read by eye, symbols and pictures over sentences (docs/yard/BRIEF.md 5.4); player text states only the result, precise and concise; nothing counts turns.

Today, between cases the client shows a "board" screen (packages/client/src/run/Board.tsx, Calendar.tsx, LeadCard.tsx; Study.tsx, Rest.tsx, Fence.tsx, Reward.tsx, IntroCard.tsx, ActCard.tsx; the run screens were redrawn by eye in yard/notes/screen-r4.notes.md): lead cards in a row, a calendar strip, three day-off tiles. A run opens on a black band reading "HARROW, 1931 · DAY 1" and the case's name, then the fight. The rules of a day do not change: a day is one lead followed or one day off (Rest, Study, the Fence; rules 107 to 120 and ruling 22 in docs/yard/noir/bible/01-mechanics.md); this is how the same choices are presented.

The world: docs/yard/noir/bible/02-story.md section 3 (Harrow's five districts: the Flats, the Narrows with the docks and Pier Nine and the morgue, Lantern Row, the Cut, Crown Hill; acts 1 to 3 move up the city), section 5 (the three cases), 7 (the recurring cast: Ida Pruitt, Dot, Old Tuesday, Strand, Rosa Quill at the Gilded Bell who is the Fence's counter, Doc Hennessy at the morgue who is the Rest screen, Benny Lusk, Mayor Hale), 8 (the leads of every act) and 12 (Room 9); the cases as built in yard/packages/content-noir/src/act1, act2, act3 (each case has a place; leads have hooks in act*/hooks.ts). The art set is ${MAIN}/art-runs/yard-noir/final/B (manifest.json: district plates bg/district/*, act plates, case plates, people, busts, panels).`

const result = await unit(async () => {
  phase('Design')
  const design = await step('hub:design', `${GOAL}

Your task: the design, as one document a painter and a builder can each work from alone. You change no code. Write ${DESIGN} (create the folder) and commit it on the branch \`yard-hub\` of the worktree ${ROOT}. Never run git stash, reset --hard, clean, rebase or push.

Decide and write down, with a sketch (ASCII or SVG in the folder) of each screen at 1440 by 900:
1. The flow of a run between fights: the run's opening (a short sequence of painted panels with at most a line each, then the cold open: keep the owner's half-liked shock of landing in a case, framed so the player knows who, where and why), the office as the home between cases (Augie's office in the Flats: what is in it and what each thing does; the city map on his wall or desk as the way out; the calendar; the deck; the case file of leads), the map, a district, a lead chosen, the card before a case, the fight, the case closed and its reward, back to the office; the days off as places on the map; the act's end and the next act's office; the run's end. Every transition: what moves, how long, what can be skipped.
2. The city map: one painted map of Harrow with the five districts and their landmarks (the Kessler Viaduct, Pier Nine and the cranes, the Gilded Bell's sign, the Crown Line trench, City Hall's clock tower, the Athenaeum), each district with a character a player reads at a glance; where the day's leads show (a pin, the district lit, a figure) with their hint symbol, days left, pay and an elite's red pencil, as the board shows them today; how the map changes by act (districts that open, weather, the Hill lit in Act 3). Clicking a district shows "what is happening there": the district's own picture with the leads in it as people or places, each with its hook, the full lead text one click away. The owner's examples name "the docks", "Uptown", a "Merchant's District": map them onto the bible's districts (or add a district if the story needs one, saying why).
3. The buildings for the days off, as places on the map the player clicks: Study (where Augie reads up: his office desk, the public library, or the Athenaeum's reading room by act), Rest (Doc's morgue, or Augie's own bed), the Fence (Rosa's bar at the Gilded Bell, or a pawnshop in Act 1 before the Bell is met). Each opens its own scene. The shop is a real place: the counter, the person behind it, the wares laid out as cards and relics with prices, a removal service named in the world.
4. The card before each case: the place's picture, the case's name, one or two lines of story (who sent you, what you know), and what you are there to do as the case's steps in symbols; then the cut into the fight. For the cold open, the same card is the end of the intro.
5. First-time teaching: the first time a player meets each new thing (a step, spending a card, a wave's tell, passing by fighting, a pending choice), one short line, once, never again; and what a returning player sees.
6. The data each screen needs and where it comes from (which already exists in the observation and content, and what is new: for example a district for every lead and case, building hotspots on the map, the act's map state), and what changes for the text game and the simulated players (nothing in the rules).
7. The art list: every new picture with its key and a painter's sentence in style B (the map at its size, the office, district views where the existing district plates do not serve, the buildings' scenes, the shop, the intro panels, any figures), the hotspot polygons the map and the office need (as the manifest's occluders and ways are written), and what can reuse existing art.
8. The story between cases, the owner's "how" and "what". Keep the rules' numbers (one new lead a day, drawn as today), and make every arrival a story beat: each case gets its own closing scene, the "how" (two to four short sentences: who opens up now and why, what Augie takes away, in that case's voice; a cracked case and a case passed by fighting may differ), and each lead gets its "what" (what it is and where, phrased to follow any how). The day's new lead is told as what the last case's how gave up; on a day off it arrives through the office or the building visited (the telephone, a note under the door, the paper, Rosa's tip, Doc's toe tag), each with its own how. Follow-ups, the midpoint and the elites have their own fixed hows. Each case also gets its opening text for the card before it (why Augie is here, from the lead he followed). Decide the data shape (for example a case's closing how lines, a lead's what lines, the office's hows), how a how and a what join into one passage that reads as written, and the rules that keep it coherent (a what never contradicts what the run has shown; the flags a run has set can choose between variants). Write the full set for Act 1 in this document as the model and the style guide for the writers of Acts 2 and 3: precise, concise, noir, no process, the owner's "few words" on the fight screen still holding (this text lives on the office, the card before a case and the case's close, not over the fight).
9. Words: the screens' word targets (the owner's "few words"), and the copy itself for the intro panels' lines and each act's office state.
Check the design against the owner's sentences one by one and say how each is met.`,
    { phase: 'Design', model: 'opus', schema: S({ file: STR, flow: ARR, art: ARR, data: ARR, open: ARR, commit: STR }) })

  phase('Make')
  const [art, screens, story] = await parallel([
    () => step('hub:art', `${GOAL}

Your task: paint what the design asks. The design: ${design.file} (read it all; its art list: ${cut(design.art, 3000)}).

Work in the main worktree ${MAIN} (branch hyperdraft-yard-design-64a80661). Paths you own: \`yard/tools/art/**\`, \`docs/yard/noir/style/packet-B.md\` (tables only), \`art-runs/yard-noir/**\` except the \`final/B-frozen-*\` folders and \`review/\` (never touch those), and your notes file \`yard/notes/art-hub.notes.md\` (append; continue from it if it exists). Read-only: \`yard/packages\` and every other worktree. Never run git stash, reset --hard, clean, rebase or push; commit tool, doc and note changes locally. Read \`yard/notes/art-topup-2.notes.md\`, \`art-topup-3.notes.md\` and \`art-acts.notes.md\` first: run this batch exactly as those were (the pipeline, painting ahead of the client with the art tool's own rows, the looks). The map is the centrepiece: paint it at the size the design gives, legible as a map at a glance and as a pulp painting up close, with each district's character; measure and write its hotspot polygons and the office's into the manifest and check them drawn back over the pictures. Look at every picture alone and in place (the map with pins drawn over it, the office with Augie in it, the shop with its counter and wares, the intro panels in sequence), redo what fails with the reason, measure the hue spread against the set, run \`pnpm art:catalog B\`, \`pnpm art:finals B\`, the art tool's tests and contact sheets. Last, copy final/B whole to ${ART_FROZEN} (remove an older copy at that path first).

Image generation only through \`python3 yard/tools/art/codex_image.py\` (the owner's own Codex login), \`batch -j 3\`, one batch at a time. Never run \`codex login\` or \`codex logout\`, bare \`sr\`, \`sr setup/login/switch\`, never restart the subrouter, and do not run \`pulp_briefs.py --write\`. Put nothing about the owner or this project in any request to an outside service beyond the picture briefs. If the image route fails, diagnose and retry, and report exactly what failed; use no other image service. Report each picture delivered or not (why), the keys and manifest fields the screens need, where the sheets are, tests and commits.`,
      { phase: 'Make', model: 'opus', schema: S({ delivered: ARR, not_delivered: ARR, screen_needs: ARR, looks: ARR, tests: STR, commit: STR }) }),
    () => step('hub:screens', `${GOAL}

Your task: build the screens the design describes. The design: ${design.file} (read it all; the data it needs: ${cut(design.data, 2500)}). Notes file: ${ROOT}/yard/notes/hub-screens.notes.md (append; continue from it if it exists).

Where: the git worktree ${ROOT} (branch \`yard-hub\`, from \`yard-acts\`, all three acts; a sparse checkout of \`yard\` and \`docs/yard\`, pnpm installed; run from its \`yard/\`). Other runs work in other worktrees (${ACTS} is fixing the pending-choice trays in the client right now; you will merge that later): never touch them or ${MAIN}. Never run git stash, reset --hard, clean, rebase or push. Commit as you go on \`yard-hub\`. Change no rule or number of the game: the content may gain presentation data (a lead's district, a case's intro lines), and the observation may gain what the screens need (a contract change: \`pnpm game\` compiles the client against it). An art run is painting the new pictures in the main worktree at the same time: build against the art keys the design names, drawing a stand-in for each until it lands (the catalog's stand-in path), and do not wait for it.

Build: the intro sequence, the story text's places (the office's arrivals, the card before a case, the case's close: a writer is producing the text in packages/content-noir/src/story/ at the same time, in the shape the design decides; build to that shape with placeholder text and stage only your own files when you commit, never git add -A), the office, the map with its districts and pins, a district's view, the day-off buildings and their scenes, the shop scene, the card before each case, the transitions, and the first-time teaching lines, replacing the board screen and the old intro card (subtract: what a new screen replaces is deleted with its styles and tests). Keyboard and touch work everywhere, at 1024 by 768 and up. Words within the design's targets. Then the graphics loop: \`pnpm game:frames\` and its tag vocabulary extended so each new screen and each act's office and map appear (screen:office, screen:map, screen:district, screen:shop and so on), \`pnpm gfx\` drawing and checking them, \`pnpm gfx:input\` covering a click through office, map, district, lead and back. Finish with \`pnpm game\`, \`pnpm gfx\` and \`pnpm gfx:input\` green (art: \`YARD_ART_OUT=${MAIN}/art-runs/yard-noir/final/B-frozen-acts\` until the new set exists), and commit. Report what was built, the stand-ins still in place, and what is left.`,
      { phase: 'Make', model: 'opus', schema: S({ built: ARR, standins: ARR, left: ARR, tests: STR, commit: STR }) }),
    () => step('hub:story', `${GOAL}

Your task: write the story between cases for all three acts, as the design's section on it specifies, in the data shape it decides. The design: ${design.file} (its Act 1 text is the model and style guide). Notes file: ${ROOT}/yard/notes/hub-story.notes.md (append; continue from it if it exists).

Where: the git worktree ${ROOT} (branch \`yard-hub\`; run from \`yard/\`). Another agent is building the screens in this same worktree at the same time: you write only new files under packages/content-noir/src/story/ (and their tests), never anything else, and you stage only your own files when you commit (\`git add <your paths>\`, never \`git add -A\` or \`.\`). Never run git stash, reset --hard, clean, rebase or push.

Write every case's opening text and closing hows (cracked and passed where they differ), every lead's what, the office's and each day-off building's hows, and the fixed hows of follow-ups, midpoints and elites, for Acts 1, 2 and 3, from the cases as built (packages/content-noir/src/act1, act2, act3), their leads and hooks, and the story bible (docs/yard/noir/bible/02-story.md and acts/run-whole.md: the black book's path, Dot's arc, the foreshadowing plants, which must stay planted). Test what you can: every case and lead has its text; a passage built from any how and any what that can follow it reads as one passage (write a small generator and read a few hundred of them yourself, fixing the joins); no text names a person or place the run has not met or contradicts a flag. Then \`pnpm game\` green and commit. Report the counts, ten sample passages, and what is left.`,
      { phase: 'Make', model: 'opus', schema: S({ written: STR, samples: ARR, left: ARR, tests: STR, commit: STR }) }),
  ])
  if (!screens) stop('hub:screens', 'the screens did not come back')

  const join = await step('hub:join', `${GOAL}

Your task: join the art and the screens, and bring in the other client work. Notes file: ${ROOT}/yard/notes/hub-join.notes.md. Work in ${ROOT} (branch \`yard-hub\`; run from \`yard/\`); never run git stash, reset --hard, clean, rebase or push.

The screens: ${cut(screens.built, 2000)}; stand-ins ${cut(screens.standins, 1200)}. The story between cases: ${story ? cut(story.written, 1200) + '; left ' + cut(story.left, 600) : 'the writer did not come back: show what text exists and list what is missing'}. Wire the story text into the office, the card before a case and the case's close as the design says. The art: ${art ? `${cut(art.screen_needs, 2500)}; not painted ${cut(art.not_delivered, 800)}` : 'the art run did not come back: keep the stand-ins and list them'}.
1. \`git merge hyperdraft-yard-design-64a80661\` (the art tool's rows) and \`git merge yard-acts\` (the pending-choice tray fix, if committed there); resolve conflicts keeping both intents.
2. Every stand-in replaced by its painted picture where one exists; hotspots read from the manifest; build and test with \`YARD_ART_OUT=${ART_FROZEN}\` (or B-frozen-acts if that folder does not exist).
3. \`pnpm game:frames\`, \`pnpm gfx\`, \`pnpm gfx:input\` green; look at every new screen's pictures yourself at 1440 by 900 and 1024 by 768 against the design and fix what reads badly.
Commit and report.`,
    { phase: 'Make', model: 'opus', schema: S({ done: ARR, left: ARR, tests: STR, commit: STR }) })

  phase('Look')
  const look = await step('hub:look', `${GOAL}

Your task: an independent look, as a first-time player, without trusting the builders. You fix nothing. Report: ${ROOT}/yard/notes/hub-look.md (commit it on \`yard-hub\`), screenshots in ${ROOT}/yard/packages/client/shots/hub/look/.

What they say: ${cut(join.done, 2000)}; left ${cut([join.left, screens.left], 1200)}.

Build the client with the real art and play it in a real browser by real clicks and drags, from the title through the intro, the first case to its close, the office, the map, a district, a second lead, a day off of each kind including the shop, and the start of a third day; once at 1440 by 900 and once at 1024 by 768 by touch. (This is the one integration pass for these screens; close the browser when done.) At each screen: do you know where you are, why you are there, and what you can do; did anything make you ask "what is this"; did the transition help or get in the way; how many words; does the town have character; does anything read as unfinished or as a stand-in. Then the owner's sentences one by one: met, partly or not, with the screenshot. Return the defects worst first.`,
    { phase: 'Look', model: 'opus', schema: S({ report: STR, owner_table: ARR, defects: ARR, shots: ARR, commit: STR }) })

  const fix = await step('hub:fix', `${GOAL}

Your task: fix what the look found, then hand the owner a build. Notes file: ${ROOT}/yard/notes/hub-join.notes.md (append). The look's report: ${ROOT}/yard/notes/hub-look.md. Its defects, worst first: ${cut(look.defects, 6000)}.

Work in ${ROOT} (branch \`yard-hub\`); never run git stash, reset --hard, clean, rebase or push. Fix each at its cause with its check in \`pnpm gfx\` or \`pnpm gfx:input\` where one can hold it; art defects go to ${MAIN}/yard/notes/art-hub-asks.md with exactly what is wanted. Then \`pnpm game\`, \`pnpm gfx\`, \`pnpm gfx:input\` green; build the client with the real art (\`pnpm wiki:build && pnpm client:build\`) and copy packages/client/dist over ${MAIN}/art-runs/yard-noir/review/play-build-1204/ with \`rsync -a --delete\`, writing BUILT-FROM.txt with the commit (that folder is what the owner's local game server serves on 127.0.0.1:4832). Commit, and report what is fixed, what is left, and the build's commit.`,
    { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, build: STR, tests: STR, commit: STR }) })

  return { design, art, screens, join, look, fix }
})
return finish({ result })
