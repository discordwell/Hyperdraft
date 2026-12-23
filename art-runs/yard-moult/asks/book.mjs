// Every picture of Moult over again, in one manner (manner.mjs). node art-runs/yard-moult/asks/book.mjs writes 101.json to 108.json.
// A picture that exists in the old manner is the model for its figure and pose; one that does not is asked for in its old words.
// New pictures come back under ../book/, with the names they always had.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { END, PLATE, WHO } from "./cards.mjs";
import { HAND_NOW as M, LIMB } from "./manner.mjs";
import { BEAST, CUT, HAND, HER, KIN, PALE, SAME } from "./style.mjs";

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
/** The first lists were made with an older end to PALE, and speak of the older hand's paper and washes. */
const said = (p) => p.replaceAll("Not a nude: no human skin below the neck, no breasts, no navel.", "From the neck to the feet it is the thick creased hide of an animal, like a wet rhinoceros, and nothing of a human body shows.")
  .replaceAll(" like a watercolour wash", "").replaceAll("bare vellum", "bare paper").replaceAll("chalk-coloured vellum with a hard cast shadow", "paper").replaceAll("vellum", "paper")
  .replaceAll("painted by the same hand", "drawn by the same hand")
  .replace(/ The lower third of the picture is[^.]*\./g, "")
  // Light falls on nothing in this book.
  .replace(/,? with (one|a) (long )?hard cast shadows?/g, "").replace(/ One long hard cast shadow[^.]*\./g, "").replace(/ [^.]*(daylight from the upper left|the same wood on the same cold March day)[^.]*\./g, "")
  .replace(/ (are|is) bare pale chalk ground and pale sky with a few thin far trees, open and empty: words will stand there/g, " $1 left empty: words will stand there")
  // The painter's filter refuses people said to have no skin; they are said by what they wear.
  .replaceAll("From the neck down she has no skin and wears no armour: she has grown a shell", "She is covered from the neck to the feet: she has grown a shell")
  .replaceAll(" From the neck down he is bareborn, with plain human skin on hands and arms.", " He wears a shirt and an apron.")
  .replace(/From the neck down people of this country have no skin: they have grown a shell/g, "From the neck to the feet people of this country are covered: they have grown a shell")
  .replaceAll("He is a bareborn: he has no shell of his own at all, only ordinary bare skin at the throat and wrists. ", "He wears ordinary clothes and no armour but one gauntlet. ")
  .replace(/He is a bareborn: no shell or armour of any kind on him, ordinary bare skin[^.;,]*/g, "He wears no shell and no armour of any kind")
  .replace(/; those called bareborn have none|, bareborn(?=[,. ])|bareborn /g, "");
const OLD = new Map();
for (const n of [1, 2, 3, 4, 5, 6, 7, 71, 72, 8, 81, 82, 83, 9, 20, 21, 22, 23, 24, 25, 61, 62, 63])
  for (const e of JSON.parse(readFileSync(here(`./${n}.json`), "utf8"))) OLD.set(e.out.slice("../in/".length, -".png".length), { ...e, prompt: said(e.prompt.replace(HAND, "")) });
// Two cards nobody chooses, which had no picture before, and one picture whose card is gone.
const extra = (id, refs, words) => OLD.set(`card/${id}`, { out: `../in/card/${id}.png`, size: "1536x1024", refs, prompt: words });
extra("grit_in", ["../in/hero/idle.png"], "Very close: the knee joint of the woman's ultramarine plate, two ochre-edged lames meeting, and wedged in the narrow gap between them three sharp grains of chalk, too large to come out by themselves.");
extra("grub_in", undefined, "One beetle's grub, fat, cream-yellow, curled like a C, with a small brown head and six short legs, lying on top of a neat stack of vellum leaves as if it had been put there.");
OLD.delete("card/line");
/** Painted in the old manner: its webp is beside the others on this machine. `over.json` keeps the names for whoever has none. */
const WEBP = `${homedir()}/pictures/webp/`, KEEP = here("./over.json");
const painted = new Set(existsSync(WEBP) ? [...OLD.keys()].filter((k) => existsSync(`${WEBP}${k}.webp`)) : JSON.parse(readFileSync(KEEP, "utf8")));
writeFileSync(KEEP, `${JSON.stringify([...painted].sort(), null, 1)}\n`);

const SAMPLE = `../book/manner-${M.sample}.png`;
const BARE = `She has crawled out of her shell a minute ago: a big heavy body in thick, creased, sagging hide, bunched at the knees and elbows, the huge claw as limp as an empty mitten, her cropped hair wet. And the painter has not finished her: SHE HAS NO CONTOUR. Everything else in this book has a firm dark outline; she is only the first drawing on the vellum, thin pale grey-brown lines of a lead point over one flat tone of bare vellum, with a second, slightly darker tone in the deepest folds. No blue, no gold, no dark line anywhere on her but the eyes and the lines of the face, which are firmer. Her silhouette is whole and clear all the same.`;
const FACE = "Her face is the one on the picture of her standing in her shell, line for line: a woman of forty-three, tired, the nose broken once and set a little crooked, heavy eyelids, thin arched brows that are lifted and not drawn into a scowl, a fuller lower lip, a soft jaw, a little slack, that runs in one curve to a small round chin, short rough brown hair with much grey.";
const SHELL = "From the neck to the feet she is covered in a shell she has grown, in the forms of fluted plate armour of 1510, ultramarine with ochre edges; the right arm is one huge blunt-toothed crusher claw, the left ends in a small slender claw.";
const LOYS = "His face is the one on his model sheet, line for line.";
/** An old prompt without the words that say how it is made, and who the old references were. */
const matter = (p) => [HAND, CUT, BEAST, KIN, SAME, PALE, HER, PLATE, END, ...Object.values(WHO).map((w) => w.words)].map(said).filter((x) => x !== "").sort((a, b) => b.length - a.length)
  .reduce((s, x) => s.replace(x, " "), p).replace(/(In|From) the reference picture,?|of the reference picture/g, "").replace(/\s+/g, " ").trim();

/** How high each stands on the page, she = 1 (the fight's builder, 23 December): a small beast wants a thicker contour on its own sheet to be drawn by the same pen. */
const TALL = {"annis": 1.15, "antlion": 1.05, "barber-surgeon": 1.2, "bet-hannaway": 0.9, "blackbeetle": 0.62, "bombardier": 0.7, "chinch": 0.45, "chucker-out": 1.2, "chucker-out-2": 1.2, "corpse-carrier": 0.95, "courser": 0.9, "death-watch": 1.2, "doorhead": 1.2, "dowager-1": 1.2, "dowager-2": 1.2, "dubber": 0.8, "earwig": 1.0, "earwig-young": 0.25, "grub": 0.35, "headsman": 1.2, "hornet": 1.2, "ked": 0.36, "king-at-nineteen": 1.2, "kings-leg": 1.2, "kings-tongue": 1.2, "long-legs": 1.14, "loy": 0.55, "loy-her": 1.1, "loy-king": 1.2, "loy-open": 0.8, "master-gunner": 1.0, "number-nine": 1.2, "petitioner": 0.6, "pismire": 0.45, "queue-1": 1.2, "queue-2": 1.15, "queue-3": 1.0, "queue-4": 0.85, "robber": 1.2, "sabre-wasp": 0.77, "seam-louse": 0.6, "sexton": 0.72, "sexton-hen": 0.62, "sir-aubrey": 1.2, "slater": 0.76, "snail-hunter": 0.7, "spitter": 0.95, "squire": 0.98, "stag": 1.2, "taster": 0.8, "thumb-splitter": 1.2, "trapjaw": 0.8, "victualler": 1.2, "victuallers-man": 1.0, "victuallers-man-2": 1.0, "victuallers-man-3": 1.0, "vinegaroon": 1.1, "wallfish": 1.2, "watchman": 0.95};
const pen = (k) => {
  if (isSoft(k)) return "";
  const id = k.split("/")[1] ?? "", tall = k.startsWith("foe/") ? (TALL[id] ?? TALL[id.replace(/-(headless|full|open|shut|bare)$/, "")] ?? 1) : 1;
  const part = Math.round(110 * tall);
  return ` The contour is ${tall < 0.5 ? "very thick, much thicker than on the sample, because this beast is shown small" : tall < 0.8 ? "thick, because this beast is shown small" : "firm"}: about one part in ${part} of the figure's height.`;
};
const kindOf = (k) => (/^ground\/|^page\/|^scene\/|^event\//.test(k) ? "scene" : /^card\//.test(k) ? "card" : /^(relic|jar)\//.test(k) ? "thing" : "figure");
const isSoft = (k) => /^hero\/soft/.test(k);
const OUT = "The middle of a moult, two figures touching: the old shell, ultramarine with ochre edges, FINISHED, with its firm dark contour, stands empty on its own feet with its back burst open; out of the crack climbs the woman herself, and SHE HAS NO CONTOUR.";
const frame = (k) => ({
  figure: `${CUT} ${LIMB}${pen(k)}`,
  thing: `${CUT} It is drawn to be seen as small as a thumbnail: few lines, a strong plain shape.`,
  card: "A WIDE picture in landscape format, 3 to 2, to be printed as small as a matchbox: one thing happening, seen close, large in the frame, few lines, one or two strong plain shapes and nothing else. Nothing that matters lies in the upper or the lower eighth. The heaviest contour is about one part in ninety of the picture's width, and every thing, white and ochre ones too, is closed by its contour, because the picture will stand on fields of several colours. What runs out of the picture is cut off straight by its edge. On a fully transparent background with clean real alpha: the ground behind is laid in later, so no floor, no paper, no shadow.",
  scene: SHAPE(k)?.words ?? "",
})[kindOf(k)];
/** What the pages' frames are (the pages' builder, 23 December): beside the words of an event stands a narrow upright leaf. */
const LEAF = "An UPRIGHT picture, 2 to 3, composed for that narrow height from the start: one person or one thing fills it, WHOLE and large, standing on the lower edge, with one or two things beside it at most. Nothing that matters lies in the outer tenth at either side nor in the upper sixth.";
const SHAPE = (k) => (k === "page/shop-1" ? { size: "1024x1536", words: "An UPRIGHT picture, 2 to 3, composed for that narrow height from the start, whole figures; nothing that matters in the outer tenth at either side." }
  : k.startsWith("event/") ? { size: "1024x1536", words: LEAF }
  : k === "page/rest-1" ? { size: "1536x1024", words: "A picture 3 to 2, composed for that shape from the start, standing on the lower edge; nothing that matters in the outer tenth at either side nor in the upper sixth." }
  : k === "page/chest-1" ? { size: "1024x1024", words: "A SQUARE picture, composed for that shape from the start: one thing, whole and large, standing on the lower edge; nothing that matters in the outer tenth at either side." }
  : k === "page/lost" ? { size: "2048x1024", words: "A picture 2 to 1, composed for that shape from the start, whole figures, nothing that matters in the outer tenth at either side." } : null);
/** Said anew for the new shapes, whole. */
const ANEW = {
  // Two trades at one stall, one over the other as the page has its two rows: strokes are taught, things are sold (REASONS, 23 December).
  "page/shop-1": "A leaf in TWO REGISTERS, one above the other, parted by one narrow plain band, like two shelves; each has its own level floor and its figures are whole. ABOVE: Ivo Lugg of the SECOND reference picture, a short thick bald man of forty with a calm, kind, inattentive face, in his own squat brown shell like an edible crab's, the sleeves of a grey linen smock rolled above two small neat human hands, stands beside a practice post, a plain stake as high as a man with notches cut in it. On the other side of the post stands Dame Gunnora Tull of the FOURTH reference picture, in her shell, a head taller than he is, her great claw raised to strike it, and he is pushing her elbow a little higher with two fingers. BELOW: Hamo Pask of the THIRD reference picture, the dealer in old plate, a broad heavy man of fifty with a wide patient face and grey stubble, in his own thick brown shell like a shore crab's with a canvas coat over it, stands behind a plank on two trestles and weighs one old breastplate on a steelyard, reading the weight; on the plank and under it a few stoppered jars and one odd armoured boot.",
  // Three things and time for one: it shuts.
  "page/chest-1": "An OYSTER as big as a cart, a real one, lying on its deep shell on the bare ground, its flat upper shell raised wide open like a lid and seen from the side and a little from above. The outside is rough grey-brown layers with weed on them, the inside smooth and pale like milk with one dark scar. On its thick wet grey flesh with a dark frilled edge lie three small things that people have lost, well apart from each other: a knotted cloth bundle, a leather purse, a little iron box. It is alive and is about to shut. No pearl, no person.",
  "relic/wedge": "A HURDLE: one panel of the kind that sheep are penned with, as high as a man's chest, woven of split hazel rods in and out of six upright stakes, the two outer stakes longer and pointed below. Two rods are broken in the middle, where something has struck it. Seen straight from the front, by itself.",
  "page/rest-1": "Dame Gunnora Tull has lain down for the night in the open wood, on her side on the bare ground, like a cow in a field, in her shell, her crusher claw under her head for a pillow, her eyes shut, her travelling bag beside her. No tent and no blanket; a small fire of a few sticks, as on the road's own sign for a rest, burns low beside her. A big hedge snail as long as her arm has stopped beside her feet. One tree stands behind her.",
  "page/lost": "A shell lies on its side, ultramarine with ochre edges, split and broken open at the breast, the huge crusher claw torn off and lying a little way off; there is nobody in it. Two sexton beetles as big as dogs, black with ochre bands, true beetles, have begun to dig the ground away under one end of it, as they do with whatever is dead. Nobody else. No blood.",
};
/** What lies beside the key picture where the old picture would mislead. */
const BESIDE = { "page/chest-1": [], "page/shop-1": ["../book/person/lugg.png", "../in/person/pask.png", "../book/hero/idle.png"] };
/** Where the old pictures left room for words there is none now. */
const noRoom = (p) => p.replace(/[^.]*\b(?:third|thirds|half|quarter) of the picture\b[^.]*\./g, " ").replace(/[^.]*words will stand there\./g, " ");
/** Where on the screen it stands, and that it is cut out. */
const place = (k) => ({
  figure: "It is a figure of a fight in a game: it stands on a field of gold, deep blue or near black, about 450 px high on the screen, cut out, on full transparency.",
  thing: "It is the picture of a thing a player owns: 40 px wide in the bar at the head of the page, 300 px on a page of its own, cut out, on full transparency.",
  card: "It is the picture on a playing card: 180 px wide in the hand, 420 px when it is offered, cut out, on full transparency.",
  scene: /^event\//.test(k) ? "It stands beside a few words, in a frame 470 px wide and 810 high, cut out, on full transparency; gold is laid behind it." : "It stands on a page of the game in a frame of its own, cut out, on full transparency; gold, deep blue or near black is laid behind it.",
})[kindOf(k)];
const ground = (k) => (/^ground\//.test(k) ? ` ${M.ground}` : /^(page|scene|event)\//.test(k) ? ` ${M.field}` : "");
/** Who is in it, by the old references: she, soft or hard; Loy. */
const sheIn = (k) => k.startsWith("hero/") || /idle|soft-a/.test(JSON.stringify(OLD.get(k)?.refs ?? [])) || OLD.get(k)?.prompt.includes("Gunnora") === true;
const loyIn = (k) => /loy/.test(k) || /person\/loy/.test(JSON.stringify(OLD.get(k)?.refs ?? []));

/** `as`: the old picture that is the model where it has another name. */
function over(k, { as = k, more = "" } = {}) {
  const old = OLD.get(as);
  if (old === undefined) throw new Error(`no such picture: ${as}`);
  const kind = kindOf(k), soft = isSoft(k) || k === "hero/out" || old.prompt.includes(PALE), she = sheIn(as), loy = loyIn(k);
  const card = k.startsWith("card/"), piece = k === "card/grit_in" || k === "page/lost" || old.prompt.includes("The woman herself is not in the picture");
  // hero/out has both of her: the finished shell and the unfinished woman.
  const face = !she ? "" : piece ? "Every blue thing in the picture is a piece of that woman's shell, ultramarine with ochre edges, as on her own sheet. The woman herself is not in the picture: no face, no figure." : card ? `If her face is to be seen at all, it is the one on the picture of her standing in her shell and no other. ${FACE.split("line for line: ")[1].replace(/^./, (c) => `She is ${c}`)}` : FACE;
  const who = [face, she && !isSoft(k) && !soft && !card && !piece ? SHELL : "", card && she && !piece && !soft ? "Whatever is seen of her shell is ultramarine with ochre edges, the great claw on her right arm, the small slender one on her left." : "", soft ? BARE : "", loy ? LOYS : ""].join(" ");
  const again = painted.has(as);
  const model = again ? [`../in/${as}.png`] : (old.refs ?? []).map((r) => r.replace("../in/", "../book/").replace("hero/soft-a", "hero/soft"));
  const sheets = [...(she ? [...(k === "hero/idle" ? [] : ["../book/hero/idle.png"])] : []), ...(loy && !k.startsWith("person/") ? ["../book/person/loy-head.png"] : [])].filter((r) => !model.includes(r));
  const refs = [...new Set([SAMPLE, ...(BESIDE[k] ?? [...model, ...sheets])])];
  const what = ANEW[k] ?? (SHAPE(k) === null ? (x) => x : noRoom)(again ? (isSoft(k) ? "" : k === "hero/out" ? OUT : matter(old.prompt)) : old.prompt.replace(PALE, "").replace(BEAST, BEAST).replace(said(PLATE), "Every beast in it is the real animal, very large, with no human expression.").replace(CUT, "").replace(END, ""));
  const lead = again && SHAPE(k) !== null && !(k in ANEW) ? "The SECOND reference picture shows who and what is meant, in another manner and another format: compose it new for this one." : /^ground\//.test(k) ? "The SECOND reference picture shows the place that is meant, in another manner and another format: make it again from the beginning, the same things in it, as this book would paint it." : again && !(k in ANEW) ? "Make the SECOND reference picture again from the beginning in the manner of the first: the same figures in the same pose, seen from the same side, with the same proportions and the same parts in the same places, " + (/^(foe|hero|cast)\//.test(k) ? "with an empty margin of a sixteenth of the sheet left on all four sides, also where the reference picture touches its edge or is cut by it: there the missing tip is drawn whole." : "filling the sheet the same way.") : "";
  const seen = sheets.length > 0 ? " The other reference pictures show the same person as this book draws them." : "";
  return { out: `../book/${k}.png`, size: /^ground\//.test(k) ? "2172x724" : (SHAPE(k)?.size ?? old.size), transparent: true, refs,
    prompt: `${M.key} ${place(k)} ${frame(k)} ${lead}${seen} What it is: ${what} ${who}${ground(k)} ${more} ${M.care}${kind === "card" ? ` ${END}` : ""}`.replace(/\s+/g, " ").trim() };
}

const rest = (...ids) => ids.map((i) => `foe/${i}`);
/** The cards a first run sees soonest are asked for first: the starters, the commons, then by rarity; in two lists that can run side by side. */
const RANK = JSON.parse(readFileSync(here("./card-order.json"), "utf8"));
const cards = (first) => { const all = [...OLD.keys()].filter((k) => k.startsWith("card/")).sort((a, b) => (RANK.indexOf(a.slice(5)) + 1 || 999) - (RANK.indexOf(b.slice(5)) + 1 || 999)); return first ? all.slice(0, 50) : all.slice(50); };
const LISTS = {
  // What the first fights need, whole: her, the shell behind her, Hanger wood and who lives in it.
  101: ["hero/idle", "hero/crush", "hero/jab", "hero/guard", "hero/hurt", ["hero/soft", { as: "hero/soft-a" }], "hero/soft-jab", "hero/soft-hurt", "hero/out", "hero/soft-out", "cast/stand", "cast/fallen"],
  // Who lives in Hanger wood, before the cards: every first run looks at these, and a pale drawing with thin legs is lost on the green.
  115: [...rest("watchman/rest", "ked/rest", "squire/rest", "pismire/rest", "trapjaw/rest", "bombardier/rest", "grub/rest", "slater/rest", "snail-hunter/rest", "corpse-carrier", "sexton", "sexton-hen/rest", "antlion/rest", "stag", "wallfish/rest", "hornet/rest", "annis/rest")],
  // The nine grounds of Acts 1 and 2, as friezes.
  112: ["ground/hanger-wood", "ground/hollow-beech", "ground/chalk-hole", "ground/sand-pit", "ground/fallen-oak", "ground/hasp-street", "ground/hasp-stair", "ground/hasp-kitchen", "ground/hasp-front"],
  // What they strike with and what the blow leaves: the poses pins cannot give.
  102: rest("watchman/charge", "watchman/back", "trapjaw/shut", "trapjaw/sting", "corpse-carrier/stab", "corpse-carrier/half", "corpse-carrier/bare", "bombardier/spray", "sexton/bite", "sexton/lift", "pismire/bite", "snail-hunter/reach", "squire/dressed", "squire/down", "antlion/snap", "slater/whole", "slater/bare",
    "stag/throw", "stag/land", "stag/dead", "wallfish/dart", "wallfish/shut", "hornet/sting", "hornet/carries", "hornet/dead", "annis/windup", "annis/crush", "annis/done"),
  103: [
    ...rest("victuallers-man", "victuallers-man-2", "victuallers-man-3", "blackbeetle", "blackbeetle-headless", "sabre-wasp", "chinch", "chinch-full", "dubber", "spitter", "long-legs", "chucker-out", "chucker-out-2", "earwig", "earwig-bare", "earwig-young", "thumb-splitter", "queue-1", "queue-2", "queue-3", "queue-4", "death-watch", "number-nine", "number-nine-shut", "robber", "victualler")],
  104: ["ground/king-stairs", "ground/king-back", "ground/king-door", "person/loy",
    ...rest("vinegaroon", "seam-louse", "courser", "doorhead", "doorhead-open", "master-gunner", "barber-surgeon", "taster", "headsman", "petitioner", "sir-aubrey", "bet-hannaway", "kings-leg", "kings-tongue", "dowager-1", "dowager-2", "king-at-nineteen", "loy-kings-shell", "loy-hers", "loy-running", "loy-sitting", "loy-walks", "loy-gauntlet")],
  105: cards(true),
  109: cards(false),
  // What was changed because nobody could say why it was there: the stall, the chest that is an oyster, the hurdle she begins with.
  117: ["page/chest-1", "relic/wedge", "person/lugg", "page/shop-1"],
  106: [...OLD.keys()].filter((k) => /^(page|person)\//.test(k) && !["person/loy", "page/title", "page/map-1", "page/chest-1", "page/shop-1", "person/lugg"].includes(k)),
  // 107, the stops where nobody fights, is written in scenes.mjs.
  108: [...OLD.keys()].filter((k) => /^(relic|jar)\//.test(k) && k !== "relic/wedge"),
};
let all = 0;
/** What the first lists (110.mjs, scenes.mjs) ask for already is not asked for twice. */
const ASKED = new Set([110, 111, 113, 114].flatMap((n) => JSON.parse(readFileSync(here(`./${n}.json`), "utf8")).map((e) => e.out.slice("../book/".length, -4))));
for (const [n, keys] of Object.entries(LISTS)) {
  const l = keys.filter((k) => !ASKED.has(typeof k === "string" ? k : k[0]) || (n === "112" && k === "ground/hanger-wood")).map((k) => (typeof k === "string" ? over(k) : over(k[0], k[1])));
  writeFileSync(here(`./${n}.json`), `${JSON.stringify(l, null, 1)}\n`);
  all += l.length;
  console.log(`${n}: ${l.length} pictures, ${l.filter((e) => e.refs[0].startsWith("../in/")).length} made over`);
}
console.log(`${all} in all`);
