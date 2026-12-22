import { STRIKES, draw } from '~/wt/pokemon/frontend/src/table/games/pokemon/strikes';
(window as any).cost = () => {
  const c = document.createElement('canvas'); c.width = 1100; c.height = 760; document.body.append(c); const x = c.getContext('2d')!;
  const a = { x: 400, y: 400, w: 200, h: 280 }, b = { x: 700, y: 400, w: 200, h: 280 };
  return Object.entries(STRIKES).map(([n, s]) => { const t0 = performance.now(); let worst = 0; for (let i = 0; i < 34; i++) { const t1 = performance.now(); x.clearRect(0, 0, 1100, 760); draw(s, x, a, [b], 180, i / 20); x.getImageData(5, 5, 1, 1); worst = Math.max(worst, performance.now() - t1) } return [n, ((performance.now() - t0) / 34).toFixed(1), worst.toFixed(1)] }).sort((p, q) => +q[2] - +p[2]).slice(0, 14)
};
