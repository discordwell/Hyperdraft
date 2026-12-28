// Where an act ends, in the new look: the ship that lay across her way drifts off behind her, dark and in pieces, and ahead lies, after the first act, the plain of Corrigan's ring with the city at its end, and after the second Corrigan's shadow with the city in it. Of its lights those burn that are left. The name of the act, two short sentences beside the lights, and her blood goes up; a press shows all of it at once (asked for so, 2026-12-23).
import type { CSSProperties } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { NUMBERS } from '../content/numbers.ts';
import { Quarters } from '../client/city.tsx';
import { CITY, footOf } from './city/draw.ts';
import { calm, under } from '../client/her-layer.tsx';
import { opening, pace } from '../client/move/pace.ts';
import { placeOf } from '../client/pages.tsx';
import type { Props } from '../client/parts.tsx';
import { Go, Page, barOf, isPhone } from '../client/parts.tsx';
import { lastBoss } from '../client/say.ts';
import { CHART, SEAM } from '../client/words.ts';
import { isThere, picture, url } from './art.ts';
import { fitted } from './calls/call.ts';
import { type Painted, painted, paintings, sharper } from './corrigan.ts';
import { inked } from './dress.ts';
import { Crew } from './errands.ts';
import { whale } from './index.ts';
import { aheadOf, FLIES, paintNight, PLAIN, plainIn, SHADOWED, type View } from './seam-sky.ts';

/** The window, in the pixels of the page. */
const viewOf = ({ scale: k, offset }: DesignBox): View => ({ x: -offset.x / k, y: -offset.y / k, w: innerWidth / k, h: innerHeight / k });
/** A piece of the ship that lay across her way: its picture, where its middle lies, how wide it is, how it is turned, and how far it turns yet. Of the plates: which of the fourteen. None drifts through the act's name. */
type Piece = { readonly src: string; readonly at: readonly [x: number, y: number]; readonly wide: number; readonly turn: number; readonly by: number; readonly plate?: number };
const PLATES: readonly Piece[] = ([[2, 716, 214, 44, 20], [0, 455, 420, 52, 80], [9, 700, 330, 32, -60], [5, 670, 150, 34, 10], [12, 30, 520, 60, -30], [7, 760, 250, 22, 120], [3, 330, 520, 40, 50]] as const).map(([plate, x, y, wide, turn]) => ({ src: 'harrow-plates', at: [x, y] as const, wide, turn, by: turn > 30 ? 70 : -60, plate }));
const HARROW: readonly Piece[] = [{ src: 'harrow-hull', at: [190, 330], wide: 640, turn: 13, by: -7 }, { src: 'harrow-bow', at: [560, 300], wide: 150, turn: 64, by: 24 }, { src: 'harrow-tine', at: [650, 420], wide: 96, turn: -38, by: 50 }, { src: 'harrow-tine', at: [730, 176], wide: 80, turn: 120, by: -44 }, ...PLATES];
/** Half as large and half as far from her, for she is so small there. */
const small = (p: Piece): Piece => ({ ...p, at: [140 + 0.5 * (p.at[0] - 190), 300 + 0.5 * (p.at[1] - 330)], wide: 0.5 * p.wide });
/** By the ship; of one that has no pieces yet none are seen. */
const BEHIND: Readonly<Record<string, readonly Piece[]>> = {
  usualChannels: HARROW.map(small),
  // Half of its press has come off.
  capstan: ([['hull', 230, 340, 620, 12, -7], ['bow', 420, 190, 150, -34, 50]] as const).map(([of, x, y, wide, turn, by]) => small({ src: `capstan-${of}`, at: [x, y], wide, turn, by })),
  // Its bow half went to pieces before; this is the half that was left.
  properDistance: [{ src: 'winter-garden-broken', at: [310, 350], wide: 460, turn: 16, by: -12 }],
};
/** So many quarters of the city come on one after the other, ms apart; and when her blood goes up, ms. */
const LIGHTS = 38, HEALS = 2700;
/** Which of the city's lights burn: those that are left on the map, and those glimmer that what she carries would light. */
type Lit = Pick<Parameters<typeof Quarters>[0], 'of' | 'drawn' | 'quarter'>;
/** In ink each of the two ways is one picture, with her, the city and all that lies behind her in it: nothing is laid over it but the words (decided by the lead, 2026-12-26). */
const whole = (act: 1 | 2): string | null => (inked && isThere(`crossing-${act}-ink`) ? url(`crossing-${act}-ink`) : null);
/** Where the light comes from, in the page: the upper left. */
const SUN = [-0.66, -0.75] as const;

/** The plain of the ring, drifting off to the left as she flies on, with the city at its end. */
function Plain({ box, city }: { readonly box: DesignBox; readonly city: Lit }) {
  const at = plainIn(viewOf(box)), [x, foot] = PLAIN.city, [src, setSrc] = useState<string | null>(null);
  useEffect(() => { let gone = false; void picture(PLAIN.src).then(() => { if (!gone) setSrc(url(PLAIN.src)); }); return () => { gone = true; }; }, []);
  return (
    <div className="lk-plain" data-there={src !== null} style={{ left: at.x, top: at.y, width: PLAIN.w, height: PLAIN.h, scale: `${at.k}` }}><div>
      {src !== null && <img src={src} alt="" />}
      <Quarters {...city} s={PLAIN.wide / 1000} shown={box.scale * at.k} near="far" style={{ left: x - PLAIN.wide / 2, top: foot - footOf('far') * PLAIN.wide }} />
    </div></div>
  );
}
/** What rises after the second act is drawn as the page lies in this window, and nothing of it is outside of that. */
function Night({ box }: { readonly box: DesignBox }) {
  const ref = useRef<HTMLCanvasElement>(null), { scale: k } = box, view = viewOf(box), { x, w } = view, y = view.y - 40, h = view.h + 40;
  useLayoutEffect(() => { const c = ref.current; if (c === null) return; const dots = k * Math.min(2, devicePixelRatio, 2600 / innerWidth); c.width = Math.round(w * dots); c.height = Math.round(h * dots); let gone = false; const paint = (by: Painted | null): void => paintNight(c, x, y, dots, by); const on = (by: Painted): void => { if (gone) return; paint(by); void sharper(by)?.then(() => on(by)); }, by = painted(); if (by !== null) on(by); else { paint(null); void paintings().then(on); } return () => { gone = true; }; }, [k, w, h, x, y]);
  return <canvas ref={ref} style={{ left: x, top: y, width: w, height: h }} />;
}
/** A piece of it, dead: no light of its own, and that of the sun on what is turned to the upper left, sharp along the edge there. */
function Wreck({ src, wide, turn, plate, k }: Piece & { readonly k: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false; void picture(src).then((im) => {
      const c = ref.current; if (gone || c === null) return; const [sw, sh, sx, sy] = plate === undefined ? [im.width, im.height, 0, 0] : [im.width / 7, im.height / 2, ((plate % 7) * im.width) / 7, plate < 7 ? 0 : im.height / 2], dots = k * Math.min(2, devicePixelRatio), w = Math.round(wide * dots), h = Math.round((w * sh) / sw);
      c.width = w; c.height = h; c.style.width = `${wide}px`; c.style.height = `${(wide * sh) / sw}px`; const g = c.getContext('2d') as CanvasRenderingContext2D, put = (to: CanvasRenderingContext2D, dx = 0, dy = 0): void => to.drawImage(im, sx, sy, sw, sh, dx, dy, w, h); put(g);
      // The way to the sun, as the piece is turned.
      const a = (-turn * Math.PI) / 180, [lx, ly] = [SUN[0] * Math.cos(a) - SUN[1] * Math.sin(a), SUN[0] * Math.sin(a) + SUN[1] * Math.cos(a)], far = Math.abs(lx) * w * 0.5 + Math.abs(ly) * h * 0.5, falls = g.createLinearGradient(w / 2 + lx * far, h / 2 + ly * far, w / 2 - lx * far, h / 2 - ly * far);
      falls.addColorStop(0, 'rgba(20,7,22,.3)'); falls.addColorStop(0.34, 'rgba(16,5,19,.62)'); falls.addColorStop(1, 'rgba(13,3,16,.93)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = falls; g.fillRect(0, 0, w, h);
      const rim = Object.assign(document.createElement('canvas'), { width: w, height: h }), o = rim.getContext('2d') as CanvasRenderingContext2D, by = 2.2 * dots; put(o); o.globalCompositeOperation = 'destination-out'; put(o, -lx * by, -ly * by); o.globalCompositeOperation = 'source-atop'; o.fillStyle = 'rgb(255,222,196)'; o.fillRect(0, 0, w, h); g.globalAlpha = 0.6; g.drawImage(rim, 0, 0); g.globalAlpha = 1;
    });
    return () => { gone = true; };
  }, [src, wide, turn, plate, k]);
  return <canvas ref={ref} />;
}

export function CrossingPage(props: Props) {
  const { box: shown, model } = props, { obs, purse } = model, page = placeOf(props, 'seam'), [host, setHost] = useState<HTMLElement | null>(null), crew = useRef<Crew | null>(null), act = obs?.act === 1 ? 1 : 2, /** A phone shows the same page, as small as it is; only its words are larger there. */ phone = isPhone(shown), { form: _, ...desk } = shown, scene = fitted(desk, { her: () => FLIES[act] }), { k, box: laid } = scene, arms = obs?.arms.length ?? 0;
  /** A press anywhere, and all of it is there. */ const stands = (): boolean => calm() || opening() === 0, [past, setPast] = useState(stands), [on, setOn] = useState(stands), /** Her blood has gone up. */ [healed, setHealed] = useState(stands);
  useEffect(() => { setOn(true); const press = (): void => { setPast(true); setHealed(true); }, heals = setTimeout(() => setHealed(true), HEALS * pace()); addEventListener('pointerdown', press); addEventListener('keydown', press); return () => { clearTimeout(heals); removeEventListener('pointerdown', press); removeEventListener('keydown', press); }; }, []);
  // Her hands lie as everywhere: from one place for all pages.
  useEffect(() => { if (host === null) return; const it = (crew.current = new Crew(host, whale.arms, { calm: calm(), pace })); return () => { it.dispose(); crew.current = null; }; }, [host]);
  useEffect(() => crew.current?.lies(arms, laid, scene.inside), [host, arms, shown]);
  const mends = page?.mends ?? 0, seen = useMemo(() => (healed && mends > 0 ? { ...model, purse: { ...purse, blood: purse.blood + mends } } : model), [model, purse, healed, mends]);
  if (page === null || obs === null) return null;
  const { says: said } = aheadOf(act, viewOf(laid), phone ? 800 : 460), /* on the painted way the slip is no wider than its words, so that it covers nothing of it, and the name stands right over them */ slim = phone ? 640 : 410, x = said.x + (said.wide - slim) / 2, says = whole(act) === null ? said : { ...said, x, wide: slim, ...(act === 2 ? { name: said.y - (phone ? 88 : 80) } : {}) }, { lights, lightsMax, containers } = obs, more = containers * NUMBERS.relights, rest = barOf(shown), lies: CSSProperties = { transform: `translate(${laid.offset.x}px, ${laid.offset.y}px) scale(${laid.scale})` };
  const city: Lit = { of: lightsMax, drawn: obs.city, quarter: (q) => ({ 'data-lit': on && q < lights, 'data-comes': q >= lights && q < lights + more, style: { transitionDelay: past ? '0s' : `calc(${1100 + q * LIGHTS}ms * var(--pace, 1))` } }) };
  return (
    <Page {...props} model={seen} at="seam" made="seam" bare rest={rest} stand={scene.stand} preview={false} foot={<Go k="on">{SEAM.on}</Go>}>
      {createPortal(
        <div className="lk-cross" data-past={past} data-ends={act}>
          {whole(act) !== null ? <img className="lk-whole" src={whole(act)!} alt="" /> : <div className="lk-cross-page" style={lies}>
            {act === 1 ? <Plain box={laid} city={city} /> : <div className="lk-ahead"><Night box={laid} />
              <Quarters {...city} s={SHADOWED.w / 1000} shown={laid.scale} near="middle" style={{ left: SHADOWED.x - SHADOWED.w / 2, top: SHADOWED.y - (SHADOWED.w * CITY) / 2 }} />
            </div>}
            {(BEHIND[lastBoss(obs) ?? ''] ?? []).map((p, i) => <i key={i} className="lk-piece" style={{ left: p.at[0], top: p.at[1], '--turn': `${p.turn}deg`, '--by': `${p.by}deg` } as CSSProperties}><Wreck {...p} k={laid.scale} /></i>)}
          </div>}
        </div>, under().hold)}
      {createPortal(<div ref={setHost} className="lk-cross-hands" />, under().front)}
      {/* The light on her and on her hands in the shadow: these two are over all of her layers, or they would find nothing to fall on. Over the plain she is too small for them. */}
      {act === 2 && createPortal(['lk-sheds', 'lk-shines'].map((name) => <i key={name} className={name} style={{ transform: `${lies.transform} translate(20px, 310px)` }} />), under().front.parentElement!)}
      <article className="lk-seam" data-past={past} data-phone={phone} style={{ left: scene.x, top: scene.y - rest, width: laid.size.w, height: laid.size.h, scale: `${k}` } as CSSProperties}>
        <h1 style={says.name === undefined ? undefined : { left: says.x, top: says.name, translate: '-50% 0' }}>{CHART.act[obs.act]}</h1>
        <p style={{ left: says.x - says.wide / 2, top: says.y, width: says.wide }}><b>{SEAM.left(lights)}</b> {SEAM.lights(containers, more)}{mends > 0 && <> {SEAM.mends(mends)}</>}</p>
      </article>
      {mends > 0 && <b className="lk-mends" data-there={healed} style={{ top: -rest + barOf(shown) }}>+{mends}</b>}
    </Page>
  );
}
