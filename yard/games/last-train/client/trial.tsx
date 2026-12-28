// The bosses, each opened directly (trying.ts): on Hard, with a deck, fittings, carriages and health as runs bring them to
// the end of that act. It is one of the engine's `starts` (packages/shell/src/engine.ts), so nothing of it is saved, counted
// or recorded, and his own run waits as he left it. A new boss is here by itself, from content/fights. New cards are opened
// the same way, by the fight content/starts.ts has for them, and each rider's own carriage (variants/riders-carriages.ts) by
// a hard fight of her act, with one of the same trains.

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { DealtPlaces, Game, GameState, Json, RelicId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, actionKey, contentHash, initialRun, makeMap, seed as seedOf, withNamedTuning } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { ActionKey, ViewProps } from "../../../packages/shell/src/game.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { game } from "../content/index.ts";
import type { CardKey, FightKey, FittingKey, FoeKey } from "../content/keys.ts";
import { FIGHTS, card, fight, foe } from "../content/keys.ts";
import type { RiderKey } from "../content/riders.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import type { StartId } from "../content/starts.ts";
import { STARTS, startRun } from "../content/starts.ts";
import { carriageWords } from "../mechanics/road/terms.ts";
import type { TrainRun } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { LtObs, LtState, Shape } from "./shape.tsx";
import { openKey, pageObs } from "./shape.tsx";
import { triedNow } from "./trying.ts";

// ---- what he comes with ------------------------------------------------------------------------------------------------

type Comes = { readonly health: number; readonly carriages: number; readonly cards: readonly string[]; readonly fittings: readonly string[] };
/** `cards`: his own beside the five Braces and the Ear Tag that all of them still carry; `*3` three of it, `+` upgraded. */
const comes = (health: number, carriages: number, cards: string, fittings: string): Comes => ({
  health,
  carriages,
  cards: `${cards} brace*5 ear_tag`.split(" ").flatMap((c) => {
    const [key, n = "1"] = c.split("*");
    return Array.from({ length: Number(n) }, () => key!);
  }),
  fittings: fittings.split(" "),
});

/** Three for each act, as three runs on Hard came to its boss (2026-12-23); which of them is the seed's to say, so AGAIN may bring another. */
export const COMES: Readonly<Record<1 | 2 | 3, readonly Comes[]>> = {
  1: [
    comes(68, 5, "headbutt*3 cowcatcher*2 scrap_heap beef_up steam_hammer ticket_punch hot_box", "horn_caps cow_magnet"),
    comes(73, 4, "headbutt*5 cowhand*2 milk_run trip_hammer ash_blanket stock_pen cowcatcher", "mailbag loose_screw"),
    comes(77, 5, "headbutt*4 cowhand cowcatcher flywheel bull_bar cow_pie cattle_car+ ash_blanket full_freight", "steam_dome ash_pan"),
  ],
  2: [
    comes(70, 7, "headbutt*4 cowhand*2 milk_run trip_hammer ash_blanket stock_pen cowcatcher calving_season+ calving_season rattle_the_rails+ insurance_job+ kitchen_car beef_up", "mailbag loose_screw herd_bull calf_bell iron_couplings sand_dome spark_arrestor"),
    comes(80, 7, "headbutt*3 rivet_gun firebox_blast*2 cow_pie+ steam_hammer steam_hammer+ meltdown buffer_stop+ stock_pen bellows cattle_prod+", "ash_pan asbestos_gloves gravity_yard nose_ring clinkers_cap"),
    comes(75, 7, "headbutt*4 cowhand cowcatcher*2 flywheel+ bull_bar cow_pie+ cattle_car+ ash_blanket full_freight double_header loose_coupling holy_cow ghost_car", "steam_dome ash_pan straight_through_firebox iron_couplings big_stack salt_lick"),
  ],
  3: [
    comes(76, 8, "headbutt+*4 cowhand+*2 ratchet coupling_rod+ beef_up+ cattle_car+*2 scrap_heap+ graze+ stock_pen+", "iron_couplings shock_absorber brass_boiler swing_coupling gravity_yard superheater clinkers_cap salt_lick company_time cab_lantern ticket_roll bigger_whistle"),
    comes(78, 7, "headbutt+*2 full_freight loose_coupling loose_coupling+ firebox_blast coupling_rod+ insurance_job insurance_job+ wrecking_crane+ cowcatcher crankshaft+ governor+ circle_the_wagons+ cow_tipping+ milk_run+ ghost_car", "steam_dome swing_coupling long_siding spark_arrestor dinner_triangle horn_caps iron_couplings herd_bull brass_bell ash_pan nose_ring"),
    comes(80, 7, "headbutt*2 trip_hammer trip_hammer+ wrecking_crane loose_coupling ticket_punch+ nobody_left_behind calving_season+ cow_pie+ udder_destruction udder_destruction+ greener_grass+*2 whistle_stop beef_up switchback steam_hammer steam_hammer+ buffalo_wings cowcatcher sand_the_rails+", "salvage_hook salt_lick long_siding swing_coupling pressure_gauge straight_through_firebox brass_bell time_clock nose_ring cow_magnet"),
  ],
};

// ---- the fights ----------------------------------------------------------------------------------------------------------

type Boss = { readonly key: FightKey; readonly act: 1 | 2 | 3; readonly foe: FoeKey; readonly called: string };
const BOSSES: readonly Boss[] = (Object.keys(FIGHTS) as FightKey[]).flatMap((key) => {
  const { kind, act, room } = FIGHTS[key], first = room[0]!;
  const him = typeof first === "string" ? first : first.foe;
  return kind === "boss" ? [{ key, act, foe: him, called: game.content.enemies[foe(him)]!.name }] : [];
});
const dashed = (s: string): string => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-");
const last = (s: string): string => dashed(s).split("-").at(-1)!;

/** Each boss by the name it is asked for: the last word of its key ("company_town" is `town`); after the first, another by the same word has that of its fight behind it. */
export const NAMES: readonly (readonly [name: string, boss: Boss])[] = BOSSES.map((b) => [BOSSES.find((x) => last(x.foe) === last(b.foe)) === b ? last(b.foe) : `${last(b.foe)}-${dashed(b.key.replace(/^a\d_/, ""))}`, b] as const);
/** The boss that a name asks for: its short name, its whole name or its fight's key. */
const bossOf = (name: string): readonly [string, Boss] | null => NAMES.find(([n, b]) => n === name || dashed(b.called) === name || b.key === name) ?? null;

/** A run as one of those came, in this act, standing before the first stop of a kind with only that before it. */
function before(g: Game, act: 1 | 2 | 3, kind: Way, from: number, places: DealtPlaces, train: Partial<TrainRun>): GameState {
  const it = COMES[act][from % COMES[act].length]!;
  const run = initialRun(g, {
    seed: seedOf(from >>> 0),
    difficulty: "hard",
    deal: { places: { [act]: places }, last: [] },
    deck: it.cards.map((c) => ({ card: card(c.replace("+", "") as CardKey), upgraded: c.endsWith("+") })),
    relics: it.fittings as readonly string[] as readonly (RelicId & FittingKey)[],
    hp: it.health,
  });
  run.act = act;
  run.mech = { ...run.mech, [TRAIN]: { flatcars: it.carriages, backCar: "home", berths: {}, byFive: true, ...train } satisfies TrainRun as unknown as Json };
  const map = makeMap(g, run, act);
  const there = map.stops.filter((s) => s.kind === kind).sort((a, b) => a.row - b.row)[0]!;
  const last = map.stops.find((s) => s.to.includes(there.id))!;
  run.day = there.row + 1;
  run.map = { ...map, at: last.id, taken: [last.id] };
  return { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } };
}

/** The run as it stands before that boss: at the last stop but one of its act. */
export const doorOf = (boss: Boss, from: number): GameState => before(game, boss.act, LAST_STOP, from, { boss: fight(boss.key) }, {});

/** What a start stands before. */
type Way = typeof LAST_STOP | "hard";
/** The key that goes from there into the fight. */
export const wayIn = (map: { readonly stops: readonly { readonly id: string; readonly kind: string }[]; readonly next?: readonly string[] }, kind: Way): ActionKey => actionKey({ t: "travel", stop: map.stops.find((s) => s.kind === kind && map.next?.includes(s.id) === true)!.id }) as string as ActionKey;

/** Each rider by the name her carriage is asked for. */
export const RIDER_STARTS: readonly (readonly [name: string, rider: RiderKey])[] = RIDER_KEYS.map((k) => [k.replaceAll("_", "-"), k]);
const riderOf = (name: string): RiderKey | null => RIDER_STARTS.find(([n, k]) => n === name || k === name)?.[1] ?? null;
/** The game her carriage is in. */
const theirs = withNamedTuning(game, "riders-carriages");
/** The run as it stands before a hard fight of her act, with her aboard. */
const withRider = (rider: RiderKey, from: number): GameState => before(theirs, RIDERS[rider].act, "hard", from, {}, { riders: [rider] });

/** The fights that show new cards, each by its start's name, and the card its button is called by. */
export const CARD_STARTS: Partial<Readonly<Record<StartId, CardKey>>> = { milk: "milk_it", cook: "twice_cooked", hired: "youre_hired", ringers: "dead_ringers" };
const cardStarts = Object.entries(CARD_STARTS) as readonly (readonly [StartId, CardKey])[];
const cardStart = (name: string): StartId | null => cardStarts.find(([id]) => id === name)?.[0] ?? null;

/** What `store.openStart` opens them by: each boss's name, each rider's, and each new card's start, which waits at its fight. */
export const TRIAL_STARTS: Readonly<Record<string, (seed: number) => LtState>> = Object.fromEntries([
  ...NAMES.map(([name, b]) => [name, (n: number): LtState => ({ inner: doorOf(b, n), seam: [] })] as const),
  ...RIDER_STARTS.map(([name, k]) => [name, (n: number): LtState => ({ inner: withRider(k, n), seam: [] })] as const),
  ...cardStarts.map(([id]) => [id, (n: number): LtState => ({ inner: startRun(game, id, n), seam: [], start: { id, opened: false } })] as const),
]);

/** Opens a boss by any name it goes by, and goes in, or a rider's carriage or new cards; false for a name none has. */
function opens(store: Store<Shape>, name: string): boolean {
  const asked = name.toLowerCase(), cards = cardStart(asked), rider = riderOf(asked);
  const own = cards ?? (rider === null ? bossOf(asked)?.[0] : RIDER_STARTS.find(([, k]) => k === rider)![0]);
  if (own === undefined || !store.openStart(own)) return false;
  store.send({ kind: "act", key: cards === null ? wayIn(store.getSnapshot().obs!.inner.run.map!, rider === null ? LAST_STOP : "hard") : openKey(cards) });
  return true;
}

const useOpens = (): ((name: string) => boolean) => {
  const store = useStore();
  return (name) => opens(store as unknown as Store<Shape>, name);
};

// ---- the pages -----------------------------------------------------------------------------------------------------------

const cardName = (key: CardKey): string => game.content.cards[card(key)]!.name;
const PRESS: CSSProperties = { fontSize: 18, minHeight: 44, padding: "0 14px" };

/** What a name's last fight is called on the page after it: `at` is that fight, where the page saw it end. */
function calledBy(name: string, at: LtObs | undefined): string | null {
  const cards = cardStart(name.toLowerCase());
  if (cards === null && riderOf(name.toLowerCase()) === null) return bossOf(name)?.[1].called ?? null;
  const last = at?.inner.screen;
  return last?.view === "encounter" ? last.case.name : cards === null ? null : game.content.cases[fight(STARTS[cards].fight)]!.name;
}

/** Every boss by its name, an act a line, and under them the riders' carriages and the new cards. */
function Names(props: { readonly onPick: (name: string) => void; readonly but?: string | null }) {
  return (
    // It rolls inside its plate and not with it: a plate that rolled took the picture behind the page away over itself.
    <div data-region="bosses" style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "8px 14px", alignItems: "center", justifyContent: "start", minHeight: 0, overflowY: "auto" }}>
      {([1, 2, 3] as const).map((act) => (
        <div key={act} style={{ display: "contents" }}>
          <span style={{ fontSize: 18, textAlign: "right" }}>Act {act}</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {NAMES.filter(([, b]) => b.act === act).map(([name, b]) => (
              <TipButton key={name} words={{ title: b.called, line: "One fight on Hard. Your saved run waits." }} data-control={`start:${name}`} aria-pressed={name === props.but} onClick={() => props.onPick(name)} style={PRESS}>
                {b.called}
              </TipButton>
            ))}
          </div>
        </div>
      ))}
      <span style={{ fontSize: 18, textAlign: "right" }}>Riders' carriages</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, maxWidth: 760 }}>
        {RIDER_STARTS.map(([name, k]) => (
          <TipButton key={name} words={{ title: RIDERS[k].name, line: `${carriageWords(theirs, k) ?? ""}\nOne hard fight of Act ${RIDERS[k].act} on Hard, with that carriage on the train. Your saved run waits.` }} data-control={`start:${name}`} aria-pressed={name === props.but} onClick={() => props.onPick(name)} style={PRESS}>
            {RIDERS[k].name}
          </TipButton>
        ))}
      </div>
      <span style={{ fontSize: 18, textAlign: "right" }}>New cards</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {cardStarts.map(([id, key]) => (
          <TipButton key={id} words={{ title: cardName(key), line: "One fight on Regular with these cards. Your saved run waits." }} data-control={`start:${id}`} aria-pressed={id === props.but} onClick={() => props.onPick(id)} style={PRESS}>
            {cardName(key)}
          </TipButton>
        ))}
      </div>
    </div>
  );
}

/** On the title, where the address says `?trial`: it opens the boss that is named there, or lists their names. */
export function Bosses({ style }: { readonly style: { readonly left: number; readonly top: number } }) {
  const open = useOpens();
  const [lists, setLists] = useState(false);
  useEffect(() => {
    const name = triedNow();
    if (name === null || !open(name)) setLists(true);
  }, []);
  return lists ? (
    <div className="col plate" style={{ position: "absolute", zIndex: 5, padding: 14, borderRadius: "var(--radius)", boxSizing: "border-box", maxHeight: `calc(100% - ${style.top + 8}px)`, ...style }}>
      <Names onPick={open} />
    </div>
  ) : null;
}

/** After the fight, in place of what a run goes on to: how it went, again, another, or the title. */
export function AfterTrial(props: ViewProps<Shape>) {
  const open = useOpens();
  const o = pageObs(props.model)!.inner;
  const name = triedNow();
  const called = (name === null ? null : calledBy(name, props.model.land?.obs)) ?? "The boss";
  const phone = props.box.form === "phone";
  const lost = o.screen.view === "over" && o.screen.result === "lost";
  return (
    <div data-region="trial-over" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--game-ink-plum-deep)" }}>
      <div className="col plate" style={{ gap: phone ? 12 : 24, padding: phone ? 14 : 32, borderRadius: "var(--radius)", alignItems: "center", boxSizing: "border-box", maxHeight: "100%" }}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 24 : 44 }}>{lost ? `${called} beat you.` : `You beat ${called.replace(/^The /, "the ")}, with ${o.run.hp} health left.`}</h1>
        <div className="row" style={{ gap: 12 }}>
          <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" onClick={() => props.send({ kind: "title" })} style={PRESS}>
            TITLE
          </TipButton>
          {name !== null && (
            <TipButton words={{ title: "Again", line: "The same fight, from its first turn." }} data-control="start-again" onClick={() => void open(name)} style={PRESS}>
              AGAIN
            </TipButton>
          )}
        </div>
        <Names onPick={open} but={name} />
      </div>
    </div>
  );
}
