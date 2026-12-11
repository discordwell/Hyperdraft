# Her Mark, stage 4 wave d: an independent look

Run: 2026-12-11, branch `yard-her-acts` at acd85da72 (wave d as integrated, `her-mark-4d.md`). I changed no code and
moved no record. Log: `her-mark-4d.look.notes.md`. Shots, saves and my tools: `yard-hm-scratch/acts-d/look/`
(`shots/`, `saves/`, `driver.ts`, `c.sh` and the small scripts beside it).

## Verdict

**The words of this wave hold on every route I played. The staging does not yet.** A new player can follow the story
from Ida's paper to the doorstep without a document. Big Sal's ledger page, the Ragman's witness line, the day-9 news,
the Vault close, both seams, the Ball's tip, the house's "One of those windows is yours." and the ending all agree with
each other on all of my routes. Every line had a face beside it.

Would the owner, who asked for a story that holds together from pieces, say this wave's part does? Not yet. He would stop
on three things, each met in an ordinary run:

- In two of the Ragman's three forms, Dot is "out" but still walks around inside her vault bars or her pigeon loft
  (finding 1). This is C1's main picture, and the checks cannot see it.
- A strong run reaches the Ball with *Serve the papers* already full. Ashworth is then never seen at the Ball, and the
  act's villain scene is skipped (finding 2).
- The Ragman's close shows the open wire cage in the loft on every route, including the Roofs and the Vault, where Dot
  was never in a wire cage (finding 3).

The first fix is in the client's stage. The second is a content rule, and it moves no number. The third is a picture.
Once all three are fixed, I would say yes.

## How I looked

I ran `pnpm wiki:build` (375 pages). Then I built the client with
`YARD_ART_OUT=<yard-wb>/art-runs/yard-noir/final/B-frozen-words3 pnpm client:build` (773 keys: 676 real, 97 drawn;
content 153cb73587dac0ba). One Chromium (Playwright's new headless mode) served the build on port 4941, with my commands
on 4942.

- **Who played what.** The expert bot played fights only. It decided from the page's own save and pressed the real
  controls through `e2e/drive.ts`. I made every day choice, reward press and story press by mouse, and I read every story
  string.
- **By hand.** I played both seams straight through at 1440. In fights I played the house's last rite step by mouse (I
  spent Index Cards on *Say the words*) and every losing END TURN.
- **Saves.** Late screens came from my own route's saves and from frames in the record (`loops/frames.jsonl`), which I
  loaded as runs.
- **What I read first.** WORDS.md, VOICE.md and the integrator's report. I read story v3 `BUILD.md` section 5 and
  `BUILD-WORDS.md` sections 3 and 4 only after I had played.

| Route | Start, size | What it covered |
|---|---|---|
| 1 | NEW RUN, Regular, seed 2634751588, 1440x900 | The intro, Dot's room. Act 1: Cigar Box, Big Sal (*sal_page*), the Jungle, Water Tower (optional filled), Tar Street, Twelve Dollars, Wedding Band (Sorkin's tickets), day 9, Packard, No Name on the Tag, rest, the Vault (forced). The 1-2 seam by hand. Act 2: all of it to Sluice Gate Nine. The 2-3 seam by hand. Act 3: the Ball (opened already served), Man in the Rain (not named), Mirrors, Reading Room, New Lamp, Choir, Dead Cart, Shell Game, the house (bell, candle, chant). Won |
| 2 | The Roofs (`run/newcomer/regular/1056017/191`: warned, Sal's page, Sorkin's tickets), 1440 | The Roofs live to its close and on into Act 2 |
| 3 | The Ledger Cage (`run/expert/regular/1056003/106`: the letter found, no page, no tickets), 1440 and 1024x768 | The Cage live, beat by beat, to its close |
| 4 | The Ball without Sal's page (`run/expert/regular/1056003/307`), 1024 | The Ball from its first frame to its close |
| 5 | NEW RUN, Hard, fresh profile with `?record=1`, 1024 | The notice, the intro, the cold open, the wine cellar, day 3 |
| 6 | Route 1 again from its first reward, 1024 | Cigar Box, Big Sal's close, the casebook |
| Losses | The house at 1 HP (`run/newcomer/regular/1056101/831`), the Hard Vault at 2 HP (`…/hard/1056052/201`), 1024 | Room 9 for Acts 3 and 1, the lost account |
| Ending | Route 1 live; the house's beat 3 (`run/expert/regular/1056010/776`) finished live; the record's five ending frames at 1024 | Every ending picture, both last images |

No console error showed in any session. I closed the browser and both servers.

## The whole game against the documents (title to ending, each route)

**Met that the documents say should not be:**

- Dot inside her bars or loft after she is out (the Vault, the Roofs: finding 1).
- The Ball's first beat skipped on a strong Regular run (finding 2).
- One close picture, with the wire cage, for all three Ragman forms (finding 3).
- "X turns into X" on three rival tips (finding 4).
- Ashworth called "Ashworth" and "Alderman Ashworth" in the log within one fight.
- Graves on the butler's paintings and the Reflection on Ashworth's: wave c's rulings, as ruled.
- The integrator's list stands: the chassis's log lines, the elites' pay, and the road kid's "Old Tuesday sent me." on
  three cards.

**Not met that the documents say should be** (I confirmed each; the integrator lists them too):

- Dunne's hat reads as nothing (finding 5).
- No masthead on the cobbler's paper.
- No form under the clerk's pen in Act 3's opening.
- No banner at the Ball.
- No picture of Ashworth pointing at the window. His line now carries it.
- No `panel.end.windows` in the ending.
- No Peacoat close picture. His bust holds his jaw beside his line, which carries it.

## What I understood, scene by scene (this wave's scenes)

- **The intro and Dot's room.** Ida cannot read. Her daughter was taken by the Ragman for a debt, and the paper was
  witnessed by "A. Sloane, Fourth Pct.", the man she is asking. Augie: "I read her all of it but my name." Cold and clear,
  at both sizes.
- **Big Sal's Back Office (C1).** Sal: "Sloane. You come to pay, or to borrow?" The close is a ledger page in Augie's
  bandaged hand, set in code: TAR STREET · COLLECTED FOR THE RAGMAN / PRUITT, IDA · ONE GIRL, ON ACCOUNT / OCT. 1921 ·
  WITNESS: A. SLOANE. Sal says: "There's your Pruitt. Look who witnessed it. Tear it out if you like, Sloane. It's still
  owed."
  - The casebook's line: "You tore Ida's page out of Big Sal's ledger."
  - What I understood: Augie's name is on the debt, and he takes the page.
  - The page is legible at 1440 and 1024. The receipt shows no exhibit, as listed.
- **Day 9 (C1).** In the office, the road kid at the glass: "Old Tuesday sent me. The Ragman's men grabbed the girl
  you're after down at the yards this morning." A birdcage is chalked on the door. The casebook: "The Ragman's men have
  Dot. One of them joins every case."
  - What I understood: Dot ran, was caught, and the Ragman holds her. That sets up the boss.
- **The Ragman, three forms (C1).**
  - Each opens on "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." It is said beside
    his face, with Dot caged in the picture.
  - The Vault's beat 2: "Reading my tickets, Mr. Sloane? Every one's a debt."
  - When the gate step fills, Dot moves to Augie's back. In the Vault and the Roofs she brings her bars and her loft with
    her (finding 1). In the Cage she comes out on her own figure.
  - The close in every form, beside the laughing, chained Ragman: "You think it was my money, Mr. Sloane? Go up Crown
    Hill and ask for Ida Pruitt's paper."
  - What I understood: the debt goes higher than the Ragman. Clear.
- **The 1-2 seam (by hand).** A ledger of "A. Sloane" rows, then the book burning: "I signed the Ragman's papers for two
  years and never read one." The heal, ACT TWO. Ida at her door, refusing the paper Augie holds out: "Keep it, Mr.
  Sloane. I won't have it in the house." Dot in the office: "Half the miners at Number Nine signed one of these, mister.
  They're still paying on them." Hale's poster at No. 9, then Section Four. It reads cold.
- **Sluice Gate Nine (item 5).**
  - Hale: "Come on in, Mr. Sloane. The water's fine." and later "Mr. Ashworth has been very generous to this city."
  - Each Diver wears a shield chip with Hale's face and 12, and Hale shows the Block. Clear.
  - A small dark-green cap lies at the water line by Augie's back foot and rises with the water. I took it for a scrap.
    Nothing told me it was Dunne's (finding 5).
  - Close: the paymaster's book, «Ashworth Trust» on both pages.
- **The 2-3 seam (by hand).** Hale's glove, sash and carnation in the water. The men up at dawn. THE HARROW LEDGER: MAYOR
  LOST IN MINE FLOOD · GORSKI ELECTED · ASHWORTH TRUST SAYS MINERS STILL OWE. ACT THREE. Dot reading in the office. Ida's
  paper, «PAY TO THE ASHWORTH TRUST», with Dot's "We can sue the Ashworth Trust over Ma's paper. You're the witness." The
  clerk's window, the road, then the Ball with its name over the first frame.
- **The Ball (C1's eighth exhibit, item 1).**
  - Route 4 (no page) opens at the lectern. Ashworth, small, upstage, with his name plate: "Ambrose Hale gave his whole
    life to this city." His face disc is cut from his lectern figure and reads as him.
  - The tip: "6 of boot or lips. When it fills, the next wave comes in and "Out the side door" turns into "Back away from
    the mirror" (4 of book)." Under it: A brass lamp pin · Mr. Ashworth's letter · Walt Pacek's reports · C. Ashworth's
    signature. Plain, and the exhibits read as evidence.
  - Route 1 (with Sal's page) opened already served (finding 2).
  - The close: a gray-coated man with the papers under his arm, stepping into the mirror.
- **The house, beat 2.** "Come in, Mr. Sloane. One of those windows is yours." It is said beside the open glass full of
  silhouettes. Wave c's finding 1 is answered in the words.
- **The ending (K7).**
  - THE HARROW LEDGER: ASHWORTH TRUST CLOSES ITS DOORS / ALDERMAN ASHWORTH MISSING, beside a crutch.
  - The court, with Augie's line by his bust: "I swore to what I'd witnessed, and the court threw out every debt in his
    books."
  - The doorstep: Ida's "What's it say?" and Dot's "Nothing now, Ma.", each by her own bust.
  - Tuesday alone with the harmonica, or handing it to Joe.
  - What I understood: whole, and it pays Act 1. It plays itself out in about 12 s (finding 6).
- **Room 9.** Act 1: "You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top." Act 3: "A
  man walked into a mirror? Tell it again, and leave the mirror out." Both are Strand's, by his face, legible at 1024.

## Findings, worst first

1. **Dot keeps her cage after she is out (C1, the Vault and the Roofs, live).**
   - What I saw:
     - Route 1, live: after *The vault door* filled, Dot slid to x 0.04 at Augie's back. She grew to full size and
       stayed drawn inside the vault's bars, with her DOT PRUITT plate, for the rest of the fight (shots
       `cmp-dot-vault.png`).
     - The Roofs, live: after *Across the pigeon lofts*, she stood at Augie's back inside her pigeon loft
       (`61-roofs-out-live.png`).
     - A reload of the same Vault state draws her free (`cmp-vault-reload.png`). So does every frame of the record,
       which loads each frame fresh. That is why `frames.test.ts`, `act1-enemies-spine.test.ts` and `pnpm gfx` are
       green.
     - The Cage is right live: its beat 2 has no Dot, so beat 3 draws her anew.
   - The cause: `client/src/stage/director.ts` `putExtra` (753-799). It keeps a bystander's rig by its key `p:dot`
     (`stage/scene.ts:187`) and never renames it, so a later beat's `drawn` (`dot_vault` to `dot`) is ignored.
   - The fix belongs to the client. A kept rig whose figure changes takes the new figure. The regression test plays a
     beat change live (not a fresh load) and reads the figure drawn.
2. **The Ball can open already served, and Ashworth is never seen there (route 1, Regular).**
   - What I saw:
     - The log: "Ashworth: “Ambrose Hale gave his whole life to this city.” … Head Start triggers. Fill: 2 on Serve the
       papers (6). Serve the papers is filled. Alderman Ashworth: “Thank you, Mr. Sloane. I'll read every word.”"
     - The eulogy is spoken under the seam's road picture. The first frame is beat 2: the lectern empty, the Guests out
       of the mirror, and the thank-you said by a disc of a man not in the room (`115-ball-open-1.png`).
     - A player on this route never sees Ashworth in Act 3 until the house, and never serves the papers.
   - The sum: the lamp pin (1) plus three exhibits (the cap) plus the relic Head Start (2) is 6 of 6
     (`act3/spine.ts:71-77`). On Hard (7) it stays one short. Sal's page makes the cap of three easier to reach, and a
     well-played run gathers the most.
   - No number moved here. Two options:
     - The opening beat's figure and line play before turn-start fills.
     - A content rule: a story step's start can never fill it.
   - Listed for the maintainer and the tuning wave.
3. **One Ragman close picture for three places.**
   - The close in every form shows him chained and laughing on the loft floor, with Dot beside an open wire cage. It
     fits the Cage and arguably the Vault, which ends up the loft stairs.
   - On the Roofs, Dot was in a pigeon loft on a rainy roof, and the fight ends "Down the fire escape". The close then
     puts Augie indoors beside a cage she never stood in (`166-roofs-close.png`).
   - On the Vault she was behind bars, not wire.
   - The words are one for all forms, which is fine. The picture is for the art run: one close per form, or a close that
     shows no cage.
4. **The rival tips still word a Rewrite the chassis's way (item 3, missed in the client).**
   - At Sluice Gate Nine, *The water rises*: "If it fills: The paymaster's book turns into The paymaster's book. What
     you've put on it stays. Beat Mayor Hale and it stops." (`110-sluice-rival.png`).
   - The same code gives the study's butler "The locked cabinet turns into The locked cabinet" and Pour Night "Get the
     men out turns into Get the men out of the forms".
   - The wiki says it right: '"The paymaster's book" now asks 6 of lens or book'.
   - The code: `client/src/encounter/band.ts:275` builds the rival's result from `shared/theme/symbols.ts:325` ("{step}
     turns into {to}…"), not from the words the protocol now uses. A test reads every rival tip that names a Rewrite.
5. **Dunne's hat reads as nothing.**
   - At 1440 it is a dark-green cap about 35 px wide at the water line, next to Augie's back foot (`cmp-hat.png`). At the
     highest water it sits under the water band.
   - Nothing ties it to Dunne, whose green suit the player saw once at the Rally. I took it for debris.
   - A stand-in, as listed (`fx/dunnes_hat`). The art run should paint it where it can be read, by the open wheel.
6. **The ending runs itself out.**
   - Through the cutscene player each picture holds 3 s, or 250 ms a word. The ending goes from the Ledger to YOU WON in
     about 12 s with no press.
   - The last image (Tuesday alone, or with Joe) holds 3 s. On route 1 I read the court line, looked at my notes, and
     came back to the account.
   - The seams pace the same way. For the last picture of the game, the owner may want it held until a press.
   - Not a defect against the plan ("a press goes on"). Listed for the owner's eye.
7. **Smaller things.**
   - The Cage's beat 3: Dot stands at 0.04 and Augie works the book at 0.12. His coat covers half of her at both sizes
     (`cmp-cage-1024.png`).
   - The Cage's beat 1 at 1024: her cage at 0.84 is mostly behind the Ragman, and her plate sits on his coat (the base's
     placement).
   - One man, two names in one fight's log: "Ashworth:" for the eulogy and "Alderman Ashworth:" for the thank-you.
   - Act 1's boss relic **Lamp Pin** and Act 2's exhibit **a brass lamp pin** are two things with one name. On route 1 I
     held the relic for all of Act 2 before finding the pin (the base's).
   - Act 3, route 1, day 8: "“The Dead Cart” goes cold and is gone. New lead: The Dead Cart". It is the same widow, the
     same morning (wave c's finding 3, unchanged).
   - The house on route 1: the expert sat 24 turns at *Say the words* 1 of 2 (Grit 280, cards for 284 damage). I filled
     it by mouse. This is wave c's finding 5, for the tuning wave.
   - At 1024 on the new-run screen, HARD's tooltip covers REGULAR when the pointer rests where NEW RUN was.
   - The wiki's flags page: "the Graves does “Hesitate”", with an article before a man's name. On the Ball's page, "The
     special police's pay" is capitalized in the middle of a list.

## Checked and sound

- **No "carbon".** No string a player reads says "carbon". In the bundle it is only art keys, a color token and the
  journal's panel key, and `plainLine` strips that key from the log and the live region.
- **Faces.** Every line I read had a face beside it. No person stood on another person's painting outside wave c's two
  rulings.
- **Flags as sentences.** The wiki says "It starts with 1 if you found a brass lamp pin under the seats at the union
  hall", "If you have Mr. Ashworth's letter when the fight starts", and "It starts with 3 if you know the drowned man at
  the morgue is Whistling Joe Mercer." The log says "C. Ashworth's signature: You found C. Ashworth's signature in the
  deposit books."
- **Nothing clipped at 1024x768** on this wave's screens:
  - Sal's close and the casebook.
  - The Cage's beats and its close.
  - The Ball's first frame and its tip.
  - The ending's five pictures.
  - Room 9 for Acts 1 and 3, and the lost account.
  - The intro, at both sizes.
- **The seams.**
  - Esc held through the 2-3 seam lands on the Ball.
  - A reload in the 1-2 closing comes back to CONTINUE, then Section Four.
  - Instant with Reduced motion: the 1-2 seam took 27 s. The cutscenes keep their pace, as in 4a to 4c.
- **Old saves.** An Act 1 save on the trunk's content of 2026-12-07 (908813233306f83b) shows "This save was made by a
  different version of the game." and no CONTINUE. A player mid-run loses that run when this ships, as at every content
  wave.
- **Run recording.** On a fresh profile with `?record=1`, the notice shows on the new-run screen. After the first fight,
  POST `runlog` returned 204.
- **The wiki.** Graves's and the Ball's pages open behind their spoiler. Every Rewrite sentence on the wiki is in the new
  wording.

## For the maintainer

- Finding 1 is the client's stage. It is C1's own picture. No check sees it, because every frame check loads fresh.
- Finding 2 needs a content rule or an engine order, not a number.
- Finding 4 is item 3's rewording carried to the client's rival tip.
- Findings 3 and 5 are pictures for the art run.
- Finding 6 is the owner's call.
