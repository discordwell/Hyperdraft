# Her Mark, stage 1: the look (notes)

Run: 2026-12-08, worktree `yard-story` at a909613b. I change no code. Report: `her-mark-1-look.md`.

## Setup
- `pnpm wiki:build`: every check ok, 360 pages. `YARD_ART_OUT=<big-fluffy>/art-runs/yard-noir/final/B pnpm
  client:build`: 557 keys, 497 real, 60 drawn; wiki-art 310 real.
- Driver: a scratch script (one Chromium, Playwright 1.65 new headless on the GPU) serving dist on 4911 (gfx/serve.ts),
  taking commands on 4912. Mouse clicks for every day choice; the expert bot (sim `SKILLS.expert`, `makeBot`) chose each
  fight action from the page's saved state and pressed it through e2e/drive.ts `perform` (real clicks), with the hook's
  `act` for a scry choice. Closed at the end; 4911 and 4912 free.

## Log
- 13:07 (a) new profile, 1440x900: title, new run, REGULAR on LOOSE. Burst of 195 shots: freeze (gray, landlady's
  line) 1.4 s, black 1.4 s (4 s on the cold first load), four panels about 3 s each, then the cold open's card about
  4 s, then turn 1. No act card. One-minute understanding written before reading STORY.md.
- 13:10 (a) again at 1024x768: set words inside their blanks; printed words small (about 15 px type) but legible.
- 13:13 (b) old profile (client test fixture old-build.save.json, the trunk head's save): title "This save is from
  another build.", 3 RUNS PLAYED; run 1 freeze, black, four panels (introSeen 1 to 2 on the last), card; run 2 freeze,
  black, card. Fresh profile: Esc on freeze lands on black; Esc on black goes to the card, introSeen stays 0; Esc on panel
  2 goes to the card, introSeen stays 0, next run plays the panels; Esc on panel 4 marks it seen (2).
- 13:20-13:35 (c) fresh hooks profile, run 2 = Night Court (loose, regular). Freeze "June Lacey's on the bench. Ragman's
  lawyer's on his way."; card with the call; close (cracked) "...gentleman in gray gloves..."; day 2 office: two
  passages, then the caption "Cable Street. Ida's carbon on the blotter, my name on it."; prop tooltip IDA'S CARBON / "I
  read it to her. Not the last line."; Big Sal (elite): close word for word; Sorkin, the Jungle (as built), Wine Cellar,
  Ashworth Study, Chalk, Gray Homburg, Fire Bell, Ragman's Cart; rest on the cot day 11; day 12 boss Sorkin's Vault: Augie
  "Sorkin's tickets said under the loft. There's his vault."; the Ragman "Reading my tickets, Mr. Sloane? Every one's a
  debt."; boss relics Violin Case, Retainer, The Float (roll of bills, red band); took The Float; close as built ("Fenn
  died laughing... train ticket west..."); act card ACT TWO: DRY WORK; straight into Last Call. A Wedding Band (A1-8B)
  never came up; its strings checked in the bundle, word for word.
- 13:36 (d) lost in Act 2: Room 9 WHERE IT SAYS WITNESS, then THE RUN IS LOST, AGAIN, FROM THE TOP (starts the next
  run at the freeze, no epigraph). Lost in Act 1: FROM THE TOP, "...Again, from what you signed."
- 13:38 (e) frame run/expert/regular/1056003/523 (last boss, beat 4) loaded; the expert won: panel.ledger (MAYOR HALE
  DEAD AT 71, no line), doorstep "What's it say?" / "Nothing now, Ma.", last image, won Over "One telling, Mr. Sloane.
  This is the one we'll keep." No court panel as built (R1).
- 13:39 (f) wiki: front page, Ida's entry, differ lede, relics/float.html, cards/mark.html (Size Him Up), glossary
  (ONLY IN HER MARK; no link on the title's Mark). Card pages say "Uncommon (the marks)".
- 13:40 Settings: motion four choices, LIVELY saved; EXTRA LOOSE run: tab "Her Mark · Extra loose · a909613b", save
  variant extra-loose, rec present; plain page lost by mouse: POST runlog 204, history keys written. Office Acts 1-3
  from frames at 1024x768: Act 2 tooltip "Keep it, Mr. Sloane. I won't have it in the house."; Act 3 no prop. Settings
  PROLOGUE in a run: black, four panels, introSeen unchanged.
- 13:45 Search of client/dist and wiki/dist: only the minifier's `$4` and react-dom's `index$4`. Production mount
  (docker-compose.prod.yml:71, final/B-frozen-acts): the old lilac-coat doorstep with the coin knot; no new keys.
- No console error in any session.
