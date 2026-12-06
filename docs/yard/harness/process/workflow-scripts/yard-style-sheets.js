export const meta = {
  name: 'yard-style-sheets',
  description: 'YARD phase 2b: probe the Codex image route, build the image wrapper, then generate four competing art style sheets',
  phases: [
    { title: 'Probe', detail: 'measure transparency, keying and reference handling; build the wrapper', model: 'opus' },
    { title: 'Styles', detail: 'one art director per direction', model: 'opus' },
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

const PROBE_SCHEMA = {
  type: 'object',
  properties: {
    wrapper: { type: 'string' },
    usage: { type: 'string' },
    transparency: { type: 'string' },
    references: { type: 'string' },
    keying: { type: 'string' },
    seconds_per_image: { type: 'number' },
    images_made: { type: 'number' },
    report: { type: 'string' },
  },
  required: ['wrapper', 'usage', 'transparency', 'references', 'keying', 'seconds_per_image', 'images_made', 'report'],
}

phase('Probe')
const probe = await unit(() => step('probe-route', `Read ${WORKER}/worker.md before anything else.

Goal: HYPERDRAFT YARD's first game, a film noir detective roguelike deckbuilder, needs a few hundred generated images in one consistent style. Before any style work, measure how the image route behaves and build the one tool every later art job will call.

Work in ${ROOT}. Read docs/yard/research/gap-codex-art-route-probe.md, then docs/yard/research/art-pipeline.md and docs/yard/research/art-lessons-local.md. Images come only from a headless Codex session on the owner's own login: \`codex local exec --skip-git-repo-check -s workspace-write -C <dir> "<prompt>" </dev/null\`. The word \`local\` is required; without it the session has no image tool. Never run codex login or logout.

1. Build the wrapper at ${ROOT}/yard/tools/art/codex_image.py (Python 3, standard library plus Pillow if present). Given a prompt, an output path, optional reference image paths and a transparency choice, it runs one Codex session that generates exactly one image, moves the PNG to the output path, and verifies from the session's rollout file under ~/.codex/sessions that the image tool was called with the references it was given. It exits non-zero when no image was made or the references did not reach the tool. Add a batch mode that takes a JSON list of jobs and runs up to N at once (default 3), skipping jobs whose output already exists. Add a matte command that removes a flat key background by border flood fill with a tolerance, then contracts the edge by one pixel, and reports foreground component count, enclosed key pixels and fringe width. Keep it small.
2. Run the probe the gap brief proposes, about 30 generations, writing images under ${ART}/probe/: real alpha from the transparency flag against a flat key colour, on a light subject and on a dark silhouette-heavy subject; and identity across separate pose calls for one character in three arms (model sheet passed by path, text description only, both), with repeats.
3. Look at the results with the Read tool and measure them with code: alpha mode, component counts, fringe, and how well the character's identity holds across poses.

Write ${ROOT}/docs/yard/noir/style/PROBE.md: what was measured, the numbers, and the recipe every later art job must follow (how to get a clean sprite, how to pass references, which key colours, what to avoid), with the wrapper's exact usage. Do not commit. Images stay under art-runs/, which git ignores.

Return the wrapper path, a usage line, what you found for transparency, for references and for keying, the measured seconds per image, how many images you made, and the report path.`, { phase: 'Probe', schema: PROBE_SCHEMA, model: 'opus' }))

if (!probe) return finish({ probe: null, styles: [] })

const STYLES = [
  { key: 'A', name: 'Ink and one lamp', desc: 'Flat black masses on cream paper, hard shadow shapes, no gradients. One spot colour per act: sodium amber, then blood red, then absinthe green. Sin City, Mignola, Darkest Dungeon.' },
  { key: 'B', name: 'Pulp cover gouache', desc: 'Painted, saturated, lurid light and visible brushwork, like a 1930s pulp magazine cover. The occult act drifts toward Weird Tales: sickly pastels and stipple.' },
  { key: 'C', name: 'Dark Deco cel', desc: 'Clean-line cel figures over backgrounds painted light-on-black with Art Deco geometry, turning Expressionist in the occult act. Period animation and Darwyn Cooke.' },
  { key: 'D', name: 'Shadow theatre', desc: 'Silhouettes with a few cream or spot-colour details, jointed like Lotte Reiniger puppets, over layered backgrounds lit through venetian blinds.' },
]

const STYLE_SCHEMA = {
  type: 'object',
  properties: {
    key: { type: 'string' },
    dir: { type: 'string' },
    mock_screen: { type: 'string' },
    contact_sheet: { type: 'string' },
    style_packet: { type: 'string' },
    images_made: { type: 'number' },
    regenerations: { type: 'number' },
    strengths: { type: 'array', items: { type: 'string' } },
    defects: { type: 'array', items: { type: 'string' } },
    animation_fit: { type: 'string' },
    consistency: { type: 'string' },
  },
  required: ['key', 'dir', 'mock_screen', 'contact_sheet', 'style_packet', 'images_made', 'regenerations', 'strengths', 'defects', 'animation_fit', 'consistency'],
}

phase('Styles')
const styles = (await parallel(STYLES.map((s) => () => step(`style:${s.key}`, `Read ${WORKER}/worker.md before anything else.

Goal: HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder whose third act turns occult. It will be fully illustrated and animated in the browser with paper-doll characters that have only a few poses. The owner will pick one art direction from four style sheets shown side by side. You are the art director for one of them, and your sheet should be the best honest case for your direction: what the shipped game would really look like, defects included.

Your direction: ${s.key}. ${s.name}. ${s.desc}

Work in ${ROOT}. Read docs/yard/noir/style/PROBE.md first and follow its recipe exactly; it was measured today. Generate every image with the wrapper it documents (${probe.wrapper}; usage: ${probe.usage}). Then skim the "Four style sheets", "Per-asset pipeline" and "Animation rig" parts of docs/yard/research/art-pipeline.md. Put everything under ${ART}/style/${s.key}/. Images stay out of git.

Make these, in this order, looking at each result with the Read tool before going on, and regenerating what fails (keep the failures in a rejected/ folder and count them):
1. A style packet, style.md: the palette as hex values, line and shading rules, the prompt block that goes on every request, and the key colour.
2. The detective's model sheet, then three separate pose sprites made with that sheet as a reference: idle, punch, and examining something with a magnifying glass. For a fair comparison all four directions draw the same person: a lean man in his forties, trench coat, fedora, loosened tie, stubble, tired eyes. The story may change who the detective is later.
3. An Act 1 enemy, a dockside hoodlum with a lead pipe: idle and attack.
4. An Act 3 enemy, a robed cultist of the city's elite, or the thing they summoned: idle. This shows whether your direction survives the turn to the occult.
5. Two card illustrations, landscape: a haymaker punch, and a glass of rye on a bar.
6. Two backgrounds, 16:9: a rain-wet alley at night, and the lodge hall where the cult meets.
7. Matte the sprites with the wrapper's matte command and record its numbers.
8. A mock battle screen at 1920x1080, composed with code (Pillow or an HTML page you screenshot): the alley background, the detective and two hoodlums standing on it, a hand of five cards along the bottom using your card illustrations inside a card frame you draw procedurally in your style, a case track across the top with the five symbols (boot, magnifying glass, lips, key, brain) drawn procedurally as icons in your style, plus health, energy and enemy intent markers. Then a second mock with the lodge hall and the Act 3 enemy. Procedural drawing is part of the test: the frame, icons and interface must look like they belong with the generated art.
9. A contact sheet PNG showing every kept asset with its name.

Judge your own sheet honestly, with numbers where you have them: does the detective stay the same person across poses; do sprites sit on both backgrounds without fringes; would three poses plus code tweens read as animation in this style; how many regenerations did it take; what would go wrong across 300 more assets.

Do not commit. Return the paths, the counts, the strengths, the defects, and your reading of animation fit and consistency.`, { phase: 'Styles', schema: STYLE_SCHEMA, model: 'opus' })))).filter(Boolean)

return finish({ probe, styles })
