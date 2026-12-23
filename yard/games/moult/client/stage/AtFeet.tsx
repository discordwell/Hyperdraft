// What is written at somebody's feet, on the plain ground under the figures (plates.ts says where and what of it): the health,
// and in words what is on them. Pointing at a line says all there is on its owner, whether it had room for the words or not.

import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { PlateModel, Rect } from "../../../../packages/shell/src/game.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { arrivedStyle, useAlong } from "../../../../packages/shell/src/ui/presence.ts";
import { BLOCK_WORDS } from "../../../../packages/shell/src/ui/plate/Plate.tsx";
import { HpBar, HpNumbers, valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { termNamed, termPage, useTerms } from "../../../../packages/shell/src/wiki/terms.ts";
import { INK } from "../inks.ts";
import { rulesOf } from "../pages/meaning.tsx";
import type { Written } from "../table.tsx";
import { SHELL, titleOf, wordOf } from "../table.tsx";

type Chip = PlateModel["statuses"][number];

/** One thing that is on somebody, by its name and its number. */
function Word(props: { readonly figure: string; readonly chip: Chip }) {
  const { chip: c, figure } = props, name = titleOf(c), terms = useTerms();
  const term = c.page !== undefined ? null : (termNamed(terms, name) ?? terms?.terms.find((t) => t.glyph === c.glyph) ?? null), page = c.page ?? (term === null ? null : termPage(term.id));
  const tip = useTip({ title: name, line: c.tip }, page === null ? {} : { page });
  return (
    <span {...tip} {...(term === null ? {} : { "data-term-of": term.id })} role="img" aria-label={`${wordOf(c)}. ${c.tip}`} data-status-of={figure} data-status={c.glyph} data-status-count={c.shown}>
      {name}{c.shown !== "none" && <> <b>{c.shown === "adds" ? "+" : ""}{c.n}</b></>}
    </span>
  );
}

/** `written`: what of it there is room for. `vellum`: it lies on the page and not on the ground of the picture. */
export function AtFeet(props: { readonly plate: PlateModel; readonly name: string; readonly rect: Rect; readonly written: Written; readonly vellum?: boolean }) {
  const { plate: p, written } = props, shield = useStore().game.words.block ?? BLOCK_WORDS, arrived = useAlong(p.figure), health = `health ${p.hp} of ${p.maxHp}`;
  const shell: Chip | null = p.block > 0 ? { glyph: SHELL, n: p.block, title: shield.word, tip: shield.line } : null, all = shell === null ? p.statuses : [shell, ...p.statuses];
  const tip = useTip({ title: props.name, line: p.tip ?? `Health ${p.hp} of ${p.maxHp}.`, extra: rulesOf(all.map((c) => ({ ...c, title: wordOf(c) }))) }, { focusable: true });
  return (
    <div {...tip} data-plate-of={p.figure} data-plate-owner={p.owner} data-tip-clear="" className="m-feet" data-vellum={props.vellum === true ? "" : undefined} data-wraps={written.rows === undefined ? undefined : ""} role="group" aria-label={`${props.name}, ${p.instead?.said ?? health}`} style={{ ...at(props.rect), zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      <span className="m-life">
        {written.named && <span className="display m-whose">{props.name}</span>}
        {p.instead?.drawn ?? <HpNumbers figure={p.figure} hp={p.hp} max={p.maxHp} u={1} />}
        {(p.instead === undefined || p.instead.bar === true) && <HpBar hp={p.hp} max={p.maxHp} owner={p.owner} height={12} label={`${props.name}: ${health}`} {...(p.soon === undefined ? {} : { soon: p.soon })} />}
      </span>
      <span className="m-on" data-status-row={p.figure}>
        {written.words.map((key) => {
          if (key === SHELL) return shell !== null && <span key={key} aria-label={wordOf(shell)}>{shield.word} <b data-value-of={valueField.block(p.figure)}>{p.block}</b></span>;
          const c = p.statuses.find((x) => x.glyph === key);
          return c !== undefined && <Word key={key} figure={p.figure} chip={c} />;
        })}
        {written.more === true && <span aria-hidden="true">&hellip;</span>}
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
${F} .m-on { display: flex; gap: 0 14px; font-size: 17px; line-height: 21px; }
${F} .m-on b { font-weight: 700; } ${F} .m-on > * { font-weight: 700; } ${F} .m-on > [data-status-count="none"] { font-weight: 500; }
${P} .m-life { gap: 4px; height: 20px; } ${P} .m-life > .display { font-size: 17px !important; } ${P} .m-whose { font-size: 16px !important; } ${P} .m-feet [data-hp-bar] { min-width: 18px !important; height: 9px !important; }
${F} .m-feet[data-wraps] > .m-on { flex-wrap: wrap; } ${P} .m-on { gap: 0 7px; font-size: 14.5px; line-height: 16px; } ${P} .m-on > * { pointer-events: none; }
/* A thumb has more of it than is written on. */
${P} .m-feet::after { content: ""; position: absolute; inset: -5px -2px -2px; }
`;
