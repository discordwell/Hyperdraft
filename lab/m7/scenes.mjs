// The laid moments: what lies where, and what is done.
const N = (n, c) => Array(n).fill(c), D = ['golgari_midrange_netdeck', 'mono_red_netdeck'];
const SCENES = {
  swing: { lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves', 'Badgermole Cub'] }, foe: { board: [...N(4, 'Mountain')] }, decks: D }, go: ['Attack: all|All attack|Attack with everything|Attack with all'] },
  block: { lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves'] }, foe: { board: ['Nova Hellkite', 'Hired Claw', ...N(4, 'Mountain')] }, all: true, decks: D }, go: [] },
  duel: { then: [[1200, '^Attack$']], lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves'] }, foe: { board: ['Nova Hellkite', ...N(4, 'Mountain')] }, all: true, decks: D } },
  kill: { lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth'] }, foe: { board: ['Hired Claw', 'Llanowar Elves', ...N(4, 'Mountain')] }, wants: ['Hired Claw blocks'], decks: D } },
  cast: { move: 'Badgermole', lay: { you: { hand: ['Badgermole Cub', 'Forest', 'Requiting Hex'], board: [...N(4, 'Forest'), 'Llanowar Elves'] }, foe: { board: ['Hired Claw', ...N(4, 'Mountain')] }, decks: ['simic_ouroboroid_netdeck', D[1]] } },
  land: { move: 'Forest', lay: { you: { hand: ['Badgermole Cub', 'Forest', 'Requiting Hex'], board: [...N(4, 'Forest'), 'Llanowar Elves'] }, foe: { board: ['Hired Claw', ...N(4, 'Mountain')] }, decks: ['simic_ouroboroid_netdeck', D[1]] } },
  bolt: { move: 'Shoot@820@300', lay: { you: { hand: ['Shoot the Sheriff', 'Swamp'], board: [...N(4, 'Swamp'), 'Llanowar Elves'] }, foe: { board: ['Hired Claw', 'Sunspine Lynx', ...N(4, 'Mountain')] }, decks: ['sc64_2026_02_02_7th_ub_netdeck', D[1]] } },
  shock: { move: 'Shock@110@90', lay: { you: { hand: ['Shock', 'Mountain'], board: [...N(4, 'Mountain')] }, foe: { board: ['Hired Claw', ...N(4, 'Mountain')] }, decks: [D[1], D[1]] } },
  end: { move: '^End turn', lay: { you: { hand: ['Mountain'], board: [...N(4, 'Mountain')] }, foe: { board: ['Hired Claw', ...N(4, 'Mountain')] }, decks: [D[1], D[1]] } },
  hurt: { lay: { you: { board: [...N(4, 'Forest'), 'Llanowar Elves'] }, foe: { board: ['Nova Hellkite', 'Hired Claw', ...N(4, 'Mountain')] }, active: 'foe', all: true, decks: D }, go: [] },
};
const R = 'scene';
Object.assign(SCENES, {
  tersa: { move: 'Tersa@900@560', lay: { you: { hand: ['Tersa Lightshatter', 'Mountain', 'Shock', 'Sear'], board: [...N(4, 'Mountain'), 'Hired Claw'] }, foe: { board: ['Llanowar Elves', ...N(4, 'Swamp')] }, decks: [D[1], D[0]] } },
  dark: { lay: { you: { hand: ['Shock', 'Mountain'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Nova Hellkite'] }, foe: { board: ['Deep-Cavern Bat', 'Qarsi Revenant', 'Doomsday Excruciator', 'Llanowar Elves', ...N(4, 'Swamp')] }, decks: [D[1], D[0]] } },
  dduel: { d: { [R]: { mine: ['Flametongue Kavu', 'Grave Titan', 'Monastery Swiftspear'], theirs: ['Vampire Nighthawk', 'Serendib Efreet'], hand: ['Lightning Bolt'], colours: 'BR' } } },
  dswing: { d: { [R]: { mine: ['Flametongue Kavu', 'Grave Titan', 'Monastery Swiftspear', 'Kokusho, the Evening Star'], theirs: [], hand: ['Lightning Bolt'], colours: 'BR' } } },
  dcast: { move: 'Goblin Soldier|Legion Warboss', d: { [R]: { mine: ['Grave Titan', 'Monastery Swiftspear'], theirs: ['Serendib Efreet'], hand: ['Legion Warboss', 'Lightning Bolt', 'Kokusho, the Evening Star', 'Mountain'], colours: 'BR' } } },
  dtitan: { move: '1', nth: 0, d: { [R]: { mine: ['Monastery Swiftspear'], theirs: ['Serendib Efreet'], hand: ['Grave Titan', 'Lightning Bolt', 'Mountain'], colours: 'BR' } } },
  dbolt: { move: '1@820@240', nth: 1, d: { [R]: { mine: ['Monastery Swiftspear'], theirs: ['Vampire Nighthawk'], hand: ['Grave Titan', 'Lightning Bolt', 'Mountain'], colours: 'BR' } } },
  dswords: { move: "1@820@240", nth: 1, d: { [R]: { mine: ["Monastery Swiftspear"], theirs: ["Vampire Nighthawk", "Serendib Efreet"], hand: ["Grave Titan", "Swords to Plowshares", "Plains"], colours: "WR" } } },
  dtheirs: { move: "^End turn", d: { [R]: { mine: ["Monastery Swiftspear"], theirs: ["Serendib Efreet"], hand: ["Lightning Bolt", "Mountain"], colours: "BR" } } },
  dhurt: { move: "^End turn", d: { [R]: { mine: ["Llanowar Elves"], theirs: ["Serendib Efreet", "Grave Titan", "Flametongue Kavu"], hand: ["Lightning Bolt"], colours: "BR" } } },
  dend: { move: '^End turn', d: { [R]: { mine: ['Monastery Swiftspear'], theirs: ['Serendib Efreet', 'Grave Titan'], hand: ['Lightning Bolt', 'Mountain'], colours: 'BR' } } },
});
Object.assign(SCENES, {
  sanct: { move: 'Soulstone@700@560', lay: { you: { hand: ['Shock', 'Soulstone Sanctuary', 'Mountain', 'Sear'], board: [...N(2, 'Mountain'), 'Hexing Squelcher'] }, foe: { board: ['Deep-Cavern Bat', 'Qarsi Revenant', ...N(3, 'Swamp')] }, decks: [D[1], D[0]] } },
  theirs: { move: '^End turn', lay: { you: { hand: ['Mountain', 'Shock'], board: [...N(4, 'Mountain'), 'Hired Claw'] }, foe: { hand: ['Qarsi Revenant', 'Shoot the Sheriff', 'Swamp'], board: ['Deep-Cavern Bat', ...N(5, 'Swamp')] }, decks: [D[1], D[0]] } },
  win: { then: [[1200, '^Attack$']], lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves', 'Badgermole Cub'] }, foe: { life: 5, board: ['Hired Claw', ...N(4, 'Mountain')], hand: ['Shock', 'Shock'] }, decks: D }, go: [] },
  lose: { move: '^End turn', then: [[3200, '^No blocks']], lay: { you: { life: 3, hand: ['Mountain', 'Forest'], board: [...N(4, 'Forest'), 'Llanowar Elves'] }, foe: { board: ['Nova Hellkite', 'Hired Claw', ...N(4, 'Mountain')] }, all: true, decks: D } },
  dwin: { d: { [R]: { mine: ['Flametongue Kavu', 'Grave Titan', 'Monastery Swiftspear'], theirs: ['Serendib Efreet'], hand: ['Lightning Bolt'], colours: 'BR', their_life: 4, their_lands: 4 } } },
  dburn: { move: '0@820@120', nth: 1, d: { [R]: { mine: ['Monastery Swiftspear'], theirs: ['Vampire Nighthawk'], hand: ['Grave Titan', 'Lightning Bolt'], colours: 'BR', their_life: 3, their_lands: 4 } } },
});
Object.assign(SCENES, { foe: { move: '^End turn', m: { seed: 7, pre: ['^Keep', 'Play Soulstone', '^End turn'] } }, foe2: { move: '^End turn', m: { seed: 7, pre: ['^Keep', 'Play Soulstone', '^End turn', 'Play Mountain', 'Cast Hexing', '^End turn'] } } });

const L = 'sc32_2026_02_03_4th_izzet_lessons_netdeck', UB = 'sc64_2026_02_02_7th_ub_netdeck', AZ = 'azorius_simulacrum_netdeck', JE = 'jeskai_control_netdeck', GO = 'golgari_midrange_netdeck', RE = 'mono_red_netdeck', MG = 'sc32_2026_02_03_1st_mono_green_landfall_netdeck';
const mine = [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx'], hand = ['Mountain', 'Tersa Lightshatter', 'Hexing Squelcher'];
Object.assign(SCENES, {
  tkill: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Shoot the Sheriff', 'Swamp'], board: ['Deep-Cavern Bat', ...N(5, 'Swamp')] }, wants: ['Shoot the Sheriff>Sunspine'], decks: [RE, GO] } },
  tburn: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Lightning Strike', 'Shock'], board: ['Hired Claw', ...N(5, 'Mountain')] }, wants: ['Shock>Hired Claw', 'Lightning Strike>You'], decks: [GO, RE] } },
  tsweep: { move: '^End turn', lay: { you: { hand, board: [...mine, 'Hexing Squelcher', 'Nova Hellkite'] }, foe: { hand: ['Day of Judgment', 'Plains'], board: ['Quantum Riddler', ...N(5, 'Plains')] }, wants: ['Day of Judgment'], decks: [RE, AZ] } },
  ysweep: { move: 'Day of@900@460', lay: { you: { hand: ['Day of Judgment', 'Plains'], board: [...N(5, 'Plains')] }, foe: { board: [...mine, 'Hexing Squelcher', 'Nova Hellkite'], hand }, decks: [AZ, RE] } },
  tcounter: { move: 'Tersa@900@460', lay: { you: { hand: ['Tersa Lightshatter', 'Mountain'], board: [...N(3, 'Mountain'), 'Hired Claw'] }, foe: { hand: ['No More Lies', 'Negate'], board: ['Quantum Riddler', ...N(3, 'Island'), ...N(3, 'Plains')] }, wants: ['No More Lies'], decks: [RE, AZ] } },
  tdraw: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Stock Up', 'Island'], library: N(12, 'Island'), board: ['Gran-Gran', ...N(5, 'Island')] }, wants: ['Stock Up'], decks: [RE, L] } },
  tlost: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Get Lost', 'Seam Rip'], board: ['Quantum Riddler', ...N(5, 'Plains')] }, wants: ['Get Lost>Sunspine', 'Seam Rip'], decks: [RE, AZ] } },
  thelix: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Lightning Helix', 'Jeskai Revelation'], board: [...N(3, 'Island'), ...N(3, 'Plains'), ...N(3, 'Mountain')] }, wants: ['Jeskai Revelation>Sunspine Lynx, You'], decks: [RE, JE] } },
  tannex: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Unholy Annex', 'Swamp'], library: N(12, 'Swamp'), board: ['Deep-Cavern Bat', ...N(5, 'Swamp')] }, wants: ['Unholy Annex'], decks: [RE, UB] } },
  tugin: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Ugin, Eye of the Storms'], library: N(12, 'Forest'), board: ['Llanowar Elves', ...N(7, 'Forest')] }, wants: ['Ugin'], decks: [RE, MG] } },
});

Object.assign(SCENES, {
  yburn: { move: 'Shock@960@170', lay: { you: { hand: ['Shock', 'Mountain'], board: [...N(4, 'Mountain')] }, foe: { board: ['Hired Claw', ...N(4, 'Mountain')] }, decks: [D[1], D[1]] } },
  tface: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Lightning Strike', 'Mountain'], board: ['Hired Claw', ...N(5, 'Mountain')] }, wants: ['Lightning Strike>on you$'], decks: [GO, RE] } },
  tcast: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Qarsi Revenant', 'Swamp'], board: ['Deep-Cavern Bat', ...N(5, 'Swamp')] }, wants: ['Qarsi', 'Swamp'], decks: [RE, GO] } },
  ykill: { move: 'Shoot@960@170', lay: { you: { hand: ['Shoot the Sheriff', 'Swamp'], board: [...N(4, 'Swamp'), 'Llanowar Elves'] }, foe: { board: ['Sunspine Lynx', ...N(4, 'Mountain')] }, decks: [UB, D[1]] } },
});
export { SCENES };
