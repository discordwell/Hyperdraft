// What the drawings look like, in the two to five words somebody would type who does not know what a thing is called (the
// owner, 2026-12-24). Nothing shows them: the wiki's search finds by them. Whoever draws one of them anew says it anew here;
// packages/client/test/shared/wiki-looks.test.ts holds every table of drawings against this file, so none is without its words.

import { noir } from "../../../packages/content-noir/src/index.ts";
import type { CaseDef } from "../../../packages/core/src/index.ts";
import { enemiesOfCase } from "../../../packages/core/src/index.ts";
import type { Address } from "../../../packages/wiki/src/entries.ts";

const { content } = noir;

type Looks = Readonly<Record<string, string>>;

/** The page's own signs (packages/client `theme/symbols.ts`), and the four that hang in its corner (`ui/Corner.tsx`). */
export const SIGN_LOOKS: Looks = {
  fist: "a clenched fist", knife: "a knife blade", club: "a baseball bat", hook: "a fish hook", bite: "sharp teeth, fangs", bottle: "a broken bottle", gun: "a flying bullet", flame: "a flame, fire",
  reach: "two bare branches, claws", hatchet: "a small axe", water: "a big wave, water", earth: "falling rocks",
  shield: "a plain shield", grit: "a strong man, a strongman, big muscles", exposed: "a target, bullseye, an arrow", shaken: "a scared face", bleeding: "a drop of blood",
  drunk: "a spiral over a head", miss: "an arrow over a ring", sweep: "an arrow over three people", dead: "a card half crossed out", refused: "a glass crossed out",
  arrive: "an arrow into a door", rises: "a man down, an arrow", again: "two arrows in a circle", flee: "a running man", energy: "a spiky star", tag: "a price tag", cuff: "a pair of handcuffs", owed: "a banknote, a ticket",
  junk: "a card with an X", gift: "a card with a sparkle", pour: "a glass with a plus", hesitate: "two bars, a pause sign", hidden: "a question mark", clock: "a stopwatch, a clock",
  justIn: "a man on a chair", advance: "an arrow to a flag", rewrite: "a pencil on a line", emptied: "one full circle, one empty", swap: "arrows left and right", stove: "a fire in a pot", mover: "a box with an arrow", saw: "a hand saw", wheel: "a car tipping over",
  ko: "a man knocked down", tick: "a check mark", chevron: "an arrowhead pointing right", plus: "a plus sign", or: "a slash", hat: "a head and shoulders", folder: "a folder with a tick", rout: "two men lying down", meter: "four small squares",
  coin: "a dollar sign", clue: "a folder with a plus", tip: "a note with a clock", heart: "a heart", loss: "a broken heart", maxHp: "a heart inside a heart", heal: "a heart with a plus",
  first: "an arrow to a line", next: "two arrowheads, fast forward", deck: "cards with a diamond", discard: "two loose cards", window: "a card with a man", eye: "a card with an eye", exhaust: "a card with a flame",
  spend: "an arrow leaving a tray", goesFirst: "a running man, speed lines", moon: "half a moon, a crescent", bribe: "an envelope, a letter", undo: "an arrow turning back", link: "two links, a chain", relic: "a medal with a star", sour: "a wilted plant, dead flower", consequence: "a snowflake",
  upgrade: "a card with an arrow", remove: "a card with a minus", copy: "two cards side by side", pickOne: "three cards, one lifted", pickTwo: "three cards, two lifted", closed: "a padlock", dayOff: "a bed on a calendar", casebook: "a closed folder", log: "a page of writing",
  boot: "a boot, a shoe", lens: "a magnifying glass", lips: "a mouth", key: "a key", book: "an open book", wild: "four small signs together",
  pip: "an empty circle", pipOn: "a filled circle", pipGhost: "a dot in a circle",
  "tab-deck": "a pack with a band", "tab-map": "a folded map, a pin", "tab-rules": "a question mark", "tab-sound": "a loudspeaker", "tab-settings": "three lines, a menu",
};

/** A sign that only one man wears (`ui/Sym.tsx` TRAIT_GLYPH), found on his page. */
export const TRAIT_LOOKS: Looks = {
  gets_up: "a man down, an arrow", amphibious: "a swimmer in the waves", diving_dress: "a diving helmet", not_yours_to_hit: "a hand crossed out", stands_between: "an open hand, a fist", under_his_eye: "an eye, a policeman's hat", behind_his_boys: "three men, one behind",
  draws_blood: "a drop, an arrow up", his_sack: "a tied sack", holds_the_glass: "a hand holding a glass", hands_you_the_glass: "a bottle pouring a glass", the_temperance_league: "a looped ribbon", at_the_front: "three men in a line",
  at_the_wheel: "a steering wheel", hands_you_cards: "a hand with a card", behind_her: "one person behind another", in_the_light: "a lit light bulb", in_the_dark: "a light bulb, out", turns_the_lamp: "a lamp and an arrow",
  wet_hands: "a dripping card", cant_see_you: "an eye crossed out", hand_in_his_pocket: "a pistol", his_wife_is_there: "a man and a woman", takes_half: "a shield, half filled", half_block: "a fist through a shield", listens: "an ear with a dial",
  contempt_of_court: "lips crossed out", first_blow: "the number one", numb: "a one crossed out", asleep: "a closed eye", steps_off: "two footprints", returned: "a letter with an arrow", pours: "a bottle pouring a glass", takes_a_loaf: "a hand grabbing bread",
  on_the_crate: "a wooden crate", wont_go_first: "two men shoving", says_it_was_you: "an exclamation mark", hard_head: "a head hitting a door", under_the_hook: "a weight over a man", nells_man: "a man in a house",
  votes_the_dead: "a ballot box", has_the_money: "a dollar sign", on_the_lid: "a card with an arrow", alive: "an open eye, wide awake", beside_you: "a shield with a heart", your_client: "a hand holding money",
  at_the_microphone: "a microphone", keep_her_alive: "a heart in a ring", his_coffee: "a hand holding a cup", in_a_pack: "two rats", in_his_coat: "a coat with a letter", hates_long_answers: "a speech bubble crossed out",
  a_policeman: "a policeman in a cap", on_the_line: "a ringing telephone", loves_a_crowd: "two hands clapping",
};

/** What a case's odd rule folds into, where it is a thing of the place (`encounter/rule-things.ts`), found on the case's page. */
export const RULE_LOOKS: Looks = {
  candle: "a candle", bell: "a bell", smoke: "three wisps of smoke", cup: "a steaming cup", note: "a music note", coffin: "a coffin with a cross", ice: "a shield with two arrowheads", taken: "a card with an arrow",
  horse: "a running horse", paper: "a signed paper", shovel: "a shovel", lift: "a cage on a cable", envelope: "an envelope, a letter", stick: "a stick of dynamite", door: "a door", safe: "a safe with a dial",
  reel: "a film reel", truck: "a truck", hand: "a fan of cards", loaf: "a loaf of bread", ear: "an ear", boat: "a boat on the water", mirror: "a mirror", newspaper: "a newspaper", cart: "a handcart", house: "a house",
  pole: "a striped barber pole", ledger: "an open book, writing", gavel: "a judge's hammer", marked_hat: "a hat in a frame", bottle: "a full bottle", gate: "a gate", ghost: "a ghost",
};

/** A relic by its picture, where that is more than its name says or another thing altogether. */
export const RELIC_LOOKS: Looks = {
  a_broken_mirror: "a cracked mirror, pink frame", a_careful_man: "a hat on a lifebelt", a_dark_window: "a red window, yellow blind", a_drinking_man: "a hat on a bottle", a_hard_man: "a hat on an anvil", a_quiet_week: "a lion door knocker, ribbon",
  ashtray: "green ashtray with cigarettes", bar_mirror: "a mirror behind bottles", bar_napkin: "a napkin with a ring", bar_tab: "bills on a spike", bellboys_tip: "a red cap, a coin", black_cloth: "a blue cloth over something",
  blank_check: "an empty yellow slip", bootleggers_truck: "a loaded green truck", brass_knuckles: "four brass rings, a towel", breath_mints: "a red tin of pills", calling_card: "a card on a tray", corkscrew: "a corkscrew in a bottle",
  corner_booth: "a red restaurant seat", desk_drawer: "a drawer with a bottle", desk_sergeants_ledger: "a thick green book", dime_novel: "a masked man, a gun", dossier: "papers tied with ribbon", dot_beside_you: "a redhead, a green hat",
  dots_way_with_a_lock: "a gold heart padlock", duchess: "a big brown dog", field_glasses: "a pair of binoculars", fight_card: "red boxing gloves", flashlight: "a red torch", float: "a pen on a folder",
  forged_library_card: "a yellow lined card", forged_warrant: "a sealed blue paper", fountain_pen: "a red pen", getaway_car: "a dark red car", gin_mill: "a key with a bell", gold_tooth: "a pair of gold scales",
  gossip_column: "a newspaper with a kiss", hair_of_the_dog: "a red drink with celery", hip_flask: "a dented silver flask", his_rates_in_print: "a hand with a tag", index_box: "a green box of cards", ink_blotter: "a rocking stamp, wooden",
  iron_liver: "a gray metal liver", lamp_pin: "a gold lantern pin", late_city_final: "a folded newspaper", late_hours: "an alarm clock", lead_pipe: "a gray pipe", little_black_book: "a worn brown notebook", loaded_dice: "two dice", marked_deck: "a red deck of cards",
  matchbook: "red matches with an anchor", monocle: "an eyeglass on white gloves", mouthguard: "a red mouthpiece", novocain: "a syringe in a tin", old_badge: "a silver police badge", party_line: "an old black telephone", pawnbrokers_loupe: "a red cone, a lens",
  pawn_ticket: "a pink tag on string", phone_off_the_hook: "a red wall telephone", pocket_loupe: "a tortoiseshell magnifying glass", police_gazette: "a pink newspaper", press_card: "a brown hat, a card", prize_belt: "a champion's gold belt",
  pullman_ticket: "a wallet with a ticket", rabbits_foot: "a furry paw", range_finder: "a brass telescope", rap_sheet: "a burnt yellow paper", reading_glasses: "a pair of spectacles", retainer: "a fat yellow envelope",
  revolver: "a gun and a bullet", roll_of_nickels: "a roll of coins", rosas_tab: "tally marks on a blackboard", rubber_stamp: "a round red stamp", sap_gloves: "a pair of black gloves", shiner: "a pipe and cards", shoeshine_kit: "a wooden shoe box",
  shot_glass: "a stack of glasses", skeleton_key: "a big iron key", sleeve_holdout: "a card in a sleeve", smelling_salts: "a small brown jar", smoked_glasses: "dark round sunglasses", somebody_elses_coat: "a blue coat",
  steel_toes: "a worn black boot", switchblade: "a folding knife", swizzle_stick: "a gold rooster stick", telephone_slug: "a coin in a phone", the_doctors_hard_feelings: "a green doctor's bag", the_first_call: "a phone in a cap",
  the_local_goes_in_first: "a pickaxe with a scarf", the_man_from_the_window: "a hand holding a candle", thermos: "a green flask", torn_photograph: "a photo torn in two", two_headed_coin: "two silver coins", typewriter: "a green typing machine", umbrella: "a folded blue umbrella",
  union_card: "a red booklet, handshake", violin_case: "a gun in a case", wanted_poster: "a man's face on paper", ward_bosss_card: "money clipped to paper", your_picture_in_the_ledger: "an old camera, flash bulb",
};

/** The signs a case's own rule gives somebody in it: his def has none of them, so who wears which is said here. */
const WORN: Readonly<Record<string, readonly string[]>> = {
  sewer_rat: ["in_a_pack", "in_the_dark"], the_new_man: ["his_coffee"], stumpy_regan: ["holds_the_glass"], the_doorman: ["holds_the_glass"], man_with_a_bag: ["has_the_money"], cyril_voss: ["on_the_line"],
  breakwater_bootlegger: ["in_the_light", "in_the_dark"], breakwater_torpedo: ["in_the_light", "in_the_dark"], roxy_dick: ["cant_see_you"], roxy_torpedo: ["cant_see_you"], julian_voorhees: ["hand_in_his_pocket"],
  deep_shift: ["nells_man"], sandhog: ["nells_man"], soldier_dace: ["numb", "half_block"], ezra_lott: ["half_block"], ferry_bootlegger: ["on_the_crate"], narrows_man: ["wont_go_first"], the_owls_doorman: ["hard_head"], alden_rooke: ["hates_long_answers"],
  bishop_carrow: ["stands_between"],
  the_colonel: ["alive"], the_widow: ["alive"], the_typist: ["alive"], the_banker: ["alive"], the_priest: ["alive"],
};

/** By foe: how many cases he is in, those whose rule folds into the same thing counted once. */
type Signed = { readonly says?: { readonly sign?: { readonly pic?: string } } };
const picOf = (c: CaseDef): string | undefined => { const room = c.mech?.["case"] as (Signed & { readonly hard?: Signed }) | undefined; return (room?.says ?? room?.hard?.says)?.sign?.pic; };
const homes = Object.values(content.cases).reduce((all, c) => {
  for (const e of enemiesOfCase(content, c)) all.set(e, (all.get(e) ?? new Set()).add(picOf(c) ?? c.id));
  return all;
}, new Map<string, Set<string>>());

/** What a case's rule folds into is looked up on the page of whoever is least at home elsewhere, or on the case's own where nobody comes. */
const ruled = Object.values(content.cases).flatMap((c): readonly (readonly [Address, string])[] => {
  const pic = picOf(c), looks = pic === undefined ? undefined : (RULE_LOOKS[pic] ?? TRAIT_LOOKS[pic]);
  if (looks === undefined) return [];
  const who = [...enemiesOfCase(content, c)], least = Math.min(...who.map((e) => homes.get(e)!.size));
  return who.length === 0 ? [[`v:${c.id}`, looks]] : who.filter((e) => homes.get(e)!.size === least).map((e) => [`e:${e}`, looks]);
});

const worn = Object.values(content.enemies).flatMap((e) => [...(e.traits ?? []).map((t) => t.id), ...(WORN[e.id] ?? [])].map((t): readonly [Address, string] => [`e:${e.id}`, TRAIT_LOOKS[t]!]));

/** The same by the entry each is found on: a relic, whoever wears a sign, and the case whose rule folds into one. */
export const LOOKS: Readonly<Partial<Record<Address, string>>> = (() => {
  const at = new Map<Address, Set<string>>(Object.entries(RELIC_LOOKS).map(([id, looks]) => [`r:${id}`, new Set([looks])]));
  for (const [to, looks] of [...worn, ...ruled]) at.set(to, (at.get(to) ?? new Set()).add(looks));
  return Object.fromEntries([...at].map(([to, all]) => [to, [...all].join(", ")]));
})();
