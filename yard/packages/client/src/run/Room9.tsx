// Room 9 (SPEC §7.8, story section 12): the one page after a lost run (docs/yard/four-dollars/frame.md, "After a loss").
// The room fills it: green walls, a hanging bulb, a bare table. One scene plays, the first eligible in order, each once;
// with none eligible, Strand reads back a true line from the dead run, or nothing when none is proved. Each scene is one
// thing on the table, its own painting (the coffee, a blank toe tag, the statement and the pen, the statement face down,
// its last page in Strand's hands); what he says comes out of his mouth where he is in the picture, and with his face
// beside it where he is not (VOICE.md rule 1). On the table lie the days of the run (loss/Leaves.tsx), his cards and what
// he kept, and beside them the way on: AGAIN, FROM THE TOP begins the next at once, as hard and by the same witness.
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { witnessOf } from "@yard/content-noir";
import { PHONE, useFrameNow } from "../shared/layout/phone.ts";
import type { ClientProfile } from "../shared/session/profile.ts";
import { sound } from "../audio/door.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { usePace } from "../shared/app/pace.ts";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { NO_SPOT_ACT } from "../assets/ink.ts";
import { Art } from "../shared/ui/Art.tsx";
import { PersonFace } from "../shared/ui/Face.tsx";
import { RelicEmblem } from "../shared/ui/RelicTile.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Bench, othersFor } from "./Bench.tsx";
import { EndCount } from "./Streak.tsx";
import { TypedLines, typedLength, useTyping } from "./hub/Close.tsx";
import { useHold } from "./hub/parts.tsx";
import { Leaves } from "./loss/Leaves.tsx";
import { Bulb } from "./parts.tsx";
import BLOCK from "../shared/ui/his/block.webp";
import "./style.ts";

/** Out of the dark: when the bulb first catches and when it holds, in ms at Normal (style.ts `.bulb-on`); and Strand's letters a second. */
const BULB = { catches: 300, holds: 620 } as const;
const STRAND_CPS = 35;

/** The painting's panel, in its own px; it is scaled to cover the page. */
const PANEL = { w: 960, h: 540 } as const;

/** The thing on the table each scene shows, its painting `panel/room9.<thing>` (W13). */
export type Room9Thing = "coffee" | "tag" | "statement" | "face_down" | "last_page";

/** `line`: absent, what he says is what he can prove (run/hindsight.ts), and the thing is the picture's alone. */
export type Room9Scene = { readonly id: string; readonly line?: string; readonly thing: Room9Thing; readonly eligible: (p: ClientProfile) => boolean };

/**
 * Story section 12's scenes, in the order the first eligible one plays. Teaching data, not content (SPEC §17). The
 * mayor's scene is cut with its words (the table, 2026-12-09; it never played: Hale seen on a stage was not tracked).
 */
export const ROOM9_SCENES: readonly Room9Scene[] = [
  { id: "told-different", thing: "face_down", eligible: (p) => p.deaths.filter((d) => d.act === 3).length === 1 },
  // The owner, 2026-12-08 (BRIEF 5.17): the hook is the witness's signature, so Strand holds out the 1921 pen again (story
  // v3 7.5). A new id, so a profile that saw the old Act 2 scene sees this one once.
  { id: "strands-pen", thing: "statement", eligible: (p) => p.deaths.some((d) => d.act === 2) },
  { id: "toe-tag", thing: "tag", eligible: (p) => p.deaths.filter((d) => d.act === 1).length === 2 },
  { id: "from-the-top", line: "You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top.", thing: "coffee", eligible: (p) => p.deaths.length >= 1 },
];

export function room9Scene(p: ClientProfile): Room9Scene | null {
  return ROOM9_SCENES.find((s) => s.eligible(p) && !p.room9Seen.includes(s.id)) ?? null;
}

/** The room drawn in code: wall seams as paper lines on ink, the bulb, the desk. Real art (`panel/room9`) replaces it by file name. */
function Room() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <rect width="960" height="540" fill="var(--ink)" />
      {[120, 240, 360, 600, 720, 840].map((x) => (
        <line key={x} x1={x} y1={0} x2={x} y2={380} stroke="var(--paper)" strokeWidth={1.5} />
      ))}
      <line x1={0} y1={300} x2={960} y2={300} stroke="var(--paper)" strokeWidth={3} />
      <rect x={250} y={392} width={460} height={34} fill="var(--paper)" />
      <rect x={280} y={426} width={26} height={114} fill="var(--paper)" />
      <rect x={654} y={426} width={26} height={114} fill="var(--paper)" />
      <rect x={560} y={372} width={46} height={22} fill="var(--ink)" stroke="var(--paper)" strokeWidth={2} />
      <path d="M612 380 h12 a6 6 0 0 1 0 10 h-12" fill="none" stroke="var(--paper)" strokeWidth={2} />
    </svg>
  );
}

/**
 * Strand at the painted desk, in the 960 by 540 panel's pixels: the table's back edge where his bust stands (measured
 * on style B's panel/room9: 605 to 621 of 941 under him, so 348 of 540), the bust's square, and where its hard cut
 * across the chest falls in that square (bust/strand: opaque to row 889 of 1024). Regression (2026-12-03,
 * VERIFY-client-b defect 8): the cut stood 26 px above the table and he floated on the wall.
 */
export const STRAND = { left: 360, size: 230, tableEdge: 348, cut: 889 / 1024 } as const;

/** The bust's top: its cut on the table's back edge. */
export function strandTop(): number {
  return STRAND.tableEdge - STRAND.cut * STRAND.size;
}

/** The page as it is drawn: 1728 by 934 of its own pixels, set smaller whole, with more wall over it or beside it as the window has. */
const DRAWN = { w: 1728, h: 934 } as const;
/** Where he speaks from in his painting, and where his words stand from there. */
const MOUTH = { x: 772 / 1728, y: 350 / 972 } as const;
const SAYS = { right: 128, up: 246 } as const;
/** Where the way on begins, from the right. */
const WAY = 462 + 26;

/** What he kept, on the table beside his cards: two large, a dozen small. */
const relicSize = (n: number): number => (n <= 2 ? 72 : n <= 6 ? 46 : n <= 12 ? 34 : 27);

/** His cards under their rubber band, how many on a slip: a press opens them. */
function Cards(props: { readonly n: number }) {
  const store = useStore();
  const tip = useTip({ page: "t:deck", title: `Your deck, ${props.n} cards`, line: "" });
  return (
    <button type="button" {...tip} className="loss-block" aria-label={`Deck ${props.n}`} onClick={() => store.openDrawer("deck")} style={{ backgroundImage: `url(${BLOCK})` }}>
      <span>{props.n}</span>
    </button>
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
  // The scene's own painting when it is on disk; else the bare room with Strand at the desk.
  const thingKey = `panel/room9.${scene?.thing ?? "last_page"}`;
  const thing = resolveAsset(thingKey, NO_SPOT_ACT);
  const own = thing !== null && thing.status === "real";
  const panel = resolveAsset("panel/room9", NO_SPOT_ACT);
  const drawn = !own && (panel === null || panel.status === "drawn");
  const speaks = own && thingKey === "panel/room9.last_page";
  const frame = useFrameNow();
  const phone = frame?.form === "phone";
  const size = frame?.size ?? DRAWN;
  const k = Math.min(size.w / DRAWN.w, size.h / DRAWN.h);
  const w = size.w / k, h = size.h / k;
  // The painting covers the page. Where a thing lies on the table and nobody sits at it, it is taken a little nearer, so that
  // the thing stands above the leaves and beside the large one.
  const cover = Math.max(w / PANEL.w, (h + 5) / PANEL.h) * (speaks ? 1 : 1.15);
  const at = { left: speaks ? (w - PANEL.w * cover) / 2 : 0, top: h + (speaks ? 5 : 34) - PANEL.h * cover };
  const mouth = { x: at.left + MOUTH.x * PANEL.w * cover, y: at.top + MOUTH.y * PANEL.h * cover };
  // It is dark, the bulb comes on, and then he speaks: what he says is typed, and a press on the room shows all of it.
  const pace = usePace();
  useHold(pace === 0 ? null : BULB.catches * pace, () => sound("bulb"));
  const said = [...(line === null ? [] : [line]), ...(under === null ? [] : [under])];
  const typing = useTyping(typedLength(said), scene, pace === 0, { cps: STRAND_CPS / (pace === 0 ? 1 : pace), from: BULB.holds * pace, on: (nth) => said.join(" ")[nth] !== " " && sound("key") });
  const run = snap.obs?.run;
  const teller = witnessOf(run?.tuning?.name);
  // After a loss as after a win, somebody else may tell the next.
  const others = run === undefined ? null : othersFor(store.pageGame, snap, run);
  const says: CSSProperties = speaks ? { left: mouth.x + SAYS.right, top: Math.max(24, mouth.y - SAYS.up) } : { left: 840, top: Math.max(24, h * 0.08) };
  // Whoever may tell the next stands above the way on, and on a phone they come up beside what he says.
  const room = w - Number(says.left) - (others !== null && phone ? WAY + 20 : 40);
  return (
    <div data-region="room9" className="run-screen" style={{ display: "block", overflow: "hidden" }} onClick={typing.finish}>
      {pace !== 0 && <div className="dark bulb-on" aria-hidden="true" />}
      <div className="loss" style={{ width: w, height: h, transform: `scale(${k})`, ["--small" as string]: `${Math.max(24, 14 / k)}px`, ["--tap" as string]: `${phone ? PHONE.tap / k : 0}px` }}>
        <div style={{ position: "absolute", ...at, width: PANEL.w, height: PANEL.h, transform: `scale(${cover})`, transformOrigin: "0 0", overflow: "hidden" }}>
          {own ? (
            <Art assetKey={thingKey} act={NO_SPOT_ACT} />
          ) : drawn ? (
            <>
              <Room />
              <div style={{ position: "absolute", left: 330, top: 0, width: 300, height: 400 }}>
                <Bulb width={300} height={400} cone="paper" />
              </div>
              <div style={{ position: "absolute", left: 425, top: 250, width: 110, height: 142, overflow: "hidden" }}>
                <Art assetKey="bust/strand" act={NO_SPOT_ACT} />
              </div>
            </>
          ) : (
            <>
              <Art assetKey="panel/room9" act={NO_SPOT_ACT} />
              {/* The painted room is empty (tools/art/scenes.ts: the bulb "over a bare wooden table"); SPEC §7.8 puts Strand
                  at the desk, so his bust sits behind the table's back edge, under the bulb, its cut on that edge. */}
              <div data-strand="desk" style={{ position: "absolute", left: STRAND.left, top: strandTop(), width: STRAND.size, height: STRAND.tableEdge - strandTop(), overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: STRAND.size, height: STRAND.size }}>
                  <Art assetKey="bust/strand" act={NO_SPOT_ACT} fit="contain" />
                </div>
              </div>
            </>
          )}
        </div>
        {line !== null && (
          <div data-room9-line={scene?.id ?? "read-back"} className="loss-says" style={{ ...says, maxWidth: room }}>
            {speaks ? (
              <svg className="loss-tail" width="1" height="1" aria-hidden="true">
                <path d={`M38 ${mouth.y - Number(says.top) - 186} L${-SAYS.right} ${mouth.y - Number(says.top)} L110 ${mouth.y - Number(says.top) - 186}Z`} />
              </svg>
            ) : (
              <PersonFace person="strand" act={NO_SPOT_ACT} size={92} />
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
        {run !== undefined && (
          <>
            <Leaves run={run} />
            <div className="loss-his">
              <Cards n={run.deck.length} />
              <span className="loss-relics" data-region="over-relics">
                {run.relics.map((r) => (
                  <RelicEmblem key={r.relic} relic={r.relic} name={r.name} text={r.text} act={run.act} size={relicSize(run.relics.length)} />
                ))}
              </span>
            </div>
          </>
        )}
        <div className="loss-way">
          {/* The owner, 2026-12-08 (BRIEF 5.17): the refrain begins again from the top, as Strand's statement does (story v3 7.5). */}
          <button type="button" className="loss-again" data-control="again" data-move-on="again" onClick={() => store.again()}>
            AGAIN, FROM THE TOP
          </button>
          <div className="loss-foot">
            <span className="serif" data-region="again-on">
              on {run?.difficulty === "hard" ? "Hard" : "Regular"}
              {teller === null ? "" : `, the way ${teller.name} tells it`}
            </span>
            <button type="button" data-control="title" data-move-on="title" onClick={() => store.toTitle()}>
              TITLE
            </button>
          </div>
          {/* Above the bar on the page, and after it for the keys. */}
          {others !== null && run !== undefined && <Bench {...others} act={run.act} />}
          <EndCount end={snap.runEnd} />
        </div>
      </div>
    </div>
  );
}
