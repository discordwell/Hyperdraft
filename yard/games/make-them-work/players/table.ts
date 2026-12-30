// What people and cards are worth, for the test player who knows the game (run.ts). Both are counted, and whoever changes a rule of the fight counts them again, or he plays yesterday's game.

/**
 * What each is worth beside two others: half of the patience they save in a fight (players/power.ts `with2`, 172 fights of all four acts, 30 December 2026, ±1 to 2 on this scale). By the values of the evening before,
 * from before whoever has others work passed over whoever else does, he took the Senior Partner and the Thought Leader first.
 */
export const POWER: Readonly<Record<string, number>> = {
  headofno: 8, brand: 8.2, chief: 7.4, vest: 6.5, rocket: 6, fund: 7.7, rival: 7.6, efficiency: 5.8, reception: 6.6, otherdept: 5.8, coach: 5.7, department: 5.7, copyowner: 5.5,
  review: 5.4, morning: 5.4, night: 5.1, podcast: 5.1, lobbyist: 4.9, newsletter: 4.9, growth: 4.8, founder: 4.7, angel: 4.5, assistant: 3.9, press: 3.8, carwash: 3.7, survey: 3.7,
  partner: 3.7, passive: 3.4, philanthropist: 3.3, triathlon: 3.1, middleman: 3, poster: 2.8, recruiter: 2.8, club: 2.7, lawyer: 2.7, valedictorian: 2.7, doctor: 2.2, recovery: 2.2, dean: 2,
  kinder: 1.7, covers: 1.7, remote: 1.5, consultant: 1.5, runclub: 1.4, hustles: 1.4, intern: 1.3, banker: 1.2, door: 1, earlybird: 0.9, hand: 0.7, interim: 0.5, retired: 0.2, working: 0,
  // Counted anew the same day, when each step of an executive added one: those of the third place of The Frontier, and the first in the list above. The Head of No is a guess: he saved 26 with 25 a day.
  rulekeeper: 8.8, yesman: 4, gardener: 2.9, bridge: 0.3,
};

/**
 * What a card saves of his patience in a fight against a plain line in its place, as it comes and underlined (players/cards.ts, 82 fights of 30 December 2026). A single one is only known to about 2, so the count of the
 * day before stands in it with four tenths. By that older one alone he took nearly every card and had 25 on his list, and one who passed every card and underlined his eight stood close beside him.
 */
export const SAVES: Readonly<Record<string, readonly [plain: number, better: number]>> = {
  chairs: [4.1, 5.2], month: [3.6, 5], fasttrack: [3.3, 4.3], copier: [2.6, 3.7], nepotism: [2.5, 5], team: [2.3, 3.1], treadmill: [2.1, 2.8], sleepin: [1.8, 2.4], sowhat: [1.8, 3.5],
  conference: [1.7, 2], gossip: [1.7, 2], attic: [1.5, 2.4], quick: [1.5, 2.2], welcome: [1.5, 1.5], headcount: [1.3, 2], hold: [1.3, 2.7], party: [1.2, 2.2], redeye: [1.2, 2.3], seating: [1.2, 2.6],
  cake: [1.1, 1.7], nightshift: [1.1, 2.4], openplan: [1.1, 2], passwords: [1.1, 1.5], corner: [1, 3.9], everybody: [1, 2], titles: [1, 3], alarm: [0.9, 2.1], snooze: [0.9, 1.8], agency: [0.8, 2.7],
  duck: [0.8, 2.5], wedding: [0.8, 1.6], everyone: [0.7, 1.5], fomo: [0.7, 1.6], dayoff: [0.6, 2.4], hedge: [0.6, 1.4], micro: [0.6, 2.1], offer: [0.6, 1.4], tomorrow: [0.6, 0.6],
  bookcase: [0.5, 1.9], carpool: [0.5, 0.8], olympics: [0.5, 1.1], recycling: [0.5, 1.4], firstday: [0.4, 1.5], hotdesk: [0.4, 0.7], ooo: [0.4, 0.8], overqualified: [0.4, 0.8], readout: [0.4, 0.7],
  urgent: [0.4, 1.5], demotion: [0.3, 0.9], options: [0.3, 1.7], sametitle: [0.3, 1.2], allhands: [0.2, 1.8], letgo: [0.2, 0.6], groupchat: [0.1, 0.6], openbar: [0.1, 0.7], swap: [0.1, 0.7],
  inboxzero: [0, 0.4], returns: [-0, 0.8], thread: [0, 0.4], exit: [-0.1, 1.2], noclocks: [-0.1, 2.2], receipts: [-0.1, 0.6], unsubscribe: [-0.1, 0.3], meeting: [-0.2, 0.2], parachute: [-0.2, 0.2],
  promotion: [-0.2, 3.2], referral: [-0.2, 0.3], archive: [-0.3, 0.2], package: [-0.3, 0.3], sleepwalk: [-0.3, 0.2], trophy: [-0.3, 0.1], you: [-0.3, 0.1], parking: [-0.4, 0.1], voicemail: [-0.4, 0],
  friends: [-0.7, 1.1],
  lawn: [0, 0.5], gutters: [0, 0.5], garage: [0, 0.5], drawer: [0, 0.5],
};
