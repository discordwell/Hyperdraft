// The effects overlay (SPEC §5.9): one layer over the encounter screen with no
// pointer events. It draws what fx.ts lays on the replay's clock: flying cards,
// symbol tokens, stamps and number pops, each at `timeline.progress().t`.

import { useSyncExternalStore } from "react";
import { useStore } from "../../shared/app/context.tsx";
import { Art } from "../../shared/ui/Art.tsx";
import { Glyph } from "../../shared/ui/Glyph.tsx";
import { Card, CardBack } from "../../shared/ui/card/Card.tsx";
import type { Item } from "./fx.ts";
import { DISC, LOSS, RELIC_SIZE, SHUT, ease, fxOf, lossGoing, poseAt, relicAt, shieldAt, tokenAt, POP_MS } from "./fx.ts";
import { closedAt } from "../../shared/layout/closed.ts";
import type { Size } from "../../shared/layout/screens.ts";
import { ClosedStamp } from "../../shared/ui/ClosedStamp.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { ClipFace } from "../ClipFace.tsx";

function FlyingCard(props: { readonly it: Extract<Item, { kind: "card" }>; readonly t: number; readonly act: number }) {
  const { it, t } = props;
  const p = poseAt(it.keys, t);
  const r = p.r;
  const burnt = it.burn === undefined ? 0 : Math.min(1, Math.max(0, (t - it.burn.from) / Math.max(1, it.burn.to - it.burn.from)));
  const face = it.face;
  const style = {
    position: "absolute" as const,
    left: r.x,
    top: r.y,
    width: r.w,
    height: r.h,
    transform: `rotate(${p.rot ?? 0}deg)`,
    clipPath: burnt > 0 ? `inset(0 0 ${Math.round(burnt * 100)}% 0)` : undefined,
  };
  if ((face === null && it.back !== true) || r.w <= SHUT * it.size.w) return null;
  if (it.mini && face !== null)
    return (
      <div data-fx="card" data-fx-uid={it.uid} className="enc-clip-card" style={{ ...style, left: r.x + (r.w - it.size.w) / 2, top: r.y + (r.h - it.size.h) / 2, width: it.size.w, height: it.size.h, transform: `rotate(-2deg) scale(${r.w / it.size.w})`, ...({ "--cut": "var(--band)" } as object) }}>
        <ClipFace face={face} symbols={[]} act={props.act} w={it.size.w} h={it.size.h} />
      </div>
    );
  // Scale the face rather than re-flowing it, so a shrinking card keeps its print.
  const base = it.size;
  const k = r.w / Math.max(1, base.w);
  return (
    <div data-fx="card" data-fx-uid={it.uid} style={{ ...style, width: base.w, height: base.h, left: r.x + (r.w - base.w) / 2, top: r.y + (r.h - base.h) / 2, transform: `rotate(${p.rot ?? 0}deg) scale(${k})` }}>
      {face === null ? <CardBack w={base.w} h={base.h} /> : <Card face={face} act={props.act} w={base.w} h={base.h} trueSize />}
      {burnt > 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "var(--ink)" }} />}
    </div>
  );
}

function Token(props: { readonly it: Extract<Item, { kind: "token" }>; readonly t: number }) {
  const p = tokenAt(props.it, props.t);
  const x = p.r.x + p.r.w / 2 - DISC / 2;
  const y = p.r.y + p.r.h / 2 - DISC / 2;
  return (
    <div data-fx="token" data-fx-symbol={props.it.sym} style={{ position: "absolute", left: 0, top: 0, width: DISC, height: DISC, borderRadius: "50%", background: "var(--paper)", color: "var(--ink)", border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)", display: "flex", alignItems: "center", justifyContent: "center", transform: `translate(${x}px, ${y}px) rotate(${p.rot ?? 0}deg) scale(${p.r.w / DISC})` }}>
      <Glyph glyph={{ set: "symbol", name: props.it.sym }} size={Math.round(DISC * 0.66)} />
    </div>
  );
}

/** What a blow took: bare at the chest it struck, cream on a foe and red on Augie, or in the shield that stopped it. */
function Loss(props: { readonly it: Extract<Item, { kind: "loss" }>; readonly t: number; readonly still: boolean }) {
  const { it, t, still } = props;
  const rises = it.his && !it.blocked ? LOSS.his : LOSS.up;
  const up = still ? 1 : ease(t / rises);
  const going = still ? 0 : lossGoing(t, rises);
  const at = { x: it.starts.x + (it.at.x - it.starts.x) * up, y: it.starts.y + (it.at.y - it.starts.y) * up };
  const edge = Math.max(5, it.size * 0.13);
  const [fill, rim] = it.his && !it.blocked ? ["var(--hp)", "var(--paper)"] : ["var(--paper)", "var(--ink)"];
  return (
    <span data-fx="loss" data-loss={it.n} data-blocked={it.blocked ? "true" : undefined} className="display" style={{ position: "absolute", left: 0, top: 0, transform: `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) scale(${(0.7 + 0.3 * up) * (1 - going * going)})`, display: "inline-grid", placeItems: "center", fontSize: it.size, lineHeight: 1, color: fill, WebkitTextStroke: `${edge}px ${rim}`, paintOrder: "stroke fill", ...({ "--cut": "var(--chip-self)" } as object) }}>
      {it.blocked && <Sym name="shield" size={it.size * 1.7} style={{ gridArea: "1 / 1", color: "var(--chip-self)", filter: RIM }} />}
      {/* Positioned, or the shield, which its filter lifts, is drawn over its own number. */}
      <span style={{ gridArea: "1 / 1", position: "relative" }}>{it.n}</span>
    </span>
  );
}

const RIM = "drop-shadow(2px 0 0 var(--chip-self-rim)) drop-shadow(-2px 0 0 var(--chip-self-rim)) drop-shadow(0 2px 0 var(--chip-self-rim)) drop-shadow(0 -2px 0 var(--chip-self-rim))";

/** Block on its way to the one it covers, its number on it. */
function Shield(props: { readonly it: Extract<Item, { kind: "shield" }>; readonly t: number }) {
  const { at, size } = shieldAt(props.it, props.t);
  return (
    <span data-fx="shield" data-shield={props.it.n} className="display" style={{ position: "absolute", left: 0, top: 0, transform: `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`, display: "inline-grid", placeItems: "center", fontSize: size * 0.66, lineHeight: 1, color: "var(--on-chip-self)", ...({ "--cut": "var(--chip-self)" } as object) }}>
      <Sym name="shield" size={size} style={{ gridArea: "1 / 1", color: "var(--chip-self)", filter: RIM }} />
      <span style={{ gridArea: "1 / 1", position: "relative" }}>{props.it.n}</span>
    </span>
  );
}

/** A relic on its way to his others. */
function Relic(props: { readonly it: Extract<Item, { kind: "relic" }>; readonly t: number; readonly act: number; readonly size: number }) {
  const r = relicAt(props.it, props.t, props.size);
  return (
    <span data-fx="relic" style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.h, transform: `translate(${r.x}px, ${r.y}px)` }}>
      <Art assetKey={`relic/${props.it.relic}`} act={props.act} fit="contain" />
    </span>
  );
}

/** A coin tossed over into the purse. */
function Coin(props: { readonly it: Extract<Item, { kind: "coin" }>; readonly t: number }) {
  const { from, to, t0, until } = props.it;
  const f = Math.min(1, (props.t - t0) / Math.max(1, until - t0));
  const x = from.x + (to.x - from.x) * f;
  const y = from.y + (to.y - from.y) * f - 60 * 4 * f * (1 - f);
  return (
    <span data-fx="coin" style={{ position: "absolute", left: 0, top: 0, transform: `translate(${x - 17}px, ${y - 17}px) scale(${1 - 0.45 * f * f})`, color: "var(--spot)", ...({ "--cut": "var(--ink)" } as object) }}>
      <Sym name="coin" size={34} />
    </span>
  );
}

/** One of two numbers that change places: over the hand, the one a little above the other. */
function Trade(props: { readonly it: Extract<Item, { kind: "trade" }>; readonly t: number }) {
  const { what, n, starts, ends, from, until } = props.it;
  const f = Math.min(1, Math.max(0, (props.t - from) / Math.max(1, until - from)));
  const s = f * f * (3 - 2 * f);
  const [x, y] = [starts.x + (ends.x - starts.x) * s, starts.y + (ends.y - starts.y) * s - (what === "energy" ? 150 : 40) * 4 * s * (1 - s)];
  const look = what === "energy" ? { background: "var(--cost)", color: "var(--on-cost)", border: "4px solid var(--ink)", borderRadius: "50%" } : { background: "var(--manila-lit)", color: "var(--slip-ink)", border: "4px dashed var(--slip-ink)", borderRadius: 6 };
  return (
    <span data-fx="trade" data-trade={what} className="display" style={{ position: "absolute", left: 0, top: 0, width: 76, height: 76, display: "grid", placeItems: "center", fontSize: 50, lineHeight: 1, boxSizing: "border-box", boxShadow: "var(--shadow-hard)", transform: `translate(${x - 38}px, ${y - 38}px) scale(${0.75 + 0.5 * 4 * s * (1 - s)})`, ...look }}>
      {n}
    </span>
  );
}

export function FxLayer(props: { readonly act: number; /** The page's, which places the stamp of a closed case where the next page has it too. */ readonly size: Size }) {
  const store = useStore();
  const fx = fxOf(store);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const t = fx.now();
  const items = fx.active().filter((it) => !(it.kind === "stamp" && it.id.startsWith("done:")));
  const stamp = fx.closed()?.stamp ?? null, down = fx.down();
  if (items.length === 0 && stamp === null && down === null) return null;
  const there = closedAt(props.size, store.getSnapshot().mode === "guided").stamp;
  return (
    <div data-region="fx" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      {stamp !== null && <ClosedStamp at={there} text={stamp.words} scale={stamp.scale} />}
      {down !== null && (
        <p data-region="down" className="display" style={{ position: "absolute", left: down.x ?? there.x, top: there.y, margin: 0, transform: "translate(-50%, -50%)", fontSize: there.letters, lineHeight: 1, whiteSpace: "nowrap", color: "var(--paper)", opacity: down.shows }}>
          {down.words}
        </p>
      )}
      {items.map((it) => {
        if (it.kind === "card") return t < it.keys[0]!.t ? null : <FlyingCard key={it.id} it={it} t={t} act={props.act} />;
        if (it.kind === "token") return t < it.keys[0]!.t ? null : <Token key={it.id} it={it} t={t} />;
        if (it.kind === "disc") {
          const { r } = poseAt(it.keys, t);
          return <span key={it.id} data-fx="disc" style={{ position: "absolute", left: 0, top: 0, width: r.w, height: r.w, boxSizing: "border-box", borderRadius: "50%", background: "var(--pip-on)", border: `${r.w * 0.12}px solid var(--ink)`, transform: `translate(${r.x}px, ${r.y}px)` }} />;
        }
        if (it.kind === "coin") return t < it.t0 ? null : <Coin key={it.id} it={it} t={t} />;
        if (t < it.from) return null;
        if (it.kind === "relic") return <Relic key={it.id} it={it} t={t} act={props.act} size={RELIC_SIZE * Math.max(0.6, props.size.w / 1440)} />;
        if (it.kind === "trade") return <Trade key={it.id} it={it} t={t} />;
        if (it.kind === "shield") return <Shield key={it.id} it={it} t={t} />;
        if (it.kind === "loss") return <Loss key={it.id} it={it} t={t - it.from} still={fx.stands()} />;
        const f = (t - it.from) / Math.max(1, it.until - it.from);
        if (it.kind === "stamp") {
          const slam = 1 + 0.8 * (1 - ease(f / 0.3));
          const big = it.size === "lg";
          return (
            <div key={it.id} data-fx="stamp" style={{ position: "absolute", left: it.at.x, top: it.at.y, width: it.at.w, height: it.at.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="display paper" style={{ fontSize: big ? "var(--fs-title)" : "var(--fs-xl)", padding: big ? "0 24px" : "0 10px", border: `${big ? "var(--stroke-heavy)" : "var(--stroke)"} solid var(--ink)`, boxShadow: "var(--shadow-hard)", transform: `rotate(-6deg) scale(${slam})`, whiteSpace: "nowrap" }}>
                {it.text}
              </span>
            </div>
          );
        }
        if (it.kind === "light") {
          const out = 10 * (1 - ease(f));
          const at = fx.found(it.on) ?? it.at;
          // Where his relics are one sign, the one that does it stands on the sign (shared/ui/acted.ts says why).
          const folded = it.relic !== undefined && it.on.length > 1 && fx.found(it.on.slice(0, 1)) === null;
          return (
            <div key={it.id} data-fx="light" style={{ position: "absolute", left: at.x - out, top: at.y - out, width: at.w + 2 * out, height: at.h + 2 * out, border: "var(--stroke-heavy) solid var(--spot)", boxShadow: "0 0 18px 4px var(--spot)", opacity: 1 - f * f }}>
              {folded && (
                <span data-acts={it.relic} style={{ position: "absolute", inset: out, background: "var(--ink)" }}>
                  <Art assetKey={`relic/${it.relic}`} act={props.act} fit="contain" />
                </span>
              )}
              {it.times > 1 && (
                <span data-times={it.times} className="display" style={{ position: "absolute", right: -9, bottom: -13, fontSize: "var(--fs-xl)", lineHeight: 1, color: "var(--paper)", background: "var(--ink)", padding: "0 5px", border: "var(--stroke-hair) solid var(--paper)" }}>
                  ×{it.times}
                </span>
              )}
            </div>
          );
        }
        if (it.slip === true) {
          // It comes up out of his notebook and stands, and goes when it has been read.
          const up = ease((t - it.from) / 160);
          return (
            <div key={it.id} data-fx="slip" style={{ position: "absolute", left: it.at.x - 150, width: 300, top: it.at.y + 30 * (1 - up) - 20, textAlign: "center", transform: `scaleY(${up})`, transformOrigin: "50% 100%" }}>
              <span className="display paper" style={{ display: "inline-block", fontSize: "var(--fs-xl)", lineHeight: 1, padding: "4px 12px", border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)", whiteSpace: "nowrap" }}>
                {it.text}
              </span>
            </div>
          );
        }
        // It comes up in its own time and then stands, however long it is to be read or counted up.
        const up = ease(Math.min(1, (t - it.from) / POP_MS));
        const dy = it.dir === "under" ? 20 - 5 * (1 - up) : it.dir === "down" ? -46 + 40 * up : -36 * up;
        return (
          <div key={it.id} data-fx="pop" style={{ position: "absolute", left: it.at.x - 100, width: 200, top: it.at.y + dy - 20, textAlign: "center" }}>
            <span className="display" style={{ fontSize: it.dir === "under" ? "var(--fs-lg)" : it.text.length > 6 ? "var(--fs-xl)" : "var(--fs-num)", lineHeight: 1, color: "var(--paper)", background: "var(--ink)", padding: "0 8px", border: "var(--stroke-hair) solid var(--paper)", whiteSpace: "nowrap" }}>
              {it.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}
