const S = (mine, theirs, hand = [], more = {}, over = {}) => ['draft', { scene: { mine, theirs, hand, colours: 'WB', their_lands: 5, ...more }, ...over }];
const M = (you, foe, more = {}) => ['mtg', { you, foe, ...more }];
export const SCENES = {
  artist: S(["Thraben Inspector", "Healer's Hawk"], ['Blood Artist', 'Attended Knight'], ['Swamp'], { life: 2 }, { all: true }),
  copter: S(["Smuggler's Copter", 'Thraben Inspector', "Healer's Hawk"], [], ['Swamp'], { their_life: 3 }),
  goat: S(["Blade Splicer", "Healer's Hawk"], ['Blood Artist', 'Serendib Efreet', 'Blade Splicer'], ['Swamp'], { life: 4 }, { all: true }),
  snail: S(['Attended Knight', "Healer's Hawk"], ['Grave Titan'], ["Smuggler's Copter", 'Thraben Inspector', 'Swamp'], { colours: 'WB' }),
  priest: S(['Attended Knight'], ['Grave Titan', 'Vorstclaw'], ['Banisher Priest', 'Flickerwisp', 'Swords to Plowshares'], { colours: 'W' }),
  stop: M({ board: ['Mountain', 'Mountain', 'Mountain', 'Mountain', 'Demon Wall', 'Llanowar Elves'], hand: ['Shock', 'Shock', 'Mountain'] }, { board: ['Llanowar Elves', 'Mountain', 'Mountain'], hand: ['Mountain'] }),
  bat: M({ board: ['Swamp', 'Swamp', 'Plains', 'Plains', 'Island', 'Plains'], hand: ['Seam Rip', 'Get Lost', 'Deep-Cavern Bat'] }, { board: ['Llanowar Elves', 'Demon Wall'], hand: ['Shock'] }),
  ooze: S(['Scavenging Ooze', 'Attended Knight'], ['Grave Titan'], ['Swamp'], { colours: 'GB', their_grave: ['Mulldrifter', 'Cloudblazer'], grave: ['Blood Artist'] }),
  zero: S(['Blood Artist', 'Attended Knight'], [], ['Swamp'], { their_life: 12 }),
  crew: S(["Smuggler's Copter", 'Blood Artist', 'Attended Knight'], ['Grave Titan', 'Vorstclaw'], ['Banisher Priest', 'Village Rites', 'Swamp'], { their_life: 12 }),
  ayli: S(['Attended Knight', 'Thraben Inspector'], ['Plains', 'Swamp', 'Swamp', 'Swamp', 'Ayli, Eternal Pilgrim', 'Blood Artist', 'Reassembling Skeleton', 'Stitcher\'s Supplier', 'Soul Warden', 'Llanowar Elves'], ['Swamp'], { life: 6, colours: 'WB', their_hand: [] }, { wants: ['Ayli, Eternal Pilgrim: ', 'Reassembling', 'Ayli, Eternal Pilgrim: ', 'Stitcher'] }),
};
