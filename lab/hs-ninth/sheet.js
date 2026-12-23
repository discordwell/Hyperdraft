await page.goto(B + '/draft/hearthstone'); await wait(1500);
const n = await page.evaluate(async () => {
  const main = await (await fetch('/src/main.tsx')).text(), dep = (n) => new RegExp(`"(/node_modules/\\.vite/deps/${n}\\.js\\?v=[^"]+)"`).exec(main)?.[1];
  const any = await (await fetch('/src/table/games/hearthstone/Gem.tsx')).text();
  const jsx = /"(\/node_modules\/\.vite\/deps\/react_jsx-dev-runtime\.js\?v=[^"]+)"/.exec(any)?.[1], v = /\?v=\w+/.exec(jsx ?? dep('react-dom_client') ?? '')[0];
  const React = (await import(`/node_modules/.vite/deps/react.js${v}`)).default, { createRoot } = (await import(`/node_modules/.vite/deps/react-dom_client.js${v}`)).default;
  const S = await import('/src/table/games/hearthstone/signs.tsx'), G = await import('/src/table/games/hearthstone/Gem.tsx');
  document.head.insertAdjacentHTML('beforeend', '<link rel=stylesheet href="/src/table/games/hearthstone/hearthstone.css?direct">');
  const h = React.createElement, box = document.createElement('div'); document.body.replaceChildren(box); box.className = 't-table'; box.dataset.game = 'hearthstone'; box.style.cssText = 'position:static;background:#e9dfca;padding:10px;color:#3b1519;font:11px sans-serif;height:auto;min-height:0;overflow:visible;display:block';
  const cell = (k, inner, name) => h('div', { key: k, style: { display: 'inline-grid', justifyItems: 'center', gap: 5, width: 60, margin: '6px 0' } }, inner, h('span', { style: { color: '#777', fontSize: 9 } }, name));
  const gem = (p, k, size = 20) => h('span', { style: { position: 'relative', width: size, height: size, '--u': '1px' } }, h(G.Gem, { ...p, className: 'x' }));
  const signs = S.SIGNS_ALL ?? Object.keys(S.PATHS ?? {}), names = signs.length ? signs : ['flame','lamp','jaws','spark','all','card','heart','shield','sword','snow','body','skull','splinters','broken','drop','wind','rush','charge','bell','back','melt','up'];
  const row = (label, kids) => h('div', { key: label, style: { borderBottom: '1px solid #bba' } }, h('b', null, label), h('div', null, kids));
  const sheet = (gray) => h('div', { style: { filter: gray ? 'grayscale(1)' : 'none' } },
    row('plate, 12 px', names.map((s) => cell(s, h('span', { style: { fontSize: 12, color: '#3b1519', background: '#f3e8cf', padding: 3 } }, h(S.Mark, { sign: s })), s))),
    row('jewel, 10.5 px', ['drop', 'skull', 'wind', 'charge', 'rush', 'bell', 'broken'].map((s, i) => cell(s, h('span', { className: 'hs-jewels', style: { position: 'static', fontSize: 10.5 } }, h('i', { 'data-jewel': ['Lifesteal', 'Poison', 'Windfury', 'Charge', 'Rush', 'bell', 'dies'][i], style: { width: 16, height: 16, fontSize: 10.5 } }, h(S.Mark, { sign: s }))), s))),
    row('gems, 20 px', [['mana', {}], ['mana', { printed: 5 }], ['mana', { printed: 1 }], ['attack', {}], ['attack', { printed: 1 }], ['attack', { printed: 5 }], ['health', {}], ['health', { printed: 1 }], ['health', { printed: 5 }], ['health', { most: 6 }], ['armor', {}], ['uses', {}]].map(([kind, p], i) => cell(i, h('span', { className: 'hs' , style: { position: 'static', display: 'block', background: 'none', width: 'auto', height: 'auto' } }, h('span', { style: { display: 'block', position: 'relative', width: 20, height: 20 } }, h(G.Gem, { kind, n: 3, ...p, className: 'gs' }))), kind + (p.printed ? (p.printed < 3 ? ' above' : ' below') : p.most ? ' hurt' : '')))));
  document.head.insertAdjacentHTML('beforeend', '<style>.gs{--g:20px!important}</style>');
  createRoot(box).render(h('div', null, sheet(false), sheet(true)));
  await new Promise((r) => setTimeout(r, 900)); return names.length });
await page.screenshot({ path: '~/lab/hs-ninth/sheet.png', fullPage: true });
return n + ' ' + problems().join('|')
