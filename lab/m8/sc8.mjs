import { SCENES, N } from '../m6/sc.mjs';
const GO = 'golgari_midrange_netdeck', RE = 'mono_red_netdeck', JE = 'jeskai_control_netdeck', SI = 'simic_ouroboroid_netdeck', UB = 'sc64_2026_02_02_7th_ub_netdeck';
const lib = (c) => N(12, c), cubs = { active: 'foe', foe: { hand: ['Badgermole Cub', 'Forest'], library: lib('Forest'), board: [...N(4, 'Forest'), 'Llanowar Elves'] }, wants: ['Badgermole Cub'] };
const mine = (hand, more = []) => ({ hand, board: [...N(6, 'Mountain'), ...more], library: lib('Mountain') });
Object.assign(SCENES, {
  // their Cub has raised a land; what I bring kills it
  nova: { lay: { ...cubs, you: mine(['Nova Hellkite', 'Shock', 'Mountain'], ['Hired Claw']), decks: [RE, GO] }, before: [['until', 'main'], ['drag', 'Nova Hellkite', [900, 560]], ['wait', 700], ['press', 'it stays'], ['wait', 3600], ['fig', 'Forest'], ['wait', 600]], film: ['fig', 'Forest'] },
  shocked: { lay: { ...cubs, you: mine(['Shock', 'Mountain'], ['Hired Claw']), decks: [RE, GO] }, before: [['until', 'main']], film: ['drag', 'Shock', 'fig:Forest'] },
  // a land of mine gets up; it falls in a fight; it lies down again at the end of the turn
  sanct: { lay: { you: { hand: ['Shock', 'Mountain'], board: [...N(5, 'Mountain'), 'Soulstone Sanctuary', 'Hexing Squelcher'], library: lib('Mountain') }, foe: { board: ['Llanowar Elves', ...N(3, 'Swamp')] }, decks: [RE, GO] }, before: [['bloom', 'Soulstone'], ['wait', 900]], film: ['press', 'becomes a 3/3'] },
  cottage: { lay: { you: { hand: ['Swamp'], board: [...N(3, 'Swamp'), ...N(3, 'Forest'), 'Restless Cottage', 'Llanowar Elves'], library: lib('Swamp') }, foe: { board: ['Hired Claw', ...N(3, 'Mountain')], library: lib('Mountain') }, decks: [GO, RE] }, before: [['bloom', 'Restless'], ['wait', 900], ['press', 'becomes a'], ['wait', 2500]], film: ['btn', '^End turn'] },
  cub: { lay: { you: { hand: ['Badgermole Cub'], board: [...N(5, 'Forest'), 'Llanowar Elves'], library: lib('Forest') }, foe: { board: ['Hired Claw', ...N(3, 'Mountain')], library: lib('Mountain') }, decks: [GO, RE] }, before: [['drag', 'Badgermole Cub', [900, 560]], ['wait', 2600], ['bloom', 'Forest', 2], ['wait', 600]], film: ['bloom', 'Forest', 2] },
  fight: { lay: { all: true, you: { hand: ['Badgermole Cub'], board: [...N(5, 'Forest'), 'Llanowar Elves'], library: lib('Forest') }, foe: { board: ['Sunspine Lynx', ...N(3, 'Mountain')], library: lib('Mountain') }, blocks: true, decks: [GO, RE] }, before: [['drag', 'Badgermole Cub', [900, 560]], ['wait', 2600], ['bloom', 'Forest', 2], ['wait', 600], ['bloom', 'Forest', 2], ['wait', 1800], ['drag', 'fig:Forest', [864, 380]]], film: ['btn', '^Attack'] },
  sweep: { lay: { ...cubs, you: { hand: ['Day of Judgment', 'Plains'], board: [...N(6, 'Plains'), 'Hired Claw'], library: lib('Plains') }, decks: [JE, GO] }, before: [['until', 'main']], film: ['drag', 'Day of Judgment', [900, 560]] },
});
export { SCENES };
