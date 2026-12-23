// Her own entry lies open at a rest, to make a card in it better: each card that can be, as it would be, with what is new
// on it in green. One pressed is written large, as it is and as it would be (rewrite.tsx), and only the press there does it.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { betterWith, cardFace, underRelics } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import { seeBetter } from "./deck.tsx";
import { EntryFace, Penwork } from "./entry.tsx";
import { MARGIN } from "./hers.tsx";
import { useTipOfWords } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { Page, Way, keyOf, onPhone, pageObs, pictureOf, relicsOf, roomOf, unitOf } from "./page.tsx";
import { Rewrite } from "./rewrite.tsx";
import type { Written } from "./written.ts";
import { highOf, sizes, titled } from "./written.ts";

type Card = Parameters<typeof faceOf>[0];

/** One of each card of a deck: like cards stand once. */
function eachOnce<C extends { readonly name: string; readonly text: string }>(deck: readonly C[]): readonly C[] {
  return deck.filter((c, i) => deck.findIndex((x) => x.name === c.name && x.text === c.text) === i);
}

type Relics = readonly string[];
/** The card as it is, with her relics. */
const plainOf = (c: Card, relics: Relics): CardFace => { const plain = cardFace(c.card); return plain === null ? faceOf(c) : underRelics(plain, relics).face; };

/** The card upgraded, with her relics too, what is new on it marked against the card as it is. */
const betterOf = (c: Card, relics: Relics): CardFace => {
  const plain = cardFace(c.card), up = plain === null ? undefined : betterWith(plain, relics), now = plainOf(c, relics);
  return up === undefined ? faceOf(c) : { ...faceOf(c), text: up.text, cost: up.cost, was: { text: now.text, cost: now.cost } };
};

/** The one of these she has just made better, while the page is held for it to be seen. */
const madeOf = <C extends { readonly uid: unknown }>(m: Props["model"], of: readonly C[]): C | null => {
  if (m.shown === null || m.obs === null || m.shown === m.obs) return null;
  const was = new Map(m.shown.run.deck.map((c) => [c.uid as unknown, c.tier])), up = m.obs.run.deck.find((c) => c.tier > (was.get(c.uid) ?? c.tier));
  return of.find((c) => c.uid === up?.uid) ?? null;
};

type Room = { readonly w: number; readonly h: number };
type Laid = Written & { readonly cols: number; readonly gap: number; readonly apart: number; /** There is more of it than the leaf has in sight. */ readonly runs?: boolean };
/** How much of a row is in sight at the edge that cuts it, in the size of its words: its names. */
const CUT = 2;
/** All of them on the leaf as large as they go: with their miniatures if they can be read so, and else in words alone. What is still too much runs on under the edge, which cuts a row where one sees that it goes on. */
export function layAll(faces: readonly CardFace[], room: Room, k: number, phone: boolean): Laid {
  const gap = phone ? 22 : 56 * k, apart = phone ? 8 : 20 * k, sizes = phone ? { most: 18, small: 15.5 } : { most: 28 * k, small: 20 * k };
  const at = (cols: number, e: number, mini: number): Laid => titled(faces, { cols, gap, apart, colW: (room.w - (cols - 1) * gap) / cols, e, mini });
  const rows = (l: Laid): readonly number[] => Array.from({ length: Math.ceil(faces.length / l.cols) }, (_, i) => Math.max(...faces.slice(i * l.cols, (i + 1) * l.cols).map((f) => highOf(f, l))));
  const high = (of: readonly number[]): number => of.reduce((n, h) => n + h + apart, -apart);
  const cols = phone ? [2] : [2, 3], step = sizes.most / 56;
  for (const mini of phone ? [0] : [6.6, 0]) for (let e = sizes.most; e >= sizes.small; e -= step) for (const c of cols) if (high(rows(at(c, e, mini * e))) <= room.h) return at(c, e, mini * e);
  const least = at(cols.at(-1)!, sizes.small, 0), all = rows(least), sees = room.h - CUT * least.e;
  let whole = 1;
  while (whole + 1 < all.length && high(all.slice(0, whole + 1)) + apart <= sees) whole++;
  return { ...least, runs: true, apart: Math.max(apart, (sees - high(all.slice(0, whole)) + (whole - 1) * apart) / whole) };
}

export function Study(props: Props) {
  const { box, model } = props;
  const [picked, setPicked] = useState<unknown>(null), ask = useRef<HTMLDivElement>(null);
  const o = pageObs(model), upgrades = o?.screen.view === "study" ? o.screen.upgrades : [];
  const made = madeOf(model, upgrades), on = made ?? upgrades.find((c) => c.uid === picked) ?? null, open = on !== null;
  useEffect(() => {
    if (!open) return;
    ask.current?.querySelector("button")?.focus({ preventScroll: true });
    const shut = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      setPicked(null);
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, [open]);
  // The letters are reckoned, not measured: where one more line comes of them than the leaf has, all of it is laid a little closer.
  const every = useRef<HTMLDivElement>(null), n = upgrades.length, [fits, setFits] = useState({ n, by: 1 });
  useLayoutEffect(() => {
    const el = every.current, over = el === null || el.dataset["runs"] !== undefined ? 0 : el.scrollHeight - el.clientHeight;
    if (fits.n !== n) setFits({ n, by: 1 });
    else if (over > 1 && fits.by > 0.8) setFits({ n, by: fits.by - 0.03 });
  });
  // Put back, a card is where she took it up.
  const lay = useRef(0);
  useLayoutEffect(() => { if (!open) every.current?.scrollTo({ top: lay.current, behavior: "instant" }); }, [open]);
  if (o?.screen.view !== "study") return null;
  const { left, back } = o.screen, finish = keyOf(model.legal, (a) => a.t === "finishStudy");
  const phone = onPhone(box), u = unitOf(box), k = phone ? 0.46 : u, room = roomOf(box);
  const top = phone ? 4 : 44 * u, side = phone ? 12 : 30 * u, head = phone ? 44 : 84 * u, h = room.h - top - (phone ? 4 : 20 * u);
  const leaf: Room = { w: room.w - 2 * side - MARGIN * k - (phone ? 6 : 30 * u), h: h - head };
  const relics = relicsOf(model), cards = eachOnce(upgrades), laid = layAll(cards.map((c) => betterOf(c, relics)), { w: leaf.w, h: leaf.h * fits.by }, u, phone);
  return (
    <Page {...props} region="study" className="m-study">
      <section className="m-hers m-open" style={{ left: side, top, height: h, ["--h" as string]: `${k}px` }}>
        <span className="m-hers-initial"><img src={pictureOf("page/her")} alt="" draggable={false} /></span>
        <span className="m-hers-bar"><Penwork h={h - 84 * k} k={1.35 * k} colour={MANNER.book.initial.skill} /></span>
        <div className="m-all" style={{ width: leaf.w }}>
          <header style={{ height: head }}>
            <h1 className="m-rubric">{left === 1 ? "Upgrade a card" : `Upgrade ${left} cards`}</h1>
            {on !== null ? made === null && <button type="button" className="m-way" data-control={WAY_BACK} onClick={() => setPicked(null)}>Back</button>
              : finish !== null && <Way k={finish} on={back === true ? "back" : "done"}>{back === true ? "Back" : "Done"}</Way>}
          </header>
          {on !== null ? (
            <Rewrite
              key={on.uid as unknown as number} old={plainOf(on, relics)} next={betterOf(on, relics)} going={made !== null} room={leaf} k={k} phone={phone}
              ask={<div ref={ask}><ActionButton actionKey={keyOf(model.legal, (a) => a.t === "upgrade" && (a.card as unknown) === on.uid)} tip={null} className="m-way m-main">Upgrade</ActionButton></div>}
            />
          ) : (
            <div ref={every} className="m-every" onScroll={(e) => { lay.current = e.currentTarget.scrollTop; }} data-zone="study" data-runs={laid.runs ? "" : undefined} style={{ height: leaf.h, gridTemplateColumns: `repeat(${laid.cols}, ${laid.colW}px)`, columnGap: laid.gap, rowGap: laid.apart, ...sizes({ ...laid, apart: phone ? 8 : 20 * u }) }}>
              {cards.map((c) => <One key={c.uid as unknown as number} name={c.name} uid={c.uid as unknown as number} face={betterOf(c, relics)} laid={laid} k={Math.max(0.5, laid.e / 30)} onPick={() => setPicked(c.uid)} />)}
            </div>
          )}
        </div>
      </section>
    </Page>
  );
}

function One(props: { readonly name: string; readonly uid: number; readonly face: CardFace; readonly laid: Laid; readonly k: number; readonly onPick: () => void }) {
  const { face, laid } = props, tip = useTipOfWords(face.text), h = highOf(face, laid);
  return <button type="button" {...tip} style={{ minHeight: h }} className="m-card" data-control={seeBetter(props.uid)} data-mini={laid.mini > 0 ? "" : undefined} aria-label={`${props.name}: see it upgraded`} onClick={props.onPick}><EntryFace face={face} h={h} e={laid.e} k={props.k} zone="study" /></button>;
}

export const STUDY_CSS = `
.m-hers.m-open { position: absolute; }
.m-all { display: flex; flex-direction: column; }
.m-all > header { flex: none; display: flex; align-items: flex-start; justify-content: space-between; } .m-all > header > .m-rubric { line-height: 1.24; }
.m-every { --by: calc(.7 * var(--e)); display: grid; grid-auto-rows: max-content; align-content: start; align-items: start; box-sizing: border-box; margin: calc(-.5 * var(--apart)) calc(-1 * var(--by)) 0; padding: calc(.5 * var(--apart)) var(--by); overflow: hidden auto; scrollbar-width: none; overscroll-behavior: contain; }
.m-every > .m-card.m-card { width: 100%; font-weight: 500; translate: none; }
.m-every > .m-card:is(:hover, :focus-visible) .m-slip { opacity: 1; } .m-every > .m-card:focus-visible { outline: none; box-shadow: none; } .m-every > .m-card:is(:focus-visible, :active) .m-slip path { stroke-width: 3; }
.m-every > .m-card:not([data-mini]) .m-entry-mini { display: none; } .m-every > .m-card.m-card { display: grid; } .m-every .m-entry { height: auto !important; }
:is(.m-study, .m-lifted) .m-entry-mini { width: var(--mini); height: calc(var(--mini) / 1.5); }
:is(.m-study, .m-lifted) .m-entry-name { height: auto; min-height: calc(var(--name) * var(--e)); }
:is(.m-study, .m-lifted) .card-new { background: none; box-shadow: none; color: ${INK.verdigris}; font-weight: 700; }
`;
