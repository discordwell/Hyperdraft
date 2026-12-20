import '@fontsource/league-gothic/index.css';
import '@fontsource/courier-prime/index.css';
import '@fontsource/source-serif-4/index.css';
import { makeWorld } from '../world.ts';
import { trick, gift, panel, lineup } from '../pictures.ts';
import { mapPage } from '../map.ts';
import { home } from '../home.ts';
import { fight, narration } from '../ui.ts';
import * as T from 'three';
import { stage, expose, portrait, portraitWindow } from '../stage.ts';
import { skaterPoses, type Move } from '../poses.ts';
import { SCREEN_SIZES, SHOWN_ONLY } from './sizes.ts';
type Kind = 'figure' | 'place' | 'card' | 'relic' | 'panel' | 'screen' | 'scene';
type Shot = { id: string; file: string; kind: Kind; width: number; height: number; transparent: boolean; mask: boolean };
const shots: Shot[] = [];
function add(id: string, kind: Kind, width = 2560, height = 1440) {
  shots.push({ id, file: id, kind, width, height, transparent: kind === 'figure', mask: kind === 'screen' && !SHOWN_ONLY.some((size) => id.endsWith('.'+size)) });
}
function portraits(id: string, moves: readonly Move[]) {
  const { width, height } = portraitWindow(id, moves);
  for (const move of moves) add('char.'+id+'.'+move, 'figure', width, height);
}
portraits('player', ['idle', ...skaterPoses]);
portraits('villain', ['idle','sit']);
portraits('mentor', ['idle']);
for (const id of ['trooper','sergeant','front_trooper','deep_trooper','knight','knight_captain','oathless',
  'attendant','crater_attendant','deep_attendant','lord','brute','cook','bailiff','pay_wagon']) {
  portraits(id, ['idle','attack','hit']);
}
for(const id of ['city.stair','front.trench','dome.pool','city.rail']) add('bg.'+id,'place');
const tricks:Record<string,string> = { kickflip:'flip', fifty_fifty:'grind', melon:'grab', five_forty:'spin', ollie:'pop' };
for(const id of Object.keys(tricks)) add('card.'+id, 'card', 1200, 900);
add('relic.gift', 'relic', 1024, 1024);
for(const id of ['intro_city','wagon_gate','lineup','no_pass']) add('panel.'+id,'panel');
for(const [w,h] of SCREEN_SIZES) {
  const suffix='.'+w+'x'+h;
  for(const name of ['1-holy-ground-fight','2-no-mans-land-fight','3-the-deep-end-fight','4-the-run','5-the-home',
    '6-one-beyond-holy-ground','7-one-beyond-no-mans-land','8-one-beyond-the-deep-end']) add(name+suffix,'screen',w,h);
  // A scene is drawn on a page 768 high at every size, so the sizes shown for reading add no scene.
  if (!SHOWN_ONLY.includes(w+'x'+h)) for(const name of ['1-intro-the-city','2-the-wagon-gate']) add(name+suffix,'scene',w,h);
}
const root = document.getElementById('root')!;
const r = new T.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
const pics: Record<string, string> = {};
function handArt() {
  for (const key of Object.values(tricks)) {
    if (pics[key]) continue;
    const s = stage(320, 240); trick(s,key);
    expose(r, s); pics[key] = r.domElement.toDataURL();
  }
}
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
async function draw(id: string, { mask }: { mask: boolean }) {
  await Promise.all(['League Gothic','Courier Prime','Source Serif 4'].map(name=>document.fonts.load('18px "'+name+'"')));
  const shot = shots.find(x => x.id === id)!;
  const s = stage(shot.width, shot.height, id.includes('beyond')?'beyond':'asked');
  root.replaceChildren(r.domElement);
  if (shot.kind === 'figure') portrait(s, id.split('.')[1]!, id.split('.')[2] as Move);
  if (shot.kind === 'place') {
    s.sky.add(makeWorld(id).root);
  }
  if (shot.kind === 'card') trick(s, tricks[id.slice(5)]!);
  if (shot.kind === 'relic') gift(s);
  if (id === 'panel.lineup') lineup(s);
  else if (id === 'panel.no_pass') fight(s,1,false,pics,true);
  else if (shot.kind === 'panel') panel(s, id.includes('intro_city'));
  let overlay = '';
  if (id.startsWith('4-')) overlay = mapPage(s, mask);
  else if (id.startsWith('5-')) overlay = home(s, mask);
  else if (shot.kind === 'screen') {
    if (!mask) handArt();
    overlay = fight(s, Number(id[0])-(s.step==='beyond'?5:0), mask, pics);
  }
  if (shot.kind === 'scene') {
    const intro = id.startsWith('1-');
    panel(s, intro);
    const crop = (s.aspect<1.5 && !intro) ? 1.105 : 1;
    s.eye.top = 2.5*crop; s.eye.bottom = s.eye.top-5*768/651*crop;
    s.eye.left *= 768/651*crop; s.eye.right *= 768/651*crop; s.eye.updateProjectionMatrix();
    s.sea.setViewOffset(s.w, s.h*651/768, 0, 0, s.w, s.h);
    overlay = narration(s, intro);
  }
  expose(r, s, mask, shot.transparent,id==='panel.no_pass');
  if (overlay) root.insertAdjacentHTML('beforeend', overlay);
  await Promise.all(Object.values(pics).map(src => { const i = new Image(); i.src = src; return i.decode(); }));
  await document.fonts.ready; await frame(); await frame();
}
Object.assign(window, { __look: { shots: () => shots, draw } });
