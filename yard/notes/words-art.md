# W13: Her Mark's words' pictures (BUILD-WORDS.md section 4)

Run: 2026-12-09, from 16:33 UTC. Branch yard-words-art (cut from yard-words). Goal: the pictures BUILD-WORDS.md
section 4 lists, in the task's order: (1) portraits, Act 1's first, then Acts 2 and 3's; (2) Act 1's pictures; (3) the
seams before Act 2 and the intro; (4) Acts 2 and 3, the ending and Room 9. Method: top-up 4 and 6's notes
(yard/notes/art-topup-4.notes.md, art-topup-6.notes.md). Image calls: codex_image.py batch -j 3, one batch at a time
on the machine (pgrep before each). No client code changes; words are never painted (a blank where W11 sets them).

## Progress
- Read worker.md, BUILD-WORDS.md section 4, top-up 4 and 6's notes, the generic art tools.
- Pulled from the local LFS cache only what the tools read: final/B (55 MB), raw/B (1.2 GB), matte/B (0.6 GB) (finals.ts
  re-renders every row from raw and reads matte/B), and review/b-quiet/img (the art check's screen tests). No network.
- Baseline: `pnpm art:finals B` into scratch reproduces final/B byte for byte (every file); its manifest only gains 25
  `backgrounds` entries for cases this branch's content has (staged on their parents). Art tests: game 73, tools 57,
  check 47 (+12 skipped) green once review/b-quiet's images were pulled.
- Baseline art check (`pnpm yard art check --game four-dollars`): FAIL on consistency only, before any change of mine:
  four falls stand off the manifest's baseline (char.gus.defeat 801 vs 821, char.peacoat.defeat 1187 vs 1190,
  char.picket_captain.defeat 896 vs 992, char.sandhog.defeat 766 vs 834). The rule is new on this branch (88a322b03,
  2026-12-08); top-up 6 ran the older trunk check. Not mine to repaint (§4: "must not touch any other picture").
  Hue 24.8% red+orange (refs 34.2), chroma 20.5, strong 34.8%, busyness 6.5%, coverage 343 keys 0 missing.

## Decisions
- **Portraits are VOICES** (people.ts `WORDS_FACES`): a bust with no figure. A person the stage or the office already
  paints is painted from that picture (`Voice.from`: `figure` an enemy idle or person figure, `portrait` their own
  bust, `half` a door-glass visitor), so the face beside a line is the stage's face: Big Sal, the Ragman, the Peacoat,
  the Professor, Graves (char.butler), Vail, the old miner, the night foreman, the laundry driver, Feld and Mrs.
  Kowalczyk (their door-glass figures), Augie (bust.augie) and Strand (bust.strand). The rest from words, faces of their
  own. A voice now wins over a bystander of the same id (the foreman).
- **Sal's boy** is his own face (no hat, slicked black hair, pock-marked), not the Goon's: the Goon sprite is Fritz
  Haller's face (bust.haller), and one painting is never two people.
- **Act 3's speakers** paint in Act 3's core; Strand's Room 9 bust in Act 1's (his portrait's).
- **Closes, lead pictures and day-off closes** (words.ts `WORDS_PANELS`, `WORDS_DAYOFF`) are full 16:9 story panels
  (tools/art/scenes.ts panelPicture), rows of kind `panel` under §4's keys: `close/<case>[.<variant>]`, `lead/<id>`,
  `dayoff/<id>`; finished flat at 1672 x 941 like every panel. Each passes the people in it and the case's plate by
  path. A paper that carries words is painted with a flat empty band (words.ts BLANK); W11 sets the words.
- `close.peacoat` is `bust.peacoat` (§4: "his portrait holding his jaw"): one picture, no second key.

## Images
- w1 (16:44:19Z-16:48:45Z, 4:26): 13 ok. Act 1's portraits, all PASS alone (scratch w1_a.png, w1_b.png) and at line
  size beside the old busts (busts_small.png). The Ragman's book is his figure's dark red-brown, not black.
- w2 (16:49:30Z-16:53:10Z, 3:40): 11 ok. Acts 2 and 3's portraits, all PASS (w2_a.png).
- Finals: 24 busts added to final/B, nothing else changed but manifest.json (the content's 25 backgrounds).
