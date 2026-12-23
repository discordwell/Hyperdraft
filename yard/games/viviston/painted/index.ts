// A trial body behind the seam, painted: it shows that another body can stand there and be fought with, and says nothing of how she will look. `?her=painted` puts it on; nobody else fetches a line or a picture of it.
import type { Her, HerBody, Told } from '../client/ship.ts';
import type { Arms } from '../client/fight/arms-types.ts';
import type { Hulls } from '../client/fight/hulls-types.ts';
import { makeArms } from '../client/fight/arms.ts';
import { TABLE } from './table.ts';

export const wanted = new URLSearchParams(globalThis.location?.search ?? '').get('her') === 'painted';

export const painted: HerBody = {
  high: TABLE.tall,
  grasps: true,
  rise: () => 0,
  make(host, how) {
    let it: Her | null = null;
    const made = import('./her.ts').then(async (m) => (it = await m.makeHer(host, how)));
    return {
      coming: () => it === null || it.coming(), place: (id) => it?.place(id) ?? null, under: (x) => it?.under(x) ?? null, pick: (x, y) => it?.pick(x, y) ?? null, paint: (box) => it?.paint(box) ?? null, canvas: () => it?.canvas() ?? null,
      tell: async (what: Told) => { await (await made).tell(what); },
    };
  },
  arms(host) {
    // The shields are nobody's body: they are drawn as before, over the arms.
    const behind = canvas(), front = canvas(); /* what lies behind a held thing lies behind all things of the fight */ host.prepend(behind); host.append(front);
    const shields = makeArms(host); let it: Arms | null = null, size: Parameters<Arms['size']> | null = null, last: Parameters<Arms['draw']> | null = null, gone = false;
    void import('./arms.ts').then(async (m) => { it = await m.armsOn(behind, front); if (gone) return; if (size !== null) it.size(...size); /* a page that stands still asks only once */ if (last !== null) it.draw(...last); }, (e: unknown) => console.warn('her painted arms did not come', e));
    return {
      draw(arms, now, calm, over) { last = [arms, now, calm, over]; it?.draw(arms, now, calm); shields.draw([], now, calm, over); },
      size(...all) { size = all; it?.size(...all); shields.size(...all); },
      dispose() { gone = true; behind.remove(); front.remove(); shields.dispose(); },
    };
  },
};
/** One over the other wherever they are put: only the fight's own page lays its canvases so. */
const canvas = (): HTMLCanvasElement => { const c = Object.assign(document.createElement('canvas'), { className: 'hff-painted' }); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; return c; };

/** The ships of one kind are drawn as the painted one; the others, and all that is no picture, as before. */
export function withRaider(host: HTMLElement, hulls: Hulls): Hulls {
  const over = canvas(); host.append(over); let it: Hulls | null = null, size: Parameters<Hulls['size']> | null = null, last: Parameters<Hulls['draw']> | null = null;
  void import('./raiders.ts').then(async (m) => { it = await m.raidersOn(over, hulls); if (size !== null) it.size(...size); if (last !== null) it.draw(...last); }, (e: unknown) => console.warn('the painted ship did not come', e));
  const now = (): Hulls => it ?? hulls;
  return {
    draw: (...a) => { last = a; now().draw(...a); }, falls: (...a) => now().falls?.(...a), breaks: (...a) => now().breaks(...a), struck: (...a) => now().struck?.(...a) ?? false, shields: () => now().shields?.() ?? [], gun: (id) => now().gun(id), there: (kind) => now().there?.(kind) ?? true,
    size(...a) { size = a; now().size(...a); }, dispose() { over.remove(); hulls.dispose(); },
  };
}
