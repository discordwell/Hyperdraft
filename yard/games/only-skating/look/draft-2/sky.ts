import * as T from 'three';
import { canvas } from './materials.ts';
import { random } from './palette.ts';

// A very distant cyclorama, painted in angular coordinates. The roof and the
// gun cloud share one turbulent field. Everything closer is built in world.ts.
export function horizon(front: boolean, inside: boolean, home: boolean, intro = false) {
  const r = random(front ? 183 : 477), c = canvas(4096, 1024);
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
  haze(0, 435, '#2d3640', '#343c44', '#483b43', '#cd487e', '#f95c98', '#ffadce', '#b3bdc4');
  haze(435, 210, '#bcc7cf', '#929da6', '#768696');
  for (let i = 0; i<20; i++) mist(r()*2140-1070, 264+r()*93, 160+r()*290, 70+r()*91, '#fa82b948');
  const field = canvas(2048, 512);
  for (let n = 8; n <= 2048; n *= 2) {
    const a = canvas(n, n/2), b = a.createImageData(n, n/2);
    for (let i = 0; i<b.data.length; i += 4) {
      const f = r()*255; b.data.set([f, f, f, 255], i);
    }
    a.putImageData(b, 0, 0); field.globalAlpha = n<64 ? .73 : n<256 ? .38 : .12;
    field.drawImage(a.canvas, 0, 0, 2048, 512);
  }
  const smoke = field.getImageData(0, 0, 2048, 512);
  for (let i = 0; i<smoke.data.length; i += 4) {
    const y = (i>>13)/512, f = smoke.data[i]!/255;
    const t = Math.max(0, Math.min(1, 1.7*f+(.36-y)*2.22-.53));
    const underside = Math.max(0, 1-Math.abs(t-.3)*2.5);
    smoke.data.set([37+34*f+98*underside, 44+29*f+6*underside, 52+33*f+37*underside, 246*t], i);
  }
  field.putImageData(smoke, 0, 0);
  c.drawImage(field.canvas, -1280, 0, 2560, 640);
  if (!inside) {
    mist(-69, 301, 462, 115, '#ffe5ed62');
    mist(525, 337, 194, 172, '#ff9ec56f');
    for (const x of [-544, -282, 233, 497, 688]) {
      mist(x, 326, 91, 85, '#ff659dbe');
      mist(x, 321, 34, 51, '#fff7ede6');
      mist(x, 321, 116, 3, '#ffcfdeed');
    }
    for (let i = 0; i<14; i++) {
      const x = r()*1940-970;
      for (let j = 0; j<22; j++) mist(x+j*4, 409-j*8, 15+j*4, 34+j*2, '#232c3532');
    }
  }
  if (inside) {
    // A tear into the same war sky. The split runs between the ribs.
    c.save(); c.beginPath(); c.rect(-1280, 0, 2560, 640);
    const tear = [-346, 0, -352, 27, -328, 45, -339, 94, -290, 116, -295, 147, -265, 143, -252, 182, -201, 154, -182, 190, -136, 211, -160, 163, -98, 120, -133, 131, -87, 66, -72, 0];
    for (let i = 0; i<tear.length; i += 2) c.lineTo(tear[i]!, tear[i+1]!);
    c.closePath(); c.clip('evenodd');
    haze(0, 560, '#608cb1', '#87b6d3', '#ced6d5', '#c2c9c8', '#7e93a2');
    for (let i = 0; i<61; i++) mist(r()*2060-1030, r()*335, r()*183+75, r()*66+17, '#fffde24d');
    c.globalAlpha = .37;
    c.drawImage(field.canvas, -1280, 0, 2560, 640); c.globalAlpha = 1;
    for (let i = 0; i<3800; i++) {
      const x = r()*2080-1040, y = r()*400;
      rect(x, y, 1+r()**6*7, 1+r()**7*7, r()<.7 ? '#fbf5dc52' : '#24354449');
    }
    c.restore();
    c.save(); c.beginPath();
    for (let i = 0; i<tear.length; i += 2) c.lineTo(tear[i]!, tear[i+1]!);
    c.clip(); haze(0, 223, '#46334b', '#c25689', '#ffafd1'); c.globalAlpha = .5;
    c.drawImage(field.canvas, -740, -49, 1400, 329); c.restore();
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
    const ink = (inside ? ['#738595', '#556379', '#424f66'] : ['#725663', '#545560', '#353f49'])[layer]!;
    for (let i = 0; i<210; i++) {
      const x = r()*2480-1240, y = 443+layer*30+r()*46;
      const h = 25+r()**3*(front ? 102 : inside ? 117 : 193)+layer*9, w = 9+r()*56;
      rect(x, y-h*.4, w, 210, ink);
      if (!front && !inside) spire(x, y-h, w*.72, h, ink);
      else {
        rect(x, y-h, w*.3, h, ink);
        rect(x-w*.05, y-h, w*.4, 3, ink);
        if (front && i%9 === 0) {
          for (let j = 0; j<14; j++) mist(x+j*5, y-h-j*9, 19+j*5, 42+j*3, '#30353c31');
        }
      }
    }
    haze(335, 242, '#98b5d000', inside ? '#afc5d18a' : '#a5bdc958', '#8ca8be9e');
    if (!inside && !front) {
      beam(-576+layer*480, 372+12*layer, -241+layer*175);
      if (layer === 2) beam(-144, 422, 325);
    }
  }
  if (front) {
    for (const [x, y] of [[-575, 132], [-171, 202], [90, 114], [141, 161], [491, 233], [750, 202]] as const) {
      for (let i = 0; i<31; i++) mist(x-i*.73+Math.sin(i*.31)*3, y-i*3, 3+i*.39, 11, '#d1d8e524');
      mist(x, y, 99, 107, '#f6fbff94'); mist(x, y, 22, 32, '#f9ffffeb'); mist(x, y, 145, 3, '#edfdff77');
      rect(x-2, y-4, 4, 8, '#ffffff');
    }
  }
  if (intro) {
    mist(-283, 131, 277, 137, '#ed4d92cf');
    mist(-244, 145, 135, 97, '#ffb5d8ff');
    mist(226, 273, 355, 117, '#ff70bb83');
    beam(-692, 424, -327);
    beam(541, 349, -226);
    beam(-151, 379, 303);
  }
  if (home) haze(0, 350, '#17222fa1', '#20263659', '#37243408');
  haze(377, 263, '#8fabc200', '#849dbd6e', '#8397ae');
  const sky = new T.CanvasTexture(c.canvas);
  return sky;
}
