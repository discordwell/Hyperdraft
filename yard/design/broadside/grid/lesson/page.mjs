// The refresher on a page, for any toy. Everything it knows is in lesson.mjs; the drawing is one function, so that a toy's own table can take its place.

import { flat, nose } from '../players/board.mjs';
import { act, asks, begin, choices, hint } from './lesson.mjs';

const SHOW = 750, BACK = 160; // ms a step is shown, forwards and when it runs back

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

/** The board as plain shapes: hers light, foes red, what is hers and small blue. `events` are those that led to `state`. */
export function draw(at, rules, state, events = []) {
  const seen = rules.see(state), g = rules.GRID, hex = g === 'hex';
  const all = []; for (let y = 0; y < seen.size[1]; y++) for (let x = 0; x < seen.size[0]; x++) all.push([x, y]);
  const pts = all.map((c) => flat(g, c)), x0 = Math.min(...pts.map((p) => p[0])) - 0.6, y0 = -0.7, w = Math.max(...pts.map((p) => p[0])) + 0.6 - x0, h = Math.max(...pts.map((p) => p[1])) + 0.7 - y0;
  const cell = (c, cls) => { const [x, y] = flat(g, c); return hex ? `<polygon class="${cls}" points="${[0, 1, 2, 3, 4, 5].map((i) => `${x + 0.55 * Math.sin((i * Math.PI) / 3)},${y - 0.55 * Math.cos((i * Math.PI) / 3)}`).join(' ')}"/>` : `<rect class="${cls}" x="${x - 0.47}" y="${y - 0.47}" width=".94" height=".94"/>`; };
  const body = (b, cls) => {
    const p = b.cells.map((c) => flat(g, c)), m = [0, 1].map((i) => p.reduce((n, q) => n + q[i], 0) / p.length);
    let out = b.cells.map((c) => cell(c, cls)).join('');
    if (b.facing) {
      const f = nose(g, b.facing), front = Math.max(...p.map((q) => (q[0] - m[0]) * f[0] + (q[1] - m[1]) * f[1])) + 0.35, tip = [m[0] + f[0] * front, m[1] + f[1] * front], s = 0.4;
      out += `<polygon class="bow" points="${tip[0]},${tip[1]} ${tip[0] - s * f[0] + s * f[1]},${tip[1] - s * f[1] - s * f[0]} ${tip[0] - s * f[0] - s * f[1]},${tip[1] - s * f[1] + s * f[0]}"/>`;
    }
    return b.hull === undefined ? out : `${out}<text x="${m[0]}" y="${m[1] + 0.25}">${Math.max(0, Math.round(b.hull))}</text>`;
  };
  const hit = new Set(events.filter((e) => e.t === 'hit').map((e) => e.to)), shots = events.filter((e) => e.t === 'shot' && e.cells);
  at.innerHTML = `<svg viewBox="${x0} ${y0} ${w} ${h}" role="img">${all.map((c) => cell(c, 'sea')).join('')}${shots.flatMap((e) => e.cells.map((c) => cell(c, 'shot'))).join('')}${(seen.small ?? []).map((b) => body({ ...b, hull: undefined }, b.mine ? 'mine' : 'foe')).join('')}${seen.foes.map((b) => body(b, hit.has(b.id) ? 'foe hit' : 'foe')).join('')}${body(seen.me, hit.has('me') ? 'me hit' : 'me')}</svg>`;
}

const came = ({ taken, dealt, sunk }) => `You lost ${Math.round(taken)} hull. They lost ${Math.round(dealt)}${sunk ? `, and ${sunk} ${sunk > 1 ? 'are' : 'is'} gone` : ''}.`;

/** Plays the lessons in `at`, and calls `leave({ skipped })` when they are over. Give it the table's own `draw`, or none. Returns a function that ends it. */
export function refresher(at, { rules, lessons, draw: paint = draw, leave = () => {} }) {
  let c = begin(lessons), timer = 0;
  const board = el('div', 'board'), words = el('h2'), ask = el('p', 'ask'), say = el('p', 'say'), row = el('div', 'moves'), top = el('div', 'top');
  at.replaceChildren(top, words, ask, board, say, row);
  const go = (what) => { clearTimeout(timer); c = act(rules, lessons, c, what); show(); };
  const button = (text, what, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = () => go(what); return b; };
  /** One frame after the other, and then says so. */
  const run = (frames, ms, i = 0) => { if (i === frames.length) return go('shown'); paint(board, rules, frames[i].state, frames[i].events); timer = setTimeout(() => run(frames, ms, i + 1), ms); };
  function show() {
    if (c.phase === 'over') { at.replaceChildren(); return leave({ skipped: c.skipped }); }
    const l = lessons[c.at];
    words.textContent = l.words || 'One move.';
    const under = (rules.see(l.state).me.orders ?? []).map((o) => `${o.text}, ${o.in === 1 ? 'this turn' : o.in === 2 ? 'next turn' : `in ${o.in} turns`}`);
    ask.textContent = `${asks(l.done)} One order, then ${l.ends === 1 ? 'a turn passes' : `${l.ends} turns pass`}.${under.length ? ` Already under way: ${under.join('; ')}.` : ''}`;
    top.replaceChildren(el('span', '', `${c.at + 1} of ${lessons.length}`), button('Skip', 'skip', 'skip'));
    row.replaceChildren(...(c.phase === 'solved' ? [button(c.at + 1 < lessons.length ? 'Next' : 'To the fight', 'next', 'next')]
      : [...choices(rules, l).map((a) => { const b = button(a.key === 'end' ? 'No order' : a.text, a.key, c.key === a.key && c.phase !== 'ask' ? 'chosen' : c.tried.includes(a.key) ? 'tried' : ''); b.disabled = c.phase !== 'ask' || c.tried.includes(a.key); return b; }),
        ...(hint(c) ? [button('Show me', 'show', 'show')] : [])]));
    say.textContent = c.phase === 'solved' ? `Yes. ${came(c.got)}` : c.phase === 'back' ? `${came(c.got)} Back.` : '\u00a0';
    if (c.phase === 'ask') paint(board, rules, l.state);
    if (c.phase === 'plays') run(c.frames, SHOW);
    // It stands still long enough to be read, and then runs back to where he was.
    if (c.phase === 'back') timer = setTimeout(() => run([...c.frames.slice(0, -1).reverse(), { state: l.state }].map((f) => ({ state: f.state })), BACK), 2 * SHOW);
  }
  show();
  return () => { clearTimeout(timer); at.replaceChildren(); };
}
