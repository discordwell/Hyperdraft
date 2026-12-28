// What stands at somebody's feet, on the plain ground under the figures (plates.ts says where): the health, and what is on them, each
// thing its painted sign and its number. A sign says what it is where it is pointed at, or held by a finger; the line says all of it at once.

import type { PlateModel, Rect } from "../../../../packages/shell/src/game.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { arrivedStyle, useAlong } from "../../../../packages/shell/src/ui/presence.ts";
import { HpBar, HpNumbers, valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { termNamed, termPage, useTerms } from "../../../../packages/shell/src/wiki/terms.ts";
import { INK } from "../inks.ts";
import { rulesOf } from "../pages/meaning.tsx";
import { DESK, PHONE } from "../plates.ts";
import { CUT_OUT } from "../signs/signs.ts";
import type { Written } from "../table.tsx";
import type { Ahead } from "./NextShell.tsx";
import { SHELL, numberOf, signsOn, titleOf, toldOf, wordOf } from "../table.tsx";

type Chip = PlateModel["statuses"][number];

/** One thing that is on somebody: its sign and its number. `ahead`: the shell it says he goes into next. */
function OnIt(props: { readonly figure: string; readonly chip: Chip; readonly size: number; readonly ahead: Ahead | null }) {
  const { chip: c, figure } = props, name = titleOf(c), number = numberOf(c), terms = useTerms();
  const term = c.page !== undefined ? null : (termNamed(terms, name) ?? terms?.terms.find((t) => t.glyph === c.glyph) ?? null), page = c.page ?? (term === null ? null : termPage(term.id));
  const tip = useTip({ title: name, line: c.tip, extra: rulesOf(props.ahead?.own ?? []) }, page === null ? {} : { page });
  return (
    <span {...tip} {...(term === null ? {} : { "data-term-of": term.id })} role="img" aria-label={`${wordOf(c)}. ${c.tip}`} data-status-of={figure} data-status={c.glyph} data-status-count={c.shown}>
      <Glyph name={c.glyph} size={props.size} />
      {number !== "" && <b className="display" {...(c.glyph === SHELL ? { "data-value-of": valueField.block(figure) } : {})}>{number}</b>}
    </span>
  );
}

/** `vellum`: it lies on the page and not on the ground of the picture. */
export function AtFeet(props: { readonly plate: PlateModel; readonly name: string; /** A foe's page in the wiki. */ readonly page?: string; readonly rect: Rect; readonly written: Written; readonly vellum?: boolean; /** The shell Loy goes into next. */ readonly ahead?: Ahead | null }) {
  const { plate: p, written } = props, arrived = useAlong(p.figure), health = `health ${p.hp} of ${p.maxHp}`, all = signsOn(p);
  const tip = useTip({ title: props.name, line: p.tip ?? `Health ${p.hp} of ${p.maxHp}.`, extra: rulesOf(toldOf(p)) }, { focusable: true, ...(props.page === undefined ? {} : { page: props.page }) });
  const whose = written.named && <span className="display m-whose">{props.name}</span>;
  return (
    <div {...tip} data-plate-of={p.figure} data-plate-owner={p.owner} data-tip-clear="" className="m-feet" data-vellum={props.vellum === true ? "" : undefined} data-wraps={written.rows === undefined ? undefined : ""} role="group" aria-label={`${props.name}, ${p.instead?.said ?? health}`} style={{ ...at(props.rect), zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      <span className="m-life">
        {written.under !== true && whose}
        {p.instead === undefined ? <HpNumbers figure={p.figure} hp={p.hp} max={p.maxHp} u={1} /> : p.instead.drawn}
        {(p.instead === undefined || p.instead.bar === true) && <HpBar hp={p.hp} max={p.maxHp} owner={p.owner} height={12} label={`${props.name}: ${health}`} {...(p.soon === undefined ? {} : { soon: p.soon })} />}
      </span>
      <span className="m-on" data-status-row={p.figure} style={{ columnGap: written.apart }}>
        {written.under === true && whose}
        {all.map((c) => <OnIt key={c.glyph} figure={p.figure} chip={c} size={written.sign} ahead={c.glyph === "toNext" ? props.ahead ?? null : null} />)}
      </span>
    </div>
  );
}

const F = '[data-region="fight"]', P = `[data-form="phone"] ${F}`;
/** Health is green on everybody, and blue is Shell (the lead, 2026-12-23). */
const vars = (ink: string, bar: string, full: string): string => `--feet: ${ink}; --bar: ${bar}; --hp-hero: ${full}; --hp-enemy: ${full}; --hp-boss: ${full};`;
export const FEET_CSS = `
${F} .m-feet { ${vars(INK.flake, INK.flake, "#8fae45")} box-sizing: border-box; display: flex; flex-direction: column; color: var(--feet); white-space: nowrap; text-align: left; }
${F} .m-feet[data-vellum] { ${vars(INK.iron, INK.iron, INK.chafer)} }
${F} .m-life { display: flex; align-items: center; gap: 7px; height: 24px; }
${F} .m-life > .display { flex: none; color: inherit !important; background: none !important; padding: 0 !important; } ${F} .m-life .display span { opacity: 1 !important; }
${F} .m-whose { font-size: 19px; line-height: 1; }
${F} .m-feet [data-hp-bar] { border: 1.6px solid var(--bar) !important; border-radius: 0 !important; background: ${INK.iron} !important; } ${F} .m-feet[data-vellum] [data-hp-bar] { background: ${INK.hollow} !important; }
/* Each is cut out of the vellum, as the figures are: on the dark ground its own contour was lost. */
${F} .m-on { display: flex; min-height: 30px; margin-top: 1px; } ${F} .m-on svg { filter: ${CUT_OUT}; }
${F} .m-on > * { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: ${DESK.to}px; } ${F} .m-on b { font-size: ${DESK.number}px; font-weight: 700; line-height: 1; color: inherit; background: none; padding: 0; }
${P} .m-life { gap: 4px; height: 20px; } ${P} .m-life > .display { font-size: 17px !important; } ${P} .m-whose { font-size: 16px !important; } ${P} .m-feet [data-hp-bar] { min-width: 18px !important; height: 9px !important; }
${F} .m-feet[data-wraps] > .m-on { flex-wrap: wrap; } ${P} .m-on { min-height: 26px; } ${P} .m-on > * { gap: ${PHONE.to}px; } ${P} .m-on b { font-size: ${PHONE.number}px; }
/* A finger has more of each than is painted. */
${P} .m-on > *::after { content: ""; position: absolute; inset: -5px -4px -10px; }
/* And of the line. */
${P} .m-feet::after { content: ""; position: absolute; inset: -5px -2px -2px; }
`;
