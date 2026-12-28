/**
 * What stands for a match in your record, for each game its own thing out of its own world: whole and bright when it was won, and when it was
 * lost the same thing spoiled. A game names its sign in one line, `games/<id>/sign.ts`, for the shelf shows them too and loads no game.
 *
 * Each is drawn in a box of 24 to be read at 16 px on any ground: a dark outline for the light ones, a pale rim round that for the dark
 * ones, and won and lost are told apart by their shape and not by their colour alone.
 */
import type { ReactElement, ReactNode } from 'react';

export type MatchSign = (sign: { won: boolean }) => ReactElement;

const INK = '#1e1a26', RIM = 'rgb(255 255 255 / .42)';
/** `edge`: the outline of the whole thing, under it once pale and once dark. */
const Drawn = ({ edge, box = '0 0 24 24', children }: { edge: ReactNode; box?: string; children: ReactNode }) => (
  <svg viewBox={box} aria-hidden>
    <g fill={RIM} stroke={RIM} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">{edge}</g>
    <g fill={INK} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">{edge}</g>
    {children}
  </svg>
);

/** Cats: a paw; lost, it has a plaster on. */
export const Paw: MatchSign = ({ won }) => {
  const pads = <>
    <path d="M12 11.2C15.4 11.2 18.9 15 18.9 18.1 18.9 20.4 17.200 21.300 15.400 21.100 14 20.900 13.200 20.500 12 20.500S10 20.900 8.600 21.100C6.800 21.300 5.100 20.400 5.100 18.100 5.100 15 8.600 11.200 12 11.200Z" />
    <ellipse cx="4.300" cy="11.400" rx="2.100" ry="2.800" transform="rotate(-24 4.300 11.400)" /><ellipse cx="8.900" cy="5.900" rx="2.200" ry="3.100" transform="rotate(-8 8.900 5.900)" />
    <ellipse cx="15.100" cy="5.900" rx="2.200" ry="3.100" transform="rotate(8 15.100 5.900)" /><ellipse cx="19.700" cy="11.400" rx="2.100" ry="2.800" transform="rotate(24 19.700 11.400)" />
  </>;
  return (
    <Drawn edge={pads}>
      <g fill={won ? '#ff8aa0' : '#77718a'}>{pads}</g>
      {won ? <path d="M8.200 15.600C9 14 10.500 13 12 13" stroke="#ffe3e6" strokeWidth="1.600" strokeLinecap="round" fill="none" />
        : <g transform="rotate(-38 12 14)"><rect x="3.600" y="11.200" width="16.800" height="5.600" rx="2.800" fill="#f3dcb4" stroke={INK} strokeWidth="1.500" /><path d="M10 14h4" stroke={INK} strokeWidth="1.600" strokeLinecap="round" strokeDasharray=".1 2.600" /></g>}
    </Drawn>
  );
};

/** Kindling: a candle, alight or out. */
export const Candle: MatchSign = ({ won }) => {
  const wax = <path d="M8 12.600C8 11.300 16 11.300 16 12.600V21.500H8Z" />, flame = <path d="M12 1.400C13 4 15.300 5.300 15.300 7.900A3.300 3.300 0 0 1 8.700 7.900C8.700 5.300 11 4 12 1.400Z" />;
  if (!won) {
    return (
      <Drawn box="5 0 14 24" edge={<>{wax}<path d="M12 12V9.500" /></>}>
        <g fill="#8088a0">{wax}</g><path d="M8 13.200C9.300 13.200 9 16.600 10 16.600S10.700 13.400 12 13.400" stroke="#aab1c6" strokeWidth="1.300" fill="none" />
        <path d="M12 8.200C9.400 6.600 14.400 5 12 2.400" stroke={INK} strokeWidth="3.400" strokeLinecap="round" fill="none" /><path d="M12 8.200C9.400 6.600 14.400 5 12 2.400" stroke="#c9cede" strokeWidth="1.500" strokeLinecap="round" fill="none" />
      </Drawn>
    );
  }
  return (
    <Drawn box="5 0 14 24" edge={<>{wax}{flame}<path d="M12 12V9" /></>}>
      <g fill="#fff0cf">{wax}</g><path d="M8 13.200C9.300 13.200 9 17.400 10 17.400S10.700 13.600 12 13.600" stroke="#d9b98a" strokeWidth="1.300" fill="none" />
      <g fill="#ff9d1f">{flame}</g><path d="M12 5.200C12.600 6.500 13.600 7 13.600 8.500A1.600 1.600 0 0 1 10.400 8.500C10.400 7 11.400 6.500 12 5.200Z" fill="#fff3a6" />
    </Drawn>
  );
};

/** Nine Fires: a hero's window, whole or broken out. */
export const Pane: MatchSign = ({ won }) => {
  const arch = <path d="M4.200 21.600V10.200A7.800 7.800 0 0 1 19.800 10.200V21.600Z" />;
  return (
    <Drawn edge={arch}>
      {won ? <>
        <g fill="#ffb52e">{arch}</g><path d="M4.200 21.600V10.200A7.800 7.800 0 0 1 12 2.400V8L8.400 14V21.600Z" fill="#e2453a" /><path d="M19.800 21.600V10.200A7.800 7.800 0 0 0 12 2.400V8L15.600 14V21.600Z" fill="#ff7a2c" />
        <path d="M12 8 15.600 14 12 21.600 8.400 14Z" fill="#fff1a8" />
        <path d="M12 2.400V8M12 8 15.600 14 12 21.600 8.400 14ZM4.200 14H8.400M15.600 14H19.800" stroke={INK} strokeWidth="1.300" fill="none" strokeLinejoin="round" />
      </> : <>
        <g fill="#2b2734">{arch}</g><path d="M4.200 21.600V10.200C4.200 8.400 4.900 6.700 5.900 5.400L9.200 9.400 7 12.600 9.600 16.200 7.400 21.600ZM19.800 21.600V12.200L16 15.400 17.200 18 14.600 21.600ZM12 2.400C14.600 2.400 16.800 3.700 18.200 5.500L14 8.800 11 5.600Z" fill="#8492b8" />
      </>}
    </Drawn>
  );
};

/** Pokémon: a ball, shut on what was caught, or open and empty. */
export const Ball: MatchSign = ({ won }) => {
  if (won) {
    const round = <circle cx="12" cy="12" r="9.600" />;
    return (
      <Drawn edge={round}>
        <g fill="#fbfaf4">{round}</g><path d="M2.400 12A9.600 9.600 0 0 1 21.600 12Z" fill="#ee3b32" /><path d="M5.800 8.600A7 7 0 0 1 9.600 5.300" stroke="#ffc6bd" strokeWidth="1.700" strokeLinecap="round" fill="none" />
        <path d="M2.400 12H21.600" stroke={INK} strokeWidth="2.200" /><circle cx="12" cy="12" r="3.200" fill="#fbfaf4" stroke={INK} strokeWidth="1.900" />
      </Drawn>
    );
  }
  const low = <path d="M2.600 14.600H21.400A9.400 7.800 0 0 1 2.600 14.600Z" />, lid = <path d="M3.300 9.600A9.400 8.400 0 0 1 20.200 2.700Z" />;
  return (
    <Drawn edge={<>{low}{lid}</>}>
      <g fill="#c3c6cf">{low}</g><g fill="#8d6f75">{lid}</g><path d="M3.300 9.600 20.200 2.700" stroke={INK} strokeWidth="1.600" /><circle cx="12" cy="15.600" r="2.200" fill="#c3c6cf" stroke={INK} strokeWidth="1.600" />
    </Drawn>
  );
};

/** Magic: a banner on its pole, whole or in rags; red, for it lies on a blue tapestry with pale flowers and on pale linen. */
export const Banner: MatchSign = ({ won }) => {
  const pole = <path d="M3.600 1.800V22.400" />;
  const cloth = <path d={won ? 'M3.600 2.800C9 1.200 14 5 22.400 3L19 10 22.400 17C14 19 9 15.200 3.600 16.800Z' : 'M3.600 2.800C9 1.200 14 5 22.400 3L20.200 7.200 16.200 8.200 18.600 11.400 14.800 11.200 15.600 17 11.800 13.200 9.600 18.200 7.600 14.200 3.600 16.800Z'} />;
  return (
    <Drawn edge={<>{pole}{cloth}</>}>
      <path d="M3.600 1.800V22.400" stroke={won ? '#d9a05a' : '#b39a80'} strokeWidth="2" strokeLinecap="round" />
      <g fill={won ? '#e8303f' : '#a59bb5'}>{cloth}</g>
      <path d={won ? 'M11.700 5.200 15.800 10 11.700 14.800 7.600 10Z' : 'M10.700 5.400 13.900 8.800 10.900 11.800 7.700 8.600Z'} fill={won ? '#ffd24a' : '#6b6180'} />
    </Drawn>
  );
};

/** Yu-Gi-Oh!: a hewn stone with the court's whorl in gold, or cracked through. */
export const Slab: MatchSign = ({ won }) => {
  const whorl = 'M12 12.600C11 12 11.600 10.400 13 10.800 15 11.400 14.600 14.600 12 14.800 8.800 15 7.600 11.200 9.600 9 12.200 6.200 17.200 8 17.200 12.400';
  if (won) {
    const stone = <path d="M5.200 2.400H18.800L21.600 5V19L19 21.600H5L2.400 19V5Z" />;
    return <Drawn edge={stone}><g fill="#ffcf4a">{stone}</g><path d="M5.200 2.400H18.800L21.600 5 19.600 5.400 18.200 4.400H5.800L4.400 5.400 2.400 5Z" fill="#fff3bd" /><path d="M2.400 19 4.400 18.400 5.800 19.600H18.200L19.600 18.400 21.600 19 19 21.600H5Z" fill="#cf8a1e" /><path d={whorl} stroke="#8c2a17" strokeWidth="2" strokeLinecap="round" fill="none" /></Drawn>;
  }
  const left = <path d="M2.400 4.600 10.600 3.400 8.600 8.800 11.400 12.200 7.800 16 9.400 21.200 3.200 20.800Z" />, right = <path d="M14 4.600 21.600 6.600 20.200 22.200 12.600 21.400 11.200 16.800 14.800 12.600 12.200 9.200Z" />;
  return <Drawn edge={<>{left}{right}</>}><g fill="#8a8fa3">{left}</g><g fill="#6f7389">{right}</g><path d="M2.400 4.600 10.600 3.400 10 5.200 4 6ZM14 4.600 21.600 6.600 21.400 8.400 13.500 6.300Z" fill="#b9bdcc" /></Drawn>;
};

/** Depths: a boat on the water, or going down under it. */
export const Boat: MatchSign = ({ won }) => {
  const hull = <path d="M2 14.600C2 12.400 4.400 11.600 7.600 11.600H18.200C20.600 11.600 22 13 22.400 14.800 21.600 17 19.400 17.800 16.600 17.800H7.200C4 17.800 2 16.800 2 14.600ZM9.200 11.800 9.800 7.400H14.200L14.800 11.800ZM11.600 7.400V3H13.600" />;
  if (won) {
    const sea = <path d="M1.400 16.400C3.200 14.800 5 14.800 6.700 16.400S10.300 18 12 16.400 15.600 14.800 17.300 16.400 20.800 18 22.600 16.400V21.600H1.400Z" />;
    return (
      <Drawn edge={<>{hull}{sea}</>}>
        <g fill="#f6e3b4">{hull}</g><path d="M11.600 7.400V3H13.600" stroke="#f6e3b4" strokeWidth="1.500" fill="none" /><path d="M10.400 9.400H14" stroke="#d9503a" strokeWidth="1.700" />
        <g fill="#35b6d6">{sea}</g><path d="M2 16.900C3.600 15.700 5 15.700 6.700 17S10.300 18.600 12 17 15.600 15.500 17.300 17 20.600 18.600 22 17" stroke="#d6f6ff" strokeWidth="1.300" fill="none" />
      </Drawn>
    );
  }
  const sea = <path d="M1.400 2.600H22.600V21.600H1.400Z" />;
  return (
    <Drawn edge={sea}>
      <g fill="#1d4a5c">{sea}</g><path d="M1.400 3.800C3.200 2.400 5 2.400 6.700 3.800S10.300 5.200 12 3.800 15.600 2.400 17.300 3.800 20.800 5.200 22.600 3.800" stroke="#7fb8c8" strokeWidth="1.600" fill="none" />
      <g transform="rotate(38 12 12) translate(3 4.200) scale(.74)" fill="#93a4a8">{hull}</g><path d="M5.200 9.600V9.700M7.800 7V7.100" stroke="#bfe6ee" strokeWidth="1.900" strokeLinecap="round" />
    </Drawn>
  );
};

/** SCP: a mask that laughs, or cracked and weeping. */
export const Mask: MatchSign = ({ won }) => {
  const face = <path d="M3.400 3.400C8.800 5.200 15.200 5.200 20.600 3.400V11.800C20.600 17.400 16.800 21 12 22 7.200 21 3.400 17.400 3.400 11.800Z" />;
  return (
    <Drawn edge={face}>
      <g fill={won ? '#fffaf0' : '#7b7a78'}>{face}</g>
      {won ? <path d="M6.200 10.600C7.200 8.600 9.200 8.600 10.200 10.600ZM13.800 10.600C14.800 8.600 16.800 8.600 17.800 10.600ZM7 13.400H17C16.400 17 14.600 18.400 12 18.400S7.600 17 7 13.400Z" fill="#c2183a" stroke="#c2183a" strokeWidth=".8" strokeLinejoin="round" />
        : <><path d="M6.200 8.800C7.200 10.800 9.200 10.800 10.200 8.800ZM13.800 8.800C14.800 10.800 16.800 10.800 17.800 8.800ZM7.400 18C8.200 14.800 9.800 13.800 12 13.800S15.800 14.800 16.600 18C14 16 10 16 7.400 18Z" fill={INK} /><path d="M14.200 4.400 12 7.800 13.600 10.600 11.600 13.400" stroke={INK} strokeWidth="1.400" fill="none" strokeLinejoin="round" /></>}
    </Drawn>
  );
};

/** Clankers: the head of a robot, its eyes alight; lost, it is dented, one eye is out and its aerial broken off. It was a cogwheel: five of six new players could not tell what
 * it said, and two of them took it for the settings (2026-12-28). */
export const Head: MatchSign = ({ won }) => {
  const skull = won ? <path d="M5.600 8H18.400A2 2 0 0 1 20.400 10V18.400A3.200 3.200 0 0 1 17.200 21.600H6.800A3.200 3.200 0 0 1 3.600 18.400V10A2 2 0 0 1 5.600 8Z" />
    : <path d="M5.600 8H10.400L12.600 11 15 8H18.400A2 2 0 0 1 20.400 10V18.400A3.200 3.200 0 0 1 17.200 21.600H6.800A3.200 3.200 0 0 1 3.600 18.400V10A2 2 0 0 1 5.600 8Z" />;
  const ears = <><rect x="1.200" y="12" width="2.400" height="5" rx="1" /><rect x="20.400" y="12" width="2.400" height="5" rx="1" /></>;
  const aerial = won ? <><path d="M12 8V4.500" /><circle cx="12" cy="3.300" r="1.900" /></> : <path d="M7.600 8 6.400 5.200 8.400 3.600" fill="none" />;
  return (
    <Drawn edge={<>{skull}{ears}{aerial}</>}>
      <g fill={won ? '#ffc732' : '#8a7a70'}>{skull}{ears}{won && <circle cx="12" cy="3.300" r="1.900" />}</g>
      {!won && <path d="M7.600 8 6.400 5.200 8.400 3.600" stroke="#8a7a70" strokeWidth="1.300" fill="none" />}
      <rect x="5.800" y="11.200" width="12.400" height="5.200" rx="2.400" fill={INK} />
      {won ? <g fill="#7ff3e4"><circle cx="9" cy="13.800" r="1.700" /><circle cx="15" cy="13.800" r="1.700" /></g>
        : <><path d="M7.600 12.500 10.200 15.100M10.200 12.500 7.600 15.100" stroke="#e9dccb" strokeWidth="1.300" strokeLinecap="round" /><path d="M13.400 13.800H16.600" stroke="#e9dccb" strokeWidth="1.300" strokeLinecap="round" /></>}
      <path d={won ? 'M8.600 18.700H15.400' : 'M8.600 19.500 10.300 18.400 12 19.500 13.700 18.400 15.400 19.500'} stroke={INK} strokeWidth="1.500" strokeLinecap="round" fill="none" />
    </Drawn>
  );
};

/** Finance: a balloon in the air, or with the air gone out of it. */
export const Balloon: MatchSign = ({ won }) => {
  if (won) {
    const skin = <path d="M12 1.600C16.800 1.600 20 5 20 9.200 20 13.600 15.800 16.600 13 17.400L14 19H10L11 17.400C8.200 16.600 4 13.600 4 9.200 4 5 7.200 1.600 12 1.600Z" />;
    return (
      <Drawn edge={<>{skin}<path d="M12 19C10.400 20.600 13.600 21.400 12 23" fill="none" /></>}>
        <path d="M12 19C10.400 20.600 13.600 21.400 12 23" stroke="#fff3d6" strokeWidth="1.300" fill="none" strokeLinecap="round" /><g fill="#ff8a1f">{skin}</g>
        <path d="M7 9C7 6.600 8.400 4.900 10.600 4.500" stroke="#ffe3b0" strokeWidth="2" strokeLinecap="round" fill="none" />
      </Drawn>
    );
  }
  const rag = <path d="M10.400 18.200C7.600 17 5.200 14.600 4.200 11.600L7.200 12.600 7.600 8.800 10.400 11.800 12.800 8.200 14.200 11.800 17.400 9.600 16.800 13 20 12.400C18.600 15.400 16 17.400 13.600 18.200L14.400 19.800H9.600Z" />;
  return (
    <Drawn edge={<>{rag}<path d="M12 19.800C10 21 14 22 11 23.200" fill="none" /></>}>
      <path d="M12 19.800C10 21 14 22 11 23.200" stroke="#cfcad6" strokeWidth="1.300" fill="none" strokeLinecap="round" /><g fill="#857f92">{rag}</g>
      <path d="M12 5.200V1.800M6.400 6.200 4.200 3.200M17.600 6.200 19.800 3.200" stroke={RIM} strokeWidth="4.200" strokeLinecap="round" /><path d="M12 5.200V1.800M6.400 6.200 4.200 3.200M17.600 6.200 19.800 3.200" stroke={INK} strokeWidth="2.200" strokeLinecap="round" />
    </Drawn>
  );
};

const bits = (rows: readonly string[], of: Record<string, string>) => rows.flatMap((row, y) => [...row].map((c, x) => (of[c] ? <path key={`${x}.${y}`} d={`M${1 + x * 2} ${1 + y * 2}h2.040v2.040h-2.040z`} fill={of[c]} /> : null)));
const LIT = ['....WWW....', '...WYYYW...', '...YWWWY...', '...YWWWY...', '...OYYYO...', '....BDB....', '....LBD....', '....LBD....', '....LBD....', '....LBD....', '....BDD....'];
const OUT = ['...SS......', '......SS...', '....SS.....', '...........', '....KKK....', '....KRK....', '....LBD....', '....LBD....', '....LBD....', '....LBD....', '....BDD....'];
/** Minecraft: a torch, burning or burnt out. */
export const Torch: MatchSign = ({ won }) => {
  const all = bits(won ? LIT : OUT, won ? { W: '#fffbd0', Y: '#ffd83a', O: '#ff9a2a', B: '#a87a45', D: '#7a5530', L: '#c99a5e' } : { S: '#d2d2da', K: '#55515c', R: '#8a5a50', B: '#847d7c', D: '#625d60', L: '#a29b98' });
  return <Drawn box="4 0 16 24" edge={all.map((b) => b && <path key={b.key} d={(b.props as { d: string }).d} fill="inherit" />)}>{all}</Drawn>;
};

/** The draft: a card, face up or face down. */
export const Card: MatchSign = ({ won }) => {
  const card = <rect x="4.600" y="1.800" width="14.800" height="20.400" rx="2" />;
  return (
    <Drawn box="3 0 18 24" edge={card}>
      <g fill={won ? '#fffaf0' : '#5a4a63'}>{card}</g>
      {won ? <><rect x="6.600" y="3.800" width="10.800" height="10" rx=".8" fill="#ff9a2c" /><path d="M12 4.800 13.200 7.500 16.100 7.800 13.900 9.700 14.600 12.600 12 11.100 9.400 12.600 10.100 9.700 7.900 7.800 10.800 7.500Z" fill="#fffbd6" /><path d="M7.200 16.400H16.800M7.200 19H13.600" stroke="#8a8398" strokeWidth="1.400" /></>
        : <><rect x="6.800" y="4" width="10.400" height="16" rx=".8" fill="none" stroke="#a593ad" strokeWidth="1.200" /><ellipse cx="12" cy="12" rx="2.600" ry="4.200" fill="#a593ad" /></>}
    </Drawn>
  );
};

/** Half of a laurel: a number between two of them is how many were won one after another. */
export const Laurel = ({ right = false }: { right?: boolean }) => (
  <svg viewBox="0 0 12 24" aria-hidden style={right ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M11 22.400C5.600 20.400 2.800 13.600 5.400 5" fill="none" stroke="currentColor" strokeWidth="1.400" strokeLinecap="round" />
    <path fill="currentColor" d="M5.400 6.400C3.600 4.600 4.200 2.200 6.200 .8 7.800 3 7.400 5.200 5.400 6.400ZM4.200 11.400C1.400 10.600 .4 8.400 1.200 6 4 7 5 9 4.200 11.400ZM4.600 10.400C5 7.600 6.800 6.400 9.200 6.600 9 9.400 7.400 10.800 4.600 10.400ZM4.800 16.400C1.800 16.400 .2 14.600 .2 12 3.200 12.200 4.800 13.800 4.800 16.400ZM5 15C4.800 12.200 6.200 10.600 8.600 10.200 9.200 13 7.800 14.800 5 15ZM7.400 20.800C4.400 21.600 2.400 20.400 1.600 18 4.600 17.200 6.600 18.400 7.400 20.800ZM7 19C6.200 16.200 7.400 14.400 9.800 13.600 10.800 16.400 9.600 18.200 7 19Z" />
  </svg>
);
