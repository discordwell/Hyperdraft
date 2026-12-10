# A first run as the built game shows it, from the title to the end of the first act

The run of `first-run.new.md`, screen by screen under the same numbers, as the built game draws it on branch
`yard-words-build` (the words build's join, 2026-12-09; walked again on the fixed build, 2026-12-10, and brought
current: the map's SHOP, Tuesday's close, the Ragman's arrival with Dot). Each screen gives what is on it, then its words exactly as
shown. Words set on a picture are in its line, between « and ». A screen the game no longer shows keeps its number and
says what took its place. Where the built screen differs from `first-run.new.md` or from `owner-lines.md`, the
difference is under the screen as **Differs:**, with why; the whole list is at the end.

**How this was taken.** From the running client, not from the table: the built site (`yard/packages/client/dist`, art
from `final/B-frozen-words3`) at 1440 x 900, driven by a walker on the census's route (`yard/tools/words/route.ts`: the
owner's run r-a7cea61f, seed 2841260480 on Hard, his choices to day 4, the route's to day 11, each case closed by its
steps as it starts, every reward skipped). Each screen was opened in the client from the route's state, each day's end
played by the client's own action (so the close, the walk home, the boss's beat and the seam are the client's own), and
read off the page: its drawn text, the words set on its pictures, and a photograph. Three things the walker does not
see: a fight's later turns (no fight is played), the receipt that rises as a fight ends (the reward screens are opened
from their state), and the pencil notes (the clock is held, and the notes come on the clock). Those screens say so.

## 1. The title screen

*The Flats at night under the iron viaduct, washing on a line, Augie under a street lamp at the right; at the left a
dark panel holds the title and the menu.*

> HYPERDRAFT YARD
>
> Her Mark
>
> Harrow, 1931
>
> NEW RUN
>
> TUTORIAL
>
> WIKI
>
> SETTINGS
>
> CREDITS

## 2. The new-run screen

*The same picture; the panel holds a heart 70, a coin 99 and a deck 10 as symbols with numbers, two buttons for the
difficulty, a question-mark link beside HARD, and BACK. No heading and no quotation.*

> REGULAR
>
> HARD
>
> BACK

**Differs:** the record notice («We record your runs without your name, to balance the game. You can turn this off in
Settings.») shows on a browser's first run where the page records (`store.recordNotice`); the walker's page does not
record, so it is not on this photograph.

## 3. The first frame of the first case, frozen

*Dot's rented room, searched, held still and grey; the landlady in the doorway at the left, caught mid-word, a finger
up and her ring of keys at her waist; Augie, the ragpicker and the case's steps over the frozen fight.*

> Two fellas went up an hour ago. Said they were her cousins.

**Differs:** first-run.new.md has no speech bubble here. The frozen frame is the fight's own first frame, and its bubble
says the landlady's opening line, which shows again when the fight thaws (11): Prologue.tsx keeps the fight's own bubble
and adds no caption (W3's screen).

## 4. Black

*A breath of black, with no words.*

## 5. A painted panel (1 of 4)

*Harrow from the lake at dusk, Hale smiling on a billboard, men riding the boxcars on the viaduct. No line.*

## 6. A painted panel (2 of 4)

*Ida's chapped hands untie her knotted handkerchief on Augie's green desk under the brass lamp; in it her paper, folded
in thirds, no words on it. Under the picture, Ida's portrait beside her line.*

> I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?

## 7. A painted panel (3 of 4)

*Dot's photograph in Augie's taped hand; Ida's portrait beside her line.*

> That's my Dot. I owed the Ragman money, and he took her for it when she was nine. She's run off from him now. Will you bring her home?

## 8. A painted panel (4 of 4)

*October 1921, the top of the Ragman's stove: a gray-gloved hand holds out the pen, a patrolman's bare hand in a blue
wool cuff. On the form's clean paper between the two hands and their shadows, the note's foot set in code: «OCT. 1921»
in pen, Ida's «X» under it, «Ida Pruitt, her mark» written under the X, and the patrolman's «Witness: A. Sloane, Fourth
Pct.» printed below. Under the picture Ida's portrait beside her line, and under it Augie's portrait in 1931, at his desk
with the same paper, beside his.*

> I put my X on that paper, and a policeman signed it for me.
>
> I read her all of it but my name.

**Differs:** first-run.new.md has «Ida Pruitt, her mark» around a pencil X. The painting holds out a fountain pen, so the
X is in the pen's black, with the name written under it; at a 1024-wide window the hand stands about 14 px tall, the X
about 21.

## 9. The act card

*A narrow back street between tenements in the Flats at night, Augie standing in it; the act's number at the left.*

> ACT ONE

## 10. The case card: Somebody's Been in Her Room

*Not a screen. The case's name lies across the figures' legs on an ink band over the fight's first frame for two
seconds as the hand is dealt: «SOMEBODY'S BEEN IN HER ROOM».*

## 11. The fight: Dot's Room

*The room in colour; the landlady in the doorway at the left, mid-word; Augie, the ragpicker at the right with his move
as a symbol and a number; the case's two steps across the top with their symbols as dots, a figure waiting in the
window with «1»; the hand of five cards along the bottom, the spend slots, END TURN at the lower right. The run bar holds
the day strip, the heart and the coin, with no act and no difficulty. The plates show numbers; a person's name shows
under the pointer.*

> Two fellas went up an hour ago. Said they were her cousins.
>
> Ask who sent them
>
> The loose floorboard
>
> Jab
>
> Deal 6 damage.
>
> Rough Up
>
> Deal 9 damage. Apply 1 Exposed.
>
> Case File
>
> Draw 2 cards.
>
> Shot of Rye
>
> Gain 1 energy. Drink.
>
> Duck
>
> Gain 5 Block.
>
> END TURN

*Not photographed (they run on the clock): the first fight's showing, a pale card sliding onto the lit step and a
second to the ragpicker, then the notes «Fill the steps to close the case.», «Drag a card here to spend it instead of
playing it.» and «Another one comes in next turn.» (Demo.tsx, Margin.tsx; held by the input specs).*

**Differs:** the ragpicker's name is not on screen at rest (it is the plate's tooltip), and a card's type is not
printed as a word beside its name: the face's colour band and the symbol say it.

## 12. The fight, later turns

*Not seen: the walker plays no fight.*

## 13. The reward

*Three cards to choose from and SKIP; the deck strip's symbol counts along the bottom. No heading.*

> Telegraphed · attack
>
> Deal 5 damage twice. If your window holds 2 or more cards, deal 5 damage twice.
>
> Applejack · skill
>
> Gain 7 Block. Drink.
>
> Follow the Trail · skill
>
> Draw cards equal to the number of cards in your window.
>
> SKIP

**Differs:** no CASE CLOSED (BUILD-WORDS W6: no heading over the cards). The receipt of gold and the heal rises as the
fight ends, so a reward opened from its state shows no receipt; this holds for every reward below. Telegraphed's text
is rules text as the rules have it («deal 5 damage twice», not «twice more»).

## 14. The close

*Dot's room, dimmed; in front, whole, Dot's train schedule in Augie's taped hand, one line ticked in pencil; under it
the landlady's portrait beside her words, and under a thin rule the pawnshop's pin and the next lead's name.*

> Ragman's men, the both of them. Cousins! Well. She paid her rent on time. Mostly.
>
> Sorkin Writes Everything Down

## 15. The walk home

*The city map, a dotted line from the case to the office's sign, an iron boot in a square frame. No word on the sign.*

## 16. The office: a passage

*Not a screen of its own: Sal's card sticks out of the door frame in the office of the day (18). Pointed at, it opens
large: printed «BIG SAL» and «LOANS · TAR STREET» over its red rule, «SEE SAL» pencilled under it.*

## 17. The office: a passage

*Not a screen of its own: the telephone rings in the office of the day (18), drawn arcs about it.*

## 18. The office, day 2

*Augie's office: the door with «A. SLOANE INQUIRIES» on its glass and Sal's card in its frame, the wall map with its
pins, the calendar at 2 over a strip of the act's days, the window over the Flats' roofs with the boot sign, the desk
with the lamp, Ida's paper on the blotter, the notebook and the case file, the telephone ringing, the cot. A small
padlock on the desk lamp and on the cot. Nothing has a plaque.*

> A. SLOANE
>
> INQUIRIES
>
> 2

**Differs:** «Press the map to go out.» is a pencil note on the clock, not on this photograph.

## 19. The map

*The pictorial map of Harrow from over the lake at dusk, each district in its own colours; the open district outlined,
the closed ones in haze; each lead a pin with its bringer's face in a brass ring, its days as dots and its pay as
symbols on a tag beside it; the pawnshop's sign; THE OFFICE at the lower left; the day strip at the lower right, the
boss's day starred. On this first visit each district's name shows on it.*

> The Flats
>
> The Narrows
>
> Lantern Row
>
> The Cut
>
> Crown Hill
>
> Shop
>
> THE OFFICE

**Differs:** first-run.new.md has the day strip along the top and the office's sign named OFFICE; the built map has the
strip at the lower right and a THE OFFICE button at the lower left (the sign itself has no word). The pencil notes («Each
pin is a lead...», «Leads ringed in red are harder and pay a relic.») are on the clock.

## 20. A lead's card: Sorkin Writes Everything Down

*The lead's card over the dimmed map: Sorkin's drawers for its picture, the landlady's portrait in its corner, the
title, her one speech, the days as dots and the pay as symbols, FOLLOW.*

> Sorkin Writes Everything Down
>
> Here's one for nothing. The Ragman's people pawn at Abe Sorkin's, and somebody's been in his back room.
>
> FOLLOW

## 21. The case card: Sorkin Writes Everything Down

*Not a screen: FOLLOW goes to the fight. The case's name lies over its first frame for a moment.*

## 22. The fight: The Back Room

*Sorkin's back room; Sorkin behind his counter, his name under him the first time; the runner's step drawn red with
his face on it and what it costs at its end; the hand, END TURN.*

> The girl? Never heard of her. The Ragman? Never heard of him.
>
> Sorkin's tickets
>
> Abe Sorkin
>
> Shot of Rye · Jab · Jab · Duck · Snoop
>
> Scry 3. Draw 1 card.
>
> END TURN

## 23. The fight, later turns

*Not seen: the walker plays no fight.*

## 24. The reward

> Black Coffee · skill
>
> Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust.
>
> Walk It Off · skill
>
> Gain 8 Block.
>
> Absinthe · skill
>
> Draw 3 cards. Drink 2.
>
> SKIP

## 25. The close

*Sorkin's back room, dimmed; Abe Sorkin's portrait beside his words on a card. No found thing in front.*

> The silver? A charity buys it, and who am I to ask? You saved my back room, so I'll tell you this much. The Ragman keeps a vault under his loft.

**Differs:** no found thing: Sorkin's close has no painting of its own yet, so the card stands over the dimmed place.

## 26. The walk home

*The city map, the dotted line home to the boot sign.*

## 27. The office: a passage

*Not a screen of its own: in the office of the day (28), smoke at the window over Tar Street, ring arcs at the sill for
the neighbor shouting up.*

**Differs:** the neighbor is not painted at the window: smoke and drawn arcs stand for her (W4 left them as stand-ins).

## 28. The office, day 3

*The office as on day 2, the calendar at 3, the smoke at the window; no padlocks: the cot and the lamp are open.*

> A. SLOANE
>
> INQUIRIES
>
> 3

## 29. The map

*The map as before; the Fire Bell's pin on its last day.*

> The Flats · The Narrows · Lantern Row · The Cut · Crown Hill · Shop · THE OFFICE

**Differs:** the district names still show (the walker opens each map on a fresh client profile, so each is a first
visit); a player who has seen the map once sees them only under the pointer.

## 30. A lead's card: The Fire Bell

*The neighbor's portrait in its corner.*

> The Fire Bell
>
> Mr. Sloane! Fire on Tar Street, and no engine's come! Dot's friend Lottie is still up there!
>
> FOLLOW

## 31. The case card: The Fire Bell

*Not a screen.*

## 32. The fight: The Fire

> Find her
>
> Shot of Rye · Case File · Duck · Rough Up · Jab
>
> END TURN

## 33. The fight, later turns

*Not seen.*

## 34. The reward

> Talk Him Down · skill
>
> Apply 1 Shaken. Gain 2 Block, plus 2 for each Shaken on the target.
>
> Inside Man · skill
>
> Gain 7 Block. Paired: gain 1 energy.
>
> Flurry · attack
>
> Deal 3 damage 4 times.
>
> SKIP

## 35. The close

*In front, whole: Lottie at the sill in Augie's coat, coughing, the street lamp outside; under it her portrait beside
her words.*

> You're the one looking for Dot? It wasn't the Ragman she was scared of, mister. It was some gentleman.

## 36. The walk home

*The dotted line home.*

## 37. The office: a passage

*Not a screen of its own: in the office of the day (38), Old Tuesday blurred behind the door's glass, his chalk sign on
the door frame.*

## 38. The office, day 4

> A. SLOANE
>
> INQUIRIES
>
> 4

## 39. Study

*The desk under the lamp; the cards that can be upgraded, each its upgraded face with what changes struck through and
highlighted; DAY TAKEN and DONE. No heading.*

> DAY TAKEN
>
> DONE
>
> Jab + · Deal ~~6~~ 11 damage.
>
> Duck + · Gain ~~5~~ 9 Block.
>
> Rough Up + · Deal ~~9~~ 14 damage. Apply ~~1~~ 2 Exposed.
>
> Snoop + · Scry ~~3~~ 5. Draw 1 card.
>
> Sweet Talk + · ...

**Differs:** first-run.new.md lists BACK; Study is taken from the office's lamp and its first upgrade takes the day, so
the built screen says DAY TAKEN and DONE.

## 40. The close

*A day off's picture shown whole, with no words: the office at two in the morning, the desk lamp burning over the coffee
pot and the open notebook, the clock at two.*

## 41. The walk home

*Not shown: after a day off the day goes straight to the next morning.*

## 42. The office: a passage

*Not a screen of its own: the telephone rings in the office of day 5.*

## 43. The office, day 5

*Padlocks on the cot and the lamp (a day off yesterday).*

> A. SLOANE
>
> INQUIRIES
>
> 5

## 44. The map

> The Flats · The Narrows · Lantern Row · The Cut · Crown Hill · Shop · THE OFFICE

## 45. A lead's card: The Jungle Under the Viaduct

*The jungle's arch for its picture, Old Tuesday's portrait in its corner with «OLD TUESDAY» under it the first time.*

> Old Tuesday
>
> The Jungle Under the Viaduct
>
> That redhead you're after slept four nights at my fire, under the Viaduct. The boys won't want a cop in the jungle. Come anyhow.
>
> FOLLOW

## 46. The case card: The Jungle Under the Viaduct

*Not a screen.*

## 47. The fight: The Jungle

*Tuesday by his barrel fire at the left, his name under him; the steps across the top, the optional step in a dotted
frame with its pay; a seated buzzard and two pickpockets at the right.*

> They can tell a cop by his shoes, Sloane.
>
> Not a bull
>
> Old Tuesday
>
> Gumshoe · Duck · Hangover · Jab · Rough Up
>
> Can never be removed.
>
> END TURN

**Differs:** Tuesday's name shows again here only because the walker opens each screen on a fresh profile: a player met
him on the card (45). The optional step's note («This one is optional. It pays if you fill it.») is on the clock.

## 48. The fight, later turns

*Not seen: Tuesday's «Hers is the third bedroll from the fire.» (owner-lines.md) is a later beat's line.*

## 49. The reward

> Rotgut · skill · Inside Job · skill · Master Plan · habit
>
> SKIP

## 50. The close

*In front, whole: Dot's bedroll open on the blanket, the green tin of lockpicks, an unused ticket and a blank card, and
under the picks the newspaper clipping with a young sergeant's photograph, its headline set «SERGEANT SLOANE TESTIFIES
AGAINST CAPTAIN»; Old Tuesday's portrait beside his words.*

> The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours.

Tuesday's close as owner-lines.md sent it, Act 1's plan line, built by the fix (2026-12-10): «that» is the tin of picks in
front of him, the clipping under them.

## 51. The walk home

*The dotted line home.*

## 52. The office: a passage

*Not a screen of its own: the cobbler blurred behind the door's glass in the office of day 6.*

**Differs:** first-run.new.md sets «THE HARROW LEDGER» on the paper he holds up. The glass painting is a figure blurred
behind frosted glass with no paper in it, so no masthead is set (W11's call; the lead's card, 75, says the paper).

## 53. The office, day 6

> A. SLOANE
>
> INQUIRIES
>
> 6

## 54. The map

> The Flats · The Narrows · Lantern Row · The Cut · Crown Hill · Shop · THE OFFICE

## 55. A lead's card: Big Sal's Back Office

*Big Sal's shark on the wall for its picture, its title ringed in red pencil; in its corner Sal's calling card, its words
set on it: «BIG SAL», «LOANS · TAR STREET», «SEE SAL». No line.*

> Big Sal's Back Office
>
> FOLLOW

**Differs:** the card in the corner is about 110 px wide, so its words are a thumbnail's; the card opens large in the
office on day 2 (16).

## 56. The case card: Big Sal's Back Office

*Not a screen.*

## 57. The fight: The Back Office

> Sloane. You come to pay, or to borrow?
>
> Talk terms
>
> Gumshoe · Hangover · Shot of Rye · Rough Up · Sweet Talk
>
> END TURN

## 58. The fight, later turns

*Not seen: Sal's «Boys.» is a later beat's line.*

## 59. The reward: a relic

*Two relics, each its picture, name and text.*

> Lead Pipe
>
> Whenever an enemy is defeated on your turn, gain 2 Grit.
>
> Matchbook
>
> Whenever a card you draw becomes Paired, gain 2 Block.

## 60. The reward

> On the Payroll · habit · Night Shift · habit · Inside Job · skill · Rumor Mill · skill · Bluff · skill
>
> SKIP

**Differs:** Big Sal's portrait heads the receipt as the fight ends; not on a reward opened from its state.

## 61. The close

*In front, whole: the ledger page torn half out in Augie's taped hand under the green lamp, its head set
«TAR STREET · COLLECTED FOR THE RAGMAN» in ink and, on the clean row between the pencilled rows, Ida's row set in pencil
on two lines «PRUITT, IDA · ONE GIRL, ON ACCOUNT» «OCT. 1921 · WITNESS: A. SLOANE» (about 20 px on screen at 1024 wide);
Big Sal's portrait beside his words; under a thin rule a newsstand's pin and the next lead's name.*

> There's your Pruitt. Look who witnessed it. Tear it out if you like, Sloane. It's still owed.
>
> Ninth Street Shakedown

## 62. The walk home

*The dotted line home.*

## 63. The office, day 7

*No arrival.*

> A. SLOANE
>
> INQUIRIES
>
> 7

## 64. The map

> The Flats · The Narrows · Lantern Row · The Cut · Crown Hill · Shop · THE OFFICE

## 65. A lead's card: The Cook Won't Go Down

*Mrs. Daly's portrait in its corner.*

> The Cook Won't Go Down
>
> This is Mrs. Daly, the Ashworths' cook. Would you come and get our Bridget out of the cellar?
>
> FOLLOW

## 66. The case card: The Cook Won't Go Down

*Not a screen.*

## 67. The fight: The Drain

*The wine cellar; Bridget at the foot of the stairs, her name under her the first time; three sewer rats and a goon.*

> I dropped the bottle in the dark when the rats came, and now the door won't open!
>
> Calm her
>
> Bridget
>
> Shot of Rye · Hangover · Sweet Talk · Gumshoe · Jab
>
> END TURN

**Differs:** Mrs. Daly at the top of the stairs pointing down with her ladle is painted (`person/daly`) but not staged:
her place on the plate is not measured and content stands no Daly (open, W13).

## 68. The fight, later turns

*Not seen.*

## 69. The reward

> Applejack · skill · Burned Bridges · attack · Lucky Break · skill
>
> SKIP

## 70. The close

*In front, whole: Bridget on the cellar stairs holding Augie's sleeve, a bottle in her other hand; her portrait beside
her words; under a thin rule a pin and the next lead's name.*

> Would you speak to Fritz Haller for me? I owe him eleven dollars, and now he wants a letter out of Mr. Ashworth's study instead.
>
> Mr. Ashworth's Letter

**Differs:** first-run.new.md hands no lead on here; on this seed her close hands on Mr. Ashworth's Letter (its pin and
name, no words).

## 71. The walk home

*The dotted line home.*

## 72. The office: a passage

*Not a screen of its own: a woman in a church hat blurred behind the door's glass in the office of day 8.*

## 73. The office, day 8

> A. SLOANE
>
> INQUIRIES
>
> 8

## 74. The map

*A red string joins the two pins that lead to one case.*

> The Flats · The Narrows · Lantern Row · The Cut · Crown Hill · Shop · THE OFFICE

## 75. A lead's card: Twelve Dollars and a Watch

*Its title ringed in red pencil; the cobbler's portrait in its corner.*

> Twelve Dollars and a Watch
>
> Seen the paper? A fellow in a peacoat beat up one of their reporters under the Viaduct, and laughed the whole time.
>
> FOLLOW

## 76. The case card: Twelve Dollars and a Watch

*Not a screen.*

## 77. The fight: Under the Viaduct

> Twelve bucks and a watch, flatfoot. Want the time?
>
> Through the payday crowd
>
> Jab · Duck · Rough Up · Gumshoe · Duck
>
> END TURN

## 78. The fight, later turns

*Not seen.*

## 79. The reward: a relic

> Dime Novel
>
> Whenever the optional step fills, heal 6.
>
> Marked Deck
>
> Whenever you spend a Paired card, next turn, draw 1 card.

## 80. The reward

> Bad Temper · habit · Con Artist · habit · On the Payroll · habit · Rotgut · skill · Mean Drunk · habit
>
> SKIP

## 81. The close

*The street under the viaduct, dimmed; the Peacoat's portrait, holding his jaw, beside his words. No found thing.*

> All right, all right! Some swell in a gray homburg paid me for that reporter's notebook. It was all about bums going missing out of the jungle.

## 82. The walk home

*The dotted line home.*

## 83. The office: a passage

*Not a screen of its own: in the office of day 9 the telephone rings (A Truck Off Pier Nine's pin).*

## 84. The office, day 9

*The boy from Tuesday's fire behind the door's glass, a cage chalked in yellow on the door frame in place of Tuesday's
sign; beside the glass, on a slip of paper, his face beside his one line, the only line the office speaks.*

> A. SLOANE
>
> INQUIRIES
>
> 9
>
> Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning.

**Differs:** first-run.new.md's day 9 office has no line; owner-lines.md adds the boy's line (new, Act 1's plan for day
9), and the build shows it (W4).

## 85. The map

> The Flats · The Narrows · Lantern Row · The Cut · Crown Hill · Shop · THE OFFICE

## 86. A lead's card: The School on Cable Street

*Its title ringed in red pencil; Mrs. Kowalczyk in her church hat in its corner.*

> The School on Cable Street
>
> My Stanley hasn't been home in nine days, Mr. Sloane. He's a good boy. Then I saw him at the fish market, holding another man's wallet.
>
> FOLLOW

## 87. The case card: The School on Cable Street

*Not a screen.*

## 88. The fight: The Cellar School

*Stanley Kowalczyk among the pickpockets, his name under his plate the first time.*

> Ma sent you, didn't she?
>
> Past the lookouts
>
> Stanley Kowalczyk
>
> Duck · Jab · Duck · Gumshoe · Rough Up
>
> END TURN

## 89. The fight, later turns

*Not seen: the Professor's «Class, we have a visitor. Pockets, please.» is a later beat's line.*

## 90. The reward: a relic

> Telephone Slug
>
> Whenever a step fills, next turn, gain 1 energy.
>
> Marked Deck
>
> Whenever you spend a Paired card, next turn, draw 1 card.

## 91. The reward

> Dead to Rights · habit · Eureka · habit · Spit on Your Hands · attack · Mutual Friend · skill · Applejack · skill
>
> SKIP

## 92. The close

*In front, whole: the night trolley, Augie and Stanley on one seat, Stanley's hands deep in his own coat pockets; under
it two speeches, Augie's beside his portrait, then Stanley's beside his.*

> He didn't say a word until his mother's stop.
>
> You won't tell my ma about the wallets, will you?

## 93. The walk home

*The dotted line home.*

## 94. The office: a passage

*Not a screen of its own: in the office of day 10 the boy stands behind the glass again and the cage stays chalked on the
door frame (the chalk lead's arrival).*

## 95. The office, day 10

> A. SLOANE
>
> INQUIRIES
>
> 10

## 96. Rest

*Not photographed: the cot is pressed in the office and Rest's look (the cot, the heal as a heart and a number, BACK and
REST) is passed by the walker's action.*

## 97. The close

*A day off's picture shown whole, with no words: Augie asleep on the cot under the map, his shoes on, the moon in the
window.*

## 98. The walk home

*Not shown: the day goes straight to the next morning.*

## 99. The office, day 11

*The cage still on the door frame; padlocks on the cot and the lamp.*

> A. SLOANE
>
> INQUIRIES
>
> 11

## 100. The map

> The Flats · The Narrows · Lantern Row · The Cut · Crown Hill · Shop · THE OFFICE

## 101. A lead's card: Chalk on the Water Tower

*The water tower for its picture, the boy from Tuesday's fire in its corner.*

> Chalk on the Water Tower
>
> Old Tuesday sent me. Somebody's chalking the water tower down the yards, and it ain't our marks. Two fellas who slept under it are gone. Left their boots.
>
> FOLLOW

## 102. The case card: Chalk on the Water Tower

*Not a screen.*

## 103. The fight: The Yard Office

> Buy me another and maybe I'll remember.
>
> The chalk mark
>
> Shot of Rye · Gumshoe · Case File · Sweet Talk · Duck
>
> END TURN

## 104. The fight, later turns

*Not seen.*

## 105. The reward

> Pick the Lock · skill · Cross-Check · skill · Brass Tacks · attack
>
> SKIP

## 106. The close

*Told as a beat before the boss's day, over the screen: in front, whole, the chalked door on the tower's leg by
matchlight and Augie's notebook with the door copied; the brakeman's portrait beside his words; under a thin rule the
Packard's pin and its name.*

> Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing.
>
> The Packard on Pier Nine

## 107. The walk home

*Not shown: the boss's day has no office, so the close's beat goes straight on to the fight.*

## 108. The case card: The Ragman's Vault

*Not a screen. «THE RAGMAN'S VAULT» lies over the fight's first frame for a moment.*

## 109. The fight: The Ragman's Loft

*The loft by the bank vault door, coats on the rail; three debtors and a sewer rat at the right; the case's steps. In
the dark at the back left the Ragman waits for the noise to bring him down, and beside him Dot stands behind her bars
(`person/dot_vault`), her name under her the first time; his line in a bubble with his face, as the fight opens.*

> Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove.
>
> Dot Pruitt
>
> The vault door
>
> Duck · Case File · Hangover · Sweet Talk · Shot of Rye
>
> END TURN

The Ragman's arrival and Dot behind bars, as owner-lines.md sent them (Act 1's plan), built by the fix (2026-12-10). He
speaks from where he waits at the back, not from a ladder: the vault's plate paints none.

## 110. The fight, later turns

*Not seen.*

## 111. The reward: a boss's relic

> Desk Drawer
>
> Your hand is not discarded at the end of your turn. Draw 1 fewer card each turn.
>
> Blank Check
>
> Your spend limit is 1 higher. At the start of each encounter, apply 1 Grit to all enemies.
>
> Violin Case
>
> Gain 1 more energy each turn. Your spend limit is 1 lower.

## 112. The reward

> Dutch Courage · skill · Everybody Freeze · skill · Crime Scene · skill
>
> SKIP

## 113. The close

*In front, whole: the Ragman on the boards in his coat of coats, dying and laughing, the book's chain at his wrist,
Augie with the book, Dot by the open cage; the Ragman's portrait beside his words.*

> You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper.

## 113a. The end of Act 1: four painted panels

*Rule 186's closing cutscene, after the Ragman's close: Augie with the black book open and Dot beside him; the book's
pages with «A. Sloane» pencilled beside every row; the book catching in his lighter's flame, under it Augie's portrait
beside his line; a man in a gray homburg at a window over the city. Then the heal, the run bar's heart filling with no
words.*

> I signed the Ragman's papers for two years and never read one.

## 114. The act card

*An alley behind the speakeasies of Lantern Row at night, Augie standing in it; the act's number at the left.*

> ACT TWO

## Every difference, with why

- **3, the frozen frame's bubble.** The frozen frame is the fight's first frame and keeps its bubble (W3's Prologue).
- **8, the X in pen.** The painting holds a fountain pen; «Ida Pruitt, her mark» is written under the X.
- **11 and every fight, names and types.** A plate shows its numbers, the name under the pointer; a card's type is its
  colour and symbol, not a word.
- **13 and every reward, no CASE CLOSED.** BUILD-WORDS W6. The receipt (and an elite's portrait at its head) rises as
  the fight ends; not on these photographs.
- **16, 17, 27, 37, 42, 52, 72, 83, 94, the office's passages.** No screen of their own: each arrival is part of the
  office of that day, as first-run.new.md asks; numbered here so the numbers keep.
- **19, the map's furniture.** The day strip is at the lower right and the way back is a THE OFFICE button.
- **25 and 81, no found thing.** Sorkin's and the Peacoat's closes have no painting of their own; the card stands over
  the dimmed place.
- **27, the neighbor.** Smoke and drawn arcs stand for her; she is not painted at the window.
- **39, Study.** DAY TAKEN and DONE, not BACK.
- **52, the masthead.** Not set: the cobbler is blurred behind frosted glass with no paper painted.
- **55, Sal's card in the corner.** Its words are set but thumbnail-sized there; the card opens large in the office.
- **67, Mrs. Daly.** Painted, not staged.
- **70, a lead handed on.** This seed's close hands on Mr. Ashworth's Letter.
- **84, the boy's line.** owner-lines.md's day 9 line, shown at the glass.
- **106 and 107, the boss's day.** The water tower's close plays as a beat before the boss's fight, with its follow-up's
  pin; no walk home.
- **109, the Ragman's opening.** He speaks from where he waits in the dark at the back of the vault; the plate paints
  no ladder.
- **113a, the closing cutscene.** first-run.new.md goes from the Ragman's close to the act card; the built game plays
  Act 1's closing panels and the heal between (rule 186), Augie's one line beside his portrait (owner-lines.md, the end
  of Act 1).
- **Later turns, the showing, the notes and Rest's look** are not on these photographs (see How this was taken); the
  input specs hold them.
