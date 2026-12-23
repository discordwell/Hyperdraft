// The run bar on every screen (SPEC §4.2 `RunView`): the day strip, HP (except
// on the encounter screen, where the player plate owns it), gold, the relic
// shelf, the deck, the Casebook, the Log and the menu, each a glyph and its
// number with its words in a tooltip (screen R4, 2026-12-05: "DAY", "HP",
// "GOLD", "DECK", "CASEBOOK" and "LOG" were six of every run screen's words).
// The words build (BUILD-WORDS W10, 2026-12-09; first-run.new.md screen 11): no
// act and no HARD, since the act card names the act and the new-run screen the
// difficulty; a glyph whose title says what it is has no line under it. Numbers
// that animate come from the presented View.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { Landing } from "../app/air.ts";
import { onLanding, useAir } from "../app/air.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { paced } from "../app/pace.ts";
import type { SymbolName } from "../theme/symbols.ts";
import { SYMBOL_PAGE } from "../theme/symbols.ts";
import type { FavorView, Observation } from "@yard/core";
import { variantsOf } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import { BUILD_COMMIT } from "../../run/variant.ts";
import { PHONE, useForm } from "../layout/phone.ts";
import { Portrait } from "./Face.tsx";
import { KitSlots } from "./Piece.tsx";
import { RelicEmblem } from "./RelicTile.tsx";
import { Sym } from "./Sym.tsx";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";
import { inCasebook } from "./flags.ts";
import { openWiki } from "../wiki/store.ts";

export const DAYS_PER_ACT = 12;

/** What takes a landing on the bar swells with each. */
export function useSwell(at: Landing | undefined): { readonly ref: (el: HTMLElement | null) => void } {
  const el = useRef<HTMLElement | null>(null);
  useEffect(
    () =>
      at === undefined
        ? undefined
        : onLanding((to) => {
            if (to === at && paced(1) > 0) el.current?.animate([{ scale: "1.2" }, { scale: "1" }], { duration: paced(180), easing: "ease-out" });
          }),
    [at],
  );
  return { ref: (x) => void (el.current = x) };
}

/** A glyph and its number on the bar, its words a tooltip; a button when it opens a drawer. */
function BarPart(props: { readonly lands?: Landing; readonly sym: SymbolName; readonly n?: number | string | undefined; readonly tip: TipWords; readonly onClick?: () => void; readonly label: string; readonly data?: Record<string, string | number> }) {
  const tip = useTip({ page: SYMBOL_PAGE[props.sym], ...props.tip });
  const phone = useForm() === "phone";
  const swell = useSwell(props.lands);
  const data = Object.fromEntries(Object.entries(props.data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  const body = (
    <>
      <Sym name={props.sym} size={18} />
      {props.n !== undefined && <span>{props.n}</span>}
    </>
  );
  // On a phone what is tapped for its words is a tap's size, as the shell's bar draws it (ui/RunBar.tsx).
  const style: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 5, ...({ "--cut": "var(--ink)" } as CSSProperties), ...(phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap, justifyContent: "center" } : {}) };
  if (props.onClick === undefined)
    return (
      <span {...tip} {...data} {...swell} role="img" aria-label={props.label} style={style}>
        {body}
      </span>
    );
  return (
    <button type="button" {...tip} {...data} {...swell} aria-label={props.label} onClick={props.onClick} style={{ ...style, minHeight: phone ? PHONE.tap : 0, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)" }}>
      {body}
    </button>
  );
}

/** A button on the bar drawn as one mark, its name its words. */
function BarButton(props: { readonly tip: TipWords; readonly "data-control"?: string; readonly style: CSSProperties; readonly onClick: () => void; readonly children: string }) {
  const tip = useTip(props.tip);
  return (
    <button type="button" {...tip} data-control={props["data-control"]} aria-label={props.tip.title} style={props.style} onClick={props.onClick}>
      {props.children}
    </button>
  );
}

/**
 * The variant the run plays, when it is not the game's default (BUILD.md V1; owner 2026-12-06, BRIEF 5.11: "let me play
 * both the loose and the extra loose ones"): its title beside HARD; on the fight screen a mark, its title the tooltip's,
 * so the fight's words at rest do not grow. The tooltip names the build's commit. A witness's telling is no variant: it
 * is their face, first on the relic shelf (`TellerFace`).
 */
export function VariantMark(props: { readonly fight: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const v = (snap.shown ?? snap.obs)?.run.tuning ?? null;
  const about = v === null ? undefined : variantsOf(store.pageGame).find((x) => x.name === v.name)?.about;
  const tip = useTip({ page: null, title: v?.title ?? "", line: `${about ?? ""}` });
  const phone = useForm() === "phone";
  if (v === null || v.isDefault || v.deal !== undefined) return null;
  return (
    <span {...tip} className="spot" data-variant={v.name} role="img" aria-label={v.title} style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap } : {}) }}>
      {props.fight ? <Sym name="plus" size={16} /> : v.title.toUpperCase()}
    </span>
  );
}

/** Whoever tells this run: their face first on the relic shelf all run long, and what is different their way in its words. */
function TellerFace(props: { readonly teller: NonNullable<ReturnType<typeof witnessOf>>; readonly rule: string; readonly act: number }) {
  const tip = useTip({ page: null, title: props.teller.name, line: props.rule }, { focusable: false });
  return (
    <span {...tip} data-teller={props.teller.id} role="img" aria-label={`${props.teller.name}: ${props.rule}`} style={{ flex: "none", width: 28, height: 28, marginRight: 4, border: "var(--stroke-hair) solid var(--spot)", background: "var(--ink)", overflow: "hidden" }}>
      <Portrait art={props.teller.face} act={props.act} />
    </span>
  );
}

/** The act's days as boxes, today lit; their words a tooltip. */
function Days(props: { readonly day: number }) {
  const tip = useTip({ page: "t:day", title: `Day ${props.day} of ${DAYS_PER_ACT}`, line: `Day ${DAYS_PER_ACT} is the act's last case.` });
  const phone = useForm() === "phone";
  return (
    <span {...tip} className="row" style={{ gap: 2, alignItems: "center", flex: "none", flexWrap: "nowrap", ...(phone ? { minHeight: PHONE.tap } : {}) }} role="img" aria-label={`Day ${props.day} of ${DAYS_PER_ACT}`}>
      {Array.from({ length: DAYS_PER_ACT }, (_, i) => (
        <span key={i} data-day={i + 1} data-today={i + 1 === props.day ? "true" : undefined} style={{ width: 14, height: 14, border: "var(--stroke-hair) solid var(--paper)", background: i + 1 === props.day ? "var(--spot)" : i + 1 < props.day ? "var(--paper)" : "transparent" }} />
      ))}
    </span>
  );
}

/** Somebody who owes you one, as his calling card. */
function OwesYou(props: { readonly f: FavorView }) {
  const { f } = props;
  const tip = useTip({ page: "t:favor", title: `${f.name} owes you one`, line: `${f.text} Once, any time on your turn, for nothing.` });
  return (
    <span {...tip} className="paper display" data-owes={f.favor} role="img" aria-label={`${f.name} owes you one. ${f.text}`} style={{ padding: "2px 6px", borderBottom: "3px solid var(--aim-line)", borderRadius: 2, fontSize: "var(--fs-sm)", lineHeight: 1, whiteSpace: "nowrap" }}>
      {f.name.toUpperCase()}
    </span>
  );
}

/** A heal shown on the bar (rule 186's heal between acts): HP from `from` to `to` of `max`, filling over `ms`. */
export type BarHeal = { readonly from: number; readonly to: number; readonly max: number; readonly ms: number };

/**
 * The HP bar filling (rule 186; story v3 7: "the heal between acts, shown as the HP bar filling with no words"): the
 * heart, a bar from what was left to what the heal gives, and the number counting up with it. `large`: over a picture.
 */
export function HealBar(props: { readonly heal: BarHeal; readonly large?: boolean }) {
  const large = props.large === true;
  const store = useStore();
  const h = props.heal;
  const [hp, setHp] = useState(h.ms === 0 ? h.to : h.from);
  useEffect(() => {
    if (h.ms === 0) {
      setHp(h.to);
      return;
    }
    const clock = store.clock;
    const t0 = clock.now();
    let live = true;
    clock.loop(() => {
      if (!live) return false;
      const f = Math.min(1, (clock.now() - t0) / h.ms);
      setHp(Math.round(h.from + (h.to - h.from) * f));
      return f < 1;
    });
    return () => {
      live = false;
    };
  }, [store, h.from, h.to, h.ms]);
  const share = (n: number) => `${(100 * Math.max(0, Math.min(n, h.max))) / Math.max(1, h.max)}%`;
  return (
    // The track gives up width before anything on the bar wraps. Regression (Her Mark 4a's look, finding 8): at 1024 with
    // five relics its fixed 220 px wrapped the act's name ("ACT 2 BLACK / WATER") and the days (10 + 2).
    <span data-heal-bar="true" data-hp={hp} data-hp-to={h.to} role="img" aria-label={`HP ${hp} of ${h.max}`} className={large ? "heal-large display" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: large ? 14 : 8, flex: "0 1 auto", minWidth: 0, whiteSpace: "nowrap" }}>
      <Sym name="heart" size={large ? 34 : 18} />
      <span style={{ position: "relative", flex: large ? "0 1 460px" : "0 1 220px", minWidth: 48, height: large ? 26 : 14, border: "var(--stroke-hair) solid var(--paper)", background: "var(--ink)" }}>
        <span data-heal-from="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(h.from), background: "var(--paper)", opacity: 0.55 }} />
        <span data-heal-fill="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(hp), background: "var(--spot)" }} />
      </span>
      <span className="num">
        {hp}/{h.max}
      </span>
    </span>
  );
}

/**
 * `fight`: the encounter's bar, without HP (the player plate owns it) and without the act's name, which is the bar's
 * tooltip there (screen look 3, defect 6, 2026-12-05: the owner's 30 words at rest on a fight screen, which a sixth card
 * in hand passed; the name is three words of every fight screen and nothing the fight reads).
 */
/**
 * `compact`: the phone's fight bar (encounter-phone.ts), at the top right beside the case band: the relics, the deck,
 * the casebook, the log and the menu. The days and the gold are on every other screen's bar.
 */
export function RunBar(props: { readonly fight?: boolean; readonly compact?: boolean; readonly style?: CSSProperties; readonly heal?: BarHeal; readonly obs?: Observation }) {
  const store = useStore();
  const snap = useSnap();
  const phone = useForm() === "phone";
  // The presented screen's observation (§3.4): the day turns at the day event, after Rest's heal, not before it. The heal
  // between acts shows the act that ended (rule 186: the next act's card comes after it).
  const obs = props.obs ?? snap.shown ?? snap.obs;
  // What has not landed yet is not counted yet.
  const coming = { gold: useAir("purse"), deck: useAir("deck") };
  if (obs === null) return null;
  const run = obs.run;
  const view = props.obs === undefined ? snap.view : null;
  // The bar is 30 to 36 px high (SPEC §5.2, §5.3); its buttons fill it. On a phone it is never shorter than a tap, so
  // its buttons are a tap's size, and its hairline is under them, not under their foot.
  const bar = { minHeight: phone ? PHONE.tap : 0, minWidth: phone ? PHONE.tap : undefined, height: "100%", padding: "0 8px", fontSize: "var(--fs-md)" } as const;
  const hp = view?.hp ?? run.hp;
  const gold = view?.gold ?? run.gold;
  const deck = view?.deck.length ?? run.deck.length;
  const teller = witnessOf(run.tuning?.name);
  return (
    <div data-region="run-bar" className={props.compact === true ? "display" : "ink display"} style={{ display: "flex", alignItems: "center", gap: phone ? 6 : 14, padding: phone ? "0 6px" : "0 12px", borderBottom: "var(--stroke-hair) solid var(--paper)", ...(props.compact === true ? { borderBottom: "none", justifyContent: "flex-end" } : {}), ...props.style, ...(phone ? { minHeight: PHONE.tap, flex: "none", boxSizing: props.compact === true ? "border-box" : "content-box" } : {}) }}>
      {/* No act and no HARD on the bar (BUILD-WORDS W10, 2026-12-09): the act card names the act, and the new-run screen
          the difficulty the player chose. */}
      {props.compact !== true && <VariantMark fight={props.fight === true} />}
      {props.compact !== true && <Days day={run.day} />}
      {props.heal !== undefined ? <HealBar heal={props.heal} /> : props.fight !== true && <BarPart sym="heart" n={`${hp}/${run.maxHp}`} label={`HP ${hp} of ${run.maxHp}`} tip={{ page: "t:hp", title: `HP ${hp} of ${run.maxHp}`, line: "" }} data={{ hp }} />}
      {props.compact !== true && <BarPart sym="coin" lands="purse" n={gold - coming.gold} label={`Gold ${gold}`} tip={{ title: `${gold} gold`, line: "" }} data={{ gold }} />}
      {/* The phone's fight bar has no empty shelf: it opens onto nothing until a relic is kept. */}
      {(props.compact !== true || run.relics.length > 0 || teller !== null) && (
        <button type="button" className="relic-shelf" onClick={() => store.openDrawer("relics")} aria-label={`Relics: ${run.relics.length}`} style={{ ...bar, display: "flex", alignItems: "center", gap: 2, minWidth: 44, border: "none" }}>
          {teller !== null && <TellerFace teller={teller} rule={run.tuning?.deal ?? ""} act={run.act} />}
          {/* A phone's bar has room for the first relic and the count: the drawer shows them all (verify r1: seven relics
              ran the fight bar's Menu past the window and its Relics under the case band; 2026-12-22, at 750 by 340: the
              last act's pages, with a kit, did the same, their relics drawn 4 px wide). */}
          {(phone ? run.relics.slice(0, teller === null ? 1 : 0) : run.relics).map((r) => (
            <span key={r.relic} data-off={r.off} style={{ position: "relative", width: 24, height: 24 }}>
              <RelicEmblem relic={r.relic} name={r.off === true ? `${r.name}: tagged, and off for this fight` : r.name} text={r.text} act={run.act} size={24} focusable={false} />
              {r.off === true && <Sym name="tag" size={18} style={{ position: "absolute", right: -5, bottom: -5, color: "var(--spot-on-ink)" }} />}
            </span>
          ))}
          {phone && run.relics.length > (teller === null ? 1 : 0) && <span data-relic-count={run.relics.length}>{run.relics.length}</span>}
        </button>
      )}
      {/* The last act's kit (rule 189; Her Mark 4c, K4): four slots from its day 1, each piece's name under the pointer. */}
      {run.kit !== undefined && <KitSlots kit={run.kit} act={run.act} />}
      {/* In a fight they lie in the left margin, to be thrown (encounter/Favors.tsx). */}
      {props.fight !== true && props.compact !== true && run.favors?.map((f) => <OwesYou key={f.favor} f={f} />)}
      <span style={{ flex: 1 }} />
      <BarPart sym="deck" lands="deck" n={deck - coming.deck} label={`Deck ${deck}`} tip={{ page: "t:deck", title: `Your deck, ${deck} cards`, line: "" }} onClick={() => store.openDrawer("deck")} data={{ control: "deck", deck }} />
      {/* In a fight the Casebook holds only what has been learned, so with nothing learned yet it is not there to open
          onto a sentence saying so (the words build's screen look, 2026-12-09: "CASEBOOK 0 / Nothing yet. ..."). */}
      {(props.fight !== true || inCasebook(store.game.content, run) > 0) && <BarPart sym="casebook" n={inCasebook(store.game.content, run) || undefined} label="Casebook" tip={{ title: "Casebook", line: "What you have learned, what you were promised, and the open leads." }} onClick={() => store.openDrawer("casebook")} data={{ control: "casebook" }} />}
      <BarPart sym="log" label="Log" tip={{ title: "Log", line: "" }} onClick={() => store.openDrawer("log")} data={{ control: "log" }} />
      <BarButton tip={{ title: "Rules", line: "What every word in the game means.", page: null }} data-control="rules" style={bar} onClick={() => openWiki()}>
        ?
      </BarButton>
      <BarButton tip={{ title: "Menu", line: "", page: null }} style={bar} onClick={() => store.openDrawer("settings")}>
        ≡
      </BarButton>
      {snap.saveError !== null && <span className="small">Not saving: this browser blocked storage.</span>}
    </div>
  );
}
