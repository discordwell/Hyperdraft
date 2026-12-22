import { STRIKES, HAUNT, acted, draw, END } from '~/wt/pokemon/frontend/src/table/games/pokemon/strikes';
(window as any).cell = (host: HTMLElement, name: string, t: number, n: number, left: boolean) => {
  const s = name === 'HAUNT' ? HAUNT : STRIKES[name];
  const W = 420, H = 250;
  host.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden;background:linear-gradient(#bfe0ee,#e9f3ee 50%,#e7cdb8 51%)`;
  const mk = (x: number, c: string) => { const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${x - 45}px;top:70px;width:90px;height:126px;border-radius:5px;background:${c};border:4px solid #c8ccd2;box-sizing:border-box`; host.append(e); return e; };
  const A = mk(left ? 110 : 310, '#7fa8c9'), B = mk(left ? 310 : 110, '#c98f7f');
  const spot = (x: number) => ({ x, y: 133, w: 90, h: 126 });
  const a = spot(left ? 110 : 310), b = spot(left ? 310 : 110);
  const an = A.animate(acted(s.body, a, s.runs && !s.over ? a : b), { duration: 1000 * END, fill: 'both' }); an.pause(); an.currentTime = t * 1000;
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.style.cssText = 'position:absolute;inset:0;z-index:50'; host.append(c);
  const all = name === 'HAUNT' ? [{ x: b.x - 40, y: 60, w: 50, h: 70 }, { x: b.x + 40, y: 60, w: 50, h: 70 }] : s.runs && !s.over && !['Super Cold','Psychic Embrace'].includes(name) ? [a] : [b];
  draw(s, c.getContext('2d')!, a, all, n, t);
  const l = document.createElement('b'); l.textContent = `${name} ${t}`; l.style.cssText = 'position:absolute;left:4px;top:2px;font:bold 13px sans-serif;z-index:60'; host.append(l);
};
(window as any).names = [...Object.keys(STRIKES), 'HAUNT'];
