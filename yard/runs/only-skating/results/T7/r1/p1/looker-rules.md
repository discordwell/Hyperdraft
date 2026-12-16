# T7 r1 p1: looker-rules

Stage T7 (the slice) of `only-skating`, round 1, part 1. Lane: graphics, at df9abd44e with the p0 fixer's uncommitted
work. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`. I changed no file of the lane.

**My lens.** The rules and the owner's rows: does the slice do what they say.

**What I read.** The client's code against each row of the brief, the story bible (`bible/story.ts`,
`bible/screens.json`), the style packet (`docs/yard/only-skating/style/packet-hot-rose.md`) and the mechanic synthesis.
The drawing loop's own shots of the current client (`packages/shell/gfx/out/only-skating/shots/`, made at 23:23 after
the last client edit, 152 frames). The p0 reports only as what the builders say they built.

**How I played.** The lane's build (`df9abd44-dirty`), served from my scratch, by mouse in the browser slot (Playwright
moving the mouse to each control and dragging cards and the line, each action by the client's own gesture table):
- 1440 by 900, Regular: title, New run, the three intro screens, the first fight (three Troopers: plays, a ride, three
  landings), the reward with the gods' offer (took Nerve), the card, the opening stash, the a1-home scene, the map, a
  Rest with the gods' offer (walked on), the Fix page.
- 1024 by 768, Hard: the same path, with a ride that cost health, a 540 and Everybody Falls offered.
- The loop's frame `boss-720` at 1440 by 900: the 720 landing dragged onto the Pay Wagon while she owes, every element
  holding the gods' line sampled each 150 ms through the replay.

Every gesture took (no refused drag or click), no page error. My walker then looped Fix and Back at the Rest; that is
my script's, not the game's. The machine rebooted at 12:14 local and cut my first session; the second ran whole.

**In one line.** The slice plays and the fight reads by eye, but the owner's line at a let-off never reaches a
sighted player, offered cards call a trick an ATTACK, a part's name is cut at the cart, and the scenes name people
they never draw.

## Found

Worst first. Each says where it shows and how to see it again.

1. **The owner's line at a let-off is never drawn on the screen** (LN263, LN264). A 720 that lets a debt go makes the
   gods say "yeah, consequences are for other people." The words exist only as an event's words
   (`mechanics/debt/observe.ts` TELLS `letOff`), and the shell puts event words in its screen-reader region alone
   (`packages/shell/src/ui/LiveRegion.tsx`, class `sr-only`; `app/App.tsx` is its one reader). The client's beat for
   the let-off is a bare 1.4-second hold with nothing drawn (`client/beats.tsx` `debtBeats`, `HOLD.letOff`). The game
   has no caption (`client/dress.tsx` `DRESS = null`). So a sighted player sees a pause and never reads the line the
   owner wrote for the game's best moment. The same is true of every debt event: "A Bailiff is coming for it", "The
   debt is paid, and he takes its gift with him", "You owe the gods one more debt". The p0 architect's late-note answer
   for LN264 says the line "is held on screen by the motion unit's let-off beat"; the beat holds the replay, not the
   line. Checked live: through the whole replay the line was in the page only inside the `sr-only` region, never in a
   drawn element; the landing mark's tooltip says "A 720: the gods let your oldest debt go" and no more. The
   first-timer saw the same in play (their finding 2). To see it: load the loop's frame `boss-720`, land the line on
   the Pay Wagon (28, the gods' crack on its mark), and watch the replay. Worst 3.

2. **Reward, shop and fix cards say ATTACK or SKILL on their picture** (B5.22-period-talk, B5.21-words). Every trick
   offered after a fight, sold at Wheels's cart, listed to take out or shown at a Rest's fix reads ATTACK; every Brace
   reads SKILL. A trick never attacks: "Nothing hits until the line lands" (synthesis 2.1), and the game calls them
   tricks, grabs, grinds and spins. The hand and the deck drawer hide the word (`kindWord={false}` in `fight.tsx` and
   `views.tsx Deck`), but `views.tsx Offered` and the Fix page draw `Card` without it. So the same card says ATTACK on
   the reward and nothing in the hand. Shots `reward@1440x900`, `shop@1440x900`, `fix@1440x900`. Worst 2.

3. **A part for sale has its name cut** (L140). At Wheels's cart at 1440 by 900, PATCHWORK DECK reads "PATCHWOR": the
   word runs past its tile's right edge (`views.tsx PartForSale`, a fixed 168 wide with `whiteSpace: normal`, so a long
   single word cannot wrap). Shot `shop@1440x900`, the second part tile. Any part whose name holds a word longer than
   about eight letters is cut the same way. Worst 2.

4. **The control that ends the turn says "Ride on" whenever a trick is in the line** (L61-dress, L61). The row says the
   control that ends the turn keeps its plain words; the check's own fix names them ("End turn",
   `harness/checks/screen/dress.check.ts`), though its test passes any letters. With a line open, the kicktail reads
   "Ride on" (`line.tsx Sticker`), which is most of every turn, and the turn's other end is a drag. Three cold readers
   were asked and two flagged it (p0 fixer). The builders kept it on purpose (p0 decisions). The rule's meaning is
   kept by "End turn" with the ride drawn on the sticker (its badge already shows what a ride meets). Shots
   `line-open@1440x900`, `ride-bail@1440x900`. Worst 2.

5. **A scene's picture shows none of the people in it** (B5.14-scene-shown, B5.21-words rule 3). Every scene with no
   painted panel is one drawing: the act's skyline and Scuff alone on the dark ground (`standins.tsx scenePicture`).
   At a1-home, Velvet and Wheels speak and neither is drawn; at a1-mid, an Attendant and Lord Alabaster speak and
   neither is drawn. Both Wheels and Velvet have kept finals, and every foe and Lord Alabaster has a stand-in figure
   the stage already draws. The intro's second screen does the same: WHEELS speaks over a zine on a counter, and she
   is first drawn at the stash. So the run names Velvet, Wheels, Lord Alabaster and Colonel Grimshaw before it has
   shown any of them. Only `panel.intro_city` and `panel.act1_lift` are painted. Shots `scene-a1-home@1440x900`,
   `scene-a1-mid@1440x900`, `intro-2@1440x900`. LN372 keeps painting from the slice, so the mend is the stand-in's:
   draw the scene's speakers by their finals or stand-ins. Worst 2.

6. **The stash's scene plays after the stash** (B5.14-scene-shown: a scene is drawn "before the player goes on"). In
   both runs the reward page offered the gods' gift and the opening stash's two parts, and only after the part was
   taken did a1-home play: Velvet says "The stash is under the rail. Take one, everybody does.", then the gods say
   "Take the wrapped one. You can pay us later." The choice they speak of is already made. The bible puts the scene at
   the stash (`bible/story.ts` a1-home, day 1.5, "the run's opening choice"). My shots `w1024-016` to `w1024-021`; the
   first-timer's finding 11 is the same. Worst 2.

7. **The act's close and the next act's opening are not played** (B5.14-scene-shown). The story has `a1-close`
   ("Through the Gate"), the act card "Act Two: No Man's Land" and `a2-open` ("The Dinner Pot") on the seam
   (`bible/story.ts`, the act seams), and the row's check wants an act's closing and opening drawn as scenes. The pack
   gives its acts none (`content/act1.ts`, `act2.ts`: `opening: null`, no `closing`), so the check finds nothing to
   hold. The first-timer met the seam as a bare "+22 / YOU REST. GO ON." over a new fight. The content's comment says
   the story's other voices are A1's to place. Worst 1.

8. **The title, New run and the ending are the shell's bare pages** (bible `screens.json`, L61). The game's own
   documents say the title is "the zine's cover with the title lettered on it". It is a slate page with the hook in 49
   words and two plain buttons; New run is two words and four buttons; the ending is "You won" or "You lost" and
   TITLE. None carries a picture or a mark of the game. Shots `title@1440x900`, `new-run@1440x900`,
   `ending-won@1440x900`. LN372 gives the title's look to Codex, so this is for the stop page to name. Worst 1.

9. **The gods' answers are written and never shown.** The bible holds what the gods say when a gift is taken and when
   it is refused, in each act (`gods/taken/act-N`, `gods/refused/act-N`). No module, view or pack reads them. Only the
   offer's line is drawn. Worst 1.

## The owner's rows, one by one

| Row | Holds? | How I read it |
|---|---|---|
| L20, LN22, LN361 | Yes, with one gap | Every stop's kind is drawn before choosing; a fight shows its party's face over its spot's shape and a hard fight is bigger, ringed twice, with its pay drawn. The key names Fight by a star that only the follow-up fights wear (ask `T4-follow-marks`); a face is a fight only by inference and by its tooltip. |
| L57, L58 | Read at T6 | The kept look is the T6 pick; L58's "no one hue carries both the light and the clothes" holds: the light is paper, the fights' ground is the key ink. |
| L60, L108 | Yes | Fight frames hold few words at rest: numbers, glyphs, card names and one line each. |
| L74 | Yes | Intents are a glyph and a number; statuses are chips under their owner's plate; sentences sit behind hovers. |
| L100 | Moot | No card of the pack makes a pending choice. The "Can't ride now" tag at a win's landing is the first-timer's finding 14. |
| L140 | No | Found 3. |
| B5.13-resize | Not run by me | The gate's `screen.resize-sweep` holds it; I played at two fixed sizes only. |
| B5.21-words | Partly | Found 2, 5; the cold read's list is the fixer's (`T7-cold-words`, `T7-tip-cut`). |
| B5.22-period-talk | Partly | Found 2. The names (Unbending, Levy, Greedyguts, Suet the Cook, Lord Alabaster) keep the game's own talk. |
| B5.24-harder-shown, B5.21-one-way-board, LN379 | Yes | A hard fight is marked and its pay drawn on the map. |
| B5.24-intro-pictured | Yes | Three pictured screens, a line or two each. Screens 2 and 3 are stand-ins (the packet names them). |
| B5.26-licence | Yes | Nothing is taken under a share-alike licence: the bible names no source and there is no audio table, so no credits page. |
| L61-dress, L61 | No | Found 4. Energy is a rose skate wheel and End turn a kicktail sticker; panels are flat. |
| B5.14-scene-shown | Partly | Found 5, 6 and 7. |
| L57-figure-size | Yes | Figures stand tall in the band at 1440 by 900 and at 1024 by 768 (two Troopers, my shot `w1024-012`). |
| B5.29-page-says | Yes as far as I checked | Each landing mark and the sticker carry the engine's own priced end. |
| B5.29-renders, B5.29-look-alike | Not mine | The gate's checks; look-alike waits on `T7-lookalike-fixture`. |
| B5.4-tip-every-control | Yes | Every control I pointed at had a tip. |
| B5.21-card-words | Yes | Card faces hold one short line. |
| LN266, LN270, LN274, B5.26-send-up | Yes | No Warhammer 40,000 name in the client, pack, bible or mechanics; Trazyn is never named; the collector is Lord Alabaster. |
| LN294 | Yes | Coin is in the run bar on every page of a run, and on scenes under the panel. |
| LN381 | Yes | The slice is built on the mechanic; tuning goes on beside it in T5's lane. |
| B5.27-run-page | Yes | The run page is the zine's double page: her rose pen line taken, dotted pencil ahead, stops left behind scribbled out, the act's skyline along the top, the key in plain words at the foot. |
| LN172 | Yes | Line, spin, Ridden, Hold and debts are each drawn with a sentence behind a hover. |
| LN202 | Not yet | No audio table, so no bed under any page; held at J1 and G5. |
| LN267 | No, by the owner's pick | The fights are clean flat ink under even light, with the dark ground and the paper rim LN314 asked for; nothing has the fan film's weight, grit or light. Waits on `T6-finish-pick` and on Codex (LN372). |
| LN269 | Mostly | Troopers, the Greedygut, the Unbending, the Sisters and the Pay Wagon read at a glance. The Wrights read as monks. The collector and his metal dead are seen in Act 1 only as two Attendants; Lord Alabaster is never drawn in a scene (found 5). |
| LN271, LN272, LN281 | Yes | No Games Workshop picture or design; the Unbending wear bell helms with none of LN281's cues. |
| LN372 | Yes | No picture batch since T6; `RENDERER` stays null with the 2D stage as the fallback; the stage sample is written (`run/results/T7/r1/p0/fixer-handoff/stage-sample.json`). |
| P17 | Yes | This report ends with what was done and what is open. |

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Found 1 at worst 3, the round's top short of a dead end | Worst 2, as a missing caption | The owner's own line for the game's best moment (LN263, LN264) reaches no sighted player; the p0 answer to LN264 claims it is held on screen | Lower it in the result |
| "Ride on" on the sticker is a finding (4), against the p0 builders' kept decision | Accept their decision | L61-dress says the control that ends the turn keeps its plain words, and the check's own fix names "End turn"; two of three cold readers flagged "Ride on" | The owner's word that "Ride on" is this game's plain words |
| Title, New run and ending (8) at worst 1 and for the stop page | A higher worst | LN372 gives the visuals to Codex; screens.json still describes a zine cover | Raise it |
| I served a copy of the lane's build from my scratch, not the lane | `pnpm yard play --build` in the lane | The first-timer's server was stopped mid-look; a copy leaves the lane untouched | none needed |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN393, 56 rows, none added while I
worked. How each is taken is in my result.

## Done and open

**Done.**
- Read the client against every row the brief lists and the lines it carries.
- Played the build by mouse at 1440 by 900 (Regular) and 1024 by 768 (Hard) from the title to a Rest.
- Watched a 720 let-off's replay for the owner's line.
- Read the drawing loop's 152 shots of the current client.
- Stopped my play server and browser.

**Open, for the fixer**, worst first: found 1 (the owner's line), 2 (ATTACK/SKILL on offered cards), 3 (a part's name
cut), 4 (Ride on), 5 (scene pictures without their people), 6 (the stash scene after the stash), 7 (no act seam
scenes), 8 (bare title, New run and ending, for the stop page and Codex), 9 (the gods' answers unread). None waits on
an ask. LN267's finish waits on the owner (`T6-finish-pick`).

**Not run by me:** the gate, the input loop, a resize sweep, a Shop or boss reached in live play (the cart and the
boss are read from the loop's shots), the losing ending in live play (the first-timer reached it).
