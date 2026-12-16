# T7 r1 p1: looker-rules

Stage T7 (the slice) of `only-skating`, round 1, part 1. Lane: graphics, at df9abd44e with the p0 and p1 fixers'
uncommitted work. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`. I changed no file of
the lane.

This is my second look. The first (written before the p1 fixer, at the same lane head) found nine things. I was sent
again after the fixer finished, so this look is of the lane as the fixer left it. Each of the first look's findings is
checked again below, live where I could, and what the fix left or broke is new.

**My lens.** The rules and the owner's rows: does the slice do what they say.

**What I read.** The fixer's client changes against each row of the brief (`slice.tsx saidAt`, `fight.tsx saidLine`,
`line.tsx Sticker`, `views.tsx partNamePx`, `Offered`, `Ending`, the stash title, `offer.tsx godsAnswer`, `DEBT_PRICE`,
`standins.tsx scenePicture`, `table.tsx cardGlyph`), the debt module (`mechanics/debt/fight.ts`), the bible's story and
cast, and the drawing loop's shots of the final build (`packages/shell/gfx/out/only-skating/shots/`, 152, made at the
build's own time). The p1 fixer's report only as what it says it built.

**How I played.** The lane's shell build (`packages/shell/dist/only-skating`, made after the last client edit), copied
to my scratch and served there, by mouse in the browser slot, each action by the client's own gesture table:
- 1440 by 900, Regular: title, New run, the three intro screens, the first fight, the reward (took Air), the card, the
  opening stash, the home scene, the map, a Rest, three fights, a Shop, the midpoint scene over a fight, and a loss to
  the Unbending Captain with a Bailiff standing. YOU LOST with Wheels's line.
- 1024 by 768, Hard: the same opening (took Speed), a Rest, fights, a Shop, a Stash, a Bailiff beaten by a fight's
  last landing (his debt paid), the late scene with Colonel Grimshaw, and a loss at the Act 1 boss, the Pay Wagon.
  YOU LOST with Wheels's line.
- The loop's frame `boss-720` at 1440 by 900, the 720 landing dragged onto the Pay Wagon while she owes, every
  `[data-said]` element sampled about every 130 ms: twice at Normal motion, once at Reduced.
- The loop's frame `ride-bail`, a ride that bails while she owes, sampled the same way.

No page error, and every gesture took, in 284 steps. The paid line I did not catch on a shot: in the Hard walk the
Bailiff fell to the fight's last landing and the page cut to the reward.

**In one line.** The fixer's work holds where it says: the owner's line is drawn, the sticker says End turn, offered
cards drop ATTACK, the part's name fits and scenes draw who speaks. What is left: the owner's line is gone before it can
be read, three cards wear the Block glyph and give no Block, the stash scene still plays after the stash, and the
story's act seams and the winning ending are never played.

## Found

Worst first. Each says where it shows and how to see it again.

1. **The owner's line is on screen too briefly to read** (LN263, LN264; promise 12). The line is now drawn: "THE DARK
   GODS yeah, consequences are for other people.", 54 characters, in a caption at the stage's top-left corner (606 by
   198 box at 1440 by 900). It holds for the let-off beat (`client/beats.tsx HOLD.letOff`, 1400 ms at every motion
   level) and is cleared by the next turn beat or the settle (`slice.tsx saidAt`, `onSettle`). Measured: with motion
   Reduced it showed from 1.16 s to 2.53 s after the drop, 1.4 s; at Normal from 0.98 s to 2.88 s in one run and to
   the settle at 4.98 s in another. In the two shorter showings that is 28 and 39 characters a second, about twice the pace
   subtitles are timed for. It stands in the far corner, away from the 720's landing and the Bailiff walking off at the right, where the
   eye is, and it is never shown again. The debt's other lines hold less: a Bailiff told or paid holds 450 ms, 240 ms
   with motion off (`HOLD.told`, `HOLD.paid`, `READ_MS`), so "Debt paid. The Bailiff takes Speed with him." at a
   fight's last landing is cut to the reward almost at once. To see it: load the loop's frame `boss-720`, set motion to
   Reduced, drag the line onto the Pay Wagon. In my scratch folder: shot `said720-t01211` (the line), samples
   `said720red.json` and `said720.json`.
   Worst 2.

2. **Three cards that give no Block wear the Block glyph** (B5.29-page-says, L74). A card without a trick takes the
   `guard` glyph (`client/table.tsx cardGlyph`), and `guard` is a shield titled "Block" (`client/glyphs.tsx`). Brace,
   Lockdown and Bail Out give Block; Wind Up, Ask Them and Scout the Spot give none and wear the same teal shield as
   Brace on every face with no painted picture: in the hand, on a reward, in the Shop. Seen live: Ask Them offered
   after the first fight (`v1440-019-reward`), Wind Up in the hand (`v1440-073-fight`). A player reading by eye takes
   Ask Them, "You owe one more debt. Gain 2 energy. Draw 2 cards.", for a Block card. Worst 2.

3. **The stash's scene still plays after the stash** (B5.14-scene-shown: a scene is drawn "before the player goes
   on"). Unchanged: the reward page offers the opening stash, and only after a part is taken does a1-home play, where
   Velvet says "The stash is under the rail. Take one, everybody does." Seen again live at 1440 by 900 (steps 31 to
   34 of my walk, shots `v1440-020` to `v1440-023`). It waits on ask `T7-home-order` (gameplay). Worst 2.

4. **No act seam and no winning ending is played** (B5.14-scene-shown). The bible's act seams (`a1-close`, the act
   card, `a2-open`, and on) are placed by no act (`content/act1.ts`, `act2.ts`: `opening: null`, no `closing`), as
   before. New in this look: the run's own ending (bible 8.4: `a3-end` "One Session", `a3-other-falls` or
   `a3-other-goes`, `a3-page` "The Last Page") is placed nowhere either: `content/act3.ts` gives no `ending`, which
   core's `ActDef.ending` holds for the last act. So a won run ends on "YOU WON" and TITLE over the Act 3 plate, with
   none of the story's last pictures (loop shot `ending-won@1440x900`). The loss now has Wheels's line. Ask
   `T7-act-seams` (gameplay) names the seams and not the ending; the fixer's next ask should add it. Worst 1.

5. **The gods' answers are still mostly unseen, and their first-meeting line is said at every offer** (B5.21-words).
   The taken answer is drawn only while another gift of the same offer stays open (`views.tsx`, `answer`); a reward
   offers one gift, so taking it closes the offer and nothing answers (seen live: Air taken, `v1440-019-reward`). The
   refused answer is never drawn, since Walk on closes the offer. And each act has one offer line, so the Rest after
   the first reward opens with the same "We watched the first skater in this city fall down the cathedral steps..."
   that met her at the reward, as if for the first time (seen live, step 36; loop shots `reward`, `rest-offer`).
   Worst 1.

6. **The gift's tooltip says the debt is this gift's; the engine takes the oldest** (B5.29-page-says). Each gift's tip
   (`client/offer.tsx DEBT_PRICE`) says "If you bail while you owe, or at the boss, a Bailiff comes for it" and "A 720
   lets the debt go, and the gift is yours." A bail tells the oldest debt not yet collected, and a 720 lets the oldest
   go (`mechanics/debt/fight.ts debtTurnStart`, `letOffPick` with `letoffWhen: "owes"`). With one debt owed already,
   both claims are false of a second gift. The sticker's own tip says it right ("your oldest debt", `BAIL_OWING`).
   Worst 1.

7. **The Stash's title wears a cross** (L61-dress: dress never passes for a control). A Stash met on the map is titled
   by the map key's stash glyph, an ✕ at 28 px, beside STASH (`views.tsx`, `stash-title`). At the top of a page an ✕
   reads as the close mark. Loop shot `stash-stop@1440x900`. Worst 1.

8. **The title and New run are the shell's bare pages** (bible `screens.json`). As before: the title is the shell's
   slate page and New run four plain buttons, where the game's own documents have the zine's cover. It waits on ask
   `T7-front-pages` (harness); LN372 gives the look to Codex. Worst 1.

9. **A party's hit and its own move are one picture** (L74: an intent is read by eye). The fixer gave each plain hit
   its own glyph name titled "Hit", but drew three of them as before (`client/glyphs.tsx`: `bell_hit` is `bell`,
   `sack_hit` is `sack`, `broom_hit` is `broom`, the same paths). So a Sister of the Stair shows two identical bells, 1
   and 5, one the hit and one the penance per trick, told apart only by hovering; a Trooper's hit and a hit that takes
   coin are the same sack; an Attendant's hit and his polish the same broom. Seen live at 1024 by 768 (`v1024-032`).
   Worst 1.

## The first look's findings, now

| First look | Now |
|---|---|
| 1. The owner's line never drawn | Drawn, but held 1.4 to 1.9 s in a corner: found 1 |
| 2. ATTACK and SKILL on offered cards | Fixed: no kind word on any reward, Shop or Fix card (loop shots and live) |
| 3. PATCHWORK DECK cut | Fixed: the name steps down to keep its longest word whole (loop shot `shop`) |
| 4. "Ride on" on the sticker | Fixed: END TURN always, the ride by its glyph and in the tip (`line-open`, live) |
| 5. Scenes without their people | Fixed: a1-home draws Velvet and Wheels, a1-mid an Attendant and Lord Alabaster; intro 2 draws Wheels (live and loop) |
| 6. Stash scene after the stash | Open: found 3, ask `T7-home-order` |
| 7. No act seam scenes | Open, and the ending too: found 4 |
| 8. Bare title, New run, ending | The loss has Wheels's line over the act plate; the win and the front pages are open: found 4, 8 |
| 9. The gods' answers never shown | Partly: found 5 |

## The owner's rows, one by one

| Row | Holds? | How I read it |
|---|---|---|
| L20, LN22, LN361 | Yes, with one gap | Every stop's kind is drawn before choosing; a hard fight is bigger, ringed twice, its pay drawn. The key's Fight now shows a party's face beside its star. The follow-up stops' party waits on ask `T4-follow-marks`. |
| L57, L58 | Read at T6 | The kept look is the T6 pick; the light is paper, the fights' ground the key ink, so no one hue carries both. |
| L60, L108 | Yes | Fight frames hold numbers, glyphs, card names and one line each. The said line is cleared on settle, so it is never a word at rest. |
| L74 | Mostly | Intents are a glyph and a number and statuses chips under their owner; a just-in foe's intent opens with a waiting mark. A hit and a party's own move share one picture: found 9. Cards: found 2. |
| L100 | Moot | No card of the pack makes a pending choice. |
| L140 | Yes where I looked | The part's name fits its tile; I saw no control cut at 1440 by 900 or 1024 by 768. |
| B5.13-resize | Not run by me | The gate's `screen.resize-sweep` holds it (the fixer's gate run passed it). |
| B5.21-words | Partly | Found 5. The cold read's list is the fixer's (asks `T7-cold-words`, `T7-tip-cut`); the new said lines and tips are not yet read cold (the fixer did not run it). |
| B5.22-period-talk | Yes | Offered cards no longer say ATTACK or SKILL; the names keep the game's own talk. |
| B5.24-harder-shown, B5.21-one-way-board, LN379 | Yes | A hard fight is marked and its pay drawn on the map. |
| B5.24-intro-pictured | Yes | Three pictured screens, a line or two each; screen 2 now draws Wheels at her counter. |
| B5.26-licence | Yes | Nothing taken under a share-alike licence; no audio table, so no credits lines. |
| L61-dress, L61 | Mostly | The sticker says END TURN. Found 7. Energy is a rose skate wheel; panels are flat. |
| B5.14-scene-shown | Partly | Scenes draw their speakers. Found 3 and 4. |
| L57-figure-size | Yes | Figures stand tall in the band at 1440 by 900 and 1024 by 768. |
| B5.29-page-says | Partly | Landing marks and the sticker carry the engine's priced end; the bail tip names the oldest debt. Found 2 and 6. |
| B5.29-renders, B5.29-look-alike | The gate's | The fixer's gate run passed both. |
| B5.4-tip-every-control | Yes | Every control I pointed at had a tip; an aimed foe's plate says the press plays the card there, which is what a press does. |
| B5.21-card-words | Mostly | Most faces hold one short line; the Pebble Hard deals runs to 27 words, four lines at 1024 by 768 (`v1024-074`), with "A stone under your wheels." among them. The band is the gate's. |
| LN266, LN270, LN274, B5.26-send-up | Yes | No Warhammer 40,000 name in the client, pack, bible or mechanics; Trazyn is never named; the collector is Lord Alabaster. |
| LN294 | Yes | Coin is in the run bar on every page of a run, scenes included. |
| LN381 | Yes | The slice is built on the mechanic; tuning goes on beside it. |
| B5.27-run-page | Yes | The run page is the zine's double page with the act's skyline, the way taken and the ways open. |
| LN172 | Yes | Line, spin, Ridden, Hold and debts each have a sentence behind a hover. |
| LN202 | Not yet | No audio table; held at J1 and G5. |
| LN267 | No, by the owner's pick | The fights are clean flat ink under even light; nothing has the fan film's weight, grit or light. Waits on ask `T6-finish-pick` (owner) and on Codex (LN372). |
| LN269 | Mostly | Troopers, the Greedygut, the Unbending, the Sisters, the Bailiff and the Pay Wagon read at a glance; the Attendants and Lord Alabaster read as skeletal servants. The Wrights read as monks. |
| LN271, LN272, LN281 | Yes | No Games Workshop picture or design; the Unbending wear bell helms. |
| LN372 | Yes | No picture batch since T6: every new picture is a stand-in drawn in code; `RENDERER` stays null with the 2D stage as the fallback; the stage sample is written (`run/results/T7/r1/p1/stage-sample.json`). |
| P17 | Yes | This report ends with what was done and what is open. |

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Looked again at the lane as the p1 fixer left it, and rewrote this report | Return the first look's report unchanged | The lane changed under it: six of its nine findings are fixed | Read the first look's findings from the table above |
| The owner's line's timing at worst 2 | Worst 1, since the line is now drawn | 54 characters held 1.4 s at Reduced; the owner wrote the line for the game's best moment | Lower it in the result |
| The Block glyph on three non-Block cards at worst 2 | Worst 1, since the text says what each does | The glyph's own title is "Block"; L74 has the fight read by eye | Lower it in the result |

## Late notes

Read at the start, at each append to my notes, and before finishing: 59 rows, LN257 to LN398. LN396, LN397 and LN398
came in after my first look (placed at A6, F3 and A6). How each is taken is in my result.

## Done and open

**Done.**
- Read the fixer's client changes against every row the brief lists and the lines it carries.
- Played the build by mouse at 1440 by 900 (Regular, to a loss in Act 1) and 1024 by 768 (Hard, to a loss at the Act 1
  boss).
- Timed the owner's line at a let-off at Normal and Reduced motion, and the Bailiff's told line.
- Read the drawing loop's shots of the final build.
- Stopped my play server and browser.

**Open, for the fixer**, worst first: found 1 (the owner's line held too briefly), 2 (the Block glyph on three cards), 3
(the stash scene, ask `T7-home-order`), 4 (seams and the winning ending, ask `T7-act-seams` to widen), 5 (the gods'
answers), 6 (the gift tip's debt), 7 (the Stash title's cross), 8 (the front pages, ask `T7-front-pages`),
9 (one picture for a hit and a move). LN267's finish waits on the owner (`T6-finish-pick`).

**Not run by me:** the gate, the input loop, a resize sweep, the cold read, the paid line live, a won boss, an act's
end or the winning ending in live play (read from the loop's frames).
