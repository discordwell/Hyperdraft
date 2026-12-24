// The one card of a list that is pointed at, large, in a place of its own beside the list: a slip of the leaf with its
// picture, what it costs, its name and its words, under it the same card made better with what is new marked, and what its
// words mean. What is done with it is done at the foot. It never lies over the list. Where three are offered, each large
// already, it is a strip over them, all of it side by side. A phone has no room beside: there it stands where the list
// was, until it is put back.

import type { ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { INK } from "../inks.ts";
import { betterWith, underRelics, withArt } from "../pack.tsx";
import { EntryFace, INITIAL, Slip, nameOf } from "./entry.tsx";
import { grown } from "./grown.ts";
import { useMeanings } from "./meaning.tsx";
import { useRewrite } from "./rewrite.tsx";

/** How wide it is beside a list, and what is between the two, in `--u`; and how far it goes out over the leaf's own edge. */
export const PLACE = { w: 516, from: 46, out: 22 } as const;
/** Beside a list, over a few, or where the list was. */
export type Form = "beside" | "over" | "leaf";
/** How large its words are written, at the most and at the least, in `--u`, and on the leaf of a phone in px; and how wide what is written stands of so wide a place. */
const FORMS: Readonly<Record<Form, { readonly most: number; readonly least: number; readonly wide: (w: number, u: number) => number }>> = {
  beside: { most: 32, least: 21, wide: (w, u) => w - 44 * u },
  over: { most: 25, least: 18, wide: (w) => 0.265 * w },
  leaf: { most: 21, least: 16.2, wide: (w) => w - 164 },
};
/** How wide a letter of a name is, in its size; and how large a name is in the size of the words, at the most and at the least. */
const NAMED = 0.6, TITLE = { most: 1.3, least: 1.08 };

/** What is said of what it becomes: that, or nothing of it. */
export type Next = "better" | "none";

export function Place(props: {
  readonly face: CardFace;
  readonly n: number;
  readonly note?: string | null;
  readonly relics: readonly string[];
  readonly next: Next;
  /** It can be made better here: what of it goes then is marked. */
  readonly mends?: boolean;
  readonly size: { readonly w: number; readonly h: number };
  readonly form: Form;
  readonly u: number;
  readonly zone: string;
  /** It is to be struck out: all of it, or one of its copies. */
  readonly picked?: "all" | "one" | undefined;
  /** She has just had it made better, and the page is held for it to be seen. */
  readonly making?: boolean;
  readonly ask?: ReactNode;
}): ReactNode {
  const { face, relics, form, size } = props, u = form === "leaf" ? 1 : props.u, up = props.next === "none" || face.kind === "junk" ? undefined : betterWith(face, relics);
  const { printed, by } = underRelics(face, relics), means = useMeanings(face.text, up?.text ?? "");
  const at = FORMS[form], all = useRef<HTMLDivElement>(null);
  const key = `${nameOf(face)} ${face.text} ${props.n} ${size.w} ${size.h} ${means?.key ?? ""} ${props.next} ${props.note ?? ""}`;
  const { e, highs } = useFits(all, key, at.most * u, at.least * u), wide = at.wide(size.w, u) - (INITIAL + 0.62) * e;
  const title = Math.max(TITLE.least, Math.min(TITLE.most, wide / (Math.max(...[face, up].map((f) => (f === undefined ? 0 : nameOf(f).length))) * NAMED * e)));
  useRewrite(all, props.making === true, up !== undefined && up.cost !== face.cost);
  const entry = (f: CardFace, i: number, more: { readonly n?: number; readonly note?: string | null } = {}): ReactNode => <EntryFace said face={f} {...more} h={highs[i] ?? 0} e={e} k={form === "leaf" ? 0.6 : (form === "over" ? 0.8 : 1.05) * u} zone={`${props.zone}-large`} />;
  return (
    <aside ref={all} className="m-place" data-form={form} data-picked={props.picked} data-mends={props.mends === true ? "" : undefined} data-making={props.making === true ? "" : undefined} aria-live="polite" style={{ width: size.w, height: size.h, ["--e" as string]: `${e}px`, ["--title" as string]: title.toFixed(3), ["--k" as string]: `${u}px` }}>
      {form !== "leaf" && <Slip />}
      <div className="m-place-all">
        <span className="m-place-mini" data-kind={face.kind} data-rarity={face.rarity}><Art artKey={withArt(face).art ?? ""} w={720} h={480} fit="cover" style={{ width: "100%", height: "100%", objectPosition: "50% 20%" }} /></span>
        <div className="m-pair">
          <span className="m-was">{entry(up !== undefined && props.mends === true ? { ...face, was: { text: up.text, cost: face.cost } } : face, 0, { n: props.n, note: props.note ?? null })}</span>
          {up !== undefined && <span className="m-is">{entry({ ...up, was: { text: face.text, cost: face.cost } }, 1)}</span>}
        </div>
        <div className="m-place-says">
          {props.next === "better" && up === undefined && face.kind !== "junk" && <p>No further upgrade.</p>}
          {by.length > 0 && <p>Without {by.map((name, i) => <b key={name}>{i > 0 && " and "}{name}</b>)}: {printed}</p>}
          {means?.node}
        </div>
      </div>
      {props.ask !== undefined && <div className="m-ask">{props.ask}</div>}
    </aside>
  );
}

/** Its words as large as all of it goes in, and how high each entry then came out, for its bar. Reckoned before it is seen; the letters may come after the page. */
function useFits(all: RefObject<HTMLElement | null>, key: string, most: number, least: number): { readonly e: number; readonly highs: readonly number[] } {
  const [fit, setFit] = useState<{ readonly e: number; readonly highs: readonly number[] }>({ e: most, highs: [] }), [letters, setLetters] = useState(false);
  useEffect(() => {
    let on = true;
    void document.fonts?.ready.then(() => { if (on) setLetters(true); });
    return () => { on = false; };
  }, []);
  useLayoutEffect(() => {
    const el = all.current!, room = el.querySelector<HTMLElement>(".m-place-all")!, parts = [...room.children] as HTMLElement[], mini = el.querySelector<HTMLElement>(".m-place-mini")!, full = parseFloat(getComputedStyle(mini).maxHeight);
    // The picture gives way last.
    const over = (): boolean => parts.some((x) => x.offsetTop + x.offsetHeight > room.clientHeight + 1) || mini.offsetHeight < full - 1;
    const means = [...el.querySelectorAll<HTMLElement>(".m-place-says .m-means > div")];
    let e = most;
    const put = (): void => el.style.setProperty("--e", `${e}px`);
    put();
    for (const x of means) x.style.display = "";
    while (e > least && over()) { e = Math.max(least, e - most / 48); put(); }
    // What a word means is there whole or not at all: on a phone the last line of one stood cut in half over the button.
    for (let i = means.length; i > 0 && over();) means[--i]!.style.display = "none";
    const highs = [...el.querySelectorAll<HTMLElement>(".m-entry")].map((x) => x.offsetHeight);
    setFit((was) => (was.e === e && was.highs.join() === highs.join() ? was : { e, highs }));
  }, [key, most, least, letters]);
  return fit;
}

const A = ".m-place", P = `${A}[data-form="leaf"]`, OVER = `${A}[data-form="over"]`, k = (n: number): string => `calc(${n} * var(--k))`;
export const PLACE_CSS = `
${A} { --name: 1.72; --apart: 0px; position: relative; flex: none; box-sizing: border-box; display: flex; flex-direction: column; color: ${INK.iron}; }
${A}[data-form="beside"] { padding: ${k(22)} ${k(22)} ${k(18)}; }
${A} > .m-slip { left: 0; top: 0; width: 100%; height: 100%; opacity: 1; } ${A} > :not(.m-slip) { position: relative; }
.m-place-all { flex: 1; min-height: 0; display: flex; flex-direction: column; } .m-place-all > * { flex: none; }
.m-place-mini { --pic: ${k(300)}; display: block; box-sizing: border-box; border: 1.6px solid ${INK.iron}; overflow: hidden; height: var(--pic); max-height: var(--pic); margin-bottom: ${k(14)}; } ${A}[data-form="beside"]:has(> .m-ask):has(.m-is) .m-place-mini { --pic: ${k(236)}; } .m-place-all > .m-place-mini { flex: 0 1 auto; min-height: calc(.5 * var(--pic)); }
/* As it is and as it would be are as high as one another. */
.m-pair { display: grid; grid-auto-rows: 1fr; row-gap: ${k(10)}; } .m-was, .m-is { position: relative; display: block; } ${A} .m-entry { height: 100% !important; }
${A} .m-entry { column-gap: calc(.5 * var(--e)); min-height: calc(${INITIAL + 1.1} * var(--e)); box-sizing: border-box; }
:is(${A}, .m-anew, .m-struck) .m-entry-mini { display: none; }
:is(${A}, .m-lifted) .m-entry-name { height: auto; min-height: calc(var(--name) * var(--e)); } ${A} .m-entry-name { justify-content: space-between; column-gap: .5em; text-wrap: balance; } ${A} .m-entry-name > i { font-style: normal; font-weight: 600; } ${A} .m-entry-name s { text-decoration: none; }
/* What is new on it is green; what her relics have changed is red; and what goes has the scribe's dots under it. */
:is(${A}, .m-lifted) .card-new { background: none; box-shadow: none; color: ${INK.hornDark}; font-weight: 700; } :is(.m-is, .m-anew) .card-new { color: ${INK.verdigris}; }
.m-place-says { font-size: ${grown("max(var(--small, 16px), calc(.68 * var(--e)))")}; line-height: 1.22; } .m-place-says:not(:empty) { margin-top: ${k(12)}; } .m-place-says > p { margin: 0 0 ${k(6)}; }
.m-place-says .m-means { margin: 0; font-size: inherit; line-height: inherit; gap: ${k(5)}; }
.m-ask { flex: none; padding-top: ${k(12)}; }
/* Before a card is held the button has no colour yet; what it says is read all the same. */
.m-ask > button.m-way.m-main.m-main:disabled { opacity: 1; background: none; border: none; border-image: none; box-shadow: inset 0 0 0 1.6px ${INK.umber} !important; color: ${INK.umber}; }
${OVER} { padding: ${k(16)} ${k(22)} ${k(10)}; } ${OVER} .m-place-all { display: grid; grid-template-columns: auto minmax(0, 2.1fr) minmax(0, 1fr); column-gap: ${k(28)}; align-items: start; }
${OVER} .m-place-mini { --pic: ${k(140)}; aspect-ratio: 3 / 2; margin: 0; } ${OVER} .m-pair { grid-auto-flow: column; grid-auto-columns: 1fr; grid-auto-rows: auto; column-gap: ${k(28)}; } ${OVER} .m-place-says:not(:empty) { margin-top: ${k(4)}; }
${P} .m-place-all { display: grid; grid-template-columns: minmax(0, 1fr) 150px; column-gap: 14px; align-content: start; align-items: start; overflow: hidden auto; scrollbar-width: none; }
${P} .m-place-mini { --pic: 100px; grid-area: 1 / 2; margin: 0; } ${P} .m-pair { grid-area: 1 / 1 / 3 / 2; row-gap: 6px; } ${P} .m-place-says { grid-column: 1 / 3; } ${P} .m-place-says:not(:empty) { margin-top: 6px; }
${P} .m-ask { padding-top: 6px; }
`;
