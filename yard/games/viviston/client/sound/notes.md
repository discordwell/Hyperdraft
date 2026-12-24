# Sound: how to ask for one, and what was decided

Hear it all: open `bench.html` (`node bench/build.mjs` makes it again). See it all, as pictures and numbers: `node bench/ears.mjs <dir> <what>` (its head says what).

## The one law

There is nothing out there to carry a sound. So everything one hears came one of three ways, and a new sound has to choose:

- **Through her body**: her heart, her hands, a hit in the bone, whatever a hand of hers is laid on. `body()` in kit.ts is the door, and `index.ts` puts every sound through it: the middle is carried, the top is lost, and bone answers at once.
- **Over the radio**: Viviston, Mrs. Adeyemi, a light that goes out. `radio()` in kit.ts, a narrow door inside the other; `Band.radio()` for a bed.
- **Hummed**, by the four hundred people she is.

No sea, no ship's bell, no organ, no explosion with air in it, no roar.

## For whoever builds a page

`audio: SOUND` (`sound/index.ts`) in `client/index.tsx`, and the beds follow the pages by themselves: title, the chart of each act, its fights, a hard one, its boss, the drift (`quiet`), a dock (`port`), the end won and lost.

Three places ask for the rest, and a page seldom has to:

- **What a step of the run did** (`heard.ts`): `...heard(cue.event, at.before ?? null)` among the beats of the client's cue table. Days, eating, healing, containers, parts, people, arms, a signal, a fight begun, an act.
- **A press on an act's button, and UNDO** (`mouth.ts`): heard from the click itself.
- **The fight** (`client/fight/voice.ts`): a sound for each thing the board plays. It learns whose every ship is, and what it strikes with (`client/weapons.ts`).

Anything else a page says at its moment: `import { sound } from "./sound/mouth.ts"`

| Call | When |
|---|---|
| `sound.blood(share)` | A fight's page, each time her blood changes: 0 to 1. Her heart beats by it. `sound.blood(null)` as the page goes |
| `sound.open(n)` | What her wounds take each turn, without those a hand is on: a rush in her ears with every beat, until it is told 0 |
| `sound.grown(share)` | Only to overrule: the beds read how grown she is from her racks and arms. `null`: read it again |
| `sound.breath()`, `sound.groan()` | Now and then where she is seen close; a groan too as an act begins, or something heavy joins |
| `sound.feels(hand)` | The pointer lies on something: hardly there. `move/answer.ts` (`touches`) says when: 50 ms after it has come to lie, 90 ms after the last one at the least |
| `sound.out(i)` | A new hand comes out of her, the `i`th of those that come now: each is a little higher |
| `sound.more(n)` | What a hand holds is `n` more, or less. Several one after the other climb |
| `sound.drifts()` | She is dead and goes: one tone that keeps its height and gets farther away; nothing of her end may sound as if it sank or went under (asked for so, 2026-12-23) |
| `sound.skin()` | A hand that was let go over nothing is back at her |
| `sound.arm()`, `sound.letGo()` | An arm goes out; it opens |
| `sound.closes()` | It closes on nothing, as on the title: drawn before the first press, for it answers it |
| `sound.grip({ whose })`, `sound.squeeze(harm, { whose })` | It closes on a ship or a wreck; it presses |
| `sound.wound(harm)`, `sound.shut()`, `sound.seal()` | A wound opens, by the blood it cost; a hand holds it shut; it is sealed, or she is healed |
| `sound.batter(harm)` | A blunt blow has got through, and cost her so much at once: louder and lower from 3 to 30. No wound: nothing tears, nothing goes on |
| `sound.knocks()` | Her wrist is struck aside, and what it was about to do waits a turn |
| `sound.deep(harm)` | A blow of 15 or more has driven all of her down: she rings with it for two seconds |
| `sound.leaves()`, `sound.rack()`, `sound.tumble()`, `sound.burst(harm)` | A container out of its rack; onto it; thrown; it bursts |
| `sound.undocks(ms)` | A craft pushes off from the station she holds, so many ms from now: a low knock in the collar, a scrape |
| `sound.eat()`, `sound.grow()` | She eats a wreck; a part joins, or grows further, or another arm does |
| `sound.aboard()`, `sound.home()` | Somebody comes aboard; somebody goes home |
| `sound.through()`, `sound.stops()`, `sound.burn()` | Shields: a hand goes slowly through one; something fast stops at one; hers and theirs rub at the end of a turn |
| `sound.brace()` | She holds her breath: somebody is about to strike |
| `sound.comes({ whose })`, `sound.holds({ whose })` | One of them comes alongside; does something to her that is no blow |
| `sound.arrives({ whose })` | One more of them comes in the middle of a fight: said as it sets out; its wake strikes her flank 0.5 s later (`ARRIVES`), as it has its place in the picture, and its own coming goes on under that |
| `sound.dints()` | Her shield gives, before whatever comes slowly is through it: some 300 ms ahead of the blow |
| `sound.blow(weapon, harm, { whose })` | A weapon of theirs is in one of her ribs, now. `weaponOf(kind)` knows which |
| `sound.taking(tool)` | They take something of ours, or keep it off: hook, magnet, scoop, net, noose. `takesOf(kind)` |
| `sound.creeps(near)` | A missile creeps nearer, 0 to 1: a low pulse, until it is told `null` |
| `sound.dent(harm, { whose })`, `sound.caught({ whose })`, `sound.hull({ whose })` | Something hits one, now, and it holds; it is held fast; it breaks |
| `sound.absolute()` | The last of them is met |
| `sound.radio()`, `sound.word()` | Somebody is on the radio; one word of theirs, as a quarter of the city burns a ship |
| `sound.jolt()`, `sound.knock()`, `sound.ajar()` | At a signal (`signals/heard.ts`): what is in a container comes against its wall; somebody knocks in it, once; its door gives by a finger |
| `sound.fuse()`, `sound.tick()` | A fuse in the bone round it: it flares; one tick |
| `sound.pulls('skin', far)`, `'iron'`, `'flesh'`, `'line'` | New look: her hand pulls something, 0 to 1, each time that changes; `null` as it is let go of. Skin that becomes more is higher with each part of the way, iron slides out in grease and is free at 1, flesh gives a finger's width at a time, a line goes tight and is heard once more half way |
| `sound.there('ticking.pull')` | New look: a deed of hers at a signal is done, by the signal and the answer; `THERE` in mouth.ts says what is heard then (`deeds.ts`), and an answer that is not in it has nothing to say |
| `sound.palm()` | New look: her own hand comes to lie on her flank |
| `sound.gapes()` | New look: her jaws part for what is held before them. The bite itself is heard as what a step did |
| `sound.sleeper()` | New look: her hand lies on a hull, and through it she feels somebody breathe in there, twice |
| `sound.snaps()`, `sound.strains(n)`, `sound.tears()`, `sound.thrown(i)`, `sound.rams(harm)`, `sound.sinks()` | New look, the last ship of the first act (`harrow.ts`): it shuts its jaw over her; hauls at the hands that hold it, the `n`th time with nothing in between; tears itself open under them, and throws off the `i`th; its ram; its end |
| `sound.great(id)` | A last ship that has sounds of its own is there, or is broken: `momentsOf(kind)` in `bosses.ts` says with which. Only the one that is drawn for this run has its sounds drawn (`boss` in sounds.ts) |
| `sound.loose(i)`, `sound.one(left)` | The Muster (`muster.ts`): one comes loose, the `i`th of those that come now; one of them breaks, and so many are left |
| `sound.hooked()`, `sound.tugs(i)`, `sound.clacks()`, `sound.hauls(left)`, `sound.stands()`, `sound.presses(harm)` | The Capstan (`capstan.ts`): its hook goes into her; as it comes, each of its five hauls, and its press on nothing; it winds a length in, and so many are left; her hands hold the chain; its press shuts, and the chain runs out again |
| `sound.ripens(of, i)`, `sound.bears()`, `sound.picks(of)`, `sound.eaten(of, i)`, `sound.falls(of, i)` | The Orchard (`orchard.ts`): a fruit is ripe, by what is in it; all of them at once; a hand of hers picks one; the ship has it for itself; it falls to her as the ship breaks. `i`: the how manieth of those to which it happens at once |
| `sound.creaks()`, `sound.goes(left, i)`, `sound.heals()`, `sound.plants(i)`, `sound.potted(i)` | The Glasshouse (`glasshouse.ts`): a pane is cracked and holds; one goes, and so many are left; the cracked one is whole again; a planter is let go; one breaks, on her or on whoever it was thrown at |
| `sound.tried(one)`, `sound.retried(one)`, `sound.mends(near)`, `sound.third()` | Appeal (`appeal.ts`): one of the three ships it has in it is seen in its niche, and it shuts; one is let out; it mends whoever is out, `near` if a hand of hers lies there; a third of its wall goes |
| `sound.nears(left)`, `sound.sheds(i)`, `sound.downs(harm)`, `sound.lifts()` | Sentence (`sentence.ts`): it comes a step nearer, and so many turns are left; a block of it comes loose; it is down on her, everywhere at once; the first time it lies there, lifts off and draws itself up |
| `sound.doors(shut)` | New look: the blast doors along her back fall shut as a fight begins, or open when it is won: said by whoever draws them, as the first of ten leaves moves. When each comes to rest is told in look/doors.ts (`SHUTS`, `OPENS`) and read from there. `{ all: true }`: nothing on the page moves, and only the lock is heard. Not said before the Harrow |
| `sound.rack()`, `sound.leaves()` | In the new look a container is let down into its cubicle (`box.stands`), or lifted out of it (`box.leaves`): said as it touches, and as the hand has it |
| `sound.stows("box")`, `("wreck")` | A container or a wreck is put away in one of her cubicles: said as it stands there |
| `sound.sits()` | New look: a piece is set into her strip: said as its foot touches her; it is in at 0.4 s, and her hide has closed round it at 1. look/her.ts says it as the picture has it there (`touches`), and `bay` as the bay beside it begins to wake (`woken`) |
| `sound.bay(whose)` | New look: the third piece is in, and a machine comes into the bay beside it: said as it begins to come; it has its place at 0.42 s, and runs at 1.4. `whose` is `machineOf` of look/pieces.ts |
| `sound.waits(on)` | Something stands over her and waits: the music stands back 6 dB until it is told false |
| `sound.trinket()`, `sound.halves()` | A small hard thing comes to rest in her palm; half of the four hundred pull and half let go |
| `sound.taut()`, `sound.bump()`, `sound.winds()` | A steel line takes a weight; dead iron comes against her side, slowly; a Bitaxi engine is put out |
| `sound.take()`, `sound.lay()`, `sound.choice()`, `sound.no()`, `sound.empty()` | Something taken up; put down; a choice made; it cannot be done; it costs a container she has not got (`move/refuse.ts`): one dull knock on an empty one |
| `sound.day()` | One light goes out: once for each, some 520 ms apart. Nothing in the game is quieter, so the music draws back for it by itself; a page that has it said in another way calls `dims(after)` |
| `sound.still(over)`, `sound.again()` | The music is over, gone within so many ms, until the page is another; it was not over after all. The board says `again` itself at an UNDO |
| `sound.hush()` | The act was skipped |

Every call takes `{ after, gain, dip, rate }` last: ms from now, dB, dB the bed sinks (the shell plays the beds: `hand` in index.ts), speed. `whose` is `"melk"`, `"bitaxi"` or `"court"`: `peopleOf(kind)` in `client/peoples.ts` knows it by the kind of a ship, `met(group)` in `heard.ts` by the group.

## Who it is, by ear

- **The Melk**: iron under load, engines that knock and overrun, chain, a ram that grinds. Never a roar: it comes through her flank. Held fast, the engine runs away with itself, chokes, and stops.
- **The Bitaxi**: hollow bone, stretched skin, a spar that sings, many small quick touches. When one breaks there are leaves for a moment, and water that drips.
- **The Lishanist Court**: one low tone, the A under the bass stave (55 Hz), the same in every sound and every bed. Shutters, one dry tick. Then nothing. Its sounds are never played faster or slower: each has two takes with the tone in the same place.
- **A shield** is two low notes that nearly agree. How fast they beat against each other is how much it is made to hold: a slow hand slows it to nothing, a grip that catches drives it until it goes.

## What they strike with

In the new look (`NEW_LOOK` in client/weapons.ts; `?her=old` has none of this) the ships of the first act strike with what one sees on them (`bites.ts`, asked for so, 2026-12-23): the table `SOUNDS` there says which kind has which sound, and a kind that is not in it bites as the Raider does. A sound begins as it touches her, at 0, stays 0.55 s as the blow does, and nothing of the way there is heard. Her hand is bare there: `grip.look`, `squeeze.look` and `letGo.look` are skin and weight, with no struck metal in them. Each look draws its own sounds alone (`REPLACED` in sounds.ts).

The Ambush comes in silence (asked for so, 2026-12-23). The board says `looms` as it sets out, with the milliseconds until it touches her; `sound.thins(ms)` lets the music sink by 9 dB on the way, and nothing of the ship is heard. Its touch, `ambush.look`, is the heaviest blow of the first act, and with it the music comes back; if it never touches her, the music is back as its time is up.

The Harrow is the frightening one, so most of what it does is not heard (asked for so, 2026-12-23). Its shadow goes over her in silence, without her heart and without music; the first thing there is to hear is its jaw, which shuts once over her (`snaps.look`), and with that the music begins. Held fast, it hauls at her hands (`strains.look`), each time further away while nothing else happens. As it tears itself loose it groans (`tears.look`) and one hand after another is thrown off it (`thrown.look`), each lower and louder than the one before. From then on it stands open over her and waits: nothing of it is heard, and the music stands back until its ram has touched her, or it is held again, or it is broken. The ram (`rams.look`) is the heaviest blow of the act, louder than its own bite (`harrow.look`) and the Ambush's touch whatever it costs her; after it nothing is heard for a tenth of a second. Broken, it comes down on her hands and is heaved off (`sinks.look`), and only then do her voices close.

The other last ships of an act, one of which is drawn for each run (asked for so, 2026-12-23), each have one idea that is carried through from their coming to their breaking. What only they do is said in `fight/voice-great.ts`.
- **The Muster** is how many there are: twelve engines at once are one dark ship, three that come loose are three, and the last one alone runs, notices, stumbles, and gives up.
- **The Capstan** is one link at a time. Each length that comes in is lower and louder. While one length is left and nobody holds the chain the music stands back; then the press shuts, the heaviest blow it has, and the chain runs out again with it.
- **The Orchard** is three notes of her own song: A for a container, E for grip, D for blood. The one note is heard as a fruit is ripe, under her fingers as she picks it, and a fourth lower when the ship has it for itself. A fruit that only grows is not heard.
- **Appeal** has no voice but the Court's one tone. What is heard of it is stone and a tick, and whoever comes out of it, with what they struck her with before, a shade lower; those of the Court are not lowered, for their tone never is.
- **Sentence** is one low note a turn, each nearer, as it stands still again. What moves in it is stone, which slides and knocks and never rings. In the turn it falls all music stands back until it is down, and its five blows are one. Lifting off, it lets go of what it pressed together in her, and she answers from the middle out; breaking on her, its blocks slide off.
- **A light that goes out** is the quietest thing there is: one voice, far off on the radio, that stops in the middle of its note. No blow and no answer of hers. It is heard because everything else draws back. On her way she holds her breath until the last of them is dark (`breath.out`): the breath she took as she set out lay over them, 18 dB louder.

There are two kinds of blow (asked for so, 2026-12-23). An edge is heard to cut, and then it is her blood (`wound`). The kind of the blow decides, and not whose it is: a weapon without an edge is heard before a blunt one (`DULL` in voice.ts), teeth and blades are not. Several blows of one ship that come one after another are softer after the first (`SOFTER`), its weapon is heard once, and her breath goes once (`pelts` is a blow without it), so that four of them are no louder than one that is heavy. A blunt one is mass: the weapon leads, 25 ms behind it all of her is pushed by one dull wave, and her breath is driven out of her (`batter`); in three quarters of a second it is over, however heavy it was. What is put away is the opposite of what is taken out: two dry contacts 60 ms apart and it is still; a wreck is heavier and looser, and one piece of it settles after the rest (`stows.box`, `stows.wreck`). A hand carries it in unheard; that it is weaker after it is heard only as it slackens.

Her hold is in `bays.ts` (asked for so, 2026-12-23): the blast doors on her back, ten heavy leaves that fall into one another from her head to her tail, each lower than the one before, and the last is the lock, felt more than heard and below the music, and the same row the other way round, lighter, after a breath of air; a container that is let down, one edge first and then all of it, steel on steel, and nothing dropped; a piece whose foot goes into her; and a machine that comes out of her depth into its bay and begins to run, one sound for each people: plate and winch, springs that are wound one after another until a spar sings, one tone that comes up as if it had always been there, and flesh that is drawn tight, beats, and has a throat.

What her hands do where nobody fights is in `places.ts`: the bite (`eat.look`), plates that come off a wreck (`strips.look`) are said by what the step did (`heard.ts`); the rest by the page, at the moment it is seen.

Nothing is shot: eleven weapons, and each is known with the eyes shut (asked for by the lead, 2026-12-23). A blow is three sounds: her shield dints (`dints`), the weapon is in the rib (`strikes.ts`, one drawing for each people that has it, beginning at the moment of the impact), and she answers (`wound`). Held at her shield, it is `stops` and no weapon.

What each of them does in the bone is said where it is drawn. A new one has to be unlike all the others before anybody has listened to it: compare them on `bench.html`.

## Decided

- **An hour of it.** Nothing goes by a clock: her heart goes by her breath, a figure is never the same as the one before it, her song never comes twice alike in one bed. What repeats has nothing sharp above 4 kHz (`dull` in beds.ts). In a fight her heart, the rush of a wound and a missile's pulse go further away while nothing happens, and are near again with the next thing that does (`away` in mouth.ts). Asked for by the lead, 2026-12-23.

- There is one song. Her half is six notes, A D E A G E, and stops on the wrong one. The city has the other half, A B A F# E D, and is heard over the radio: the Shadow is where it is first heard whole, and the end, won, opens on its last notes. Nobody plays it: it is hummed. It has no beat of its own but the breath of whoever hums it.
- The tune has no third in it, so it is the same tune over the bright chords of the Approach and the dark ones of the Cordon.
- `day` is a voice on the radio with a note of the city's half, cut off: whoever loses six lights has heard it go out.
- The Approach is lines that sink slowly onto their note, far engines under them. The Cordon is one thing held too long, and hollow spars; twice a garden goes by. The Shadow is one warm voice of hers, the Court's tone now and then, and more and more of the city answering.
- In a fight she pulls, at the pace of a long haul. The Melk knock across it, the Bitaxi touch between, the Court sounds its one tone, always the same and never when one expects it, and does not mind her.
- The prisoner in a hard ship hums her tune through the hull, a note further each time.
- The Harrow says back what she hums two bars later, through tar. The Winter Garden is the one lovely place among them. In Absolute the tone goes from shutter to shutter past ninety empty places.
- The drift is her heart, half as fast, and everything else off. A dock is many people talking, near, with no word to be made out.
- How grown she is makes each bed again in four steps of the same length, so the shell goes from one to the next in step: more voices, lower, a fourth under, rougher.
- Everybody who can be told from the rest is a throat and a mouth of their own (`person`, choir.ts): the mouth's rings stay where they are while the note moves, open after it has begun and shut before it ends. They breathe in each for themselves, drift, and come in late; three or four of a dozen are flat, sharp, late or lost. The first of them is always right. `hum` is some of them on a line; `mass` is eight on a held note, each stopping for breath in their own time, before a crowd made of noise as wide as it is out of tune. A line held past four seconds goes flat if they are tired.
- Whatever is low has its octave, and the fifth over that, drawn with it, so that it is still there on a laptop. `ears.mjs` says what is lost with nothing under 150 Hz (`laptop`, in LU).
- A bed is a score of records made in a worker (`press.ts`, `worker.ts`) and drawn at 24 kHz. Where there is no worker they are made on the page, one at a time.
- Beds are 184 to 196 s; 20 LUFS under full scale in a fight, where the blows come on top, 16.5 where nobody strikes, the quiet places 2 less, and the title 2.7 less, so that it is in its middle second what a first fight is with its blows (asked for so, 2026-12-24) (`LEVEL` in beds.ts: measure again after a change). The whole mix, as a player gets it, stands between -20 and -16 LUFS on every page but the quiet ones; the music alone, while somebody thinks in a fight, 4 under that.
- The music of a place is there when she arrives (2026-12-23). Whatever may come next is drawn on the page before (`nextOf` in index.ts; `test/music.test.ts` walks whole runs and says what it forgot); where she sails to begins as she sets out (`bound` in heard.ts), only a boss is waited for; and a bed is up in 600 ms while the last one takes 2.2 s to go (`riseMs`). What is asked sounds like where she lies.
- The chart a run begins on has the first part of its music (`chart.1.opens`, 43 s, up to the first change to E minor), which goes round by itself (asked for so, 2026-12-23: its first bars about a second after a press on Hard). It is made as the page is dressed and waits for nobody, and the title's own right after it: 44 s (`TITLE_FIRST`), up to where she begins her tune again; of its 194 s the title was silent until the last was drawn (reported 2026-12-24). Once she has gone from the chart to a place it is the whole, drawn meanwhile. Any bed can be drawn so: a context shorter than the bed is its first part (`Band.long`).
- A bed is 36 MB. On a phone, or with 4 GB and less, two are drawn ahead and three held; otherwise five and five.
- Each sound is drawn once, though two players play them (`sounds.ts`), and only once it may be needed (`NEAR`): at the first press what a first fight can need, the Court, the Bitaxi, a dock's and the last ship's when a stop with them is next. `ears.mjs <dir> total` says how much there is in all. No piece of the drawing should hold the page for 50 ms: an echo is cut where its sound ends (`until` in kit.ts), for the browser prepares it on the page's own thread.
- Nothing is heard twice alike in a row (`varied.ts`, 2026-12-23): each time up to 5 % faster or slower, and never within 2.5 % of the last time. What has notes of the song in it, and the Court, would be out of tune: they have two takes at the least instead, which come in turn. A sound with a `step` climbs, 5 % for each.
- `Bench.gain` has no default target. It had one, and everything that only moves a number was heard as well: under each groan lay a bare reed.
