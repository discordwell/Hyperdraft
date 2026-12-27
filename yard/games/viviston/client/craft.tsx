// A ship of theirs, small, where a page of ours names it: the very picture the fight shows, its own or that of whoever
// stands for it. What is no ship, a line or a shutter, is a dark shape with the light of its people.

import type { CSSProperties, ReactNode } from "react";
import { endless, isLevel, smallShip } from "../look/ships.ts";
import { useSoftly } from "../look/softly-page.ts";
import { painted } from "./art.ts";
import type { People } from "./peoples.ts";
import { LIGHT, peopleOf, standIn } from "./peoples.ts";

const HULL = "#1a2026";
const EDGE = "#7d8b94";
/** Each comes at us from the right, bow first, the sun on its upper left. */
const SHAPES: Readonly<Record<People, (light: string) => ReactNode>> = {
  melk: (light) => (
    <>
      {[34, 41, 48].map((y) => <g key={y} stroke={light} strokeLinecap="round"><path d={`M101 ${y}H113`} strokeWidth={6} opacity={0.28} /><path d={`M100 ${y}H106`} strokeWidth={3} /></g>)}
      <path d="M2 37L34 32L39 28L57 28L61 24L79 26L83 30L101 29V54L84 54L79 58L57 56L51 52L34 51L5 49L30 43Z" fill={HULL} />
      <path d="M2 37L34 32L39 28L57 28L61 24L79 26L83 30L101 29M2 37L30 43" fill="none" stroke={EDGE} strokeWidth={1.4} />
      <path d="M45 28V52M66 25V57M85 30V54" stroke="#04060a" strokeWidth={1.4} />
    </>
  ),
  bitaxi: (light) => (
    <>
      <path d="M50 41L92 9L84 34L108 19L96 39ZM46 46L78 76L78 54L102 68L92 46Z" fill={HULL} />
      <path d="M50 41L92 9M66 40L108 19M46 46L78 76M62 47L102 68" stroke={EDGE} strokeWidth={1.5} fill="none" />
      <path d="M2 47L52 38L108 38L116 43L104 48L54 49Z" fill={HULL} /><path d="M2 47L52 38L108 38" fill="none" stroke="#b9b6a6" strokeWidth={1.6} />
      <path d="M56 43.4H102" stroke={light} strokeWidth={10} opacity={0.24} strokeLinecap="round" /><path d="M56 43.4H102" stroke={light} strokeWidth={4.6} strokeDasharray="7 2.6" />
    </>
  ),
  court: (light) => (
    <>
      <path d="M2 42L60 35L118 42L60 49Z" fill={HULL} /><path d="M2 42L60 35L118 42" fill="none" stroke={EDGE} strokeWidth={1.4} />
      <path d="M26 42.6H94" stroke={light} strokeWidth={1.8} />
    </>
  ),
};

const NO_SHIP: ReadonlySet<string> = new Set(["station", "cable"]);
/** The address of its picture; null for what is no ship. */
export const craftOf = (id: string): string | null => painted(`foe/${id}`) ?? (NO_SHIP.has(id) ? null : painted(`foe/${standIn(id)}`));

/** By so many degrees it is turned on a page. */
export const turnedBy = (id: string): number => (isLevel(id) ? 0 : -13);
export function Craft({ id, w, n = 0, dead = false, own = false, afar = false }: { readonly id: string; readonly w: number; /** Which of its fight it is: the corvettes beside one another are not the same. */ readonly n?: number; /** Nothing on it is lit any more. */ readonly dead?: boolean; /** Nobody stands in for it: without a picture of its own it is the dark shape of its people. So it is with whoever ends an act, for another ship there would be another end (asked for so, 2026-12-23). */ readonly own?: boolean; /** It lies on the map. */ readonly afar?: boolean }) {
  // On trial a ship is the very one that is met then (asked for so, 2026-12-23).
  const its = smallShip(id, n, own, afar), corvette = useSoftly(its ?? []);
  if (its !== null) return <span className="pl-craft" data-ship={id} data-endless={endless(id) || undefined} data-level={isLevel(id) || undefined} data-dead={dead || undefined} style={{ display: "inline-block", width: w, height: w * 0.7, rotate: `${turnedBy(id)}deg`, background: corvette.map((x) => `url("${x}") center / contain no-repeat`).join() }} />;
  const url = own ? painted(`foe/${id}`) : craftOf(id);
  if (url !== null) return <img className="pl-craft" data-dead={dead || undefined} src={url} alt="" style={{ width: w, height: w * 0.7, objectFit: "contain" }} />;
  const people = peopleOf(id) ?? "melk";
  return <svg className="pl-craft" viewBox="0 0 120 84" width={w} height={w * 0.7} aria-hidden="true">{SHAPES[people](dead ? "transparent" : LIGHT[people])}</svg>;
}

/** What is left of it in a hand, `n` the wreck's number there: broken across, and dark. */
export const Wreck = ({ id, n, w }: { readonly id: string; readonly n: number; readonly w: number }) => (
  <span className="hf-wreck-of" style={{ width: w, height: w * 0.7, "--turn": `${(n % 2 === 0 ? 1 : -1) * (9 + 4 * (n % 3))}deg` } as CSSProperties} aria-hidden="true"><Craft id={id} w={w} dead /><Craft id={id} w={w} dead /></span>
);

/** A piece off one of their ships, of which there is no picture yet: only whose it was (asked for by the lead, 2026-12-23). */
const PIECES: Readonly<Record<People, (light: string) => ReactNode>> = {
  // Plate, bolted over a seam that is still hot.
  melk: (light) => (
    <>
      <path d="M17 63L30 27L56 15L83 31L80 66L58 85L32 81Z" fill={HULL} /><path d="M17 63L30 27L56 15L83 31" fill="none" stroke={EDGE} strokeWidth={1.5} />
      <path d="M25 72L41 57L38 44L57 36L61 24" fill="none" stroke={light} strokeWidth={6} opacity={0.22} strokeLinejoin="round" /><path d="M25 72L41 57L38 44L57 36L61 24" fill="none" stroke={light} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M52 44L73 38L70 61L55 70Z" fill="#232b33" stroke={EDGE} strokeWidth={1} /><g fill={EDGE}><circle cx={56} cy={48} r={1.7} /><circle cx={69} cy={43.5} r={1.7} /><circle cx={67} cy={58} r={1.7} /><circle cx={57} cy={64} r={1.7} /></g>
    </>
  ),
  // A spar with its blades set along it, and one bead of glass.
  bitaxi: (light) => (
    <>
      <path d="M33 63L22 25L43 53ZM45 52L38 16L56 43ZM57 41L55 13L69 32Z" fill={HULL} /><path d="M33 63L22 25M45 52L38 16M57 41L55 13" stroke={EDGE} strokeWidth={1.4} />
      <path d="M10 85Q48 60 88 16Q62 66 14 89Z" fill={HULL} /><path d="M10 85Q48 60 88 16" fill="none" stroke="#b9b6a6" strokeWidth={1.7} />
      <circle cx={57} cy={63} r={11} fill={light} opacity={0.16} /><circle cx={57} cy={63} r={5.4} fill={light} opacity={0.85} /><path d="M54 60.6A4 4 0 0 1 58 59.4" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.2} />
    </>
  ),
  // Staves in their rank, one of them with its line of light.
  court: (light) => (
    <>
      {[29, 50, 71].map((x) => <g key={x}><path d={`M${x} 8L${x + 6} 50L${x} 92L${x - 6} 50Z`} fill={HULL} /><path d={`M${x} 92L${x - 6} 50L${x} 8`} fill="none" stroke={EDGE} strokeWidth={1.3} /></g>)}
      <path d="M50.6 26V74" stroke={light} strokeWidth={1.7} />
    </>
  ),
};
export const Piece = ({ people }: { readonly people: People }) => <svg className="hf-piece" viewBox="0 0 100 100" aria-hidden="true">{PIECES[people](LIGHT[people])}</svg>;
