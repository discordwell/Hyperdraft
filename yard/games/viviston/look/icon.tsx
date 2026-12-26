// The icons of icons.ts on a page: `size` is how high one is, in pixels, and its colour is that of the words around it.
import { type Icon as Id, ICONS, WIDE } from './icons.ts';

const EDGE = { stroke: 'rgba(4,6,10,.9)', fill: 'none' } as const;
export const Icon = ({ id, size = 20, className }: { readonly id: Id; readonly size?: number; readonly className?: string | undefined }) => {
  const wide = WIDE[id] ?? 24, layers: readonly (readonly [string, number?])[] = ICONS[id];
  return (
    <svg className={className ?? 'hf-icon'} viewBox={`0 0 ${wide} 24`} width={(size * wide) / 24} height={size} aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" style={{ overflow: 'visible', flex: 'none' }}>
      {layers.map(([d, line], i) => <g key={i}><path d={d} {...EDGE} strokeWidth={(line ?? 0) + 2.2} />{line === undefined ? <path d={d} fill="currentColor" fillRule="evenodd" /> : <path d={d} fill="none" stroke="currentColor" strokeWidth={line} />}</g>)}
    </svg>
  );
};
/** A dot for each turn that something still waits, after its number. */
export const Turns = ({ n, size = 20 }: { readonly n: number; readonly size?: number }) => <svg viewBox={`0 0 ${10 * n} 24`} width={(size * 10 * n) / 24} height={size} aria-hidden="true" style={{ overflow: 'visible', flex: 'none' }}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={5 + 10 * i} cy={13} r={2.7} fill="currentColor" stroke="rgba(4,6,10,.9)" strokeWidth={2.2} paintOrder="stroke" />)}</svg>;
