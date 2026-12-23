// Where the first act ends, in the new look: the beaten Harrow drifts off behind her, dark and in pieces, and ahead the ring of Corrigan rises, with the lights of the city in it that are left. Three lines, and a press passes over it (asked for so, 2026-12-23).
import type { CSSProperties } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { NUMBERS } from '../content/numbers.ts';
import { Quarters } from '../client/city.tsx';
import type { Stand } from '../client/her-layer.tsx';
import { calm, under } from '../client/her-layer.tsx';
import { pace } from '../client/move/pace.ts';
import { placeOf } from '../client/pages.tsx';
import type { Props } from '../client/parts.tsx';
import { Go, Page, barOf } from '../client/parts.tsx';
import { CHART, SEAM } from '../client/words.ts';
import { url } from './art.ts';
import { fitted } from './calls/call.ts';
import { Crew } from './errands.ts';
import { whale } from './index.ts';
import { CITY_AT, paintAhead, rock } from './seam-sky.ts';

/** She goes on to the right, a little under the ring. */
const flies = (page: DesignBox): Stand => (page.form === 'phone' ? { x: 250, y: 290, w: 400 } : { x: 505, y: 676, w: 850 });
/** What is left of the ship that lay across her way: its picture, where its middle lies, how wide it is, how it is turned, and how far it turns yet. Of the plates: which of the fourteen. */
const PIECES: readonly { readonly src: string; readonly at: readonly [number, number]; readonly wide: number; readonly turn: number; readonly by: number; readonly plate?: number }[] = [
  { src: 'harrow-hull', at: [190, 330], wide: 640, turn: 13, by: -7 }, { src: 'harrow-bow', at: [560, 300], wide: 150, turn: 64, by: 24 }, { src: 'harrow-tine', at: [650, 420], wide: 96, turn: -38, by: 50 }, { src: 'harrow-tine', at: [500, 190], wide: 80, turn: 120, by: -44 },
  ...([[2, 610, 200, 44, 20], [0, 455, 420, 52, 80], [9, 700, 330, 32, -60], [5, 410, 165, 34, 10], [12, 30, 520, 60, -30], [7, 760, 250, 22, 120], [3, 330, 520, 40, 50]] as const).map(([plate, x, y, wide, turn]) => ({ src: 'harrow-plates', at: [x, y] as const, wide, turn, by: turn > 30 ? 70 : -60, plate })),
];
/** The black rocks she passes, nearest to us: where, how large, and how fast. */
const NEAR = [[1180, 930, 96, 1.4], [60, 905, 84, 2], [1500, 872, 26, 0.8]] as const;
/** So many quarters of the city come on one after the other, ms apart. */
const LIGHTS = 38;

/** It is drawn as the page lies in this window, and nothing of it is outside of that. */
function Ahead({ box }: { readonly box: DesignBox }) {
  const ref = useRef<HTMLCanvasElement>(null), { scale: k, offset } = box, x = -offset.x / k, y = -offset.y / k - 40, w = innerWidth / k, h = innerHeight / k + 40;
  useLayoutEffect(() => { const c = ref.current; if (c === null) return; const dots = k * Math.min(2, devicePixelRatio, 2600 / innerWidth); c.width = Math.round(w * dots); c.height = Math.round(h * dots); paintAhead(c, x, y, dots); }, [k, w, h, x, y]);
  return <canvas ref={ref} style={{ left: x, top: y, width: w, height: h }} />;
}
function Rock({ n }: { readonly n: number }) {
  const ref = useRef<HTMLCanvasElement>(null), [x, y, r, by] = NEAR[n]!;
  useLayoutEffect(() => { const g = ref.current?.getContext('2d'); if (g == null) return; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 3 * r, 3 * r); rock(g, 1.5 * r, 1.5 * r, r, `passes${n}`, 0.3); }, [n, r]);
  return <canvas ref={ref} width={6 * r} height={6 * r} style={{ left: x - 1.5 * r, top: y - 1.5 * r, width: 3 * r, height: 3 * r, '--by': `${-90 * by}px` } as CSSProperties} />;
}

export function CrossingPage(props: Props) {
  const { box: shown, model: { obs } } = props, page = placeOf(props, 'seam'), host = useRef<HTMLDivElement>(null), crew = useRef<Crew | null>(null), scene = fitted(shown, { her: flies }), { k, box: laid } = scene, arms = obs?.arms.length ?? 0;
  /** A press anywhere, and all of it is there. */ const [past, setPast] = useState(calm), [on, setOn] = useState(calm);
  useEffect(() => { setOn(true); const press = (): void => setPast(true); addEventListener('pointerdown', press); addEventListener('keydown', press); return () => { removeEventListener('pointerdown', press); removeEventListener('keydown', press); }; }, []);
  useEffect(() => { if (host.current === null || page === null) return; const it = (crew.current = new Crew(host.current, whale.arms, { calm: calm(), pace })); return () => { it.dispose(); crew.current = null; }; }, [page === null]);
  useEffect(() => crew.current?.lies(arms, laid, scene.inside), [arms, shown, page === null]);
  if (page === null || obs === null) return null;
  const { lights, lightsMax, containers } = obs, more = containers * NUMBERS.relights, rest = barOf(shown), lies: CSSProperties = { transform: `translate(${laid.offset.x}px, ${laid.offset.y}px) scale(${laid.scale})` };
  return (
    <Page {...props} at="seam" made="seam" bare rest={rest} stand={scene.stand} preview={false} foot={<Go k="on" will={{ blood: obs.blood + page.mends }}>{SEAM.on}</Go>}>
      {createPortal(
        <div className="lk-cross" data-past={past}>
          <div className="lk-cross-page" style={lies}>
            <div className="lk-ahead"><Ahead box={laid} />
              <Quarters s={CITY_AT.w / 1000} shown={laid.scale} far of={lightsMax} quarter={(q) => ({ 'data-lit': on && q < lights, 'data-comes': q >= lights && q < lights + more, style: { transitionDelay: past ? '0s' : `calc(${1100 + q * LIGHTS}ms * var(--pace, 1))` } })} style={{ left: CITY_AT.x - CITY_AT.w / 2, top: CITY_AT.y - CITY_AT.w * 0.287 }} />
            </div>
            {PIECES.map(({ src, at: [x, y], wide, turn, by, plate }, i) => <i key={i} className="lk-piece" style={{ left: x, top: y, '--turn': `${turn}deg`, '--by': `${by}deg` } as CSSProperties}>{plate === undefined ? <img src={url(src)} alt="" style={{ width: wide }} /> : <b style={{ width: wide, height: wide * 0.8, background: `url(${url(src)}) ${((plate % 7) / 6) * 100}% ${plate < 7 ? 0 : 100}% / 700% 200%` }} />}</i>)}
          </div>
        </div>, under().hold)}
      {createPortal(<div className="lk-cross" data-past={past}><div className="lk-cross-page lk-passes" style={lies}>{NEAR.map((_, n) => <Rock key={n} n={n} />)}</div></div>, under().front)}
      <article className="lk-seam" data-past={past} style={{ left: scene.x, top: scene.y - rest, width: laid.size.w, height: laid.size.h, scale: `${k}` } as CSSProperties}>
        <h1>{CHART.act[obs.act]}</h1>
        <p><b>{SEAM.left(lights)}</b> {SEAM.lights(containers, more)}</p>
        {page.mends > 0 && <p className="lk-mends">{SEAM.mends(page.mends)}</p>}
      </article>
      <div ref={host} className="lk-crew lk-calling" style={{ width: innerWidth, height: innerHeight, transform: `scale(${1 / shown.scale}) translate(${-shown.offset.x}px, ${-shown.offset.y}px)` }} />
    </Page>
  );
}
