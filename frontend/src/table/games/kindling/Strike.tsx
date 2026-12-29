/** The painted strikes. One large thing goes at the enemy, as large as the blow is hard, a few small ones after it; and what it is made of says what it does where it
 * lands: fire bursts, rain breaks, a wheel bites and springs back in sparks, leaves scatter, a crescent cuts and shivers, claws tear and stay for a blink. What one of
 * the vast throws only flies: what it does there is `Giant`, one painting and nothing beside it. */
import type { CSSProperties } from 'react';
import type { Sprite, Thrown } from './blows';
import { painted, strikesAs, type giantOf, type Kind } from './strikes';
import { Sparks, jitter, px, type Point } from './Throw';

/** So far along it, from its tail to its head, is what touches first. */
const HEAD: Record<Kind, number> = { ember: 0.86, drop: 0.78, leaf: 0.7, gear: 0.5, claws: 0.5, moon: 0.9, puff: 0.6, root: 0.5, scythe: 0.5, blade: 0.5, sun: 0.5, ring: 0.5, web: 0.6, wave: 0.6, jaw: 0.5, thorn: 0.96, petal: 0.9, star: 0.76, note: 0.6, bolt: 0.92, confetti: 0.6, mask: 0.5 };
/** How large it is against the others. */
const LARGE: Record<Kind, number> = { ember: 1.12, drop: 1, leaf: 1, gear: 0.8, claws: 1.3, moon: 0.9, puff: 1, root: 0.95, scythe: 1.7, blade: 1.5, sun: 0.85, ring: 0.95, web: 1.15, wave: 1.7, jaw: 1.1, thorn: 1.1, petal: 1.1, star: 1.15, note: 0.9, bolt: 1, confetti: 1.1, mask: 1.05 };
const FLASH: Record<Kind, string> = { ember: '#ff9a3c', drop: '#7fc4ff', leaf: '#e6d36a', gear: '#ffc257', claws: '#ff6a4d', moon: '#b98cff', puff: '#a98be0', root: '#e9c88a', scythe: '#b8f06a', blade: '#ffe9a8', sun: '#ffcf5a', ring: '#ffb070', web: '#eef1f6', wave: '#7fc4ff', jaw: '#e8f0a0', thorn: '#e9c88a', petal: '#f7b8cf', star: '#fff0b8', note: '#ff9a7a', bolt: '#b9b0ff', confetti: '#ffd75c', mask: '#c9a2ff' };
const SPARK: Partial<Record<Kind, readonly string[]>> = { ember: ['#fff3b0', '#ffb347', '#ff6b2c'], gear: ['#fffbe0', '#ffd23a', '#ff9a3c'], moon: ['#fdf4ff', '#c9a2ff', '#8a5cf0'], scythe: ['#f6ffe0', '#b8f06a', '#6fbf3a'], blade: ['#fffdf0', '#ffd75c', '#ffb347'], sun: ['#fff3b0', '#ffb347', '#ff6b2c'], star: ['#fffdf0', '#ffe28a', '#c9a2ff'], bolt: ['#fff', '#cfc6ff', '#7f8cff'] };

/** `wide`: of the great one, from a blow of 1 to one of 7 and more. */
const wideOf = (f: number, unit: number) => (112 + 196 * f) * unit;
/** The angle of a way, for a picture that looks to the right and is turned round when it goes to the left. */
const slant = (dx: number, dy: number, d: number) => (Math.atan2(dy, Math.abs(dx)) * 180 * d) / Math.PI;

function One({ kind, of, tint, w, act, style, ms, delay }: { kind: Kind; of: Sprite; tint?: string; w: number; act: string; style: Record<string, string | number>; ms: number; delay: number }) {
  return (
    <span className="kin-strike" data-act={act} style={{ width: px(w), '--head': `${HEAD[kind] * 100}%`, ...style, animationDuration: `${ms.toFixed(0)}ms`, animationDelay: `${delay.toFixed(0)}ms` } as CSSProperties}>
      <img src={painted(of)} alt="" decoding="sync" style={tint ? { filter: tint } : undefined} />
    </span>
  );
}

/** From here to there in an arc: where it is and how it lies at its beginning, in the middle and as it lands. */
function way(from: { x: number; y: number }, to: { x: number; y: number }, up: number, d: number) {
  const [dx, dy] = [to.x - from.x, to.y - from.y], mid = { x: from.x + dx * 0.55, y: from.y + dy * 0.5 - up };
  return {
    '--x0': px(from.x), '--y0': px(from.y), '--xm': px(mid.x), '--ym': px(mid.y), '--x1': px(to.x), '--y1': px(to.y), '--d': d,
    '--r0': `${slant(mid.x - from.x, mid.y - from.y - up * 0.6, d).toFixed(1)}deg`, '--rm': `${slant(dx, dy, d).toFixed(1)}deg`, '--r1': `${slant(to.x - mid.x, to.y - mid.y + up * 0.6, d).toFixed(1)}deg`,
  };
}

export function Strike({ t, from, to, unit, d, lands, f, hit, only }: { t: Thrown; from: Point; to: Point; unit: number; d: number; lands: number; f: number; /** Where it goes in. */ hit: { x: number; y: number }; /** It only flies there. */ only?: boolean }) {
  const { kind, tint } = strikesAs(t.sprite, t.colour), w = wideOf(f, unit) * LARGE[kind], of = t.sprite;
  const takes = Math.max(200, lands * 0.62), few = Math.round(1 + 4 * f);
  const small = (n: number, draw: (i: number, r: (k: number) => number) => React.ReactNode) => Array.from({ length: n }, (_, i) => draw(i, (k) => jitter(i, k)));
  if (only && (kind === 'claws' || kind === 'ring')) return null;
  if (kind === 'blade') { // a cut across, the second one the other way
    return <>
      {small(Math.min(2, t.n ?? 1), (i) => <One key={i} kind={kind} of={of} tint={tint} w={w} act="slashes" ms={380} delay={lands - 60 + i * 130} style={{ '--x1': px(hit.x), '--y1': px(hit.y), '--d': i ? -d : d }} />)}
      <Flash at={hit} w={w * 0.6} colour={FLASH.blade} delay={lands - 10} />
      <Sparks x={hit.x} y={hit.y} w={w * 0.4} h={w * 0.5} n={Math.round(6 + 12 * f)} size={(8 + 6 * f) * unit} colours={SPARK.blade!} delay={lands - 10} over={70} />
    </>;
  }
  if (kind === 'jaw') { // two halves that shut on it, and hold it for a blink
    return <>
      {small(2, (i) => <One key={i} kind={kind} of={of} tint={tint} w={w} act="bites" ms={lands * 0.45 + 330} delay={lands * 0.55} style={{ '--x1': px(hit.x), '--y1': px(hit.y), '--d': d, '--v': i ? -1 : 1, '--gape': px(w * 0.62) }} />)}
      <Flash at={hit} w={w * 0.6} colour={FLASH.jaw} delay={lands - 10} />
    </>;
  }
  if (kind === 'ring') { // a cry: it comes over in rings, each wider than the one before
    const n = t.n && t.n > 1 ? t.n : 1;
    return <>
      {small(n, (i) => <One key={i} kind={kind} of={of} tint={tint} w={w * (0.8 + i * 0.22)} act="rings" ms={lands * 0.6 + 330} delay={lands * 0.4 + i * 95} style={{ '--x0': px(from.x), '--y0': px(from.y), '--x1': px(hit.x), '--y1': px(hit.y), '--d': d }} />)}
      <Flash at={hit} w={w * 0.7} colour={(tint && t.colour) || FLASH.ring} delay={lands - 10} />
    </>;
  }
  if (kind === 'bolt') { // from its hand to where it goes in, and again
    const dx = hit.x - from.x, dy = hit.y - from.y, long = Math.hypot(dx, dy) / HEAD.bolt, turn = (Math.atan2(dy, dx) * 180) / Math.PI;
    return <>
      {small(t.n ?? 1, (i) => <One key={i} kind={kind} of={of} tint={tint} w={long} act="jolts" ms={300} delay={lands - 60 + i * 80} style={{ '--x0': px(from.x), '--y0': px(from.y), '--r0': `${turn.toFixed(1)}deg`, '--v': i % 2 ? -0.8 : 1 }} />)}
      <Flash at={hit} w={w * 0.9} colour={(tint && t.colour) || FLASH.bolt} delay={lands - 20} />
      <Sparks x={hit.x} y={hit.y} w={w * 0.5} h={w * 0.6} n={Math.round(8 + 12 * f)} size={(8 + 6 * f) * unit} colours={tint ? SPARK.sun! : SPARK.bolt!} delay={lands - 10} over={70} />
    </>;
  }
  if (kind === 'confetti' && t.act === 'burst') { // out of it, up and to both sides
    return <>{small(3, (i, r) => { const a = (-90 + (i - 1) * 62 * d) * (Math.PI / 180), far = w * 0.75; return <One key={i} kind={kind} of={of} w={w * (0.75 + r(1) * 0.3)} act="showers" ms={820} delay={lands + i * 30} style={{ '--x0': px(hit.x), '--y0': px(hit.y), '--x1': px(hit.x + Math.cos(a) * far), '--y1': px(hit.y + Math.sin(a) * far), '--d': i === 2 ? -d : d, '--drop': px(w * 0.9) }} />; })}</>;
  }
  if (t.act === 'burst') { // many small ones out of whom it hits
    const n = t.n ?? 5;
    return <>{small(n, (i, r) => { const a = ((i + r(4) * 0.8) / n) * Math.PI * 2, far = to.h * (0.34 + r(5) * 0.16) + 46 * unit, [x, y] = [Math.cos(a) * far, Math.sin(a) * far], s = x < 0 ? -1 : 1; return <One key={i} kind={kind} of={of} tint={tint} w={(t.size ?? 40) * 1.9 * unit * (0.8 + (r(3) + 0.5) * 0.5)} act="bursts" ms={520} delay={lands - 10} style={{ '--x0': px(hit.x), '--y0': px(hit.y), '--x1': px(hit.x + x), '--y1': px(hit.y + y), '--r1': `${slant(x, y, s).toFixed(0)}deg`, '--d': s }} />; })}</>;
  }
  if (kind === 'mask') return <><One kind={kind} of={of} w={w} act="clings" ms={640} delay={lands - 30} style={{ '--x1': px(hit.x), '--y1': px(hit.y), '--d': d }} /><Flash at={hit} w={w * 0.9} colour={FLASH.mask} delay={lands - 14} /></>;
  if (kind === 'web' && t.act !== 'fly') return <One kind={kind} of={of} w={w * 1.1} act="clings" ms={620} delay={lands - 20} style={{ '--x1': px(to.x), '--y1': px(to.y), '--d': d }} />; // it lies over them and slips off
  if (kind === 'web') return <One kind={kind} of={of} w={w} act="flies" ms={takes} delay={lands - takes} style={way(from, hit, 0, d)} />;
  if (kind === 'wave') { // over the table, its foot on the cloth
    return <One kind={kind} of={of} w={w} act="rolls" ms={lands * 0.72 + (only ? 50 : 320)} delay={lands * 0.28} style={{ '--x0': px(from.x + d * from.w * 0.1), '--x1': px(to.x + d * to.w * 0.1), '--y1': px(to.y + to.h * 0.58), '--d': d }} />;
  }
  if (kind === 'scythe') { // round whom it reaps, the blade before its light
    return <>
      <One kind={kind} of={of} w={w} act="swings" ms={lands * 0.62 + (only ? 60 : 240)} delay={lands * 0.38} style={{ '--x1': px(to.x), '--y1': px(to.y + to.h * 0.12), '--d': d }} />
      {!only && <Flash at={hit} w={w * 0.6} colour={FLASH[kind]} delay={lands - 14} />}
      {!only && <Sparks x={hit.x} y={hit.y} w={w * 0.4} h={w * 0.5} n={Math.round(6 + 12 * f)} size={(8 + 6 * f) * unit} colours={SPARK[kind]!} delay={lands - 10} over={70} />}
    </>;
  }
  if (kind === 'claws') {
    const n = t.n && t.n > 1 ? 2 : 1; // the second one the other way
    return <>
      {small(n, (i) => <One key={i} kind={kind} of={of} tint={tint} w={w} act="tears" ms={430} delay={lands - 60 + i * 120} style={{ '--x1': px(hit.x), '--y1': px(hit.y + i * 16 * unit), '--d': i ? -d : d }} />)}
      <Flash at={hit} w={w * 0.8} colour={FLASH.claws} delay={lands - 10} />
    </>;
  }
  if (t.act === 'back') { // drunk out of whom it struck, and home
    return <>{small(2 + Math.round(3 * f), (i, r) => {
      const start = { x: to.x + r(1) * to.w * 0.3, y: to.y + r(2) * to.h * 0.3 };
      return <One key={i} kind={kind} of={of} tint={tint} w={w * (0.34 + (r(3) + 0.5) * 0.16)} act="flies" ms={300} delay={lands + (only ? 260 : -30) + i * 46} style={way(start, from, (40 + r(4) * 40) * unit, -d)} />;
    })}</>;
  }
  if (t.act === 'rise' && kind === 'root') { // out of the cloth at its feet, and they hold it until the blow lands
    return <>{small(3 + Math.round(2 * f), (i, r) => {
      const from = lands * 0.3 + i * 34, side = i % 2 ? 1 : -1;
      return <One key={i} kind={kind} of={of} w={w * (0.62 + (r(1) + 0.5) * 0.3)} act="grows" ms={(only ? lands + 40 : lands + 420) - from} delay={from} style={{ '--x1': px(to.x + side * to.w * (0.12 + 0.2 * i * 0.5)), '--y1': px(to.y + to.h * 0.56), '--r1': `${(side * (6 + (r(2) + 0.5) * 14)).toFixed(0)}deg`, '--d': side }} />;
    })}</>;
  }
  if (t.act === 'rise') { // flames out of the cloth round it; before a giant's blow they are gone as it lands
    if (only) return <>{small(2 + few, (i, r) => (
      <One key={i} kind={kind} of={of} tint={tint} w={w * (0.5 + (r(1) + 0.5) * 0.3)} act="rises" ms={lands * 0.7} delay={lands * 0.28 + i * 22} style={{ '--x1': px(to.x + r(2) * to.w * 0.95), '--y0': px(to.y + to.h * 0.62), '--y1': px(to.y + to.h * (0.2 - (r(3) + 0.5) * 0.3)), '--r1': `${(r(4) * 24).toFixed(0)}deg` }} />
    ))}</>;
    return <>{small(3 + few, (i, r) => (
      <One key={i} kind={kind} of={of} tint={tint} w={w * (0.6 + (r(1) + 0.5) * 0.35)} act="rises" ms={420} delay={lands * 0.6 + i * 34} style={{ '--x1': px(to.x + r(2) * to.w * 0.95), '--y0': px(to.y + to.h * 0.62), '--y1': px(to.y - to.h * (0.05 + (r(3) + 0.5) * 0.35)), '--r1': `${(r(4) * 24).toFixed(0)}deg` }} />
    ))}</>;
  }
  const falls = t.act === 'fall', first = (sideways: number): Point => (falls ? { ...from, x: hit.x - d * (90 + sideways) * unit, y: to.y - to.h * 1.35 } : { ...from, y: from.y + sideways * unit });
  const spins = kind === 'gear' || kind === 'sun' ? { '--r0': `${-150 * d}deg`, '--rm': `${-50 * d}deg`, '--r1': `${20 * d}deg` } : {};
  return <>
    {small(few, (i, r) => { // after it, and each a little beside it
      const at = { x: hit.x + r(1) * to.w * (falls ? 0.9 : 0.5), y: hit.y + r(2) * to.h * 0.5 };
      return <One key={`s${i}`} kind={kind} of={of} tint={tint} w={w * (0.3 + (r(3) + 0.5) * 0.22)} act="flies" ms={takes} delay={lands - takes + 34 + i * 26} style={{ ...way(first(r(4) * 120), at, falls ? 0 : (t.arc ?? 30) * unit * (0.6 + r(5)), d), ...((kind === 'gear' || kind === 'sun') && spins) }} />;
    })}
    <One kind={kind} of={of} tint={tint} w={w} act="flies" ms={takes} delay={lands - takes} style={{ ...way(first(0), hit, falls ? 0 : Math.min(60, t.arc ?? 30) * unit, d), ...spins }} />
    {!only && <><Flash at={hit} w={w * (kind === 'ember' ? 1.5 : 1.05)} colour={(tint && t.colour) || FLASH[kind]} delay={lands - 14} />
    {kind === 'thorn' ? <One kind={kind} of={of} tint={tint} w={w} act="sticks" ms={420} delay={lands - 4} style={{ '--x1': px(hit.x), '--y1': px(hit.y), '--r1': way(first(0), hit, 0, d)['--r1'], '--d': d }} />
      : kind === 'gear' ? <One kind={kind} of={of} w={w} act="springs" ms={460} delay={lands} style={{ '--x0': px(hit.x), '--y0': px(hit.y), '--x1': px(hit.x - d * w * 0.75), '--y1': px(hit.y - w * 0.62), '--ym': px(hit.y + to.h * 0.5), '--r0': `${20 * d}deg`, '--r1': `${-230 * d}deg`, '--d': d }} />
      : small(kind === 'puff' ? 3 + Math.round(2 * f) : 3 + Math.round(6 * f), (i, r) => { // it goes to pieces
        const a = kind === 'leaf' ? Math.PI * (0.15 + 0.7 * (r(6) + 0.5)) : (i / (3 + 6 * f)) * Math.PI * 2 + r(6), far = w * (0.42 + (r(7) + 0.5) * 0.4), [x, y] = [Math.cos(a) * far * 1.15 + d * w * 0.12, Math.sin(a) * far * (kind === 'leaf' ? 1.2 : 0.9)], s = x < 0 ? -1 : 1;
        return <One key={`p${i}`} kind={kind === 'sun' ? 'ember' : kind} of={kind === 'sun' ? 'ember' : of} tint={tint} w={w * (0.17 + (r(8) + 0.5) * 0.13) * (kind === 'puff' ? 2.4 : 1)} act={kind === 'leaf' || kind === 'petal' ? 'flutters' : kind === 'drop' ? 'drips' : kind === 'puff' ? 'drifts' : 'bursts'} ms={kind === 'leaf' || kind === 'petal' || kind === 'puff' ? 760 : 430} delay={lands - 6 + i * 6}
          style={{ '--x0': px(hit.x), '--y0': px(hit.y), '--x1': px(hit.x + x), '--y1': px(hit.y + y), '--r1': `${slant(x, y, s).toFixed(0)}deg`, '--d': s, '--drop': px(w * 0.34) }} />;
      })}
    {SPARK[kind] && <Sparks x={hit.x} y={hit.y} w={w * 0.7} h={w * 0.9} n={Math.round(6 + 14 * f)} size={(8 + 6 * f) * unit} colours={SPARK[kind]!} delay={lands - 10} over={70} />}</>}
  </>;
}

/** So long the number of a giant's blow waits for its painting, in ms. */
export const GIANT_FIRST = 250;

/** The blow of one of the vast: once, large, out of its own heart, which lies on whoever it hits; `size` is its square. `inIt` is that one, dark in the light for a blink. */
export function Giant({ of, at, size, d, lands, inIt }: { of: NonNullable<ReturnType<typeof giantOf>>; at: { x: number; y: number }; size: number; d: number; lands: number; inIt?: React.ReactNode }) {
  const [x, y] = of.heart;
  return (
    <span className="kin-giant" style={{ '--after': `${(lands - 16).toFixed(0)}ms`, '--l': of.light, '--s': px(size), '--d': d } as CSSProperties}>
      <i className="kin-giant-behind" style={{ left: px(at.x), top: px(at.y) }} />
      <img src={of.src} alt="" decoding="sync" style={{ left: px(at.x - x * size), top: px(at.y - y * size), transformOrigin: `${x * 100}% ${y * 100}%` }} />
      <i className="kin-giant-heart" style={{ left: px(at.x), top: px(at.y) }} />
      {inIt}
    </span>
  );
}

/** The light of the blow, in the moment it lands. */
function Flash({ at, w, colour, delay }: { at: { x: number; y: number }; w: number; colour: string; delay: number }) {
  return <i className="kin-flash" style={{ left: px(at.x), top: px(at.y), '--s': px(w), '--l': colour, animationDelay: `${delay.toFixed(0)}ms` } as CSSProperties} />;
}
