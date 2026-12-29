// Of which SCPs there are several, and of which only one (2026-12-25). The owner's rule, docs/yard/BRIEF.md 5.161: "if you meet a SCP
// earlier in the run then you'll never meet that same SCP later in the run, *unless* canonically there are multiple instances of
// it!", and "meet-once for *all* SCPs, non-elites included! / except for ones that, in lore, there are multiple instances of!" Each
// goes by a sentence of its own page on the SCP Wiki (credits: bible/story.ts), quoted as it stands there. Nothing on the page
// points at the rule: the wiki says it.
//
// By the id of the kind it is met as first (content/units.ts `firstOf`). People of the Foundation are no SCPs and have no row.

import { firstOf } from "./units.ts";

type Canon = { readonly several: boolean; /** The sentence it goes by; empty where its page has none. */ readonly says: string };

const CANON: Readonly<Record<string, Canon>> = {
  beast_rats: { several: true, says: "SCP-1507 is the collective designation given to thirty plastic lawn flamingos of unknown make or manufacturer." },
  beast_shoes: { several: true, says: "Wild instances of SCP-966 are found all over the world." },
  beast_tapper: { several: false, says: "SCP-650 is a black statue of a stylized humanoid 167cm tall." },
  beast_gold: { several: false, says: "the entity claims to be the same entity each time." },
  beast_twin: { several: false, says: "Witnesses describe SCP-303 as a nude, sexless, emaciated humanoid figure with reddish-brown skin." },
  beast_old_wing: { several: false, says: "SCP-4975 is a vaguely humanoid entity with various avian attributes" },
  beast_scp_173: { several: false, says: "It is constructed from concrete and rebar with traces of Krylon brand spray paint." },
  beast_scp_096: { several: false, says: "SCP-096 is a humanoid creature measuring approximately 2.38 meters in height." },
  beast_scp_1048: { several: false, says: "SCP-1048 is a small teddy bear, approximately 33 cm in height." },
  // Three are known, each another.
  beast_bear: { several: true, says: "Currently, there are 3 known creations of SCP-1048, designated SCP-1048-A, SCP-1048-B, and SCP-1048-C." },
  beast_scp_939: { several: true, says: "SCP-939 are endothermic, pack-based predators" },
  beast_scp_2006: { several: false, says: "SCP-2006 is an anomalous spherical entity roughly 50 centimeters in diameter when in its default state." },
  beast_balloons: { several: true, says: "SCP-4743 is a collection of approximately 6,000 animate balloons of multiple colours." },
  beast_hut: { several: true, says: "Instances of SCP-3168-1 are anomalous organisms which resemble ambulatory houses on chicken legs" },
  beast_gorilla: { several: true, says: "SCP-3092-A instances are cotton-stuffed felt plush gorillas" },
  // The ball is one, the number is the whole collection's.
  beast_king: { several: false, says: "SCP-6409-A is a standard black ten-pin bowling ball, decorated with three curved blue lines." },
  beast_pin: { several: true, says: "all the bowling pins started clattering and hopping around!" },
  beast_lizard: { several: true, says: "SCP-1779 is a species of cosmopolitan nocturnal reptile whose diet consists exclusively of metal currency." },
  beast_penguin: { several: false, says: "SCP-7598 is a male Magellanic penguin (Spheniscus magellanicus) of indeterminate age." },
  beast_scout: { several: true, says: "100 foot soldiers armed with M4 assault rifles" },
  // The rest of its page speaks of one.
  beast_squonk: { several: true, says: "There are stories that claim squonks are migratory." },
  beast_a2_vents: { several: false, says: "SCP-058 resembles a bovine heart, with four (4) arthropod-like legs" },
  // Its page is pictures only, and shows one figure beside a man.
  beast_a2_quiet: { several: false, says: "" },
  beast_a2_scp_914: { several: false, says: "SCP-914 is a large clockwork device weighing several tons" },
  // What comes out of SCP-914: another one each time.
  beast_a2_copy: { several: true, says: "Input: Subject D-186, male Caucasian, 42 years old, 108kg, 185cm tall. (setting: 1:1)" },
  beast_a2_scp_049: { several: false, says: "SCP-049 is a humanoid entity, roughly 1.9 meters in height" },
  beast_a2_patient: { several: true, says: "SCP-049-2 instances are reanimated corpses that have been operated on by SCP-049." },
  beast_a2_scp_106: { several: false, says: "SCP-106 appears to be an elderly humanoid, with a general appearance of advanced decomposition." },
  // It is on many telephones, and it is one figure.
  beast_a2_scp_1471: { several: false, says: "SCP-1471-A appears as a large humanoid figure with a canid-like skull and black hair." },
  beast_a2_scp_3199: { several: true, says: "there are six live instances of SCP-3199 successfully contained." },
  // It makes gulls out of itself, and those are ordinary gulls.
  beast_a2_gull: { several: false, says: "SCP-3586 is an adult male seagull" },
  // Six, and no more.
  beast_a2_suit: { several: true, says: "SCP-4723 is the designation for six domesticated Felis catus housepets." },
  beast_a2_robot: { several: false, says: "SCP-1370 is a self-aware artificial being constructed from various electrical devices and tools." },
  beast_a2_brass: { several: true, says: "SCP-531 consists of several paired sets of brass statues depicting stylized felines." },
  beast_a2_ink: { several: false, says: "SCP-2303 is a mass of CMYK oil-based press ink" },
  beast_a2_grub: { several: false, says: "It appears as a large, grub-like creature coated in a thick layer of pinkish blubber." },
  beast_a2_hawk: { several: false, says: "SCP-4384 is an avian entity similar in appearance to a fledgling red-tailed hawk" },
  beast_a2_hider: { several: true, says: "SCP-9404 is the designation given to a species of anomalous predatory animals" },
  // 142 doors, one snake.
  beast_a2_snake: { several: false, says: "SCP-8647 is an incorporeal entity that manifests as a set of 142 doors" },
  beast_a3_fence_walker: { several: true, says: "SCP-3008-2 are humanoid entities that exist within SCP-3008-1." },
  beast_a3_extra_dog: { several: false, says: "SCP-023 is a large, sexless shaggy canine (1.5 meters at the shoulder) with black fur." },
  beast_a3_pole: { several: false, says: "a humanoid entity contained within (SCP-076-2)" },
  beast_a3_runner: { several: false, says: "SCP-2662 is a cognitohazardous entity approximately 4 meters in height" },
  beast_a3_scp_079: { several: false, says: "SCP-079 is an Exidy Sorcerer microcomputer built in 1978." },
  beast_a3_scp_035: { several: false, says: "SCP-035 appears to be a white porcelain comedy mask" },
  beast_a3_scp_682: { several: false, says: "SCP-682 is a large, vaguely reptile-like creature of unknown origin." },
  // The one in the Doorman's furnace is another.
  beast_a3_scp_457: { several: true, says: "SCP-457 splits into two beings, and so on so forth." },
  beast_a3_scp_2317: { several: false, says: "Contained within SCP-2317-H is SCP-2317-K, hereafter referred to as" },
  // Read as far as its page shows before its code is entered.
  beast_a3_scp_3125: { several: false, says: "SCP-3125 is kept inside Cognitohazard Containment Unit 3125 on the first floor of Site 41." },
  // On no page read here. The game sends in five.
  beast_a3_spider: { several: true, says: "" },
  beast_a3_scrap: { several: true, says: "SCP-1661 consists of a swarm of self-replicating automata" },
  beast_a3_squid: { several: true, says: "SCP-7566 is a population of iridescent, pale-skinned megafaunal cephalopods" },
  beast_a3_corgi: { several: true, says: "a majority of SCP-3097-B instances have been re-contained." },
  // Six, and no more.
  beast_a3_goat: { several: true, says: "SCP-1175-2 is the group designation of a series of six statues" },
  beast_a3_gator: { several: true, says: "Instances of SCP-3579-2 are always male, exactly 4 metres long, and visually exact to any other instance of SCP-3579-2." },
  beast_a3_truck: { several: false, says: "SCP-3899 is, in appearance, a black Peterbilt 379 semi-trailer truck, with attached trailer." },
  // A second one was once found dead.
  beast_a3_crab: { several: false, says: "SCP-1568 is a member of the Dardanus calidus (Hermit Crab) species." },
};

/** What its page says of how many there are; null for one who is no SCP. */
export const canonOf = (enemy: string): Canon | null => CANON[firstOf(enemy)] ?? null;

/** Its name where it is the only one there is, for core's `MapRules.meetsOnce`: the kind it is met as first. Null for one of several, and for people. */
export const onlyOne = (enemy: string): string | null => (canonOf(enemy)?.several === false ? firstOf(enemy) : null);
