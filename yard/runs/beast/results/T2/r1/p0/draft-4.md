# T2 r1 p0, draft-4: report

The draft is `docs/yard/beast/story/draft-4.md` in the gameplay lane (`yard/beast/T2`), 638 lines, written blind. It
is not committed: the stage's end commits it.

## What it is

- **Title.** *Everybody Back In*.
- **Hook.** Every door in the Site has just come open, and you're the one monster in there who wants them all locked
  again, guards and all.
- **As a player would say it.** "Everything breaks out, and you're the monster who locks it all back up. Guards too."
- **Frame.** No late note gives the drafts frames, so this seat took research §4.1's fourth, *Last One Out*, by order
  (delve's seats took theirs the same way). Played straight: the Site is a round prison, rings of cells round a tower
  that is the only way up. The Beast follows the villain inward and up, locking every ring behind him.
- **Villain.** The Bellhop: a small, polite old anomaly. Every door near him opens and he cannot shut one. He wants
  everything out through the top door. He opens the Beast's door in the first minute ("After you"). In the ending the
  Beast gets him into a box with the same words.
- **Acts.** The Outer Ring (boss: the Lump, asleep across the gate with the guard Hollis under its arm); the Inner
  Ring (boss: the Hands, which got Gail's arm and hold the vault door open); the Tower (the Foundation's offices; the
  Director caged at the midpoint; the Bellhop at the top door).
- **Cast.** The Beast; the Bellhop; Gail from maintenance, who lends him her keys; Officer Hollis, who keeps getting
  caged and let out; Dr. Okafor, who wrote the Beast's file; Director Greer, heard over the speakers. The Foundation
  goes in too (LN8): Hollis, Okafor, Greer and the tower's staff.
- **Run layer.** A ring plan. You go either way round, open the doors you choose and lock each one behind you with a
  tally. Gail's maintenance closets are the home on every stretch.
- **Ending.** He holds the last door for Gail. She is the last one out, and she locks it. He walks back to his own
  cell and scratches "Day one".
- **Method defaults.** 3, 4, 5, 6 (the tower's keys), 8, 10, 11 (Gail's keys) and 12 taken. 2 and 7 (the genre turn)
  dropped, with the reason in §7.5.

## Checks run

| Check | Result |
|---|---|
| `python3 docs/yard/beast/research/tools/belongs.py check docs/yard/beast/story/draft-4.md` | exit 0. The first run listed three hits, all in the "left out" section, which named barred things. Those lines now cite the belongs ids. |
| `python3 docs/yard/beast/research/entries/entries.py check docs/yard/beast/story/draft-4.md` | exit 0. The file names no entry number. |
| Every name, title and room title in the draft against the SCP Wiki's ten series index pages (9,913 titles, fetched 2026-12-10) | Dropped for an existing title: "The Doorman" (SCP-303), the villain's first name; "Sleeper" (SCP-515, SCP-6778), the first boss's first name; the word for a round prison (SCP-720 and its sequels). Renamed rooms that matched exactly: The Twins (SCP-284), The Greenhouse (SCP-197), Reception (SCP-8800). |
| Titles by web search, 2026-12-10 | *Everybody Back In*: nothing found. *Last One Out*: two small itch.io games, both 2024. *Day Ninety-Nine*: no exact title, but next to *99 Nights in the Forest* and *Ninety-Nine Nights*. |
| `pnpm yard check --stage T2 --game beast` | Not run. The draft writes no `bible/story.ts`, and the checks read that file, which the synthesis writes. Running the check also writes `run/verdicts/`, and this brief allows this agent only its report and its notes under `run/`. |

## Late notes

As the file stood at the last read (nine rows):

- LN6 taken: the player is the Beast, an SCP who lives to cage things.
- LN7 taken: the hundred days is his own count. The game opens on day ninety-nine and ends on day one. The mechanic's
  use of it is left to T3.
- LN8 taken: he is loose but never tries to leave. The Foundation goes in on the spine (Hollis, Okafor, the Director).
- LN9 taken: the roguelike puts the challenge video inside the SCP Site.
- LN10 taken: his lines use the formats, and §12 hands over card names drawn from format §3.
- LN11 taken: comedy against horror, held to research §4.2.
- LN12 taken: (1) no real name, brand or platform; (2) no real entry, and the wiki is credited for the setting's
  words; (3) every fight ends in a cage; (4) the horror is the place, and the joke is the Beast's eye.
- LN13 not mine: it is for T3's mechanic drafts.
- LN14 not mine: it is for T4's mechanic module.

## Left

- The ring plan is not the chassis's lead board, so A1 builds it.
- The intro is three pictures, but the shell's intro draws lines only. Delve's ask `T2-intro-pictures` to the harness
  is still open and covers this. No beast ask was filed.
- The synthesis writes `bible/story.ts`, `bible/screens.json` and `words/VOICE.md`. This draft hands over their content
  in §§7 to 9 and 12.
