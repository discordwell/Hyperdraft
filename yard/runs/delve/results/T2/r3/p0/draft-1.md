# T2 r3 p0 draft-1: report

The story, drafted blind in the warm frame, from the owner's send-back (LN48, BRIEF 5.25). One file, in the gameplay
lane and not committed:

- `docs/yard/delve/story/draft-1.md` (it replaces round 1's draft-1, *The Quiet Seam*, at the same path).

No code, bible or manifest was changed. The synthesis writes the winner as data.

## The draft in five lines

- **Hook.** Every night an old shepherd whistles his hungry flock up out of the ground, and they eat whatever you've
  built. To a friend, in ten words: "Monsters come up every night and eat everything you build."
- **Title.** *The Night Flock* (second *Nightfold*, third *Stonefold*; all three searched, none taken).
- **Villain.** The Shepherd, met on the first night at the edge of Wren's light. His flock grazed the deep bare, even
  the lampstone that lit it, so he brings them up to graze the valley. He fights by whistling up a rank of his flock
  every turn (LN45's direction).
- **Acts.** The Fell (green and sky blue; boss the Drover, his dog, which took Pip), the Hollows (teal and cyan; boss
  the Bellwether, whose bell led the flock through Amos's house), the Fold (violet and magenta; the Shepherd).
- **End.** Wren lights the Shepherd's dead lamp with a big lampstone and plants the deep with the seed she carried, so
  the flock grazes below and stops coming up.

## How it answers the owner's words

- **The sandbox is the run** (LN48). Start with a pick and a sack of seed, a roof by dark, the first night, dig for
  better ore because the flock leaves metal and eats stone, make tools at your own bench and Keld's anvil, raise the
  house one thing an act, go deeper each act. Every fight is a night; home is always morning.
- **The tale is one line**, said once by the Shepherd: "They ate everything down there, even the stones that gave us
  light." There is no genre turn and no hints: defaults 2 and 7 are dropped, with the reason in section 11.
- **Nothing is the founder's own** (LN7). The flock eats stone, which none of the founder's creatures does; the burster
  swells in plain sight and makes a noise (D11); no torches, no villager trade, no housing rule, no bed that skips the
  night, no founder ladder. Every name is in section 10, web-checked on 2026-12-10.
- **Voxel** (LN48): the places, the house's raised things, the beasts and the ending's pasture are written to be built
  in voxels; the lights are kept cool so a voxel block world does not drift to orange on black.

## Carried from the last result, dropped, and why

| Carried | Why |
|---|---|
| Wren, Amos and Pip Brack, Keld, Tansy (new wants, fears and lines) | The owner faulted the sun tale, not the people; their roles (bread, the forge, trade, a boy taken) fit the new world, and their names are already in content and words. |
| The Fell, lampstone, bluesilver, the drystone wall, the hone, the cairn, the prop | Unfaulted names that fit a block world; lampstone is this world's torch. |
| Three places as three depths, the run down by your own tunnels, noise billed later | The run layer A1 is to build (LN28, LN46); the noise is the mechanic's (LN20, kept). |
| The house as home, raised one thing an act from four (renamed: lamp post, root cellar, workshop, landing) | LN14 (3); the base that grew is the genre's. |
| The kit's dealing rule (fixed piece plus at most three of four kinds; a boss top-up to two) | It measured well last round, and the owner's ritual (B 5.14). |
| The seam order, the heal, the 48-word cutscene budget, the screen-list marks where unchanged | B 5.14, DESIGN 6.3. |
| No flame below ground | Finding 7; the owner's orange-on-black. |

| Dropped | Why |
|---|---|
| The buried sun, the splinter, the well, the sun's road, the Hanging House on a chain, one night for the whole run | LN48: the tale goes or shrinks to a line. |
| Aldous Stowe, Maren, the Great Tor, Hester, Marl | They existed for the sun tale. |
| The Salt, the Noon Hall, the Roots, salt-iron, roots-metal | Replaced by the Hollows, the Fold, lake-iron, toothbreak. |
| The pieces of the morning | Replaced by the pasture (barley, rockmoss, briar, lampcap) and the big lampstone. |
| The genre turn and its hints | LN48: little story. |
| Pip lost until the end | He comes home at Act 1's close: a rescue that runs three acts is the "chasing down" shape the owner turned from. |

## Checked

- **The gate** (`pnpm yard check --stage T2 --game delve`) was not run: its story checks read `bible/story.ts`, which a
  draft does not write. The synthesis encodes the winner and runs it.
- **By hand, against the rules the gate runs.** Every pool piece names only people and things the spine has brought in
  by its day, or brings them in itself. Each boss's harm is on the spine before its fight (Pip at Act 1's call, by the
  Drover and by the Shepherd; Amos's house at Act 2's call). Each boss is tied to the Shepherd by a line every run
  hears. Every recurring person has a want and a line that plays; the two beasts do not speak. The cutscenes count
  32, 41, 26 and 39 words with act cards and speakers, under 48. No line states a year; ages are in the cast table
  only.
- **The collectible split** was not simulated. Its giving pieces sit at the last kit's depths, but the Fold's pool is
  one piece smaller, so the 272/728 split may move.
- **Names.** Titles and every new name searched on the web; results in section 10. Dropped on the search: glowcap
  (*Don't Starve Together*, *World of Warcraft*) and nightiron (near Nightsteel).

## Late notes (LN1 to LN56, as the file stood at my last read)

| Row | Mark | How |
|---|---|---|
| LN1 | taken | Three acts, written to be encoded as the harness's story data. |
| LN2 | not mine | The turn is T3's; the story forces no rule. |
| LN3 | taken, the story's part | Making names what is made from what, with no grid and no typed list (6.2, founder screens 4 and 5). |
| LN4 | taken | Dig, make, raise, last the night: each has a reason in the hook (section 1), a place in 5.3 and 6.2, and this world's words. |
| LN5 | not mine | Four Dollars' figures, the graphics lane's. |
| LN6 | taken | No research repeated; names checked against research.md's list. |
| LN7 | taken | Section 10 and 5.4: nothing of the founder's own. |
| LN8 | taken | No colliery noun; the run layer is Wren's own shaft (6.1, 6.4). |
| LN9 | taken in its kept part | Its box-creature and word rule is withdrawn by LN48; the lights stay cool and no place is led by wood, earth or flame (5.2, 5.3). |
| LN10 | not mine | T3's; the ladder's last jump gets its reason (toothbreak, 5.3). |
| LN11 | not mine | T1's. |
| LN12 | taken | Hook, title and villain first; neither title nor hook in any key (section 2). |
| LN13 | taken | All ten items, in sections 1 to 10; the warm frame is this seat's. |
| LN14 | taken where it still applies | Pip's thread closes on every run (Act 1's close); the house is raised one thing an act; making from what was dug; each place's dark and its light; the hook has one home (synthesis). Items (2) and (6) belonged to the sun story and the turn, both gone. |
| LN15 | not mine | The style stage's. |
| LN16 | taken, the story's part | The places differ in dominant hue (5.2); the world is cut and stacked in blocks. |
| LN17 | taken | Original block world, done through the harness. |
| LN18 | not mine | T6's. |
| LN19 | not mine | T3's drafts. |
| LN20 | not mine | T3's; the dig's reason in the world (ore is what the flock leaves) helps its payoff. |
| LN21 | not mine | No stop waits on the owner; choices are reported in section 11. |
| LN22 | not mine | The image plan is the graphics lane's; LN48 moves the figures to voxel renders. |
| LN23 | not mine | T4's forks. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's client. |
| LN26 | not mine | T4's. |
| LN27 | not mine | T5's. |
| LN28 | taken, the story's part | The run layer the story decides: Wren's own shaft, one layer an act, home at the top, bread and ore, noise billed later (6.1 to 6.3). A1 builds it. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | taken, the story's part | The intro's three pictures and lines (section 8) are what client/intro.ts will declare. |
| LN34 | taken | Lines written to WORDS.md: whole sentences a person would say; quips and sting endings cut on read-through. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's; the ending panels it asks for are written (section 8). |
| LN41 | taken, the story's part | Section 12 gives the voice page's period and trade for the synthesis to write. |
| LN42 | not mine | A2's. |
| LN43 | not mine | A2's; the story keeps a light as the dark's answer. |
| LN44 | not mine | A3's scaling. |
| LN45 | taken, the story's part | The Shepherd whistles up ranks each turn (3, 7.4); the harder way shows its pay (6.1). |
| LN46 | taken, the story's part | The run page: three ways down, the sides shut, the harder way marked with its pay (6.1). |
| LN47 | taken, the story's part | Three pictured intro screens, a picture at each act's close, no painted words (section 8). Painting is G1's. |
| LN48 | taken | The whole draft: the sandbox is the run, the tale is one line, voxel-built world and figures, nothing of the founder's own. |
| LN49 | not mine | T7's. |
| LN50 | taken, the story's part | Section 13 gives T3 this world's names for the course's terms. |
| LN51 | not mine | T3 and A3's balance. |
| LN52 | not mine | T3 and A2's first Work. |
| LN53 | not mine | T3 and A1's; the story makes lampstone this world's torch, so a light is an answer players expect (5.1). |
| LN54 | not mine | A4's; the kit's cap of three of four kinds and the whistle never taken off keep the last boss live (7.4). |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |

## Done

A complete story draft in the warm frame, from the owner's send-back: hook, ten-word line, three checked titles and a
pick, a villain met on the first night with a reason in one line, three bosses each tied to him and each with a harm
before the fight, eight people, three places with ground, light, dark and inhabitants, Wren's shaft as the run page,
the house raised over the run, spine and pool for all three acts, the kit and its dealing rule, the intro, seams and
ending, both screen lists, every name checked, the voice for the voice page, and the names T3 needs.

## Open, worst first

1. The draft is not encoded as `bible/story.ts`, so the T2 gate has not read it. The synthesis encodes the winner.
2. The kit's split over routes is not measured; the Fold's pool is one piece smaller than the last Act 3's.
3. The run page's "three ways down" can read as Spire's map turned on its side (6.4); A1 and T5 measure whether the
   choice of way changes a deck's route (L23).
