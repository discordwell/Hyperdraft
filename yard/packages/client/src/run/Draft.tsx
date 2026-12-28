// The draft a run opens with, as a witness's telling may (June Lacey's: core content.ts `opens`): a page of cards, of
// relics or of boss relics all in sight at once, so many of them to keep. A press picks one up or puts it back, and one
// button takes them: a deck is seen coming before any of it is settled.

import type { CardFaceView, Observation, RewardView } from "@yard/core";
import { relicsOffered } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { phoneTextFloor } from "../shared/layout/run-phone.ts";
import { PHONE } from "../shared/layout/phone.ts";
import { hisPlaces } from "../shared/layout/his.ts";
import { skin } from "../shared/theme/skin.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Portrait } from "../shared/ui/Face.tsx";
import { ScrollMore } from "../shared/ui/ScrollMore.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { Find } from "../shared/ui/card/rarity.tsx";
import { cardName, cardWords } from "../shared/ui/card/words.ts";
import { InDeck } from "./InDeck.tsx";
import { CountPips, DeckStrip, RunScreen } from "./parts.tsx";
import { said } from "./again.ts";

/** What lies on the page: its heading, its foot, and the gaps between the cards. */
const PAGE = { head: 76, foot: 64, pad: 16, gap: 14, across: 6, ware: 14 } as const;
const PHONE_ACROSS = 5;

/** The cards' scale: six across and two down in sight at a desk; on a phone five across, and the page scrolls. */
export function draftFaceScale(frame: Frame): number {
  const his = hisPlaces(frame.size, frame.form);
  const h = frame.size.h;
  const w = frame.size.w - his.column;
  const face = skin.card.wide;
  if (frame.form === "phone") return (w - 20 - (PHONE_ACROSS - 1) * 6 - PHONE_ACROSS * PAGE.ware) / (PHONE_ACROSS * face.w);
  const wide = (w - 2 * PAGE.pad - (PAGE.across - 1) * PAGE.gap - PAGE.across * PAGE.ware) / (PAGE.across * face.w);
  const high = (h - his.head - PAGE.head - PAGE.foot - 2 * PAGE.pad - 3 * PAGE.gap - 2 * PAGE.ware) / (2 * face.h);
  return Math.floor(Math.min(wide, high) * 1000) / 1000;
}

/** Something on the page to pick up or put back. */
function Pick(props: { readonly id: string; readonly on: boolean; readonly full: boolean; readonly name: string; readonly tip: Parameters<typeof useTip>[0]; readonly className: string; readonly onPress: () => void; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <button type="button" {...tip} className={`ware pick ${props.className}`} data-drafts={props.id} data-pick={props.on ? "on" : "off"} data-full={props.full && !props.on ? "true" : undefined} aria-pressed={props.on} aria-label={props.name} onClick={props.onPress}>
      {props.children}
      {props.on && (
        <span className="pick-mark" aria-hidden="true">
          <Sym name="tick" size={22} />
        </span>
      )}
    </button>
  );
}

type Choice = Exclude<RewardView["choice"], { readonly choice: "thing" }>;

const NOUN = { card: ["card", "cards"], relic: ["relic", "relics"], bossRelic: ["boss relic", "boss relics"] } as const;

export function Draft(props: { readonly obs: Observation; readonly choice: Choice; readonly after: number; readonly frame: Frame }) {
  const store = useStore();
  const { obs, choice, frame } = props;
  const { act } = obs.run;
  const [picked, setPicked] = useState<readonly number[]>([]);
  const phone = frame.form === "phone";
  const page = useRef<HTMLDivElement>(null);
  const cards: readonly CardFaceView[] = choice.choice === "card" ? choice.options : [];
  const relics = choice.choice === "card" ? [] : relicsOffered(choice);
  const wanted = choice.picks ?? 1;
  const leave = keyOf(obs, "leaveRelic");
  const full = picked.length >= wanted;
  const teller = witnessOf(obs.run.tuning?.name);
  const noun = NOUN[choice.choice === "card" ? "card" : choice.choice === "bossRelic" ? "bossRelic" : "relic"];
  const toggle = (i: number) => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : full ? picked : [...picked, i]);
  const take = () => {
    const keys = picked.map((i) => (choice.choice === "card" ? keyOf(obs, "takeCard", (a) => a.card === cards[i]!.card) : keyOf(obs, "takeRelic", (a) => a.relic === relics[i]!.relic)));
    store.pressAll([...keys, ...(full ? [] : [leave])].filter((key) => key !== null));
  };
  const ready = full || leave !== null;
  const k = draftFaceScale(frame);
  return (
    <RunScreen region="reward">
      <div className="draft" data-region="draft" data-draft={choice.choice}>
        <div className="draft-head">
          {teller !== null && (
            <span className="draft-face" aria-hidden="true">
              <Portrait art={teller.face} act={act} />
            </span>
          )}
          <div>
            <div className="display draft-asks" data-picks={wanted}>
              TAKE {said(wanted).toUpperCase()} {noun[wanted === 1 ? 0 : 1].toUpperCase()}
            </div>
            {props.after > 0 && (
              <div className="draft-after">
                <CountPips sym="log" on={props.after} of={props.after} tip={{ title: props.after === 1 ? "One more page" : `${props.after} more pages`, line: "Then the first morning." }} data={{ after: props.after }} />
              </div>
            )}
          </div>
        </div>
        <div ref={page} className={choice.choice === "card" ? "draft-cards" : "draft-relics"} data-region="options" data-card-list={choice.choice === "card" ? "" : undefined} data-choice={choice.choice} style={{ ["--face-k" as string]: k, ["--across" as string]: choice.choice === "card" ? (phone ? PHONE_ACROSS : PAGE.across) : phone ? 3 : relics.length > 6 ? 5 : 3 }}>
          {cards.map((c, i) => (
            <Pick key={i} id={c.card} on={picked.includes(i)} full={full} name={cardName(c)} tip={cardWords(c)} className="ware-card" onPress={() => toggle(i)}>
              <Find rarity={c.rarity}>
                <ScaledCard face={c} act={act} tip={false} textFloor={phone ? phoneTextFloor(k) : undefined} foot={<InDeck piece={c} more={picked.filter((x) => x !== i).map((x) => cards[x]!)} />} />
              </Find>
            </Pick>
          ))}
          {relics.map((r, i) => (
            <Pick key={r.relic} id={r.relic} on={picked.includes(i)} full={full} name={`${r.name}: ${r.text}`} tip={{ page: `r:${r.relic}`, title: r.name, line: "A relic works for the rest of the run." }} className="ware-relic" onPress={() => toggle(i)}>
              <span className="relic-face on-paper" data-relic-face="true">
                <span className="emblem">
                  <Art assetKey={`relic/${r.relic}`} act={act} fit="contain" />
                </span>
                <span className="nm">{r.name}</span>
                <span className="tx" data-words="rules">
                  <Words text={r.text} />
                </span>
                <InDeck piece={{ relic: r.relic }} />
              </span>
            </Pick>
          ))}
        </div>
        {!phone && choice.choice !== "card" && <ScrollMore list={page} name="draft" />}
        <div className="draft-foot">
          <DeckStrip deck={obs.run.deck} ghost={picked.flatMap((i) => cards[i]?.symbols ?? [])} />
          <button type="button" className={ready ? "spot-fill btn-big" : "btn-big"} data-control="draft-take" data-move-on="take" disabled={!ready} onClick={take} style={{ minHeight: PHONE.tap, ...(ready ? { borderColor: "var(--spot)" } : {}) }}>
            {picked.length === 0 && leave !== null ? (relics.length > 2 ? "TAKE NONE" : "TAKE NEITHER") : full ? (wanted === 1 ? "TAKE IT" : wanted === 2 ? "TAKE BOTH" : `TAKE THESE ${said(wanted).toUpperCase()}`) : leave !== null ? "TAKE ONLY THIS" : `${picked.length} OF ${wanted}`}
          </button>
        </div>
      </div>
    </RunScreen>
  );
}
