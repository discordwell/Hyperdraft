// What people and cards are worth, for the test player who knows the game (run.ts). Both are counted, and whoever changes a rule of the fight counts them again, or he plays yesterday's game.

/**
 * What each is worth beside two others: half of the patience they save in a fight (players/power.ts `with2`, 172 fights of all four acts, 30 December 2026, ±1 to 2 on this scale). By the values of the evening before,
 * from before whoever has others work passed over whoever else does, he took the Senior Partner and the Thought Leader first.
 */
export const POWER: Readonly<Record<string, number>> = {
  headofno: 8, brand: 8.2, chief: 7.4, vest: 6.5, rocket: 6, fund: 7.7, rival: 7.6, efficiency: 3.6, reception: 6.6, otherdept: 5.8, coach: 5.7, department: 5.7, copyowner: 5.5,
  review: 5.4, morning: 5.4, night: 5.1, podcast: 5.1, lobbyist: 4.9, newsletter: 4.9, growth: 4.8, founder: 4.7, angel: 4.5, assistant: 3.9, press: 3.8, carwash: 3.7, survey: 3.7,
  partner: 3.7, passive: 3.4, philanthropist: 3.3, triathlon: 3.1, middleman: 3, poster: 2.8, recruiter: 2.8, club: 2.7, lawyer: 2.7, valedictorian: 2.7, doctor: 2.2, recovery: 2.2, dean: 2,
  kinder: 1.7, covers: 1.7, remote: 1.5, consultant: 1.5, runclub: 1.4, hustles: 1.4, intern: 1.3, banker: 1.2, door: 1, earlybird: 0.9, hand: 0.7, interim: 0.5, retired: 0.2, working: 3.9,
  // Counted anew the same day, when each step of an executive added one: those of the third place of The Frontier, and the first in the list above. The Head of No is a guess: he saved 26 with 25 a day and 30 with 15, for a room takes some 9 a day, and says no to 8 since.
  rulekeeper: 8.8, yesman: 4, gardener: 2.9, bridge: 0.3,
};

/**
 * What a card saves of his patience in a fight against a plain line in its place, as it comes and underlined (players/cards.ts, 164 fights of 30 December 2026). A single one is only known to about 2, so the count of the
 * day before stands in it with a quarter. By that older one alone he took nearly every card and had 25 on his list, and one who passed every card and underlined his eight stood close beside him.
 */
export const SAVES: Readonly<Record<string, readonly [plain: number, better: number]>> = {
  chairs: [5.9, 7], month: [3.7, 4.9], nepotism: [3.6, 6], fasttrack: [3.2, 4.6], sleepin: [2.7, 3], party: [2, 3.1], attic: [1.9, 2.7], copier: [1.9, 3.2], team: [1.9, 2.4], hold: [1.8, 3.6],
  quick: [1.8, 2.6], sowhat: [1.8, 3.4], treadmill: [1.8, 3], agency: [1.7, 3.1], conference: [1.7, 2.5], corner: [1.6, 4.4], titles: [1.6, 3.2], nightshift: [1.5, 2.8], welcome: [1.5, 1.7],
  gossip: [1.4, 1.9], redeye: [1.4, 2.7], duck: [1.2, 3], everyone: [1.2, 2], headcount: [1.1, 1.3], micro: [1.1, 2.7], hedge: [1, 2.8], recycling: [1, 3.4], snooze: [1, 2.4], alarm: [0.9, 2],
  exit: [0.9, 2.1], bookcase: [0.8, 2.9], everybody: [0.8, 1.6], hotdesk: [0.8, 1.1], ooo: [0.8, 1.1], passwords: [0.8, 1.1], swap: [0.8, 1.4], wedding: [0.8, 1.9], noclocks: [0.7, 2.6],
  promotion: [0.7, 4.6], seating: [0.7, 2.4], allhands: [0.6, 1.9], overqualified: [0.6, 1.2], cake: [0.5, 2.7], openplan: [0.5, 1.8], dayoff: [0.4, 2.2], offer: [0.4, 1.4], options: [0.4, 1.7],
  readout: [0.4, 0.4], sametitle: [0.4, 1.1], olympics: [0.3, 0.7], urgent: [0.3, 1.2], carpool: [0.2, 0.4], tomorrow: [0.2, 0.7], letgo: [0.1, 0.3], you: [0.1, 0.9], demotion: [0, 0.4],
  fomo: [-0, 1], package: [0, 0.5], openbar: [-0.1, 0.6], firstday: [-0.2, 1.1], meeting: [-0.2, 0.2], parachute: [-0.2, 0.1], referral: [-0.2, 0.2], returns: [-0.2, 1], sleepwalk: [-0.2, 0.2],
  thread: [-0.2, 0], unsubscribe: [-0.2, 0.1], archive: [-0.3, 0], friends: [-0.3, 2], groupchat: [-0.3, 0.1], inboxzero: [-0.3, 0], parking: [-0.3, 0.2], receipts: [-0.4, 0.2],
  voicemail: [-0.4, 0.1], trophy: [-0.5, -0.1],
  lawn: [0, 0.5], gutters: [0, 0.5], garage: [0, 0.5], drawer: [0, 0.5],
};

/** The same in the fights of runs built round one way (`Round`, run.ts), for whoever builds one on purpose: what counts emails is worth nothing where nobody writes any. */
export const WAYS: Readonly<Record<"emails" | "outdoing", Readonly<Record<string, readonly [plain: number, better: number]>>>> = {
  emails: {
    receipts: [2.9, 4.4], thread: [1.9, 1.9], everybody: [1.7, 2.7], archive: [1.4, 2.5], ooo: [1.4, 2.9], readout: [1, 1.5], voicemail: [0.9, 1.1], hold: [0.7, 1.6], copier: [0.5, 2],
    inboxzero: [0.5, 1.1], urgent: [0.3, 1.6], passwords: [0.2, 1], unsubscribe: [0, 1], conference: [-0.6, 1],
  },
  outdoing: {
    olympics: [1.5, 2.2], meeting: [1.3, 2.2], trophy: [1, 1], openplan: [0.9, 2.1], package: [0.8, 1.9], parking: [0.7, 0.7], groupchat: [0.5, 1.1], seating: [0.5, 1.2], gossip: [0.4, 0.5],
    carpool: [0.1, 0.5], team: [0.1, 0.2], fomo: [-0.7, 0],
  },
};
