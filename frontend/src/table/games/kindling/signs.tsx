/** What is drawn by hand in Kindling: the five lights, hearts, paws, cups, candles, matches, the bell and the spool. */
import { Fragment, useId, type CSSProperties, type ReactNode } from 'react';
import { Skull } from '../../kit/icons';
import { MARKS, type Mark, type Need } from './types';

export const COLOURS: Record<Need, string> = { ember: '#ff6b2c', rain: '#3f8ff2', leaf: '#5fb544', sun: '#ffc531', moon: '#a273ea', any: '#fff0c4' };
const DEEP: Record<Need, string> = { ember: '#a8321a', rain: '#1d4fa8', leaf: '#2c6b2a', sun: '#b9781a', moon: '#5b34a6', any: '#c9a765' };
const LIGHT_WORDS: Record<Need, string> = { ember: 'ember', rain: 'rain', leaf: 'leaf', sun: 'sun', moon: 'moon', any: 'any light' };

/** Each in a box of 100, as the wallpaper has them too. */
export const GLYPHS: Record<Need, string> = {
  ember: 'M48 2C54 20 67 27 71 41C75 36 76 30 75 23C86 36 91 50 89 64C87 84 71 98 50 98C29 98 12 84 11 62C10 47 19 37 25 24C29 32 31 37 36 41C45 31 50 19 48 2ZM50 90C39 90 32 82 33 72C34 62 44 58 48 47C58 56 67 64 67 75C67 84 60 90 50 90Z',
  rain: 'M50 2C60 24 82 44 82 66C82 85 68 98 50 98C32 98 18 85 18 66C18 44 40 24 50 2ZM33 64C32 77 40 87 52 88C44 83 40 76 40 65C40 61 34 60 33 64Z',
  leaf: 'M92 6C96 54 74 88 34 84L20 98L10 90L23 76C8 40 40 10 92 6ZM28 78C44 58 58 42 76 24C60 48 48 62 34 78Z',
  sun: 'M50 0L60 21C57 20 53 19.500 50 19.500C47 19.500 43 20 40 21ZM50 100L40 79C43 80 47 80.500 50 80.500C53 80.500 57 80 60 79ZM0 50L21 40C20 43 19.500 47 19.500 50C19.500 53 20 57 21 60ZM100 50L79 60C80 57 80.500 53 80.500 50C80.500 47 80 43 79 40ZM15 15L37 22C32 25 25 32 22 37ZM85 85L63 78C68 75 75 68 78 63ZM15 85L22 63C25 68 32 75 37 78ZM85 15L78 37C75 32 68 25 63 22ZM50 26C63 26 74 37 74 50C74 63 63 74 50 74C37 74 26 63 26 50C26 37 37 26 50 26Z',
  moon: 'M64 3C35 5 13 25 13 52C13 79 35 98 62 98C73 98 82 95 89 89C64 88 45 73 45 48C45 27 53 12 64 3Z',
  any: 'M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z',
};

export const LightSign = ({ of, className = '' }: { of: Need; className?: string }) => (
  <svg viewBox="0 0 100 100" className={`kin-light ${className}`} style={{ color: COLOURS[of] }} aria-label={LIGHT_WORDS[of]}><path fill="currentColor" fillRule="evenodd" d={GLYPHS[of]} /></svg>
);

/** What a card gives when it is fed: its light on a round seal. */
export const Bead = ({ of }: { of: Need }) => (
  <span className="kin-bead" style={{ '--l': of === 'any' ? DEEP.any : COLOURS[of], '--d': DEEP[of] } as CSSProperties}><svg viewBox="0 0 100 100" aria-label={LIGHT_WORDS[of]}><path fill="#fffaf0" fillRule="evenodd" d={GLYPHS[of]} /></svg></span>
);

/** Stands in a text for the mark as it is drawn at a creature. */
export const signOf = (mark: Mark) => `#${MARKS.indexOf(mark)}#`;
/** A text with its lights drawn, "2 ember, 1 of any" is three seals, and its marks; and the wiki's signs, "{paw 3}" (`IN_TEXT`). */
/** What stands in brackets, lights and nothing else: they are not torn from their brackets at the end of a line (a new player, 2026-12-29). */
const HELD = /(\((?:\d+ (?:ember|rain|leaf|sun|moon|of any)\b(?:, | and )?)+\))/;
export const signs = (text: string): ReactNode => text.split(HELD).map((held, i) => (i % 2 ? <span key={i} className="kin-held">{drawn(held)}</span> : <Fragment key={i}>{drawn(held)}</Fragment>));
const drawn = (text: string): ReactNode => text.split(/(\d+ (?:ember|rain|leaf|sun|moon|of any)\b,?|#\d#|\{[^{}]+\})/).map((part, i) => {
  if (i % 2 === 0) return part;
  if (part[0] === '{') {
    const [name, ...more] = part.slice(1, -1).split(' '), haunt = Object.keys(HAUNTS).find((h) => h.toLowerCase() === name);
    return <span key={i} className="kin-said" data-of={name} aria-hidden>{haunt ? <HauntSign name={haunt} /> : IN_TEXT[name]?.(...more)}</span>;
  }
  if (part[0] === '#') return <span key={i} className="kin-said-mark"><StateSign of={MARKS[Number(part[1])]} /></span>;
  const [n, what] = [parseInt(part, 10), /any/.test(part) ? 'any' : part.replace(/[^a-z]/g, '') as Need];
  return <span key={i} className="kin-seals" role="img" aria-label={part.replace(',', '')}>{Array.from({ length: n }, (_, k) => <Bead key={k} of={what} />)}</span>;
});

/** A little glass with a light in it; or, empty, with the mark of the light it waits for. */
export function Cup({ of, empty = false, state }: { of: Need; empty?: boolean; state?: 'comes' | 'goes' | 'asked' }) {
  const id = useId();
  const c = COLOURS[of];
  return (
    <span className="kin-cup" data-state={state} data-empty={empty ? '' : undefined} style={{ color: c }}>
      {!empty && <i />}
      <svg viewBox="0 0 40 45" aria-label={`${empty ? 'missing: ' : ''}${LIGHT_WORDS[of]}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={empty ? '#fff8e6' : c} stopOpacity={empty ? 0.3 : 0.78} /><stop offset=".55" stopColor={empty ? '#fff8e6' : c} stopOpacity={empty ? 0.12 : 1} /><stop offset="1" stopColor={empty ? '#fff8e6' : DEEP[of]} stopOpacity={empty ? 0.34 : 1} />
          </linearGradient>
        </defs>
        {!empty && <ellipse cx="20" cy="42" rx="13" ry="3" fill="#2a2240" fillOpacity=".4" />}
        <path d="M4 8L8.500 39Q20 45 31.500 39L36 8Q20 14 4 8Z" fill={`url(#${id})`} stroke={empty ? '#fff8e6' : 'none'} strokeOpacity=".95" strokeWidth="1.800" strokeLinejoin="round" />
        <g transform="translate(9.200 12.500) scale(.216)"><path fill={empty ? c : '#fffbe6'} stroke={empty ? '#fff8e6' : 'none'} strokeWidth="9" paintOrder="stroke" fillRule="evenodd" d={GLYPHS[of]} /></g>
        <ellipse cx="20" cy="8" rx="16" ry="4.200" fill={empty ? 'none' : '#fff6da'} fillOpacity=".55" stroke="#fff7dd" strokeOpacity={empty ? 0.95 : 0.8} strokeWidth={empty ? 1.8 : 1} />
        <path d="M8 13L11 35" stroke="#fff" strokeOpacity={empty ? 0.35 : 0.5} strokeWidth="2.200" strokeLinecap="round" />
      </svg>
    </span>
  );
}

const HEART = 'M50 96C17 71 2 53 2 31C2 14 15 4 29 4C39 4 47 10 50 19C53 10 61 4 71 4C85 4 98 14 98 31C98 53 83 71 50 96Z';
/** Health: as full as it is whole. */
/** `then`: how full it would be; what is between the two is pale. */
export function Heart({ share, then = share, children }: { share: number; then?: number; children?: ReactNode }) {
  const id = useId();
  const [gone, pale] = [Math.max(share, then), Math.min(share, then)].map((s) => Math.min(1, Math.max(0, 1 - s)) * 0.9);
  return (
    <span className="kin-num kin-heart">
      <svg viewBox="0 0 100 100" aria-hidden>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset={gone} stopColor="#4f1a30" />{pale > gone && <><stop offset={gone + 0.02} stopColor="#e79a98" /><stop offset={pale} stopColor="#e79a98" /></>}<stop offset={pale + 0.02} stopColor="#c8334a" /><stop offset="1" stopColor="#98203a" /></linearGradient></defs>
        <path d={HEART} fill={`url(#${id})`} stroke="#fbf1d9" strokeWidth="9" paintOrder="stroke" />
        <path d="M13 27C14 19 20 14 28 14" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <b>{children}</b>
    </span>
  );
}

const PAW = (
  <g fill="#26335a" stroke="#fbf1d9" strokeWidth="9" paintOrder="stroke" strokeLinejoin="round">
    <path d="M7 34L3 15L17 28ZM29 13L31 -7L41 11ZM59 11L69 -7L71 13ZM83 28L97 15L93 34Z" fill="#fbf1d9" />
    <ellipse cx="14" cy="41" rx="10" ry="14" transform="rotate(-24 14 41)" /><ellipse cx="36" cy="22" rx="10.500" ry="15" transform="rotate(-7 36 22)" />
    <ellipse cx="64" cy="22" rx="10.500" ry="15" transform="rotate(7 64 22)" /><ellipse cx="86" cy="41" rx="10" ry="14" transform="rotate(24 86 41)" />
    <path d="M50 37C67 37 73 50 83 58C96 68 93 94 73 95C63 95.500 58 93 50 93C42 93 37 95.500 27 95C7 94 4 68 17 58C27 50 33 37 50 37Z" />
  </g>
);
/** A match that is not struck yet, as large as a sign: the one on the table is too thin for that. */
export const MatchSign = () => (
  <svg viewBox="0 0 100 100" aria-hidden>
    <path d="M24 90L58 36" stroke="#fbf1d9" strokeWidth="29" strokeLinecap="round" /><circle cx="65" cy="25" r="25" fill="#fbf1d9" />
    <path d="M24 90L58 36" stroke="#c98f4e" strokeWidth="14" strokeLinecap="round" /><ellipse cx="65" cy="25" rx="14" ry="18" transform="rotate(32 65 25)" fill="#b0303c" />
  </svg>
);
/** The paw alone, without a number. */
export const PawSign = () => <svg viewBox="0 0 100 100" aria-hidden>{PAW}</svg>;
/** What an attack takes, over a dot for each light it asks for. */
export const Paw = ({ children, cost = 0, has = 0 }: { children?: ReactNode; cost?: number; has?: number }) => (
  <span className="kin-num kin-paw" data-short={has < cost ? '' : undefined}>
    <svg viewBox="0 0 100 100" aria-hidden>{PAW}</svg>
    <b>{children}</b>
    {cost > 0 && <span className="kin-pips" aria-label={`asks for ${cost} lights`}>{Array.from({ length: cost }, (_, i) => <i key={i} data-on={i < has ? '' : undefined} />)}</span>}
  </span>
);

/** The burst where a blow lands. */
const BURST = Array.from({ length: 22 }, (_, i) => {
  const r = i % 2 ? 37 : [50, 46, 51, 45, 49, 47, 51, 46, 50, 45, 48][i >> 1];
  const a = (i / 22) * Math.PI * 2 - 0.14;
  return `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join('') + 'Z';
export const Burst = () => <svg viewBox="0 0 100 100" className="kin-burst" aria-hidden><path d={BURST} fill="#fff6d8" stroke="#fffdf2" strokeWidth="1.500" /></svg>;

const INK = '#26335a';
const line = (d: string, w = 10) => <path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
/** The twelve haunts, each an ink mark. */
const HAUNTS: Record<string, ReactNode> = {
  Claw: line('M26 20C40 40 40 60 28 82M50 16C62 40 62 60 48 86M74 20C82 42 80 60 68 80'),
  Drift: line('M18 40C36 22 48 58 82 36M18 64C36 46 48 82 82 60'),
  Sap: <path d="M50 86C28 70 17 57 17 41C17 28 26 20 36 20C43 20 48 24 50 31C52 24 57 20 64 20C74 20 83 28 83 41C83 57 72 70 50 86ZM50 40L50 64M38 52L62 52" fill="none" stroke={INK} strokeWidth="8.500" strokeLinejoin="round" strokeLinecap="round" />,
  Hide: <path d="M50 14L80 24C80 54 70 74 50 87C30 74 20 54 20 24Z" fill={INK} />,
  Moss: <path d="M50 80L50 40M50 52C30 52 24 38 24 26C42 26 50 36 50 52M50 62C68 62 76 50 76 38C60 38 50 46 50 62" stroke={INK} strokeWidth="7" fill={INK} />,
  Sting: <path d="M30 82C22 52 34 24 74 14C60 26 56 36 60 46C50 42 44 46 44 56C40 62 36 70 30 82Z" fill={INK} />,
  Fang: <path d="M22 24L44 24C44 48 38 68 32 80C24 64 20 44 22 24ZM56 24L78 24C80 44 76 64 68 80C62 68 56 48 56 24Z" fill={INK} />,
  Knack: <path d="M36 18L76 24L68 82L28 76ZM42 34L66 38" fill="none" stroke={INK} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />,
  Spite: <path d="M50 12L58 36L82 24L68 46L90 58L66 62L72 88L50 72L28 88L34 62L10 58L32 46L18 24L42 36Z" fill={INK} />,
  Grudge: <path d="M24 26L44 38M76 26L56 38M28 76C40 60 60 60 72 76" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />,
  Swoop: line('M20 26C46 24 66 40 70 74M52 62L70 78L84 58'),
  Glow: <><path d="M34 44L66 44L66 86L34 86Z" fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" />{line('M50 30L50 13M31 34L20 21M69 34L80 21', 9)}</>,
};
export const HauntSign = ({ name }: { name: string }) => (
  <span className="kin-haunt">
    <svg viewBox="0 0 100 100" aria-label={name}><circle cx="50" cy="50" r="45" fill="#eef1f6" stroke="#fbf1d9" strokeWidth="8" />{HAUNTS[name]}</svg>
  </span>
);

/** Fire on paper: three tongues, and no single light. */
const FIRE = 'M50 96C24 96 6 80 8 56C9 42 18 34 20 18C30 24 34 34 34 44C40 34 46 22 45 3C60 12 66 28 64 44C69 40 72 34 73 24C86 34 93 46 92 60C91 82 74 96 50 96Z';
/** A hand that points: this may be used. */
const HAND = 'M40 6C47 6 50 11 50 17L50 40C54 37 62 38 64 43C69 40 76 42 78 47C84 45 91 49 91 56L91 68C91 86 79 97 62 97L54 97C43 97 36 92 30 83L12 58C8 51 16 44 23 49L30 56L30 17C30 11 33 6 40 6Z';
/** The state a creature is in, each with its number. */
export const StateSign = ({ of, n }: { of: Mark | 'power'; n?: number }) => (
  <span className="kin-state" data-of={of}>
    <svg viewBox="0 0 100 100" aria-label={of.replace('_', ' ')}>
      {of === 'asleep' && <path d="M20 26L48 26L20 60L50 60M58 48L78 48L58 74L80 74" fill="none" stroke="#fff6da" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />}
      {of === 'held' && <path d="M50 8L50 92M12 30L88 70M12 70L88 30M50 28L31 39L31 61L50 72L69 61L69 39Z" fill="none" stroke="#fff6da" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />}
      {of === 'burns' && <path d={FIRE} fill="#ffd27a" />}
      {of === 'guard' && <path d="M50 8L84 20C84 54 72 78 50 92C28 78 16 54 16 20Z" fill="#fff6da" />}
      {of === 'damage_up' && <path d="M50 6L90 54L66 54L66 92L34 92L34 54L10 54Z" fill="#fff6da" />}
      {of === 'power' && <path d={HAND} fill="#fff6da" />}
    </svg>
    {n !== undefined && <b>{n}</b>}
  </span>
);

const DRIPS = [0.22, 0.5, 0.34, 0.62, 0.28, 0.44];
/** A candle `h` tall and `w` wide in the units it is drawn in; `i` only makes no two alike. */
export function Candle({ h, w, i, cold }: { h: number; w: number; i: number; cold: boolean }) {
  const id = useId();
  const [light, mid, dark] = cold ? ['#e9ecea', '#cdd3d0', '#8f9a9c'] : ['#fff4d8', '#f3dcae', '#c79a6c'];
  const H = ((h + w) * 20) / w;
  const t = 20;
  const d = DRIPS[i % DRIPS.length];
  return (
    <svg viewBox={`0 0 40 ${H}`} className="kin-wax" aria-hidden>
      <defs>
        <linearGradient id={`${id}w`}><stop offset="0" stopColor={dark} /><stop offset=".3" stopColor={light} /><stop offset=".68" stopColor={mid} /><stop offset="1" stopColor={dark} /></linearGradient>
        <linearGradient id={`${id}b`}><stop offset="0" stopColor="#7d5a2a" /><stop offset=".35" stopColor="#f0cf86" /><stop offset=".6" stopColor="#b98a43" /><stop offset="1" stopColor="#694a24" /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffdf8a" stopOpacity=".95" /><stop offset="1" stopColor="#ffcf74" stopOpacity="0" /></linearGradient>
      </defs>
      <ellipse cx="22" cy={H - 3} rx="25" ry="6" fill="#2a2240" fillOpacity=".34" />
      <path d={`M9 ${t + 4}Q10 ${t} 16 ${t + 1}Q24 ${t - 3} 31 ${t + 3}L31 ${H - 14}L9 ${H - 14}Z`} fill={`url(#${id}w)`} />
      <path className="kin-wax-glow" d={`M9 ${t + 3}Q10 ${t} 16 ${t + 1}Q24 ${t - 3} 31 ${t + 3}L31 ${t + H * 0.3}L9 ${t + H * 0.3}Z`} fill={`url(#${id}g)`} />
      <path d={`M12 ${t + 2}C11 ${t + H * d * 0.5} 9 ${t + H * d * 0.6} 10.500 ${t + H * d * 0.75}C12 ${t + H * d * 0.82} 15 ${t + H * d * 0.78} 14.500 ${t + H * d * 0.62}C14 ${t + H * d * 0.4} 17 ${t + 12} 17 ${t + 2}Z`} fill={light} opacity=".9" />
      <path d={`M20 ${t + 1}Q19 ${t - 6} 21 ${t - 10}`} stroke="#3a2a2a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d={`M-1 ${H - 9}Q20 ${H - 2} 41 ${H - 9}L37 ${H - 4}Q20 ${H + 3} 3 ${H - 4}Z`} fill={`url(#${id}b)`} />
      <ellipse cx="20" cy={H - 9.5} rx="21" ry="4.800" fill={`url(#${id}b)`} /><ellipse cx="20" cy={H - 10} rx="15" ry="2.800" fill="#5d431f" opacity=".5" />
      <path d={`M8 ${H - 19}L32 ${H - 19}L32 ${H - 10}Q20 ${H - 6.5} 8 ${H - 10}Z`} fill={`url(#${id}b)`} />
    </svg>
  );
}

export function Flame() {
  const id = useId();
  return (
    <svg viewBox="0 0 40 88" className="kin-flame" aria-hidden>
      <defs><radialGradient id={id} cx=".5" cy=".72" r=".75"><stop offset="0" stopColor="#fffbe0" /><stop offset=".35" stopColor="#ffe27a" /><stop offset=".72" stopColor="#ffae3a" /><stop offset="1" stopColor="#ff7a2a" stopOpacity=".85" /></radialGradient></defs>
      <path d="M20 0C24 22 38 38 37 60C36 76 29 86 20 86C11 86 4 76 3 60C2 40 17 24 20 0Z" fill={`url(#${id})`} />
      <path d="M20 34C22 46 29 54 28 67C27 77 24 82 20 82C16 82 13 77 12 67C11 54 18 46 20 34Z" fill="#fffdf0" />
      <path d="M12 72C13 82 16 86 20 86C24 86 27 82 28 72C25 79 15 79 12 72Z" fill="#5a86e0" opacity=".75" />
    </svg>
  );
}

/** The thread of smoke over a candle that has gone out. */
export const Wisp = () => (
  <svg viewBox="0 0 60 120" className="kin-wisp" aria-hidden>
    <g fill="none" stroke="#f3f5fa" strokeLinecap="round">
      <path strokeWidth="4" strokeOpacity=".8" d="M30 120C24 102 40 92 32 74C26 60 38 50 34 32" /><path strokeWidth="9" strokeOpacity=".3" d="M32 78C24 60 44 48 32 28C24 14 36 6 34 -8" />
    </g>
  </svg>
);

export const Match = () => (
  <svg viewBox="0 0 128 16" className="kin-match" aria-hidden>
    <path d="M10 5.500L126 3.500L127 9L10 11.500Z" fill="#e8c58c" /><path d="M10 9L127 6.800L127 9L10 11.500Z" fill="#b98a55" />
    <path d="M2 8.500C2 3 8 2 14 3.500C20 5 22 6 21 8.500C20 12 15 13 11 13.200C5 13.500 2 12 2 8.500Z" fill="#a8283a" /><path d="M5 6.500C7 4.500 11 4.500 14 5.500" stroke="#e98a86" strokeWidth="1.600" fill="none" strokeLinecap="round" />
  </svg>
);

export const Bell = () => (
  <svg viewBox="0 0 120 104" className="kin-bell" aria-hidden>
    <defs><linearGradient id="kin-brass"><stop offset="0" stopColor="#8a5f2a" /><stop offset=".28" stopColor="#ffe9a8" /><stop offset=".5" stopColor="#dda84a" /><stop offset=".8" stopColor="#a8742e" /><stop offset="1" stopColor="#6d4a20" /></linearGradient></defs>
    <ellipse cx="60" cy="96" rx="50" ry="7" fill="#2a2240" fillOpacity=".27" /><path d="M52 4C52 -2 68 -2 68 4L66 30L54 30Z" fill="#8a3b34" /><path d="M55 4C56 1 60 1 60 4L59 28L57 28Z" fill="#d98a78" opacity=".7" />
    <ellipse cx="60" cy="31" rx="11" ry="4" fill="url(#kin-brass)" /><path d="M46 33C54 28 66 28 74 33C88 42 86 66 104 84C108 90 98 95 60 95C22 95 12 90 16 84C34 66 32 42 46 33Z" fill="url(#kin-brass)" />
    <path d="M16 84C24 91 96 91 104 84C108 90 98 95 60 95C22 95 12 90 16 84Z" fill="#7d5524" /><path d="M47 40C42 54 42 66 34 78" stroke="#fff6d2" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".85" /><path d="M36 73C50 78 70 78 84 73" stroke="#8a5f2a" strokeWidth="2" fill="none" opacity=".7" />
  </svg>
);

export const Spool = () => (
  <svg viewBox="0 0 90 80" className="kin-spool" aria-hidden>
    <path d="M20 12L62 12L58 22L24 22ZM24 64L58 64L62 74L20 74Z" fill="#d9b27a" stroke="#8a6238" strokeWidth="2" strokeLinejoin="round" /><ellipse cx="41" cy="12" rx="21" ry="5" fill="#efd3a0" stroke="#8a6238" strokeWidth="2" /><ellipse cx="41" cy="11.500" rx="5" ry="1.800" fill="#6b4a2a" />
    <path d="M24 21Q41 26 58 21L58 64Q41 69 24 64Z" fill="#b23a42" /><path d="M24 28Q41 34 58 27M24 36Q41 42 58 35M24 44Q41 50 58 43M24 52Q41 58 58 51M24 60Q41 66 58 59" stroke="#d9676a" strokeWidth="2" fill="none" />
    <path d="M57 50C78 56 92 40 82 26C76 18 66 18 62 24" fill="none" stroke="#b23a42" strokeWidth="4" strokeLinecap="round" /><path d="M70 10L58 26L76 32" fill="none" stroke="#b23a42" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** What stands on the table, as the wiki's chapter "The signs" (`src/wiki/kindling.py`) shows it: a name and what follows it. The haunts have their own names. */
const IN_TEXT: Record<string, (...more: string[]) => ReactNode> = {
  seal: (of) => <Bead of={of as Need} />,
  cup: (of, empty) => <Cup of={of as Need} empty={!!empty} />,
  heart: (now, then) => <><Heart share={then === 'falls' ? 0.4 : 1} then={then === 'falls' ? 0 : then ? Number(then) / Number(now) : undefined}>{now}</Heart>{then && <em className="kin-will" data-way="down" data-last={then === 'falls' ? '' : undefined}>{then === 'falls' ? <Skull /> : then}</em>}</>,
  paw: (n) => <Paw>{n}</Paw>,
  dots: (n) => <Paw cost={2} has={1}>{n}</Paw>,
  burst: (n) => <span className="kin-blow"><Burst /><b>{n}</b></span>,
  hand: () => <StateSign of="power" />,
  zz: () => <StateSign of="asleep" />,
  web: () => <StateSign of="held" />,
  fire: (n) => <StateSign of="burns" n={Number(n)} />,
  shield: (n) => <StateSign of="guard" n={Number(n)} />,
  arrow: (n) => <StateSign of="damage_up" n={Number(n)} />,
  candle: (state = 'burns', less) => <><span className="kin-candle" data-state={state}><Candle h={34} w={9} i={1} cold={false} /><Flame />{state !== 'burns' && <Wisp />}</span>{less && <b>{less}</b>}</>,
  match: () => <Match />,
  bell: () => <Bell />,
  spool: () => <Spool />,
  pile: (n) => <b>{n}</b>,
};
