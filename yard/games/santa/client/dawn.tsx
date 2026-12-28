// The end of a night. Won: the house of everybody on the list, a window each: lit, with a name, where one found a reset on the keyboard. Lost: the
// dawn over the roofs (lost.tsx), and no tokens left.

import { EndingParts } from "../../../packages/shell/src/app/Ending.tsx";
import { DEVELOPERS, type Developer } from "../content/developers.ts";
import { LostScene } from "./lost.tsx";
import type { Size } from "./ink.tsx";
import { Fir, Page, Sleeper, rnd } from "./ink.tsx";
import { LAST_HOUSE } from "./board.ts";
import { LimitStrip } from "./light.tsx";
import { Scene, over } from "./places.tsx";
import { useOffer } from "./promo.tsx";

const ACROSS = 7, X = 610, Y = 236, W = 88, H = 58, DX = 109, DY = 95;
/** Where the last house stands, left of the others and under the paper. */
const LAST = { x: 120, y: 612, w: 300 } as const;
/** Where the paper lies on the lost picture, 1440 wide: over the town, between him at the left and Krampus at the right. */
const LOST_X = 638;

/** What the end says, by how many got one, and whether the offer still runs. */
function lines(won: boolean, n: number, over: boolean): { readonly title: string; readonly line: string } {
  // Won, the last one counts too, whose desk he has just been at (a reader, 2026-12-27: "a third person, who has no window").
  const all = won ? n + 1 : n, found = all === 0 ? "Nobody found a present on their desk." : `${all} found a present on their desk.`;
  return won ? { title: found, line: "The others think it was three o'clock." } : { title: "Dawn. Limit reached.", line: `${over ? "Normal limits are back." : "The promotion is still on."} ${found}` };
}

export function DawnPage(props: { readonly size: Size; readonly phone: boolean; readonly act: number; readonly won: boolean; readonly gave: readonly Developer[] }) {
  const { size, phone, won, gave } = props, said = lines(won, gave.length, useOffer() === 0), rows = Math.ceil(DEVELOPERS.length / ACROSS), got = new Set(gave.map((d) => d.id));
  return (
    <Page act={props.act} region="ending">
      {!won ? <LostScene size={size} phone={phone} gave={gave} /> : <Scene size={size}>
        <rect width="1440" height="810" fill="var(--sky)" />
        <path d="M0 560L150 420L250 490L400 370L560 520L760 430L1440 520V810H0Z" fill="var(--sky-2)" stroke="var(--k)" strokeWidth="5" />
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={rnd("d", i) * 1440} cy={rnd("d", i + 60) * 520} r={1.4 + rnd("d", i + 99) * 2.4} fill="var(--sheet)" />)}
        <path d="M0 700C300 660 1100 660 1440 700V810H0Z" fill="var(--snow-2)" stroke="var(--k)" strokeWidth="6" />
        <g>
          <path d={`M${X - 40} ${Y - 26}H${X + ACROSS * DX + 16}V722H${X - 40}Z`} fill="var(--wall-2)" stroke="var(--k)" strokeWidth="7" /><path d={`M${X + ACROSS * DX - 14} ${Y - 22}H${X + ACROSS * DX + 13}V718H${X + ACROSS * DX - 14}Z`} fill="var(--dark-2)" />
          {Array.from({ length: 44 }, (_, i) => <path key={i} d={`M${X - 26 + rnd("stone", i) * (ACROSS * DX - 10)} ${Y - 6 + rnd("stone", i + 60) * 480}h${12 + rnd("stone", i + 120) * 18}${i % 2 === 0 ? "v9" : ""}`} stroke="var(--k)" strokeWidth="3" fill="none" />)}
          <path d={`M${X + 90} ${Y - 120}h64v-86h-64ZM${X + 590} ${Y - 110}h60v-80h-60Z`} fill="var(--wall-1)" stroke="var(--k)" strokeWidth="6" /><path d={`M${X + 82} ${Y - 200}c0 -18 80 -18 80 0v10h-80ZM${X + 582} ${Y - 184}c0 -18 76 -18 76 0v10h-76Z`} fill="var(--snow-3)" stroke="var(--k)" strokeWidth="5" />
          <path d={`M${X - 78} ${Y - 18}L${X + 26} ${Y - 134}C${X + 240} ${Y - 150} ${X + 520} ${Y - 122} ${X + ACROSS * DX - 50} ${Y - 136}L${X + ACROSS * DX + 52} ${Y - 18}Q${X + 640} ${Y + 4} ${X + 540} ${Y - 16}T${X + 330} ${Y - 12}T${X + 120} ${Y - 14}T${X - 78} ${Y - 18}Z`} fill="var(--snow-3)" stroke="var(--k)" strokeWidth="7" strokeLinejoin="round" />
        </g>
        {DEVELOPERS.map((d, i) => {
          const lit = got.has(d.id), x = X + (i % ACROSS) * DX, y = Y + 14 + Math.floor(i / ACROSS) * DY;
          return (
            <g key={d.id} transform={`translate(${x} ${y})`}>
              <rect width={W} height={H} fill={lit ? "var(--glow)" : "var(--spent)"} stroke="var(--k)" strokeWidth="6" />{lit && <path d={`M0 ${H}V${H * 0.35}L${W * 0.75} ${H}Z`} fill="var(--glow-pale)" />}
              <g transform={`translate(${W * 0.52} ${H - 3}) scale(1.7)`}><Sleeper seed={d.id} fill={lit ? "var(--k)" : "var(--dark-3)"} /></g>
              <path d={`M${W / 2} 0V${H}M0 ${H * 0.4}H${W}`} stroke="var(--k)" strokeWidth="5" /><path d={`M-9 ${H + 1}Q${W / 2} ${H - 7} ${W + 9} ${H + 1}V${H + 9}H-9Z`} fill="var(--snow-3)" stroke="var(--k)" strokeWidth="3.6" />
              {lit && <text x={W / 2} y={H + 26} textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--glow)" stroke="var(--k)" strokeWidth="5" paintOrder="stroke" style={{ fontFamily: "var(--font-body)" }}>{d.name}</text>}
            </g>
          );
        })}
        {/* The last house, by itself, as it stands on the map. */}
        <image href={LAST_HOUSE.lit} x={LAST.x} y={LAST.y} width={LAST.w} height={(LAST.w * LAST_HOUSE.h) / LAST_HOUSE.w} />
        {rows > 0 && <><Fir x={566} y={770} s={210} row={3} seed="d1" /><Fir x={1420} y={780} s={260} row={3} seed="d2" /></>}
      </Scene>}
      {/* The bar his buttons stand on, as on every other page (a player, 2026-12-27: they hung over the chimney). */}
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: phone ? 48 : 36, background: "var(--k)" }} />
      <div className="i-note" style={{ position: "absolute", left: won ? (phone ? 12 : 48) : over(size).at(LOST_X, 0).left, top: "50%", transform: "translateY(-50%)", width: phone ? 316 : won ? 470 : 470 * Math.min(1, over(size).k), maxHeight: size.h - (phone ? 16 : 60), overflow: "auto", boxSizing: "border-box", padding: phone ? "10px 16px 14px" : "26px 34px 32px" }}>
        {!won && <LimitStrip left={0} h={phone ? 18 : 30} label="0 tokens" style={{ marginBottom: phone ? 8 : 18 }} />}
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 27 : 52, lineHeight: 1 }}>{said.title}</h1>
        <p data-words="story" style={{ margin: phone ? "3px 0 8px" : "10px 0 22px", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : 22, lineHeight: 1.3 }}>{said.line}</p>
        <EndingParts title="" />
      </div>
    </Page>
  );
}
