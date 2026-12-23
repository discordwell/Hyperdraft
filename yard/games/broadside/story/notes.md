# Notes on the road between the fights, one line a decision

The stops
- The thirty-five stops are data in `content/events.ts`; who speaks and what each choice is called is in `content/words.ts`. Prices and gains are said by their verbs, so nothing is written twice.
- The bible's numbers are for a hull of 40. The game has 70, so hull costs and repairs 1.75 times as much, and coins are as written.
- A pair: the first half promises its second (`promise`), which is the first roadside stop of the next road. A road opens at most one pair.
- The Bag and Gloria's Ticket cannot be thrown out (`bound`): somebody comes back for them.
- How the next fight begins is a list on the run (`begins`), handed through the fight's door and applied in `fight/begin.ts` before anything is shown.
- What a trouble costs was measured on 90 fights an act with `players/begins.ts`. As the bible had them, only Tailed cost anything: sides stay loaded, so beginning slow, far off or facing away is time to load.
- So they were made to cost: Cold engine, top speed 5; No brakes, only a card at the wheel slows you down; They saw you, everybody is there and a quarter tougher; Wrong way, you are in their lane and they honk half again as hard. Tailed is as written. Each costs 6 to 10 hull; Wrong way about 2 for a player who is hardly ever hit.
- Moose honking into the microphone halves the drivers' hull instead of taking a quarter (a quarter was worth 2 hull), and costs 10 hull.
- Cards the bible names that the game does not have are the nearest that do the same joke: Lean on the Horn is Stuck Horn, Parallel Park is White Knuckles, Roundabout is Rush Hour, Squeeze Through is Honk in the Tunnel, Call Shotgun is Are We There Yet, Jump Start is Backfire, the Dog's Stuck Horn is Car Alarm, Pothole is Road Work, Cut Them Off is Bull Bar, Floor It is Overdrive, Double Park is Skid Marks.
- Souvenirs are what the ship can do in this fight: the Chair repairs at the roadside, the Dog makes honks louder every third turn, the Hood Ornament makes crashing free, the Papers tune up a card when one is thrown out, the Microphone keeps drivers quiet for a turn.
- The whole game now says the words of the bible's section 7: coins, repair, tune up, throw out, souvenir, garage, gas station, roadside, map, road.

## The voices

- `content/voices.ts` holds who says what at which moment; `story/moments.ts` sees the moments; `story/tell.ts` picks one line and keeps it in the run. No dice: a replay and an undo hear the same voices.
- The rarest moment of a turn is the one talked about (`RARE`). Gloria breaks into a fight only for a rare one and keeps the rest for its end; the crew speaks once a fight, twice for something very rare. Measured over 24 runs: most fights hear one to three voices, 6 of about 250 hear none.
- Four lines are said in every run at their place (`ALWAYS`): they are the story for somebody who skips all the rest.
- `client/voices.tsx`: Gloria comes from the top as a red F and a line, everybody else from the lower left beside a face. A line stands 1.6 s and 55 ms a letter, never takes a press, and gives way to a newer one after 1.3 s.
- Mended from the bible, because the ship never stands still in a fight: the "slow" lines say "crawl". "That light was red" is said for crossing the white line on the examiner's clipboard. Three new lines praise the clipboard's item. "Speed camera" is driving over 9.
- Left out, because nothing in the game does it: the rock, the undo line, Dunn stopping a ship, "That's our Speed Bump", the Hitchhiker's two arrival lines, "next test begins".
- `players/voices.ts` prints what a run says; `players/at.ts <place> --says '[…]'` opens a page with a line on it, and `?still` keeps it up for a picture.

## The stops on the page

- A stop is a scene, not a card: `client/stops/` draws it with the fight's own ships, road and light (`client/board/look`). `stage.js` opens a scene by its name, `cast.js` has the people, `ground.js` the three roads, `scenes/*.js` one picture each. A stop with no picture of its own stands on `PLAIN`.
- The people are drawn about twenty times too large beside the ships, as Gloria is in hers: the player has to see who is talking.
- `client/stop.tsx`: the camera keeps the scene in the part of the window that the bar and the choices leave free, on both screens; the bubble's tail ends at the speaker's mouth.
- A choice is a tag with two halves, what it costs and what it gives, each a picture and a number and at most a few words. Both halves are drawn from the verbs that pay (`TAGS`), so a stop cannot say one thing and do another.
- The page comes first and the scene fades in behind it when its shapes are made.

## The seams and the endings

- `content/seams.ts` has the pictures' lines, who comes to the last jam and why, and the words of the licence and the test paper. `story/ending.ts` picks: the three restrictions (tuned on about 90 played runs) and the guests.
- `client/seam.tsx`: three pictures, each drawn once and then still. The first press shows all, the next goes on.
- `client/ending.tsx`: passed is three pictures, then the jam with the horn, then the licence that turns over; towed is the ride home and the test paper. `?end=jam`, `jam:kids`, `license` and `back` open a part of it.
- The horn is the last thing asked of the player, so the run's end is quiet now (`sound/index.ts`) and the first press plays everybody.
- Added to the bible: the licence is "No. 2", because hers is the only one there is.
- Left out: "Must make up their mind" (undid more than fifty times), because a run does not know what was undone.
- The photograph is taken anew from `story.worst`, a snapshot of the old board: places in lengths, headings in degrees. The grid's builder has to fill the same `Snap`, or the licence shows her alone. The restrictions read `Deeds` the same way: sides, from behind, at top speed, shoved.
- How a fight begins after a stop (`begins`) belongs to the old helm and is left as it was; the grid's builder writes it again.
