const F = (n, c) => Array(n).fill(c), G = ['golgari_midrange_netdeck', 'simic_ouroboroid_netdeck']
export const SCENES = {
  nine: { lay: { you: { board: ['Llanowar Elves', 'Badgermole Cub', 'Deep-Cavern Bat', 'Demon Wall', 'Llanowar Elves', 'Badgermole Cub', 'Ouroboroid', 'Sentinel of the Nameless City', 'Llanowar Elves', 'Qarsi Revenant', ...F(6, 'Forest')], hand: ['Shock', 'Forest', 'Badgermole Cub', 'Llanowar Elves'], library: F(9, 'Forest') }, foe: { board: ['Llanowar Elves', 'Quantum Riddler', 'Badgermole Cub', 'Marang River Regent', 'Llanowar Elves', 'Ouroboroid', 'Badgermole Cub', 'Llanowar Elves', 'Quantum Riddler', 'Craterhoof Behemoth', ...F(6, 'Forest')], library: F(9, 'Island') }, decks: G } },
}
SCENES.ninef = { lay: { ...SCENES.nine.lay, you: SCENES.nine.lay.foe, foe: { ...SCENES.nine.lay.you, hand: [] }, active: 'foe', all: true, decks: [G[1], G[0]] } }
