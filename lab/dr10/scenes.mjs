const S = (mine, theirs, hand = [], more = {}, over = {}) => ['draft', { scene: { mine, theirs, hand, colours: 'WB', their_lands: 5, ...more }, ...over }];
const M = (you, foe, more = {}) => ['mtg', { you, foe, ...more }];
export const SCENES = {
  artist: S(["Thraben Inspector", "Healer's Hawk"], ['Blood Artist', 'Attended Knight'], ['Swamp'], { life: 2 }, { all: true }),
  copter: S(["Smuggler's Copter", 'Thraben Inspector', "Healer's Hawk"], [], ['Swamp'], { their_life: 3 }),
  goat: S(["Blade Splicer", "Healer's Hawk"], ['Blood Artist', 'Serendib Efreet', 'Blade Splicer'], ['Swamp'], { life: 4 }, { all: true }),
};
