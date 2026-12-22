import { Stage } from '~/wt/minecraft/frontend/src/table/games/minecraft/scene/stage';
import { placesOf } from '~/wt/minecraft/frontend/src/table/games/minecraft/scene/places';
import { viewOf, blowOf } from '~/wt/minecraft/frontend/src/table/games/minecraft/scene/view';
let T = 1000; performance.now = () => T;
let cb: FrameRequestCallback | null = null;
window.requestAnimationFrame = (f) => { cb = f; return 1; }; window.cancelAnimationFrame = () => { cb = null; };
const W = window as any;
const card = (name: string, side: string, kind = 'monster', kw: string[] = [], o = {}) => ({ name, side, kind, keywords: kw, attack: 3, health: 4, max_health: 4, says: '', text: '', ...o });
W.go = async (w: number, h: number, time: string, list: [string, string[]][], foe: string) => {
  const mk = () => { const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; document.body.append(c); return c; };
  const a = mk(), b = mk(), c = mk(); const st: any = new Stage([a, b], c); st.painter.soft = false; st.dpr = 1;
  const places = placesOf(w, h); st.size(places);
  const board = (gone: string[] = []) => ({ clock: { now: time, turns_until_next: 3, fog: false }, cards: Object.fromEntries([...list.map(([n, k], i) => ['m' + i, card(n, 'you', 'monster', k)]), ...[0, 1, 2].map((n) => ['f' + n, card(foe, 'foe', 'folk')]), ['bed', card('Bed', 'you', 'building')], ['bedf', card('Bed', 'foe', 'building')], ['wall', card('Wall', 'foe', 'block', [], { health: 2 })]]),
    lanes: [0, 1, 2].map((n) => ({ name: ['forest', 'hills', 'cave'][n], lit: true, torch: n === 2, you: { mobs: list[n] ? ['m' + n] : [], depth: 1, gives: {}, mined: false }, foe: { mobs: gone.includes('f' + n) ? [] : ['f' + n], depth: 1, gives: {}, mined: false } })),
    you: side('p1', 'bed', 'wall0'), foe: side('p2', 'bedf', 'wall') });
  const side = (id: string, bed: string, wall: string) => ({ id, stands: 'home', gear: {}, base: Array.from({ length: 9 }, (_, q) => ({ lit: true, piece: q === 7 ? bed : q === 1 && wall === 'wall' ? wall : null })) });
  st.show(viewOf(board() as any, board() as any, places, { decks: { you: 'raider', foe: 'builder' } }));
  await new Promise<void>((ok) => { st.onReady = ok; });
  T += 5000; cb?.(T);
  W.st = st; W.view = (gone: string[]) => st.show(viewOf(board(gone) as any, board(gone) as any, places, { decks: { you: 'raider', foe: 'builder' } }));
  W.hit = () => list.forEach(([n, k], i) => st.strike('m' + i, ['f' + i], 3, blowOf(card(n, 'you', 'monster', k) as any)));
  W.you = () => st.strike('p1', ['wall'], 3, 'slash');
  W.at = (ms: number) => { T += ms; const f = cb; cb = null; f?.(T); st.painter.gl.finish(); };
};
