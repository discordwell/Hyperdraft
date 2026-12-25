import '@fontsource/league-gothic/index.css';
import '@fontsource/courier-prime/index.css';
import '@fontsource/source-serif-4/index.css';
import { makeWorld } from '../world.ts';
import { brothers, gift, panel, lineup, proofChanges, proofGods, heights } from '../pictures.ts';
import { drawCover } from '../cover.ts';
import { drawStill } from '../cover.tsx';
import { TITLE_STILL } from '../../shape.tsx';
import { coverOf, lightOf } from '../covers.ts';
import { fetchEveryBody } from '../figures.ts';
import { fetchPrizefighter } from '../prizefighter.ts';
import { mapPage } from '../map.ts';
import { home } from '../home.ts';
import { offer } from '../offer.ts';
import { fight, narration, overlayHeight } from '../ui.ts';
import { box } from '../materials.ts';
import * as T from 'three';
import { stage, expose, portrait, portraitWindow } from '../stage.ts';
import { skaterPoses, type Move } from '../poses.ts';
import { CHANGES_AT_FIGHT, SCREEN_SIZES, SHOWN_ONLY } from './sizes.ts';
import { drawTheatre, theatreShots } from './theatre.ts';
import { drawStrip, stripShots } from './strip.ts';
import { BELOW_IDS } from '../below/names.ts';
import { dome } from '../dome.ts';
type Kind = 'figure' | 'place' | 'relic' | 'panel' | 'screen' | 'scene' | 'theatre' | 'strip';
type Shot = { id: string; file: string; kind: Kind; width: number; height: number; transparent: boolean; mask: boolean };
const shots: Shot[] = [];
function add(id: string, kind: Kind, width = 2560, height = 1440) {
  shots.push({ id, file: id, kind, width, height, transparent: kind === 'figure', mask: kind === 'screen' && !SHOWN_ONLY.some((size) => id.endsWith('.'+size)) });
}
function portraits(id: string, moves: readonly Move[]) {
  const { width, height } = portraitWindow(id, moves);
  for (const move of moves) add('char.'+id+'.'+move, 'figure', width, height);
}
// Each stands in his window as he is drawn, so those who come out of files are here first.
await Promise.all([fetchEveryBody(), fetchPrizefighter()]);
portraits('player', ['idle', ...skaterPoses]);
add(`char.player.${TITLE_STILL.pose}`, 'figure', Math.round(640*TITLE_STILL.wide), Math.round(640*TITLE_STILL.high));
// Velvet is the last fight's foe (story 7.4): she hangs at 1 health, where she cannot fall.
portraits('villain', ['idle','sit','attack','hit','hang']);
for (const id of ['trooper','sergeant','front_trooper','deep_trooper','knight','knight_captain','oathless',
  'attendant','crater_attendant','deep_attendant','framer','lord','brute','cook','prizefighter','brother','bailiff','pay_wagon','town_clock','giant','receiver']) {
  portraits(id, ['idle','attack','hit']);
}
// T7 r5 fixer (2026-12-20): the twelve parties that drew as the plain figure on the Theatre, once each has a height.
for (const id of ['provost','marshal','sister','wright','shrine_walker','crawler','swarm_mother','bought','privateer','huntsman','mummer','critic','seer']) {
  if (heights[id] !== undefined) portraits(id, ['idle','attack','hit']);
}
// Those who lie on the page after their fight as they fell, each cut out in a window of his own; the picture there has him so before his own place.
const FELLED: Readonly<Record<string, string>> = { 'felled.pay_wagon.cut': 'pay_wagon', 'felled.giant.cut': 'giant' };
for (const [id, key] of Object.entries(FELLED)) { const { width, height } = portraitWindow(key, ['defeat'], id); add(id, 'figure', width, height); }
// The undercity's.
for (const id of BELOW_IDS) portraits(id, ['idle','attack','hit']);
// Act 4's two places (story 5.2): the Last Park under its sheet, and the Deep End's old pump room, its one Rest.
for(const id of ['city.stair','front.trench','dome.pool','city.rail','city.drain','park.last','park.pump']) add('bg.'+id,'place');
// The cards' pictures are render/cards.ts's to draw; a composed fight shows these five, each under its move.
const tricks:Record<string,string> = { kickflip:'flip', fifty_fifty:'grind', melon:'grab', five_forty:'spin', ollie:'pop' };
add('relic.gift', 'relic', 1024, 1024);
// Proofs beside the lineup: Scuff with each god's change on her and all four, and the four gods' shapes in the dark.
for(const id of ['lineup','no_pass','changes','gods']) add('panel.'+id,'panel');
// Her changes at the size she stands in a fight at 1024 x 768, where each must still read (T6 r5, the referee's finding 2).
add(CHANGES_AT_FIGHT.id, 'panel', CHANGES_AT_FIGHT.width, CHANGES_AT_FIGHT.height);
// The story's pictures (scene.*, panel.intro_*) are painted (art-runs/yard-only-skating/asks): nothing here draws them.
// Lord Alabaster's dome by itself, as the act's page has it on the horizon at the end of the road.
add('thing.dome','figure',1200,480);
// The Two Brothers on the two ends of their plank, as one: the map's, the wiki's and the sign's (render/wiki.ts).
add('thing.brothers','figure',1600,1100);
add('felled.brother.cut','figure',1600,1100);
// The act a composed fight is of, by its screen's number (4, 5 and 10 are no fight).
const ACT: Record<string, number> = { '1':1, '2':2, '3':3, '6':1, '7':2, '8':3, '9':4, '11':4 };
for(const [w,h] of SCREEN_SIZES) {
  const suffix='.'+w+'x'+h;
  for(const name of ['1-holy-ground-fight','2-no-mans-land-fight','3-the-deep-end-fight','4-the-run','5-the-home',
    '6-one-beyond-holy-ground','7-one-beyond-no-mans-land','8-one-beyond-the-deep-end',
    '9-the-last-park-fight','10-the-offer','11-one-beyond-the-last-park']) add(name+suffix,'screen',w,h);
  // A scene is drawn on a page 768 high at every size, so the sizes shown for reading add no scene.
  if (!SHOWN_ONLY.includes(w+'x'+h)) for(const name of ['1-intro-the-city','2-the-wagon-gate']) add(name+suffix,'scene',w,h);
}
// The Theatre on the client's own layout, through the shell's 3D stage route (render/theatre.ts): read, never kept.
for (const t of theatreShots()) add(t.id, 'theatre', t.width, t.height);
// A moment of the stage at chosen instants (render/strip.ts).
for (const t of stripShots()) add(t.id, 'strip', t.width, t.height);
const root = document.getElementById('root')!;
const r = new T.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
const pics: Record<string, string> = {};
function handArt() {
  for (const [id, key] of Object.entries(tricks)) {
    if (pics[key]) continue;
    drawCover(r, id, coverOf(id), lightOf(id), 640, 320); pics[key] = r.domElement.toDataURL();
  }
}
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
// Scuff as a composed fight sizes her (ui.ts fight: H - 240 rows of stage, .329 of them a unit), in the pose she rides in
// there, at the stage's detail, on each ground of the proof in turn (sizes.ts CHANGES_AT_FIGHT).
function changesAtFightSize(s: ReturnType<typeof stage>) {
  const { pitch, grounds, sets } = CHANGES_AT_FIGHT;
  const H = overlayHeight(1024 / 768), k = 5 / H, size = (H - 240) * .329 * heights['player']! * k;
  grounds.forEach((colour, row) => {
    const middle = 1.25 - row * 2.5;
    box(s.actors, new T.MeshBasicMaterial({ color: colour }), 0, middle, -3, 10, 2.5, .01);
    sets.forEach((gods, i) => s.place('player', (i - (sets.length - 1) / 2) * pitch * k, middle - size / 2, size, 'roll', 0, 0, false, gods));
  });
}
async function draw(id: string, { mask }: { mask: boolean }) {
  await fetchEveryBody();
  await Promise.all(['League Gothic','Courier Prime','Source Serif 4'].map(name=>document.fonts.load('18px "'+name+'"')));
  const shot = shots.find(x => x.id === id)!;
  if (shot.kind === 'strip') { await drawStrip(root, id); await frame(); await frame(); return; }
  if (shot.kind === 'theatre') { await drawTheatre(root, id); await frame(); await frame(); return; }
  if (id === `char.player.${TITLE_STILL.pose}`) {
    const canvas = Object.assign(document.createElement('canvas'), { style: 'display:block;width:100vw;height:100vh' });
    root.replaceChildren(canvas); drawStill(canvas);
    return;
  }
  const s = stage(shot.width, shot.height, id.includes('beyond')?'beyond':'asked');
  root.replaceChildren(r.domElement);
  if (id === 'thing.dome') dome(s.actors, 0, -2.2, 0, 11.4);
  else if (id === 'thing.brothers' || id === 'felled.brother.cut') brothers(s, id === 'felled.brother.cut');
  else if (id in FELLED) portrait(s, FELLED[id]!, 'defeat', id);
  else if (shot.kind === 'figure') portrait(s, id.split('.')[1]!, id.split('.')[2] as Move);
  if (shot.kind === 'place') {
    s.sky.add(makeWorld(id).root);
  }
  if (shot.kind === 'relic') gift(s);
  if (id === 'panel.lineup') lineup(s);
  else if (id === 'panel.changes') proofChanges(s);
  else if (id === 'panel.gods') proofGods(s);
  else if (id === CHANGES_AT_FIGHT.id) changesAtFightSize(s);
  else if (id === 'panel.no_pass') fight(s,1,false,pics,true);
  let overlay = '';
  if (id.startsWith('4-')) overlay = mapPage(s, mask);
  else if (id.startsWith('5-')) overlay = home(s, mask);
  else if (id.startsWith('10-')) overlay = offer(s, mask);
  else if (shot.kind === 'screen') {
    if (!mask) handArt();
    overlay = fight(s, ACT[id.split('-')[0]!]!, mask, pics);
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
