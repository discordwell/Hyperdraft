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
  dswords: { move: "1@820@240", nth: 1, d: { [R]: { mine: ["Monastery Swiftspear"], theirs: ["Vampire Nighthawk", "Serendib Efreet"], hand: ["Grave Titan", "Swords to Plowshares", "Plains"], colours: "WR" } } },
  dtheirs: { move: "^End turn", d: { [R]: { mine: ["Monastery Swiftspear"], theirs: ["Serendib Efreet"], hand: ["Lightning Bolt", "Mountain"], colours: "BR" } } },
  dhurt: { move: "^End turn", d: { [R]: { mine: ["Llanowar Elves"], theirs: ["Serendib Efreet", "Grave Titan", "Flametongue Kavu"], hand: ["Lightning Bolt"], colours: "BR" } } },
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
Object.assign(SCENES, { foe: { move: '^End turn', m: { seed: 7, pre: ['^Keep', 'Play Soulstone', '^End turn'] } }, foe2: { move: '^End turn', m: { seed: 7, pre: ['^Keep', 'Play Soulstone', '^End turn', 'Play Mountain', 'Cast Hexing', '^End turn'] } } });

const L = 'sc32_2026_02_03_4th_izzet_lessons_netdeck', UB = 'sc64_2026_02_02_7th_ub_netdeck', AZ = 'azorius_simulacrum_netdeck', JE = 'jeskai_control_netdeck', GO = 'golgari_midrange_netdeck', RE = 'mono_red_netdeck', MG = 'sc32_2026_02_03_1st_mono_green_landfall_netdeck';
const mine = [...N(4, 'Mountain'), 'Hired Claw', 'Sunspine Lynx'], hand = ['Mountain', 'Shock', 'Hexing Squelcher'];
Object.assign(SCENES, {
  tkill: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Shoot the Sheriff', 'Swamp'], board: ['Deep-Cavern Bat', ...N(5, 'Swamp')] }, wants: ['Shoot the Sheriff>Hired Claw'], decks: [RE, GO] } },
  tburn: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Lightning Strike', 'Shock'], board: ['Hired Claw', ...N(5, 'Mountain')] }, wants: ['Shock>Hired Claw', 'Lightning Strike>you'], decks: [GO, RE] } },
  tsweep: { move: '^End turn', lay: { you: { hand, board: [...mine, 'Hexing Squelcher', 'Nova Hellkite'] }, foe: { hand: ['Day of Judgment', 'Plains'], board: ['Quantum Riddler', ...N(5, 'Plains')] }, wants: ['Day of Judgment'], decks: [RE, AZ] } },
  ysweep: { move: 'Day of@900@460', lay: { you: { hand: ['Day of Judgment', 'Plains'], board: [...N(5, 'Plains')] }, foe: { board: [...mine, 'Hexing Squelcher', 'Nova Hellkite'], hand }, decks: [AZ, RE] } },
  tcounter: { move: 'Nova@900@460', lay: { you: { hand: ['Nova Hellkite', 'Mountain'], board: [...N(6, 'Mountain'), 'Hired Claw'] }, foe: { hand: ['No More Lies', 'Negate'], board: ['Quantum Riddler', ...N(3, 'Island'), ...N(3, 'Plains')] }, wants: ['No More Lies'], decks: [RE, AZ] } },
  tdraw: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Stock Up', 'Island'], library: N(12, 'Island'), board: ['Gran-Gran', ...N(5, 'Island')] }, wants: ['Stock Up'], decks: [RE, L] } },
  tlost: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Get Lost', 'Seam Rip'], board: ['Quantum Riddler', ...N(5, 'Plains')] }, wants: ['Get Lost>Sunspine', 'Seam Rip'], decks: [RE, AZ] } },
  thelix: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Lightning Helix', 'Jeskai Revelation'], board: [...N(3, 'Island'), ...N(3, 'Plains'), ...N(3, 'Mountain')] }, wants: ['Jeskai Revelation'], decks: [RE, JE] } },
  tannex: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Unholy Annex', 'Swamp'], library: N(12, 'Swamp'), board: ['Deep-Cavern Bat', ...N(5, 'Swamp')] }, wants: ['Unholy Annex'], decks: [RE, UB] } },
  tugin: { move: '^End turn', lay: { you: { hand, board: mine }, foe: { hand: ['Ugin, Eye of the Storms'], library: N(12, 'Forest'), board: ['Llanowar Elves', ...N(7, 'Forest')] }, wants: ['Ugin'], decks: [RE, MG] } },
});
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 0 });
if (process.argv[7] === 'reduced') await page.emulateMedia({ reducedMotion: 'reduce' });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const post = async (u, b) => (await fetch(`${at}${u}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
const early = async () => { const id = (await post('/api/table', { game: 'mtg', level: 'regular', seed: s.m.seed })).id; for (const want of s.m.pre.slice(0, -1)) { let d; for (let i = 0; i < 100; i++) { d = await (await fetch(`${at}/api/table/${id}?since=999999`)).json(); if (d.turn === 'you' && d.moves.length) break; await new Promise((ok) => setTimeout(ok, 200)); }
  const m = d.moves.find((m) => new RegExp(want).test(m.label) && !m.why_not); console.log(want, m?.id ?? d.moves.map((m) => m.label).join(' | ')); if (m) await post(`/api/table/${id}/move`, { move: m.id, at: d.last }); } return id; };
await page.clock.install(); const id = s.m ? await early() : await (await fetch(`${at}/api/${s.d ? 'layd' : 'lay'}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(s.d ?? s.lay) })).json();
const g = async (q = '?since=0', b) => (await fetch(`${at}/api/table/${id}${q}`, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : {})).json();
let d = await g(); console.log(id, d.turn, d.ask, d.last, d.moves.map((m) => `${m.kind}:${m.label}`).join(' | ').slice(0, 900));
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.ty, .mx', { timeout: 60000 }); await wait(3000); await page.keyboard.press('Escape'); await wait(1500);
globalThis.ctx = { page, g, wait, at, id };
process.env.MOVE = s.move ?? ''; process.env.NTH = s.nth ?? '';
const { run } = await import(process.env.RUN || './run.mjs');
await run({ page, g, wait, film: (o) => film(page, { ms: +ms, step: +step, ...o }), scene });
console.log(JSON.stringify(await problems())); await close();
