// draft scenes (from draft2/go.mjs) and Magic ones: `d` lays a draft match, `lay` one of Magic
const N = (n, c) => Array(n).fill(c), D = ['golgari_midrange_netdeck', 'mono_red_netdeck'];
const S = (mine, theirs, hand, more = {}) => ({ scene: { mine, theirs, hand, colours: 'WB', their_lands: 5, ...more } });
const SCENES = {
  // I attack with one of three
  one: { d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer'], ['Serendib Efreet', 'Reflector Mage'], ['Doom Blade']), before: [['drag', 'Grave Titan', 'place:front']], film: ['btn', '^Attack'] },
  lay: { d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer'], ['Serendib Efreet', 'Reflector Mage'], ['Doom Blade']), film: ['drag', 'Grave Titan', 'place:front'] },
  all: { d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer', 'Baleful Strix'], ['Serendib Efreet', 'Reflector Mage'], ['Doom Blade']), before: [['btn', 'All attack']], film: ['btn', '^Attack'] },
  // they attack
  def: { d: S(['Attended Knight', 'Baleful Strix'], ['Grave Titan', 'Reflector Mage', 'Serendib Efreet'], ['Doom Blade', 'Swamp']), film: ['btn', '^End turn'] },
  hurt: { d: S(['Healer\'s Hawk'], ['Serendib Efreet'], ['Swamp']), film: ['btn', '^End turn'], late: 0 },
  block: { d: S(['Attended Knight', 'Healer\'s Hawk', 'Thraben Inspector'], ['Vorstclaw', 'Reflector Mage', 'Serendib Efreet'], ['Swamp']), before: [['btn', '^End turn'], ['until', 'block']], film: ['drag', 'Attended Knight', 'first'] },
  duel: { d: S(['Attended Knight', 'Healer\'s Hawk', 'Thraben Inspector'], ['Vorstclaw', 'Reflector Mage', 'Serendib Efreet'], ['Swamp']), before: [['btn', '^End turn'], ['until', 'block'], ['drag', 'Attended Knight', 'first']], film: ['btn', '^Block'] },
  simul: { d: S(['Solemn Simulacrum', 'Healer\'s Hawk', 'Thraben Inspector'], ['Vorstclaw', 'Reflector Mage'], ['Swamp']), before: [['btn', '^End turn'], ['until', 'block'], ['drag', 'Solemn Simulacrum', 'first']], film: ['btn', '^Block'] },
  trade: { all: true, d: S(['Vorstclaw', 'Healer\'s Hawk', 'Thraben Inspector', 'Blade Splicer'], ['Vorstclaw', 'Reflector Mage', 'Attended Knight'], ['Swamp']), before: [['btn', '^End turn'], ['until', 'block'], ['drag', 'Vorstclaw', 'first'], ['drag', 'Blade Splicer', 'Reflector Mage']], film: ['btn', '^Block'] },
  journey: { d: S(['Healer\'s Hawk', 'Attended Knight'], ['Plains', 'Plains', 'Plains'], ['Swamp'], { their_hand: ['Journey to Nowhere'], colours: 'WB' }), decks: ['WB', 'WR'], film: ['btn', '^End turn'] },
  three: { d: S(['Healer\'s Hawk', 'Attended Knight', 'Grave Titan'], ['Reflector Mage', 'Blade Splicer'], ['Doom Blade', 'Swamp', 'Vorstclaw', 'Plains']), film: ['btn', '^To combat'] },
  last: { all: true, d: S(['Attended Knight'], ['Healer\'s Hawk', 'Vorstclaw', 'Blade Splicer', 'Grave Titan', 'Reflector Mage', 'Attended Knight', 'Serendib Efreet'], ['Swamp'], { life: 9 }), before: [['btn', '^End turn'], ['until', 'block']], film: ['btn', '^No blocks'] },
  meets: { all: true, blocks: true, d: S(['Vorstclaw', 'Grave Titan', 'Healer\'s Hawk', 'Thraben Inspector'], ['Solemn Simulacrum', 'Vorstclaw', 'Attended Knight'], ['Swamp']), before: [['btn', 'All attack']], film: ['btn', '^Attack'] },
  swords: { d: S(['Attended Knight'], ['Grave Titan', 'Reflector Mage'], ['Swords to Plowshares', 'Swamp']), film: ['drag', 'Swords to Plowshares', 'Grave Titan'] },
  blade: { d: S(['Attended Knight'], ['Reflector Mage', 'Serendib Efreet'], ['Doom Blade', 'Swamp']), film: ['drag', 'Doom Blade', 'Reflector Mage'] },
  bolt: { d: S(['Attended Knight'], ['Reflector Mage', 'Serendib Efreet'], ['Lightning Bolt', 'Swamp'], { colours: 'BR' }), film: ['drag', 'Lightning Bolt', 'Reflector Mage'] },
  cast: { d: S(['Attended Knight'], ['Reflector Mage'], ['Blade Splicer', 'Swamp']), film: ['drag', 'Blade Splicer', 'place:home'] },
  flick: { d: S(['Attended Knight'], ['Healer\'s Hawk', 'Plains', 'Plains', 'Plains'], ['Swamp'], { their_hand: ['Flickerwisp'], colours: 'WB' }), decks: ['WB', 'WR'], film: ['btn', '^End turn'] },
  askme: { d: S(['Attended Knight'], ['Healer\'s Hawk', 'Plains', 'Plains', 'Plains'], ['Swords to Plowshares'], { their_hand: ['Flickerwisp'] }), film: ['btn', '^End turn'] },
  mage: { d: S(['Attended Knight', 'Baleful Strix'], ['Plains', 'Plains', 'Swamp'], ['Swamp'], { their_hand: ['Reflector Mage'] }), film: ['btn', '^End turn'] },
  bladed: { d: S(['Attended Knight', 'Baleful Strix'], ['Swamp', 'Swamp', 'Swamp'], ['Swamp'], { their_hand: ['Doom Blade'] }), film: ['btn', '^End turn'] },
  win: { d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer'], ['Reflector Mage'], [], { their_life: 6 }), before: [['btn', 'All attack']], film: ['btn', '^Attack'] },
  crowd: { d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer', 'Baleful Strix', 'Healer\'s Hawk', 'Thraben Inspector'], ['Serendib Efreet', 'Reflector Mage', 'Pestermite', 'Kor Skyfisher', 'Flickerwisp', 'Vampire Nighthawk'], ['Doom Blade']), before: [['drag', 'Grave Titan', 'place:front'], ['drag', 'Baleful Strix', 'place:front']], film: ['btn', '^Attack'] },
};
export { SCENES, N, D };
Object.assign(SCENES, {
  // "Draw a card?" in a fight: Solemn Simulacrum dies as it blocks
  draw: { all: true, d: S(['Solemn Simulacrum', "Healer's Hawk", 'Thraben Inspector'], ['Vorstclaw', 'Reflector Mage'], ['Swamp']), before: [['btn', '^End turn'], ['until', 'block'], ['drag', 'Solemn Simulacrum', 'first']], film: ['btn', '^Block'] },
});
const GO = 'golgari_midrange_netdeck', RE = 'mono_red_netdeck', JE = 'jeskai_control_netdeck', AZ = 'azorius_simulacrum_netdeck', MG = 'sc32_2026_02_03_1st_mono_green_landfall_netdeck', UB = 'sc64_2026_02_02_7th_ub_netdeck', IZ = 'sc32_2026_02_03_4th_izzet_lessons_netdeck', SI = 'simic_ouroboroid_netdeck';
Object.assign(SCENES, {
  big: { lay: { all: true, you: { hand: ['Shock', 'Mountain', 'Sear'], board: [...N(7, 'Mountain'), 'Hired Claw', 'Sunspine Lynx', 'Nova Hellkite', 'Hexing Squelcher', 'Hired Claw', 'Tersa Lightshatter', 'Sunspine Lynx'] }, foe: { hand: ['Swamp', 'Swamp'], board: ['Deep-Cavern Bat', 'Qarsi Revenant', 'Llanowar Elves', 'Badgermole Cub', 'Llanowar Elves', 'Sentinel of the Nameless City', 'Deep-Cavern Bat', ...N(4, 'Swamp'), ...N(3, 'Forest')] }, decks: [RE, GO] }, film: ['btn', '^All attack'] },
});
Object.assign(SCENES, {
  mdraw: { lay: { all: true, you: { hand: ['Mountain'], board: [...N(4, 'Swamp'), 'Deep-Cavern Bat', 'Badgermole Cub', 'Llanowar Elves'], library: N(12, 'Swamp') }, foe: { board: ['Hired Claw', 'Sunspine Lynx', ...N(4, 'Mountain')] }, decks: [GO, RE] }, before: [['btn', '^All attack']], film: ['btn', '^Attack'] },
});
Object.assign(SCENES, {
  drawstill: { all: true, d: S(['Solemn Simulacrum', "Healer's Hawk", 'Thraben Inspector'], ['Reflector Mage', 'Serendib Efreet'], ['Swamp', 'Doom Blade', 'Plains', 'Swords to Plowshares', 'Grave Titan', 'Swamp', 'Attended Knight']), before: [['btn', '^End turn'], ['until', 'block'], ['drag', 'Solemn Simulacrum', 'Reflector'], ['btn', '^Block'], ['until', 'respond'], ['btn', '^(Go on|Damage|Let|Next|No answer)'], ['until', 'choice'], ['wait', 600]], film: ['btn', '^Yes'] },
});
Object.assign(SCENES, {
  claw: { lay: { all: true, you: { hand: ['Mountain'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx'] }, foe: { hand: ['Swamp'], board: ['Llanowar Elves', ...N(4, 'Swamp')] }, decks: [RE, GO] }, before: [['btn', '^All attack']], film: ['btn', '^Attack'] },
  steal: { lay: { you: { hand: ['Shock', 'Mountain', 'Sunspine Lynx'], board: [...N(4, 'Mountain'), 'Hired Claw'] }, foe: { hand: ['Deep-Cavern Bat', 'Swamp'], library: N(12, 'Swamp'), board: ['Llanowar Elves', ...N(4, 'Swamp')] }, wants: ['Deep-Cavern Bat'], decks: [RE, GO] }, film: ['btn', '^End turn'] },
});
Object.assign(SCENES, {
  yback: { lay: { you: { hand: ['Marang River Regent', 'Forest'], board: [...N(6, 'Island'), 'Llanowar Elves'], library: N(12, 'Island') }, foe: { hand: ['Swamp'], board: ['Hired Claw', 'Sunspine Lynx', ...N(4, 'Mountain')] }, decks: [SI, RE] }, before: [['drag', 'Marang River Regent', [864, 560]]], film: ['press', '^4: Marang'], then: [[2600, ['touch', 'Hired Claw']], [900, ['touch', 'Sunspine Lynx']], [900, ['press', '^Done']]] },
  tback: { lay: { you: { hand: ['Shock', 'Mountain'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx'], library: N(12, 'Mountain') }, foe: { hand: ['Marang River Regent', 'Island'], library: N(12, 'Island'), board: ['Llanowar Elves', ...N(6, 'Island')] }, wants: ['Marang River Regent'], decks: [RE, SI] }, film: ['btn', '^End turn'] },
  bback: { lay: { you: { hand: ['Shock', 'Mountain'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx'], library: N(12, 'Mountain') }, foe: { hand: ['Boomerang Basics', 'Island'], library: N(12, 'Island'), board: ['Llanowar Elves', ...N(6, 'Island')] }, wants: ['Boomerang Basics>Sunspine Lynx'], decks: [RE, IZ] }, film: ['btn', '^End turn'], then: [[3500, ['press', '^Let it']]] },
  theirb: { all: true, blocks: true, d: S(['Attended Knight', "Healer's Hawk"], ['Reflector Mage', 'Serendib Efreet'], ['Swamp']), before: [['btn', 'All attack']], film: ['btn', '^Attack'] },
  mob: { lay: { active: 'foe', you: { hand: ['Negate', 'Forest'], board: [...N(6, 'Forest'), ...N(3, 'Gene Pollinator'), ...N(3, 'Badgermole Cub'), 'Llanowar Elves', 'Marang River Regent', ...N(2, 'Quantum Riddler'), 'Spider Manifestation', 'Ouroboroid'], library: N(12, 'Forest') }, foe: { hand: ['Mountain'], library: N(12, 'Mountain'), board: ['Hired Claw', 'Sunspine Lynx', 'Nova Hellkite', 'Tersa Lightshatter', 'Hexing Squelcher', 'Burnout Bashtronaut', 'Burnout Bashtronaut', ...N(6, 'Mountain')] }, all: true, decks: [SI, RE] }, before: [['btn', '^End turn'], ['until', 'block']], film: ['btn', '^No blocks'] },
  mob8: { lay: { active: 'foe', you: { hand: ['Negate', 'Forest'], board: [...N(6, 'Forest'), ...N(2, 'Gene Pollinator'), ...N(2, 'Badgermole Cub'), 'Llanowar Elves', 'Marang River Regent', 'Quantum Riddler', 'Ouroboroid'], library: N(12, 'Forest') }, foe: { hand: ['Mountain'], library: N(12, 'Mountain'), board: ['Hired Claw', 'Sunspine Lynx', 'Nova Hellkite', 'Tersa Lightshatter', ...N(6, 'Mountain')] }, all: true, decks: [SI, RE] }, before: [['btn', '^End turn'], ['until', 'block']], film: ['btn', '^No blocks'] },
  six: { all: true, blocks: true, d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer', 'Baleful Strix', "Healer's Hawk", 'Thraben Inspector'], ['Serendib Efreet', 'Reflector Mage', 'Pestermite', 'Kor Skyfisher', 'Flickerwisp', 'Vampire Nighthawk'], ['Doom Blade']), before: [['btn', 'All attack'], ['btn', '^Attack'], ['wait', 4000]], film: ['press', '^Damage'] },
  sixd: { all: true, d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer', 'Baleful Strix', "Healer's Hawk", 'Thraben Inspector'], ['Serendib Efreet', 'Reflector Mage', 'Pestermite', 'Kor Skyfisher', 'Flickerwisp', 'Vampire Nighthawk'], ['Doom Blade']), before: [['btn', '^End turn'], ['until', 'block'], ['drag', 'Attended Knight', 'first'], ['drag', 'Grave Titan', 'Kor Skyfisher']], film: ['btn', '^Block'] },
  mob6: { lay: { active: 'foe', you: { hand: ['Negate', 'Forest'], board: [...N(6, 'Forest'), 'Gene Pollinator', 'Badgermole Cub', 'Llanowar Elves', 'Marang River Regent', 'Quantum Riddler', 'Ouroboroid'], library: N(12, 'Forest') }, foe: { hand: ['Mountain'], library: N(12, 'Mountain'), board: ['Hired Claw', 'Sunspine Lynx', 'Nova Hellkite', 'Tersa Lightshatter', 'Hexing Squelcher', 'Burnout Bashtronaut', ...N(6, 'Mountain')] }, all: true, decks: [SI, RE] }, before: [['btn', '^End turn'], ['until', 'block']], film: ['btn', '^No blocks'] },
  thell: { lay: { you: { hand: ['Forest'], board: [...N(4, 'Forest'), 'Llanowar Elves', 'Badgermole Cub'], library: N(12, 'Forest') }, foe: { hand: ['Nova Hellkite', 'Mountain'], library: N(12, 'Mountain'), board: ['Hired Claw', ...N(5, 'Mountain')] }, wants: ['Nova Hellkite'], decks: [GO, RE] }, film: ['btn', '^End turn'] },
});
for (const k of ['mob', 'mob8', 'mob6']) SCENES['c' + k] = { ...SCENES[k], before: [] };
SCENES.calm12 = { lay: { ...SCENES.mob.lay, active: 'you' }, film: ['btn', '^To combat'] };
SCENES.calm6 = { lay: { ...SCENES.mob6.lay, active: 'you' }, film: ['btn', '^To combat'] };
SCENES.att6 = { lay: { ...SCENES.mob6.lay, active: 'you' }, before: [['btn', '^All attack']], film: ['btn', '^Attack'] };
SCENES.att12 = { lay: { ...SCENES.mob.lay, active: 'you' }, before: [['btn', '^All attack']], film: ['btn', '^Attack'] };
SCENES.blk = { ...SCENES.mob, before: [['btn', '^zz'], ['drag', 'Marang River Regent', 'Sunspine Lynx'], ['drag', 'Badgermole Cub', 'Hexing Squelcher'], ['drag', 'Llanowar Elves', 'Hexing Squelcher']], film: ['btn', '^Block'] };
SCENES.otter = { lay: { you: { hand: ["Stormchaser's Talent", 'Island'], board: [...N(4, 'Island'), 'Llanowar Elves'], library: N(12, 'Island') }, foe: { hand: ['Swamp'], library: N(12, 'Mountain'), board: ['Hired Claw', ...N(4, 'Mountain')] }, decks: [SI, RE] }, film: ['drag', "Stormchaser's Talent", [864, 560]] };
SCENES.clawb = { lay: { all: true, you: { hand: ['Mountain'], board: ['Mountain', 'Llanowar Elves'], library: N(12, 'Mountain') }, foe: { hand: ['Swamp'], library: N(12, 'Swamp'), board: ['Badgermole Cub', ...N(4, 'Swamp')] }, decks: [GO, GO] }, before: [['drag', 'Llanowar Elves', [864, 300]]], film: ['btn', '^Attack'] };
SCENES.rev = { lay: { you: { hand: ['Mountain'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx'], library: N(12, 'Mountain') }, foe: { hand: ['Jeskai Revelation'], library: N(12, 'Island'), board: [...N(3, 'Island'), ...N(3, 'Plains'), ...N(3, 'Mountain')] }, wants: ['Jeskai Revelation>your Sunspine Lynx and you$'], decks: [RE, JE] }, film: ['btn', '^End turn'], then: [[4500, ['press', '^Let it']]] };
const FOES = ['Deep-Cavern Bat', 'Badgermole Cub', 'Sentinel of the Nameless City'];
Object.assign(SCENES, {
  them: { lay: { all: true, you: { hand: ['Mountain', 'Shock', 'Sear'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx', 'Hexing Squelcher'] }, foe: { hand: ['Swamp'], library: N(12, 'Swamp'), board: ['Deep-Cavern Bat', 'Badgermole Cub', ...N(4, 'Swamp')] }, decks: [RE, GO] }, before: [['btn', '^End turn'], ['until', 'block']], film: ['btn', '^zz'] },
  them1: { lay: { all: true, you: { hand: ['Mountain', 'Shock', 'Sear'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx', 'Hexing Squelcher'] }, foe: { hand: ['Swamp'], library: N(12, 'Swamp'), board: ['Deep-Cavern Bat', ...N(4, 'Swamp')] }, decks: [RE, GO] }, before: [['btn', '^End turn'], ['until', 'block']], film: ['btn', '^zz'] },
  one4: { lay: { all: true, you: { hand: ['Mountain', 'Shock', 'Sear', 'Shock'], board: [...N(4, 'Mountain'), 'Hired Claw', 'Hired Claw', 'Hexing Squelcher'] }, foe: { hand: ['Swamp'], library: N(12, 'Swamp'), board: [...FOES, 'Llanowar Elves', ...N(4, 'Swamp')] }, decks: [RE, GO] }, before: [['drag', 'Hired Claw', [864, 300]]], film: ['btn', '^Attack'] },
});
import { SCENES as OLD } from './scenes.mjs';
for (const [name, s] of Object.entries(OLD)) if (s.lay && !SCENES[name]) SCENES[name] = { lay: { ...s.lay, all: s.lay.all ?? s.all }, film: s.move && !s.move.startsWith('^') ? ['drag', s.move.split('@')[0], [+(s.move.split('@')[1] || 900), +(s.move.split('@')[2] || 560)]] : ['btn', s.move ?? '^Attack|^All attack'], then: (s.then ?? []).map(([w, b]) => [w, ['btn', b]]) };
const SD = (mine, theirs, hand, more) => S(mine, theirs, hand, { colours: 'BR', their_lands: 6, ...more });
Object.assign(SCENES, {
  rean: { d: SD(['Attended Knight'], ["Healer's Hawk"], ['Reanimate', 'Swamp'], { grave: ['Grave Titan'], their_grave: ['Vorstclaw'] }), film: ['drag', 'Reanimate', 'Grave Titan'] },
  reant: { d: SD(['Attended Knight'], ["Healer's Hawk", 'Swamp'], ['Swamp'], { grave: ['Doom Blade'], their_grave: ['Grave Titan'], their_hand: ['Reanimate'] }), decks: ['WB', 'BR'], film: ['btn', '^End turn'] },
  tokt: { d: SD(['Attended Knight'], ["Healer's Hawk", 'Plains', 'Plains', 'Plains'], ['Swamp'], { their_hand: ['Cloudgoat Ranger'] }), decks: ['WB', 'WR'], film: ['btn', '^End turn'] },
  tok: { d: SD(["Healer's Hawk"], ['Reflector Mage'], ['Grave Titan', 'Swamp']), film: ['drag', 'Grave Titan', 'place:home'] },
  casc: { d: SD(["Healer's Hawk"], ['Reflector Mage'], ['Bloodbraid Elf', 'Swamp'], { colours: 'RG', library: ['Forest', 'Blade Splicer', 'Young Pyromancer'] }), film: ['drag', 'Bloodbraid Elf', 'place:home'] },
  cascs: { d: SD(["Healer's Hawk"], ['Reflector Mage'], ['Bloodbraid Elf', 'Swamp'], { colours: 'RG', library: ['Forest', 'Blade Splicer', 'Young Pyromancer'] }), before: [['drag', 'Bloodbraid Elf', 'place:home']], film: ['btn', '^Cast Blade'] },
  casct: { d: SD(['Attended Knight'], ["Healer's Hawk", 'Mountain', 'Mountain', 'Forest'], ['Swamp'], { their_hand: ['Bloodbraid Elf'] }), decks: ['WB', 'RG'], film: ['btn', '^End turn'] },
  geist: { all: true, d: SD(['Vorstclaw'], ['Strangleroot Geist', 'Forest'], ['Doom Blade', 'Swamp']), film: ['drag', 'Doom Blade', 'Strangleroot Geist'] },
  ephem: { d: SD(['Attended Knight', "Healer's Hawk"], ['Reflector Mage'], ['Ephemerate', 'Swamp'], { colours: 'WB' }), film: ['drag', 'Ephemerate', 'Attended Knight'] },
  grave: { d: SD(["Healer's Hawk"], ['Reflector Mage'], ['Gravedigger', 'Swamp'], { grave: ['Grave Titan', 'Doom Blade'] }), film: ['drag', 'Gravedigger', 'place:home'] },
});
const L5 = ['Swamp', 'Swamp', 'Plains', 'Plains', 'Plains'];
const MINE5 = ['Attended Knight', 'Baleful Strix', "Healer's Hawk", 'Thraben Inspector', 'Vampire Nighthawk'], THEIRS5 = ["Healer's Hawk", 'Kor Skyfisher', 'Attended Knight', 'Vampire Nighthawk', 'Pestermite'];
Object.assign(SCENES, {
  full: { d: S(MINE5, [...THEIRS5, 'Plains', 'Plains', 'Plains'], ['Swamp'], { their_hand: ['Flickerwisp'], colours: 'WB' }), decks: ['WB', 'WR'], film: ['btn', '^End turn'] },
  fullb: { d: S(MINE5, [...THEIRS5, 'Swamp', 'Swamp', 'Swamp'], ['Swamp'], { their_hand: ['Doom Blade'], colours: 'WB' }), decks: ['WB', 'WR'], film: ['btn', '^End turn'] },
  mfull: { lay: { you: { hand: ['Forest'], board: [...N(4, 'Forest'), 'Llanowar Elves', 'Badgermole Cub', 'Gene Pollinator', 'Quantum Riddler', 'Ouroboroid'], library: N(12, 'Forest') }, foe: { hand: ['Nova Hellkite', 'Mountain'], library: N(12, 'Mountain'), board: ['Hired Claw', 'Sunspine Lynx', 'Hexing Squelcher', 'Tersa Lightshatter', 'Hired Claw', ...N(5, 'Mountain')] }, wants: ['Nova Hellkite'], decks: [GO, RE] }, film: ['btn', '^End turn'] },
});
Object.assign(SCENES, { fullask: { d: S(MINE5, [...THEIRS5, 'Plains', 'Plains', 'Plains'], ['Swords to Plowshares'], { their_hand: ['Flickerwisp'], colours: 'WB' }), decks: ['WB', 'WR'], film: ['btn', '^End turn'] } });
Object.assign(SCENES, {
  hulk: { d: S(['Attended Knight', 'Blade Splicer'], ['Reflector Mage', 'Serendib Efreet'], ['Verdurous Gearhulk', 'Forest'], { colours: 'WG' }), film: ['drag', 'Verdurous Gearhulk', 'place:home'] },
  held: { d: S(['Attended Knight'], ['Reflector Mage'], ['Forest', 'Doom Blade'], { colours: 'WB' }), film: ['drag', 'Forest', 'place:home'] },
});
