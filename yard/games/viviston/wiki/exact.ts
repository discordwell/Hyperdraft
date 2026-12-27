// What happens exactly, where a part's words leave a question: under each part, person and arm on their page. These are
// rules and no advice: nothing here says what a part is good for or what goes with it. No number that can be tuned is
// typed: it stands on the part itself. In a ship's lines `{x}` prints it from the ship's own `n`.

export type Exact = { /** As it comes, and grown further too. */ readonly as?: string; readonly own?: string; readonly metal?: string };

export const EXACT_PARTS: Readonly<Record<string, Exact>> = {
  // What she sets out with.
  palm: {
    own: "A third Palm on that ship ends it for all of them, until one lets go. Other hands make no difference. A Palm that was made better is still a Palm.",
    metal: "By the grip it has at that moment, all in one hit. The hand does nothing more this turn.",
  },
  seam: {
    as: "On anything but a wound it holds with its plain grip.",
    own: "Only while it holds a wound itself. The others get smaller by its plain grip, not by the larger one, whether a hand is on them or not. A wound under a Clot stays as it is.",
    metal: "Only what this hand itself closed, and never more than the wound had left.",
  },
  sling: {
    as: "A ship still has to have been caught for a turn before it can be thrown.",
    own: "After its first throw it may take hold and throw once more. After the second it is done for this turn. The first throw was a letting go too.",
    metal: "Any ship it has a hand on, as soon as that ship is caught.",
  },
  greatArm: {
    own: "Once it has gone on holding through the end of a turn. The place is filled at the next draw.",
    metal: "Once when it takes hold, and again when the turn ends.",
  },
  // Grown, common.
  breastbone: {
    as: "Whatever it holds, a container too, and whichever hands are on that ship. The ship this hand holds itself doesn't have to be caught to be put there: until it is, it strikes as before, and its own blow at that bay goes past it. Half of the grip, rounded up. Two of them halve it once. A ship that no grip can catch stays so. Away from that bay it takes the whole again at once, and a ship with less grip on it comes loose.",
    own: "Each of them by itself.",
    metal: "By half of what it takes elsewhere. On whatever this hand holds, and for as long as a ship stands there.",
  },
  thickSkin: {
    as: "What is shown at that bay at that moment, drawn there by a Lure Magnet or not, and the missiles on their way to it. A ship that is caught adds nothing. Where nothing is aimed it cannot grab, and a bay with a wound can be unguarded too. The plate stands at that bay, in this hand, and can be moved and thrown like a container. Let go of, it drifts.",
    own: "As large as the wound was at its largest. The plate stays in this hand, and stands at that bay if the bay is unguarded.",
    metal: "One of those bays is covered only while nothing stands there itself. Moved to another bay, the plate covers the ones beside that.",
  },
  everybodyPull: {
    as: "A Finger, a Slender Hand, a hand that a Perch holds and a Phantom Limb whose grip ran out take no place. It changes at every moment with what those hands do. Hands that hold nothing add nothing.",
    own: "On a ship, a wound, a container, a wreck or a missile. A hand there that takes no place adds both.",
    metal: "Only for full sets of containers. What is in a hand is not in your bays. Made better both ways, it has all of it.",
  },
  raw: {
    as: "How large the wound is does not matter.",
    own: "For every wound then, the one this hand is on too.",
    metal: "Each time a bay that had no wound gets one, by a blow or by a part. Not when an old wound grows.",
  },
  itchyPalm: {
    as: "For any reason. It then goes among the spent and is stronger when it is drawn again.",
    own: "Its own stowing too, held or empty, for as long as it is out. The grip is there at once.",
    metal: "By the grip it has after it grew stronger. If its grip ran out, by the grip it will come back with.",
  },
  whip: {
    as: "Thrown, opened, or out of grip, and this one too. A hand that lets go in several turns is one more each time. The ships are hurt one after another, from the left.",
    own: "For every other hand that let go earlier in this turn, each once, beside what it gives already.",
    metal: "For the rest of the fight. It always takes at least 1.",
  },
  goodRiddance: {
    as: "The first hand that lets go in a turn adds nothing, each one after it does. It lasts for this turn, the squeeze that ends it included. A hand that lets go because of that same squeeze comes too late.",
    own: "What it has when it takes hold is added to its grip, and falls with it. Hands that let go later in the turn add to it as before.",
    metal: "Only what it throws itself.",
  },
  cork: {
    as: "At a bay that nothing stands in front of it opens a wound of 1, or takes hold of the wound that is there. What other hands do on a wound under it does nothing. A blow that reaches you there goes in under the Clot: the wound grows, and the Clot loses 1 grip, also while another hand holds it. When its grip runs out, all of the wound bleeds. On anything but a wound it is a plain hand, and its grip falls each turn.",
    own: "When the turn ends, rounded up.",
    metal: "When the turn ends, before anything bleeds. The numbers of the two are added to this wound, and those two are closed. Hands on them let go.",
  },
  softSpot: {
    as: "Every blunt blow that gets through, at any bay, a missile's too. Half is rounded up. It is a wound like any other: one that is at that bay already grows by it. It first bleeds when the next turn ends. With two such hands a blow is still halved only once.",
    own: "Once a turn, however many blows land. The hand comes at the next draw.",
    metal: "As much as that blow opened, as each turn ends, for the rest of the fight. Every such blow adds to it.",
  },
  hug: {
    as: "For the rest of the fight, and never under 1. Its grip catches like that of any hand. If the ship is caught only by what is lost as the turn ends, it still acts on that turn. On anything but a ship it is a plain hand.",
    own: "It can now fall to 0. The ship breaks in that moment, before the ships act, however much hull it has left, and its wreck is in the strongest hand on it. A ship that has no hull stays caught for the rest of the fight instead.",
    metal: "Every blow of that ship is smaller by as much as this hand has made it easier to catch, for the rest of the fight.",
  },
  holdStill: {
    as: "Through the end of this turn and of the next, whether you opened the hand or its grip ran out. It need not have been held long. With no hand on it, it stands in front of nothing.",
    own: "After this turn, as many turns as have ended while this hand held it, and at least 1.",
    metal: "One that was caught stays caught through the next turn, as before, and costs no hand. Nor does a hand whose grip runs out: that comes too late to stop a ship.",
  },
  pinkie: {
    as: "While it is empty it takes a place like any hand. The place it frees by taking hold is filled at the next draw.",
    own: "At each end of a turn, for this fight. The new one has grown the same way, and is shuffled into the deck.",
    metal: "It is not changed for another hand when it is empty. After it has let go, its grip is whole again next turn.",
  },
  pouch: {
    as: "It still has less grip after it, as any hand, and no new hand comes for it. With no cubicle free it has a container in it then, and can throw that at once.",
    own: "All it has gained for the fight as well.",
    metal: "The number a container has in your bays, or a wreck as its ship broke. If it has grown, it keeps the larger one.",
  },
  mother: {
    as: "The chain: this hand, every other that holds that hand, and every hand that holds one of these. Their grip as it stands on them, and it falls as theirs does. Two of them on one hand each add all of it.",
    own: "Whoever holds it, and for the hands that hang on it. The Long Artery need not hold anything itself, and gives itself nothing.",
    metal: "All that the chain gave it when the Feeder Artery lets go, until that hand lets go too. If its grip runs out, what it gave in its last squeeze. What hangs on the Feeder Artery is lost with it. A hand that has kept it once does not keep it again in this fight, from any Feeder Artery.",
  },
  handMeDown: {
    as: "Whatever the other hand held. The other hand has let go and is done for this turn.",
    own: "The new hand comes beside this one, which stays as any does that has stowed.",
    metal: "It is added to its own, for as long as it holds this.",
  },
  greenThumb: {
    as: "When the turn ends, before the ships strike. This hand is one of them. A container, a wreck, a missile or a plate. On a ship or a wound it is a plain hand.",
    own: "Until that hand lets go.",
    metal: "It starts again when it takes hold of something else.",
  },
  deadAhead: {
    as: "As the turn ends, after the squeeze and before any ship strikes. The ship doesn't have to be caught: this hand alone keeps it in front of that bay, and only of that one. If it is not caught, it strikes as before, and its own blow at that bay goes past it. Two of them both ram. A container in a hand, in front of a bay or adrift is not in its place, so it adds nothing then. One that you stow again in time does.",
    own: "A wreck that lies in one of your bays. One in a hand or adrift adds nothing.",
    metal: "The first turn it rams as before, and from then on each turn harder. It starts again when this hand holds another ship, or when the ship stands elsewhere as a turn ends.",
  },
  falseRib: {
    as: "It is each ship's blows there as this turn ends. A blow that comes in a later turn is not among them, and neither is one of a ship that is caught, held still or under a Heavy Lid. A missile that lands there is a blow of the ship that let it go. Each ship is hit by all that another strikes with there, in the same moment. Of three, each is hit by the next. Laid on a bay, the hand is spent.",
    own: "Blows at three bays meet then, whatever stands in front of the two outer ones. Only the one it is laid on has to be unguarded.",
    metal: "In the turn after this one. Whatever else they do this turn, they still do.",
  },
  // Taken, common.
  pileUp: {
    as: "Whichever hand throws, for as long as this one is out and has not let go, holding something or not. It works, too, when it was itself on the ship that is thrown. Usually one of the two breaks, and the other is caught. If neither breaks, both are. A hand that can throw a ship in the turn it is caught can throw this one on. A ship that nothing can catch does nothing this turn all the same.",
    own: "What those two would strike with as this turn ends, at the moment of the throw. A blow that comes in a later turn is not among them. If neither breaks, each is hit by the other's. A ship that is thrown on has nothing ready anymore.",
    metal: "If neither breaks, both are caught for two turns.",
  },
  readingLamp: {
    as: "At once: the lines on the page move. It is the bay of the wound it holds, or the one that what it holds stands in front of. If that stands nowhere, nothing changes. Holding a hand, it goes by what that hand holds. A missile goes where the Lure Magnet pulls as it is let go. Of two Lure Magnets, only the one that took hold first draws the blows.",
    own: "For the rest of the fight, until a Lure Magnet holds something else.",
    metal: "Once for each blow, before it lands. A ship that breaks by it does not strike that blow.",
  },
  convoyLine: {
    as: "Half the grip, rounded up. It is asked at every moment, whatever makes the held ship easier or harder to catch. If that ship breaks or this hand lets go, each takes its own grip again at once. A ship that no grip can catch stays so, and with this hand on it nothing changes for the others.",
    own: "As the first turn on which it holds ends, and each turn after that. A ship that comes later has it from the end of its first turn.",
    metal: "As the turn ends: the ship it holds by the half that it takes less, each other one by how much more grip it would take than that. What Standing Limit took for good is added.",
  },
  burningGlass: {
    as: "In the turn it grabs the ship, or in a later one. The ship doesn't have to be caught. In a later turn the call is this hand's act. It holds on. The three lights are out for the rest of the run. With no light left there is nothing to call.",
    own: "The lights that burned when the run began and do not burn now.",
    metal: "If no ship stands further right, only its own is hurt.",
  },
  cargoVise: {
    as: "What stands there or is held there at that moment. What drifts adds nothing, nor does a missile that still flies. It is once a turn: a squeeze that a Command or a Squeeze Engine adds has only the grip of the hand. It is no grip: it doesn't help to catch. Nothing of it is used up.",
    own: "In front of any bay but the ship's own.",
    metal: "By what it takes at that moment. A ship that no grip can catch adds nothing.",
  },
  keelhaul: {
    as: "The ship has to be caught, by all the hands on it together. It goes from the bay it stands at to the one where you let go of it, one after the other. If it stands nowhere yet, it is only set down. At each bay the hands on it squeeze as they do when the turn ends, with all that a hand does at that bay only. Then each of them loses grip. One that has none left stays on the ship to the end of the way and does nothing more. There it lets go, and if the others can't hold the ship, it comes loose. It costs no hand its act.",
    own: "The grip is lost at every bay of both.",
    metal: "Each by its number, also at the bay where the ship is let go of. It is no squeeze.",
  },
  dogLead: {
    as: "You choose the bay, as with a caught ship. If it is not caught, it still does what it showed, and its own blow at that bay goes past it, whole, and reaches you. One that strikes even caught meets its own blow there. The blows of the others land on it. The last ship loses to its own shutters what they strike for, not twice that.",
    own: "If something else stands at one of those bays, that is struck.",
    metal: "Blows, throws and missiles, not squeezes. For as long as this hand holds it.",
  },
  coatHooks: {
    as: "Its grip runs out also when another hand holds it, and on a turn when no other hand loses any. That costs a new hand whatever it held. Opened by you, it costs none.",
    own: "With its full grip again. It has still not had its act. It passes over a ship no hand can grab. If there is no other, it lets go for good.",
    metal: "As each turn ends, for the rest of the fight. It adds up.",
  },
  doorstop: {
    as: "Put down by you, or by a hand whose grip ran out, not thrown or passed. It takes blows there and does not drift, and pays when the fight ends as if a hand held it. A hand can take it again. If it stood nowhere, it stands at the bay it is over, or at an unguarded one. It acts again only when it put something down itself.",
    own: "Only while no hand is on it. It goes into the bay with the fewest containers.",
    metal: "While it stands there with no hand on it.",
  },
  frontDoor: {
    as: "Nothing goes through to you either. The next blow of the turn finds what it holds as if any hand held it. A missile that lands is a blow too. What it stops adds up until something with this hand on it is thrown, and is lost when this hand is spent. A Slow Fuse does not multiply it. A blow at a wound it holds goes in as always.",
    own: "What it stops of both adds up.",
    metal: "Only the next throw, whichever hand throws. It takes all of it along.",
  },
  bootScraper: {
    as: "Its own grip counts, and that of every other hand that is on the ship at that moment. It is a hit, not a squeeze: as the turn ends it squeezes besides. Taking over from another hand is a grab, too.",
    own: "Even if another hand held that ship: it lets go. With no cubicle free, the wreck is left as by any other hit.",
    metal: "On and on, as long as something is left over. Each ship once, and one out of reach is passed over. How hard it hits is asked once, before the first ship.",
  },
  letterbox: {
    as: "A blow of a ship that is not caught. That ship then does not strike it. The missile can stand in front of a bay. A missile that is on its way already can be taken by any hand, and that does not use up the one time. Each Shutter Trap has its own.",
    own: "Their numbers are added. Missiles that it lets go, and all else it does, still come.",
    metal: "Only a missile. At any ship.",
  },
  sorryGun: {
    as: "At once, one blow for each other hand, whatever made it let go, for all its grip at that moment. One whose grip ran out has none left and strikes nobody. When Parting Blow itself lets go, it does not strike.",
    own: "It starts again each turn.",
    metal: "From there too, for the grip that hand had left.",
  },
  looseOne: {
    as: "It need not hold anything itself, but it must not have let go this turn. If it is on that ship, it is one of the hands there. A grab of its own does nothing.",
    own: "Rounded down. What it holds stays in the hand, as large as it was.",
    metal: "Before that blow lands, and again before each further one: harder for each hand on that ship then. If the ship breaks by it, the blow does not come.",
  },
  kettleLid: {
    as: "Its largest blow of this turn. Of two that are equal, the first. A ship with one blow does not strike. The others come.",
    own: "Each of them keeps back its own largest.",
    metal: "All that it kept back for as long as it was held. The number stands on the hand.",
  },
  coldHands: {
    as: "You cannot open it, it does not throw, and no other hand can take over from it. Alone it loses 1 grip a turn as any hand does, and at 0 it lets go. Another hand on the same container, wreck or missile can throw it. Parts that make every hand let go do not move it. What it gains stays for as long as it holds, and is there at once. A hand lets go for any reason, also when what it held is gone.",
    own: "On a ship, a wound, a container, a wreck or a missile.",
    metal: "At once, with the grip it has by then, and never less than its full one. It passes over a ship no hand can grab.",
  },
  wrongWayUp: {
    as: "At 0 the wound is closed, and hands on it let go. What is left of the throw drifts in front of that bay.",
    own: "With no hand on it.",
    metal: "One that can be thrown. It loses hull as in any throw. If it lives it is free again, and if it breaks its wreck drifts.",
  },
  jackInTheBox: {
    as: "From the deck or from among the spent, whatever broke the container. In your turn it comes at once and can act. If the container breaks as the turn ends, it is there for the next turn. Each container brings one Burst Hatch.",
    own: "The ship that struck the container, or the one the container was thrown at, if it is still there.",
    metal: "Once for each ship.",
  },
  // Taken, uncommon.
  bigLoudOne: {
    as: "You name the ship when it throws, and on its way no hand is on it. Every other throw of that turn makes it larger by what that throw could hurt for, before it or after it, of any hand and by the words of a part too. A ship that is thrown adds its hull. A hit is no throw. It lands before the ships act. If that ship is gone, it lands on the one with the least hull. Until then any hand can take hold of it, as large as it is now. What is left of it drifts.",
    own: "Its whole number on each of them, also if the ship you named is gone. Nothing is left of it.",
    metal: "If it lives. One that strikes though it is caught strikes all the same, and what nothing catches is not caught by this either.",
  },
  longNose: {
    as: "Each of them is hit for the whole number, also behind a ship that breaks. Ships to the left of the first one are not hit, and one that nothing can reach is passed over. The hand holds it again at once, as large as it was, and can throw it again next turn. It has thrown all the same: a part that answers a hand that throws answers this one too. A ship it holds is thrown as by any hand: at one ship, not in the turn of the grab, and it does not come back.",
    own: "From the last ship back to the first. A ship that broke on the way out is passed over.",
    metal: "The ships behind are hit for that much more. Those wrecks are gone, and pay nothing.",
  },
  niceGun: {
    as: "This is what it does instead of a squeeze, so whatever makes it squeeze makes it strike. The wreck does not get smaller.",
    own: "Once for each wreck, only when the turn ends.",
    metal: "A container, a plate or a missile. At 0 it breaks.",
  },
  inTow: {
    as: "Each of them lets go of the ship as the turn ends, and is there again next turn, 1 weaker, beside as many new hands as if it had gone. One that has only 1 grip left goes among the spent. A hand that cannot let go stays where it is.",
    own: "Only the hand that throws it has had its act, so each hand on it can throw it once a turn. The ship loses its hull as by any throw. If it breaks, its wreck stays in the strongest of them.",
    metal: "This hand too, each once, after all else in the turn. It comes too late for what the ship does this turn.",
  },
  hatStand: {
    as: "For as long as this one holds it.",
    own: "All the way down a chain of hands.",
    metal: "Until that hand is empty.",
  },
  goodBoots: {
    as: "At once, and besides its squeeze as the turn ends. The first time by its grip, then each time harder than the last, on into the next turns, until it lets go itself. Whatever made the other hand let go, but not when its grip ran out. It catches by its grip alone. On a wound it closes that by as much.",
    own: "Also as the turn ends, when several run out of grip.",
    metal: "One right after the other, both as hard. If the ship breaks by the first, there is no second.",
  },
  bagOfBolts: {
    as: "Their numbers are added. If a wreck is among them, the whole is a wreck, and pays as one: the largest. If not, each container in it is still paid by itself when the fight ends. A missile on its way is not taken. If something else stands at a bay beside it, that is struck.",
    own: "The web pays as many times as there are wrecks in it.",
    metal: "Its whole number on each ship, whichever hand throws it.",
  },
  tinOpener: {
    as: "Once, when it takes hold. The piece is a wreck of that ship, with its own number. It pays if that ship had lost no hull in this fight before; one that has mended since was hurt all the same. If it breaks the ship, the ship's real wreck is in this hand and there is no second one. On anything else it is a plain hand.",
    own: "What the ship loses and what the piece weighs, both. A ship that cannot be caught has no such number: it loses no more than without this.",
    metal: "One throw, by any hand, at any time in this fight. The ship is hurt twice as much. What is thrown loses no more than it would. Taken hold of again, the ship has a hole again.",
  },
  teaUrn: {
    as: "Before all else as the turn ends, its grip comes off the container. By what came off, your largest wound gets smaller before it bleeds. Of two as large it is the one further left, and never one under a Clot. Then no hand loses its 1 grip, also on the turn that empties it. Grip that a part says it loses is lost all the same.",
    own: "A wreck, a missile or a plate.",
    metal: "Before they act.",
  },
  oneWithButtons: {
    as: "Each other hand that holds something, one after another. The usual squeeze still comes when the turn ends. Nothing bleeds, strikes or loses grip because of it.",
    own: "A hand whose ship broke or whose wound closed in this squeeze. It can still act.",
    metal: "Once, on the turn it took hold.",
  },
  dinnerGong: {
    as: "Any blow or missile, whoever it came from, on a ship, container, wreck or missile there, whoever holds it. One squeeze for each blow. This hand can be empty. Hands on containers, wrecks, missiles and wounds do nothing. A blow at a bay with nothing in front of it does not set it off.",
    own: "The wound that this very blow made can be closed by it.",
    metal: "What else it wanted to do this turn does not happen.",
  },
  // Taken, rare.
  halfABridge: {
    as: "After the last ship on the right comes the first. The same number again, once: it is not carried on from there. With no other ship it does nothing.",
    own: "Held by a hand or not. What hurts the ship it holds still goes on to the right.",
    metal: "For as long as that other ship is caught.",
  },
  somebodysAnchor: {
    as: "From the turn after it took hold. The ship is hurt by the grip of every hand down the chain and by the number of what hangs at its end. For a caught ship that is its hull. No hand lets go and nothing gets smaller. A ship at the end cannot be the one that is hit.",
    own: "Each time with the whole sum.",
    metal: "After the hit, this hand too. If the ship broke, the strongest of them holds its wreck. What hung at the end drifts.",
  },
  stillTicking: {
    as: "Thrown in the turn it was taken, it hits with its plain number, the turn after it with the double, and so on. The turns belong to the container, wreck or missile: they stay when another hand takes it, and are gone when it drifts. Only its own number is multiplied: what a Linked Shoulder, a Ram Plate or a Recoil gives is added once, after that. It loses only its own number.",
    own: "Every throw of a container, wreck or missile, not of a ship.",
    metal: "The turns this hand has held this ship or this wound, this one too.",
  },
  captainsChair: {
    as: "Nothing catches the Absolute: there an open shutter strikes it and not you, for each hand that is on it, this one too. Any other ship has to be caught, by any hands, as long as this one is on it. It strikes as often as there are hands on it when the ships act, this one too: each time with all it showed for this turn, at whoever has the least hull at that moment. That can be the ship itself: if it is alone, it strikes itself, and once it has broken it strikes no more. It does nothing but strike.",
    own: "One after another, each as often as there are hands on it, at whoever has the least hull then.",
    metal: "The blows it showed when it broke. If it showed none, one blow of the wreck's number. Once a turn, however many hands are on it.",
  },
  bilgePump: {
    as: "It looks at your blood as a turn begins. The new hand comes from your deck, beside all the others. If your blood runs out, you are left with 1, and a container from your fullest bay is gone. If your cubicles are empty, one in a hand goes. If there is none at all, you are lost. Each time your blood runs out it costs one.",
    own: "What is left of it, if it was in a hand and has been struck.",
    metal: "As a throw, with its number. If the last ship breaks by it, you have won.",
  },
  // One place of their own.
  paperweight: {
    as: "Drawn, it lies in your hand and takes a place, held or not. Held, it can stand, be struck, be thrown and grow, as a missile can. Thrown, it is the first hand you draw next turn, that much larger, and one more than would have come. The hand that threw it can act again, unless the blade stays in it. It grows for every ship on its way, whoever threw it. Broken or let go of, it is spent as the turn ends, and loses nothing by it. It never pays.",
    metal: "Each ship that this throw breaks, wherever it was thrown. The wreck stays where it is.",
  },
  politeCough: {
    as: "Whichever ship they hold, as the turn ends. With no other hand on a ship it does not squeeze, but it still catches. Each squeeze is by its whole grip, and a hurt of its own. For catching it is its grip once. Told to squeeze by another hand, it squeezes as often again. What a ship's line says of squeezing holds for each of them. A Tether it hauls in by one length, like any hand.",
    own: "So a hand on its own ship adds one squeeze more than a hand on another ship.",
    metal: "First the one it holds, then the one to the right, and so on. With more squeezes than ships it goes around again. One that is out of reach is passed over, unless a hand is on it.",
  },
  sundayBest: {
    as: "What was struck loses nothing, and nothing goes through. The ship is hurt by the blow's number. For a missile that is the ship that let it go. Something you threw does not come back. A blow at a wound it holds goes in as always.",
    own: "It doesn't have to be the same ship that strikes again. Grown both ways, the second goes back only from what it holds itself.",
    metal: "For containers, wrecks, missiles and caught ships in any of your hands, one blow each, for as long as this hand is out and has not let go.",
  },
  goodSilver: {
    as: "This hand is one of them. The squeezes of all hands as the turn ends are one hurt together. A throw, a hit, the city's light and what the ship bleeds are a hurt each.",
    own: "It starts again each turn.",
    metal: "For the rest of the fight. It always takes at least 1.",
  },
  fishSlice: {
    as: "It comes out of the deck or the spent, whatever breaks the ship. The other half stays in the hand that has the wreck. If no hand has it, that half goes to a free cubicle, and drifts if there is none. If this hand is out already and holds something, its own half goes to a cubicle in the same way. A half pays like any wreck: held, or in a cubicle, as the fight ends.",
    own: "It comes again each time, if it lies in the deck or among the spent.",
    metal: "One missile each turn, as large as what this hand took off the ship.",
  },
  afterYou: {
    as: "From the turn after it took hold. The ship keeps the gift until it breaks. Then the gift drifts. A ship can be given any number of them.",
    own: "Rounded down.",
    metal: "Before it acts. The gift is then gone.",
  },
  wisdomTooth: {
    as: "Wherever it lies as that fight is won: in play, in the deck, among the spent, or thrown away. You choose one of the rare parts you are shown. It takes the same cubicle.",
    own: "The next one you win, for then it is replaced.",
    metal: "All you have in this fight, wherever they lie. It is never replaced.",
  },
  churchOrgan: {
    as: "Its own throw first, then the containers one after another. If that ship breaks, the others go at the one with the least hull, and all come back too, each with the number it had. If it does not break, all that fly are gone. When the last ship breaks, the rest stay in your bays.",
    own: "What this hand itself threw comes back only if the last ship breaks in that turn.",
    metal: "After the containers, one after another. They are gone and pay nothing. When the last ship breaks, the rest stay in your bays.",
  },
  neverLetGo: {
    as: "On a ship, a wound or a hand it loses grip like any. It is there on the first turn, beside the hands that are drawn, and can throw what it holds at once. That is the last container of your fullest bay, and one of those you have.",
    own: "Of a bay with several, the last one. Each of them is still paid by itself when the fight ends. Thrown, the smallest breaks. The others go back into their cubicles whole, and a free hand can take one out again in the same turn. With no cubicle free they drift. As a shield they stay one until all of them are used up.",
    metal: "The largest is the ship whose wreck has the highest number, and of two that are equal the one with the most hull. Until you have won a fight, it holds a container. Made better both ways, the containers in it are paid, and the wreck is not. Thrown, the wreck is the one that breaks.",
  },
  lap: {
    as: "You take hold of somebody by their picture. All they do in a fight then happens twice, as long as this hand is on them. Somebody whose words are about the run and not about a fight cannot be held.",
    own: "One act for each of them.",
    metal: "What stands after \"But\" in their words is off for as long as they are held.",
  },
  // Grown, uncommon.
  nip: {
    as: "A wound that is there already grows by as much. The Bleeding Bud is on it, and then the hands come. On anything else it is a plain hand, and nobody comes.",
    own: "One that no hand is on.",
    metal: "As each turn ends, for the rest of the fight.",
  },
  takeThis: {
    as: "The ship loses twice the wound, and never more than its hull. The wound closes by as much as the ship lost. What is left stays on you, open.",
    own: "The ship is hurt as before. Only the Wound Lifter lets go of the wound. A Clot stays on it and keeps it from bleeding; other hands stay and close it as the turn ends, and what they leave bleeds.",
    metal: "The ship is not hurt now. It bleeds by the whole wound, and not twice that, as each turn ends, for the rest of the fight. On you the wound is closed.",
  },
  secondBreakfast: {
    as: "Off a ship, what this hand's own share took, and never more than the hull that was left. A container, wreck or missile gets smaller by its grip and breaks at 0. You never have more blood than your most. Nothing comes from a wound.",
    own: "The hands that are on it as it breaks, whatever breaks it and whoever gets the wreck. A container, wreck or missile that breaks feeds you no more than before.",
    metal: "The blood you had no room for.",
  },
  giveAHand: {
    as: "It is this hand's act, so it must be empty too, and it does nothing more this turn. The other hand must not have let go this turn. It is thrown by the grip it has now.",
    own: "If the ship broke, it holds the wreck. It has not used its act.",
    metal: "This one then has to hold something, and does not throw. It costs the act of the hand that throws.",
  },
  idleHands: {
    as: "When the turn ends, if it did nothing in it. Once it has let go of something it is spent like any hand, and comes back with its printed grip.",
    own: "Those that did nothing this turn, for as long as this one is empty.",
    metal: "On top of what it had. It gains nothing more as that turn ends, and stays for as long as it is empty.",
  },
  boa: {
    as: "On the first turn it squeezes with its plain grip, on the next that is doubled, and on every turn after it is doubled again, up to where the words say. What is doubled is the grip it has left, and that still falls by 1 a turn, unless another hand holds it.",
    own: "The next ship it takes hold of before it is spent. It may let go of the wreck for that.",
    metal: "All its doubled squeezes added up, and that twice, as one squeeze: a ship's line about squeezing is asked on the turn it lets go. Also when its grip runs out.",
  },
  lastGasp: {
    as: "Before anything else doubles it. A hand that another hand holds loses no grip, so it stays there.",
    own: "While this one holds something. Fingers too.",
    metal: "It has that grip every time it is drawn. The lower number belongs to this way alone. With a Common Cramp beside it, it has the higher one like any hand.",
  },
  // The two that no deck holds: one of their ways adds no words of its own.
  finger: { metal: "It does what any Finger does. The name says that the Budding Palm it came from grew the metal's way." },
  newborn: {
    as: "Not always a grip of 1: what made it says how strong it is.",
    own: "The ship it came from is the one whose blows it goes on striking.",
    metal: "It does what any New Hand does. The name says that the Graft Bed it came from grew the metal's way.",
  },
  // Hands that hold hands. A chain is all hands that hang together, two at least: said here once, and at each of them in the rulings.
  fingerLadder: {
    as: "It comes before any other hand is drawn, and takes a place as any does. Its grip is higher for each hand in its chain, itself and the Fingers too, for as long as they hang there. The Fingers come each time it grabs. A Finger has a grip of 1 and takes no place. Only the last hand of a chain loses grip, so the ladder loses one Finger a turn, from its end, and this hand loses none until the last is gone. Put a hand on the last Finger, and the Fingers stay.",
    own: "As your turn begins, if this hand holds something. It climbs onto whatever hand is the last of the chain then, a Finger or not.",
    metal: "The number on this hand when it grabs, with all it has gained for the fight, and without what its chain gives it.",
  },
  graspReflex: {
    as: "A hand joins when it takes hold of a hand of the chain. This hand itself joining a chain counts too. A hand that has joined takes no place until it lets go. The new hand comes from your deck, beside all the others, however many there are. Fingers that climb on do not count.",
    own: "The chain with the hand that has just joined. It keeps that grip until the fight is over.",
    metal: "Each time a hand joins, for all hands there are in the chain then. If the chain holds no ship, nobody is hurt.",
  },
  tugOfWar: {
    as: "Each with its own grip and its own words, as if it were on it: it squeezes, and it counts for catching. The first is the hand that holds the ship, and gains nothing. This hand may be anywhere in the chain. A weapon that holds on takes no place in it, for it holds that ship with the others. It works on a wound as well: then the whole chain closes it.",
    own: "These numbers in place of the others.",
    metal: "After the squeeze, for all hands in the chain, this one and the one on the ship too.",
  },
  trapeze: {
    as: "It is this hand's act, and it can do it in the turn it has grabbed, too. The hand that holds the ship lets go of it and has the other in the same moment, and all the others stay on it. What the chain held is free again, and a wreck drifts. The squeeze is one more: all of them squeeze again as the turn ends.",
    own: "However it broke. Where no other ship is left, the chain keeps the wreck. The wreck drifts, and pays only if a hand has it when the fight is won.",
    metal: "A ship is thrown with all its hull, and both lose the smaller number. A wreck goes too. A ship that was not caught just stays behind.",
  },
  armInArm: {
    as: "Every blow, at any bay, a missile's too, whatever stands there. With no hand on it, and on no hand, it does nothing. Two of them in one chain both count.",
    own: "As the blow comes, before it lands. What a missile loses goes back to the ship it came from.",
    metal: "This number in place of the other.",
  },
  crackTheWhip: {
    as: "The hand furthest from the ship the chain holds. If two are as far, the one that joined later. That can be this very hand. The rest of the chain stays as it is. If the ship breaks, the last hand stays where it was.",
    own: "The hand on the ship counts once, the next twice, the one after it three times. All of it doubled, as always.",
    metal: "Before it is hurt. It does nothing as this turn ends, however hard it is to catch.",
  },
  milkTeeth: {
    as: "Only then. They are there for the next turn, empty, and stay until each has let go once.",
    own: "Four of them on one ship have four each. Every Finger there is one of them, whatever made it.",
    metal: "All of them, so nothing is let go of.",
  },
  heaveHo: {
    as: "This hand is not one of them. A thrown ship is larger as well. With a Slow Fuse on it too, this is added once and not multiplied.",
    own: "All the way down the chains.",
    metal: "Every hand that was on it. If the ship broke, only the strongest, and it holds the wreck.",
  },
  fatLip: {
    as: "Half is rounded up. Nothing goes through. A caught ship that stands there gains hull. It costs the grip also while another hand holds this one. At 0 it lets go at once. A blow at a wound it holds goes in as always, and costs no grip.",
    own: "When the turn ends. Only a container, wreck or missile, not a ship.",
    metal: "Rounded up as well. The higher cost in grip belongs to this way alone.",
  },
  // Grown, rare.
  midwife: {
    as: "As strong as the wound was at its largest. The hand is there for the next turn. Any hands may have closed it, if this one was on it.",
    own: "If that ship is still there. A wound you made yourself has nobody.",
    metal: "While the Scar Bud holds anything.",
  },
  badBlood: {
    as: "All that hands and parts closed in the turn, together, as one hurt for each ship, before your wounds bleed. A wound that gets smaller and stays open is part of it. A ship that breaks then does not act anymore.",
    own: "What ships lose by bleeding, not what they lose by this hand.",
    metal: "You have won, and the wounds that are still open do not bleed. Not while another ship is still to come.",
  },
  phantomLimb: {
    as: "From then on its grip does not fall. It ends when you open it, when what it holds is gone, or when a part's words take its grip. For as long as it goes on so, it is not in the deck.",
    own: "Its full grip of that moment, with what it had gained.",
    metal: "Each turn, for the rest of the fight. Never under 1.",
  },
  tantrum: {
    as: "At once, whatever the reason, except a throw or another hand taking over. Only if no other hand is on it, and a caught ship only if it can be thrown. What the other hand's own words do with it comes first. If there is no ship, it drifts.",
    own: "The ship loses twice its number.",
    metal: "Each by itself, at whoever has the least hull then.",
  },
  ticklishBit: {
    as: "For any reason. As many come as have let go, this one too, and then one more. A hand that cannot let go does not. If its grip runs out as the turn ends, they come before the next draw, and that only fills what is still free.",
    own: "Then it drifts.",
    metal: "All the grip that was on it, as one hurt.",
  },
  gullet: {
    as: "The ends of turns are added up: those at which the ship is caught, stands before a bay that is empty and is held by this hand. Whoever else holds it makes no difference. Before another bay it begins anew. A bay is empty when no container and no wreck is stored in it and it has a cubicle for one: a bay whose cubicles your parts have all taken is none. What the ship had taken drifts. There is no wreck, and no parts from it.",
    own: "It is this hand that must have had the first one, in this fight. It may have let go since.",
    metal: "What it takes at that moment.",
  },
  hush: {
    as: "The ends of turns are added up for every ship by itself. A ship that comes later starts at none. This hand must hold something only at that last moment. Each ship is then a wreck in the hand that holds it. One that stays caught with no hand on it leaves you nothing.",
    own: "It is its wreck then, in the hand that holds it.",
    metal: "Every ship caught, and none of them lost hull in that turn, by anything.",
  },
  welcomeAboard: {
    as: "There is no wreck. It counts what that ship took at the end. Broken in your turn it is there at once, broken as the turn ends it is there for the next. It is so also if other hands were on the ship.",
    own: "Each turn, with the largest blow that kind of ship has.",
    metal: "It is asked each time the ship is hurt or gets easier to catch while this hand is on it.",
  },
  growingPains: {
    as: "It was made better the same way, has the grip printed there, and still holds that hand. Words that begin with \"When it grabs\" do not happen now. For this, an empty hand can be taken hold of too.",
    own: "It must hold something as the fight ends.",
    metal: "While it holds that ship, caught or not, the blows it showed. If the ship is not caught, it still strikes its own as well.",
  },
};

export const EXACT_PEOPLE: Readonly<Record<string, string>> = {
  tam: "Once in each fight. The ships are hurt before anything bleeds. The hands on them let go only after the ships have acted, so a ship that was caught does nothing on that turn. A hand on a ship Tam cannot hurt keeps it. A ship that breaks by it leaves its wreck in the hand that held it. A Chain Stopper does not let go.",
  pim: "Not ships. Those are thrown the turn after they are caught, at the earliest.",
  ulla: "The line holds and squeezes as a hand does, needs no place, and its grip never falls. Lines on one ship add up. Alone they can catch it, but it takes a hand to throw it. Only grip that runs out leaves one, not a hand opened by you or by a ship.",
  keepDry: "That one and another from the same bay. If there is none, one from the nearest bay. Both are paid when the fight ends. If only one is left, the hand takes one. Thrown, it breaks, too: one of them is in your bays again, in the bay with the fewest containers.",
  sixtieth: "Each ship once, and two ships in a fight. A hand that goes over to something else has let go, too. A throw is none, and neither is grip that runs out. Other hands can stay on that ship. It does nothing at all that turn: it does not burn you either.",
  lunt: "The first hand that grabs it, for squeezing and for catching, for as long as it holds. No other hand gets this once it has let go. If the same hand comes back to that ship, it has it again.",
  bashir: "Rounded down, by the lights there are when the fight begins.",
  colin: "By 1 on the first turn, by 2 on the second, and so on, before anything bleeds. Of two as large, the one further left. A wound that closes so in a hand has closed in that hand.",
  esperanza: "As she comes aboard, you choose a hand and the way it gets better, before anything else is asked. If no hand of yours can be made better, nothing is asked. When a part gets better, the same part joins once more, as it was before: not made better, or, where Doctor Weight opens a second way, made better the first way. If no cubicle is empty, you choose what is cut loose for it, as always. Since she does nothing in a fight, no hand can hold her there.",
  szabo: "At each wreck you then have two choices: graft it, or eat and strip it. The half is rounded up.",
  petty: "A wound opens when a blow, or something of yours, gets through to that bay for the first time in the fight. A wound that is there and gets larger is not a new one, and a bay that has paid once pays no more. The container is one like any other until the fight ends: it can be held, thrown and moved.",
  luis: "Again each time. The hand stays in its place, rested, and one fewer is drawn. A Ship Hook stays in its place too, and is no use for a turn.",
  agnieszka: "Any hand, however small its grip. It is asked after the squeeze, as the wounds bleed. A hand whose grip runs out lets go later, so the wound does not bleed that turn.",
  abernathys: "Only if a cubicle is free. As the turn ends, before what has drifted long enough goes. It comes back as a whole container, whatever number it had.",
  ngaire: "Before the ships strike. It grows once, however many hands are on it, and only for this fight: a larger container pays no more, and a larger wreck feeds and strips no more.",
  lucian: "Every blow of a ship that turn goes to it, wherever it was aimed, whatever becomes of the hand; missiles that come down that turn, too. A ship that is caught strikes nobody, not itself either. What burns you still reaches you. Once it is broken, the others strike you again.",
  fatoumata: "A wreck that stands at a bay and pays is asked too. Containers are not, and neither is a wreck that pays nothing anyway.",
  warden: "Missiles too. The page does not let you put anything in front of that bay.",
  sunny: "In every fight, those at the end of an act too. A fight that ends within a turn is won on that turn. If you have no container, nothing is taken.",
  junho: "The first empty hand from the left that has not let go and has had no act this turn. The catch is his act and not the hand's, so that hand can throw at once. If there is none, any other empty hand gets it, and throws next turn at the earliest: but never the hand you have just opened to be rid of it, and never one without grip. If there is no hand for it, it drifts, and does not grow.",
  wiebke: "One in each of the two strongest hands. Half of the number, rounded up. Each of them pays like a whole one.",
  norm: "Each hand gives what it would give as the turn ends, and gives it again then. A hand that holds more than one ship or wound squeezes them all. Every throw and every hit that takes hull off a ship shoves it, and so does whatever else hurts it. A ship whose card says that nothing shoves it stays where it is.",
  bernadette: "From the grab on. As soon as a second hand holds the ship, it takes the grip it always took, of all of them together; once that one lets go, it is caught again.",
  obuya: "In the drift, for that many days more than it takes there to make a part better. The part then has the words of both ways.",
  usher: "It has its printed grip again with all it gained for the fight, and as many new hands come as if it had gone. A Ship Hook is no use for a turn.",
  claire: "Missiles too. A blow that burns you is none, and neither is what falls on every bay at once: only the part of it at her bay is gone. From the next turn on that bay is one like any other.",
  wilf: "Half of the number it had before the throw, rounded down. The hand has let go, and holds it again.",
  maud: "Every hand that is empty as the turn ends, also one that threw, hit or let go. One hurt for each, before anything bleeds, and half of an odd grip is rounded up. After that they go among the spent like any empty hand.",
  ifeoma: "They need not follow each other. An act is a grab, a throw, a hit, a hand that takes over from another, or a use. Letting go is none, and neither is standing something in front of another bay. The ships do nothing at all: they do not burn you either.",
  oksana: "It does so from the moment another hand is on it, and takes its place again once none is. The hand that holds the other one takes a place as always. A hand that is taken over from another is still held, so nothing comes down. If the lowest hand opens, the hands on it open too, as they always do.",
  achille: "Each hand gives the grip it has itself, without what others lend it. It counts for squeezing and for catching. A hand further up the chain that nobody holds can still throw, and so can another hand on the same ship.",
  dot: "It comes back to where it was, with all hands on it, and only the hand that threw it has had its act: another one can throw it again in the same turn. The other ship is hurt as always. A hand whose grip runs out by it lets go.",
  tariq: "Containers, wrecks, missiles, ships and hands, whichever hand throws them, and also what a hand throws by its own words. The half is rounded down. Where something is thrown harder anyway, that is multiplied, too.",
  gwen: "By the lights there are at that moment, rounded down. The dockers squeeze as the turn ends, as hands do, and count for catching, so a small ship can be caught with no hand on it. It takes a hand to throw it. With fewer than 10 lights nobody comes. In the last battle they come beside the Swarmers.",
  kostas: "One that drifts at that moment. When the last ship leaves its wreck adrift you have one more turn to take it, or to leave it. One that is held, stands before a bay or is in a bay is yours as always. A wreck that pays nothing gives no light.",
  buzz: "Half of the lights there are at that moment, rounded down, on top of whatever else makes the throw harder. If the city has no light, it adds nothing.",
  haroldIris: "It counts for squeezing and for catching. Each gets the grip the other hand has itself, without what others lend it. Hands on those hands do not count as a third.",
  verity: "Its size at its largest, not what was left of it. It does not matter who or what closed the wound. If the ship is caught or out of reach, it is hurt all the same.",
  ambrose: "By 1 on the first turn, by 2 on the second, and so on, after the squeeze and before the ships strike. Only containers in your bays: not one in a hand, not one before a bay, and no wreck. It is for this fight only: a larger container pays no more. With no container in your bays it takes no blood.",
  breshka: "Hands that come later have it, too. It counts for squeezing and for catching, on wounds and containers as well. It does not make a hand hold for longer. On the first turn a hand cannot take another hand either.",
  moira: "Rounded down, from the hull it has at that moment. It is the first ship that is caught in the fight, by whatever catches it. A ship whose number is no hull does not count.",
};

export const EXACT_ARMS: Readonly<Record<string, string>> = {
  davit: "From the moment it takes hold. You cannot open it. It can still throw what it holds.",
  shyOne: "A container, wreck or missile in it stands in front of no bay. A wound in it still grows when a blow reaches that bay.",
  nightWatch: "The second time with the grip it has then, before that falls. If it holds nothing anymore, it does not squeeze again.",
  backDoor: "At each draw, if it is free. Of the hands that were spent at the same time, the one furthest right. If there is none, one comes from the deck.",
  redArm: "It is asked when hands are drawn. A hand that is still holding something there stays.",
  crane: "Its second act can be any act, on the same ship, wound or container too, or a throw of what it has just taken. When it lets go, its turn is over. An act that The Forty puts off is not followed by a second. A hand that takes two places goes there by itself when it is drawn and the Great Shoulder is free. It also takes only this one place if you move it there.",
};

/** "Fires harder", said of the ships of one row. */
const HARDER = "By {more:hits} for each that breaks, on Hard, and now and then by one more or one less, as the whole blow is rounded.";
/** What holds of every ship that tells its next turn (`tells`). */
export const TELLS = "Beside what it does this turn stands what it will do next turn, marked 'next'. It comes so, unless you change what it goes by: what you hold, or which ship breaks.";
/** What the line of a ship leaves open, a line each. `{more}`: a number out of its record; `{more:hits}`: the same as it is on Hard. */
export const EXACT_FOES: Readonly<Record<string, readonly string[]>> = {
  picket: ["If it stands first or third from the left, it first strikes on the second turn. If it stands second, on the third."],
  bailiff: ["A plate in a hand of yours, too.", "What it leaves with is lost, and so is its own wreck. Caught or broken before that, it drops what it took."],
  blockship: ["While it is there, no hand can take hold of another ship. Hands that are on one already stay, and no part brings a hand onto one. A hit gets there, and so does a throw.", "The {hands:word} hands haul it away as the turn ends, whatever their grip. Its wreck is in the strongest of them."],
  bosun: ["Each blow of the others comes a second time, at a bay of its own that the line shows. Caught or broken before the turn ends, the Magpie takes all of these second blows away."],
  bouncer: ["Each hand's squeeze is asked by itself, after every part has had its say. So is every throw, every hit and what it bleeds.", "A ship thrown at it hurts it for all the hull that ship has."],
  bumboat: ["A ship that is thrown flies past it. Caught or broken, it drops what it has."],
  cable: ["Its hull is the lengths that are still out. A hand hauls in as much with a grip of 1 as with more, and nothing else moves it: no throw and no hit.", "A card that says \"ship\" means a Tether, too."],
  station: ["A card that says \"ship\" means a Shutter, too."],
  capstan: ["No hand can grab it, and the hands on its chain do not have its wreck when it breaks: you have a turn more to take that. A throw or a hit hurts it like any other ship.", "Five lengths are out as it comes, and as many again after its press has shut.", "The press comes on the turn that begins with one length out, and only if the chain is loose as that turn ends."],
  chain: ["What tears at The Winch is the grip of all hands on the chain, whether they catch it or not.", "It can be neither hit nor thrown at, and it can't be thrown."],
  cutter: ["The strongest hand is the one with the most grip, and of equals the one further left. It keeps its place and its grip while it is no use."],
  duellist: ["Taking over from another hand is one, and so is a hit. Letting go is not. Hands that are on it already stay, and go on squeezing.", "It shows that it leaves on the first turn that begins with no other ship there, and is gone as that turn ends, with no wreck. A Barrier that is still there keeps it, too."],
  fireship: ["Thrown, it hurts by as much as it would go off for on that turn, and is broken by it."],
  greaser: ["Hands squeeze it first and then slide off, all but one that never lets go. The half is rounded up. A throw or a hit hurts it whole."],
  hospital: ["Throws and hits do hurt it. It mends neither itself nor another Pardon.", "Of a ship that breaks in pieces it mends only the piece you are at. One that is gone stays gone."],
  lighter: ["It takes one from your fullest bay, and none out of a hand. Caught, it takes none. If it is still caught after the hands have lost grip, it drops what it has."],
  limpet: ["The strongest hand is the one with the most grip, whether it holds something or not. As the turn ends it lets go. It keeps its place and can do nothing until the Boarder is caught or broken."],
  loft: ["The {rest:word} come even if it was caught as it broke."],
  monitor: ["On the {every:nth} turn, and every {every:nth} after it. Broken before that turn ends, it puts out none."],
  oyster: ["It is open on the turn it strikes, and a hand that is on it as that turn ends keeps it open. A hand can take hold of it shut, too. That does not open it, and the squeeze does nothing until it opens."],
  usualChannels: ["Taking hold, taking over and throwing are the acts that come late. Letting go is none of them, and neither is moving what a hand holds to another bay. A hand that waits does nothing else that turn, and what it holds stays where it is.", "What waits is done as the next turn begins, before new hands are drawn. If it can't be done anymore by then, it is lost.", "Caught in the middle of a turn, it puts off nothing more, and what waits already still waits.", "It tears loose once, and every hand on it loses hold. If it was still caught as the turn ended, it does not strike that turn. Caught again before it rams, it does not ram."],
  pressBoat: ["It takes the hand after it has struck, so that hand's grip is added from the next blow on. The hand lets go of what it held.", "Caught or broken, it gives the hand back at once, empty and with its act."],
  ram: ["The line shows from the first of the turns where it will come in. Caught on the turn it comes in, it does no harm and sets out anew. Being caught before that does not hold it up."],
  relief: ["Six ships have a job it can do: Eclipse, Conclave, Pardon, Maul, Champion and Looter. It does what they do on their turn, and nothing else that their line says. When any other ship breaks, it strikes for {hit:hits} every turn, on Hard.", "The first ship to break settles it for the rest of the fight. A Barrier that breaks gives it no job. Caught, it does nothing, not even what the other one did though it was caught.", "It takes every wreck, a Barrier's too, out of a hand as well. If it is the last to break, what it drops only drifts, and does not pay.", "On Hard, it strikes in as many bays every turn as an Eclipse, a Champion or a Looter does on Regular, and a grip stops all of it."],
  tick: ["It mends when the hands have squeezed. A wound with a hand on it gives it nothing."],
  boom: ["It gets back what it lost in that turn, as the turn ends. If another one breaks in that turn, or there is no other, it gets nothing back.", "On Hard, one that will be back leaves no wreck as it breaks. If another breaks in the same turn, both leave theirs.", "On Hard, one that is back comes again, and strikes two bays as it does, caught or not."],
  everythingInItsPlace: ["A shut one that is held, by a hand or by as many Swarmers as catch it, does not open: the next one that is free does, and after the last the first. If all are held, none opens.", "One that is open already strikes with a hand on it too, unless it is caught. On Hard, one that breaks while it's open strikes all the same, caught or not.", "There are never more than five open.", "A hand that would come back is shut in like any other. It comes back once it is free.", "What a shutter loses the Absolute loses too, no more than the shutter had.", "One that breaks only as the turn ends is made up for a turn later.", "What a shutter strikes for is the same however dark the city is.", "Norm shoves a ship that is hurt into the hands that hold it, and they squeeze again. Not this one, whatever hurts it. He does shove its shutters."],
  sentence: ["What falls is a fifth of the hull it has as the turn ends, rounded up, when the hands have squeezed. It is shared out over the five bays, and what is over goes to the middle ones. What is held before a bay stops its part there.", "After the first fall it draws itself up again. Hands that were on it stay on it.", "It breaks as it falls for the second time. If you still stand then, the fight is won. If a hand makes a wound of that last blow, the wound bleeds once first.", "Whatever keeps it from striking puts the fall off by one turn. The second fall is always three turns after the first, however late that was.", "It has twelve blocks. One comes loose for each twelfth of its hull, whatever took it, and drifts off as every wreck does."],
  talok: ["He calls a Raider even while he is caught.", "On Hard a Lure Magnet does nothing to his own blows. It draws those of the others.", "Throws and hits are throwing. A hand laid on a ship is holding ships. A hand laid on anything else, a container, a wreck, a missile or a wound, is guarding yourself. A hand that only goes on holding, or lets go, is none of them, and Swarmers are none either.", "He goes by what you did most often. Of two done equally often, throwing counts before holding ships, and that before guarding yourself. If you did none of them, he stays ready for what he was.", "In the first turn he is ready for what you have done most in this whole run.", "It is asked anew each time his ship is hurt. A throw counts for itself, and as the turn ends everything you did counts.", "What he catches is gone. The missile has the same number, starts next turn, caught or not, and lands a turn later.", "Ready for holding, he spares the Maul, the Looter and the Raiders too. What catches a ship, and what a throw or a hit does to it, is as ever.", "Ready for guarding, he looks again after each thing you do. If something stands before every bay, his blows stay where they were."],
  appeal: ["What a ship takes from you is added up over the whole run: its blows, what the wounds it opened bled, and what it burned. A missile's blow is that of the ship it came from. Under it stands how many turns the last fight with it took, and that blood.", "On Regular the blood it took is on its hull as well. Half of it comes back to you, rounded up.", "The first is there from the start. When the only one that is out breaks, the next is there next turn, whether you hold Appeal or not.", "Only the first blow of each in a turn is harder: by all the grip that catches Appeal while nothing is on it, and by 1 less for each 1 of grip that your hands and Swarmers have there.", "Throws and hits do nothing to it, and neither do Swarmers but hold it.", "What a Hound took, the Kennel has taken. A Fuse, a Snatcher, a Sawline, an Old Khan, a Successor and the ships at the end of an act never come back. When fewer than three have hurt you, a Raider, a Shrike or an Eclipse comes instead.", "A prison ship that is otherwise on Hard comes back as it is on Regular, but its blows are as large as on Hard."],
  seenAndNotHeard: ["A hand that has stayed on it from the turn before does not tell where it will strike, and taking over from another hand does not either. If the hand that told lets go again, it has still told, and the blows are smaller again."],
  ifEveryoneDidThat: ["If it was throws and hits, it strikes once more for each of them, for {thrown:hits} on Hard. If it was hands laid on ships, one new hand fewer comes, however often in a row. If it was hands laid on anything else, it takes one container.", "A hand that only goes on holding has done nothing. Of two that were as many, throws come first, then hands on ships."],
  wrecker: ["{more:hits} larger is its number on Hard in the first act. On Regular it is less there."],
  handsToYourself: ["The hands squeeze first. Then they have let go, and one wound after another comes at a bay that has none, or where the smallest is.", "These wounds bleed as that same turn ends, before a hand can be put on them. What a blow opens bleeds a turn later."],
  kettle: ["Each time it is {times:times} as large as before, and it stays so. What the siege adds is added after that."],
  turretB: [HARDER],
  turretC: [HARDER],
  turretD: [HARDER],
  knowYourStation: [HARDER, "It can be held and caught all the same, and then it does not strike."],
  properDistance: ["As it backs off, every hand on it loses hold.", "On Hard, the blows its line shows still come in the turn its tether is hauled in."],
  glasshouse: ["What hits it in one turn adds up on one plate, until that breaks. What is over is lost, and the next hit is the next plate's.", "What your hands squeeze as the turn ends is one hit, however many of them are on it, and so it breaks one plate at the most.", "On Hard, once a row is gone, what else hits it that turn is lost. The turn after, it sends nothing but that row, though iron that is out already still comes. The last row does not fall on you, for the fight is won."],
  orchard: ["The turn after it's half gone, every load on its hooks is at the top at once.", "Broken, each load that still hangs on it is a container of yours with {box2} in it, at the top or not."],
  thankYouForWaiting: ["Every act but letting go, whatever it is done to. Moving what a hand holds to another bay is free, too."],
  leastSaid: ["A hand with more grip than that hurts it by as much as is allowed. Each hand is asked by itself, and so is each throw. For catching it, all of their grip is added up."],
  lightsOutAtNine: ["Turns are added up as they end. Of hands that have held as long, the one further left goes first. It lets go, but keeps its place and the grip it has. It is no use until it wakes.", "On Hard, of hands that have held as long, those on it go first. One that took hold in this very turn lets go, too, and is there again next turn."],
  wipeYourFeet: ["Containers go back as large as they are, also those that drift. Wrecks, missiles, plates and ships are loose, and hands can take them again."],
  weDontDoThatHere: ["Taking over from another hand is taking hold. Hands that are on it already stay, and it can be caught on every turn. On the turn without squeezing they lose grip as always."],
};
