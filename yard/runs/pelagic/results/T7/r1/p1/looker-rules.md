# T7 r1 p1, looker-rules

Lens: does the slice do what the rules and the owner's rows say. I looked on my own and did not trust the builders'
summaries or tests. I fixed nothing and changed no code.

## What I looked at

- The `--build` of the lane at f66165d0 with the p0 fixer's uncommitted changes (built 16:27), copied to my scratch
  folder and served there with the bundled play server. The server is stopped and every browser is closed.
- Played six runs by mouse from the title, each action by its own gesture. Card plays alternated a drag and a press on
  the card, then a press on its place. Three policies: guard (1440x900 Regular, 1024x768 Hard), strike (1440x900
  Regular, 1024x768 Hard), and Bite each turn with guards (1440x900 and 1280x720 Regular). The last two won one and two fights,
  took the rewards, and lost a later fight. Every run added a Heat source and pressed BALANCE before the first fight.
- Played one run by touch at 844x390: a tap on the card, then a tap on its place, END TURN by touch, a run to its end,
  then the phone turned upright and back.
- Opened the first fight three ways without WebGL: WebGL switched off in the browser, the same with `?nowebgl`, and
  `?nowebgl` alone.
- Logged, at each End turn, the preview's tip and the health that followed (over 40 turns). Read every distinct tip the
  runs met.
- Read the client against synthesis sections 3.1 to 3.5, the as-built record, the terms, and the rows placed at T7.
- I did not reach a shop, a rest, an Unknown, the boss or a won ending live. For those pages I read the gfx frames and
  the other lookers' reports.

## Findings, worst first

No finding stops a player from going on.

**3. Without WebGL in the browser, the fight stage is blank and the page throws on every frame (LN2038, LN2049).**
In Chromium started with WebGL switched off, the fight shows no figure and no backdrop: only the chips, plates, hand
and buttons. The page threw "Cannot read properties of undefined (reading 'validateRenderable')" 224 times by the time
the fight had stood a few seconds, and 255 times in a second try. The stage probe still lists four figures with boxes, so a check that reads the probe
sees nothing wrong. With `?nowebgl` the same browser draws the flat stage (Maren, the squids, the kelp) with no error.
The cause is in the shell: `yard/packages/shell/src/cinema/available.ts` asks only whether `WebGL2RenderingContext`
exists, and it exists even when no context can be made. The 3D stage then fails outside React's render, so
`TheatreFallback` in `yard/packages/shell/src/stage/Stage.tsx` never takes over. A browser on a blocked GPU meets the
same thing. To see it: start Chromium with `--disable-webgl --disable-webgl2 --disable-3d-apis`, open the build with no
query, and start a fight. Needed test: a stage check started with WebGL switched off and no `?nowebgl`, which asserts
the fallback stage and no page error. Owner: harness.

**3. The preview leaves out most of what the rules say it shows (synthesis 3.2 step 5, 3.4; LN2061 d).** Before End turn
the screen must show what dies, Bold's rise and its cause, what the hunt's Eat will take, Beckon's pull and the bill.
The strip shows two numbers: what the hunter loses and what reaches Maren. Its tip says the same in words. The blocks
are drawn as red lines, so that part holds. `yard/games/pelagic/client/turn.tsx` computes `dies`, `bold` and `eats`,
and nothing in the client draws them. No line after the turn names Bold's cause either. Seen live:
- 1024x768 Hard, the end of turn 5 of the first fight: two followers guard, the hunter loses nothing, and Bold rises
  from 0 to 1. The
  preview said only "The hunter loses 0. 7 of the hunt's 13 reaches you past your guards."
- On turns the preview read "0 of the hunt's 0", the kin ate. Squids grew from 2/2 to 4/4 and from 4/4 to 6/6, unwarned.
- The ink's bill and the Bite's price are not in Maren's number. "1 reaches you" with an ink: health 78 to 75.
  "3 reaches you" with a Bite: 75 to 70. "1 reaches you" with an ink and a Bite: 76 to 70. The buttons do name their
  price ("Bite (3 health)", "The next costs a card and 2 health"), so LN2061 d holds on the buttons and not in the
  preview.
- Guards died with no warning (the first-timer saw this too).
Every other preview number matched the health that followed. Needed test: for a draft where a guard dies, Bold rises,
the kin eat, and ink and Bite are chosen, the page names each before End turn. Owner: graphics, `client/fight.tsx`
(`OutcomeStrip`).

**2. Two strike marks teach a wrong rule.** The intent chips' lines come from `FLAG_GLYPH` in
`yard/games/pelagic/client/table.tsx`, not from the terms (LN2087):
- Through says "It passes every guard". The terms, synthesis 3.2 step 3, and the game itself say that what its guards
  do not stop goes on. Seen live at 1440x900, second fight: Lancetfish showed "Strike 6 (Through)". With Bosun and
  Rockfish guarding, the preview said "1 of the hunt's 6 reaches you", and after a Bite it said "0 of the hunt's 5".
  Maren took nothing from the strike. A player who trusts the tip never guards a Through strike.
- Beckon says "It pulls your biggest follower in front of it". The terms and `mechanics/fall/block.ts` say it pulls
  your smallest free follower, and only if nobody guards. Found by code; no Beckon came up in my runs.
Needed test: each intent mark's line is the term's line from `content/terms.ts`. Owner: graphics.

**2. The button's answer is never on screen (LN2030, LN2062 e).** Before a press the line says only totals: "You hold
6 sources; the button says 5.", "You hold 7 sources; the button says 5.", and after a reward "You hold 5 sources; the
button says 6." After the press, the button and its line are gone. So "N sources: a Glow, b Drift, for a curve of c"
and its reason never show. `mechanics/fall/gang.ts` writes the answer only once the deck already matches, and then
`buttonOffer` is null and `client/gang.tsx` draws no line. The button itself works: 7 sources became 5, and later 5
became 6. To see it: add a Heat source on the run page, then press BALANCE. Needed test: after the press, the page
shows the answer with its colours and curve. Owners: gameplay (gang.ts) and graphics (gang.tsx).

**2. The kin's Guard intent is drawn with the follower's guard shield (synthesis 3.1, LN2088).** Synthesis 3.1 says a
kin's block is a red bar and "never a shield". A kin that shows Guard ("steps in front of your biggest striker") gets
the `guard` glyph (`client/table.tsx`, the `guard` case of `chipsOf`), the same shield as a follower's guard order and
the guard chip by every strike. To see it: phone 844x390, first fight, turn 2. Two squids show a lone shield over
their heads. Needed test: no foe intent uses a follower order's glyph. Owner: graphics.

**2. The fights are the same fight, and a strike does nothing.** At 1280x720 all three fights were Stragglers: the
same Pack Squid, the same opening intents, the same map tip. The first-timer met the same. Kin block every striker, so
the hunter loses health only to Nip and to the Bite, and the Bite costs 1 more each time (2, 3, 4, 5, 6, 7, as 3.4
says). The turn that shows it: 1440x900, strike policy, turn 10. Bosun strikes, a squid blocks, the hunter loses 0, and
Bold rises for it. All three of my policies lost by the third fight on Regular. This is tuning and content, not a
broken rule. Owner: gameplay.

**1. The other order marks differ from synthesis 3.1.** A guard is a dashed line in the focus colour, where 3.1 asks
for a solid line in the follower's colour, numbered in order. Eat and tend draw no dotted line to the fall (the lines
in `client/fight.tsx` are guard and block only). Wait is pause bars where 3.1 says a closed eye. Each mark is used the
same way everywhere, so LN2088 is not broken.

**1. The story plays no scene but the intro (B5.14).** Every fight's `opening` is null (`content/fights.ts`). No act
has an opening, a closing or an ending. The map places no scene. `screen.scene-shown` passes because it examined 0
pages. Ask T7-ending covers only a3-end. Owner: content.

**1. "Out of the fight" holds the floor (LN2003).** Its tip reads "Cards out of this fight: the followers standing and
the sources laid." A Magic player reads a pile named so as exile, not as the battlefield. The first-timer saw the
contradiction too.

**1. One pearl mark for two things (LN2088).** A plain pearl is the generic part of a cost and also each rarity pearl
in a card's corner. The rarity pearls have no tip. See any reward card.

Also seen, and reported by the other lookers: Rockfish's resting spine shows no name on a phone and at 1024x768; the
boss keepsake page draws one tile and no other control (frame boss-relic); the scry BOTTOM answer's spoken name says
"discard" while the card goes to the bottom (ask T7-spoken-names); Bosun at 0 mana says "1 Drift short" before "1 mana
short".

## Rules seen to hold, live

- Bite: 2 the first time in a fight, then 1 more each time, back to 2 in the next fight. At 7 health with the price
  at 7 the tip says "you may bite only while your health is above its price." The Bite takes 1 from the hunter.
- Ink: the first ink is given. Its tip reads "Inked 0 times ... The next costs a card and 0 health", then 2 health,
  then 4. The bill comes at the next turn's start.
- Kin blocks: a striker that a kin blocks takes nothing from the hunter, and the preview says so. A follower's tip
  names its blocker ("Squid blocks its strike").
- A guard stops a plain strike: "0 of the hunt's 7" with one Rockfish guarding, and Maren took 0.
- A follower that joined this turn is offered only guard or wait, and its tip says why.
- Bold rose on a turn where a follower that could strike guarded and the hunter lost nothing (3.4, F2).
- Catch: +15 for each fight won (60 to 75 to 90), as the map's tip "Fight: 15 catch and a card" says (LN2090).
- Both gestures work (LN2061 c). All 62 plays by a press on the card, then a press on its place, took (15 of them
  Nip aimed at the hunter), and no drag failed.
- Frame time at rest at the first two fight opens: median 16.6 to 16.7 ms, p95 17.4 to 18.5 ms at 1024x768, 1280x720
  and 1440x900 in software GL (LN2048 holds now).
- No page error in any run with WebGL. The hook's errors were "the presented deck differ" and "fold mismatch after
  replay", after the button and the source setting: ask T7-setting-events, mended on the trunk and not yet in this
  lane.

## The owner's rows placed at T7

| Row | What it asks | What I saw | Holds |
|---|---|---|---|
| LN2009 | Every control and fact by touch | 20 of 20 plays by tap then tap; END TURN by touch; upright asks "Turn the phone.", the run is kept | yes, for what I tried |
| LN2010 | The wiki opens in the game | Waits for the trunk merge (LN2093) | open |
| LN2016 | Held things shown, not a count | Frames: the keepsakes drawer shows the things (first-timer); the bar item is open in ask T7-kit-held | open in part |
| LN2035 | No picture made; the look in code | No binary under the game; the build holds js and maps only | yes |
| LN2038 | Without WebGL2, the flat figures, never blank | Holds with `?nowebgl`; blank with WebGL switched off | no |
| LN2045 | Words: short intro, gain on the button | Intro is 48 words; the tips show the stops' gains; the boss page was not live | yes, in part |
| LN2048 | Frame time through the stage | 16.6 ms median, 18.5 ms p95 at worst | yes |
| LN2049 | The flat stage is built | Built, and reached only by `?nowebgl` | in part |
| LN2052 | Cost as colour marks | A pearl and colour marks on every face | yes |
| LN2054 | Drift's mark is not a grey disc | Lilac specks, no disc | yes |
| LN2055 | A Codex seat's setting | No Codex seat here | not mine |
| LN2056 | The look's two readings | The art and screen lenses' row | not mine |
| LN2061 | Less text; tips and wiki; both gestures; the price before committing | (a) yes; (b) tips yes, wiki waits; (c) yes; (d) on the buttons, not in the preview | in part |
| LN2064 | data-thing, no right-click handler, removal BACK, shop room, the hook | By code and frames yes; the title shows the hook alone | yes |
| LN2086 | The card head, settings, the fall view | All three seen live | yes |
| LN2087 | Terms drawn from the terms file | Through and Beckon chip lines are the client's own and say otherwise | no |
| LN2088 | One mark for one thing | The shield is a kin's Guard and a follower's guard; the pearl is generic and rarity | no |
| LN2089 | Removal frames' failure stands | The fixer names it; nothing new seen | taken |
| LN2090 | Flat pay | +15 a fight, live | yes |
| LN2092 | After the stage-end merge | Not this round | not mine |
| LN2093 | Round 1 works on the lane's shell | Read the lane's shell as the shell | yes |

## Decisions

- I judged LN2038 in a browser with WebGL switched off, not only with `?nowebgl`, because the row speaks of a browser
  without WebGL2. A check that uses only the query passes while the real case is blank.
- I rated the blank stage 3, not 4. The cards, plates, chips and END TURN still work, so a player can go on.
- I changed the walk's policy twice (guard, then strike, then Bite and guard) so a run would get past the first fight.
  The first two lost it every time.
- I did not reach the shop, rest, Unknown or boss live. I read the frames and the other lookers for those pages, and I
  say so in the table.
- I filed no ask. The brief lets me write only this report and my notes. The asks each finding needs are named above.

## Late notes

Read at the start, at each append to my notes, and before finishing: 93 rows, LN2001 to LN2093, none new. The rows
placed at T7 are taken in the table above. I also used LN2003, LN2006, LN2030, LN2033, LN2062 and LN2069 as rules the
slice still keeps. The rest are placed at other stages.

## Done and open

Done: six runs by mouse at three desk sizes, one by touch, the stage without WebGL three ways, every End turn's
preview checked against the health that followed, and the client read against 3.1 to 3.5 and the T7 rows. The server
is stopped and the browsers are closed.

Open:
- The blank stage without WebGL needs an ask to harness: detect WebGL by making a context, and fall back when the 3D
  stage fails outside render.
- The preview's missing parts, the Through and Beckon lines, and the kin's shield are graphics' fixes.
- The button's answer line needs gameplay and graphics.
- The same-fight dullness and the blocked strikes are gameplay's tuning.
- Scenes (content), the out-of-the-fight pile, and the pearls remain open at worst 1.
- The wiki (LN2010) waits for the stage-end merge.
