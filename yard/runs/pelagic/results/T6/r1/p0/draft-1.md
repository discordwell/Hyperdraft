# T6 r1 p0 draft-1: the lime mat, built in code

Seat draft-1 of the style stage for `pelagic`, round 1, 2026-12-19. Direction A, the lime mat (LN2047).

## Result

One treatment, whole, built in code (LN2033, LN2037):

- **The code** (untracked, for the synthesis to take or leave): `yard/games/pelagic/art/look/draft-1/`. 15 files, 2072
  lines of TypeScript, importing `three` only. Three.js draws the animals, their poses, the places and the card and
  relic pictures. SVG draws the frames, marks, intents, chips, plates and controls. Canvas draws washes and composes
  the screens. `node_modules/.bin/tsc -p games/pelagic/art/look/draft-1 --noEmit` passes.
- **The model.** Codex wrote it with gpt-6.3-astra at reasoning effort xhigh (LN2036), in three rounds. The seat
  opened every render after each round and sent the faults back (LN2037).
- **The renders** (not committed): `art-runs/yard-pelagic/style/draft-1/`. They hold 50 pictures:
  - the cast: Maren, Carmine, a pack squid, a gulper and an isopod in idle, attack and hit, and each enemy family's
    leave pose; Bosun; Whisk; Old Hollis
  - six card pictures across the three depths, and two relics
  - three places
  - a parts sheet
  - two scenes: the intro's first picture and *Lights All the Way Down*
  - twelve composed screens at 2560x1440 and 1024x768, each with its figure mask: a fight in each act's place, the
    boss, the run page and the home

  `renders.json` gives each render's path from the repository's root.
- **The one command**, from `yard/`: `node games/pelagic/art/look/draft-1/render.ts`. It writes the full set in about
  32 s with headless Chromium on software GL, in the browser slot, and closes what it opens.
- **The document**: `docs/yard/pelagic/style/draft-1.md`. It holds:
  - the style paragraph, colour by role, and each place dark and light
  - how the Blue is the open sea without blue, and how the Sparks stays dark without near-black
  - the prompt blocks, written for a code model
  - the cast by silhouette, and what is 3D and what is drawn in code
  - the screens and the run page (B5.27)
  - the measures, the distance to the yard's looks and the frame time
  - the belongs list and the pose plan
  - the cost and what the tool did badly
  - the research's questions answered, and what is decided and open

## Measures

All are from the art check's own code (`pnpm yard art check`, `measure.py`, `screen.py`).

**The batch reads UNDECIDED.**
- The cast's red plus orange is 1.3%, against the references' 5.5%. Pass.
- The cast's dominant hue is rose at 6.0%, an advisory. The cast's chroma is 15.8, inside the references' 4.8 to 25.8.
- Near-black is 3.6% of the cast. Consistency passes with 0 faults.

**The screens read FAIL, but only because the references record no scene line yet.**
- All twelve screens are led by lime.
- Red plus orange runs 0.0% to 0.2%, and near-black 0.0% to 0.3%.
- The busiest place's figure band is 2.0%. The fights' figure band runs 8.2% to 12.8%.

**Every figure keeps its outline.** On the fights, the weakest figure reads a median 23.0 at its edge, with at most
2.1% of that edge under 10.

**Distance to the yard's looks** (LN2034, LN2018). The screens are led by lime 47%, green 23% and emerald 21% of their
saturated pixels.
- The nearest yard look over all screens is Last Train, at 0.71.
- Every single screen is 0.66 or more from every yard look. LN2037's bar is 0.29.

**Frame time.** The animated layer over a place drawn once takes 9.6 to 17.7 ms per frame, at 1024x768 and at
2560x1440. In round 1, redrawing the whole scene took 21 to 28 ms at 2560x1440.

**The gate** (`pnpm yard check --stage T6 --game pelagic`):
- `art.public-paths` passes, with 93 examined.
- `art.hue-spread` and `art.vibrancy-and-busyness` read nothing. `yard/games/pelagic/game.json` has no art block; the
  synthesis writes it.

## How the rounds went

1. **Round 1** built the whole treatment. Faults seen by eye:
   - Carmine was a copy of the pack squid.
   - Maren and Hollis had human faces, and the gulper wore an anglerfish's lure.
   - The isopods stood in mid-water.
   - All three acts shared one lime sand ground, and the dark act was lit like day.
   - Cards and relics were flat stickers, a second style.
   - The Heat mark read as fire, and the mana control was a text table.
   - The run page was a node graph.
   - The home and the intro were near-duplicates.
2. **Round 2** fixed all seventeen faults and added a leave pose for each enemy family (LN2044). Making the Bottom's
   silt true pale lilac then cost the pale figures their outline: about half of each edge read under 10.
3. **Round 3** fixed that:
   - The far haze behind the figures' band is a step darker; the pale silt stays in front.
   - Carmine rests on the whale's back.
   - The home's whale is limp.
   - The gang sits in a crevice.
   - The crab's front and the jet's shimmer are redrawn.

Three rounds is the limit (LN2037), and all three were used. What remains is small and is listed under Open.

Codex cannot start Chromium in its workspace sandbox, because the system refuses a socket option. The seat ran a
render bridge outside the sandbox during the rounds. The bridge ran none of Codex's node code. The seat read the
treatment's own script, `render.ts`, and then ran it. Nothing was spent outside the ChatGPT plan, and no picture
was generated.

## Late notes

Read at the start, at each append to the notes and before finishing. There were 47 rows each time, LN2047 last.

| Row | Status | How or why |
|---|---|---|
| LN2001 | taken | the title *Pelagic* on the home and the parts sheet |
| LN2002 | taken | the look is the deep sea: three depths, real animals, no craft |
| LN2003 | taken | the fight reads as a Magic table: sources in play, followers Attacking and Blocking, a hand, mana and End turn; nothing of Magic's own (document section 7) |
| LN2004 | not mine | the starter deck is T3's |
| LN2005 | not mine | pulling basic mana is T3's |
| LN2006 | not mine | the mana button is T3's |
| LN2007 | not mine | T1's research for the mana button |
| LN2008 | not mine | rewards by colour are T3's |
| LN2009 | not mine | phone play is T7's; the 1024x768 screens are laid out for 4:3 |
| LN2010 | not mine | the wiki is T7's |
| LN2011 | not mine | keywords are T3's |
| LN2012 | not mine | the wiki's tutorial is W1's |
| LN2013 | not mine | card counts are T3's |
| LN2019 | not mine | a fault in The King Below (LN2022) |
| LN2014 | not mine | the pool's bridges are T3's |
| LN2015 | not mine | events are T2's |
| LN2016 | taken | placed at T7; the top bar shows the keepsakes as the things held, never as a count |
| LN2017 | not mine | an effect's rule is T4's |
| LN2020 | not mine | a fault in The King Below (LN2022) |
| LN2018 | taken | compared with the yard's looks before taking: 0.71 over all screens, 0.66 or more on each; no flat figures on a band and no cool gradient ground |
| LN2021 | not mine | a fault in The King Below, mended on its own trunk (LN2022) |
| LN2022 | taken | LN2019, LN2020 and LN2021 listed as not mine |
| LN2023 | not mine | T1's mana brief |
| LN2024 | not mine | T1's research of the foe |
| LN2025 | not mine | T1's references, which this draft read and measured against |
| LN2026 | not mine | T1's belongs list, which this draft holds to (document section 7) |
| LN2027 | taken | Pelagic's own frame, marks for Glow, Drift and Heat, and rarity pearls; no Magic symbol, frame or colour |
| LN2028 | not mine | T3's reading of the rules |
| LN2029 | not mine | the foe's fork is T3's; the screens draw shown intents as a stand-in |
| LN2030 | not mine | T3's mana between fights |
| LN2031 | not mine | T3's reward weight |
| LN2032 | not mine | rule words in the wiki are T4's |
| LN2033 | taken | no picture generated and no binary committed; the look is code |
| LN2034 | taken | compared with T1's references (red plus orange, chroma) and the yard's looks (distance); not orange on black |
| LN2035 | not mine | the slice's look is T7's; this draft's code is shaped for it (functions handed a renderer, no global state) |
| LN2036 | taken | Codex ran as `codex exec --skip-git-repo-check -m gpt-6.3-astra -c model_reasoning_effort=xhigh`; nothing signed in or out |
| LN2037 | taken | three.js treatment; seat's brief and three rounds with faults; a render script with software GL into `art-runs/yard-pelagic/style/draft-1/`; sidecar paths from the root; measures, distance and frame time; the model named |
| LN2038 | not mine | how the slice shows the look is T7's |
| LN2039 | not mine | the wiki's popouts are T4's |
| LN2040 | taken | the code is under `yard/games/pelagic/art/look/draft-1/` |
| LN2041 | not mine | mana colours by depth are T3's; the three marks are drawn here |
| LN2042 | not mine | rule words are T3's |
| LN2043 | not mine | the count of Unknown stops is T3's |
| LN2044 | taken | a leave move for each enemy family, built and rendered (`char.<id>.leave`); the ways in and out are compositions like the two scenes, listed as left |
| LN2045 | not mine | words on screens are T7's |
| LN2046 | not mine | rule terms are T4's |
| LN2047 | taken | direction A, the lime mat; no look led by blue, cyan or azure; no craft or diver; three depths each with its own ground; the Blue and the Sparks said in the document's section 1; the cast as named |

## Decided

Each decision has its alternative and how to overrule it in the document's section 11. In short:

- Every picture is a three.js scene, cards and relics included.
- The figures take a near-white key light, and lime stays in the place's light (L58, and the tan trap).
- The Sparks' water is a muted plum, so lime leads.
- The Blue is told by the drop and the green water.
- A pack squid stands beside the gulper in the Sparks.
- There is no drawn outline on the figures; contrast and rim keep their edges.
- The place is drawn once and only the figures are redrawn each frame.
- The mana is beads in a shell cup, lower right (look-14, L61).
- The work stopped after three rounds.

## Open

- The art check fails the four scenes for want of a scene line. The screens, the outline, the vibrancy floor and the
  busyness are undecided for the same reason. The synthesis records the lines when it picks a style.
- The gate's `art.hue-spread` and `art.vibrancy-and-busyness` read nothing until the synthesis writes the art block in
  `yard/games/pelagic/game.json`.
- The hot jet's picture reads close to a small volcano.
- Maren's eyes read large and cartoon-yellow at 1024x768.
- The wide fights' figures are drawn without multisampling, so thin arms and antennae step a little.
- The cast's rose is over the references' mean plus 5 points (advisory). The rose is Maren's own colour.

## Left

- Not built: Broadbill as a figure, Auntie Glim's body, and the story's other foes.
- Not rendered as pictures: recover and defeat. Both run in code.
- Not built: LN2044's ways in and out, beyond one leaving move for each family.
- Bosun and Whisk are rendered in idle only.
