import { SCENES } from '../m10/sc10.mjs';
import { N } from '../m6/sc.mjs';
export { SCENES };
const S = (mine, theirs, hand, more = {}) => ({ scene: { mine, theirs, hand, colours: 'WB', their_lands: 5, ...more } });
const lib = (n) => N(12, n);
const foe = (hand, board, wants, decks = ['golgari_midrange_netdeck', 'mono_red_netdeck'], you = {}) => ({ lay: { you: { hand: ["It'll Quench Ya!", 'Negate'], board: [...N(4, 'Island'), 'Hired Claw', 'Sunspine Lynx'], library: lib('Island'), ...you }, foe: { hand, board, library: lib('Forest') }, wants, decks }, before: [['btn', '^End turn'], ['until', 'respond']], film: ['btn', '^zz'] });
Object.assign(SCENES, {
  xres: foe(["Nature's Rhythm", 'Forest'], [...N(6, 'Forest'), 'Llanowar Elves'], ["X = 4"]),
  xkick: foe(['Burst Lightning', 'Mountain'], [...N(6, 'Mountain'), 'Hired Claw'], ['(kicker>on you$']),
  xmut: foe(['Repulsive Mutation', 'Forest'], [...N(5, 'Breeding Pool'), 'Llanowar Elves'], ['Repulsive Mutation>X = 3']),
  dx: { d: S(['Attended Knight'], ['Mountain', 'Mountain', 'Mountain', 'Mountain', 'Mountain', 'Mountain'], ['Mana Leak', 'Exclude', 'Island'], { colours: 'WU', their_hand: ['Banefire'], their_lands: 1, life: 6 }), decks: ['WU', 'BR'], before: [['btn', '^End turn'], ['until', 'respond']], film: ['btn', '^zz'] },
});
const more = (k, sel) => (SCENES[`${k}s`] = { ...SCENES[k], before: [...SCENES[k].before, ['over', sel]] });
more('xres', '.ty-item'); more('dx', '.mx-item'); more('xkick', '.ty-item');
SCENES.dxf = { ...SCENES.dx, before: [], film: ['btn', '^End turn'] };
SCENES.xresf = { ...SCENES.xres, before: [], film: ['btn', '^End turn'] };
Object.assign(SCENES, {
  exrip: { lay: { you: { hand: ['Seam Rip', 'Plains'], board: [...N(4, 'Plains'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, film: ['drag', 'Seam Rip', 'Llanowar Elves'] },
  exrip2: { lay: { you: { hand: ['Seam Rip', 'Plains'], board: [...N(4, 'Plains'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, before: [['drag', 'Seam Rip', [860, 560]]], film: ['touch', 'Llanowar Elves'] },
  exswords: { d: S(['Attended Knight'], ['Serendib Efreet', 'Vorstclaw'], ['Swords to Plowshares', 'Plains'], { colours: 'WU' }), decks: ['WU', 'WR'], film: ['drag', 'Swords to Plowshares', 'Vorstclaw'] },
  exjourney: { d: S(['Attended Knight'], ['Serendib Efreet', 'Vorstclaw'], ['Journey to Nowhere', 'Plains'], { colours: 'WU' }), decks: ['WU', 'WR'], film: ['drag', 'Journey to Nowhere', 'Vorstclaw'] },
});
Object.assign(SCENES, {
  exugin: { lay: { you: { hand: ['Ugin, Eye of the Storms', 'Plains'], board: [...N(7, 'Plains'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, before: [['drag', 'Ugin', [860, 560]]], film: ['touch', 'Sentinel of the Nameless City'] },
  pool3: { lay: { you: { hand: ['Ugin, Eye of the Storms', 'Quantum Riddler', 'Plains'], board: [...N(6, 'Plains'), ...N(3, 'Island'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, before: [['drag', 'Ugin', [860, 560]], ['touch', 'Sentinel of the Nameless City'], ['touch', 'Ugin'], ['sel', '.mx-use:has-text("Add")'], ['over', '.mx-loose']], film: ['btn', 'zz'] },
  pool2: { lay: { you: { hand: ['Ugin, Eye of the Storms', 'Quantum Riddler', 'Plains'], board: [...N(6, 'Plains'), ...N(3, 'Island'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, before: [['drag', 'Ugin', [860, 560]], ['touch', 'Sentinel of the Nameless City'], ['touch', 'Ugin'], ['btn', 'Add'], ['over', '.t-hand-card']], film: ['btn', 'zz'] },
  zap: { lay: { you: { hand: ['Lightning Strike', 'Lightning Strike', 'Mountain'], board: [...N(6, 'Mountain')] }, foe: { board: ['Llanowar Elves', 'Badgermole Cub', ...N(4, 'Forest')] }, decks: ['izzet_aggro_netdeck', 'golgari_midrange_netdeck'] }, film: ['drag', 'Lightning Strike', 'Badgermole Cub'] },
  pool: { lay: { you: { hand: ['Ugin, Eye of the Storms', 'Quantum Riddler', 'Plains'], board: [...N(6, 'Plains'), ...N(3, 'Island'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, before: [['drag', 'Ugin', [860, 560]], ['touch', 'Sentinel of the Nameless City'], ['touch', 'Ugin']], film: ['btn', 'Add'] },
  poolp: { lay: { you: { hand: ['Ugin, Eye of the Storms', 'Quantum Riddler', 'Plains'], board: [...N(6, 'Plains'), ...N(3, 'Island'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, before: [['drag', 'Ugin', [200, 330]], ['touch', 'Sentinel of the Nameless City'], ['touch', 'Ugin'], ['btn', 'Add']], film: ['btn', 'zz'] },
  dpool: { d: S(['Leafkin Avenger', 'Thragtusk', 'Steel Leaf Champion'], ['Mountain', 'Mountain', 'Forest', 'Forest'], ['Lightning Bolt', 'Bloodbraid Elf', 'Forest'], { colours: 'RG', their_hand: ['Banefire'], their_lands: 3 }), decks: ['RG', 'BR'], before: [['touch', 'Leafkin Avenger'], ['sel', '.mx-use:has-text("Add")'], ['over', '.mx-loose']], film: ['btn', 'zz'] },
  exuginp: { lay: { you: { hand: ['Ugin, Eye of the Storms', 'Plains'], board: [...N(7, 'Plains'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, before: [['drag', 'Ugin', [200, 330]]], film: ['touch', 'Sentinel of the Nameless City'] },
  ugin: { lay: { you: { hand: ['Ugin, Eye of the Storms', 'Plains'], board: [...N(7, 'Plains'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['azorius_simulacrum_netdeck', 'golgari_midrange_netdeck'] }, film: ['drag', 'Ugin', [860, 560]] },
});
Object.assign(SCENES, {
  sent: { lay: { you: { hand: ['Sentinel of the Nameless City', 'Plains'], board: [...N(7, 'Forest'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['golgari_midrange_netdeck', 'golgari_midrange_netdeck'] }, film: ['drag', 'Sentinel', [860, 560]] },
  viv: { lay: { you: { hand: ['Vivien Reid', 'Plains'], board: [...N(7, 'Forest'), 'Quantum Riddler'] }, foe: { board: ['Llanowar Elves', 'Sentinel of the Nameless City', ...N(4, 'Forest')] }, decks: ['golgari_midrange_netdeck', 'golgari_midrange_netdeck'] }, film: ['drag', 'Vivien', [860, 560]] },
});
