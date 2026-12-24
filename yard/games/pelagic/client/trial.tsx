// The bosses, each opened directly (trying.ts): on Hard, before her a deck, keepsakes and health as runs bring them to the end
// of that act. It is one of the engine's `starts` (packages/shell/src/engine.ts), so nothing of it is saved, counted or
// recorded, and her own run waits as she left it. A new boss is here by itself, from content/keys.ts.

import { useEffect, useState } from "react";
import type { GameState, RelicId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, actionKey, cardId, contentHash, initialRun, makeMap, seed as seedOf } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { fightId } from "../content/fights.ts";
import { HUNTER_SPECS, foeId } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { KitPiece } from "../content/keys.ts";
import { FIGHTS, hunterOf } from "../content/keys.ts";
import { fallRunOf } from "../mechanics/state.ts";
import { FALL } from "../mechanics/types.ts";
import type { Deck } from "../players/decks.ts";
import { deckOf } from "../players/decks.ts";
import { water } from "../skin/palette.ts";
import type { PgState, Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { triedNow } from "./trying.ts";

// ---- what she comes with -----------------------------------------------------------------------------------------------------

type Comes = Deck & { readonly health: number };
const comes = (act: 1 | 2 | 3, health: number, cards: string, keepsakes: string, kit: readonly KitPiece[] = []): Comes => ({ act, health, cards: cards.split(" "), keepsakes: keepsakes.split(" "), kit });

/** Three for each act, as three runs on Hard came to its boss (2026-12-23); which of them is the seed's to say, so AGAIN may bring another. */
const COMES: Readonly<Record<1 | 2 | 3, readonly Comes[]>> = {
  1: [
    comes(1, 78, "coelacanth+ goatfish+ grouper+ jelly-bloom+ leatherback nip rockfish+ silt the-feast ventworm+ wreckfish", "sunken_log egg_case moon_snail_collar"),
    comes(1, 78, "elephant-seal false-bottom goatfish grouper herring-ball herring-ball+ mauve-stinger nautilus rockfish+ silt ventworm+", "whale_tooth bright_pebble"),
    comes(1, 77, "coelacanth+ goatfish+ grouper+ nip rockfish rockfish sea-nettle silt tripod-fish vampire-squid ventworm+", "moon_snail_collar rib_cage sailors_ledger", ["kit-sparks"]),
  ],
  2: [
    comes(2, 60, "barrel-shrimp coelacanth+ flashlight-fish giant-oarfish+ goatfish grouper immortal-jelly nautilus night-rise silt sixgill-shark+ sperm-whale+ wreckfish", "ships_bell sailors_ledger silkys_tooth barnacles blot whale_tooth"),
    comes(2, 58, "flapjack-octopus goatfish+ grouper+ herring-ball+ punch rockfish rockfish+ scraps sea-nettle sea-nettle+ silt tongue-louse wreckfish", "picked_bones glass_bottle blot bill_chip cuttlebone pumice"),
    comes(2, 58, "blanket-octopus bomber-worm+ coelacanth+ coelacanth+ drop-off elephant-seal goatfish+ grouper+ krill+ leatherback salp+ scaly-snail sea-cucumber sea-cucumber silt tongue-louse upwelling vent-skate", "pearl_shell silkys_tooth jar_of_stings inkwell"),
  ],
  3: [
    comes(3, 63, "giant-oarfish+ goatfish+ grouper+ herring-ball+ humboldt-squid+ moray+ nip+ ocean-sunfish rockfish+ rockfish+ silt sixgill-shark+ swimming-cucumber tongue-louse vent-skate ventworm+ what-falls wreckfish+", "bit_of_amber silkys_tooth ambergris squid_pen glims_rod squirt sea_glass", ["kit-sparks", "kit-first"]),
    comes(3, 57, "alarm-jelly+ blanket-octopus+ brittle-star+ cough-it-up goatfish+ greenland-shark+ grouper+ rockfish+ rockfish+ rockfish+ silt trailing-threads+ vent-skate+ warm-shallows what-falls+ wreckfish+ wreckfish+", "crossed_spines bit_of_amber silkys_tooth rib_cage glims_rod jar_of_stings", ["kit-first", "kit-deserter-late"]),
    comes(3, 56, "coelacanth+ deep-mantis-shrimp fire-urchin goatfish+ grouper+ jelly-bloom+ leatherback+ nip+ ocean-sunfish ocean-sunfish rockfish+ rockfish+ salp+ silt the-feast the-feast+ ventworm+ wreckfish+", "sunken_log egg_case moon_snail_collar silkys_tooth cairn crab_claw rolled_up_arm squid_pen", ["kit-first", "kit-deserter-late", "kit-unfed"]),
  ],
};

// ---- the fights ----------------------------------------------------------------------------------------------------------------

type Fight = (typeof FIGHTS)[number];
const BOSSES: readonly Fight[] = FIGHTS.filter((f) => f.tier === "boss");
const foeOf = (f: Fight) => game.content.enemies[foeId(hunterOf(f.key))]!;
const dashed = (s: string): string => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-");

/**
 * Each boss by the name it is asked for: the last word of its own ("Auntie Glim" is `glim`), or all of it where another boss
 * has that word too. Carmine is three fights by one name: after the first, the word of his rule stands behind it (`carmine-whale`).
 */
const NAMES: readonly (readonly [name: string, fight: Fight])[] = BOSSES.map((f) => {
  const all = dashed(foeOf(f).name);
  const last = all.split("-").at(-1)!;
  const many = BOSSES.filter((b) => dashed(foeOf(b).name).split("-").at(-1) === last).length > 1;
  const again = BOSSES.find((b) => foeOf(b).name === foeOf(f).name) !== f;
  return [again ? `${all}-${HUNTER_SPECS[f.key]!.own!.word}` : many ? all : last, f] as const;
});
/** The fight that a name asks for: its short name, its whole name or its key. */
const fightOf = (name: string): Fight | null => NAMES.find(([n, f]) => n === name || dashed(foeOf(f).name) === name || f.key === name)?.[1] ?? null;

/** The run as it stands before that boss: at the last stop but one of his act, with only his before it. */
export function doorOf(fight: Fight, from: number): GameState {
  const it = COMES[fight.act][from % COMES[fight.act].length]!;
  const run = initialRun(game, {
    seed: seedOf(from >>> 0),
    difficulty: "hard",
    deal: { places: { [fight.act]: { boss: fightId(fight.key) } }, last: [] },
    deck: deckOf(game, it).map((c) => ({ card: cardId(c.card), upgraded: c.tier === 1, tier: c.tier })),
    relics: it.keepsakes as readonly string[] as readonly RelicId[],
    hp: it.health,
  });
  run.act = fight.act;
  run.mech = { ...run.mech, [FALL]: { ...fallRunOf(run), kit: [...it.kit!] } };
  const map = makeMap(game, run, fight.act);
  const last = map.stops.find((s) => s.kind === LAST_STOP)!;
  const before = map.stops.find((s) => s.to.includes(last.id))!;
  run.map = { ...map, at: before.id, taken: [before.id] };
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
}

/** The key that goes from there into the fight. */
export const wayIn = (stops: readonly { readonly id: string; readonly kind: string }[]): ActionKey => actionKey({ t: "travel", stop: stops.find((s) => s.kind === LAST_STOP)!.id }) as string as ActionKey;

/** What `store.openStart` opens them by: each boss's name. */
export const BOSS_STARTS: Readonly<Record<string, (seed: number) => PgState>> = Object.fromEntries(NAMES.map(([name, f]) => [name, (n: number): PgState => ({ inner: doorOf(f, n), draft: null, spending: false })]));

/** Opens a boss by any name it goes by, and goes in; false for a name no boss has. */
export function opens(store: Store<Shape>, name: string): boolean {
  const f = fightOf(name.toLowerCase());
  const own = NAMES.find(([, x]) => x === f)?.[0];
  if (own === undefined || !store.openStart(own)) return false;
  store.send({ kind: "act", key: wayIn(store.getSnapshot().obs!.run.map!.stops) });
  return true;
}

// ---- the pages -----------------------------------------------------------------------------------------------------------------

const ACTS = [1, 2, 3] as const;
/** Every boss by its name, an act a line. */
function Names(props: { readonly onPick: (name: string) => void; readonly but?: string | null }) {
  return (
    <div data-region="bosses" style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "8px 14px", alignItems: "center", justifyContent: "start" }}>
      {ACTS.map((act) => (
        <div key={act} style={{ display: "contents" }}>
          <span style={{ fontSize: 16, textAlign: "right" }}>Act {act}</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {NAMES.filter(([, f]) => f.act === act).map(([name, f]) => (
              <TipButton key={name} words={{ title: foeOf(f).name, line: `Opens ?trial&start=${name}` }} data-control={`start:${name}`} aria-pressed={name === props.but} onClick={() => props.onPick(name)} style={{ fontSize: 16, minHeight: 40 }}>
                {name}
              </TipButton>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const useOpens = (): ((name: string) => boolean) => {
  const store = useStore();
  return (name) => opens(store as unknown as Store<Shape>, name);
};

/** On the title, where the address says `?trial`: it opens the boss that is named there, or lists their names. */
export function Bosses() {
  const open = useOpens();
  const [lists, setLists] = useState(false);
  useEffect(() => {
    const name = triedNow();
    if (name === null || !open(name)) setLists(true);
  }, []);
  if (!lists) return null;
  return (
    <div style={{ position: "absolute", left: 24, bottom: 20, maxWidth: "58%", zIndex: 5 }}>
      <Names onPick={open} />
    </div>
  );
}

/** After the fight, in place of what a run goes on to: how it went, again, another, or the title. */
export function AfterTrial(props: ViewProps<Shape>) {
  const open = useOpens();
  const o = pageObs(props.model)!;
  const name = triedNow();
  const f = name === null ? null : fightOf(name);
  const phone = props.box.form === "phone";
  const lost = o.screen.view === "over" && o.screen.result === "lost";
  const his = f === null ? "It" : foeOf(f).name;
  return (
    <div data-region="trial-over" style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 14 : 28, padding: 24, background: `linear-gradient(${water.sparks.high}, ${water.sparks.low})` }}>
      <h2 style={{ margin: 0, fontSize: phone ? 28 : 44 }}>{lost ? `${his} beat you.` : `You beat ${his}, with ${o.run.hp} health left.`}</h2>
      <div style={{ display: "flex", gap: 12 }}>
        <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" onClick={() => props.send({ kind: "title" })} style={{ minHeight: 48 }}>
          TITLE
        </TipButton>
        <TipButton words={{ title: "Again", line: "The same fight, other cards on top." }} data-control="start-again" onClick={() => void open(name!)} style={{ minHeight: 48, background: "var(--hot)", color: "var(--on-hot)", borderColor: "var(--hot)" }}>
          AGAIN
        </TipButton>
      </div>
      <Names onPick={open} but={name} />
    </div>
  );
}
