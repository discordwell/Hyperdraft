# T2 r1 p0 draft-3: the grand frame

The draft is in the gameplay lane at `docs/yard/delve/story/draft-3.md`, as
LN13 asks. LN13's rule outranks the brief's paths rule here. The draft is
not committed. Notes: `run/notes/T2-r1p0-draft-3.md`.

## The hook, the title, the villain

- **Hook.** Somebody buried the sun, and the night will not end until you
  dig it back up.
- **To a friend, in ten words.** "Somebody buried the sun, and you dig it
  back up."
- **Title.** *The Buried Sun*. The other two candidates were *Undersun* and
  *Sunlode*. A search on 2026-12-07 found no game, film or book with any of
  the three titles.
- **Villain.** Aldous Stowe, the Fell's old master digger. The long frost
  killed his wife and son thirty winters ago. He dug down to the road the sun
  walks under the world each night, and he has shut the sun in his Noon Hall
  so that no night takes anyone again. The players meet him in Act 1's second
  scene on every run: he climbs up the village well with a pail of daylight
  and takes half the village down, Wren's mother first.

## What the draft holds (LN13's ten items)

1. The hook in one sentence and in ten words. Two other hooks were weighed
   (section 1).
2. Three titles, each checked, and the pick (section 2).
3. The villain, met in Act 1, and why each boss must fall, in the lines the
   player reads before the fight (section 3). The Great Tor took Pip.
   Maren took Marl. Stowe keeps Hester and his household sleepless.
4. Ten people, each with a want, a fear and a line, and who introduces whom
   (section 4).
5. Three places at three depths, each with a ground colour, a light, what
   lives there and why it fights (section 5):
   - the Fell: blue slate under moonlight, with moss-lamps;
   - the Salt: white salt and cyan brine-glow;
   - the Noon Hall: violet gem-rock in shadowless noon.

   None is led by wood, earth or flame.
6. The run between fights (section 6). Wren digs her own tunnels down
   through each act's layer and sees only the cells next to them. The home
   is the Hanging House on the well chain: a bunk, Keld's forge and Tansy's
   counter. Nothing she carries is lost except health. A table compares
   this with Four Dollars' lead board and with Spire's map.
7. The spine and the pool for each act (pools of 15, 10 and 8, with links),
   the collectible (the pieces of the morning), the turn and its hints, and
   three sample runs (section 7).
8. The seam cutscenes, which fit the 12-word and 48-word limits, and the
   ending, whose morning is built from the pieces the run carried
   (section 8).
9. The screen list. All 15 of Spire's screens and all 17 of the founder's
   are marked ours, changed or absent, with a reason for each (section 9).
10. Every proper name, checked against the list of names that belong to one
    game, against Four Dollars' list and content, and on the web
    (section 10). The draft shares 0 nouns with Four Dollars' Act 2.

## How it was checked

- The draft was encoded as a story bible in the shape of
  `packages/lint/src/story/types.ts`: 64 scenes, 10 people and 24 facts.
  All fifteen story rules in `packages/lint/src/story` were run on it.
- The first run gave two advisory findings, and both were fixed. Act 2's
  hint count did not rise above Act 1's. One pool piece named the splinter
  without carrying it.
- Every later run gave 0 findings on all fifteen rules. That includes the
  three T2 gates: pieces-read-as-intended over 1,000 sampled runs,
  spine-must and dates-agree.
- On the collectible, 1,000 sampled routes all ended with 3 or 4 pieces,
  and there were 9 different finales.
- A mutated copy, with Marl never introduced, made the gate fail. So the
  clean result comes from checks that can fail.
- The encoding is a scratch file outside the repository, because this seat
  writes no code:
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/draft3/story.ts`.
  The scratchpad can be cleared.
- `pnpm yard check --stage T2 --game delve` was not run. It writes the
  run's verdicts, and delve has no `story.ts` yet.

## Late notes, as the file stood at the last read (13 rows)

| Row | Mark | How |
|---|---|---|
| LN1 | taken | Three acts, written as T2's part of a harness-built game. |
| LN2 | not mine | The turn of a fight is T3's. The story forces no fight rule. Its run layer is compared with Spire's map in section 6.4. |
| LN3 | not mine | The defining mechanic is T3's. The story adds no typed-list screen: the founder's parity row 4 is marked "no crafting grid". |
| LN4 | taken | The run is built on the theme's verbs. Wren digs the run layer, Keld's forge crafts, the Hanging House is built and lowered, and the whole of Act 1 is surviving the night. |
| LN5 | not mine | It is about Four Dollars' figures and belongs to the graphics lane. |
| LN6 | taken | research.md and story-sources.md were read and not repeated. The only new searches were the title and naming checks that LN13 asks for. |
| LN7 | taken | The title is chosen (section 2). Every name was checked against the list of names that belong to one game (section 10). "Warden", "Sleeper", "the Hill" and "Long Night" were replaced. |
| LN8 | taken | The story is written whole: one villain, a recurring cast and a reason for every fight. There is no colliery (0 shared nouns). The run layer is its own (section 6). Movement is down through layers, and what stays between fights is said in section 6.3. |
| LN9 | taken (the story's part) | Each place takes its ground and light from slate, salt, brine-glow, moonlight and gem-rock, not from wood, earth or flame. There is no flame in the world's light. The measuring is T6's. |
| LN10 | not mine | The mechanic drafts are T3's. The story leaves room for them: vein noise, the forge ladder, and roots-metal as the reason for the spike. |
| LN11 | not mine | It is T1's round-2 plan. |
| LN12 | taken | The hook, title and villain come first in the draft. The hook is stated in one sentence and judged on its stakes. Keys outside the bible name roles, never the title or the hook (section 2). |
| LN13 | taken | The draft covers all ten items, in the grand frame, at `docs/yard/delve/story/draft-3.md`. |

## Done

- One complete blind draft of T2 in the grand frame, in the gameplay lane.
- The draft was checked as data against all fifteen story rules and gave no
  findings.
- Every name and title was checked. Both parity tables are marked.

## Open, worst first

1. The dug-tunnel run layer is new, and the engine reader sizes it L.
   Players may read it as "a branching map with fog". T5's K1 measures
   decide this.
2. Nothing counts down between digs. If T5 finds that lingering pays
   (K18), the story has a pursuer ready: the cold coming down the well,
   around a dig, with a tell. It is not written into the draft.
3. The harness cannot read delve's story yet. Ask `T1-story-table` is
   still open, so the real gate has not run on delve.
4. A sun story pulls toward warm light on black. T6 must keep the sun and
   the splinter small and white.
5. A reader should judge whether the turn ("the sun is alive") reads as
   grand or soft. The lint only counts its hints.
