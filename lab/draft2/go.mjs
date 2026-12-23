// go.mjs scene ms step size : one laid moment of the draft's match in virtual time (vt.mjs)
import { open } from '~/tools/browse.mjs';
import { film } from './vt.mjs';
const [scene, ms = '1600', step = '50', size = 'desk', name = scene] = process.argv.slice(2), at = `http://127.0.0.1:${process.env.PORT ?? 5183}`;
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
  journey: { d: S(['Healer\'s Hawk', 'Attended Knight'], ['Plains', 'Plains', 'Plains'], ['Swamp'], { their_hand: ['Journey to Nowhere'], colours: 'WB' }), decks: 'W', film: ['btn', '^End turn'] },
  three: { d: S(['Healer\'s Hawk', 'Attended Knight', 'Grave Titan'], ['Reflector Mage', 'Blade Splicer'], ['Doom Blade', 'Swamp', 'Vorstclaw', 'Plains']), film: ['btn', '^To combat'] },
  last: { all: true, d: S(['Attended Knight'], ['Healer\'s Hawk', 'Vorstclaw', 'Blade Splicer', 'Grave Titan', 'Reflector Mage', 'Attended Knight', 'Serendib Efreet'], ['Swamp'], { life: 9 }), before: [['btn', '^End turn'], ['until', 'block']], film: ['btn', '^No blocks'] },
  meets: { all: true, blocks: true, d: S(['Vorstclaw', 'Grave Titan', 'Healer\'s Hawk', 'Thraben Inspector'], ['Solemn Simulacrum', 'Vorstclaw', 'Attended Knight'], ['Swamp']), before: [['btn', 'All attack']], film: ['btn', '^Attack'] },
  swords: { d: S(['Attended Knight'], ['Grave Titan', 'Reflector Mage'], ['Swords to Plowshares', 'Swamp']), film: ['drag', 'Swords to Plowshares', 'Grave Titan'] },
  blade: { d: S(['Attended Knight'], ['Reflector Mage', 'Serendib Efreet'], ['Doom Blade', 'Swamp']), film: ['drag', 'Doom Blade', 'Reflector Mage'] },
  bolt: { d: S(['Attended Knight'], ['Reflector Mage', 'Serendib Efreet'], ['Lightning Bolt', 'Swamp'], { colours: 'BR' }), film: ['drag', 'Lightning Bolt', 'Reflector Mage'] },
  cast: { d: S(['Attended Knight'], ['Reflector Mage'], ['Blade Splicer', 'Swamp']), film: ['drag', 'Blade Splicer', 'place:home'] },
  flick: { d: S(['Attended Knight'], ['Healer\'s Hawk', 'Plains', 'Plains', 'Plains'], ['Swamp'], { their_hand: ['Flickerwisp'], colours: 'WB' }), decks: 'W', film: ['btn', '^End turn'] },
  askme: { d: S(['Attended Knight'], ['Healer\'s Hawk', 'Plains', 'Plains', 'Plains'], ['Swords to Plowshares'], { their_hand: ['Flickerwisp'] }), film: ['btn', '^End turn'] },
  mage: { d: S(['Attended Knight', 'Baleful Strix'], ['Plains', 'Plains', 'Swamp'], ['Swamp'], { their_hand: ['Reflector Mage'] }), film: ['btn', '^End turn'] },
  bladed: { d: S(['Attended Knight', 'Baleful Strix'], ['Swamp', 'Swamp', 'Swamp'], ['Swamp'], { their_hand: ['Doom Blade'] }), film: ['btn', '^End turn'] },
  win: { d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer'], ['Reflector Mage'], [], { their_life: 6 }), before: [['btn', 'All attack']], film: ['btn', '^Attack'] },
  crowd: { d: S(['Attended Knight', 'Grave Titan', 'Blade Splicer', 'Baleful Strix', 'Healer\'s Hawk', 'Thraben Inspector'], ['Serendib Efreet', 'Reflector Mage', 'Pestermite', 'Kor Skyfisher', 'Flickerwisp', 'Vampire Nighthawk'], ['Doom Blade']), before: [['drag', 'Grave Titan', 'place:front'], ['drag', 'Baleful Strix', 'place:front']], film: ['btn', '^Attack'] },
};
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
await page.clock.install(); if (process.env.RM) await page.emulateMedia({ reducedMotion: 'reduce' });
const post = (u, b) => fetch(at + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());
const id = await post('/api/layd', { ...s.d, all: s.all, blocks: s.blocks, lands: process.env.LANDS }), g = async (n = 0) => (await fetch(`${at}/api/table/${id}?since=${n}`)).json();
if (typeof id !== 'string') { console.log(JSON.stringify(id)); process.exit(1); }
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft"]'); window.__heard = []; } catch { /* none */ } });
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx', { timeout: 90000 }); await wait(2500); await page.keyboard.press('Escape'); await wait(800);
const box = async (sel, last) => { const e = last ? page.locator(sel).last() : page.locator(sel).first(); return e.boundingBox(); };
const spot = async (t, own) => (t.startsWith('place:') ? box(`[data-place="${t.slice(6)}"]`) : t === 'first' ? box('.mx-lanes .mx-unit') : box(`.t-thing[aria-label="${t}"]:not([data-ghost])`, own));
const act = async ([how, a, b]) => {
  if (how === 'btn') return page.evaluate((r) => { const all = [...document.querySelectorAll('button')], e = all.find((x) => new RegExp(r).test(x.textContent.trim())); e?.click(); return e ? `pressed ${e.textContent}` : all.map((x) => x.textContent.trim()).join('|'); }, a).then((x) => console.log(x));
  if (how === 'until') { for (let i = 0; i < 60; i++) { await wait(300); if ((await g()).ask === a && (await page.locator('.mx[data-fight]').count()) && !(await page.locator('.t-play[data-watching]').count())) return; } console.log('never', a, (await g()).ask); return; }
  const f = await spot(a, true), hand = f.y > (size === 'desk' ? 560 : 480); let x = f.x + f.width / 2, y = f.y + f.height * (hand ? 0.25 : 0.5);
  await page.mouse.move(x, y); await wait(250); await page.mouse.down(); await page.mouse.move(x, y - 40, { steps: 5 }); await wait(200);
  const t = await spot(b); await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 }); await wait(900);
  if (process.env.HELD) await page.screenshot({ path: `./shots/${name}-held.png` });
};
for (const b of s.before ?? []) { await act(b); if (b[0] === 'drag') await page.mouse.up(); await wait(1300); }
const steps = (await g()).last;
if (s.film[0] === 'drag') await act(s.film);
await film(page, { ms: +ms, step: +step, name, act: () => (s.film[0] === 'drag' ? page.mouse.up() : act(s.film)) });
const d = await g(steps + 1); console.log(d.ask, d.steps.map((x) => `${x.n} ${x.by} ${x.kind} ${x.label} ${x.beats.map((b) => b.kind)}`).join(' / '));
console.log(JSON.stringify(await problems())); await close();
