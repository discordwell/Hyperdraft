/** The frame's own few signs. A game draws its own. */
import type { SVGProps } from 'react';

const box = (props: SVGProps<SVGSVGElement>) => ({ viewBox: '0 0 24 24', width: '1em', height: '1em', 'aria-hidden': true, ...props }) as const;
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Skull = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}>
    <path fill="currentColor" fillRule="evenodd" d="M12 2.2c-5 0-8.6 3.5-8.6 8.2 0 2.9 1.3 4.8 3.2 6v2.3c0 .8.6 1.4 1.4 1.4h.9v-2h1.5v2h3.2v-2h1.5v2h.9c.8 0 1.4-.6 1.4-1.4v-2.3c1.9-1.2 3.2-3.1 3.2-6 0-4.7-3.6-8.2-8.6-8.2ZM8.4 13.4a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Zm7.2 0a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4ZM12 13.2l1.3 2.6h-2.6L12 13.2Z" />
  </svg>
);
export const Question = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} strokeWidth={2.6} d="M8.5 8.8a3.6 3.6 0 1 1 5.3 3.2c-1.2.7-1.8 1.3-1.8 2.7" /><circle cx="12" cy="18.5" r="1.7" fill="currentColor" /></svg>
);
export const AimSign = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><circle {...line} strokeWidth={2.2} cx="12" cy="12" r="6.500" /><path {...line} strokeWidth={2.2} d="M12 2.500v6M12 15.500v6M2.500 12h6M15.500 12h6" /></svg>
);
export const Back = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} strokeWidth={2.4} d="M9 5 4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-2" /></svg>
);
/** There is something to see behind it, that moves. */
export const PlaySign = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} fill="currentColor" strokeWidth={2.4} d="M7.5 5.2v13.6L18.6 12Z" /></svg>
);
export const Tick = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} strokeWidth={3.4} d="m5 12.8 4.6 4.7L19 7" /></svg>
);
export const LogSign = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} d="M12 7.5V12l3 2M3.5 12a8.5 8.5 0 1 0 2.7-6.2L3.5 8.3M3.5 4v4.3h4.3" /></svg>
);
export const BookSign = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} d="M12 6.5C10 5 7 4.5 3.5 4.8v13c3.5-.3 6.5.2 8.5 1.7 2-1.5 5-2 8.5-1.7v-13C17 4.5 14 5 12 6.5Zm0 0v13" /></svg>
);
export const SoundSign = ({ off, ...p }: SVGProps<SVGSVGElement> & { off?: boolean }) => (
  <svg {...box(p)}><path {...line} d={`M4 9.5v5h3.5l5 4v-13l-5 4H4Z${off ? 'M16 9.5l5 5m0-5-5 5' : 'M16 9.2a4 4 0 0 1 0 5.6M18.6 6.6a7.6 7.6 0 0 1 0 10.8'}`} /></svg>
);
/** The air of the place: as it was made, quiet, or off. */
export const PlaceSign = ({ loud, ...p }: SVGProps<SVGSVGElement> & { loud: 'off' | 'quiet' | 'made' }) => (
  <svg {...box(p)}><path {...line} d={{ made: 'M3.5 9.5h9.7a2.6 2.6 0 1 0-2.4-3.6M3.5 13h14.2a2.7 2.7 0 1 1-2.5 3.7M3.5 16.5h7', quiet: 'M3.5 13h12.2a2.7 2.7 0 1 1-2.5 3.7M3.5 9.5h6', off: 'M3.5 13h8.2M3.5 9.5h6M3.5 16.5h4.5M16 9.5l5 5m0-5-5 5' }[loud]} /></svg>
);
export const LeaveSign = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} d="M14 4.5H5.5v15H14M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5" /></svg>
);
export const MenuSign = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const CloseSign = (p: SVGProps<SVGSVGElement>) => (
  <svg {...box(p)}><path {...line} strokeWidth={2.2} d="m6 6 12 12M18 6 6 18" /></svg>
);
