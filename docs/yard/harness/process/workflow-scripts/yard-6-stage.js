export const meta = {
  name: 'yard-client-stage-b',
  description: 'YARD client in style B: sprite normalising and stand-in finals, the whole-picture stage, B\'s interface with the owner\'s End Turn and energy, a rain layer for raining scenes, then an independent look and fixes',
  phases: [
    { title: 'Finals', detail: 'a normalise command with tests, stand-in finals and a scene manifest', model: 'opus' },
    { title: 'Stage', detail: 'the background shown whole, figures at 40% and 82%, no mirroring, rain', model: 'opus' },
    { title: 'Skin', detail: 'skin B on every screen, the pennant and the burst', model: 'opus' },
    { title: 'Verify', detail: 'an independent play and look at 1440, 1280 and 1024', model: 'opus' },
    { title: 'Fix', detail: 'what the look found', model: 'opus' },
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
const ART = `${ROOT}/art-runs/yard-noir`
const CLIENT = `${ROOT}/yard/packages/client`
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }, NUM = { type: 'number' }

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective deckbuilder set in Harrow, 1931 (${ROOT}/yard; read yard/README.md). Its browser client (${CLIENT}; read its README.md and the parts of ${ROOT}/docs/yard/noir/ui/SPEC.md you need) plays the whole of Act 1 in a first skin, "A" (ink, paper and one spot colour), with pictures drawn in code. The owner has since chosen the art: style B, a painted pulp cover, cleared out. This run makes the client show the game the way the owner approved it.

What the owner said (2026-12-03, in order; these are binding, and where code encodes one, mark it with a dated comment that quotes it):
- "I love the vibrancy of B I just wish it weren't so busy". The answer was the "cleared" treatment; shown its composed encounter screens the owner said "that's fine".
- "maybe a bit less orange--for whatever reason all of your designs are primarily orange/black. Go for authentic pupl novel cover". A probe is now matching the colours to real 1930s pulp covers, so the pictures you have are in the old, too-orange palette and the final colours are not known yet. Every colour of the skin must therefore be a token in the skin's one theme file, so a later step can set the values without touching a component.
- "if you can do the rain effects for scenes where it's raining I kinda dig it. It doesn't need to say 'The CASE' in capital letters. Like, keep the style of B we just don't want rain all the time! Occasionally is good! And I like the more stylised End Turn banner and 3/3".

The pictures to match:
- Layout and calm interface: ${ART}/style/B2/mock/battle_cleared.png, battle_cleared_office.png, battle_cleared_rooftop.png (composed by ${ART}/style/B2/scripts/compose.py, which is the interface's drawing in Pillow: read it for sizes, colours and shapes). The words "THE CASE" on the band in these are not wanted.
- The END TURN pennant, the 3/3 energy burst and the rain: ${ART}/style/B/mock/battle_act1.png, B as first shown (its compose script and interface pieces are under ${ART}/style/B/). The owner likes that pennant, that burst and that rain; the rest of that screen's interface (hatched panels, scribble texture) was the busy part and stays out.
- If ${ART}/style/B3/mock/ exists when you start, it holds newer composed screens in the corrected palette; prefer its colours and say that you did.

The maintainer's stage ruling (2026-12-03): a background is shown whole, behind the whole encounter screen, with the characters' heads at about 40% of its height and their feet at about 82%, and the hand of cards over its bottom edge. The client today crops a 1440 by 424 strip from the middle of the picture; that goes. ${ROOT}/yard/tools/art/review.py composes plates this way (detective at x 0.17 of the width, enemies at 0.62, 0.77 and 0.92). An enemy stands as tall as the detective unless the story makes it small (a rat) or big. B's light is in screen space from the upper left, so no sprite is mirrored in code: every pose is painted facing the way it is shown (the detective screen-right, enemies and bosses screen-left).

Art on disk (not in git): ${ART}/raw/B/ has 126 images of the stopped run (16 model sheets, every Act 1 character's poses, 20 backgrounds, 14 busts, 11 cards, 4 relics, 2 panels) with mattes of the transparent ones in ${ART}/matte/B/ and the catalog's list in ${ART}/catalog/B/jobs.json (\`pnpm art:catalog B\` from ${ROOT}/yard rewrites it; code in ${ROOT}/yard/tools/art). They are stand-ins: right in layout and subject, wrong in palette.

Rules:
- Shared tree. A balance run is editing ${ROOT}/yard/packages/sim, core and content numbers; an art run will edit ${ROOT}/yard/tools/art/packets.ts, scenes.ts, story.ts and subjects/. Edit only the paths your task names. Commit only your own paths: \`git add -- <paths>\` then \`git commit -m "..." -- <paths>\`. If git reports index.lock, wait a few seconds and retry. Never run git stash, reset, checkout of files, clean, rebase or push.
- Generate no images and never run codex. Do not change the rules of the game: the client shows only what the core's observation and player events say (README "screen truth").
- A test outside your paths may fail because another run is mid-change; rerun after a minute, then report it. The machine is shared and loaded: timing tests can flake, and the full client e2e takes about 25 minutes, so run the specs your change touches while you work and the full e2e once at the end, on its own port (YARD_E2E_PORT).
- To judge a screen, build it, take a screenshot and open the screenshot with the Read tool. Code is not evidence of what the screen shows.
- Keep progress in the notes file your task names (append as you go; if it exists, continue from it). Every real bug you fix gets a regression test.`

const result = await unit(async () => {
  phase('Finals')
  const finals = await step('finals', `${HEAD}

Your task: turn images into finals the client can load, by a command, and make stand-in finals from the old-palette images so the client work can be seen with pictures. Your paths: ${ROOT}/yard/tools/art/ (new files for the normalise step and its tests, plus the smallest change to catalog.ts, jobs.ts or the package scripts to hook it up; in scenes.ts only an optional \`raining\` field on a scene's type, no values), ${ART}/final/B-standin/. Notes file: ${ROOT}/yard/notes/art-finals.notes.md.

1. A command, \`pnpm art:finals <style> [--from <raw dir>] [--out <dir>]\`, with tests on its geometry (PROBE recipe 7 in ${ROOT}/docs/yard/noir/style/PROBE.md): crop each matted pose to its alpha box; scale every pose of a character by one constant taken from that character's idle so the cast keeps its relative heights (write the heights table down from the story, ${ROOT}/docs/yard/noir/bible/02-story.md and tools/art/story.ts: the detective is tall, a rat is small, Big Sal is big; an ordinary adult enemy is as tall as the detective); pad to a common canvas per character with the feet on one baseline and the same horizontal anchor in every pose, so a pose swap does not jump; never flip an image. Busts and relics: crop and centre on a square. Cards, backgrounds and panels: the catalog's size, no crop that loses the subject. Output flat file names exactly as ${CLIENT}/scripts/sync-art.ts and the client's catalog expect (read both), WebP where it holds the picture, PNG kept for a sprite if WebP damages the alpha edge (open both and look).
2. A manifest the client can read, written by the same command into the output folder: for each character its height in stage units and its baseline and anchor; for each background key whether it is a raining scene (\`raining\`, from the scene's optional field, false when absent). The art run will set which scenes rain; you only carry the field.
3. Run it on the stopped run's images into ${ART}/final/B-standin/. For the stand-ins only, mark one outdoor night background as raining through a test-only override file in the output folder (not in scenes.ts), so the client's rain can be seen. Open a contact sheet of each character's poses on one baseline over one background and look: report any pose that jumps, floats or is cut.
4. Run the tools' tests and \`pnpm typecheck\`. Commit your tracked paths.

Return what the command writes (names, sizes, the manifest's shape), the heights table, bytes per kind, what is missing from the stand-ins that Act 1 needs, and anything the catalog and the client disagree about.`,
    { phase: 'Finals', model: 'opus', schema: S({ command: STR, out_dir: STR, manifest_shape: STR, heights: ARR, bytes: STR, missing: ARR, disagreements: ARR, commit: STR }) })

  phase('Stage')
  const stage = await step('stage', `${HEAD}

Your task: the stage. Your paths: ${CLIENT}/** (not src/shared/theme/skin-*.ts beyond what the stage needs; the next step owns the skin). Notes file: ${ROOT}/yard/notes/client-stage-b.notes.md.

The finals step reports: ${JSON.stringify(finals).slice(0, 5000)}

1. Art source. \`pnpm client:art\` (scripts/sync-art.ts) takes the skin and the finals folder (YARD_ART_OUT exists; default it to ${ART}/final/B/ and fall back to ${ART}/final/B-standin/ when the first is missing or empty, saying in status.json which was used), copies the manifest, and never marks a real image for mirroring. Remove the mirror path for real art from the resolver and the stage; a stand-in that faces the wrong way is drawn in code, not flipped. Keep the code-drawn fallback for every key with no file, so a fresh clone still runs.
2. The whole-picture stage in the encounter screen at 1440 by 900, 1280 by 720 and 1024 by 768: the background fills the screen behind everything, heads at about 40% of its height and feet at about 82%, the detective at the left, up to six enemies spread across the right (the review tool's three slots are for one to three; work out and write down the slots for four to six so no two overlap by more than a fifth and every one keeps its intent and plate), the hand over the bottom edge. Heights and anchors come from the manifest. The interface now sits on a picture, so everything that was drawn on a flat ground needs a backing that keeps it readable; measure text contrast against the worst background (WCAG, as the skin's tests already do for skin A) and fix what fails. Every existing layout test and e2e check must hold or be changed for a stated reason.
3. Rain. A layer of moving rain in front of the background and behind the interface, drawn by the stage's renderer for a background whose manifest says \`raining\`: slanted streaks that catch the light, a few splashes on the floor line, nothing over the cards' text. It honours reduced motion (a still frame) and the no-WebGL path, costs under 2 ms a frame with six enemies on this machine (measure), and has a sound bed only if the audio tool already has one. Mark it with the owner's dated words.
4. Poses. The catalog's pose names and the client's must agree (the earlier art run noted a boss's attack poses are named attack1 and attack2); list every pose the client asks for that the catalog does not make, and the reverse.
5. Look at every encounter kind with the stand-in pictures at the three sizes: a normal case, six rats, an elite, the boss, the guided cellar, a raining scene. Compare side by side with the composed screens named above. Then run typecheck, the unit tests, the build and the full e2e.

Commit your tracked paths. Return what you built, what departs from the composed screens and why, measured numbers (frame time, contrast), and what the skin step must know.`,
    { phase: 'Stage', model: 'opus', schema: S({ built: ARR, departures: ARR, measurements: STR, pose_mismatches: ARR, for_the_skin: ARR, tests: STR, shots: ARR, commit: STR }) })

  phase('Skin')
  const skin = await step('skin', `${HEAD}

Your task: skin B on every screen. Your paths: ${CLIENT}/**. Notes file: ${ROOT}/yard/notes/client-skin-b.notes.md.

The stage step reports: ${JSON.stringify(stage).slice(0, 5000)}

1. A second skin beside skin A, chosen by one binding (and by a URL or settings switch so both can be compared), with skin B the default. Its tokens come from the composed screens' interface (compose.py): a deep panel colour, cream card paper, a red, a yellow, the text colours on each, with the literal-colour lint still passing and the contrast tests extended to B. Flat panels and plates, no hatching, no scribble texture, no paper grain on panels. Keep one file of values so the palette can be reset later without touching components, and write a test that fails if a component reads a colour that is not a token.
2. The owner's two exceptions, drawn in code (SVG or canvas, no image files) after B as first shown: the END TURN control as a slanted pennant with a painted texture, in all its states (END TURN, CLOSE THE CASE, the armed "this kills you" state, disabled, pressed, focused by keyboard), and the energy counter as outlined numerals in a textured starburst (it must still read as a number at 1024 and for a screen reader). Mark both with the owner's dated words. They take their colours from tokens.
3. The case band carries no title words: the row of steps stands alone. (The composed screens' "THE CASE" is not to be built; the owner: "It doesn't need to say 'The CASE' in capital letters".) Add a test that the band has no such text.
4. Cards in the hand, rewards and the Fence in B's card frame (cream paper, a coloured name bar by card type, the picture window showing the middle of a wide strip as the catalog's cards are painted, the spend band and keywords as the face already has them). Every face must still pass the fit checks (e2e/faces.spec.ts) at the three sizes.
5. The run's screens (the board with its leads, rewards, Rest, Study, the Fence, the summary, Room 9, settings, the log, margin notes, the guided cellar) in the same skin. They were designed as a case file in ink and paper; keep each one's layout and reading order and restyle through tokens. Open every one at 1440 and 1024 and look. Where a screen has a background picture (district plates exist), show it by the same whole-picture rule.
6. Run typecheck, the unit tests, the build and the full e2e. Take one screenshot of every screen in both skins into ${CLIENT}/shots/skin-b/ and list them.

Commit your tracked paths. Return what you built, what you could not match and why, and the screens you are least happy with.`,
    { phase: 'Skin', model: 'opus', schema: S({ built: ARR, could_not_match: ARR, least_happy: ARR, tests: STR, shots: ARR, commit: STR }) })

  phase('Verify')
  const verify = await step('verify', `${HEAD}

Your task: check the client in skin B without trusting its builders. You change no code. Your paths: ${ROOT}/yard/VERIFY-client-b.md and ${ROOT}/yard/verify-client/ (gitignored; its driver.mjs, read-screen.js and compare.mjs are an earlier verifier's tools for driving one Chromium page and comparing the browser to the text game; reuse them).

Build with \`pnpm client:build\`, serve it, and play in Playwright Chromium by clicks, drags and keys.
1. Play one whole Regular run of Act 1 by your own choices at 1440 by 900 and compare every settled screen to the text game as the earlier verification did (${ROOT}/yard/VERIFY-client.md says how). Then a second run at 1024 by 768 up to the first elite, and the first two encounters at 1280 by 720.
2. Look, with the Read tool, at a screenshot of every kind of screen and judge it against the composed screens named above and the owner's words: is the background whole with heads near 40% and feet near 82% (measure from the page's own data), is any sprite mirrored or floating, does every text have a readable backing over the picture (measure contrast on the screenshot's pixels for the ten worst cases), is the END TURN pennant and the energy burst B's stylised drawing and legible in every state, is "THE CASE" absent, does rain show only on a raining scene and stay off the cards' text, does anything hatch or scribble, does anything from skin A leak through (a wrong colour, an ink panel).
3. First-play problems: anything a person would trip on in the first ten minutes that the new look caused (a plate hidden by a figure, an intent over a head, a target that cannot be clicked, a card name unreadable on its bar).
4. Run typecheck, the unit tests and the full e2e yourself and report the counts.

Write the report with the evidence (screenshot paths, numbers), worst first. Commit only the report.`,
    { phase: 'Verify', model: 'opus', schema: S({ report: STR, defects: ARR, first_play_problems: ARR, passed: ARR, tests: STR, commit: STR }) })

  phase('Fix')
  const fix = await step('fix', `${HEAD}

Your task: fix what the independent look found. Your paths: ${CLIENT}/**. Notes file: ${ROOT}/yard/notes/client-skin-b.notes.md.

The report is ${ROOT}/yard/VERIFY-client-b.md. Its defects: ${JSON.stringify(verify.defects).slice(0, 9000)}. First-play problems: ${JSON.stringify(verify.first_play_problems).slice(0, 4000)}.

Reproduce each before you fix it, fix the cause, add a regression test for each real bug (unit where it can be, e2e where it must be), and look at the fixed screen. Decline only with a reason a maintainer would accept, and list what you declined in the README's departures. Then run typecheck, the unit tests, the build and the full e2e. Commit your tracked paths.`,
    { phase: 'Fix', model: 'opus', schema: S({ fixed: ARR, declined: ARR, tests: STR, commit: STR }) })

  return { finals, stage, skin, verify, fix }
})
return finish({ result })
