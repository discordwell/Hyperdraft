import * as T from 'three';
import { canvas } from './materials.ts';
import { random } from './palette.ts';

/**
 * The sky painted last, but for the haze over it that a place has of its own: an act has one sky over all its fights, and
 * the title's is the first act's, so neither a run's first fight nor the next one paints it again.
 */
let kept: { readonly key: string; readonly sky: HTMLCanvasElement } | null = null;

// A very distant cyclorama, painted in angular coordinates. Everything closer
// is built in world.ts.
export function horizon(front: boolean, inside: boolean, home: boolean, intro = false, beyond = false, calm = false) {
  // The museum's sealed vault has one immaculate paint colour between
  // every rib. The same blue is reflected in the water below.
  if (inside) {
    const noon = canvas(2, 2);
    noon.fillStyle = beyond ? '#374160' : '#424b6b';
    noon.fillRect(0, 0, 2, 2);
    return new T.CanvasTexture(noon.canvas);
  }
  const r = random(front ? 183 : 477), c = canvas(4096, 1024);
  const key = [front, front && calm, intro].join(), known = beyond || kept?.key !== key ? null : kept.sky;
  if (known !== null) c.drawImage(known, 0, 0);
  c.scale(1.6, 1.6); c.translate(1280, 0);
  function rect(x: number, y: number, w: number, h: number, ink: string | CanvasGradient) {
    c.fillStyle = ink; c.fillRect(x, y, w, h);
  }
  function haze(y: number, h: number, ...inks: string[]) {
    const g = c.createLinearGradient(0, y, 0, y+h);
    inks.forEach((ink, i) => g.addColorStop(i/(inks.length-1), ink)); rect(-1280, y, 2560, h, g);
  }
  function poly(a: number[], ink: string | CanvasGradient) {
    c.beginPath();
    for (let i = 0; i<a.length; i += 2) c.lineTo(a[i]!, a[i+1]!);
    c.closePath(); c.fillStyle = ink; c.fill();
  }
  function mist(x: number, y: number, w: number, h: number, ink: string) {
    c.save(); c.translate(x, y); c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, ink); g.addColorStop(1, ink.slice(0, 7)+'00');
    rect(-1, -1, 2, 2, g); c.restore();
  }
  function beam(x: number, y: number, to: number) {
    const g = c.createLinearGradient(x, y, to, -40);
    g.addColorStop(0, '#efffffbb'); g.addColorStop(.23, '#d3ebff96'); g.addColorStop(1, '#b1d6ff00');
    c.save(); c.globalCompositeOperation = 'screen';
    poly([x-4, y, to-51, -40, to+51, -40, x+4, y], g);
    mist(x, y, 72, 86, '#effaffcc'); c.restore();
  }
  function sky() {
    if(front) {
      if(beyond) haze(0,435,'#090c18','#14192d','#24305a','#41516a','#919ba8','#dddddf','#606e80');
      else haze(0,435,'#0b1121','#161f3a','#323d56','#667483','#b6c2cc','#8392a1','#697889');
    } else if(beyond) haze(0,435,'#090c14','#161828','#1c1b2a','#2f1f30','#4d253f','#ee4c9c','#5e576a');
    else haze(0,435,'#141923','#251d2b','#5b3048','#bd386e','#fa589d','#ffadce','#929cac');
    haze(435, 210, '#748696', '#475361', '#303a48');
    for (let i = 0; i<(beyond?4:20); i++) mist(r()*2140-1070, (beyond?317:224)+r()*94, 160+r()*290, 70+r()*91, front?'#c5d6e536':'#fa82b948');
    const field = canvas(2048, 512, true);
    for (let n = 8; n <= 2048; n *= 2) {
      const a = canvas(n, n/2, true), b = a.createImageData(n, n/2);
      for (let i = 0; i<b.data.length; i += 4) {
        const f = r()*255; b.data.set([f, f, f, 255], i);
      }
      a.putImageData(b, 0, 0); field.globalAlpha = n<64 ? .73 : n<256 ? .38 : .12;
      field.drawImage(a.canvas, 0, 0, 2048, 512);
    }
    const smoke = field.getImageData(0, 0, 2048, 512);
    for (let i = 0; i<smoke.data.length; i += 4) {
      const y = (i>>13)/512, f = smoke.data[i]!/255;
      const t = Math.max(0, Math.min(1, 1.7*f+((beyond?.464:.31)-y)*2.22-.53));
      const underside = Math.max(0, 1-Math.abs(t-.3)*2.5);
      smoke.data.set(front?
        [12+22*f+65*underside,15+24*f+66*underside,29+44*f+78*underside,246*t]:
        [14+26*f+124*underside, 18+24*f+8*underside, 27+32*f+56*underside, 246*t], i);
    }
    field.putImageData(smoke, 0, 0);
    c.drawImage(field.canvas, -1280, 0, 2560, 640);
    if(!front && !beyond) mist(-69, 301, 462, 115, '#ffe5ed62');
    if(!front && !beyond) mist(525, 337, 194, 172, '#ff9ec56f');
    for (const x of [-544, -282, 233, 497, 688]) {
      mist(x, 326, 91, 85, front?'#dcebffbe':'#ff659dbe');
      mist(x, 321, 34, 51, front?'#fffffffa':'#fff7ede6');
      mist(x, 321, 116, 3, front?'#f3ffffed':'#ffcfdeed');
    }
    for (let i = 0; i<14; i++) {
      const x = r()*1940-970;
      for (let j = 0; j<22; j++) mist(x+j*4, 409-j*8, 15+j*4, 34+j*2, `#232c35${Math.round(50*(1-j/22)).toString(16).padStart(2,'0')}`);
    }
    // Arcing tracer runs and hot fragments seen through gaps in the smoke.
    if((front && !calm) || beyond || intro) {
      for(let i=0;i<(beyond?24:8);i++) {
        const x=r()*1890-945,y=r()*215+43,d=(i%3?1:-1)*(77+r()*352);
        const a=c.createLinearGradient(x,y,x+d,y);
        a.addColorStop(0,front?'#c1cde900':'#fa93b400'); a.addColorStop(.88,front?'#cfebffa6':'#ff91b5a6'); a.addColorStop(1,front?'#ffffff':'#fff4c8');
        c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+d*.6,y-64,x+d,y-36);
        c.strokeStyle=a; c.lineWidth=i%3===1?1.85:.94; c.stroke();
        mist(x+d,y-36,13,5,front?'#ecffffcf':'#ffce9ccf');
      }
    }
    if(beyond){
      for(let i=0;i<19;i++){
        const x=978-r()*1956, y=345-r()*57;
        mist(x,y,127,61,front?'#c4ddff56':'#ff408151'); mist(x,y,27,24,front?'#effaffff':'#ff94c8ff');
        mist(x,y,117,2,front?'#ffffffdf':'#ffefd3df');
      }
      for(let i=0;i<68;i++){
        const x=r()*2000-1000,y=r()*329,d=r()**4*76;
        for(let j=0;j<9;j++) mist(x+.49*d*j/9,y-d*j/9,2+j*.87,3+j*1.5,'#10101a5f');
        poly([x-1,y-2,x+1,y+1,x+d*.31,y-.7*d], front?'#c3d1ee9c':'#ff76ad9c');
        mist(x,y,7,8,front?'#e9ffffb5':'#fff3b2b5');
      }
    }
    function spire(x: number, y: number, w: number, h: number, ink: string) {
      rect(x-w*.37, y+h*.42, w*.74, h*.66, ink);
      poly([x-w*.42, y+h*.44, x, y, x+w*.42, y+h*.44], ink);
      rect(x-w*.5, y+h*.44, w, h*.023, ink);
      for (const s of [-1, 1]) {
        rect(x+w*s*.41-w*.061, y+h*.35, w*.122, h*.71, ink);
        rect(x+w*s*.41-w*.014, y+h*.26, w*.028, h*.1, ink);
      }
      for (let i = 0; i<8; i++) {
        const t = r();
        rect(x+w*(r()-.5)*.6, y+h*(.5+t*.44), w*.041, 1+r()*7, r()<.4 ? '#ffcf8499' : '#231d3447');
      }
    }
    for (let layer = 0; layer<3; layer++) {
      const ink = [front?'#566171':'#725663', '#545560', '#353f49'][layer]!;
      for (let i = 0; i<210; i++) {
        const x = r()*2480-1240, y = 443+layer*30+r()*46;
        const h = 25+r()**3*(front ? 102 : 193)+layer*9, w = 9+r()*56;
        rect(x, y-h*.4, w, 210, ink);
        if (!front) spire(x, y-h, w*.72, h, ink);
        else {
          rect(x, y-h, w*.3, h, ink);
          rect(x-w*.05, y-h, w*.4, 3, ink);
          if (front && i%9 === 0) {
            for (let j = 0; j<14; j++) mist(x+j*5, y-h-j*9, 19+j*5, 42+j*3, '#30353c31');
          }
        }
      }
      haze(335, 242, '#98b5d000', '#a5bdc94a', '#8ca8be9e');
      if (!front) {
        beam(-576+layer*480, 372+12*layer, -241+layer*175);
        if (layer === 2) beam(-144, 422, 325);
      }
    }
    if (front) {
      if(!beyond) haze(0,415,'#05091778','#0e142066','#11243942');
      if (!calm) beam(-346,202,42);
      for (const [x, y] of [[-575, 132], [-171, 202], [90, 114], [141, 161], [491, 233], [750, 202]] as const) if (!calm) {
        for (let i = 0; i<31; i++) mist(x-i*.73+Math.sin(i*.31)*3, y-i*3, 3+i*.39, 11, '#d1d8e524');
        mist(x, y, 99, 107, '#f6fbff94'); mist(x, y, 22, 32, '#f9ffffeb'); mist(x, y, 145, 3, '#edfdff77');
        rect(x-2, y-4, 4, 8, '#ffffff');
      }
    }
    if (intro) {
      mist(-283, 159, 277, 137, '#ed4d92cf');
      mist(-207, 199, 165, 112, '#ffb5d8ff');
      mist(226, 273, 355, 117, '#ff70bb83');
      beam(-692, 424, -327);
      beam(541, 349, -226);
      beam(-151, 379, 303);
    }
  }
  if (known === null) sky();
  if (known === null && !beyond) {
    const copy = canvas(4096, 1024);
    copy.drawImage(c.canvas, 0, 0);
    kept = { key, sky: copy.canvas };
  }
  if (home) haze(0, 350, '#17222fa1', '#20263659', '#37243408');
  haze(377, 263, '#3e465600', '#394253aa', '#343943');
  if(beyond) haze(0,402,'#09091985','#14102351','#24132105');
  if(beyond) {
    mist(0,306,1191,30,front?'#ddeaff85':'#fd33868a');
    for(let i=0;i<11;i++) mist(r()*1957-984,308+r()*12,111,7,front?'#efffff91':'#ff98be91');
  }
  return new T.CanvasTexture(c.canvas);
}
