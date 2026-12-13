# A1 r1 p0: unit-5-words

Stage A1 of `delve`, round 1, unit "words" of the architect's plan (unit 5). Lane: `yard-trunk-lanes/gameplay`, head
28b40f2dc, all changes uncommitted. Paths below are from the lane's `yard/` folder.

## What was done

**The chassis's words in delve's words** (`games/delve/content/words.ts`):

| Row | Word | Value |
|---|---|---|
| LN38 | `hesitates` | "loses its next move" |
| LN40 | `health` | "health" |
| LN40 | `foeNumbers` | "twins" |
| LN40 | `notesOnIntent` | true |
| LN40 | `storyStarts` | "halfway through the first act" |
| LN120 | `hits` | "reached" |
| LN120 | `statusEnds` | "ends" |
| LN122 | `opening` | "Take one before they reach your door:" |

- `storyStarts` is read off the run unit's map. `content/map.ts` plays the first act's first scene (`a1.mid`) on the
  middle row of its six. No row above it has a scene, because the act's call is the intro's last picture.
- `opening` follows the intro's last screen, where the king's things come down toward your door. The first fight is at
  that door.

What the screen and the narration say now (old words, then new; `old-vs-new.txt` in my scratch folder):

- "Starving Wolf 1: you take 7: 6 into Guard, 1 off your HP." becomes "Starving Wolf hits for 7: 6 into Guard, and you
  take 1."
- "Lake Eel 1 has no Ravenous." becomes "Lake Eel's Ravenous ends."
- "Lake Eel 1: HP 40/40, ...; intends Hesitate" becomes "Lake Eel: health 40/40, ...; loses its next move".
- The Rise note now prints from the turn a wolf's intent names Howl.

**T7-variant-titles** (answered): `variants/as-decided.ts` is now titled "Standard", with "The game with nothing
changed." `variants/ring-and-a-half.ts` is now "Louder Spikes", with "A spike makes one and a half noise wherever it
would make one." The variants' names and `?variant=` are unchanged.

**Tests:**

- `games/delve/test/words.test.ts` has 10 tests, all green:
  - a hit Guard stops in part;
  - a Ravenous that ends;
  - a lost move on a foe's row;
  - "Health" and "health", never "HP";
  - a lone foe with no number, twins numbered;
  - a status note shown from the intent;
  - `noStoryYet`, held to the map's first act-1 scene row;
  - the opening line;
  - no variant titled by a fork arm of `bible/forks.json`, with the old titles as its break.
- Each case fails under the old words.
- `test/probes-r2.test.ts` pinned "off your HP". It now reads the reached form and is green.
- `test/probes-r3.test.ts:176` now expects a hit on a foe in the reached form ("is hit for 16 and it takes 16"). That
  test is red for another unit's reason, given below.

**Asks filed to the harness** (`run/asks.jsonl`), each a gap my words show and none blocking:

- `A1-foe-hit-words`: under `hits: "reached"`, a hit on a foe that nothing stops reads "Starving Wolf 1 is hit for 5
  and it takes 5.", where a person says "Starving Wolf 1 takes 5."
- `A1-forecast-words`: the text game's forecast ends "After it: HP 52/70; foes Starving Wolf 1 16/16". It says "HP"
  and numbers every foe, whatever the game's words say.
- `A1-story-command`: delve's story is map scenes and act panels. So `story` keeps saying "No story yet: it starts
  halfway through the first act." after that scene has played.
- `A1-text-intro`: the text game prints no intro, so "they" in the opening line has nothing to point to there. It does
  in the shell.

## Gates and suites (run on the shared lane, mid-stage)

- `engine.player-text-words` passes and examines 252 strings.
- `mechanic.contract` fails: "the forecast of '3@0,11@1,2@2' holds the fire {at:-1,...}". That is the course unit's
  `endTurn.forecast` work in progress (LN38), and none of my paths.
- The delve fast suite has 36 failures. None reads a word I changed. They come from:
  - the run's first choice and map (unit 6: the run now opens on a reward, so fixed-seed tests find no fight);
  - the one-raise forge and its card names (unit 3);
  - the act count 130 against 120 (unit 4);
  - `rules.json` (unit 7);
  - `examples.test.ts`.
- On my last run, `probes-r2.test.ts` F4 ("a spike's words say a ring is noise") went red. The course unit's card words
  now end on "Width 1.", so the ring sentence is no longer last (T7-width-opening, unit 3). My hit test in that file
  stays green.
- `tsc` on delve shows errors only in `examples/noise.ts` and `examples/spikes.ts`, which are the example units'.
- The client suite is red, read only: the art manifest missing from the lane (A1-page-art), and the first choice's
  fallout in `beats.test.tsx` and `engine.test.tsx`. No failure comes from words, so no ask to graphics.

## What is open

- `test/probes-r3.test.ts`' forecast test is red. Its dev seed 1000290 no longer opens on a fight, because the run
  opens on the first choice. Whoever re-seats it (unit 6 or the integrator) keeps line 176's reached form.

## What is not done

- The words on the shell's screens (the opening title on the reward page, a variant's mark) are the graphics lane's to
  draw (LN123, G4).
