// Every painted hand with its part on black, as the pages lay it over an arm (`slim.ts`): what is left over beside a forearm is seen here at once. `?as=painted`: as its picture is.
import { picture } from '../art.ts';
import { inHands, partIn, partOf } from '../parts.ts';
import { slimOf, slims } from '../slim.ts';
const as = new URLSearchParams(location.search).get('as'), all = [...new Map(inHands().map((id) => [partOf(id)!, partIn(id)!])).entries()], EACH = 300, ROW = 8;
const c = document.body.appendChild(document.createElement('canvas')), g = c.getContext('2d')!; c.width = EACH * ROW; c.height = (EACH + 20) * Math.ceil(all.length / ROW); g.font = '15px sans-serif'; g.textAlign = 'center';
for (const [i, [name, it]] of all.entries()) {
  const im = await picture(name.startsWith('arm-') ? name : `part-${name}`); await slims(it, im); const slim = new Image(); slim.src = as === 'painted' ? it.src : slimOf(it)!.src; await slim.decode();
  const s = Math.min((EACH - 14) / slim.naturalWidth, (EACH - 14) / slim.naturalHeight), x = (i % ROW) * EACH + EACH / 2, y = Math.floor(i / ROW) * (EACH + 20) + EACH / 2;
  g.strokeStyle = '#333'; g.strokeRect(x - EACH / 2, y - EACH / 2, EACH, EACH + 20); g.drawImage(slim, x - (slim.naturalWidth * s) / 2, y - (slim.naturalHeight * s) / 2, slim.naturalWidth * s, slim.naturalHeight * s); g.fillStyle = '#fff'; g.fillText(name, x, y + EACH / 2 + 12);
}
document.body.dataset.ready = '1';
