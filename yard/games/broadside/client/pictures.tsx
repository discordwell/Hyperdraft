// The drawn shapes: one picture for each kind of stop, each thing a card or an artifact does, and each control. All are
// drawn in a box of 48 in the colour of the text round them; `cut` is the colour of what is behind.

import type { CSSProperties, ReactNode } from "react";

const cut = { fill: "var(--cut, var(--game-abyss))" } as const;
const cutLine = { stroke: "var(--cut, var(--game-abyss))", fill: "none" } as const;
const line = (d: string, w = 4): ReactNode => <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const solid = (d: string): ReactNode => <path d={d} fill="currentColor" />;
const card = (x: number, y: number, turn = 0): ReactNode => <rect x={x} y={y} width={18} height={26} rx={2.5} transform={`rotate(${turn} ${x + 9} ${y + 13})`} fill="currentColor" stroke="var(--cut, var(--game-abyss))" strokeWidth={2} />;

const PICTURES = {
  // The kinds of stop.
  fight: <>{solid("M3 29H45L41 39H9ZM17 29V21H22V14H28V21H32V29ZM7 28V24H14V28ZM35 28V24H42V28Z")}{line("M25 14V6M8 25L2 22M41 25L47 22", 2.6)}</>,
  hard: <>{solid("M1 30H47L42 42H7ZM15 30V22H19V12H29V22H33V30ZM4 29V24H12V29ZM36 29V24H44V29ZM10 23V19H17V23ZM31 23V19H38V23Z")}{line("M24 12V3M5 25L0 22M43 25L48 22M11 20L6 17M37 20L42 17", 2.6)}{solid("M24 2L36 5.5L24 9Z")}<path d="M21 16H27M21 20H27" {...cutLine} strokeWidth={2} /></>,
  shop: <>{solid("M8 8H40L45 20A5.2 5.2 0 0 1 35 21A5.5 5.5 0 0 1 24 21A5.5 5.5 0 0 1 13 21A5.2 5.2 0 0 1 3 20ZM7 27H11V41H37V27H41V44H7ZM11 31H37V36H11Z")}<path d="M17 8L13 20M24 8V20M31 8L35 20" {...cutLine} strokeWidth={2.4} /></>,
  dock: <><circle cx={24} cy={8.5} r={4.5} fill="none" stroke="currentColor" strokeWidth={3.6} />{line("M24 13V42M15 19H33M8 29C9 38 16 42 24 42C32 42 39 38 40 29", 4.4)}{solid("M8 23L2 34L13 33ZM40 23L46 34L35 33Z")}</>,
  unknown: <>{line("M15 17A9.2 9.2 0 1 1 28.5 25C25 27 24 28.5 24 32", 6)}<circle cx={24} cy={41} r={3.8} fill="currentColor" /></>,
  find: <>{solid("M6 21C6 12 10 9 15 9H33C38 9 42 12 42 21ZM6 24H42V40H6Z")}<path d="M20 19H28V30H20Z" {...cut} /><circle cx={24} cy={25} r={2.2} fill="currentColor" /></>,
  boss: <>{solid("M9 25H39L31 46H17ZM15 25L18 12H30L33 25Z")}{line("M18 13L9 3M30 13L39 3M24 12V5M9 26L2 21M39 26L46 21", 3.4)}<path d="M16.5 29L22 32.5V35.5L17.5 34ZM31.5 29L26 32.5V35.5L30.5 34ZM20 16H28V19H20Z" {...cut} /></>,

  // What cards and artifacts do.
  hit: <>{solid("M14 18H29C37 18 42 21.5 45 24C42 26.5 37 30 29 30H14Z")}<path d="M18 18V30M22 18V30" {...cutLine} strokeWidth={1.8} />{line("M3 19H9M1 24H9M3 29H9", 2.4)}</>,
  rake: <>{line("M6 24L33 9M6 24H35M6 24L33 39", 2.6)}{[[37, 8], [40, 24], [37, 40]].map(([x, y]) => <circle key={y} cx={x} cy={y} r={5} fill="currentColor" />)}<circle cx={6} cy={24} r={4} fill="currentColor" /></>,
  wake: <>{solid("M24 17H34C41 18 45 24 45 24C45 24 41 30 34 31H24Z")}{line("M18 14L12 24L18 34M9 10L2 24L9 38", 3.4)}</>,
  shield: <>{solid("M24 4L41 10V23C41 34 33 41 24 45C15 41 7 34 7 23V10Z")}<path d="M24 10V39M12 22H36" {...cutLine} strokeWidth={2.2} /></>,
  aim: <><circle cx={24} cy={24} r={14} fill="none" stroke="currentColor" strokeWidth={3.4} />{line("M24 3V16M24 32V45M3 24H16M32 24H45", 3)}<circle cx={24} cy={24} r={3} fill="currentColor" /></>,
  mine: <><circle cx={24} cy={24} r={12.5} fill="currentColor" />{line("M24 4V11M24 37V44M4 24H11M37 24H44M10 10L15 15M33 33L38 38M38 10L33 15M15 33L10 38", 4)}<path d="M18 20A7 7 0 0 1 23 16" {...cutLine} strokeWidth={2.4} strokeLinecap="round" /></>,
  blast: <>{solid("M24 2L28.5 14L39 7L34.5 18L46 22L35 27L41 38L29.5 33.5L26 46L20.5 34.5L9 40L13.5 28L2 25L13 19.5L7 9L19 14Z")}<circle cx={24} cy={24} r={5} {...cut} /></>,
  helm: <><circle cx={24} cy={24} r={11.5} fill="none" stroke="currentColor" strokeWidth={4.2} />{line("M24 3V45M3 24H45M9.5 9.5L38.5 38.5M38.5 9.5L9.5 38.5", 3)}<circle cx={24} cy={24} r={4.5} fill="currentColor" /></>,
  draw: <>{card(7, 13, -14)}{card(17, 10)}{card(26, 13, 14)}</>,
  power: solid("M28 2L8 27H21L17 46L40 19H27Z"),
  heal: solid("M18 6H30V18H42V30H30V42H18V30H6V18H18Z"),
  gold: <><circle cx={24} cy={24} r={18} fill="currentColor" /><circle cx={24} cy={24} r={12.5} {...cutLine} strokeWidth={2.4} /><path d="M24 16L30 24L24 32L18 24Z" {...cut} /></>,
  leak: <>{solid("M19 6C12 17 8 23 8 30A11 11 0 0 0 30 30C30 23 26 17 19 6ZM36 3C33 8 31 11 31 14A5 5 0 0 0 41 14C41 11 39 8 36 3Z")}</>,
  weight: <><circle cx={24} cy={11} r={6} fill="none" stroke="currentColor" strokeWidth={4} />{solid("M14 17H34L42 43H6Z")}</>,
  upgrade: solid("M24 4L42 22H31V31H17V22H6ZM17 34H31V38H17ZM17 41H31V45H17Z"),
  remove: <><rect x={9} y={3} width={30} height={42} rx={4} fill="currentColor" /><path d="M17 17L31 31M31 17L17 31" {...cutLine} strokeWidth={5} strokeLinecap="round" /></>,
  copy: <>{card(9, 7)}{card(21, 15)}</>,
  hull: <>{solid("M3 17H45L38 36C33 41 15 41 10 36Z")}<path d="M9 24H39" {...cutLine} strokeWidth={2.2} />{solid("M15 14V9H33V14Z")}</>,
  price: <>{solid("M5 7H24L44 27L27 44L5 24Z")}<circle cx={14} cy={16} r={3.6} {...cut} /></>,
  spyglass: <>{solid("M3 27L15 21L19 30L7 36ZM17 20L31 13L36 24L21 30ZM33 11L42 6L48 21L39 25Z")}</>,
  hammer: <>{solid("M9 6H31L39 14V20H9Z")}{line("M21 20V43", 7)}</>,
  book: <>{solid("M5 8C12 5 19 6 23 10V42C19 38 12 37 5 40ZM43 8C36 5 29 6 25 10V42C29 38 36 37 43 40Z")}</>,

  // The bar and the controls.
  deck: <>{card(9, 13, -10)}{card(20, 9, 8)}</>,
  stack: <>{solid("M11 5H37V33H11Z")}{line("M12 38H36M12 44H36", 3)}<path d="M24 11L30 19L24 27L18 19Z" {...cut} /></>,
  spent: <>{card(6, 17, -38)}{card(25, 15, 32)}{card(15, 9, -6)}</>,
  chart: <>{solid("M4 11L17 6V37L4 42ZM19 6L30 11V42L19 37ZM32 11L44 6V37L32 42Z")}</>,
  undo: <>{line("M17 10L7 20L17 30M7 20H29A11 11 0 0 1 29 42H21", 5)}</>,
  go: line("M9 24H38M26 11L39 24L26 37", 5),
  right: line("M8 24H36M27 14L37 24L27 34", 4),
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
  hit: "hit", rake: "rake", wake: "wake", shield: "shield", aim: "aim", mine: "mine", blast: "blast", helm: "helm", draw: "draw", power: "power", energy: "power", hand: "draw", leak: "leak",
  gold: "gold", pay: "gold", heal: "heal", repair: "hammer", repairs: "hammer", hurt: "leak", hullMax: "hull", card: "deck", remove: "remove", upgrade: "upgrade", copy: "copy", draft: "deck", artifact: "find", offer: "spyglass", price: "price",
};
export const pictureOf = (verb: string): PictureName | null => OF_VERB[verb] ?? null;
