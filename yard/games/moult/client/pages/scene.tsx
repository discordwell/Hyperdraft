// The story as it is told: one picture the size of the window, and its line or two on a strip low over its foot. The opening
// is told so, and what comes between the acts and at the end of a run.
// Where a picture is not painted yet, whoever speaks stands on the ground it happens on, across from the words.

import type { ReactNode, SyntheticEvent } from "react";
import { useEffect, useRef } from "react";
import type { IntroDrawn, IntroLine } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import type { PersonId } from "../../content/people.ts";
import { PEOPLE } from "../../content/people.ts";
import { PICTURES } from "../stage/pictures.ts";
import type { Props } from "./page.tsx";
import type { Stands } from "./figures.tsx";
import { Figures, painted, person } from "./figures.tsx";
import { onPhone, sized, unitOf } from "./page.tsx";
import { PLATES } from "./pictures.ts";

/** How long a picture has been up before a press goes on from it, in ms. A stranger's second press on Start took the opening's first picture away before it was read; a key held down went through all four. */
const STANDS_MS = 450;
/** A picture to be looked at before a word is said: its words come after this long, and no press goes on before them. */
const ALONE_MS = 1900;
const ALONE: ReadonlySet<string> = new Set(["scene/open-4"]);

type Who = PersonId | "her" | "soft" | "cast" | "loy-as-her";
const FIGURE: Readonly<Partial<Record<Who, readonly [of: string, key: string]>>> = { her: ["her", "hero/idle"], soft: ["her", "hero/soft"], cast: ["cast", "cast/stand"] };
const figure = (who: Who): readonly Stands[] => (FIGURE[who] === undefined ? person(who) : painted(...FIGURE[who]));
/** Where a picture happens, by the first name its own begins with; paper where that is not painted either. */
const PLACES: readonly (readonly [picture: string, ground: string])[] = [
  ["open", "hanger-wood"],
  ["sold-stag", "fallen-oak"], ["loy-stag", "fallen-oak"], ["sold-wallfish", "chalk-hole"], ["loy-wallfish", "chalk-hole"], ["sold-hornet", "hollow-beech"], ["loy-hornet", "hollow-beech"],
  ["hasp", "hasp-front"], ["yard", "hasp-street"], ["left", "hasp-kitchen"], ["loy", "hasp-street"], ["gone-off", "hasp-street"], ["letters", "hasp-street"],
  ["acres", "king-back"], ["door", "king-door"], ["minds", "king-door"], ["king", "king-door"],
];
/** What a picture of the King's stands on until it is painted: him, from the road, with his door in him. */
const KING = "scene/open-4";
const plateOf = (picture: string | null): string | undefined => {
  if (picture === null) return undefined;
  const place = PLACES.find(([begins]) => picture.startsWith(`scene/${begins}`))?.[1];
  return PLATES[picture] ?? (place?.startsWith("king") === true && PICTURES[`ground/${place}`] === undefined ? PLATES[KING] : undefined);
};
/** Who is in a picture where the words do not say who speaks: the opening is all hers. */
const CAST: Readonly<Record<string, readonly Who[]>> = { "open-1": ["cast", "soft"], "open-2": ["loy"], "open-3": ["her", "loy-as-her"], "open-4": ["her"] };
const NAMED = new Map<string, Who>([...Object.entries(PEOPLE).map(([id, p]) => [p.name, id as PersonId] as const)]);

/** Who says a line: one with no name over it is hers. */
const speaker = (by: string | null): Who => (by === null ? "her" : (NAMED.get(by) ?? "her"));

function staged(picture: string, lines: readonly IntroLine[]): { readonly ground: string | undefined; readonly figures: readonly Stands[] } {
  const name = picture.replace(/^scene\//, "");
  const place = PLACES.find(([begins]) => name.startsWith(begins))?.[1];
  const who = CAST[name] ?? [...new Set(lines.map(introLine).map((l) => speaker(l.by)))];
  // She looks to the right and they to the left, so she stands to the left of them.
  const order = [...who].sort((a, b) => Number(b in FIGURE) - Number(a in FIGURE));
  const standing = order.flatMap(figure);
  return { ground: place === undefined ? undefined : PICTURES[`ground/${place}`]?.url, figures: standing.length > 0 ? standing : figure("her") };
}

function Told(props: { readonly box: Props["box"]; readonly picture: string | null; readonly lines: readonly IntroLine[]; readonly children: ReactNode }) {
  const { box, picture, lines } = props;
  const plate = plateOf(picture);
  const { ground, figures } = plate !== undefined ? { ground: plate, figures: [] } : staged(picture ?? "", lines);
  const u = unitOf(box), alone = plate !== undefined && picture !== null && ALONE.has(picture);
  const said = lines.map(introLine);
  // Her own lines have no name over them, unless somebody else speaks beside her.
  const both = said.some((l) => l.by !== null);
  const first = lines[0];
  const came = useRef(0);
  useEffect(() => { came.current = performance.now(); }, [picture, first === undefined ? "" : introLine(first).text]);
  const drop = (e: SyntheticEvent): void => { e.preventDefault(); e.stopPropagation(); };
  return (
    <div className="m-page m-told" onClickCapture={(e) => { if (performance.now() - came.current < (alone ? ALONE_MS : STANDS_MS)) drop(e); }} onKeyDownCapture={(e) => { if (e.repeat) drop(e); }} data-form={box.form} style={sized(box)}>
      {ground !== undefined && <img key={picture} className="m-ground" data-of={plate === undefined ? undefined : (picture ?? undefined)} src={ground} alt="" draggable={false} />}
      <Figures of={figures} room={onPhone(box) ? { w: 366, h: box.size.h - 26 } : { w: box.size.w - 770 * u, h: box.size.h - 84 * u }} />
      <div key={alone ? "after" : "said"} className="m-plate" data-region="scene" data-low={plate === undefined ? undefined : ""} data-late={alone ? "" : undefined} style={alone ? { animationDelay: `${ALONE_MS - 400}ms` } : {}}>
        <div>{said.map((l, i) => (
          <p key={i} data-words="story">{both && <b>{l.by ?? "You"}</b>}{l.text}</p>
        ))}</div>
        <nav>{props.children}</nav>
      </div>
    </div>
  );
}

const Dots = (props: { readonly at: number; readonly of: number }): ReactNode => <span className="m-dots" aria-hidden="true">{Array.from({ length: props.of }, (_, i) => <i key={i} data-on={i === props.at ? "" : undefined} />)}</span>;

/** The opening: the shell's own controls (app/Intro.tsx), on our page. */
export const drawOpening = (one: boolean) => ({ screen, box, skip, dots, go }: IntroDrawn): ReactNode => (
  <Told box={box} picture={screen.picture} lines={screen.lines}>
    {!one && skip}
    {!one && dots}
    {go}
  </Told>
);

export type Shown = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/** One picture of a scene the run plays, over the page it left; a press anywhere goes on. */
export function Scene(props: { readonly box: Props["box"]; readonly shown: Shown; readonly at: number; readonly of: number; readonly onGo: () => void }) {
  const { shown, at, of, onGo } = props;
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [at]);
  return (
    <div data-region="scene-over" onClick={onGo} style={{ position: "absolute", inset: 0 }}>
      <Told box={props.box} picture={shown.picture} lines={shown.lines.map((l) => (l.by === null ? l.text : { by: l.by, text: l.text }))}>
        {of > 1 && <Dots at={at} of={of} />}
        <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: at < of - 1 ? "On to the next picture." : "Back to the game." }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), onGo())}>
          Continue
        </TipButton>
      </Told>
    </div>
  );
}
