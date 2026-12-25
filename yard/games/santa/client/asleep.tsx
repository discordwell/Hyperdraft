// Somebody asleep at a desk, at the back of the room at the right, till there is a picture of them (art-runs/yard-santa/devs): the chair, the back, the
// cheek beside the keyboard, and a screen with the same ten lights as his, all out. Whose colours they are goes by their name.

import { LimitStrip } from "./light.tsx";
import { INK } from "./skin.tsx";

const SKIN = ["#8a5a3c", "#c98f6b", "#e0b08e", "#6b4530"], HAIR = [INK.ink, "#3b2a22", "#76839a", "#7a3f24"], WOOL = ["#5b1f2c", INK.fir, INK.mid, "#4b566b", "#65708a"];
const of = (id: string, n: number): number => [...id].reduce((k, c) => (k * 31 + c.charCodeAt(0)) >>> 0, n) % 997;

/** 300 by 200, its foot on the floor, `u` times as large. */
export function Asleep({ who, u }: { readonly who: string; readonly u: number }) {
  const skin = SKIN[of(who, 7) % SKIN.length]!, hair = HAIR[of(who, 3) % HAIR.length]!, wool = WOOL[of(who, 11) % WOOL.length]!, long = of(who, 5) % 2 === 0;
  return (
    <div style={{ position: "relative", width: 300 * u, height: 200 * u }}>
      <svg width={300 * u} height={200 * u} viewBox="0 0 300 200" aria-hidden="true" stroke={INK.ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" style={{ display: "block", overflow: "visible" }}>
        <path d="M58 82C50 82 48 90 50 100L60 154H72L70 88C69 84 64 82 58 82Z" fill={INK.night} /><path d="M62 154H128V165H62Z" fill={INK.night} /><path d="M96 165V186M70 196L96 184L122 196" fill="none" strokeWidth="7" />
        <path d="M92 146C120 142 150 146 164 152L160 194H138L136 168L96 166Z" fill={INK.night} /><path d="M136 190H164C172 190 174 198 174 199H136Z" fill={INK.ink} />
        <path d="M76 164C68 124 84 88 124 82C152 78 170 92 172 114H124C126 132 126 148 122 164Z" fill={wool} /><path d="M76 164C74 132 88 104 112 96C102 116 98 140 100 164Z" fill={INK.ink} stroke="none" opacity="0.45" />
        <path d="M118 112H300V124H118Z" fill={INK.mid} /><path d="M118 124H300V132H128Z" fill={INK.night} /><path d="M136 132H150V199H136ZM276 132H290V199H276Z" fill={INK.room} />
        <path d="M206 112L212 105H250L254 112Z" fill={INK.grey} strokeWidth="3" />
        {long && <path d="M160 74C146 84 146 104 150 113H166Z" fill={hair} />}
        <path d="M164 84C168 74 184 72 193 80C202 88 202 102 194 110H168C160 104 160 92 164 84Z" fill={skin} /><path d="M158 100C152 84 160 66 180 66C192 66 200 74 200 84C190 80 182 82 178 88C174 94 168 98 166 106Z" fill={hair} />
        <path d="M183 97C186 99 189 99 192 97M184 107H190" fill="none" strokeWidth="2.500" /><path d="M126 98C146 92 170 102 204 105C212 106 212 113 204 113H132Z" fill={wool} /><path d="M200 105C210 104 218 107 216 113H202Z" fill={skin} strokeWidth="3" />
        <path d="M250 112V100H262V112" fill={INK.ink} /><path d="M210 44L294 34V102L210 98Z" fill={INK.ink} strokeWidth="5" /><path d="M216 50L288 41V95L216 92Z" fill={INK.night} stroke={INK.mid} strokeWidth="2" />
      </svg>
      {u > 0.4 && <span style={{ position: "absolute", left: 217 * u, top: 63 * u, transform: "skewY(-4deg)" }}><LimitStrip left={0} h={Math.max(5, 7 * u)} /></span>}
    </div>
  );
}
