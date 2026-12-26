// What stands on the page: six ships, six people, six parts, in the new dress. The rules of each are the game's own.
export const SHIPS = [
  { id: "picket", sky: "act1", name: "Sentry", of: "The Drawn", was: "Picket", say: "A turn to draw the line back, a turn to let it go. You can watch it do it.",
    people: "A person is a knot in a line. Their ships are spars that never touch, held in kilometres of line, and they fire by letting one go." },
  { id: "kettle", sky: "act2", name: "Swell", of: "The Poured", was: "Kettle", say: "Its shot doubles every turn that nobody is holding it shut.",
    people: "Each of them is cast once, for one thing, and sets. A ship is one pour. They fire by cracking a piece off their own hide." },
  { id: "bumboat", sky: "act1", name: "Gape", of: "The Hollow", was: "Bumboat", say: "It drifts in front of whatever we throw, and keeps it. It has never hurt anybody.",
    people: "What is empty is free. They live in what others leave behind, and nobody has seen more of them than the limbs." },
  { id: "greaser", sky: "act1", name: "Glide", of: "The Drawn", was: "Greaser", say: "There is no part of it that stays where it is. It is out of any hand by the end of the turn. Hit it.", people: null },
  { id: "ram", sky: "act3", name: "Inbound", of: "The Still", was: "Ram", say: "It's falling straight at us. Every third turn it hits, for more than we can take. Put things in its way.",
    people: "The colder, the higher. A small frozen heart, and vanes by the hundred to carry every bit of warmth away. We are the warmest thing they have ever met." },
  { id: "everythingInItsPlace", sky: "act3", name: "Absolute", of: "The Still", was: "Everything in Its Place", say: "Built for nine hundred. One of them is still aboard. Where he is, a cell is warm, and a warm cell fires.", people: null },
];
export const WHO = [
  { id: "bernadette", name: "Bernadette Sloan", was: "lifts, Viviston docks, licensed", first: "They had me down as equipment.", does: "The first foe grabbed in a fight is caught that turn.", costs: "Next turn, a place less." },
  { id: "ngaire", name: "Ngaire Tautari", was: "mended cargo nets, forty years", first: "Hold this end.", does: "A hand that holds a thing can grab another: they are one.", costs: "And pay as one." },
  { id: "norm", name: "Little Norm", was: "pushes ships, by choice", first: "I'm only small but I can shove.", does: "A foe hit by a thrown foe does nothing this turn.", costs: "Nor does the thrown one." },
  { id: "tam", name: "Tam Ferrier", was: "kept the harbour breakers charged", first: "Don't shake hands. No, really. Don't shake hands.", does: "The third turn of a fight ends: every foe is hurt by 9.", costs: "Hands on foes let go." },
  { id: "lunt", name: "Miss Lunt", was: "listened to other people's ships", first: "They're talking about you. Do you want to know, or not?", does: "She sees what the foes will do next turn, too.", costs: "The strongest foe has 1 more pull." },
  { id: "colin", name: "Colin", was: "a cook, who got tired of cooking", first: "He only needs the sun on him. He's no trouble.", does: "As each turn ends, the largest wound closes by the number of the turn.", costs: "A held one too." },
];
export const PARTS = [
  { id: "tinOpener", name: "Splitter", was: "Tin Opener", from: "off the Poured", grip: 4, text: "Grabs a foe: tears 8 off its hull as a wreck, and holds that.", ways: ["Deep Split", "Open Breach"] },
  { id: "mother", name: "Feeder Artery", was: "Mother", from: "ours", grip: 2, text: "A hand it holds has twice the grip.", ways: ["Long Artery", "Lasting Strength"] },
  { id: "readingLamp", name: "Hot Vane", was: "Reading Lamp", from: "off the Still", grip: 3, text: "Every shot comes to the rib where what it holds stands.", ways: ["Afterglow", "Backscatter"] },
  { id: "churchOrgan", name: "Common Line", was: "Church Organ", from: "off the Drawn", grip: 4, text: "When it throws, every container on her back flies too, at the same foe.", ways: ["Return Line", "Every Hand"] },
  { id: "letterbox", name: "Catching Mouth", was: "Letterbox", from: "off the Hollow", grip: 2, text: "Once a fight, it can grab a shot before it is fired. It holds it as a slug.", ways: ["Wide Mouth", "Spits Back"] },
  { id: "idleHands", name: "Storing Tendon", was: "Idle Hands", from: "ours", grip: 1, text: "While it is empty it stays, and gains 4 grip each turn.", ways: ["All Tendons", "Release Blow"] },
];
