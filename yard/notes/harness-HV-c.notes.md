# Harness HV-c: notes (builder C, the shell and the words)

Goal: the shell every new game is drawn by plays a game's sounds, shows its credits, and mends the asks the plan
gives C, so the owner can one-shot a game.

## Log

- 2026-12-12: started. Read worker.md, poteto SKILL.md, harness-HU.md, harness-HU-check.md, the HV plan (C's 42 rows).
- Merged origin/yard-trunk at 34dd8a378 (fast-forward: delve G5 r1's audio is in games/delve/audio).

## Shapes named first (item 1, sound)

- `GameAudio<G>` (game.ts), the table a game gives the shell:
  - `sounds: Record<id, AudioSound>`: `{ bus: "effects"|"ui", variants, ms, level, draw(ctx, variant) }`, drawn in the
    page by the game's own synth (delve's PATCHES as they are, one line each), levelled in the page as the shared
    renderer levels them (bus peak less level, or the momentary ceiling under it).
  - `beds: Record<id, AudioBed>`: `{ files: url[] }` (a built track, first the browser plays) or `{ seconds, draw(ctx) }`.
  - `mix: AudioMix` `{ busPeak: {effects, ui}, momentaryUnderPeak, truePeak, gain?, crossfadeMs? }`; absent parts: the
    first game's mix.
  - `event?(e)`: the sound an engine event plays by its own values (delve `soundOf` as is). Asked first for an event's cue.
  - `beat?(b)`: the sound a beat plays (delve `beatSound` as is); asked for each beat of a cue whose event named none.
  - `at?(obs)`: `{ act, boss }` where the run stands; `bed(page, at)`: delve `bedFor` as is.
- The old `AudioTable` `{ beds by page, sound(beat) }` stays exported (delve's client imports it and must typecheck),
  as a shape the shell cannot play; the heard check names it. Deleted once delve's client moves.
- Settings gain `sound` (on/off), `music` and `effects` (0..1), with tooltips; shown when the game has a table.
- Test seam: `window.__yard.audio` (`AudioProbe`: context state, bed, what was asked and what became of it).
- Set aside: ducking under hits, voice stealing by rank, ambience as a second bed layer, iOS mute switch session.
- Item 1 (sound) and item 2 (credits) built, commit cce8a0d78 (pushed). Theories before each run:
  - shell audio test: expected the fixture's hit by its event, a drawn card by its beat, beds by page; first run failed
    one case: my fixture's "boss" rule read `hits`, which Hard does not raise (it raises health). Mine, mended.
  - audio.heard on stub-frame: expected pass with beats voiced; read pass, 31 steps voiced (3 by a beat), 39 pages.
    On the deaf-shell plant: expected cue-unheard and bed-unlaid; read both. Right.
  - gfx:input audio.spec.ts on stub-frame (port 5310): expected context none before a click, running after, an event
    sound played, the bed playing as wanted, sound off logs "off". Read: 1 passed (4.7 s). Right.
  - The level test: the page's levelling equals renderPatch sample for sample (< 1e-6) on two shared patches. Right.
  - The shell may not import packages/client (no-game.test.ts): the level test moved to harness/test.
  - pnpm typecheck: 38 projects clean (delve's client keeps the first AudioTable shape, still exported).
- T7-band-under-feet: f7384e48c (screen.py band_split; the band fault names both parts; T6.draft.md furniture line).
- Batch of shell asks: 95176e649 (dress tips, hard line, drawer inert, focus quietly, map key order/legend/down/marks/
  plot tip, rarity room, title align, keyword NBSP, caption wrap, tips parser). React's reserved `key` prop: the map's
  legend switch is `legend`, found by its test.
- Next: G2-won-reload, G2-names-art, G2-device-flags, the protocol words asks, A1-map-module-pay, A1-says-unclaimed,
  T5-status-count, T7-last-blow-hold, T7-narrow-fit, T7-tip-clear, T7-step-clump.
- b9bf1817b protocol words (relic, healthLost, hit once, toldBy, unknownHolds, ahead, harderMark).
- 844706bb2 A1-map-module-pay (stopPay with modules).
- 9b34c446f A1-says-unclaimed. Theory before: the fixture's rest and shop would be unclaimed. Wrong: the one unclaimed
  control was the hand choice (exhaust / on top) on fight-choice; mended in the template with a `leaves` claim.
- a34a022bf statusCounts (none/adds). One protocol run read 1 failed of 277; alone, twice, 277 of 277: load.
- 16bd7029f won reload; dfadb46ca device flags; e0a898fec + f8b411d33 last blow hold (first commit went in with 9 red
  fall-cut tests: my && chain did not stop on grep; mended at once: the hold gives way to a going, off held).
- Next: T7-narrow-fit, T7-tip-clear, T7-step-clump, G2-names-art, then the finish (merge trunk, suites, gfx, report).
- 726b9ec18: pnpm game read 3 red steps: T6's page length (mine), delve's probe test pinning the old hit line (made the
  mend a word, hitOnce), intake's W1 list (B5.26-licence now held by its check: a line for the checker).
- 71a0a705a: screen.clipping failed the fixture's title-settings frames (the settings longer with sound and credits):
  a drawer now scrolls under its title with ScrollMore. gfx green, gfx:input 53 of 53 after; delve client 554 + 1.
- Report written: yard/notes/harness-HV-c.md.
