// What lies behind the first page's last two keys, on the piano's front (front.tsx) in place of the shell's drawer and panel.
// What can be set: every choice is a white key, those of one thing beside each other under a brass plate that names it, the two volumes are slid on
// the black board, and the ways out are the last keys. What there is to set, and its words, are the shell's (ui/settings.ts). On a phone the board
// stands at the picture's left with the volumes on it, as on the first page, and the plates have a strip of their own over the keys; what a choice
// does is said to a finger held on it.
// The rules: every word of the game is a white key, and what is said of it stands as a sheet of paper on the piano. What is on the sheet is the
// shell's (wiki/Panel.tsx), but for the first one, which says a turn in three signs.

import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { RulesPage as Rules } from "../../../packages/shell/src/game.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { closes } from "../../../packages/shell/src/ui/click.ts";
import { CLOSE_TIP } from "../../../packages/shell/src/ui/Drawer.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Slider } from "../../../packages/shell/src/ui/Settings.tsx";
import { type SettingRow, useSettings } from "../../../packages/shell/src/ui/settings.ts";
import { PLAN_PAGE, wiki } from "../../../packages/shell/src/wiki/store.ts";
import { TURN } from "../content/says.ts";
import { terms } from "../wiki/terms.ts";
import { Front, type Item, NARROW, STANDS, cutOf, eachOf, idOf, press, smallOf } from "./front.tsx";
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

const PAPER = `
.pid-rules .pid-white { text-transform: none; letter-spacing: 0; padding: 0 !important; }
.pid-rules .pid-says { left: 1px; right: 1px; }
.pid-rules .pid-white[aria-current] { transform: translateY(12px); background: linear-gradient(180deg, ${INK.shade} 0, ${INK.bone} 12%, ${INK.bone} 100%) !important; box-shadow: inset 0 10px 14px -6px ${INK.lacquer}, inset -2px 0 0 #b9ac93; }
.pid-sheet { position: absolute; box-sizing: border-box; display: flex; flex-direction: column; background: ${INK.ivory}; color: ${INK.lacquer}; border-radius: 4px; box-shadow: 0 6px 14px rgb(0 0 0 / 0.35); }
.pid-sheet [data-wiki-body] { font-size: var(--pid-reads) !important; line-height: 1.35 !important; }
.pid-sheet [data-wiki-page="index"] { display: none; }
.pid-sheet h3 { font-size: 1.3em !important; line-height: 1.1; }
.pid-sheet [data-wiki-short] { font-weight: 400 !important; }
.pid-rules [data-wiki-question] { border: none; border-radius: 4px; background: ${INK.ivory}; color: ${INK.lacquer}; font-family: ${MAKER}; }
.pid-rules [data-wiki-question]:placeholder-shown { text-overflow: ellipsis; }
.pid-rules [data-wiki-question]::placeholder { color: #6b6152; opacity: 1; }
.pid-turn { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: .55em .8em; margin: 0; font-size: var(--pid-reads); line-height: 1.3; }
.pid-sheet:has([data-wiki-typed]) .pid-turn { display: none; }
.pid-sheet:not(:has([data-wiki-typed]))[data-first] [data-wiki-body] { display: none; }
`;

/** A word of the game as a key. The one that is read now lies pressed down. */
const word = ({ id, name, short }: (typeof terms.terms)[number], reads: boolean): Item => ({
  id, says: name,
  button: (on, held) => <TipButton key={id} words={{ title: name, line: short }} data-wiki-link={`t:${id}`} aria-current={reads ? "page" : undefined} onClick={() => wiki.open(`t:${id}`)} {...on}>{held}</TipButton>,
});

/** A turn in three signs, for whoever has pressed no word yet. */
const Turn = () => (
  <dl className="pid-turn">
    {TURN.map(({ glyph, says }) => [<dt key={glyph} style={{ display: "flex" }}><Glyph name={glyph} size={30} /></dt>, <dd key={says} style={{ margin: 0, textWrap: "pretty" }}>{says}</dd>])}
  </dl>
);

/** The rules' page (game.ts `Views.rules`). */
export function RulesPage(props: Rules) {
  const { size } = props.box, phone = useForm() === "phone";
  const at = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get)?.stack.filter((p) => p !== PLAN_PAGE).at(-1) ?? null, first = at === null;
  const close: Item = { id: "close", says: "Close", first: true, button: (on, held) => <TipButton key="close" words={CLOSE_TIP} data-wiki-close="" aria-label="Close" onClick={props.close} {...on}>{held}</TipButton> };
  const items: readonly Item[] = [
    close,
    ...terms.terms.map((t) => word(t, at === `t:${t.id}`)),
    ...(props.plan === null ? [] : [{ id: "plan", says: "Plan a run", button: (on, held) => <TipButton key="plan" words={{ title: "Plan a run", line: "A page of its own." }} data-wiki-link={PLAN_PAGE} onClick={props.plan!} {...on}>{held}</TipButton> } satisfies Item]),
  ];
  const cut = cutOf(size.h, phone, "rules"), foot = cut.keys + (phone ? 0 : cut.board), each = size.w / items.length;
  const back: ReactNode = props.back !== null && <button type="button" data-wiki-back="" aria-label="Back" onClick={props.back} style={{ minWidth: 44, minHeight: 44, padding: 0, fontSize: 24 }}>‹</button>;
  /** The sheet on the piano: at the right of the landing, where nobody stands. */
  const sheet = props.planning ? { inset: 0, bottom: foot } : phone ? { left: Math.max(262, Math.round(size.w * 0.31)) + 14, right: 14, bottom: foot + 4, maxHeight: size.h - foot - 14, padding: "10px 14px 8px" } : { right: STANDS, bottom: foot - 3, width: Math.min(720, size.w * 0.52), maxHeight: size.h - foot - 40, padding: "22px 28px 18px" };
  return (
    <div {...props.dialog} data-wiki-from={first ? "index" : "page"} className="pid-rules" style={{ position: "absolute", inset: 0, overflow: "clip", background: INK.lacquer, color: INK.ivory, outline: "none", ["--pid-reads" as string]: phone ? "15px" : "21px" }}>
      <style>{PAPER}</style>
      <Front
        size={size} picture="bg/find" title={props.title.toUpperCase()} keys="rules" items={items} beside
        says={<span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: each < NARROW ? smallOf(each) : undefined }}>{back}<span ref={props.ask} data-wiki-head="" style={{ display: "block", width: phone ? (back === false ? 230 : 180) : 420 }} /></span>}
      />
      <div className="pid-sheet" data-first={first ? "" : undefined} style={sheet}>
        {first && !props.planning && <Turn />}
        {props.children}
      </div>
    </div>
  );
}
