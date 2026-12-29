/** What stands there until the painter has finished: the same shapes in flat colours. */
import { memo } from 'react';
import type { HouseAt, Layout } from './layout';
import { coatOf } from './paint/coats';
import type { Frame } from './paint/cat';

const Couch = ({ of, colour }: { of: HouseAt['couch']; colour: string }) => (
  <path fill={colour} d={`M${of.x} ${of.y}v${-of.w * 0.3}q${of.w * 0.02} ${-of.w * 0.06} ${of.w * 0.1} ${-of.w * 0.05}q${of.w * 0.4} ${-of.w * 0.3} ${of.w * 0.8} 0q${of.w * 0.08} ${-of.w * 0.01} ${of.w * 0.1} ${of.w * 0.05}v${of.w * 0.3}Z`} />
);
const Beam = ({ of }: { of: HouseAt['beam'] }) => <polygon fill="#f5cf6d" points={of.map((p) => p.join()).join(' ')} />;

export const PlainRoom = memo(function PlainRoom({ at }: { at: Layout }) {
  const { win, opp, W, H, floor } = at;
  return (
    <svg className="cats-room" style={{ left: 0, top: 0 }} width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <rect width={W} height={floor} fill="#2b6963" />
      <rect y={floor} width={W} height={H - floor} fill="#74597f" />
      <rect {...rect(win)} fill="#b5cf72" />
      <rect {...rect(opp)} fill="#e2b24e" />
      <rect x={opp.x} y={opp.floor} width={opp.w} height={opp.y + opp.h - opp.floor} fill="#7f4467" />
      {([['foe', '#4a68b4'], ['you', '#a92c4c']] as const).map(([who, colour]) => <g key={who}>{!at[who].away?.includes('sunbeam') && <Beam of={at[who].beam} />}{!at[who].away?.includes('couch') && <Couch of={at[who].couch} colour={colour} />}</g>)}
      <rect y={at.lap.y} width={W} height={H - at.lap.y} fill="#4257a8" />
    </svg>
  );
});
const rect = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => ({ x, y, width: w, height: h });

export const PlainHead = ({ k, z }: { k: string; z: number }) => (
  <svg className="cats-plain" style={{ left: -40 * z, top: -44 * z }} width={80 * z} height={80 * z} viewBox="-40 -44 80 80" aria-hidden>
    <g fill={coatOf(k).coat}><ellipse rx="30" ry="27" /><path d="M-27 -6l3 -35l22 16ZM27 -6l-3 -35l-22 16Z" /></g>
  </svg>
);

/** A cat as a shape of its colour, in the units of its frame. */
export function PlainCat({ k, f, z }: { k: string; f: Frame; z: number }) {
  const [x, y, w, h] = f.box, [hx, hy, , size] = f.head, r = 27 * size, sits = hy < -50, wide = w * (sits ? 0.24 : 0.36), high = sits ? -hy * 0.5 : 20;
  return (
    <svg className="cats-plain" style={{ left: x * z, top: y * z, transformOrigin: `${-x * z}px 0` }} width={w * z} height={h * z} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden>
      <g fill={coatOf(k).coat}>
        <ellipse cx={hx * 0.3} cy={-high} rx={wide} ry={high} />
        <ellipse cx={hx} cy={hy} rx={r * 1.12} ry={r} />
        <path d={`M${hx - r} ${hy - 6}l3 ${-r * 1.3}l${r * 0.8} ${r * 0.6}ZM${hx + r} ${hy - 6}l-3 ${-r * 1.3}l${-r * 0.8} ${r * 0.6}Z`} />
      </g>
    </svg>
  );
}
