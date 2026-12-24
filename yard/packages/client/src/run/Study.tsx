// Study (SPEC §7.5), read by eye (screen R4, 2026-12-05): each card Study can
// upgrade, equal ones once, as it is: a + in the list is a card that has been upgraded. Beside them the one
// pointed at stands large, as it is and as it becomes, what changes marked on its face (CardRoom.tsx). A press
// keeps it there, and a second one, under it, upgrades it (PickedUp.tsx). A card upgraded this visit stands with a tick.
// The header is STUDY, the upgrades left as pips, and DONE. The old screen
// showed each card twice, its new text a third time and a button naming it
// again: 152 to 229 words (screen look 3).
// Study as a place (office-and-city.md §5.1): the desk lamp at home behind the panel, in every act (story v3 10.1).

import type { CardView, Observation } from "@yard/core";
import { actionKey } from "@yard/core";
import type { JournalEntry } from "../shared/session/journal.ts";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { cardName, cardWords } from "../shared/ui/card/words.ts";
import { ScrollMore } from "../shared/ui/ScrollMore.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { Listed } from "./CardRoom.tsx";
import { CardRoom, Many, listFace, once } from "./CardRoom.tsx";
import { InHandPresses, PickTile, PickedUp } from "./PickedUp.tsx";
import type { Good } from "./goods.ts";
import { DEALT, drawn, useGoods } from "./goods.ts";
import { useKeptScroll, visitOf } from "./kept-scroll.ts";
import { CountPips, Fact, RunScreen } from "./parts.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import { spare } from "../shared/layout/screens.ts";
import { Art } from "../shared/ui/Art.tsx";
import { DayMark, LookBack, useClosed } from "./hub/dayoff.tsx";

/** The room Study is taken in (§5): the desk lamp at home, every act. */
export const STUDY_ROOM = "duty/study";

/**
 * Past 1440 the desk runs off both edges of the window. Its painting is a cut-out, clear for 32 of its 1024 columns at
 * each side, so drawn to the page's own width it left a dark band of 54 px beside the desk at 1728.
 */
const DESK_TO_THE_EDGES = { inset: "0 -3.4%" } as const;

/** The uids upgraded since the visit began: upgrade entries after the journal's last Study. */
export function upgradedThisVisit(journal: readonly JournalEntry[], deck: readonly CardView[]): readonly CardView[] {
  const start = journal.findLastIndex((e) => e.key === actionKey({ t: "offDuty", what: "study" }));
  if (start < 0) return [];
  const keys = new Set(journal.slice(start + 1).map((e) => e.key));
  return deck.filter((c) => keys.has(actionKey({ t: "upgrade", card: c.uid })));
}

/** DONE: the one way out, with what it leaves unused in its tooltip. */
function Done(props: { readonly actionKey: string | null; readonly left: number }) {
  const tip = useTip({ page: "t:study", title: "Done studying", line: props.left > 0 ? `You still have ${props.left} ${props.left === 1 ? "upgrade" : "upgrades"}. The day ends anyway.` : "The day ends." });
  return (
    <ActionButton actionKey={props.actionKey} className="btn-big" tip={tip} moveOn="done">
      DONE
    </ActionButton>
  );
}

/** A card Study can upgrade, as it is, pressed to pick it up. */
function Upgrade(props: { readonly now: CardView; readonly actionKey: string | null; readonly act: number; readonly textFloor: number | undefined }) {
  const tip = useTip({ ...cardWords(props.now), title: `Upgrade ${cardName(props.now)}` });
  return (
    <PickTile actionKey={props.actionKey} tip={tip}>
      <ScaledCard face={props.now} act={props.act} tips={false} tip={false} textFloor={props.textFloor} />
    </PickTile>
  );
}

/** How his cards are dealt from his deck to their places: from when, the last by when, each how long, in ms at Normal; and the one that stands large beside them after them. */
const DEALS = { from: DEALT, last: 320, apart: 35, ms: 160 } as const;

/** His cards on their way from his deck to where they lie on `grid`, as far down as the page shows them. */
function dealt(grid: HTMLElement): readonly Good[] {
  const page = grid.closest<HTMLElement>(".run-screen");
  const deck = page?.querySelector(".his-block-at")?.getBoundingClientRect();
  if (page === null || page === undefined || deck === undefined) return [];
  const box = page.getBoundingClientRect();
  const k = box.width / (page.offsetWidth || 1) || 1;
  const slots = [...grid.querySelectorAll(".study-slot")].filter((s) => s.getBoundingClientRect().top < box.bottom);
  const apart = Math.min(DEALS.apart, (DEALS.last - DEALS.from) / Math.max(1, slots.length - 1));
  const cards = slots.flatMap((s, nth) => {
    const r = s.getBoundingClientRect();
    const from = `translate(${(deck.left + deck.width / 2 - r.left - r.width / 2) / k}px, ${(deck.top + deck.height / 2 - r.top - r.height / 2) / k}px) scale(${(0.6 * deck.width) / r.width})`;
    return [...s.children].flatMap((c) => (c.matches("button") ? [...c.children] : [c])).flatMap(drawn).map((el) => ({ el, from, at: DEALS.from + apart * nth, ms: DEALS.ms }));
  });
  const large = page.querySelector(".beside-in");
  return large === null ? cards : [...cards, { el: large, from: `translate(${(box.right - large.getBoundingClientRect().left) / k + 20}px, 0)`, at: DEALS.last, ms: DEALS.ms }];
}

/**
 * `look`: Study as entering would show it, the day off not yet taken (the owner, 2026-12-06): BACK for DONE, and the
 * first upgrade takes the day off (run/hub/dayoff.tsx's DayOffLook routes the press).
 */
export function Study(props: { readonly look?: Observation; readonly frame: Frame }) {
  const snap = useSnap();
  const look = props.look !== undefined;
  // Regression (a player's log, 2026-12-23): the desk pressed again on the day after showed two full dots beside the
  // padlock, "as if my two upgrades were still to be spent".
  const closed = useClosed() !== null;
  const obs = props.look ?? snap.shown;
  const grid = useKeptScroll("study", obs, look);
  useGoods(grid.ref, look ? `${snap.session}|${visitOf("study", obs)}` : null, dealt);
  const phone = props.frame.form === "phone";
  const { k: faceK, floor } = listFace(phone);
  if (obs === null || obs.screen.view !== "study") return null;
  const s = obs.screen;
  const act = obs.run.act;
  const done = look ? [] : upgradedThisVisit(snap.journal, obs.run.deck);
  // Every card keeps its place for the whole visit, in deck order, an upgraded one ticked where it stood, and the grid
  // keeps its scroll from the look to the screen the first upgrade opens. Regression (peek look, defect 5): the grid
  // went back to the top and the upgraded card moved to the end, so a fast second click upgraded another card. Of equal
  // ones the last goes first, so what is left of them stays where they stood.
  const upgrades = new Map(s.upgrades.map((c) => [c.uid as number, c] as const));
  const ticked = new Set(done.map((c) => c.uid as number));
  const open = once(obs.run.deck.filter((c) => upgrades.has(c.uid)), (c) => c, (c) => ({ ...upgrades.get(c.uid), uid: null })).map((all) => ({ all, n: all.length, now: all[0], up: upgrades.get(all[0].uid), key: keyOf(obs, "upgrade", (a) => a.card === all.at(-1)!.uid) }));
  type Shown = Listed<CardView> & { readonly key: string | null; readonly uid: number };
  const cards = obs.run.deck.flatMap((c): readonly Shown[] => {
    if (ticked.has(c.uid)) return [{ id: String(c.uid), uid: c.uid, now: c, n: 1, key: null }];
    const of = open.find((o) => o.now === c);
    return of === undefined ? [] : [{ id: String(c.uid), uid: c.uid, now: c, up: of.up, n: of.n, key: of.key }];
  });
  const picked = snap.pickedUp === null ? undefined : cards.find((x): x is typeof x & { key: string } => x.key === snap.pickedUp);
  const label = picked === undefined ? undefined : `Upgrade ${cardName(picked.now)}`;
  return (
    <RunScreen
      region="study"
      behind={
        <div className="room-pic" data-room={STUDY_ROOM} style={spare(props.frame) > 0 ? DESK_TO_THE_EDGES : undefined}>
          <Art assetKey={STUDY_ROOM} act={act} fit="cover" />
        </div>
      }
    >
      <div className="col list-page" style={{ position: "absolute", inset: 0, gap: 0 }}>
        <header className="row study-head">
          {/* No heading (the words table, 2026-12-09): the lamp-lit desk says where you are. */}
          {/* Those left and those done this visit: the base economy's count is not the visit's when a relic moves it (screen look 5, defect 2). */}
          {!closed && <CountPips sym="upgrade" on={s.left} of={s.left + done.length} tip={{ page: "t:study", title: `${s.left} ${s.left === 1 ? "upgrade" : "upgrades"} left`, line: "Press a card to see it large. A second press upgrades it." }} data={{ left: s.left }} />}
          <DayMark off="study" taken={!look} />
          <span style={{ flex: 1 }} />
          {look ? <LookBack /> : <Done actionKey={keyOf(obs, "finishStudy")} left={s.left} />}
        </header>
        <CardRoom cards={cards} act={act} held={picked?.id} label={label} foot={picked === undefined ? undefined : <InHandPresses actionKey={picked.key} press="UPGRADE" />}>
          <div className="study-grid" data-glide="" data-closed={closed ? "true" : undefined} {...grid} style={{ ["--face-k" as string]: faceK }}>
            {cards.map((c) =>
              c.up !== undefined ? (
                <div key={c.uid} className="study-slot" data-card-uid={c.uid} data-listed={c.id}>
                  <Upgrade now={c.now} act={act} actionKey={c.key} textFloor={floor} />
                  <Many n={c.n} />
                </div>
              ) : (
                <div key={c.uid} className="study-slot" data-card-uid={c.uid} data-listed={c.id} data-done="true">
                  <ScaledCard face={c.now} act={act} tips={false} textFloor={floor} />
                  <span className="plus-stamp">
                    <Fact sym="tick" tone="ink" size={30} tip={{ page: "t:upgrade", title: "Upgraded", line: "" }} />
                  </span>
                </div>
              ),
            )}
          </div>
          {!phone && <ScrollMore list={grid.ref} name="study" />}
        </CardRoom>
      </div>
      {phone && picked?.up !== undefined && <PickedUp actionKey={picked.key} label={label!} press="UPGRADE" now={picked.now} up={picked.up} act={act} frame={props.frame} />}
    </RunScreen>
  );
}
