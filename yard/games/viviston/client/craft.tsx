// A ship of theirs, small, where a page of ours names it. Its picture is `client/art/craft/<id>.webp`. A ship that has none
// is a dark shape with the light of its people: nothing more is known of it from here.

import type { ReactNode } from "react";
import { painted } from "./art.ts";
import type { People } from "./peoples.ts";
import { LIGHT, peopleOf } from "./peoples.ts";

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

export function Craft({ id, w }: { readonly id: string; readonly w: number }) {
  const url = painted(`craft/${id}`);
  if (url !== null) return <img className="pl-craft" src={url} alt="" style={{ width: w, height: w * 0.7, objectFit: "contain" }} />;
  const people = peopleOf(id) ?? "melk";
  return <svg className="pl-craft" viewBox="0 0 120 84" width={w} height={w * 0.7} aria-hidden="true">{SHAPES[people](LIGHT[people])}</svg>;
}
