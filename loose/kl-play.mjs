// plays with a real pointer: attack, undo, burn, end turn; reports what the match says after each
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 1728, height: 934 } });
p.on('pageerror', (e) => console.log('ERR', String(e))); await p.goto('file://$LEAD/looks/hearthstone/opus/index.html?m=1'); await p.waitForTimeout(700);
const say = async (t) => console.log(t, await p.evaluate(() => JSON.stringify({ turn: state.turn, mine: state.mine, mana: state.me.mana, crystals: state.me.crystals.length, hand: state.me.hand.length, mineRow: state.me.board.map((u) => `${u.k} ${u.atk}/${u.hp}${u.frozen ? '*' : ''}`), foes: state.op.board.map((u) => `${u.k} ${u.atk}/${u.hp}`), undo: undoStack.length })));
const drag = async (x0, y0, x1, y1) => { await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x1, y1, { steps: 14 }); await p.waitForTimeout(700); console.log('  explanation showing during the drag:', await p.evaluate(() => tip.className === 'on')); };
await say('start '); await p.mouse.move(962, 472); await p.waitForTimeout(700); console.log('  explanation showing on hover:', await p.evaluate(() => tip.className === 'on')); await p.mouse.move(700, 625); await drag(962, 472, 758, 200); await p.screenshot({ path: '/tmp/kl-drag.png' }); await p.mouse.up(); await p.waitForTimeout(300); await say('attack'); await p.mouse.click(1466, 860); await p.waitForTimeout(300); await say('undo  ');
await drag(1284, 825, 170, 760); await p.screenshot({ path: '/tmp/kl-burn.png' }); await p.mouse.up(); await p.waitForTimeout(300); await say('burn  ');
console.log('frames in 2 s', await p.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : ok(n); }; f(); })));
await p.mouse.click(1600, 818); await p.waitForTimeout(9500); await say('theirs'); await b.close();
