// What lies behind the first page's SETTINGS key, on the piano's front (front.tsx) in place of the shell's drawer.
// What can be set: every choice is a white key, those of one thing beside each other under a brass plate that names it, the two volumes are slid on
// the black board, and the ways out are the last keys. What there is to set, and its words, are the shell's (ui/settings.ts). On a phone the board
// stands at the picture's left with the volumes on it, as on the first page, and the plates have a strip of their own over the keys; what a choice
// does is said to a finger held on it.

import { useEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { closes } from "../../../packages/shell/src/ui/click.ts";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import { Slider } from "../../../packages/shell/src/ui/Settings.tsx";
import { type SettingRow, useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { Front, type Item, NARROW, cutOf, eachOf, idOf, press, smallOf } from "./front.tsx";
import type { Props } from "./parts.tsx";
import { INK, MAKER } from "./skin.tsx";

const CSS = `
.pid-slide { appearance: none; background: transparent; border-radius: 6px; }
.pid-slide::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: linear-gradient(90deg, ${INK.lamp} var(--at), #55525f var(--at)); }
.pid-slide::-moz-range-track { height: 6px; border-radius: 3px; background: linear-gradient(90deg, ${INK.lamp} var(--at), #55525f var(--at)); }
.pid-slide::-webkit-slider-thumb { appearance: none; box-sizing: border-box; width: 24px; height: 40px; margin-top: -17px; border: none; border-radius: 2px 2px 6px 6px; background: linear-gradient(180deg, ${INK.ivory} 0 78%, #b9ac93 84%, ${INK.bone} 100%); box-shadow: 0 3px 6px #000a, inset 0 0 0 1px #b9ac93; }
.pid-slide::-moz-range-thumb { box-sizing: border-box; width: 24px; height: 40px; border: none; border-radius: 2px 2px 6px 6px; background: linear-gradient(180deg, ${INK.ivory} 0 78%, #b9ac93 84%, ${INK.bone} 100%); box-shadow: 0 3px 6px #000a, inset 0 0 0 1px #b9ac93; }
.pid-slide:hover::-webkit-slider-thumb { filter: brightness(1.06); }
.pid-plate { position: absolute; bottom: 0; box-sizing: border-box; padding: 0 2px 13px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; text-align: center; }
.pid-plate::after { content: ""; position: absolute; left: 0; right: 0; bottom: 4px; height: 6px; border: 2px solid ${INK.brass}; border-bottom: none; }
.pid-plate > .display { font-size: 18px; line-height: 1.2; color: ${INK.lamp}; }
.pid-note { font-size: var(--pid-small); line-height: 1.2; color: ${INK.bone}; text-wrap: balance; }
.pid-many .pid-white { padding: 0 2px !important; letter-spacing: 0; }
.pid-many .pid-says { left: 1px; right: 1px; }
.pid-narrow .pid-white { text-transform: none; letter-spacing: 0; }
.pid-many .pid-phone .pid-white { padding: 0 !important; }
.pid-many .pid-phone .pid-lamp { width: 11px; height: 11px; box-sizing: border-box; }
.pid-strip { padding: 0 0 10px; }
.pid-strip::after { bottom: 3px; height: 5px; }
.pid-strip > .display { font-size: 12.5px; letter-spacing: 0; white-space: nowrap; }
.pid-volume { display: grid; grid-template-columns: 62px 1fr 28px; align-items: center; gap: 8px; width: 234px; font-size: 13px; line-height: 1.1; text-align: left; color: ${INK.lamp}; }
`;
/** How much of a key's width a plate leaves free at each end, so that neighbours are told apart. */
const APART = 5;
/** How high the plates stand: under the board's name. */
const PLATES = 0.58;

export function SettingsPage({ box: { size, form } }: Props) {
  const store = useStore(), { rows, ways } = useSettings();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  const slid = rows.filter((r) => r.slides !== undefined), picked = rows.filter((r) => r.slides === undefined);
  const items: readonly Item[] = [
    press({ control: "drawer-close", tip: CLOSE_TIP, says: "Close", go: closes(() => store.openDrawer(null)), first: true }),
    ...picked.flatMap((row) => row.options.map((o) => press({ control: `${row.id}-${o.v}`, setting: `${row.id}-${o.v}`, tip: { title: `${row.title}: ${o.label.toLowerCase()}`, line: o.line }, says: o.label, go: () => row.pick(o.v), picked: row.value === o.v }))),
    ...ways.map((way) => press({ control: way.id, tip: { title: way.title, line: way.line }, says: way.title, go: way.go })),
  ];
  const phone = form === "phone", { board } = cutOf(size.h, phone, "settings"), each = eachOf(size.w, items.length), high = phone ? undefined : Math.round(board * PLATES), narrow = each < NARROW;
  const first = Math.floor((Math.max(size.w / each, items.length) - items.length) / 2);
  const from = (row: SettingRow): number => first + 1 + picked.slice(0, picked.indexOf(row)).reduce((n, r) => n + r.options.length, 0);
  const plate = (at: number, n: number) => ({ left: at * each + APART, width: n * each - 2 * APART, height: high }) as const;
  const last = ways.find((w) => w.note !== undefined);
  /** Where keys are narrow, a note longer than its plate is high goes along the whole board, under its name. */
  const long = (row: SettingRow): boolean => narrow && (row.note?.length ?? 0) > 80;
  const volumes = slid.map((row, i) => (
    <div key={row.id} className={phone ? "pid-volume display" : undefined} style={{ ["--at" as string]: `${row.slides!.at * 100}%`, ...(phone ? {} : { position: "absolute", top: 12, [i === 0 ? "left" : "right"]: "4%", width: "25%" }) }}>
      {phone ? <span aria-hidden="true">{row.title}</span> : <span className="display" aria-hidden="true" style={{ display: "flex", justifyContent: "space-between", fontSize: 18, lineHeight: 1.2, color: INK.lamp }}><span>{row.title}</span><span>{Math.round(row.slides!.at * 100)}</span></span>}
      <Slider name={row.id} title={row.title} slides={row.slides!} className="pid-slide" />
      {phone && <span aria-hidden="true" style={{ textAlign: "right", fontSize: 15 }}>{Math.round(row.slides!.at * 100)}</span>}
    </div>
  ));
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-label="Settings" data-region="drawer-settings" className={`pid-many${narrow ? " pid-narrow" : ""}`} style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)", /* Never `hidden`: that can be scrolled, and the focus on a key that lies pressed down did (12-23), so that a dark strip stood under all of them. */ overflow: "clip", background: INK.lacquer, color: INK.ivory, outline: "none", ["--pid-small" as string]: `${smallOf(each)}px` }}>
      <style>{CSS}</style>
      <Front
        size={size} picture="bg/title" title="SETTINGS" keys="settings" items={items} beside {...(phone ? { says: volumes } : {})}
        plates={
          <>
            {!phone && volumes}
            {picked.map((row) => (
              <div key={row.id} role="radiogroup" aria-label={row.title} aria-owns={row.options.map((o) => idOf(`${row.id}-${o.v}`)).join(" ")} className={`pid-plate${phone ? " pid-strip" : ""}`} style={plate(from(row), row.options.length)}>
                <span className="display">{row.title}</span>
                {row.note !== undefined && !phone && !long(row) && <span className="pid-note" style={{ fontFamily: MAKER }}>{row.note}</span>}
              </div>
            ))}
            {picked.filter(long).map((row) => <p key={row.id} className="pid-note" style={{ position: "absolute", top: phone ? 4 : 88, left: 16, right: 16, margin: 0, fontFamily: MAKER, textAlign: "center", ...(phone ? { fontSize: 12, whiteSpace: "nowrap" } : {}) }}>{row.title}: {row.note}</p>)}
            {last !== undefined && !phone && <div className="pid-plate" style={plate(first + items.length - ways.length, ways.length)}><span className="pid-note" style={{ fontFamily: MAKER }}>{last.note}</span></div>}
          </>
        }
      />
    </div>
  );
}
