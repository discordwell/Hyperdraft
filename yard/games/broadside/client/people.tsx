// The people's faces, drawn small: whoever speaks is known before the line is read.

import type { ReactNode } from "react";
import type { Voice } from "../content/voices.ts";

const INK = "#22104a";
const pen = { fill: "none", stroke: INK, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const SKIN = { pale: "#ffe0cf", fair: "#ffcfae", tan: "#e8a878", brown: "#a9694a", deep: "#7d4a3a" } as const;

/** Each stands in a box of 64, cut off by its round edge. */
const FACES: Readonly<Record<Voice, { readonly back: string; readonly drawn: ReactNode }>> = {
  gloria: {
    back: "#ffe07a",
    drawn: <>
      <path d="M32 6C15 6 9 20 11 34C12 43 9 51 4 58L18 66H48L60 57C54 51 52 43 53 34C55 19 48 6 32 6Z" fill="#ff5f9a" />
      <path d="M48 47C56 48 62 53 66 60L52 66Z" fill="#e23f80" />
      <path d="M18 31C18 20 24 15 32 15S46 20 46 31C46 43 40 52 32 52S18 43 18 31Z" fill={SKIN.pale} />
      <path d="M17 27C20 17 27 14 36 15C30 18 24 21 17 27Z" fill="#fff2dc" />
      <path d="M13 27H31C31 38 27 41 22 41S13 37 13 27ZM33 27H51C51 37 47 41 42 41S33 38 33 27Z" fill={INK} />
      <path d="M17 30L23 30M37 30L43 30" stroke="#b9a7e8" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M26 46C29 43.5 31 45 32 45S35 43.5 38 46C35 50 29 50 26 46Z" fill="#d0244c" />
    </>,
  },
  pell: {
    back: "#c9bdf2",
    drawn: <>
      <path d="M12 66C13 56 20 52 32 52S51 56 52 66Z" fill="#7d9a5c" /><path d="M27 51H37L32 60Z" fill="#fffdf4" /><path d="M25 53L32 56L39 53V60L32 57L25 60Z" fill="#d0244c" />
      <path d="M21 28C21 14 25 9 32 9S43 14 43 28C43 42 39 53 32 53S21 42 21 28Z" fill={SKIN.fair} />
      <path d="M21 27C17 24 17 18 21 15C21 19 22 22 21 27ZM43 27C47 24 47 18 43 15C43 19 42 22 43 27Z" fill="#fffdf4" />
      <path d="M24 28Q27 31 30 28M34 28Q37 31 40 28M24 22L29 23M40 22L35 23M32 29V36L30 37" {...pen} />
      <path d="M26 41C28 38 31 40 32 40S36 38 38 41C35 42 29 42 26 41Z" fill="#fffdf4" /><path d="M29 45H35" {...pen} />
    </>,
  },
  moose: {
    back: "#ffb25a",
    drawn: <>
      <path d="M4 66C5 53 15 49 32 49S59 53 60 66Z" fill="#2c3f86" /><path d="M4 66C4 57 9 53 15 51L18 66ZM60 66C60 57 55 53 49 51L46 66Z" fill={SKIN.brown} />
      <path d="M16 26C16 13 23 8 32 8S48 13 48 26C48 41 42 51 32 51S16 41 16 26Z" fill={SKIN.brown} />
      <path d="M15 25C13 11 22 4 33 4S51 11 49 25C46 21 45 17 44 16C37 18 27 18 21 15C19 18 17 21 15 25Z" fill="#3b2040" />
      <path d="M25 25V28M39 25V28" {...pen} strokeWidth={4} /><path d="M21 19L28 20M43 19L36 20" {...pen} />
      <path d="M22 35H42C42 43 38 46 32 46S22 43 22 35Z" fill="#fffdf4" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M11 50C13 58 21 61 32 61S51 58 53 50" fill="none" stroke="#ffc31f" strokeWidth={5} /><rect x={5} y={44} width={12} height={15} rx={5} fill="#e02f49" /><rect x={47} y={44} width={12} height={15} rx={5} fill="#e02f49" />
    </>,
  },
  jo: {
    back: "#ffb3cd",
    drawn: <>
      <path d="M12 66C13 55 21 51 32 51S51 55 52 66Z" fill="#8d6bd8" /><circle cx={32} cy={8} r={8.5} fill="#f6f2ff" />
      <path d="M12 33C10 18 19 11 32 11S54 18 52 33C52 38 49 41 47 42H17C15 41 12 38 12 33Z" fill="#f6f2ff" />
      <path d="M17 33C17 22 24 19 32 19S47 22 47 33C47 45 41 53 32 53S17 45 17 33Z" fill={SKIN.pale} />
      <circle cx={24.5} cy={33} r={6.6} fill="#dff4ff" stroke={INK} strokeWidth={2.4} /><circle cx={39.5} cy={33} r={6.6} fill="#dff4ff" stroke={INK} strokeWidth={2.4} />
      <path d="M31 32Q32 31 33 32M18 24L27 23M46 24L37 23" {...pen} /><circle cx={25.5} cy={33} r={2.2} fill={INK} /><circle cx={40.5} cy={33} r={2.2} fill={INK} />
      <path d="M26 45Q32 48 39 43" {...pen} /><circle cx={21} cy={42} r={3} fill="#ffa9b8" /><circle cx={43} cy={42} r={3} fill="#ffa9b8" />
    </>,
  },
  sal: {
    back: "#8fd8c8",
    drawn: <>
      <path d="M3 66C5 54 15 50 32 50S59 54 61 66Z" fill="#e2622c" /><path d="M43 50C49 51 54 53 57 58L50 66H42Z" fill="#fffdf4" />
      <path d="M16 29C16 16 23 11 32 11S48 16 48 29C48 43 42 52 32 52S16 43 16 29Z" fill={SKIN.tan} />
      <path d="M14 30C10 13 21 6 32 6S54 13 50 30C48 24 45 19 41 18C36 21 25 21 21 18C18 20 16 24 14 30Z" fill="#8a3a2a" /><circle cx={32} cy={5} r={6} fill="#8a3a2a" />
      <path d="M9 22L22 27M55 22L42 27" stroke="#ffc31f" strokeWidth={4} strokeLinecap="round" /><path d="M9 22L12 23M55 22L52 23" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M25 30V32M39 30V32" {...pen} strokeWidth={4} /><path d="M26 42Q33 46 39 40" {...pen} /><path d="M20 38L25 40" stroke="#4a2a3a" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </>,
  },
  hitch: {
    back: "#a9d4ff",
    drawn: <>
      <path d="M8 66C9 54 18 49 32 49S55 54 56 66Z" fill="#a08a5c" /><path d="M23 48L32 60L41 48L47 56L37 66H27L17 56Z" fill="#c9b27a" />
      <path d="M19 29C19 18 25 14 32 14S45 18 45 29C45 42 40 51 32 51S19 42 19 29Z" fill={SKIN.fair} />
      <path d="M19 34C21 41 26 41 32 41S43 41 45 34C46 46 41 55 32 55S18 46 19 34Z" fill="#7a4a34" /><path d="M27 43Q32 46 37 43" stroke="#ffe0cf" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M8 21C18 25 46 25 56 21C52 17 47 17 45 16C44 6 39 4 32 4S20 6 19 16C17 17 12 17 8 21Z" fill="#6b4a8a" /><path d="M19 15C25 18 39 18 45 15V19C39 22 25 22 19 19Z" fill="#ffc31f" />
      <path d="M25 29Q27 27 29 29M35 29Q37 27 39 29" {...pen} />
    </>,
  },
  dunn: {
    back: "#ffd3b4",
    drawn: <>
      <path d="M7 66C9 54 18 50 32 50S55 54 57 66Z" fill="#2558d2" /><path d="M41 55L43 59L47 59.5L44 62L45 66L41 64L37 66L38 62L35 59.5L39 59Z" fill="#ffc31f" />
      <path d="M17 30C17 18 24 15 32 15S47 18 47 30C47 43 41 52 32 52S17 43 17 30Z" fill={SKIN.deep} />
      <path d="M13 21C11 11 20 5 32 5S53 11 51 21C45 18 19 18 13 21Z" fill="#2558d2" /><path d="M14 21C25 17 39 17 50 21C47 27 17 27 14 21Z" fill={INK} /><circle cx={32} cy={12} r={3.6} fill="#ffc31f" />
      <path d="M23 31H29M35 31H41M24 35Q26.5 36.5 29 35M35 35Q37.5 36.5 40 35" {...pen} /><path d="M25 42C28 39 31 41 32 41S36 39 39 42C36 44 28 44 25 42Z" fill={INK} />
    </>,
  },
  wes: {
    back: "#b8e986",
    drawn: <>
      <path d="M10 66C11 55 19 51 32 51S53 55 54 66Z" fill="#e02f49" /><rect x={37} y={57} width={13} height={7} rx={1.5} fill="#fffdf4" /><path d="M39 60.5H47" {...pen} strokeWidth={1.8} />
      <path d="M14 48C15 58 22 62 32 62S49 58 50 48" fill="none" stroke={INK} strokeWidth={4} /><rect x={9} y={42} width={10} height={13} rx={4.5} fill="#39c6ff" /><rect x={45} y={42} width={10} height={13} rx={4.5} fill="#39c6ff" />
      <path d="M18 30C18 19 24 15 32 15S46 19 46 30C46 42 41 52 32 52S18 42 18 30Z" fill={SKIN.tan} />
      <path d="M15 31C11 16 20 6 33 7S53 17 49 31C47 26 46 23 44 21C40 24 34 24 30 20C27 24 20 23 15 31Z" fill="#4a2f5c" />
      <circle cx={25.5} cy={32} r={2.6} fill={INK} /><circle cx={38.5} cy={32} r={2.6} fill={INK} /><path d="M22 26L28 25M42 26L36 25M28 42Q32 44 36 42" {...pen} />
    </>,
  },
};

/** Whoever has no face of their own: somebody at a wheel. */
const STRANGER = {
  back: "#d9cdf2",
  drawn: <>
    <path d="M9 66C10 54 19 50 32 50S54 54 55 66Z" fill="#39a7b8" /><path d="M17 29C17 17 24 13 32 13S47 17 47 29C47 42 41 52 32 52S17 42 17 29Z" fill={SKIN.tan} />
    <path d="M15 28C13 14 21 7 32 7S51 14 49 28C46 20 41 18 32 18S18 20 15 28Z" fill="#5a3a2a" /><path d="M26 29V32M38 29V32" {...pen} strokeWidth={4} /><path d="M26 41Q32 45 38 41" {...pen} />
  </>,
};

export function Face({ who, size }: { readonly who: string; readonly size: number }) {
  const { back, drawn } = (FACES as Readonly<Record<string, typeof STRANGER>>)[who] ?? STRANGER;
  return <svg className="bv-face" viewBox="0 0 64 64" width={size} height={size} style={{ background: back }} aria-hidden="true">{drawn}</svg>;
}
