import { makeWorld } from '../world.ts';
import { trick, gift, panel, lineup } from '../pictures.ts';
import { mapPage } from '../map.ts';
import { home } from '../home.ts';
import { fight, narration } from '../ui.ts';
import * as T from 'three';
import { stage, expose, portrait } from '../stage.ts';
import { skaterPoses, type Move } from '../poses.ts';
type Kind = 'figure' | 'place' | 'card' | 'relic' | 'panel' | 'screen' | 'scene';
type Shot = { id: string; file: string; kind: Kind; width: number; height: number; transparent: boolean; mask: boolean };
const shots: Shot[] = [];
function add(id: string, kind: Kind, width = 2560, height = 1440) {
  shots.push({ id, file: id, kind, width, height, transparent: kind === 'figure', mask: kind === 'screen' });
}
for (const id of ['scuff', 'velvet', 'wheels', 'levy', 'unbending', 'attendant', 'alabaster', 'greedygut', 'bailiff']) {
  for (const move of id === 'scuff' ? skaterPoses : ['velvet', 'wheels'].includes(id) ? ['idle'] : ['idle', 'attack', 'hit'])
    add('char.'+id+'.'+move, 'figure', 900, 1200);
}
for (const id of ['holy-ground.stair', 'no-mans-land.trench', 'deep-end.pool', 'home.rail']) add('bg.'+id, 'place');
for (const id of ['spin', 'flip', 'grab', 'grind']) add('card.'+id, 'card', 1200, 900);
add('relic.gift', 'relic', 1024, 1024);
for (const id of ['intro-city', 'wagon-gate', 'lineup']) add('panel.'+id, 'panel');
for (const [w, h] of [[2560, 1440], [1024, 768]] as const) {
  const suffix = '.'+w+'x'+h;
  for (const name of ['1-holy-ground-fight', '2-no-mans-land-fight', '3-the-deep-end-fight', '4-the-run', '5-the-home']) add(name+suffix, 'screen', w, h);
  for (const name of ['intro-city', 'wagon-gate']) add(name+suffix, 'scene', w, h);
}
const root = document.getElementById('root')!;
const r = new T.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
const pics: Record<string, string> = {};
function handArt() {
  for (const key of ['flip', 'grind', 'spin', 'grab', 'late']) {
    if (pics[key]) continue;
    const s = stage(320, 240); trick(s, key === 'late' ? 'pop' : key);
    expose(r, s); pics[key] = r.domElement.toDataURL();
  }
}
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
async function draw(id: string, { mask }: { mask: boolean }) {
  const shot = shots.find(x => x.id === id)!;
  const s = stage(shot.width, shot.height);
  root.replaceChildren(r.domElement);
  if (shot.kind === 'figure') portrait(s, id.split('.')[1]!, id.split('.')[2] as Move);
  if (shot.kind === 'place') {
    s.landscape = !id.includes('deep-end');
    s.sky.add(makeWorld(id.split('.')[1]!).root);
  }
  if (shot.kind === 'card') trick(s, id.split('.')[1]!);
  if (shot.kind === 'relic') gift(s);
  if (id === 'panel.lineup') lineup(s);
  else if (shot.kind === 'panel') panel(s, id.includes('intro-city'));
  let overlay = '';
  if (id.startsWith('4-')) overlay = mapPage(s, mask);
  else if (id.startsWith('5-')) overlay = home(s, mask);
  else if (shot.kind === 'screen') {
    if (!mask) handArt();
    overlay = fight(s, Number(id[0]), mask, pics);
  }
  if (shot.kind === 'scene') {
    const intro = id.startsWith('intro');
    panel(s, intro);
    const crop = (s.aspect<1.5 && !intro) ? 1.105 : 1;
    s.eye.top = 2.5*crop; s.eye.bottom = s.eye.top-5*768/651*crop;
    s.eye.left *= 768/651*crop; s.eye.right *= 768/651*crop; s.eye.updateProjectionMatrix();
    s.sea.setViewOffset(s.w, s.h*651/768, 0, 0, s.w, s.h);
    overlay = narration(s, intro);
  }
  expose(r, s, mask, shot.transparent);
  if (overlay) root.insertAdjacentHTML('beforeend', overlay);
  await Promise.all(Object.values(pics).map(src => { const i = new Image(); i.src = src; return i.decode(); }));
  await document.fonts.ready; await frame(); await frame();
}
Object.assign(window, { __look: { shots: () => shots, draw } });
