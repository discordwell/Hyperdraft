// The drawn shapes: one picture for each kind of stop, each thing a card or an artifact does, and each control. All are
// drawn in a box of 48 in the colour of the text round them; `cut` is the colour of what is behind.

import type { CSSProperties, ReactNode } from "react";

const cut = { fill: "var(--cut, var(--game-paper))" } as const;
const cutLine = { stroke: "var(--cut, var(--game-paper))", fill: "none" } as const;
const line = (d: string, w = 4): ReactNode => <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const solid = (d: string): ReactNode => <path d={d} fill="currentColor" />;
const card = (x: number, y: number, turn = 0): ReactNode => <rect x={x} y={y} width={18} height={26} rx={2.5} transform={`rotate(${turn} ${x + 9} ${y + 13})`} fill="currentColor" stroke="var(--cut, var(--game-paper))" strokeWidth={2} />;

const PICTURES = {
  // The kinds of stop.
  fight: <>{solid("M14 7H34L39 21H43Q46 21 46 25V37H43V41Q43 43 41 43H36Q34 43 34 41V37H14V41Q14 43 12 43H7Q5 43 5 41V37H2V25Q2 21 5 21H9Z")}<path d="M17 11H31L34 21H14Z" {...cut} /><circle cx={11} cy={29} r={4.6} {...cut} /><circle cx={37} cy={29} r={4.6} {...cut} /><path d="M19 27H29V31H19Z" {...cut} /></>,
  hard: <>{solid("M14 5H34L39 17L47 13V37H43V41Q43 43 41 43H36Q34 43 34 41V38H14V41Q14 43 12 43H7Q5 43 5 41V37H1V13L9 17Z")}<path d="M17 9H31L33.4 16H14.6Z" {...cut} /><path d="M5 20L18 25.5A6.6 6.6 0 0 1 5 25.5ZM43 20L30 25.5A6.6 6.6 0 0 0 43 25.5Z" {...cut} /><path d="M14 36L16.5 31L19 36L21.5 31L24 36L26.5 31L29 36L31.5 31L34 36" {...cutLine} strokeWidth={2.2} strokeLinejoin="round" /></>,
  shop: <><path d="M8 43V9Q8 4 13 4H25Q30 4 30 9V43Z" fill="currentColor" /><rect x={4} y={40} width={30} height={5} rx={1.5} fill="currentColor" /><rect x={12.5} y={9} width={13} height={10} rx={1.5} {...cut} />{line("M30 25H33Q36.5 25 36.5 28.5V34Q36.5 38 40 38T43.5 34V18L37 11", 3.4)}</>,
  dock: <g transform="rotate(45 24 24)"><path d="M20 14H28V36H20Z" fill="currentColor" /><circle cx={24} cy={9} r={10} fill="currentColor" /><circle cx={24} cy={40} r={7} fill="currentColor" /><path d="M20 -4H28V9.5L24 12.5L20 9.5Z" {...cut} /><circle cx={24} cy={40} r={2.8} {...cut} /></g>,
  unknown: <>{solid("M15 21L22 6Q23 4 25.5 4.6Q28.6 5.6 28.2 9.5L27 18H38.5Q43 18 42.5 22.4L40 38.5Q39 43 34.5 43H20Q17 43 15 40.5Z")}<rect x={4} y={20.5} width={8} height={22} rx={2} fill="currentColor" /></>,
  find: <>{solid("M7 16H41L44 42Q44 45 41 45H7Q4 45 4 42Z")}{line("M16 17V12Q16 4 24 4T32 12V17", 3.4)}<path d="M24 29C18 29 14 22.5 18 21.5C21.5 21 23.4 25 24 29C24.6 25 26.5 21 30 21.5C34 22.5 30 29 24 29L19.5 38M24 29L28.5 38" {...cutLine} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round" /></>,
  boss: <>{solid("M7 9Q7 3 13 3H35Q41 3 41 9V17H45V26H41V40H39V43Q39 45 37 45H33Q31 45 31 43V40H17V43Q17 45 15 45H11Q9 45 9 43V40H7V26H3V17H7Z")}<path d="M11 13H37V25H11Z" {...cut} /><path d="M24 13V25" fill="none" stroke="currentColor" strokeWidth={2.4} /><circle cx={13} cy={32} r={3.4} {...cut} /><circle cx={35} cy={32} r={3.4} {...cut} /><path d="M19.5 30H28.5M19.5 34H28.5M18 8H30" {...cutLine} strokeWidth={2.4} /></>,

  // What cards and artifacts do.
  hit: <>{solid("M3 20H15C22 20 26 15 29 7V41C26 33 22 28 15 28H3Z")}{line("M35 18Q38 24 35 30M40 12Q47 24 40 36", 3.4)}</>,
  bumper: <>{solid("M3 19C3 15 7 14 11 14H37C41 14 45 15 45 19V29C45 33 41 34 37 34H11C7 34 3 33 3 29Z")}<path d="M17 20H31V28H17Z" {...cut} /><circle cx={9.5} cy={24} r={3} {...cut} /><circle cx={38.5} cy={24} r={3} {...cut} /></>,
  flame: <>{solid("M25 2C27 12 39 17 39 30A15 15 0 0 1 9 30C9 23 13 20 15 14C18 18 19 20 21 21C22 15 21 9 25 2Z")}<path d="M24 25C28 30 30 32 30 36A6 6 0 0 1 18 36C18 32 22 30 24 25Z" {...cut} /></>,
  gascan: <>{solid("M8 16H28L38 24V45H8Z")}{line("M12 15V8H23V15M33 19L43 10", 3.6)}<path d="M23 24C27 30 29 32 29 35A6 6 0 0 1 17 35C17 32 19 30 23 24Z" {...cut} /></>,
  shove: solid("M3 19H18V10L33 24L18 38V29H3ZM37 7H44V41H37Z"),
  cone: <>{solid("M21 4H27L37 38H11ZM5 39H43V45H5Z")}<path d="M17.5 17H30.5M14.5 28H33.5" {...cutLine} strokeWidth={3.6} /></>,
  tar: solid("M4 35C4 29 11 28 16 29C19 24 30 24 33 28C40 27 45 31 44 36C43 42 34 43 26 42C16 44 4 42 4 35ZM23 3C18 11 16 13 16 17A7 7 0 0 0 30 17C30 13 28 11 23 3Z"),
  tracks: <>{line("M9 45C9 33 21 30 21 18V4M25 45C25 33 37 30 37 18V4", 6)}<path d="M4 12H44M4 21H44M4 30H44M4 39H44" {...cutLine} strokeWidth={2} /></>,
  smoke: solid("M13 40A10 10 0 0 1 12 20A12 12 0 0 1 35 16A12 12 0 0 1 35 40Z"),
  grille: line("M7 7V41M41 7V41M7 15H41M7 24H41M7 33H41M18 15V33M30 15V33", 4.2),
  hook: <><circle cx={24} cy={8} r={4.5} fill="none" stroke="currentColor" strokeWidth={3.6} />{line("M24 13V21C34 21 36 30 33 36C29 43 17 43 14 34", 5)}</>,
  beams: <>{solid("M21 9C9 9 5 17 5 24C5 31 9 39 21 39Z")}{line("M28 14L43 9M28 24H45M28 34L43 39", 4)}</>,
  alarm: solid("M24 4C15 4 12 13 12 21C12 29 9 32 6 35H42C39 32 36 29 36 21C36 13 33 4 24 4ZM19 38H29A5 5 0 0 1 19 38Z"),
  dial: <>{line("M9 38A19 19 0 1 1 39 38M24 27L34 15", 4.6)}<circle cx={24} cy={27} r={4.5} fill="currentColor" /></>,
  speed: line("M7 9L21 24L7 39M24 9L38 24L24 39", 6),
  brake: <>{solid("M16 4H32L44 16V32L32 44H16L4 32V16Z")}<path d="M13 24H35" fill="none" stroke="var(--cut, #fff)" strokeWidth={7} /></>,
  bend: line("M12 43V28C12 19 18 14 26 14H39M29 4L39 14L29 24", 5.4),
  spin: <>{line("M37 17A16 16 0 1 0 40 26", 5.4)}{solid("M42 6V22H26Z")}</>,
  back: line("M6 14H40M31 5L40 14L31 23M42 34H8M17 25L8 34L17 43", 4.6),
  again: <>{line("M9 21A16 16 0 0 1 35 14M39 27A16 16 0 0 1 13 34", 5)}{solid("M41 5V20H26ZM7 43V28H22Z")}</>,
  ticket: <>{solid("M10 3H38V45L33 41L28.5 45L24 41L19.5 45L15 41L10 45Z")}<path d="M16 12H32M16 20H32M16 28H25" {...cutLine} strokeWidth={3} /></>,
  shield: <>{solid("M24 4L41 10V23C41 34 33 41 24 45C15 41 7 34 7 23V10Z")}<path d="M24 10V39M12 22H36" {...cutLine} strokeWidth={2.2} /></>,
  aim: <><circle cx={24} cy={24} r={14} fill="none" stroke="currentColor" strokeWidth={3.4} />{line("M24 3V16M24 32V45M3 24H16M32 24H45", 3)}<circle cx={24} cy={24} r={3} fill="currentColor" /></>,
  mine: <><circle cx={24} cy={24} r={12.5} fill="currentColor" />{line("M24 4V11M24 37V44M4 24H11M37 24H44M10 10L15 15M33 33L38 38M38 10L33 15M15 33L10 38", 4)}<path d="M18 20A7 7 0 0 1 23 16" {...cutLine} strokeWidth={2.4} strokeLinecap="round" /></>,
  blast: <>{solid("M24 2L28.5 14L39 7L34.5 18L46 22L35 27L41 38L29.5 33.5L26 46L20.5 34.5L9 40L13.5 28L2 25L13 19.5L7 9L19 14Z")}<circle cx={24} cy={24} r={5} {...cut} /></>,
  helm: <><circle cx={24} cy={24} r={18} fill="none" stroke="currentColor" strokeWidth={5} />{line("M7 22L18 24M41 22L30 24M24 30V41", 5)}<circle cx={24} cy={24} r={6.5} fill="currentColor" /></>,
  draw: <>{card(7, 13, -14)}{card(17, 10)}{card(26, 13, 14)}</>,
  power: solid("M28 2L8 27H21L17 46L40 19H27Z"),
  heal: solid("M18 6H30V18H42V30H30V42H18V30H6V18H18Z"),
  gold: <><circle cx={24} cy={24} r={18} fill="currentColor" /><circle cx={24} cy={24} r={12.5} {...cutLine} strokeWidth={2.4} /><path d="M24 16L30 24L24 32L18 24Z" {...cut} /></>,
  /** Money itself, in its own colours wherever it lies. */
  coin: <><circle cx={24} cy={24} r={20} fill="var(--game-ink)" /><circle cx={24} cy={24} r={16.5} fill="var(--game-gold)" /><path d="M24 14V34M19 18.5H26.5A3.7 3.7 0 0 1 26.5 24H21.5A3.7 3.7 0 0 0 21.5 29.5H29" fill="none" stroke="var(--game-ink)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></>,
  leak: <>{solid("M19 6C12 17 8 23 8 30A11 11 0 0 0 30 30C30 23 26 17 19 6ZM36 3C33 8 31 11 31 14A5 5 0 0 0 41 14C41 11 39 8 36 3Z")}</>,
  upgrade: solid("M24 4L42 22H31V31H17V22H6ZM17 34H31V38H17ZM17 41H31V45H17Z"),
  remove: <><rect x={9} y={3} width={30} height={42} rx={4} fill="currentColor" /><path d="M17 17L31 31M31 17L17 31" {...cutLine} strokeWidth={5} strokeLinecap="round" /></>,
  copy: <>{card(9, 7)}{card(21, 15)}</>,
  hull: <>{solid("M3 17H45L38 36C33 41 15 41 10 36Z")}<path d="M9 24H39" {...cutLine} strokeWidth={2.2} />{solid("M15 14V9H33V14Z")}</>,
  price: <>{solid("M5 7H24L44 27L27 44L5 24Z")}<circle cx={14} cy={16} r={3.6} {...cut} /></>,
  spyglass: <>{solid("M3 27L15 21L19 30L7 36ZM17 20L31 13L36 24L21 30ZM33 11L42 6L48 21L39 25Z")}</>,
  hammer: <>{solid("M9 6H31L39 14V20H9Z")}{line("M21 20V43", 7)}</>,
  book: <>{solid("M5 8C12 5 19 6 23 10V42C19 38 12 37 5 40ZM43 8C36 5 29 6 25 10V42C29 38 36 37 43 40Z")}</>,

  /** A horn, and one that means it. */
  horn: <>{solid("M3 20H13C22 20 27 14 30 7V41C27 34 22 28 13 28H3Z")}{line("M36 18Q39 24 36 30", 3.6)}</>,
  hornLoud: <>{solid("M1 20H10C18 20 22 14 25 7V41C22 34 18 28 10 28H1Z")}{line("M31 18Q34 24 31 30M36 13Q41.5 24 36 35M41 8Q49 24 41 40", 3.4)}</>,

  // The bar and the controls.
  deck: <>{card(9, 13, -10)}{card(20, 9, 8)}</>,
  stack: <>{solid("M11 5H37V33H11Z")}{line("M12 38H36M12 44H36", 3)}<path d="M24 11L30 19L24 27L18 19Z" {...cut} /></>,
  spent: <>{card(6, 17, -38)}{card(25, 15, 32)}{card(15, 9, -6)}</>,
  chart: <>{solid("M4 11L17 6V37L4 42ZM19 6L30 11V42L19 37ZM32 11L44 6V37L32 42Z")}</>,
  undo: <>{line("M17 10L7 20L17 30M7 20H29A11 11 0 0 1 29 42H21", 5)}</>,
  go: line("M9 24H38M26 11L39 24L26 37", 5),
  right: line("M8 24H36M27 14L37 24L27 34", 4),
  clipboard: <>{solid("M9 8H39V45H9Z")}<path d="M16 25L22 31L33 18" {...cutLine} strokeWidth={5} strokeLinecap="round" /><path d="M17 3H31V12H17Z" fill="currentColor" stroke="var(--cut, var(--game-abyss))" strokeWidth={2.4} /></>,
  tick: line("M8 26L19 37L40 12", 7),
  close: line("M11 11L37 37M37 11L11 37", 5),
  flag: <>{line("M12 5V45", 4)}{solid("M14 6H40L33 15L40 24H14Z")}</>,
  clock: <><circle cx={24} cy={24} r={18} fill="none" stroke="currentColor" strokeWidth={4} />{line("M24 13V24L32 29", 4)}</>,
} as const satisfies Record<string, ReactNode>;

export type PictureName = keyof typeof PICTURES;

export function Picture(props: { readonly name: PictureName; readonly size: number | string; readonly className?: string; readonly style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 48 48" width={props.size} height={props.size} className={props.className} style={{ flex: "none", display: "block", overflow: "visible", ...props.style }} aria-hidden="true">
      {PICTURES[props.name]}
    </svg>
  );
}

/** A picture's marks for a drawing that has a box of its own. */
export const marksOf = (name: PictureName): ReactNode => PICTURES[name];

/** The picture of each verb; a verb with none is told by the card's other verbs. */
const OF_VERB: Readonly<Record<string, PictureName>> = {
  hit: "hit", run: "speed", wait: "clock", tally: "flag", spill: "helm", drill: "power", again: "again", push: "shove", crash: "blast", bumper: "bumper", bumpers: "bumper",
  burn: "flame", bellows: "gascan", flash: "blast", hot: "flame", spark: "flame", reload: "again", far: "spyglass", cones: "cone", tar: "tar", keep: "tracks", smoke: "smoke",
  prow: "grille", tow: "hook", mute: "beams", answer: "alarm", top: "dial", skid: "spin", back: "back", bend: "bend", gas: "speed", keel: "bend", wheel: "helm", bell: "helm",
  loud: "hit", draw: "draw", hand: "draw", sides: "stack", trunk: "find", parade: "flag", leak: "ticket",
  blind: "beams", dare: "aim", stare: "aim", decoy: "aim", feud: "aim", met: "flag", hold: "clock", kindle: "flame", over: "blast", pile: "blast", spin: "spin", about: "spin", donut: "spin", through: "right", speed: "speed",
  burst: "shove", heavy: "shove", echo: "copy", fuel: "gascan", full: "stack", haze: "shield", litter: "cone", plow: "grille", recall: "undo", renew: "clipboard", save: "power", slick: "tar", taste: "back",
  gold: "gold", pay: "gold", heal: "heal", repair: "hammer", repairs: "hammer", hurt: "leak", hullMax: "hull", card: "deck", remove: "remove", upgrade: "upgrade", copy: "copy", draft: "deck", artifact: "find", offer: "spyglass", price: "price",
};
export const pictureOf = (verb: string): PictureName | null => OF_VERB[verb] ?? null;
