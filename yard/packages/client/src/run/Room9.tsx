// Room 9 (SPEC §7.8, story section 12): the one page after a lost run (docs/yard/four-dollars/frame.md, "After a loss").
// Lt. Strand sits across the table with the statement and says one line: the first eligible of the scenes, each once, and
// with none eligible a true line read back from the dead run, or nothing when none is proved. On the table lie the thing the
// scene is about (the coffee, a blank toe tag, the statement face down), his cards and what he kept, and against the wall
// stands the last leaf of his calendar (end/Leaf.tsx): where it ended, whoever felled him over him, and he down on one knee.
// Beside it the way on: AGAIN, FROM THE TOP begins the next at once, as hard and by the same witness, or the other of
// REGULAR and HARD does; whoever else may tell it is a face.
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run.

import type { CSSProperties, MouseEvent } from "react";
import { useEffect, useState } from "react";
import type { DealOffer } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import { sound } from "../audio/door.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { usePace } from "../shared/app/pace.ts";
import { NO_SPOT_ACT } from "../assets/ink.ts";
import { Art } from "../shared/ui/Art.tsx";
import { PersonFace, Portrait } from "../shared/ui/Face.tsx";
import { Block } from "../shared/ui/His.tsx";
import { RelicEmblem } from "../shared/ui/RelicTile.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { undoThere } from "../shared/ui/Undo.tsx";
import { augieOffers, othersFor, unseenCases } from "./Bench.tsx";
import { TypedLines, typedLength, useTyping } from "./hub/Close.tsx";
import { useHold } from "./hub/parts.tsx";
import { EndPage, EndPeople, useEndSize } from "./end/EndPage.tsx";
import { Leaf, leafAt, useFallen } from "./end/Leaf.tsx";
import { Again, Begins, ToTitle } from "./end/WayOn.tsx";
import { ToldFirst, useToldFirst } from "./ToldFirst.tsx";
import { KeepRun } from "./kept/KeepRun.tsx";
import type { Room9Thing } from "./room9-scenes.ts";
import { room9Scene, sitsIn } from "./room9-scenes.ts";
import "./style.ts";

/** Out of the dark: when the bulb first catches and when it holds, in ms at Normal (style.ts `.bulb-on`); and Strand's letters a second. */
const BULB = { catches: 300, holds: 620 } as const;
const STRAND_CPS = 35;

/** The painting's panel, in its own px; it is scaled to cover the page. */
const PANEL = { w: 960, h: 540 } as const;

/** Where he speaks from in his painting, and where his words stand from there; over the pen, in the corner. */
const MOUTH = { x: 772 / 1728, y: 350 / 972 } as const;
const SAYS = { right: 62, up: 300, pen: 40 } as const;
/** How much nearer than the page's width his painting is taken, and the pen's, whose hand comes from behind the leaf. */
const NEAR = { his: 1.1, pen: 1.5 } as const;

/** A thing cut out of the painting it lies in, whose size this is: its outline there and the gap in it, and where on the table before him it lies: its left and its foot on the page, and how much larger. */
const PAINTED = { w: 1400, h: 788 } as const;
type Cut = { readonly line: string; readonly gap?: string; readonly left: number; readonly foot: number; readonly k: number };
const CUT: Partial<Record<Room9Thing, Cut>> = {
  coffee: { line: "530,523 540,512 560,507 603,503 643,506 670,512 682,522 684,539 690,539 702,536 715,538 728,548 735,562 735,582 728,597 715,612 695,623 688,631 683,639 679,640 678,648 668,656 665,662 643,669 603,672 573,669 550,662 544,655 534,646 533,595 531,545", gap: "682,578 687,568 689,559 697,552 705,551 712,554 718,563 719,578 714,593 703,605 690,610 682,610 681,595", left: 96, foot: 30, k: 1.1 },
  tag: { line: "280,573 284,563 296,554 314,549 340,545 362,548 390,555 416,562 431,565 436,560 447,560 451,564 460,563 473,547 520,536 522,535 620,552 700,569 778,587 776,596 734,670 728,672 640,654 540,634 460,620 433,594 440,582 433,580 430,574 402,576 374,583 350,593 326,597 300,594 286,585", gap: "288,575 296,561 316,554 344,552 374,557 410,566 390,572 362,582 338,591 316,591 296,584", left: 40, foot: 34, k: 0.86 },
  face_down: { line: "358,569 383,567 382,553 412,551 409,539 517,527 630,519 723,568 830,627 780,638 683,652 583,673 497,693 450,650 400,605", left: 30, foot: 20, k: 0.92 },
};
const points = (line: string): readonly (readonly [number, number])[] => line.split(" ").map((p) => p.split(",").map(Number) as [number, number]);

/** What the scene is about, on the table before him. */
function OnTable(props: { readonly thing: Room9Thing }) {
  const c = CUT[props.thing];
  if (c === undefined) return null;
  const line = points(c.line);
  const left = Math.min(...line.map(([x]) => x)), foot = Math.max(...line.map(([, y]) => y));
  // Round it and back to its first point, then round the gap: what lies inside both is out.
  const rings = [line, ...(c.gap === undefined ? [] : [points(c.gap)])].flatMap((r) => [...r, r[0]!]);
  return (
    <div data-on-table={props.thing} className="end-thing" style={{ left: c.left - left * c.k, bottom: c.foot - (PAINTED.h - foot) * c.k, width: PAINTED.w * c.k, height: PAINTED.h * c.k }}>
      <div style={{ width: "100%", height: "100%", clipPath: `polygon(evenodd, ${rings.map(([x, y]) => `${(x / PAINTED.w) * 100}% ${(y / PAINTED.h) * 100}%`).join(", ")})` }}>
        <Art assetKey={`panel/room9.${props.thing}`} act={NO_SPOT_ACT} />
      </div>
    </div>
  );
}

/** What he kept, on the table beside his cards: two large, a dozen small. */
const relicSize = (n: number): number => (n <= 2 ? 72 : n <= 10 ? 46 : n <= 18 ? 38 : 30);

/** Somebody else who may tell the next, and how. */
type Telling = { readonly id: string; readonly name: string; readonly face: string; readonly rule: string };

/** A face, whose way of telling it is under the pointer. A click begins it; a finger's first press says it (ToldFirst.tsx). */
function Other(props: Telling & { readonly act: number; readonly lit: boolean; readonly press: (e: MouseEvent) => void }) {
  const tip = useTip({ page: null, title: props.name, line: props.rule });
  return (
    <button type="button" {...tip} className="end-other" data-control="witness" data-witness={props.id} data-lit={props.lit ? "" : undefined} data-move-on="again" aria-label={`Hard, as ${props.name} tells it. ${props.rule}`} onClick={props.press}>
      <Portrait art={props.face} act={props.act} />
    </button>
  );
}

/** Whoever else may tell the next; and after one a witness told, Augie, who tells it as it was. */
function Others(props: { readonly witnesses: readonly DealOffer[]; readonly augie: boolean; readonly act: number }) {
  const store = useStore();
  const { profile } = useSnap();
  const { open, press } = useToldFirst((id) => {
    const d = props.witnesses.find((x) => x.id === id);
    if (d === undefined) store.next("hard");
    else store.callWitness(d.tuning);
  });
  const them: readonly Telling[] = [
    ...(props.augie ? [{ id: "augie", name: "Augie Sloane", face: "bust/augie", rule: augieOffers(unseenCases(store.pageGame, profile)) }] : []),
    ...props.witnesses.flatMap((d) => {
      const w = witnessOf(d.tuning);
      return w === null ? [] : [{ id: d.id, name: w.name, face: w.face, rule: d.face }];
    }),
  ];
  const told = them.find((x) => x.id === open);
  return (
    <div className="end-others" data-region="bench">
      {them.map((x) => (
        <Other key={x.id} {...x} act={props.act} lit={x.id === open} press={press(x.id)} />
      ))}
      {told !== undefined && <ToldFirst name={told.name} face={<Portrait art={told.face} act={props.act} />} line={told.rule} at={{ "data-control": "witness", "data-witness": told.id }} onClick={press(told.id)} />}
    </div>
  );
}

export function Room9() {
  const store = useStore();
  const snap = useSnap();
  // Chosen once, as the page opens: marking it seen must not swap it for the next scene on a re-render.
  const [scene] = useState(() => room9Scene(snap.profile));
  useEffect(() => {
    document.documentElement.dataset["act"] = "none";
    if (scene !== null) store.markRoom9(scene.id);
  }, [scene, store]);
  const [proved] = useState(() => store.readBack());
  // With nothing to say he reads the statement in silence.
  const line = scene?.line ?? proved;
  // What he can prove stands under a scene's own line.
  const under = scene?.line === undefined ? null : proved;
  // He sits there himself, or, over the pen, his hand does.
  const pen = scene?.thing === "statement";
  const run = snap.obs?.run;
  // After a loss as after a win, somebody else may tell the next.
  const others = run === undefined || snap.fromStart ? null : othersFor(store.pageGame, snap, run);
  const size = useEndSize();
  const { w, h } = size;
  // The painting covers the page and goes left of the leaf: his face and his hands stand clear of it.
  const cover = Math.max(w / PANEL.w, h / PANEL.h) * (pen ? NEAR.pen : NEAR.his);
  const at = { left: w - PANEL.w * cover, top: pen ? h - PANEL.h * cover : 0 };
  const mouth = { x: at.left + MOUTH.x * PANEL.w * cover, y: at.top + MOUTH.y * PANEL.h * cover };
  const saysAt = pen ? SAYS.pen : mouth.x + SAYS.right;
  const { people: fallen, wide } = useFallen(size, saysAt);
  // It is dark, the bulb comes on, and then he speaks: what he says is typed, and a press on the room shows all of it.
  const pace = usePace();
  useHold(pace === 0 ? null : BULB.catches * pace, () => sound("bulb"));
  const said = [...(line === null ? [] : [line]), ...(under === null ? [] : [under])];
  const typing = useTyping(typedLength(said), scene, pace === 0, { cps: STRAND_CPS / (pace === 0 ? 1 : pace), from: BULB.holds * pace, on: (nth) => said.join(" ")[nth] !== " " && sound("key") });
  const teller = witnessOf(run?.tuning?.name);
  const leaf = leafAt(size);
  const says: CSSProperties = pen ? { left: saysAt, top: SAYS.pen } : { left: saysAt, top: under === null ? Math.max(16, mouth.y - SAYS.up) : 20 };
  const other = run?.difficulty === "hard" ? "regular" : "hard";
  return (
    <EndPage region="room9" size={size} onClick={typing.finish} behind={pace !== 0 && <div className="dark bulb-on" aria-hidden="true" />}>
      <div style={{ position: "absolute", ...at, width: PANEL.w, height: PANEL.h, transform: `scale(${cover})`, transformOrigin: "0 0", overflow: "hidden" }}>
        <Art assetKey={sitsIn(scene)} act={NO_SPOT_ACT} />
      </div>
      {scene !== null && !pen && <OnTable thing={scene.thing} />}
      {run !== undefined && <Leaf run={run} size={size} />}
      <EndPeople people={fallen} size={size} />
      <span className="end-stamp" style={{ left: leaf.x + leaf.w - 372, top: leaf.y + leaf.h - 118 }}>
        You lost.
      </span>
      {line !== null && (
        <div data-room9-line={scene?.id ?? "read-back"} className="end-says" data-long={under !== null || undefined} style={{ ...says, maxWidth: pen ? 620 : wide }}>
          {pen ? (
            <PersonFace person="strand" act={NO_SPOT_ACT} size={92} />
          ) : (
            <svg className="end-tail" width="1" height="1" aria-hidden="true">
              <path d={`M6 60 L${-SAYS.right} ${mouth.y - Number(says.top)} L46 84Z`} />
            </svg>
          )}
          <p className="serif" data-words="story">
            <TypedLines lines={said.slice(0, 1)} chars={typing.chars} />
            {under !== null && (
              <span className="room9-proved">
                <TypedLines lines={[under]} chars={typing.chars - typedLength(said.slice(0, 1)) - 1} />
              </span>
            )}
          </p>
        </div>
      )}
      {/* On a phone the corner's buttons hold his cards, and the way on lies along the foot. */}
      {run !== undefined && !size.phone && (
        <div className="end-his">
          <div className="end-block">
            <Block deck={run.deck.length} />
          </div>
          <span className="end-relics" data-region="over-relics">
            {run.relics.map((r) => (
              <RelicEmblem key={r.relic} relic={r.relic} name={r.name} text={r.text} act={run.act} size={relicSize(run.relics.length)} />
            ))}
          </span>
        </div>
      )}
      <nav className="end-way">
        <div className="end-rows">
          {/* The owner, 2026-12-08 (BRIEF 5.17): the refrain begins again from the top, as Strand's statement does (story v3 7.5). */}
          <Again on={`on ${run?.difficulty === "hard" ? "Hard" : "Regular"}${teller === null ? "" : `, the way ${teller.name} tells it`}`} />
          <div className="end-less">
            {!snap.fromStart && <Begins difficulty={other} />}
            <ToTitle />
          </div>
        </div>
        <div className="end-beside" data-undo={undoThere(snap) || undefined}>
          <KeepRun />
          {others !== null && run !== undefined && <Others {...others} act={run.act} />}
        </div>
      </nav>
    </EndPage>
  );
}
