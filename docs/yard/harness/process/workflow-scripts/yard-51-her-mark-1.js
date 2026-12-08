export const meta = {
  name: 'yard-her-mark-1',
  description: 'The first game becomes Her Mark, stage 1: the four dollars out of the game as built (the words and content, the client and its intro, the words set on pictures, the wiki), built side by side, integrated, looked at independently by play, fixed, and one build for the owner',
  phases: [
    { title: 'Build', detail: 'content and wiki; client' },
    { title: 'Integrate', detail: 'the art brought across, the trace re-recorded, loops green' },
    { title: 'Look', detail: 'an independent look by play, fixes, the build' },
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


// ---- yard-51: Her Mark, stage 1, in the worktree yard-story
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const T = `${W}/yard-story`
const V3 = `${MAIN}/docs/yard/noir/story-v3`
const ART = `${MAIN}/art-runs/yard-noir/final/B`
const OUT = `${MAIN}/art-runs/yard-noir/review/play-build-1208`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, a film noir roguelike deckbuilder (Harrow, 1931), was called Four Dollars, and its hook was a washerwoman bringing a detective four dollars. The owner called that hook wrong twice (${MAIN}/docs/yard/BRIEF.md 5.14 and 5.17, binding): "It just doesn't fit", and "when the story is updated, make cracking fixes because there's still the $4 ... now the $4 theme is baked into everything and I think it's pretty weak." The story has been rewritten and decided: the game is Her Mark. Ida Pruitt, who cannot read, brings Augie Sloane the 1921 carbon that put her daughter Dot on account to the Ragman, and the witness who signed it is Augie. Every run opens on "Start with what I signed." The documents (read them; they are the specification): ${V3}/STORY.md (the story whole), ${V3}/changes-from-v2.md (every line, picture and identifier that changes, old beside new, with its file), ${V3}/BUILD.md (the build order and each unit's files, check and what it must not touch), ${V3}/art-list.md, ${V3}/title.md and ${V3}/census.md (every place the four dollars lived). This run is BUILD.md's stage 1: the old hook out of the game as built, units S1, S2, K9, K10 and K11, with A8's ten pictures already painted (${MAIN}/yard/notes/art-topup-6.notes.md names each picture, its key, its box for set words and the manifest fields; the finals are in ${ART}).

Where: the git worktree ${T} (branch yard-story, cut from the trunk's head; run commands from its yard/ folder; pnpm is installed). The trunk is one head with the retune's two variants (loose and extra loose), the new motion (three levels) and the harness. Stages 2 to 4 of BUILD.md are not yours: do not rename the game's id (four-dollars stays in every path, manifest and ledger row for now), do not touch yard/harness or anything on yard/harness/check-files.txt, the anchor game, yard/games/delve, yard/runs, or the records the census lists as records. The story as data (yard/games/four-dollars/bible/story.ts) and the two story-test plants are being landed by another run: leave them. Another run is changing packages/sim's players (turn-search, lookahead, eval, run-policy) and will re-record the trace too: touch no file there, and expect a merge of the trace record later (say exactly which recorded items your change moved and why).

Rules: BUILD.md's section 0 binds you. Every string a player reads is the story's, word for word, counted against its budget; where the story and the build disagree, the story wins and you say where. The owner reads by eye (BRIEF 5.4): few words, and words on a picture are set in code in the measured box, never painted. An owner's detail keeps its dated comment (2026-12-08 for the new hook), in code and never in player text. Every real defect gets a regression test. Use at most 2 workers for a sim and one browser at a time; the machine is shared. Never git stash, reset, clean or rebase. Close every browser and server you start, and start or stop none on ports 4832 to 4850. Keep notes in yard/notes/her-mark-1.<your unit>.notes.md and continue from them if they exist. The repository is public: no keys or tokens in anything you write. Write plainly.`

const R = S({ built: ARR, check: STR, lines_for_integrator: ARR, departures: ARR, open: ARR, summary: STR })

const UNITS = [
  { id: 'words', task: `Your units: S1 (the words and the content) and K11 (the wiki's tag on the game's own terms), as BUILD.md sections 3 writes them, file by file. Paths: packages/content-noir/** (the story's strings, Act 1's call, captions, the walk's lines, Night Court, the lead A1-8B, Big Sal, the doorstep with the ending slot's lines as a list, the relic that becomes The Float, the card Mark that becomes Size Him Up with its id, effect and picture kept, the office thing), packages/core only where a type must change for them (the ending slot), packages/wiki/** (its strings, the tag "Only in Her Mark.", a glossary term never linking a word inside the title), and tests beside them. Add the regression test S1 names: no string a player reads, in content, the client's words or the wiki, holds "four dollars", "four bills", "$4" or "another dollar" (find the strings the way the story checks' scan does, so a new one is caught). Identifiers that carried the hook are renamed as changes-from-v2.md lists them (the relic, the office thing, the Room 9 scene) with a save migration where a saved run names one: a save made before your change must still load (prove it with a save from the trunk's head). You do not touch packages/client: list for the integrator and the client builder every identifier you renamed and every field you changed. Do not re-record the trace: the integrator does, once.` },
  { id: 'client', task: `Your units: S2 (the client's words and identifiers), K9 (the black line on every run, the intro played by version, the Esc rules) and K10 (words set on pictures), as BUILD.md section 3 writes them. Paths: packages/client/** and its tests and specs. The title everywhere a player sees it (the page's title, the title screen, the tabs, credits, the play page: Her Mark; the build's commit beside it stays), the epigraph, the black beat "Start with what I signed." on every run, the four intro panels with the new stove panel fourth (the 1921 hand in gray gloves holding out the pen) and the desk panel, the intro stored by version so a profile that saw the old intro sees the new one once (the owner's own profile is one: this is the fault the owner critic ranked first), Esc from the freeze going to the black line and the panels counting as seen only after the last one, Act 1's call on the cold open's card, the office prop (Ida's carbon on the blotter in Acts 1 and 2, its tooltip by act), Room 9's frame and its scene's new name, AGAIN, FROM THE TOP, the ending's doorstep, the relic's glyph and stand-ins. K10: one component sets words on a picture in a measured box in a hand face (the carbon's band on the desk panel, the X and WITNESS on the stove panel, A. Sloane down the witness column of panel.a1.pages with the row positions art-topup-6's notes give, the complaint's caption on the clerk panel where the build shows it), scaling with the picture at every window size and never clipped: gfx/input set-words.spec.ts at 1440x900, 1280x720 and 1024x768. The other builder is renaming content identifiers at the same time (the relic, the office thing, the Room 9 scene, the ending slot's lines becoming a list): read changes-from-v2.md for the new names and code against them; where its work is not there yet, say what you assumed. The new motion and the variant chooser are on this branch: break neither (their specs must still pass). Do not regenerate the art catalog: the integrator does.` },
]

phase('Build')
const built = await Promise.all(UNITS.map((u) => unit(() => step(`hm1:${u.id}`, `${HEAD}

One other builder is working in this same worktree right now on its own paths: write only yours, do not commit, do not edit yard/package.json or a loop's step list (list the lines you need), and run your own tests, not the whole of pnpm game.

${u.task}

Finish by running your units' checks as BUILD.md words them and reporting each line as passed, failed or not run with the reason.`, { phase: 'Build', schema: R }))))

phase('Integrate')
const done = UNITS.map((u, i) => ({ id: u.id, r: built[i] })).filter((x) => x.r)
const integ = await unit(() => step('hm1:integrate', `${HEAD}

Your task: integrate what the two builders left uncommitted, bring the pictures' tables across, and make the loops green. You commit (one commit a unit, paths named) and push the branch (git push -u origin yard-story); you do not push to yard-trunk.

The builders' reports:
${done.map((x) => `- ${x.id}: ${cut(x.r.summary, 1000)} Built: ${cut(x.r.built, 1200)} Lines asked for: ${cut(x.r.lines_for_integrator, 900)} Departures: ${cut(x.r.departures, 500)} Open: ${cut(x.r.open, 600)}`).join('\n')}
${done.length < UNITS.length ? 'A builder did not come back: ' + UNITS.filter((u, i) => !built[i]).map((u) => u.id).join(', ') + '. Do its units yourself from BUILD.md before integrating.' : ''}

1. Sort every changed path to its unit; join the two sides where they meet (renamed identifiers, the ending slot's list, the relic, the office thing).
2. The art: the first game's art tables live on this branch at yard/games/four-dollars/art (moved there from tools/art as of art top-up 5). Top-up 6's rows were made on the design branch's copy (${MAIN}/yard/tools/art: hub.ts, hubspots.ts, hub.design.json, rows.ts, scenes.ts, jobs.ts, subjects/relics.json, catalog.test.ts; ${MAIN}/yard/notes/art-topup-6.notes.md lists them). Bring them across as data so the catalog built here has the new keys (panel/intro/stove, panel/intro/desk, office/prop/blotter, relic/float) and retires the old ones with a reason, then regenerate the client's catalog (pnpm client:art with YARD_ART_OUT=${ART}) and drop the stand-ins the new pictures replace. The art check passes for four-dollars (YARD_ART_RUNS pointed at ${MAIN}/art-runs as top-up 6 did).
3. Re-record the trace once for both variants (content changed: say which items moved and that no play moved, or which did and why), re-record the frames (pnpm game:frames, both variants), the text digest's record (pnpm sim:text-digest) and the wiki's baseline if the wiki's words changed.
4. pnpm game green and inside its budget; pnpm gfx and pnpm gfx:input green with YARD_ART_OUT=${ART} on a port outside 4832 to 4850 (list each picture that changed and why: every one should be a screen that showed the old hook or shows a new picture); the story checks on content (pnpm yard check --stage T2 --game four-dollars and the others the bible's notes name) with the failures listed as they stand; yard ledger check exits 0.
5. Plants, each removed after: put "four dollars" back in one content string, one client string and one wiki string and see the regression test fail three times; make a set word overflow its box at 1024x768 and see the spec fail; load a save from the trunk's head with the old relic id and see it migrate. A plant that stays green is a missing test: add it.
6. Write yard/notes/her-mark-1.md: what landed by unit, each check line, each plant, every identifier renamed with its migration, the pictures that changed, what is open. Commit and push.`, { phase: 'Integrate', model: 'opus', schema: S({ commits: ARR, checks: ARR, plants: ARR, trace: STR, pictures_changed: ARR, loops: STR, open: ARR, summary: STR }) }))

phase('Look')
const look = integ && await unit(() => step('hm1:look', `${HEAD}

Your task: an independent look, as the owner would meet the game. You change no code. Report: ${T}/yard/notes/her-mark-1-look.md (commit it and push).

What the integrator says landed: ${cut(integ.summary, 1500)} Open: ${cut(integ.open, 600)}

Build the client with the real art (pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build), serve it on a port outside 4832 to 4850, and in a real browser at 1440x900 by mouse and at 1024x768: (a) a new profile: the title, the new-run screen, the epigraph, the freeze, the black line, the four panels, the act card, the cold open's card with Act 1's call; read every word as someone who has never seen the documents and say what you understood the game to be about after one minute; (b) a profile that saw the old intro (make one on the trunk's build or by its stored flag): the new panels play once, then never again, while the black line plays every run; Esc at each point; (c) play Act 1 to its boss on loose (the expert bot may play the fights through the session driver; you make the day choices and read every story string on the way): the office and its prop's tooltip, Night Court, the lead A1-8B, Big Sal, the Ragman's lines, the act's close; (d) lose a run and read Room 9 and the Over screen; (e) from a recorded late save or the fixtures, the ending's court and doorstep; (f) the wiki's front page, a card page, the relic The Float, the card Size Him Up, the glossary. Then search the built page's files and the wiki's for any trace of the old hook (four dollars, four bills, $4, another dollar, the old title) and list every hit. Judge, worst first: any place the old hook still shows or reads through; any word that winks; any line that needs the documents to be understood; any set word clipped, off its box, or unreadable at 1024x768; a picture that contradicts its line; anything the change broke (the variant chooser, the motion levels, a save from before, run recording). Say plainly whether the owner, who called the old hook weak, would call this one weak, and why.`, { phase: 'Look', model: 'opus', schema: S({ report: STR, understood_in_a_minute: STR, old_hook_hits: ARR, defects: ARR, verdict: STR, commit: STR }) }))

const fix = look && await unit(() => step('hm1:fix', `${HEAD}

Your task: fix what the look found, then leave the build. The look: ${cut(look.report, 2000)}; old hook hits ${cut(look.old_hook_hits, 1200)}; defects ${cut(look.defects, 4000)}; verdict ${cut(look.verdict, 600)}.

1. Fix each defect at its cause with a regression test; a defect in the story's own words is fixed in ${V3}/STORY.md's terms (say the line and why) and listed for the maintainer, not silently reworded. pnpm game, pnpm gfx and pnpm gfx:input green. Fetch and merge origin/yard-trunk (take the trunk's side under yard/games/delve, yard/runs and docs/yard/delve; if the players' run has landed and re-recorded the trace, re-record once more on the merged head and say what moved), rerun the loops, commit and push yard-story.
2. The build: in ${T}/yard run pnpm wiki:build, then YARD_ART_OUT=${ART} pnpm client:build; copy packages/client/dist/ to a new folder beside ${OUT}, write its BUILT-FROM.txt (branch, commit, date, the art folder, both variants, the three motion levels, and one line saying the game is now Her Mark and an old profile sees the new intro once), then swap it into ${OUT} with two renames so a page being played never loads half a build, keeping the replaced build in your scratch folder. The play server on port 4838 serves that folder: after the swap, fetch its index over HTTP and confirm it is the new one and that a save made on the replaced build still loads. Start or stop no server.`, { phase: 'Look', model: 'opus', schema: S({ fixed: ARR, left: ARR, story_lines_changed: ARR, loops: STR, build_folder: STR, served: STR, commit: STR }) }))

return finish({ built: Object.fromEntries(UNITS.map((u, i) => [u.id, built[i]])), integ, look, fix })
