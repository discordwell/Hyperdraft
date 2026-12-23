// steps.mjs port scene : lays it, ends the turn (or makes nothing), and prints every step with what a clock could read off it
import { SCENES } from './scenes.mjs';
const [port, ...names] = process.argv.slice(2), at = `http://127.0.0.1:${port}`;
const post = async (u, b) => (await fetch(`${at}${u}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
for (const name of names) {
  const s = SCENES[name], id = await post('/api/lay', s.lay), g = async (q = '?since=0') => (await fetch(`${at}/api/table/${id}${q}`)).json();
  let d = await g(); const end = d.moves?.find((m) => /^End turn/.test(m.label));
  if (end) await post(`/api/table/${id}/move`, { move: end.id, at: d.last });
  await new Promise((ok) => setTimeout(ok, 2500)); d = await g();
  console.log(`== ${name}`);
  let was = d.steps[0].board;
  for (const x of d.steps) { const top = was.stack[0]; console.log(x.n, x.kind, x.by, JSON.stringify(x.label), 'src', x.source, 'to', JSON.stringify(x.targets), 'beats', JSON.stringify(x.beats).slice(0, 200), 'top', top ? JSON.stringify({ id: top.id, card: top.card, kind: top.kind, t: top.targets, does: top.does, text: top.text?.slice(0, 80) }) : '-', 'life', x.board.you.life, x.board.foe.life); was = x.board; }
}
