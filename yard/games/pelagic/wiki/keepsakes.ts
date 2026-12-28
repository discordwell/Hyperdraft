// Whom each keepsake is good with: what its page in RULES shows as pictures, and what the ask box answers. Each card's own
// words say why, so no line here does. Four at most, the plainest first. One that is as good in any deck has none, and
// neither has one of the six out of the whale: nothing says what they go with (the lead's brief, 2026-12-28).

import type { CardId, Game, RelicId } from "../../../packages/core/src/index.ts";
import type { Question } from "../../../packages/wiki/src/registry.ts";
import { idOf } from "../mechanics/fall/data.ts";

/** The cards each keepsake is good with, by their keys. */
export const KEEPSAKE_WITH: Readonly<Record<string, readonly string[]>> = {
  "ships-bell": ["frilled-shark", "opah", "orange-roughy"],
  "manganese-heart": ["quake", "scaly-snail"],
  "sailors-ledger": ["coffinfish"],
  "bright-pebble": ["hatching", "sea-spider", "humboldt-squid"],
  "sea-glass": ["lantern-shark", "frilled-shark", "bristlemouth"],
  "mermaids-purse": ["spawning-run", "the-bloom", "salp", "herring-ball"],
  "full-net": ["the-bloom", "spawning-run", "herring-ball"],
  "lantern-shard": ["orange-roughy", "krill", "bristlemouth", "hatchetfish"],
  "brass-pulley": ["nautilus", "lanternfish", "eelpout", "wreckfish"],
  "egg-case": ["tripod-fish", "basket-star", "pelican-eel"],
  cork: ["spawning-run", "salp", "herring-ball", "the-bloom"],
  barnacles: ["lanternfish", "snipe-eel", "sea-cucumber"],
  "divers-weight": ["wreckfish", "goatfish", "herring-ball", "eelpout"],
  "lunch-tin": ["what-falls", "sea-cucumber", "scraps"],
  "crab-claw": ["nip", "scald-them", "handsaw-fish"],
  jawbone: ["sea-cucumber", "whiptail-gulper", "basket-star"],
  "gizzard-stone": ["sea-cucumber", "whiptail-gulper", "basket-star"],
  "sunken-log": ["pelican-eel", "ocean-sunfish", "whiptail-gulper"],
  "hollow-stone": ["pelican-eel", "marine-snow", "scraps"],
  "whale-tooth": ["sea-cucumber", "humboldt-squid", "elephant-seal"],
  "crossed-spines": ["the-feast", "megamouth", "grenadier"],
  kettle: ["black-smoker", "vent-skate", "giant-tube-worm", "stir-the-silt"],
  "cracked-jar": ["tripod-fish", "marine-snow", "ventworm"],
  pumice: ["scald-them", "vent-skate", "hot-plume", "nip"],
  "ash-tray": ["sea-cucumber", "tripod-fish", "spout"],
  "warm-stone": ["black-smoker", "nodule-field", "carry-stones", "hot-plume"],
  "glass-bottle": ["sinking", "sea-spider", "cannonball"],
  "picked-bones": ["down-they-go", "sea-pigs", "what-falls"],
  "rusty-bell": ["immortal-jelly", "humboldt-squid", "sinking"],
  "whale-rib": ["the-bones-rise", "old-bones"],
  "rib-cage": ["the-bones-rise", "vent-shrimp", "firefly-squid"],
  "bit-of-amber": ["wreckfish", "coelacanth"],
  "grave-goods": ["down-they-go", "barrel-shrimp", "coelacanth"],
  "spiny-shell": ["brittle-star", "rockfish", "mirrorbelly"],
  "iron-filings": ["hoff-crab", "scaly-snail"],
  "loose-spine": ["boxer-crab", "lions-mane", "mauve-stinger"],
  "jar-of-stings": ["sea-nettle", "lions-mane", "trailing-threads", "boxer-crab"],
  "message-in-a-bottle": ["the-bloom", "open-arms", "hatching"],
  "squid-pen": ["vampire-squid", "comb-jelly", "eelpout"],
  squirt: ["vampire-squid", "black-water"],
  cuttlebone: ["black-water", "light-up", "change-colour"],
  "music-box": ["snapping-shrimp", "turncoat-octopus", "flashlight-fish", "same-again"],
  "moon-snail-collar": ["change-colour", "undertow", "little-fry"],
  inkwell: ["vampire-squid", "viperfish", "giant-squid"],
  blot: ["vampire-squid", "change-colour", "black-water"],
  "pearl-shell": ["nodule-field", "carry-stones", "tripod-fish"],
  "cracked-stone": ["carry-stones", "nodule-field", "flapjack-octopus"],
  driftwood: ["quake", "squat-lobster"],
  cairn: ["trench-amphipod", "reef-edge", "drop-off"],
  "mooring-rope": ["hoff-crab", "pilotfish", "fire-urchin"],
  "rent-book": ["pilotfish", "remora", "anglers-mate"],
  "leather-trunk": ["wreckfish", "megamouth", "leatherback", "ocean-sunfish"],
  ambergris: ["nine-brains", "false-bottom", "the-bloom", "rockfish"],
  "twin-pearl": ["frilled-shark", "wreckfish", "leatherback", "giant-squid"],
  "torn-sail": ["sea-spider", "eelpout", "sinking"],
  "silkys-tooth": ["hoff-crab", "bait-ball", "mussel-bed"],
  "white-glove": ["frilled-shark", "opah", "spawning-run"],
  "long-whisker": ["giant-squid", "sperm-whale", "megamouth"],
  "stolen-catch": ["sperm-whale", "giant-squid", "leatherback"],
  "blue-string": ["krill", "immortal-jelly", "humboldt-squid"],
  "pink-sail": ["spawning-run", "the-bloom", "hatching", "salp"],
  "scrap-of-glims-light": ["bomber-worm", "octopus-squid"],
  "glims-rod": ["viperfish", "giant-squid"],
  "black-eyelid": ["giant-squid", "sperm-whale", "megamouth"],
  "lemon-lamp": ["giant-squid", "glass-shrimp", "salp"],
  "torn-ring": ["giant-squid", "sperm-whale", "barrel-shrimp"],
  "stray-spark": ["sperm-whale", "krill", "vampire-squid"],
  "yellow-bell": ["wreckfish", "herring-ball", "carve-the-marrow"],
};

const listed = (names: readonly string[]): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/** The question each keepsake's page answers (`r:cork`), for the game given: its keepsakes, and of their cards those it has. */
export const keepsakeQuestions = ({ content }: Pick<Game, "content">): Readonly<Record<string, readonly Question[]>> =>
  Object.fromEntries(
    Object.entries(KEEPSAKE_WITH).flatMap(([key, cards]) => {
      const it = content.relics[idOf(key) as RelicId];
      const names = cards.flatMap((c) => content.cards[idOf(c) as CardId]?.name ?? []);
      return it === undefined || names.length === 0 ? [] : [[`r:${it.id}`, [{ id: `good-${key}`, q: `What is ${it.name} good with?`, a: `${listed(names)}.` }]]];
    }),
  );
