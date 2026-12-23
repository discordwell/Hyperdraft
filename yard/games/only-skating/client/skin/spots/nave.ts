// The nave of the cathedral that walks: a floor of black marble, coloured light on it from one great window, and a censer as
// big as a boat swinging on its chain, for the smell. She rides the lid of a knight's tomb; his feet stick out at the end
// of it. Once the Attendants have been, brass stoppers are screwed along the lid and there is a label on everything.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, soot, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { drawing, glow, pasted, type Sheet } from '../citykit.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** The window: a saint with a hand up, in shards of three inks and their greys, leaded. Outside its lancets it is clear. */
function glass(c: CanvasRenderingContext2D, r: () => number): void {
  const W = 512, H = 768, lights = [[86, 128, 760], [256, 20, 760], [426, 128, 760]] as const;
  c.beginPath();
  for (const [x, top, foot] of lights) { c.moveTo(x-72, foot); c.lineTo(x-72, top+120); c.quadraticCurveTo(x-66, top+44, x, top); c.quadraticCurveTo(x+66, top+44, x+72, top+120); c.lineTo(x+72, foot); c.closePath(); }
  c.clip();
  const pts = Array.from({ length: 330 }, (_, i) => [((i*0.61803)%1)*W, (i/330)*H+r()*22-11] as const);
  // What colour a place in the picture is: halo, face, robe, the raised hand, sky.
  const dye = (x: number, y: number): string => {
    const d = Math.hypot(x-256, y-206), pick = (a: readonly string[]) => a[Math.floor(r()*a.length)]!;
    if (d<48) return pick(['#c79a78', '#b98668']);
    if (d<104) return pick(['#ffd46a', '#f0b13c', '#ffe08e']);
    if (Math.abs(x-392)<44 && y>196 && y<306) return pick(['#c79a78', '#d6ab88']); // the hand: no further
    if (Math.abs(x-256)<54+(y-250)*.13 && y>240) return pick(y>520 && r()<.4 ? ['#4b1034', '#3a0d2b'] : ['#a81f57', '#c9356f', '#86184b']);
    if (Math.abs(x-380)<34 && y>=300 && y<420) return pick(['#a81f57', '#86184b']);
    if (y>640) return pick(['#15323b', '#1d4650', '#0f242b']);
    return pick(['#17506b', '#1f6e80', '#123a57', '#2a3f7c', '#103049']);
  };
  for (let y = 0; y<H; y += 4) for (let x = 0; x<W; x += 4) { let b = 0, e = 1e9; for (let i = Math.max(0, Math.floor((y-46)/H*330)); i<Math.min(330, (y+46)/H*330); i++) { const [p, q] = pts[i]!, d = (p-x)**2+(q-y)**2; if (d<e) { e = d; b = i; } } c.fillStyle = tone[b] ??= dye(...pts[b]!); c.fillRect(x, y, 4, 4); }
  c.lineWidth = 3; c.strokeStyle = '#0b0b10';
  for (const [i, [x, y]] of pts.entries()) for (let j = i+1; j<Math.min(330, i+34); j++) { const [p, q] = pts[j]!, d = Math.hypot(p-x, q-y); if (d<46) { const mx = (p+x)/2, my = (q+y)/2, nx = (q-y)/d*13, ny = -(p-x)/d*13; c.beginPath(); c.moveTo(mx-nx, my-ny); c.lineTo(mx+nx, my+ny); c.stroke(); } }
  c.lineWidth = 7; for (let y = 60; y<H; y += 118) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // Three panes a shell went through.
  c.globalCompositeOperation = 'destination-out'; for (const [x, y, d] of [[70, 420, 26], [452, 560, 34], [300, 640, 18]] as const) { c.beginPath(); for (let i = 0; i<9; i++) { const a = i/9*6.283, l = d*(.6+r()*.7); c.lineTo(x+l*Math.cos(a), y+l*Math.sin(a)); } c.fill(); } c.globalCompositeOperation = 'source-over';
}
const tone: string[] = [];
/** A museum's label: a number, and lines nobody reads. */
function label(c: CanvasRenderingContext2D, r: () => number): void {
  c.fillStyle = '#d8cfae'; c.fillRect(0, 0, 128, 80); c.strokeStyle = '#6e2230'; c.lineWidth = 4; c.strokeRect(6, 6, 116, 68);
  c.fillStyle = '#1b1a1e'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('A1', 14, 26); c.fillRect(60, 18, 50, 5); c.fillRect(60, 29, 40, 4);
  for (let i = 0; i<4; i++) c.fillRect(14, 44+i*7, 70+r()*30, 2.6);
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 0], without: ['future:walking-nave', 'future:void-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), tagged = k.id === 'nave-labelled', U = .395;

    // ---- the end wall, and its window over everything ----
    const wall = k.back(-3.2), W = 1000*(U-.5)*2.18;
    box(wall, P.deep, 0, 130, -30, 3400, 1100, 40);
    for (let i = -9; i <= 9; i++) if (Math.abs(i*150-W)>230) { rod(wall, P.shadow, [i*150, -300, 20], [i*150, 620, 20], 17, 17, 6); for (let j = 0; j<3; j++) plate(wall, P.shadow, [[i*150+18, 60+j*220], [i*150+75, 170+j*220], [i*150+132, 60+j*220], [i*150+122, 60+j*220], [i*150+75, 148+j*220], [i*150+28, 60+j*220]], 4, 12, 0); }
    pasted(wall, drawing([512, 768], glass), [{ at: [W, 150, 6], w: 436, h: 654, light: 1 }], tagged ? [.5, .4, .5] : [1.02, .98, 1.04], .35);
    for (const [a, h] of [[-224, 640], [-73, 700], [73, 700], [224, 640]] as const) { rod(wall, P.stone, [W+a, -190, 14], [W+a, h-250, 14], 13, 13, 8); box(wall, P.slate, W+a, -186, 14, 40, 22, 34); }
    box(wall, P.slate, W, -186, 12, 520, 24, 40);
    const beam = glow(k.pin(U, .45, .6), 1150, 760, [250, -40, 0], '1.,.34,.52', 'float a=q.x-.52*(1.-st.y)*2.+.72, d=abs(a); vec3 g=texture2D(smog,vec2(q.x*.2-q.y*.12+time*.003,q.y*.13)).rgb; s=.26*(1.-smoothstep(.0,.42,d))*smoothstep(0.,.3,st.y)*smoothstep(1.,.72,st.y)*(.5+g.g)*(.6+.4*sin(a*15.));');

    // ---- the pillars it stands on, and the vault ----
    const near = k.back(1.4);
    for (const a of [-1135, -560, 420, 1040]) {
      for (const [d, w, z] of [[-34, 21, 0], [34, 21, 0], [0, 27, 26], [-20, 16, 34], [20, 16, 34]] as const) rod(near, P.shadow, [a+d, -300, z], [a+d, 560, z], w, w*.92, 9);
      loft(near, P.stone, [[-262, 88, 70], [-240, 88, 70], [-226, 70, 60], [-206, 74, 62], [-190, 52, 50]], .8); near.children[near.children.length-1]!.position.x = a;
      for (const h of [40, 330]) { loft(near, P.stone, [[h-9, 60, 56], [h, 68, 62], [h+9, 60, 56]], .85); near.children[near.children.length-1]!.position.x = a; }
      for (const s of [-1, 1]) for (const q of [0, 1]) cord(near, P.shadow, [[a+s*20, 330, 20], [a+s*(60+q*26), 420, 10], [a+s*(140+q*60), 486-q*18, -10], [a+s*(290+q*40), 540, -40]], 10);
    }

    // ---- the floor: black marble, wet with the window ----
    const ground = new T.Mesh(new T.PlaneGeometry(40, 9).rotateX(-Math.PI/2), new T.ShaderMaterial({ uniforms: { smog: { value: soot() } },
      vertexShader: 'varying vec3 at; void main(){ vec4 w=modelMatrix*vec4(position,1.); at=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `uniform sampler2D smog; varying vec3 at; void main(){
        vec2 u=vec2(at.x,-at.y)/(5.-at.z); vec2 p=at.xz; vec3 g=texture2D(smog,p*.11).rgb-.5, h=texture2D(smog,p*.6).rgb-.5;
        // Squares of two blacks, veined, their joints dull; and the window lying in it, broken by the wear.
        vec2 c=p*vec2(1.1,1.1); float odd=mod(floor(c.x)+floor(c.y),2.), edge=max(abs(fract(c.x)-.5),abs(fract(c.y)-.5)), vein=smoothstep(.03,.0,abs(g.r+g.b*.6+h.g*.12));
        vec3 col=mix(vec3(.036,.042,.056),vec3(.075,.085,.105),odd)+vein*vec3(.09,.1,.12)*(.4+.6*odd);
        float down=(u.y-.17)/.1, across=(u.x+.265)*(1.-.12*down), pane=across+h.r*.012+g.g*.03;
        float lit=(1.-smoothstep(.09,.13,abs(pane)))*smoothstep(-.2,.3,down)*(.55+.9*g.r+.3*h.b)*step(.012,abs(abs(pane)-.044));
        vec3 dye=mix(vec3(.95,.3,.5),vec3(1.,.72,.3),smoothstep(.05,.0,abs(pane)+.03*h.g)); dye=mix(dye,vec3(.2,.55,.75),smoothstep(.05,.09,abs(pane)));
        col+=dye*lit*.55; col+=vec3(.12,.2,.3)*.35*smoothstep(.3,.0,abs(u.x-.16))*(.6+g.r);
        col*=1.-.7*smoothstep(.485,.5,edge); gl_FragColor=vec4(col,1.); }` }));
    ground.position.set(0, -.98, -1.6); deck.parent!.add(ground);

    // ---- the censer ----
    const hang = k.pin(U, -.12, 1.1), swing = k.part(hang), D = -470;
    for (let i = 0; i<9; i++) ring(swing, i%3 ? P.iron : P.bronze, 0, -40-i*22, 0, 12, 4).rotation.y = i%2 ? 0 : 1.4;
    loft(swing, P.bronze, [[-250, 34, 34], [-236, 40, 40], [-226, 20, 20]]);
    for (const [a, z] of [[-1, 40], [1, 40], [-.3, -70], [.35, 78]] as const) cord(swing, P.iron, [[a*26, -240, 0], [a*(a*a>.5 ? 150 : 130), D+52, z]], 4.4, false);
    loft(swing, P.rubbed, [[D-128, 34, 34], [D-118, 58, 58], [D-84, 118, 104], [D-34, 158, 132], [D+10, 168, 138], [D+26, 162, 134]]); loft(swing, P.bronze, [[D+22, 172, 142], [D+34, 176, 144], [D+44, 168, 138]]);
    loft(swing, P.tomb, [[D+42, 158, 130], [D+76, 146, 120], [D+112, 104, 88], [D+134, 58, 52], [D+146, 40, 38], [D+170, 34, 32], [D+184, 8, 8]]); egg(swing, P.brass, 0, D+192, 0, 13, 15, 13);
    for (let i = 0; i<9; i++) { const a = -1.2+i*.3, s = Math.sin(a), c = Math.cos(a); egg(swing, tagged ? P.deep : P.vigil, s*142, D+72, c*117+4, 11, 15, 6); egg(swing, P.brass, s*166, D-4, c*136+3, 8, 8, 6); if (i%2) egg(swing, tagged ? P.deep : P.vigil, s*98, D+112, c*82+6, 7, 10, 5); }
    for (const s of [-1, 1]) loft(swing, P.brass, [[D-150, 11, 11], [D-128, 24, 24]]);
    const smoke = glow(swing, 420, 520, [30, D+250, 60], '.42,.36,.5', 'vec2 p=vec2(q.x*.3-.1*st.y*st.y,st.y*.28-time*.02); float n=texture2D(smog,p).r*.6+texture2D(smog,p*2.3).g*.5; s=.62*smoothstep(.38,.8,n)*(1.-smoothstep(.1,.35+.6*st.y,abs(q.x-.2*st.y)))*smoothstep(0.,.12,st.y)*(1.-st.y);');
    const ember = glow(swing, 460, 320, [0, D+70, 100], '1.,.3,.45', 's=.2*pow(max(0.,1.-length(q)),2.);');

    // ---- under her: the tomb, its panels, its lid; and the lid's other half, slid off it down to the floor ----
    const from = -.05, bend = .262, end = .432, drop = top-walk;
    const slab = (a: number, b: number, h: number, t: number, z: number, d: number, dye: number) => box(deck, dye, (x(a)+x(b))/2, h-t/2, z, x(b)-x(a), t, d);
    slab(from, bend, top, 11, -10, 46, P.rubber); slab(from, bend-.003, top-11, 8, -14, 40, P.deep); slab(from, bend-.008, top-19, 6, -18, 34, P.rubber); slab(from, bend-.02, walk+22, 40, -14, 40, P.rubber);
    box(deck, P.deep, (x(from)+x(bend-.02))/2, (top+walk)/2-4, -26, x(bend-.02)-x(from), drop-20, 20);
    slab(from, bend, top-.6, 2.4, 13.4, 1, P.edge);
    for (let i = 0; i<8; i++) { const c = x(-.024+i*.0372), b = walk+24, h = top-30; box(deck, P.rubber, c+x(.0186)-x(0), (b+h)/2, -13, 9, h-b, 8); plate(deck, P.boot, [[c-27, b], [c-27, h-26], [c-14, h-9], [c, h-3], [c+14, h-9], [c+27, h-26], [c+27, b], [c+22, b], [c+22, h-28], [c, h-9], [c-22, h-28], [c-22, b]], -16, 3, 0); plate(deck, i%3 ? P.tomb : P.rubbed, [[c-11, b+38], [c+11, b+38], [c+11, b+22], [c, b+7], [c-11, b+22]], -15, 3, 0); }
    { const a: Pt = [x(bend+.004), top-10, -8], b: Pt = [x(end), walk+3, -8], w = Math.hypot(b[0]-a[0], b[1]-a[1]), t = Math.atan2(b[1]-a[1], b[0]-a[0]), m = (a[0]+b[0])/2, n = (a[1]+b[1])/2;
      box(deck, P.rubber, m, n-6, -10, w, 12, 46, 0, t); box(deck, P.deep, m-4, n-15, -14, w-24, 8, 40, 0, t); box(deck, P.edge, m, n-.8, 13, w, 2.4, 1, 0, t); }
    // His feet, at the end of it.
    const feet = k.pin(.024, hero.y, 2.9); for (const s of [-1, 1]) { const f = new T.Group(); f.position.set(s*19, 0, -s*8); f.rotation.z = -s*.16; feet.add(f); loft(f, P.tomb, [[0, 15, 17], [18, 14, 17], [44, 11, 13], [58, 5, 7]], .8); box(f, P.boot, 0, 8, 10, 32, 5, 6); box(f, P.boot, 0, 26, 9, 28, 4, 6); }
    k.ground(bend-.03, 1.06, floor, P.deep, P.steel);
    for (let u = end; u<1.05; u += .05) box(deck, u%.1<.05 ? P.boot : P.rubber, x(u+.024), walk-26, 5, x(.047)-x(0), 30, 2);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.deep, c, walk+h/2-3, -12, 396, h-4, 16); box(deck, P.rubber, c, y(p.y)-5, -8, 414, 10, 20); box(deck, P.edge, c, y(p.y)-1, 3, 414, 2, 1); }

    // ---- the pews, pushed to the walls when it began to walk ----
    const pews = k.back(2.3);
    for (const [a, t] of [[600, .1], [700, -.16], [820, .04], [930, .22]] as const) { const g = new T.Group(); g.position.set(a, -238, 0); g.rotation.z = t; pews.add(g); box(g, P.tomb, 0, 34, 0, 128, 10, 50); box(g, P.tomb, 0, 74, -22, 128, 76, 7); for (const s of [-1, 1]) plate(g, P.hide, [[s*62-5, 0], [s*62-5, 116], [s*62, 126], [s*62+5, 116], [s*62+5, 0]], -26, 52, 0); }

    const play: Record<string, Move> = {};
    if (!tagged) {
      // Her reflection in the side of it, doing the trick a moment late; then it comes up out of the marble as a card.
      const ghost = k.part(k.pin(hero.x+.012, hero.y+.02, 3.24)), stone = (dye: number) => new T.MeshBasicMaterial({ color: dye, transparent: true, opacity: .42, depthWrite: false, side: T.DoubleSide });
      const shape = new T.Shape(([[-52, 0], [-44, -7], [44, -7], [52, 0], [30, -10], [26, -30], [14, -52], [26, -60], [54, -66], [58, -74], [22, -74], [16, -84], [20, -98], [6, -108], [-8, -98], [-8, -84], [-26, -76], [-58, -64], [-60, -56], [-22, -56], [-24, -32], [-32, -10]] as const).map((p) => new T.Vector2(...p)));
      ghost.add(new T.Mesh(new T.ShapeGeometry(shape), stone(0x6fd0c4))); ghost.scale.setScalar(.8); ghost.visible = false;
      const card = k.part(k.pin(.232, hero.y, 2.95)), gold = k.part(card); box(card, P.wax, 0, 0, 0, 70, 98, 3); box(card, P.teal, 0, 12, 2, 56, 52, 2); plate(card, P.wax, [[-20, 2], [20, 2], [6, 10], [4, 24], [14, 30], [-14, 26], [-2, 14]], 4, 1, 0); for (const h of [-24, -34]) box(card, P.deep, 0, h, 2, 48, 3, 2); box(gold, P.wick, 0, 0, -3, 80, 108, 2); card.visible = false;
      play['reflection'] = (t) => {
        const q = Math.min(1, t/.5), up = Math.max(0, (t-.45)/.55), e = 1-(1-up)**3;
        ghost.visible = t>0 && up<.4; ghost.rotation.y = q*Math.PI*2; ghost.position.y = -9*Math.sin(q*Math.PI); ghost.position.x = 60*q;
        card.visible = up>0; card.position.y = -60+170*e; card.rotation.y = (1-e)*6; gold.visible = up>.9;
      };
    } else {
      // Screwed down every arm's length, so that nobody rides it.
      const post = (g: Group) => { rod(g, P.brass, [0, -4, 0], [0, 4, 0], 11, 11, 10); rod(g, P.brass, [0, 4, 0], [0, 17, 0], 8, 7, 10); egg(g, P.gum, 0, 20, 0, 9, 7, 9); box(g, P.deep, 0, -1, 9, 3, 3, 3); };
      const rest = k.pin(.1, hero.y, 3.12); for (const a of [-300, -205, -110, -20]) { const g = new T.Group(); g.position.x = a; rest.add(g); post(g); }
      const pin = k.pin(.234, hero.y-.004, 3.22), body = k.part(pin); post(body); const hole = k.part(k.pin(.234, hero.y, 3.2)); egg(hole, P.deep, 0, -3, 12, 7, 3, 3);
      const tag = (g: Group, a: number, b: number, z: number, s: number, lean: number, light = .7) => { const m = pastedLater.get(g) ?? []; m.push({ at: [a, b, z], w: 64*s, h: 40*s, lean, light }); pastedLater.set(g, m); }, pastedLater = new Map<Group, Sheet[]>();
      tag(near, -1135, -90, 62, 1.1, .05, .5); tag(near, -560, -70, 62, 1.2, -.06, .55); tag(near, 420, -88, 62, 1.2, .08, .42); tag(near, 1040, -80, 62, 1.1, -.04, .4);
      tag(swing, 60, D-60, 150, 1.5, -.12, .85); tag(pews, 600, -186, 8, .8, .1, .36); tag(pews, 820, -190, 8, .8, .02, .36); tag(pews, 930, -184, 8, .8, .24, .34);
      const plinth = k.pin(.1, .69, 3.24); for (const [a, l] of [[-220, .06], [-20, -.08], [176, .1]] as const) tag(plinth, a, 0, 0, .95, l, .75); tag(feet, 26, 34, 24, .8, -.2, .8); tag(wall, W+250, -90, 60, 1.6, 0, .55);
      const paper = drawing([128, 80], label); for (const [g, s] of pastedLater) pasted(g, paper, s, [.8, .78, .74]);
      play['stopper'] = (t, where) => {
        const to = where ?? { x: .93, y: floor-.34 }, q = Math.min(1, t/.8), up = Math.sin(q*Math.PI)*.1;
        k.move(pin, { x: .234+(to.x-.234)*q, y: hero.y-.004+((where ? where.y-.32 : to.y)-hero.y+.004)*q-up }); body.rotation.z = t>=1 ? 1.4 : -q*21; hole.visible = t>0; body.visible = t<1; body.scale.setScalar(1+.7*q);
      };
    }
    const clock = (beam.mesh.material as T.ShaderMaterial).uniforms['time']!, wind = (smoke.mesh.material as T.ShaderMaterial).uniforms['time']!;
    const pose = (time: number) => { swing.rotation.z = tagged ? .02 : time === 0 ? .1 : .13*Math.sin(time*.62+.88); clock.value = wind.value = time; ember.on = tagged ? 0 : time === 0 ? 1 : .85+.15*Math.sin(time*3.7); };
    if (tagged) smoke.on = 0; // it is an exhibit now: put out, and not to swing
    pose(0);
    return { play, idle: pose };
  },
};
export default set;
