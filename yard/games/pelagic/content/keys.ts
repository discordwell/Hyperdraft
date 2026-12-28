// The names the pack, the rules and the screens share. A key is a plain animal's or a role's, with hyphens; the id core
// holds is the same with underscores (mechanics/fall/data.ts `idOf`). The cards' own keys are content/pool/'s.

import type { CaseTier } from "../../../packages/core/src/index.ts";
import type { Colour, Family } from "../mechanics/types.ts";

// ---- cards ---------------------------------------------------------------------------------------------------------------

/** The plain sources, one a colour: they follow the deck by themselves, and are never offered or practised. */
export const BASIC: Readonly<Record<Colour, string>> = { glow: "source-glow", drift: "source-drift", heat: "source-heat" };

/** The deck a run starts with: ten cards and six sources. */
export const STARTER: readonly string[] = [
  BASIC.glow, BASIC.glow, BASIC.glow,
  BASIC.drift, BASIC.drift, BASIC.drift,
  "grouper", "goatfish", "rockfish", "rockfish", "rockfish", "wreckfish", "wreckfish", "nip", "nip", "scraps",
];

/** The 1/1 that has no words and no card. */
export const FRY = "fry";

// ---- keepsakes -------------------------------------------------------------------------------------------------------------

/** The bosses' own keepsakes: two each of Broadbill's, Gloves's, the Bull Sea Lion's, the Man o' War's, Auntie Glim's, Mother Holdfast's, the Flasher's and the Fire Body's. The rest are content/keepsakes.ts's. */
export const BOSS_KEEPSAKES = ["bill-chip", "torn-sail", "silkys-tooth", "white-glove", "long-whisker", "stolen-catch", "blue-string", "pink-sail", "scrap-of-glims-light", "glims-rod", "rolled-up-arm", "yellow-bell", "black-eyelid", "lemon-lamp", "torn-ring", "stray-spark"] as const;

// ---- the hunts --------------------------------------------------------------------------------------------------------------

/** The kinds of kin. */
export const KIN = ["kin-squid", "kin-thread", "kin-light", "kin-drawn", "kin-hagfish", "kin-isopod", "kin-gannet", "kin-cookie", "kin-barrel", "kin-waver", "kin-sponge", "kin-pack", "kin-silky", "kin-mouth", "kin-tentacle", "kin-brood", "kin-half"] as const;

/**
 * The fights, by act and tier: an act's plain ones, its hard ones, and its bosses, of which each run is dealt one. A fight's key is the
 * story's page key (bible/story.ts `chart`), its family the chart's; each has a hunter of its own, `hunter-<key>`.
 *
 * `undrawn`: a boss whose pictures are not made. It stands whole in the pack, its fight by key and its page in the wiki, and no run
 * is dealt it. Whoever draws it takes the word off its line: that puts it in the deal, and nothing else has to change.
 */
export const FIGHTS: readonly { readonly key: string; readonly act: 1 | 2 | 3; readonly tier: CaseTier; readonly family: Family; readonly undrawn?: true }[] = [
  { key: "a1-first-stragglers", act: 1, tier: "normal", family: "flashes" },
  { key: "a1-first-threads", act: 1, tier: "normal", family: "threads" },
  { key: "a1-first-fangs", act: 1, tier: "normal", family: "teeth" },
  { key: "a1-barracudinas", act: 1, tier: "normal", family: "teeth" },
  { key: "a1-tiger", act: 1, tier: "normal", family: "teeth" },
  { key: "a1-gannets", act: 1, tier: "normal", family: "teeth" },
  { key: "a1-mackerel", act: 1, tier: "normal", family: "teeth" },
  { key: "a1-long", act: 1, tier: "elite", family: "threads" },
  { key: "a1-shark", act: 1, tier: "elite", family: "teeth" },
  { key: "a1-biggest", act: 1, tier: "elite", family: "flashes" },
  { key: "a1-thresher", act: 1, tier: "elite", family: "teeth" },
  { key: "a1-humpback", act: 1, tier: "elite", family: "eye" },
  { key: "a2-first-lamp", act: 2, tier: "normal", family: "lure" },
  { key: "a2-first-teeth", act: 2, tier: "normal", family: "jaws" },
  { key: "a2-first-cold", act: 2, tier: "normal", family: "flashes" },
  { key: "a2-seal", act: 2, tier: "normal", family: "eye" },
  { key: "a2-oarfish", act: 2, tier: "normal", family: "eye" },
  { key: "a2-cookies", act: 2, tier: "normal", family: "teeth" },
  { key: "a2-blackfish", act: 2, tier: "normal", family: "teeth" },
  { key: "a2-fangtooth", act: 2, tier: "elite", family: "jaws" },
  { key: "a2-red", act: 2, tier: "elite", family: "lure" },
  { key: "a2-giant", act: 2, tier: "elite", family: "eye" },
  { key: "a2-swallower", act: 2, tier: "elite", family: "jaws" },
  { key: "a2-phronima", act: 2, tier: "elite", family: "slime" },
  { key: "a3-first-slime", act: 3, tier: "normal", family: "slime" },
  { key: "a3-first-shells", act: 3, tier: "normal", family: "legs" },
  { key: "a3-first-frozen", act: 3, tier: "normal", family: "flashes" },
  { key: "a3-rattails", act: 3, tier: "normal", family: "slime" },
  { key: "a3-lizardfish", act: 3, tier: "normal", family: "teeth" },
  { key: "a3-wavers", act: 3, tier: "normal", family: "legs" },
  { key: "a3-carrier", act: 3, tier: "normal", family: "legs" },
  { key: "a3-unfed", act: 3, tier: "elite", family: "legs" },
  { key: "a3-spider", act: 3, tier: "elite", family: "legs" },
  { key: "a3-brisinga", act: 3, tier: "elite", family: "legs" },
  { key: "a3-goosebeak", act: 3, tier: "elite", family: "eye" },
  { key: "a3-phantom", act: 3, tier: "elite", family: "threads" },
  { key: "boss-1", act: 1, tier: "boss", family: "teeth" },
  { key: "boss-1b", act: 1, tier: "boss", family: "teeth" },
  { key: "boss-1c", act: 1, tier: "boss", family: "teeth" },
  { key: "boss-1d", act: 1, tier: "boss", family: "threads" },
  { key: "boss-2", act: 2, tier: "boss", family: "lure" },
  { key: "boss-2b", act: 2, tier: "boss", family: "eye" },
  { key: "boss-2c", act: 2, tier: "boss", family: "flashes" },
  { key: "boss-2d", act: 2, tier: "boss", family: "lure" },
  { key: "boss-3", act: 3, tier: "boss", family: "flashes" },
  { key: "boss-3b", act: 3, tier: "boss", family: "teeth" },
  { key: "boss-3c", act: 3, tier: "boss", family: "teeth" },
];
/** Those a run can meet. */
export const MET = FIGHTS.filter((f) => f.undrawn !== true);
/** The act that ends a run, always with the same villain (the owner, 2026-12-24). */
export const LAST_ACT = Math.max(...FIGHTS.map((f) => f.act));

/** A fight's hunter's key. */
export const hunterOf = (fight: string): string => `hunter-${fight}`;

/** Who comes to the whale: followers with no card, on Maren's side as Carmine's fight opens (content/kit.ts). */
export const KIT = ["kit-first", "kit-freed", "kit-sparks", "kit-deserter", "kit-deserter-late", "kit-unfed", "kit-pigs"] as const;
export type KitPiece = (typeof KIT)[number];

/** How many bodies each piece stands as. */
export const KIT_BODIES: Readonly<Record<KitPiece, number>> = {
  "kit-first": 2,
  "kit-freed": 1,
  "kit-sparks": 1,
  "kit-deserter": 1,
  "kit-deserter-late": 1,
  "kit-unfed": 1,
  "kit-pigs": 2,
};

/** An arm of Maren's that fights beside her (It Grows Back): a follower with no card, and the health it is to her, which she gives for it and has back. */
export const ARM = { key: "arm", health: 10 } as const;

// ---- statuses: what stands on a foe for all to see ---------------------------------------------------------------------------

/** The marks a foe carries, as the pack's status table states them (content/statuses.ts). */
export const STATUS = { grown: "grown", stung: "stung", dazzled: "dazzled" } as const;

// ---- the map ------------------------------------------------------------------------------------------------------------------

/** The map's kinds of stop; the act's last fight is core's `LAST_STOP`. */
export const STOP = { fight: "fight", hard: "hard", unknown: "unknown", whale: "whale", treasure: "treasure", shop: "shop", rest: "rest" } as const;
