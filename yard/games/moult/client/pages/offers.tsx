// What a fight or a chest leaves: cards to take one of, or relics. The offer is the page, as large as the window lets it
// be; what the fight paid stands beside the heading.

import { useEffect } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { relicsOffered } from "../../../../packages/core/src/index.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { game } from "../../content/index.ts";
import { cardFace } from "../pack.tsx";
import { groundOf } from "../stage/scene.ts";
import { faceOf } from "../table.tsx";
import { Deal, FACE, fitCards } from "./face.tsx";
import { painted } from "./figures.tsx";
import { Bodies, Killed, foughtIn, greatOne } from "./killed.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Paid } from "./more.ts";
import { moreOf } from "./more.ts";
import { Falls, Opens, fetchOyster, useOpens } from "./oyster.tsx";
import type { Props } from "./page.tsx";
import { Beside, FRIEZE, Heading, Page, Said, Way, keyOf, onPhone, pageObs, roomOf, unitOf, useStill } from "./page.tsx";

/** The least margin anything is drawn in, px. */
const MARGIN = 72;

export function Reward(props: Props) {
  const { model, box } = props;
  const o = pageObs(model);
  const screen = o?.screen.view === "reward" ? o.screen : null;
  const { legal } = model;
  const choice = screen?.choice ?? null;
  const cards = choice?.choice === "card" ? choice.options : [];
  const relics = choice === null ? [] : relicsOffered(choice);
  const on = legal.filter((l) => l.action.t !== "takeCard" && l.action.t !== "takeRelic" && l.action.t !== "travel");
  const u = unitOf(box);
  const phone = onPhone(box);
  const room = roomOf(box);
  const last = o === null ? undefined : o.run.map?.stops.find((s) => s.id === o.run.map!.at);
  const chest = last?.kind === "chest";
  const { fought } = moreOf(o), ground = fought === null ? undefined : groundOf({ enemies: [], case: { id: fought } } as never);
  // What a boss leaves is chosen beside what is left of it.
  const fell = chest || fought === null ? [] : foughtIn(fought), boss = relics.length === 0 ? null : greatOne(fell), beside = (chest && relics.length > 0) || boss !== null;
  // The replay holds this page once she has taken one: the run has it already, and the page not yet.
  const has = (of: Observation | null, r: string): boolean => of?.run.relics.some((x) => x.relic === r) ?? false;
  const taken = beside ? (relics.find((r) => has(model.obs, r.relic) && !has(o, r.relic)) ?? null) : null, still = useStill();
  const opens = useOpens(chest && relics.length > 0 && !still ? `${o!.run.act} ${last!.id} ${o!.run.day} ${o!.run.gold} ${o!.run.deck.map((c) => c.uid).join()}` : null) && taken === null;
  useEffect(() => { if (chest) fetchOyster(); }, [chest]);
  // As with a relic, so with a card: it goes to the deck, and the others drop.
  const held = new Set(o?.run.deck.map((c) => c.uid)), took = o === model.obs ? null : (model.obs?.run.deck.find((c) => !held.has(c.uid)) ?? null);
  const fit = fitCards(cards.length, { w: room.w - (phone ? 60 : 160 * u), h: room.h - (phone ? 84 : (chest || fought === null ? 230 : 262 + FRIEZE) * u) }, phone ? 16 : 52 * u, 1.92 * (phone ? 1 : u), phone ? 0.7 : 0.9);
  // A phone has no room for the picture they lie in: they are drawn in the margin, beside the cards.
  const margin = !phone || cards.length === 0 ? 0 : (room.w - fit.cols * (FACE.w * fit.scale + fit.gap)) / 2 - 8;
  return (
    <Page {...props} region="reward" ground={chest || boss !== null ? undefined : ground} fell={fell} className="m-offer">
      {chest && relics.length > 0 && <Beside box={box} act={o?.run.act ?? 1} picture={taken === null ? "page/chest-1" : "page/chest-shut"} over={still ? undefined : taken !== null ? (room) => <Falls room={room} /> : opens ? (room) => <Opens room={room} /> : undefined} from={836} fromPhone={480} />}
      {boss !== null && <Beside box={box} act={o?.run.act ?? 1} figures={painted("her", "hero/idle")} ground={ground ?? null} stand={(of, room) => <Killed foe={boss} her={of[0]} room={room} />} from={836} fromPhone={480} />}
      <div className="m-top">
        <Heading>{cards.length > 0 ? "Take a card" : relics.length > 1 ? "Take one" : "Take it"}</Heading>
        <PaidOut paid={moreOf(o).paid} brief={beside} />
      </div>
      {cards.length > 0 && (
        <Deal
          zone="reward"
          fit={fit}
          {...(phone ? { laid: 172 } : {})}
          cards={cards.map((f, i) => ({ id: f.card, drops: took !== null && took.card !== f.card, face: faceOf(f, 1000 + i), k: keyOf(legal, (a) => a.t === "takeCard" && a.card === f.card) }))}
        />
      )}
      {relics.length > 0 && (
        <div data-region="options" className="m-things" data-as={beside ? "rows" : undefined}>
          {relics.map((r) => (
            <ThingTile key={r.relic} art={`relic/${r.relic}`} name={r.name} says={r.text} k={keyOf(legal, (a) => a.t === "takeRelic" && a.relic === r.relic)} moveOn="relic" gone={taken !== null && taken !== r} />
          ))}
        </div>
      )}
      {margin > MARGIN && fell.length > 0 && <div className="m-margin"><Bodies foes={fell} room={{ w: margin, h: room.h * 0.6 }} most={150} /></div>}
      <div className="m-foot">
        {taken === null && on.map((l) => (
          <Way key={l.key} k={l.key} on={l.action.t === "skipCard" ? "skip" : "leave"}>
            {l.action.t === "skipCard" ? "Take none" : l.action.t === "leaveRelic" ? "Leave it" : "Go on"}
          </Way>
        ))}
      </div>
    </Page>
  );
}

/** `brief`: a jar stands there as its picture alone, and says itself where it is pointed at. */
function PaidOut(props: { readonly paid: Paid | null; readonly brief: boolean }) {
  if (props.paid === null) return null;
  const { gold, jars } = props.paid;
  return (
    <p className="m-paid" data-region="paid">
      {gold > 0 && <span><Glyph name="gold" size={30} />+{gold}</span>}
      {jars.map((j, i) => {
        const jar = game.content.favors?.[j as never];
        return jar === undefined ? null : <JarFound key={i} id={j} name={jar.name} brief={props.brief} />;
      })}
    </p>
  );
}

function JarFound(props: { readonly id: string; readonly name: string; readonly brief: boolean }) {
  const does = cardFace(`jar_${props.id}`)?.text ?? "";
  const tip = useTipOn({ title: props.name, line: `${does} Used once, on your turn. Costs nothing.`.trim() }, does);
  return (
    <span {...tip}>
      <i className="m-jar"><Art artKey={`jar/${props.id}`} w={58} h={58} fit="contain" /></i>
      {props.brief ? <Said>And a jar: {props.name}</Said> : <>And a jar: {props.name}</>}
    </span>
  );
}

/** A thing she can have: its picture, its name and what it does, all of it the press that takes it. `cost`: what stands under it. */
export function ThingTile(props: { readonly art: string; readonly name: string; readonly says: string; readonly k: ActionKey | null; readonly moveOn?: string; readonly gone?: boolean; readonly cost?: React.ReactNode; readonly why?: string | undefined }) {
  const store = useStore();
  // On a phone a hold is how a thing is read, and what the tile itself says may lie below the edge.
  const words = useForm() === "phone" ? { title: props.name, line: props.says } : { title: (props.k === null ? undefined : store.nameOf(props.k)) ?? props.name, line: "" };
  const tip = useTipOn(words, props.says);
  return (
    <ActionButton actionKey={props.k} tip={tip} className="m-tile" {...(props.moveOn === undefined ? {} : { moveOn: props.moveOn })} {...(props.why === undefined ? {} : { reason: props.why })} attrs={props.gone === true ? { "data-gone": "" } : {}}>
      <span data-goes={props.art.replace("/", ":")}><Art artKey={props.art} w={200} h={200} fit="contain" /></span>
      <b>{props.name}</b>
      <span data-words="rules"><Words text={props.says} way="mark" /></span>
      {props.cost}
    </ActionButton>
  );
}

export type Screen<V extends Observation["screen"]["view"]> = Extract<Observation["screen"], { view: V }>;
