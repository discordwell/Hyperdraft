// fight.mjs port scene ms step
import { open } from '~/tools/browse.mjs';
import { film } from './vt.mjs';
const [port, scene = 'swing', ms = '1600', step = '40', size = 'desk'] = process.argv.slice(2), at = `http://127.0.0.1:${port}`;
const N = (n, c) => Array(n).fill(c), D = ['golgari_midrange_netdeck', 'mono_red_netdeck'];
const SCENES = {
  swing: { lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves', 'Badgermole Cub'] }, foe: { board: [...N(4, 'Mountain')] }, decks: D }, go: ['Attack: all|All attack|Attack with everything|Attack with all'] },
  block: { lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves'] }, foe: { board: ['Nova Hellkite', 'Hired Claw', ...N(4, 'Mountain')] }, all: true, decks: D }, go: [] },
  duel: { lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves'] }, foe: { board: ['Nova Hellkite', ...N(4, 'Mountain')] }, all: true, decks: D } },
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
  dend: { move: '^End turn', d: { [R]: { mine: ['Monastery Swiftspear'], theirs: ['Serendib Efreet', 'Grave Titan'], hand: ['Lightning Bolt', 'Mountain'], colours: 'BR' } } },
});
Object.assign(SCENES, {
  sanct: { move: 'Soulstone@700@560', lay: { you: { hand: ['Shock', 'Soulstone Sanctuary', 'Mountain', 'Sear'], board: [...N(2, 'Mountain'), 'Hexing Squelcher'] }, foe: { board: ['Deep-Cavern Bat', 'Qarsi Revenant', ...N(3, 'Swamp')] }, decks: [D[1], D[0]] } },
  theirs: { move: '^End turn', lay: { you: { hand: ['Mountain', 'Shock'], board: [...N(4, 'Mountain'), 'Hired Claw'] }, foe: { hand: ['Qarsi Revenant', 'Shoot the Sheriff', 'Swamp'], board: ['Deep-Cavern Bat', ...N(5, 'Swamp')] }, decks: [D[1], D[0]] } },
  win: { lay: { you: { board: [...N(4, 'Forest'), 'Craterhoof Behemoth', 'Llanowar Elves', 'Badgermole Cub'] }, foe: { life: 5, board: ['Hired Claw', ...N(4, 'Mountain')], hand: ['Shock', 'Shock'] }, decks: D }, go: [] },
  lose: { move: '^End turn', lay: { you: { life: 3, hand: ['Mountain', 'Forest'], board: [...N(4, 'Forest'), 'Llanowar Elves'] }, foe: { board: ['Nova Hellkite', 'Hired Claw', ...N(4, 'Mountain')] }, all: true, decks: D } },
  dwin: { d: { [R]: { mine: ['Flametongue Kavu', 'Grave Titan', 'Monastery Swiftspear'], theirs: ['Serendib Efreet'], hand: ['Lightning Bolt'], colours: 'BR', their_life: 4, their_lands: 4 } } },
  dburn: { move: '0@820@120', nth: 1, d: { [R]: { mine: ['Monastery Swiftspear'], theirs: ['Vampire Nighthawk'], hand: ['Grave Titan', 'Lightning Bolt'], colours: 'BR', their_life: 3, their_lands: 4 } } },
});
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 0 });
if (process.argv[7] === 'reduced') await page.emulateMedia({ reducedMotion: 'reduce' });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
await page.clock.install(); const id = await (await fetch(`${at}/api/${s.d ? 'layd' : 'lay'}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(s.d ?? s.lay) })).json();
const g = async (q = '?since=0', b) => (await fetch(`${at}/api/table/${id}${q}`, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : {})).json();
let d = await g(); console.log(id, d.turn, d.ask, d.last, d.moves.map((m) => `${m.kind}:${m.label}`).join(' | ').slice(0, 900));
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.ty, .mx', { timeout: 60000 }); await wait(3000); await page.keyboard.press('Escape'); await wait(1500);
globalThis.ctx = { page, g, wait, at, id };
process.env.MOVE = s.move ?? ''; process.env.NTH = s.nth ?? '';
const { run } = await import(process.env.RUN || './run.mjs');
await run({ page, g, wait, film: (o) => film(page, { ms: +ms, step: +step, ...o }), scene });
console.log(JSON.stringify(await problems())); await close();
