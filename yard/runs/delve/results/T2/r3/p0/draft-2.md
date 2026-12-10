# T2 r3 p0 draft-2: the report

The story, cast and world for `delve`, drafted fresh from the owner's send-back (LN48), in the eerie frame LN13 gives
this seat. The draft is `docs/yard/delve/story/draft-2.md` in the gameplay lane (written there, not committed). No code
was changed.

## The draft in five lines

- **Hook.** Every night something comes up out of the ground and takes another house from Sallow, and you have just
  built yours there. To a friend: "Something takes a house a night. I just built mine."
- **Title.** *Walls Before Dark* (the genre's first lesson, Garth's first line). Second *Low Sallow*, third *What
  Comes Up*. Each searched on 2026-12-10; no work of the pick's title found.
- **Villain.** The Mason, met on the first night: he climbs out of the ground, runs his hand along Wren's wall and
  says "That's good work." His own village fell in; he is building it again below out of Sallow's houses, and hers is
  the last he needs.
- **Acts.** *Sallow* (the valley at night, the Hodman carries the houses down the pit), *The Meres* (lake caves under
  the hole cut in your own floor, the Cutter), *Low Sallow* (the stolen village rebuilt, neat and empty, and him).
- **How little story.** The tale is the hook. The intro is three pictured screens, 32 words. One run's spine is 913
  words against the last round's 1,312.

## What it answers

- **LN48.** The game is the sandbox loop: arrive with nothing, walls before dark, the first night, wood by hand, the
  first ore, digging straight down, the cave that opens into a vast room, better ore deeper, a home that grows and a
  village that gathers round it, a last boss far below (draft section 11). Nothing is the founder's own (section 10
  says what echoes it and how it differs: no block carried in arms, no freeze-while-watched, no light levels). The
  mommets are made of cut stone, so the voxel look has its reason in the story (section 12).
- **The mechanic stands.** Every rule is kept. Section 12 gives the mechanic stage its renames (LN50) and the pack
  its foes kind for kind, each keeping its night flag, numbers and role, so Act 1's curve on Hard stands as the owner
  approved it (LN43).
- **LN45 and LN54.** His tools (chisel, mallet, lamp, measure; the keystone fixed) each weaken one of his things and
  none stops it, and his ranks come out of the houses on every run. LN54's change 4 has a place in the story if A4
  takes it (he asks for one tool back).
- **LN46, LN47.** Three ways on, the side rock shut, the harder way marked with its pay (6.1). Three pictured intro
  screens and an end picture per act (section 8).

## Checked

Appendix A of the draft is the story as data. Run from a scratch copy against the lane's own lint at lane head
d509858ee (all fifteen rules of `packages/lint/src/story`): 0 findings. The gates: 51 cases with ways in and out, 64
scenes over 1,000 sampled runs; 16 facts every run must see and 3 bosses; 1 dated mention. The kit: 3 pieces in 366
routes and 4 in 634, 10 finales. Hints by act 3, 5, 7 (2, 3, 4 on the spine alone); counted run by run they rise on
904 of 1,000 runs, and Act 3 never hears fewer than Act 2. Appendix B's screen marks, read by
`harness/reference/parity.ts`: 32 of 32 lines marked, none stray. The names test's rule with this title: no key of
the bible or of the pack as it stands carries one of its words. The appendices were extracted back out of the
finished draft and run again with the same results.

## Carried, dropped, and why

| Carried | Why |
|---|---|
| Wren, Keld, Tansy (new lives) | Not faulted; already in the slice, the pack and the forge's words |
| slate, bluesilver, lampstone; Drystone Wall, Cairn, Hone, Set a Prop; Temper, Raise the Fold, Light the Room, Struck Lode | Plain words that fit this world; renaming costs the slice for nothing |
| Starving Wolf, Woken Bear, The Thaw; *Wolves at the Fold*, *Three Wolves*, *The Ice Cave*, *Watch on the Shelf*, *Shell and Eel* | The owner played them; their names fit Sallow and the Meres |
| night things, Ravenous, the glare, rime; each place's dark and its light | The mechanic's rules by place stand; the story gives each a new reason |
| The run layer (your own tunnels down, home, food and ore, noise billed later) and the house raised one thing an act | Not faulted; LN28 and LN14 (3) |
| The kit's dealing rule and its four jobs | Passed the checks; the jobs move to his tools |
| The screen list's marks | Updated to this world's words; the structure was right |

| Dropped | Why |
|---|---|
| The buried sun, the splinter, the well, the night that stayed, the Hanging House, the pieces of the morning, pails of daylight | LN48: "less like 'Oh you're underground and chasing down the sun'" |
| Stowe, Hester, Amos, Pip, Marl, Maren, the Great Tor, the Noonmen, the household | The sun story's people |
| The Fell, the Salt, the Noon Hall, the Roots; salt-iron, roots-metal, salt-block | Places and metals of the sun story; new ones in section 5 |
| No flame anywhere | One small flame kept: Keld's forge at home. Every other light stays cool, and no screen is led by red or orange |

## Decided in this seat

Each is in the draft's section 13 with its alternative and how to overrule it: the hook; the title; the Mason with
one line of why; the eerie frame; seven people, not eight; the three carried names; every Sallow fight at night (dig
by day); tools that weaken and never cancel; the ending on terms (the keystone set back); the house on the surface;
the *Straight Down* nod; one flame; the genre turn kept although the story shrinks.

## Done

- The story whole: hook, three titles and the pick, the villain and why each boss must fall in the words read before
  each fight, a cast with wants, fears, lines and introductions, three places with ground, light, what lives there and
  why it fights, the run between fights, the spine and pools with three sample runs, the intro, both seams and the
  ending, the screen list against both tables, every name checked.
- The story as data and the screen marks, both checked with the harness's own readers.
- Renames for the mechanic stage and foe-for-foe names for the pack, keeping every rule and number.

## Open

Nothing this draft leaves broken is known.

## Left

- The lines were read aloud by me and checked by the lint; no cold reader has read them (WORDS.md's cold read runs
  at T7 and later).
- The synthesis writes the bible, the voice page (section 15 proposes its period and trade words), `bible/screens.json`
  and `game.json`'s title and hook.
- T3's renames and starter, T6's voxel treatments, A1's run layer drawing, A3/A4's foes and the tools' numbers, G1's
  intro pictures: each is the later stage's (draft section 15).
- *Low Sallow* as a place name sits near *Sallow-Séance*, a tabletop title; no game place of that name was found.
