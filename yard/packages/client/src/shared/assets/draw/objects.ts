// The things a card or relic is named for, drawn in code as cut-paper marks
// (SPEC §10: no two share a motif). A name's words pick the object: Brass
// Knuckles draw knuckles, Smoking Gun a gun, Lamp Pin a desk lamp. A name no
// word matches falls back to the subject of its first operation (motif.ts).
// Regression (2026-12-03, VERIFY-client defect 11): every relic was the same
// notched medallion with a tiny mark, and most attacks the same fist, so
// three boss relics on one screen looked identical. owner 2026-12-02 (BRIEF):
// the first complaint about earlier work was samey cards.
//
// Each path sits in a box about 36 by 28 centred on 0 0, drawn as a stroke.

export const OBJECTS = {
  knuckles: "M-14 -6h28v8h-28z M-7 -6v8 M0 -6v8 M7 -6v8 M-12 2c2 8 22 8 24 0",
  pipe: "M-16 9L11 -7 M7 -10l7 5 M-16 9l-2 -3",
  belt: "M-18 -4h36v8h-36z M-6 -8h12v16h-12z M0 -4v8",
  loupe: "M-4 -4m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0 M2 2l11 11",
  spectacles: "M-15 1a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M3 1a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M-3 0h6 M-15 0l-4 -5 M15 0l4 -5",
  flashlight: "M-17 -4h16v8h-16z M-1 -6l8 -4v20l-8 -4z M11 -9l7 -4 M11 0h8 M11 9l7 4",
  lamp: "M-9 3h18l-5 -13h-8z M0 3v8 M-7 12h14",
  coin: "M0 -12a12 12 0 1 0 0.01 0z M0 -6v12 M-4 -3h6",
  bills: "M-17 -9h34v18h-34z M-12 -5h24v10h-24z M0 -3a3 3 0 1 0 0.01 0z",
  card: "M-13 -9h26v18h-26z M-9 -4h11 M-9 0h18 M-9 4h13",
  ticket: "M-17 -7h34v4a3 3 0 0 0 0 6v4h-34v-4a3 3 0 0 0 0 -6z M-7 -7v14",
  sheet: "M-10 -13h15l5 5v21h-20z M-6 -4h12 M-6 0h12 M-6 4h8 M5 -13v5h5",
  poster: "M-12 -13h24v26h-24z M-5 -5a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M-8 6h16 M-6 10h12",
  blade: "M-17 3h13v5h-13z M-4 4l20 -11l-7 10z",
  matchbook: "M-12 -6h24v15h-24z M-12 0h24 M-6 -6v-7 M0 -6v-7 M6 -6v-7",
  key: "M-15 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0 M-5 0h19 M10 0v5 M14 0v4",
  cards: "M-13 -7h14v20h-14z M-3 -13h14v20h-14z",
  pen: "M-14 12l3 -9l17 -17l6 6l-17 17z M-11 3l6 6",
  typewriter: "M-17 0h34v10h-34z M-12 -11h24v11 M-12 4h4 M-4 4h4 M4 4h4 M-8 -11v-3h16v3",
  drawer: "M-15 -9h30v19h-30z M-15 -2h30 M-4 3h8",
  book: "M0 -8c-6 -3 -12 -3 -16 -1v18c4 -2 10 -2 16 1c6 -3 12 -3 16 -1v-18c-4 -2 -10 -2 -16 1z M0 -8v18",
  flask: "M-10 -6c0 -4 20 -4 20 0v14c0 4 -20 4 -20 0z M-3 -11h6v5h-6z",
  bottle: "M-3 -14h6v6c4 2 5 5 5 8v12h-16v-12c0 -3 1 -6 5 -8z M-8 2h16",
  swizzle: "M-14 11l22 -19 M8 -12a4 4 0 1 0 0.01 0z M-12 2h10l-2 10h-6z",
  tumbler: "M-9 -10h18l-3 21h-12z M-7 -1h14",
  mints: "M0 -11a11 11 0 1 0 0.01 0z M-8 -8l16 16 M-11 0h22",
  heart: "M0 11c-15 -8 -15 -21 -5 -21c3 0 5 2 5 5c0 -3 2 -5 5 -5c10 0 10 13 -5 21z",
  paw: "M0 3a6 5 0 1 0 0.01 0z M-9 -5a2.5 3 0 1 0 0.01 0z M-3 -10a2.5 3 0 1 0 0.01 0z M3 -10a2.5 3 0 1 0 0.01 0z M9 -5a2.5 3 0 1 0 0.01 0z",
  car: "M-18 3h36v6h-36z M-10 3l4 -9h14l4 9 M-10 11a3 3 0 1 0 0.01 0z M10 11a3 3 0 1 0 0.01 0z",
  horseshoe: "M-9 11v-8a9 9 0 0 1 18 0v8 M-12 11h6 M6 11h6",
  umbrella: "M-17 0a17 13 0 0 1 34 0z M0 0v11a3 3 0 0 1 -6 0 M0 -13v-2",
  ashtray: "M-15 3h30l-4 7h-22z M-4 1l17 -6 M11 -8c2 -2 4 -4 2 -6",
  telephone: "M-14 -6c0 -6 28 -6 28 0v3h-6v-3h-16v3h-6z M-10 2h20l3 10h-26z M0 7a2 2 0 1 0 0.01 0z",
  stamp: "M-4 -13h8v8h-8z M-10 -5h20v7h-20z M-14 2h28v5h-28z",
  dice: "M-15 -8h13v13h-13z M2 -4h13v13h-13z M-9 -2a1.5 1.5 0 1 0 0.01 0z M6 0a1.5 1.5 0 1 0 0.01 0z M11 5a1.5 1.5 0 1 0 0.01 0z",
  shoe: "M-17 4h31c2 0 2 6 0 6h-31z M-17 4v-11h8c2 6 8 9 19 11",
  cup: "M-9 -9h16v20h-16z M7 -4c6 0 6 8 0 8 M-5 -14c0 -2 3 -2 3 -4 M2 -14c0 -2 3 -2 3 -4",
  clock: "M0 -12a12 12 0 1 0 0.01 0z M0 -7v7l5 4",
  shield: "M0 -13l12 4v7c0 8 -6 12 -12 14c-6 -2 -12 -6 -12 -14v-7z M-6 0l4 4l8 -8",
  violin: "M-17 0c0 -6 6 -8 10 -6c3 2 5 2 8 0c4 -2 16 -2 16 6c0 8 -12 8 -16 6c-3 -2 -5 -2 -8 0c-4 2 -10 0 -10 -6z M-2 0h14",
  gun: "M-17 -6h27v6h-14l-2 9h-7l2 -9h-6z M10 -6v-3h3 M-1 0a3 3 0 0 0 3 4",
  flame: "M0 13c-8 0 -11 -8 -6 -15c2 4 4 4 4 0c0 -6 4 -11 4 -11c0 7 9 11 9 18c0 6 -4 8 -11 8z",
  net: "M-15 -10h30v20h-30z M-15 -3h30 M-15 4h30 M-8 -10v20 M0 -10v20 M8 -10v20",
  target: "M0 -10a10 10 0 1 0 0.01 0z M0 -4a4 4 0 1 0 0.01 0z M0 -15v6 M0 9v6 M-15 0h6 M9 0h6",
  flurry: "M-3 -7h14v10a3 3 0 0 1 -3 3h-8a3 3 0 0 1 -3 -3z M-18 -7h11 M-20 0h13 M-18 7h11",
  fists: "M-17 -9h12v9a3 3 0 0 1 -3 3h-6a3 3 0 0 1 -3 -3z M3 -3h12v9a3 3 0 0 1 -3 3h-6a3 3 0 0 1 -3 -3z M-3 -11l4 4 M-1 -13l5 2",
  drop: "M0 -13c4 8 8 12 8 16a8 8 0 0 1 -16 0c0 -4 4 -8 8 -16z",
  arrowsIn: "M-17 0h10 M-11 -4l4 4l-4 4 M17 0h-10 M11 -4l-4 4l4 4 M0 -13v8 M-4 -9l4 4l4 -4",
  lowBlow: "M-4 -14v15 M-9 -4l5 7l5 -7 M-17 7h34 M-17 11h34",
  door: "M-8 -14h16v28h-16z M4 0a1 1 0 1 0 0.01 0z M8 14l9 -3v-22l-9 -3",
  star: "M0 -13l3 8h9l-7 5l3 9l-8 -6l-8 6l3 -9l-7 -5h9z",
  crossed: "M-13 13l24 -24 M7 -11h4v4 M13 13l-24 -24 M-11 -7v-4h4",
  tacks: "M-9 -9h18 M0 -9v19 M-13 -9l4 -4h18l4 4 M0 10l-2 3",
  eye: "M-17 0c6 -10 28 -10 34 0c-6 10 -28 10 -34 0z M0 -5a5 5 0 1 0 0.01 0z",
  footprints: "M-12 4a3 5 0 1 0 0.01 0z M-2 -6a3 5 0 1 0 0.01 0z M8 2a3 5 0 1 0 0.01 0z",
  haymaker: "M-6 -8h16v12a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4z M-18 10c2 -14 10 -20 18 -22",
  binoculars: "M-14 2a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M2 2a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M-12 -3v-8h8v8 M4 -3v-8h8v8 M-4 -6h8",
  camera: "M-15 -6h30v16h-30z M-5 -6l3 -5h6l3 5 M0 2a5 5 0 1 0 0.01 0z M9 -3h3",
  hat: "M-15 7h30 M-9 7v-17h18v17 M-9 1h18",
} as const;

export type ObjectName = keyof typeof OBJECTS;

/** Words in a name, first match wins; more particular words come first. */
const LEXICON: readonly (readonly [RegExp, ObjectName])[] = [
  // Fights first, so "Cheap Shot" is a target and not a glass of rye.
  [/sucker|cheap shot|exposed/, "target"],
  [/flurry/, "flurry"],
  [/combination|one-two/, "fists"],
  [/spit|blood|bleed/, "drop"],
  [/closing in|cornered/, "arrowsIn"],
  [/low blow/, "lowBlow"],
  [/throw him out|door/, "door"],
  [/double cross/, "crossed"],
  [/knuckle/, "knuckles"],
  [/tacks/, "tacks"],
  [/haymaker|wallop/, "haymaker"],
  [/\bgun\b|pistol|revolver|smoking/, "gun"],
  [/burn|fire|flame|bridge/, "flame"],
  [/dragnet|\bnet\b/, "net"],
  [/angle|\beye|watching/, "eye"],
  [/trail|\btail\b/, "footprints"],
  [/rough|brawl|punch/, "star"],
  // Things.
  [/mouthguard/, "shield"],
  [/pipe|club\b|\bbat\b/, "pipe"],
  [/belt/, "belt"],
  [/field glasses|binocular/, "binoculars"],
  [/loupe|elementary/, "loupe"],
  [/glasses|spectacle/, "spectacles"],
  [/flashlight|torch/, "flashlight"],
  [/lamp/, "lamp"],
  [/ledger|novel|book/, "book"],
  [/retainer|\btip\b|dime\b|coin|penny|nickel/, "coin"],
  // The Float (story v3 5): a roll of bills to carry a case on; Head Start since the words table (2026-12-09).
  [/dollar|cash|\bfloat\b|head start/, "bills"],
  [/switchblade|knife|razor|blade/, "blade"],
  [/match/, "matchbook"],
  [/\bkey\b|skeleton/, "key"],
  [/deck|holdout|sleeve/, "cards"],
  [/poster|wanted/, "poster"],
  [/ticket|stub|check\b/, "ticket"],
  [/press/, "camera"],
  [/union/, "fists"],
  [/ward boss/, "hat"],
  [/warrant|rap sheet|paper|file|report/, "sheet"],
  [/card\b/, "card"],
  [/fountain pen|\bpen\b|pencil/, "pen"],
  [/typewriter/, "typewriter"],
  [/shoe|boot|leather/, "shoe"],
  [/drawer|index box|box\b|kit\b/, "drawer"],
  [/coffee|\bcup\b|thermos/, "cup"],
  [/flask/, "flask"],
  [/gin\b|bottle|beer|bourbon|whiskey|rye\b|absinthe|wine|applejack|rotgut/, "bottle"],
  [/swizzle|stick/, "swizzle"],
  [/\bbar\b|\btab\b|tumbler|\bshot\b/, "tumbler"],
  [/mint/, "mints"],
  [/liver|heart/, "heart"],
  [/\bdog\b/, "paw"],
  [/truck|\bcar\b|getaway/, "car"],
  [/rabbit|horseshoe|luck/, "horseshoe"],
  [/umbrella|rain\b/, "umbrella"],
  [/\bash/, "ashtray"],
  [/telephone|phone|telegraph|wire\b/, "telephone"],
  [/stamp/, "stamp"],
  [/dice/, "dice"],
  [/hours|clock|\blate\b|watch/, "clock"],
  [/violin/, "violin"],
];

/** The object a name is drawn as, or null when no word of it is in the lexicon. */
export function objectOf(name: string): ObjectName | null {
  const n = name.toLowerCase();
  for (const [re, obj] of LEXICON) if (re.test(n)) return obj;
  return null;
}
