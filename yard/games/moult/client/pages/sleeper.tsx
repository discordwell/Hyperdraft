// She lies by her fire and looks into it; the fire burns and she breathes. On Sleep her eyes shut, the gold goes blue, her
// back rises once and falls, and the fire sinks (rest.tsx holds the page for it). All of it is the painter's picture, cut
// as acts.ts cuts: what lies on the ground is one sheet, what lies above it another, which stretches a little as she draws
// breath, and each tongue of the fire is its own. Only her open eyes are drawn here.

import type { ReactNode } from "react";
import { Field } from "../book/Field.tsx";
import { Piece, Playing } from "./acted.tsx";
import type { At, Part } from "./acts.ts";
import { usePace } from "./goes.tsx";
import { SHAPES } from "./pictures.ts";
import { SLEEPS } from "./times.ts";

/** Where the ground begins under her, in the picture's own measure (2000 wide). */
const LIES = 540;
const ABOVE: readonly At[] = [[-20, -40], [2020, -40], [2020, LIES + 1], [-20, LIES + 1]], BELOW: readonly At[] = [[0, LIES], [2000, LIES], [2000, 720], [0, 720]];
/** Three tongues from left to right, each about its own foot. */
const TONGUES: readonly { readonly cut: readonly At[]; readonly pin: At; readonly ms: number; readonly to: string }[] = [
  { cut: [[536, 546], [574, 540], [586, 562], [579, 600], [584, 629], [574, 652], [552, 648], [538, 622]], pin: [566, 646], ms: 430, to: "skewX(5deg) scaleY(.9)" },
  { cut: [[584, 629], [578, 600], [592, 574], [597, 540], [604, 508], [626, 508], [648, 560], [642, 610], [620, 622], [604, 622], [590, 642], [574, 652]], pin: [600, 640], ms: 560, to: "skewX(-6deg) scaleY(1.06)" },
  { cut: [[640, 624], [650, 584], [670, 584], [670, 622], [650, 645], [626, 642]], pin: [646, 640], ms: 370, to: "skewX(7deg) scaleY(1.14)" },
];
/** Grass where the fire was, for when it is low. */
const GRASS = "M537 548 L574 540 L589 560 L603 510 L627 510 L649 560 L669 582 L671 624 L650 640 L637 630 L622 617 L604 620 L590 637 L575 647 L556 646 L539 628z";

export function Sleeper(props: { readonly url: string; readonly w: number; readonly asleep: boolean; readonly act: number }): ReactNode {
  const { url, w, asleep, act } = props, pace = usePace(), shape = SHAPES["page/rest-1"]!, h = 2000 / shape;
  const breath: Part = { pin: [1000, LIES], does: asleep ? { after: 60, ms: SLEEPS.breath, ease: "ease-in-out", frames: [[0, "none"], [0.46, "scaleY(1.03)"], [1, "none"]] } : { after: 0, ms: 2300, ease: "ease-in-out", over: true, frames: ["none", "scaleY(1.008)"] } };
  const low: Part = { pin: [600, 648], ...(asleep ? { does: { after: 120, ms: SLEEPS.sinks, ease: "ease-in", frames: ["none", "scaleY(.3)"] } } : {}) };
  return (
    <>
      {/* The night of a gold field is the blue one, and of a blue one the dark. */}
      {asleep && act < 3 && <div className="m-night" style={{ animationDuration: `${SLEEPS.dusk * pace}ms` }}><Field of={act === 1 ? "blue" : "dark"} /></div>}
      <div className="m-acted m-sleeper" data-of="page/rest-1" style={{ top: "auto", height: w / shape }}>
        <Playing.Provider value={{ url, h, u: w / 2000, pace, on: true }}>
          <Piece part={{ cut: BELOW }} />
          <Piece key={asleep ? "sleeps" : "wakes"} part={breath}>
            <Piece part={{ cut: ABOVE }} />
            <svg viewBox={`0 0 2000 ${h}`} data-asleep={asleep ? "" : undefined}>
              <g fill="#eadcc0" stroke="#3a2a1c" strokeWidth="2.6" strokeLinejoin="round">
                <path d="M461 267 C464 243 488 222 514 227 C514 247 492 266 461 267z" /><path d="M537 209 C538 189 555 174 576 180 C577 198 561 212 537 209z" />
              </g>
              <g fill="none" stroke="#3a2a1c" strokeWidth="5" strokeLinecap="round"><path d="M461 266 C465 243 488 222 514 227" /><path d="M538 206 C540 188 556 174 576 180" /></g>
              <g fill="#4b3a28"><circle cx="487" cy="247" r="9" /><circle cx="556" cy="195" r="8" /></g><g fill="#eadcc0"><circle cx="490" cy="243" r="2.2" /><circle cx="559" cy="191" r="2" /></g>
            </svg>
          </Piece>
          <svg viewBox={`0 0 2000 ${h}`}><path d={GRASS} fill="#676847" /></svg>
          <Piece key={asleep ? "sinks" : "burns"} part={low}>
            {TONGUES.map((t, i) => <Piece key={i} part={{ cut: t.cut, pin: t.pin, does: { after: 0, ms: t.ms, ease: "ease-in-out", over: true, frames: ["none", t.to] } }} />)}
          </Piece>
        </Playing.Provider>
      </div>
    </>
  );
}
