# The words build, looked at with the owner's eyes

Build: `art-runs/yard-noir/review/play-build-words` (branch `yard-words-build`, commit 0656ce6dc), served by `tools/play-server/serve.ts` on port 4871. Played in Chromium (Playwright's, new headless on the GPU), by mouse, on new profiles:

- Profile 1 at 1440x900: Hard, title to the end of Act 1's boss (Act 1 won on day 12, 22/70), through the Act 1 closing panels and the Act 2 opening. Lost on purpose in Act 2's first fight, then Room 9 and the summary. Then a second run on the same profile (Night Court opened it), to day 2's map.
- Profile 2 at 1024x768: Hard, the first three days again: the intro, Somebody's Been in Her Room, A Wedding Band (Sorkin's case), Ninth Street Shakedown.

Pages held beside the screen: `docs/yard/noir/words/owner-lines.md` (the page) and `first-run.new.md` (the table's run). Screenshots are in `yard/notes/words-build-look-words.shots/` (written below as `shots/`). Every word on every screen and every tooltip I pointed at was read; the fights' log and the screen-reader line were read too.

The verdict: the lines the page lists are mostly in. But the build puts some of them under the wrong face, glues two people's lines into one, still shows a close the page changed, never says the Ragman's new opening line, and keeps the whole log in its old machine words. The owner said "claudeslop". He would hit the worst of it on day 2.

One root cause behind findings 2 and 3: `first-run.new.md` (the table) and `owner-lines.md` disagree on Act 1. The table's screen 50 still has the old Tuesday close, and its screen 109 has no Ragman opening. The build followed the table.

---

## 1. Two people's lines glued together under the wrong face (day 2, the first lead card the owner reads)

- **The Fire Bell's card** shows the **landlady's** face in its corner and says: "Here's one for nothing. Mr. Sloane! Fire on Tar Street, and no engine's come! Dot's friend Lottie is still up there!" The page gives "Here's one for nothing." to the landlady, on **Sorkin's** card. It gives "Mr. Sloane! Fire on Tar Street..." to **a neighbor shouting up from the street**. On screen the landlady shouts the neighbor's line about herself, and calls a fire a free tip.
  `shots/034-lead-firebell.jpg`, `shots/crop-firebell.jpg`
- **Sorkin's card** has the landlady's face and loses her lead-in: "The Ragman's people pawn at Abe Sorkin's, and somebody's been in his back room." `shots/035-lead-sorkin.jpg`, `shots/c7.jpg`
- The cause is in the content: the lead-in hangs on the landlady's close (`hands.says`). It goes on whatever lead her close hands on, and on Hard that was The Fire Bell. At 1024 it landed on A Wedding Band: the landlady says "Here's one for nothing. Ida Pruitt pawned her wedding ring at Sorkin's to pay the Ragman." The close's pin showed Sorkin's face for that same lead. `shots/028-after-pick-b.jpg` (the close's pin for The Fire Bell, with the neighbor's face), `shots/209-s-close.jpg`, `shots/sheet-s-leads.jpg`

## 2. A changed line the owner was sent survives: Tuesday's close

On screen, beside Tuesday's face: "She had a ticket west and never used it. And she drew a mark on my pillar that ain't one of ours." The page says this is what he was sent, and gives the new line: "The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours." The picture is the one the page asks for: the tin of picks, and under them the clipping «SERGEANT SLOANE TESTIFIES AGAINST CAPTAIN». So the clipping now stands under a line that never mentions it. The picture also adds a blank ticket and a blank card. `shots/115-jungle-close.jpg`

## 3. The Ragman's new opening line is missing (and so is Dot behind the bars)

The page says the Ragman speaks from the ladder as the fight opens: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." It says Dot is behind the vault's bars at the back, and that this opens every form of the boss. On screen the boss opens on the case's name over three Debtors and a rat. Nobody speaks and the Ragman is not there. He walks in two turns later with "Reading my tickets, Mr. Sloane? Every one's a debt." Dot is never in the fight. The string is not in the bundle at all. `shots/148-after-rest-d11-c.jpg`, `shots/150-boss-wave.jpg`, `shots/152-boss-ragman-in-a.jpg`

## 4. "Who brought this lead" shows two different faces, and the water tower's bringer is wrong

On every handed-on lead I saw, the face on the close's pin is not the face on the lead's own card. The player is told twice, in two ways, who brought it:

| Lead | Face on the close's pin | Face on the card, who speaks the line |
|---|---|---|
| The Fire Bell (run 1) | the neighbor | the landlady |
| Chalk on the Water Tower (run 1) | the brakeman | Old Tuesday |
| The Packard on Pier Nine (run 1) | a sea captain | the brakeman |
| Smoke Over Tar Street (run 2) | the neighbor | June Lacey |
| A Wedding Band (1024) | Abe Sorkin | the landlady |
| Ninth Street Shakedown | a newsboy (run 2's pin); a man in suspenders (run 1's card) | Abe Sorkin (1024's card) |

`shots/sheet-pinfaces.jpg`, `shots/sheet-tp.jpg`, `shots/sheet-pk.jpg`, `shots/sheet-misc.jpg`, `shots/sheet-ninthfaces.jpg`, `shots/131-tower-close.jpg`

- **Chalk on the Water Tower**: the page gives this card to the boy from Tuesday's fire, with "Old Tuesday sent me." in front. On screen Old Tuesday's own face says "Somebody's chalking the water tower down the yards, and it ain't our marks..." with no lead-in. The casebook repeats it. `shots/122-lead-tower.jpg`, `shots/sheet-tp.jpg`

## 5. The log still talks like a machine: the table's log words were never applied

`yard/packages/protocol/src/narrate.ts` on `yard-words-build` still holds the old text for 12 of the table's entries. Two `core/observe.ts` entries were not applied either. Every one of these shows in the Log drawer (and in the screen reader's line) on an ordinary run:

- "1 spent symbol lost: no step could take it." (the table: "No step could take it, so it is lost.") Seen in almost every fight.
- "Scene: your Block stops all 5 (not an attack); no HP lost."
- "+15 gold, 129 in all." and "You gain 1 energy (4)."
- "“Ninth Street Shakedown” is pushed off the full board."
- "Out the back is Rewritten to 5 of boot or key." (the table: "turns into")
- "The rival's meter: N." / "The rival's meter is full." (in the bundle; the table: "the red track"). I killed the runner both times, so I did not see it.
- A line in no table row: "The picture changes." after "Next: …" at every new beat (`narrate.ts:383`; the census never had it).
- **A cut name survives**: "ACT TWO: BLACK WATER." The table cut the act's name (`content.acts[1].name`, new: null). The log prints it as Act 2 starts. `shots/169-endturn-stuck.jpg`
- **Ids on screen**: card numbers in every log heading, such as "DAY 2 · spend Gumshoe #10" and "scry: keep Duck #4, Sucker Punch #12, Sweet Talk #7". The Ragman's summoned Debtor is logged as "**The Ragman: enemy 6 arrives (HP 8).** … Enemy 6 is defeated." (`shots/log-run1.txt`, lines 77 and 86 to 87; `shots/155-boss-t4.jpg` is the fight at that turn.)

`shots/076-log-top.jpg`, `shots/075-log.jpg`, `shots/169-endturn-stuck.jpg`

## 6. The case changes its name after you follow it

I followed **The Fire Bell**. The receipt, the log ("A case begins: Smoke Over Tar Street.") and the lost-run summary ("Day 2: Smoke Over Tar Street") all call it **Smoke Over Tar Street**. At 1024 I followed **A Wedding Band**, and the receipt and log said **Sorkin Writes Everything Down**. The table's own rule says the run names the case by the lead it followed. `shots/046-fire-reward.jpg`, `shots/174-overtip-0.jpg`, `shots/218-s-sorkin-reward.jpg`, `shots/216-s-wedding-fight.jpg`

## 7. Workshop words in the tooltips

- People carry index numbers and kind labels: "Stanley Kowalczyk 1 · Pickpocket", "the gate bull 1 · Yard Bull", "Leon Hatch 3 · Mack", "the dry squad dick 2 · Precinct Dick", "Big Sal 2", "The Ragman 5", "The Runner 2", "Nightbird 1". These names are lower-case and numbered, in the tooltips and the log. `shots/086-schtip-7.jpg`, `shots/058-stip-5.jpg`, `shots/178-endturn-click.jpg`
- The lead card's "Extra pay" tooltip: "When the case closes, you pick one of 5 cards: a Habit, a rare and 3 at **elite odds**." "Elite odds" is no player's phrase, and the string is in no table row. `shots/055-school-tip-3.jpg`
- "Goes sour: After day 5 it gets harder and pays no card. It stays **1 more days**." `shots/055-school-tip-0.jpg`
- The Fire's step tooltip: "When it fills, **the Scene does** “Flames: 8 damage to you” instead of “Smoke: 5 damage to you”." `shots/038-ftip-1.jpg`
- Machine wording: "When it fills, every Debtor flees, the Ragman's Call Another Debtor becomes Two Hooks and the Ragman's Collect becomes Hooked Pole." The intent chip itself reads "Call a Debtor".

## 8. The wiki is full of rule numbers, flag ids and role words, and keeps an old line

Every enemy tooltip offers "Press for … its wiki page", and the title has a WIKI button, so these pages are on screen.

- The case page for The Jungle Under the Viaduct reads: "Turn 2, or sooner if the room is cleared (rule 180) … (the Mack from day 9 (rule 185))". It also reads "**When it fills: Gain a card, and set tuesday_taught.**", "Pickpocket (shown as the road kid)", and "Bruiser · 18 HP / Skirmisher / Minion". The wiki has 42 "rule N" mentions over 360 pages. Its flags page lists every flag by its id (`letter_burned`, `word_out`, `ragman_warned` …). `shots/235-wiki-jungle-waves.jpg`, `shots/234-wiki-jungle-rules.jpg`, `shots/232-wiki-flags.jpg`
- An old line survives: the glossary's "Hot tip" still says "Followed, it is that elite; let go, that elite is lost for the act." (the table: "Follow it today, or it is gone for the rest of the act."). It is also in `wiki/manual.html` and `wiki/assets/tips.js`.

## 9. The shop's button is not SHOP

The page: "The buttons and the notes that teach stay plain, so the shop's button still says SHOP." On the map the button reads **THE PAWNSHOP**. Only its tooltip says "Shop". `shots/033-map-b.jpg`

## 10. Right after the boss, the Act 2 opening drops the faces

Augie's closing line has his portrait. The very next pictures put Ida's and Dot's lines in quote marks with a name in small capitals ("— IDA PRUITT", "— DOT PRUITT") and no face (`Seam.tsx` quotes every speaker who is not Augie). Act 1's panels gave the same two women faces. `shots/166-seam-4.jpg`, `shots/c14.jpg`

## 11. Spoken lines on screen that the page does not have

The page covers only the owner's route, but the board offers other leads, and each card speaks. These are the table's lines, and the owner has approved none of them:

- Ninth Street Shakedown's card: "Two fellas lean on the newsstand man on Ninth every Friday, for money he never borrowed. It's Friday." Its close: "I never borrowed a dime from the Ragman, and they've been taking interest off me every Friday since spring." `shots/083-lead-ninth.jpg`, `shots/225-s-ninth-close.jpg`
- The Paddy Wagon: "Old Tuesday sent me. A yard bull's got a drifter against a boxcar at the yards. The drifter says he knew you on the force." `shots/099-lead-paddy.jpg`
- Down in the Wine Cellar: "Our maid went down to the cellar an hour ago and hasn't come back up. Mr. Ashworth won't have the police in the house." `shots/100-lead-cellar.jpg`
- The second run's cold open, Night Court. The desk sergeant, who is not in the picture, gets a long line in a bubble: "Better be quick, Sloane. This girl says she saw Dot Pruitt run, and the Ragman's lawyer is on his way." June's close follows: "A gentleman in gray gloves came looking for her, and she ran for the Viaduct." Then June asks on a card: "There's a fire on Tar Street, at the house where Dot's friend Lottie boards. Would you go?" `shots/176-r2-g.jpg`, `shots/181-r2-close.jpg`, `shots/sheet-r2leads.jpg`
- Dips on the Trolley: "The motorman on the Cable Street trolley takes a quarter to look the other way." The Brakeman's Tab: "The brakeman at the yards saw something under the water tower. He's been drunk ever since." `shots/sheet-r2leads.jpg`, `shots/215-s-lead-brake.jpg`
- After a death, Room 9: Strand's "Sign it where it says witness." Act 2's bouncer: "Coat room's closed, pal." `shots/171-room9.jpg`, `shots/170.jpg`

## 12. Two of the table's teaching notes never show

On day 3 (both profiles) the office showed no "Instead of a case today, you can rest, study or shop." The map never showed "This one goes cold after today." That held on run 1's day 2, too, with The Fire Bell on its last day. Only the cot's own tooltip explains a day off. `shots/051-office-d3-idle.jpg`, `shots/053-map-d3.jpg`, `shots/220-s-office-d3.jpg`, `shots/221-s-map-d3.jpg`, `shots/033-map-b.jpg`

## 13. The period names on their plates

- On screen: the Jungle Buzzard, the road kid, the Yard Bull, the gate bull, and the steps Not a bull and Out past the bulls. The names show only under the pointer; the plate itself shows HP only.
- **The road kid** is the stock Pickpocket picture, the same green coat, yellow scarf and dangling watch as every pickpocket in the act, so his picture does not show what the name means. "Not a bull"'s own tooltip calls him a Pickpocket: "every Jungle Buzzard flees and every Pickpocket flees." `shots/104-jungle-fight.jpg`, `shots/105-jtip-0.jpg`
- **Mack** never came into run 1's jungle (Yard Bulls came instead). In run 2 the intent read "Whistle: 1 Mack arrives", but the man who walked in was "Leon Hatch", with "Mack" only as a kind label after his name.
- **Telephone Slug** was never offered on my run, so I could not check it on screen. The name is in the bundle.
- No period word is on any button or note I saw. The one button the page names is wrong (finding 9).

## 14. The second run on the same profile: what is no longer shown

- Gone, as intended: the new-run screen's record line, the four intro panels (black goes straight to the fight, with "NIGHT COURT" over its first frame), the first-fight showing and its notes, the office's and map's notes, and the district names on the map. `shots/175-run2-0.jpg`, `shots/sheet-r2.jpg`, `shots/182-r2-office-d2.jpg`, `shots/183-r2-map-d2.jpg`
- Also gone, and stated nowhere: the **ACT ONE** card. It rides on the intro panels, so a second run opens with no act card at all.
- Nothing old came back. The cold open differs (Night Court), so its lines are new to the owner (finding 11).

## 15. Room 9 and the summary after the death

Room 9 shows one line, "Sign it where it says witness.", beside Strand's face, with «ROOM 9, FOURTH PRECINCT» on the picture's corner. The summary says "You lost." and has a lost tile whose tooltip is "Day 1: Last Call at the Gilded Bell / You died here. HP 65 to 0." No old line survives here. `shots/171-room9.jpg`, `shots/173-after-room9.jpg`

## 16. What matches the page (checked, no action)

- The intro: panel 2 is Ida's line, panel 3 Ida's, panel 4 Ida's and then Augie's, each beside the right face. The witness line is painted large on panel 4. `shots/012-pro-10.jpg`, `shots/202-s-o5.jpg`
- These lines are the page's, under the right face: the landlady's fight line and close; Sorkin's fight line and close; Lottie's close; Tuesday's card (with "Old Tuesday" under his face the first time) and his two fight lines; Sal's three lines, with the ledger page painted; Mrs. Daly's, the cobbler's and Mrs. Kowalczyk's cards; Stanley, the Professor and the trolley pair; the day 9 boy at the door, with the chalked cage; the brakeman's two lines; the Ragman's "Reading my tickets…" and his close. `shots/057-sorkin-fight.jpg`, `shots/071-sorkin-close.jpg`, `shots/141-sal-boys.jpg`, `shots/146-sal-close.jpg`, `shots/095-school-close.jpg`, `shots/119-office-d9.jpg`, `shots/124-tower-fight.jpg`, `shots/131-tower-close.jpg`, `shots/164-ragman-close.jpg`, `shots/054-lead-school.jpg`
- The Act 1 closing: four pictures, and Augie's line comes on the third with his portrait (the content and `Seam.tsx` agree). I saw pictures 1 and 2 with no words. The line was on screen at the third picture's time, but the third and fourth pictures moved on before I photographed them.
- At 1024x768 every line fits, no word is cut off, and no note covers a line. The defects at 1024 are the same as at 1440 (findings 1, 4 and 6). `shots/203-s-act.jpg`, `shots/211-s-office-d2.jpg`, `shots/213-s-map.jpg`, `shots/223-s-ninth-fight.jpg`
