# T7 r2 p0 looker-rules: report

Lens: the rules and the owner's rows. Does the slice do what they say.

## What I looked at

- The stop's copy at the graphics lane's head 1a80bc4ca (trunk merged at ee8f76bc7), built by `pnpm yard play --build`
  at 20:46. I served a copy of it on my own private port and closed it at the end.
- Four desk runs by mouse, each from the title: 1440x900 Regular and 1024x768 Hard with guard-heavy orders; 1440x900
  and 1024x768 Regular on the game's proposed orders. Cards were played by both gestures in turn (drag, and press then
  press). The 1024 proposed run won three fights, took a treasure and lost the Hard fight. 0 page errors in all four.
- Every scripted frame at 1280x720 (title to both endings, shop, removal, rest, study, unknown, keepsakes).
- One run at 844x390 by touch, and the phone turned upright and back.
- One run in Chromium with WebGL switched off (no query string), first fight, 1280x720.
- The gate's own verdicts, `run/verdicts/T7.json` (commit ee8f76bc7), and the client code where a screen raised a
  question (`yard/games/pelagic/client/`).

## Findings, worst first

1. **With WebGL off, the fight's stage is blank and throws.** (worst 3; LN2038, LN2049)
   - Where: any fight, in a browser with WebGL switched off. Figures, places and the fall's stage are gone; plates,
     intents, hand and END TURN stay. 313 page errors "Cannot read properties of undefined (reading
     'validateRenderable')" from the Pixi chunks.
   - Why: the game's theatre now throws when it gets no WebGL2 context (`yard/games/pelagic/skin/theatre.ts`
     `makesWebgl2`). The shell then draws its fallback, `StandardStage`, which is Pixi asking for WebGL, and that fails
     the same way. `cinema/available.ts` only checks that `WebGL2RenderingContext` exists. Round 1's fix and its test
     pass without reaching this path. The flat stage LN2049 names is not built.
   - See again: start Chromium with `--disable-webgl --disable-webgl2 --disable-3d-apis`, open the build, start a run,
     enter fight 1. Ask `T7-webgl-context` (harness) is open.

2. **Explanations reach the wiki only from cards and offered keepsakes.** (worst 2; LN496, LN537, LN2010, LN2011,
   LN2061b, LN2064a, LN2092, LN2094)
   - Hover and right-click hold work everywhere I tried (LN536 holds). WIKI shows on a held explanation only for a
     card (`c:`) and for a keepsake offered as reward or treasure (`r:`).
   - No WIKI on the held explanation of: the hunter and each kin (their plates), intent chips (Call, Strike), the
     Inked chip, the fall, END TURN, Bite, Ink, Mana, Hand limit, Spent pile, Maren's plate, and the shop's keepsakes
     (Pumice). The wiki has pages for the foes (`e:hunter_a1_first_stragglers`, `e:kin_squid`), but the anchor the
     tip reads has no `data-thing` page id. The fall's anchor carries the bare id `the-fall`; the wiki's page is
     `t:the-fall`.
   - No rule word anywhere is an anchor (`[data-term]` is on no page): the client gives the shell no
     `GameWords.terms`. So there is no RULES control on the title, run bar or settings, and a held explanation holds
     no word to hover into (LN537's nested words fail).
   - A keyword printed on a card (Glow, Joins) shows its own explanation on hover. A left click on it does nothing,
     and a right click holds the card's explanation, not the word's (LN2011's "click opens the wiki" fails).
   - See again: fight 1, hover then right click each thing above; look for WIKI.
   - Fix side: LN2092 and LN2094 give the wiring to this round's fixer (terms, wiki, page ids on anchors). Where a
     term is missing from the wiki: asks `T7-run-terms`, `T7-pile-terms` (gameplay), `T7-stop-thing` and
     `T7-keyword-case` (harness).

3. **Right click on an offered card shows no upgrade.** (worst 2; LN528, LN2064a)
   - Where: reward page (Vent Shrimp, Krill, Pyrosome, Feather Star) and shop (Jet Away, Flashlight Fish). The held
     explanation shows the card as it is and WIKI, never "becomes" with its practised face. The wiki page does show
     both forms, and the study page shows each card beside its practised form.
   - Why: the client gives no `GameClient.upgradesOf`.
   - See again: win fight 1, right click a reward card.

4. **Bold rises and nothing on screen says why.** (worst 2; mechanic synthesis 3.2 step 5 and 3.4, LN172)
   - The preview says only "The hunter grows bolder: Bold rises by n." No line before or after END TURN names the
     cause. The engine's rule (`mechanics/fall/round.ts` `readBold`): the hunter lost no health while a follower that
     could have struck did not eat. The synthesis asks for the cause before End turn and a line after.
   - Seen: 1024 Regular proposed orders, the Hard fight (The Long One with Threads): Bold rose by 1, then 2, then 3.
     The last rise came on a turn whose preview said "0 of the hunt's strikes reaches you". Health went 14 to 0 in
     four turns, and the screen never said what raised Bold. 1024 Hard, fight 1: Bosun struck into a kin's block,
     Bold rose by 1, same line.
   - The engine's own event (`FALL_EV.bold`) carries the rise and the foe, not the cause. Naming it needs the plan's
     `about` to carry it (gameplay) or the client to derive it from the plan. No ask is filed for it; one is needed,
     to gameplay.

5. **The phone gate fails: 183 faults.** (worst 2; LN4013)
   - `screen.phone-fits`: 92 clipped (run-keepsakes 48, run-harder 11 and others), 87 rule words at 11.89 px against a
     floor of 12 (study, run-gang, fight-gang, shop, shop-removal, relic-taken), 4 text too small.
   - Asks `T7-walker-scale` and `T7-scroll-picture` (harness) claim most of these are the walker's reading. Until
     they are answered the gate cannot be read.
   - In play by touch it held: taps, drags and END TURN all took, and the run won fight 1.

6. **A held explanation on the phone is covered by the card it explains.** (worst 1; LN2009)
   - Where: 844x390, hold a hand card (Whisk). Its explanation opens with WIKI, but the peeked card covers its words
     and half of the WIKI control.

7. **No scene but the intro; the won ending is one line.** (worst 2; B5.14-scene-shown)
   - `screen.scene-shown` passes on 0 scenes. No fight has an opening, no act a closing.
   - The won ending: the place's picture, "The run is won.", a summary and TITLE. No ending pictures.
   - Asks `T7-scenes`, `T7-ending` (gameplay) are open.

8. **The boss keepsake page and the elite's keepsake reward each draw one option as if it were a choice.** (worst 2;
   B5.21-one-way-board, LN379)
   - Frame boss-relic: "KEEPSAKE", one framed Bill Chip, no other way on. Frame reward-relic: one Warm Stone, the same.
   - The gate's `screen.harder-way` passes; by LN379 a single option drawn as a choice is the fault. Ask
     `T7-boss-one` (gameplay) is open.

9. **`art.screens` band fails: 57 faults.** (worst 2; L57)
   - Figure band edges over the accepted screens' on 30 of 40 screens, strong colour under on some, 15 of 25 scenes.
     Pelagic's screens tool reads its mask from the live canvas, so `T7-cinema-mask` does not cover it. The art
     lens judges the look; I name the band only.

10. **Look-alikes.** (worst 1; B5.29-look-alike)
    - `page.look-alike` (advisory) lists 4 pairs: First Ones There with One That Hasn't Eaten and with Sea Pigs
      ("Gulp #."); Firefly Squid with The Squid Left Behind, and The Squid Left Behind with itself ("Shoal.").
    - Two kit pieces share one name, "The Squid Left Behind" (3/3 and 1/1, `yard/games/pelagic/content/kit.ts`).

11. **The kit is a word, not the things.** (worst 1; LN2016)
    - The run bar shows the keepsakes as pictures (good) and the kit as the word "KIT" with a tooltip that names its
      pieces. Ask `T7-kit-held` (gameplay) is open.

12. **Beckon's pull is not in the preview.** (worst 1; synthesis 3.2 step 5)
    - From the code: the outcome lines (`client/fight.tsx`, `client/turn.tsx`) name deaths, the hunt's Eat and Bold,
      never a Beckon's pull. No Beckon foe came up in my runs, so this was not seen on screen.

13. **Scry's spoken name says "discard".** (worst 1; B5.21-words)
    - The legal name is "keep nothing; discard Nip" while the page says BOTTOM. Ask `T7-spoken-names` (harness).

14. **Controls under other controls.** (worst 1; L140)
    - `screen.covered` (advisory) lists 20, e.g. fight-aim's "Play Nip on Pack Squid" under the hunter's plate.
      `screen.clipping` passes.

15. **Hard and unexplained more than dull.** (worst 1; tuning)
    - Five runs, five losses by fight 4. Guards die most turns and feed the kin. The fights do vary on seed 23
      (Pack Squid, Jelly and Threads, Lancetfish, The Long One), so the run did not read as one fight three times.
      The losses that felt unfair came from Bold (finding 4). Ask `T7-same-fight` (gameplay) is open.

## The rules I saw hold

- **The preview tells the truth.** 75 END TURNs across the four desk runs: each preview's reach, the Bite, the ink's
  bill (0, 2, 4, 6), deaths, the hunt's meal and Bold's size matched what followed. `page.says-true` passes on 19962
  claims. (B5.29-page-says, LN2061d)
- **Both gestures.** 49 plays in the 1024 run (24 press-then-press, 25 drag) all took. While Nip is held every foe is
  marked. (LN503, LN2061c)
- **Removal.** Shown only on a click, 9 cards (no basics), BACK "Back to the stock: nothing is cleaned out, and
  nothing is paid.", catch 75 before and after. (LN539, LN2064b, LN2089)
- **Basic sources and BALANCE.** Plus and minus on each colour take and show the count. With a Heat added, BALANCE's
  tip says "You hold 7 sources; the button says 5. 5 sources: 3 Glow, 2 Drift, for a curve of 1.5."; pressed, it
  removed the Heat and a Drift. (LN2005, LN2006, LN2086b)
- **Plays like Magic.** One source a turn, mana by colour, followers with power and toughness that strike or guard, a
  hand limit. A Magic player reads it on sight; the fall and Bold are the game's own. (LN2003)
- **Title and intro.** The title gives the hook alone. Three pictured intro screens of 15, 15 and 18 words.
  (LN2064d, B5.24-intro-pictured, LN2045)
- **Ways on.** The Unknown's two ways each show their price and gain on the button. The map names each stop's kind,
  the Hard fight included. (B5.24-harder-shown, L20, LN22)
- **Pay and shop.** 15 catch a fight; one shelf of 5 cards, 3 keepsakes and removal. (LN2090)
- **Phone.** Played whole by touch; upright it says "Turn the phone.", turned back the run is where it was. (LN2009 in
  part, LN4014)
- **Marks.** A card's colour cost is the colour's mark (Whisk's Glow ring); a kin's Guard is drawn as a bar, not a
  shield. I saw no second mark for one thing. (LN2052, LN2086a, LN2088)
- **Money and tips.** Catch is on every page; every control I hovered had a tip. (LN294, B5.4-tip-every-control)

## The owner's rows for this stage

| Row | What I saw |
|---|---|
| L20, LN22 | Hold: the map names each stop's kind; the gate passes. |
| L57, L58 | `art.screens` band fails (finding 9). Art lens. |
| L60, L108 | Hold: fight words at rest at most 18 of 30. |
| L74 | Hold: intents are a mark and a number; statuses are chips under their owner. |
| L100 | Gate passes. The one scry I met came with an empty hand, so not judged by play; END TURN dims while it waits. |
| L140 | `screen.clipping` passes; 20 controls covered (finding 14). |
| B5.13-resize | Gate passes. |
| B5.21-words | Scry says "discard" (finding 13). |
| B5.22-period-talk | Not judged: the words lens. |
| B5.24-harder-shown | Hold (ways on). |
| B5.21-one-way-board, LN379 | Fail on the boss and elite keepsake pages (finding 8). |
| B5.24-intro-pictured | Hold. |
| B5.26-licence | Gate passes. |
| L61-dress, L61 | Hold: END TURN keeps its words; the controls are drawn in the sea's own look. |
| B5.14-scene-shown | Fail in spirit: no scene but the intro (finding 7). |
| L57-figure-size | Gate passes. |
| B5.29-page-says | Hold (75 previews). |
| B5.29-renders | Gate passes; every card I met drew in hand, laid and offered. |
| B5.29-look-alike | Advisory fails, 4 pairs (finding 10). |
| B5.4-tip-every-control | Hold. |
| B5.21-card-words | Gate passes, longest 34 of 40. |
| LN294 | Hold. |
| LN381 | Not a looker's: the edge from T4. |
| LN4011, LN4012 | Gates pass. |
| LN4013 | Fail, 183 faults (finding 5). |
| LN4014 | Hold. |
| LN2003, LN2005, LN2006 | Hold. |
| LN2009 | Holds by touch; the held explanation is covered (finding 6). |
| LN2010, LN2011 | Fail in part (finding 2). |
| LN2016 | Fail in part (finding 11). |
| LN2018 | Not judged: the art lens. |
| LN496, LN536, LN537, LN528 | LN536 holds; LN496, LN537, LN528 fail (findings 2, 3). |
| LN503, LN539 | Hold. |
| LN172 | Bold's count is not explained on screen (finding 4). |
| LN202 | No sound; held at J1 and G5. |
| B5.27-run-page | The run page is the slope with its stops; not judged further. |
| B5.26-send-up, LN412, LN494, LN520, LN593, LN617 | Nothing seen against them in play. |

## Asks needed that are not filed

I write only this report and my notes, so I file none. These need a line in `run/asks.jsonl`:

- To gameplay: the end-turn plan's Bold event carries its cause (which follower could strike and did not eat, or
  that the hunter lost no health), so the preview and a line after the turn can name it (finding 4).

## Late notes

Read at start, at each notes append (21:14, 21:50, 22:05) and before finishing: LN2001 to LN2094, none added while I
worked. Each row's disposition is in my result.

## Not done

- Frame time (LN2048) was not measured.
- No Beckon foe met; finding 12 is from the code.
- Sound (LN202) not judged: held at J1 and G5.
- The look itself (L57, L58, LN2018, LN2054, LN2056) is the art lens.

## Done and open

Done: four desk runs by mouse at two sizes, the frames at 1280, a phone run by touch, a run without WebGL, the gate
read. My server and browsers are closed. Nothing in the lane was changed.

Open: findings 1 to 15 above, worst first. Finding 1 waits on `T7-webgl-context`; finding 5 on `T7-walker-scale` and
`T7-scroll-picture`; findings 2 and 3 are this round's fixer's (LN2092, LN2094); finding 4 needs the ask above.
