// Every word that is spoken in the intro, once, by the panel it is spoken in.
//
// The owner's script, 2026-12-26, letter for letter: these words stay as they are until he asks for others. What was mended
// is agreed with him ("Why all the theatrics", "you'd say no", "Money and a full share of loot"); beside that only capitals
// and full stops where he wrote a line in haste, and one slip of the keyboard ("you're going to want to see this").

export const SAID = {
  "2a": "I hate humans.",
  "2b": "Me too. Ready whenever you are.",
  "3.1": "So what's this huge cargo? Why all the theatrics, this meeting?",
  "3.2": "Three full clan battalions, plus arms and supplies, to Freeport Viviston.",
  "3.3": "You're asking us to help you invade other humans?",
  "3.4": ["Paying you.", "Money and a full share of loot, though we may be late to the party.", "Hence the money."],
  "3.5": ["The last Clan Ku Saran invasion was a fiasco.", "Same for Clan Gor'tal.", "And Clan Vokshar.", "So why? Why now?"],
  "4.1": "I was so sure you'd say no.",
  "4.2": ["We didn't say yes.", "So convince us."],
  "4.3": "The Courts.",
  "4.4": "They want Viviston's doctors, its longevity spas, its bioengineered toys.",
  "4.5": ["They can't take it without the others wanting it.", "But they can put it under new, less troublesome management."],
  // With a full stop (the owner, 2026-12-26): with a comma all five first readers took it for one name.
  "4.6": ["Not us.", "The Bitaxi.", "We're just the hired guns."],
  "4.7": "No.",
  "5.2": "We got 'em, pants down. Your turn.",
  "5.3": "Alright, you heard the boss. Be ready for anything.",
  "7.1": ["I thought they'd put up a fight.", "Yeah, they didn't even have shields."],
  "7.2": "Boss, you're going to want to see this.",
  "7.5": "If found, please return to",
  "8.2": "I hate humans.",
  "8.3": "I really, really, really hate humans.",
} as const;

/** Who speaks, as a reader of the screen is told. No name is spoken in the intro. */
export const WHO = {
  talok: "The Melk leader", second: "A second Melk", big: "A Melk", salvor: "Another Melk",
  captain: "The captain", first: "The first officer", mate: "The second mate", young: "The third mate", all: "All four, together", chip: "On the chip",
} as const;
