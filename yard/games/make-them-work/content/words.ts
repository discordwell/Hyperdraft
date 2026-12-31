// Every word of this world that a player reads: the names, what the pages say, and how each verb of the run is said. A
// card's text and a piece of clothing's are made from their verbs, so a number is written once, where the rules read it.

import type { Artifact, Hands } from "../../../packages/run/src/index.ts";
import { runVerbs, tongue, verb } from "../../../packages/run/src/index.ts";
import type { Work } from "../fight/cards.ts";
import { FIGHT_VERBS } from "../fight/cards.ts";
import { ALL, PERSONS, whoOf } from "../fight/joins.ts";
import { PEOPLE } from "../fight/people.ts";
import type { GearHands, Slot } from "./gear.ts";
import { GEAR, gearVerb } from "./gear.ts";
import type { MeetHands } from "./meet.ts";
import { MEET_VERBS } from "./meet.ts";
import { HERO, PARTNER, RIVAL } from "./who.ts";

const RUN_VERBS = runVerbs({
  gold: (n) => `Get $${n}`, pay: (n) => `Pay $${n}`, heal: (n) => `Get ${n} patience back`, mend: (p) => `Get ${p}% of your patience back`, hurt: (n) => `Lose ${n} patience`,
  healthMax: (n) => `Get ${n} patience, and ${n} more at the most`,
  card: (name, n, up) => `Get ${n === 1 ? "" : `${n} `}${name}${up ? "+" : ""}`,
  remove: (n) => (n === 1 ? "Cross a line off your list" : `Cross ${n} lines off your list`), upgrade: (n) => (n === 1 ? "Underline a line of your list: that card gets better" : `Underline ${n} lines of your list: those cards get better`),
  copy: (n) => (n === 1 ? "Write a line of your list a second time" : `Write ${n} lines of your list a second time`), change: (n) => `Turn ${n === 1 ? "a line" : `${n} lines`} of your list into another one, drawn by lot`, next: () => `${PARTNER} fights your next fight beside you`,
  price: (p) => `Everything at a closing-down sale costs ${-p}% less`, rests: (p) => `Lying down gives ${p}% more patience`,
}, { gold: 0.25, healthMax: 1.4, low: { under: 0.4, times: 1.6 }, remove: 6, upgrade: 7, copy: 6, change: 7, next: { bus: 9 }, price: 15, rests: 10 });

/** What a piece bends for the fight: a number of `book.numbers.rules` that the fight reads (fight/door.ts). */
const bends = (rule: string, says: (n: number) => string, each: number) => verb<{ readonly n: number }>({ rule: (r, p) => void (r[rule] = (r[rule] ?? 0) + p.n), words: (p) => says(p.n), worth: (p) => p.n * each });

/** What an evening leaves, and a morning would take. */
const KEEPS = { energy: "Energy you do not use is there tomorrow", cards: "Cards you do not play stay in your hand, ten at the most", shrugs: "Shrugs you do not need are there tomorrow" } as const;
const GEAR_VERBS = {
  piece: gearVerb,
  louder: bends("louder", (n) => `Your cards hand over ${n} more hours`, 6),
  thicker: bends("thicker", (n) => `Your cards shrug off ${n} more`, 6),
  ready: bends("ready", (n) => `Begin each fight shrugging off ${n}`, 2),
  early: bends("early", (n) => `Draw ${n} more ${n === 1 ? "card" : "cards"} on the first day of a fight`, 6),
  cooler: bends("cans", (n) => `On the first day of a fight everybody has ${n === 1 ? "one more can" : `${n} more cans`}`, 16),
  welcome: bends("welcome", (n) => `Whoever signs first each day brings ${n === 1 ? "a can" : `${n} cans`}`, 18),
  empty: bends("empty", (n) => `Whenever your hand is empty, you draw ${n === 1 ? "a card" : `${n} cards`}`, 24),
  opens: bends("opens", (n) => `Whoever in your row works first each day works ${n === 1 ? "twice" : `${n + 1} times`}`, 24),
  mail: bends("mail", (n) => `As a fight begins, ${n} emails have come in already`, 2),
  tees: bends("tees", () => "Whoever starts a fight outdoes whoever sits before them", 20),
  carries: bends("carries", (n) => `The first ${n === 1 ? "one" : `${n}`} you relocate each day costs nothing`, 20),
  keeps: verb<{ readonly what: keyof typeof KEEPS }>({ rule: (r, p) => void (r[`keeps-${p.what}`] = 1), words: (p) => KEEPS[p.what], worth: () => 24 }),
  comfy: bends("comfy", (n) => `${HERO}'s own work costs him ${n} patience less for each step he is on`, 20),
};
/** What is said over a closing-down sale, by its act: until yesterday he held that sign. The later ones say nothing. */
export const SALES: readonly string[] = ["Somebody else holds the sign today.", "It opened yesterday."];
/** A name for two verbs is one verb lost: the gloves' cans took the crate's, and whoever played the crate had a page that threw (2026-12-27). */
type Twice = (keyof typeof RUN_VERBS & keyof typeof FIGHT_VERBS) | ((keyof typeof RUN_VERBS | keyof typeof FIGHT_VERBS) & keyof typeof GEAR_VERBS) | ((keyof typeof RUN_VERBS | keyof typeof FIGHT_VERBS | keyof typeof GEAR_VERBS) & keyof typeof MEET_VERBS);
export const VERBS: [Twice] extends [never] ? typeof RUN_VERBS & typeof FIGHT_VERBS & typeof GEAR_VERBS & typeof MEET_VERBS : Twice = { ...RUN_VERBS, ...FIGHT_VERBS, ...GEAR_VERBS, ...MEET_VERBS };

export const NAMES: Readonly<Record<string, string>> = {
  // The first four are the owner's story's, 2026-12-27 (letter 699): lines from THIS WEEKEND, the list on his fridge.
  lawn: "The Lawn", gutters: "The Gutters", garage: "The Garage", drawer: "The Drawer Nobody Opens", duck: "Shrug", you: "Mine Too", promotion: "Promotion",
  agency: "Unpaid Internship", offer: "Job Offer", hotdesk: "Hot Desk", swap: "Job Swap", package: "Relocation Package", allhands: "All Hands", firstday: "First Day", welcome: "Welcome Pack",
  nightshift: "Crate of Cans", quick: "One More Thing", noclocks: "Vending Machine", alarm: "Alarm, 4:55", everyone: "Everybody, Now",
  fasttrack: "Fast Track", titles: "Titles for All", month: "Employee of the Month", demotion: "Demotion", sametitle: "Same Title",
  team: "Healthy Competition", meeting: "Stand-Up", openplan: "Open Plan", gossip: "Humblebrag", carpool: "Up at Five",
  copier: "Reply All", ooo: "Out of Office", everybody: "Cc Everybody", conference: "Quick Call", archive: "4,000 Unread", readout: "Per My Last Email",
  hedge: "The Hedge", recycling: "The Recycling", sowhat: "So What", sleepin: "Sleep In", referral: "Referral Bonus",
  headcount: "Headcount", wedding: "Somebody's Wedding", friends: "Bring a Friend", letgo: "Let Him Go", party: "Block Party",
  treadmill: "The Treadmill", sleepwalk: "Sleepwalking", snooze: "Snooze", dayoff: "A Day Off", openbar: "Open Bar",
  attic: "The Attic", bookcase: "The Bookcase", passwords: "The Passwords", overqualified: "Overqualified", cake: "Birthday Cake", options: "Stock Options",
  groupchat: "The Group Chat", parking: "The Parking Space", olympics: "Team Olympics", seating: "The Seating Plan", trophy: "Trophy Shelf",
  urgent: "URGENT", voicemail: "Forty Voicemails", unsubscribe: "Unsubscribe", thread: "The Long Thread", inboxzero: "Inbox Zero", receipts: "Read Receipts",
  corner: "Corner Office", nepotism: "Nepotism", chairs: "Folding Chairs", exit: "Exit Interview", redeye: "The Red-Eye", hold: "Please Hold", returns: "Return to Sender", micro: "Micromanager", tomorrow: "Same Time Tomorrow", parachute: "Golden Parachute", fomo: "FOMO",
  visor: "Golf Visor", helmet: "Old Bike Helmet", beret: "Red Beret", fleece: "Fleece Vest", robe: "Bathrobe", jacket: "Work Jacket", chinos: "Pressed Chinos", track: "Track Pants", overalls: "Overalls",
  boat: "Boat Shoes", runners: "Running Shoes", boots: "Rubber Boots", golf: "One Golf Glove", driving: "Driving Gloves", work: "Work Gloves", dish: "Dish Gloves",
  dark: "Deep Pockets", mitts: "Fingerless Gloves", coat: "Green Coat", laced: "Laced Boots", flatcap: "Flat Cap",
  accounts: "Somebody from Accounts", mirror: "The Mirrored Elevator", movers: "Forty Boxes", clipboard: "The Girl with the Clipboard", voice: "Six Lunches",
  pitch: "Stuck with a Founder", leaving: "Somebody's Last Day", alarms: "The Night Shift", retired: "Retired at Forty", sleep: "An App for Sleeping", bet: "The Bet", club: "Have You Two Met?",
  shuttle: "The Company Shuttle", wrongbus: "The Wrong Bus", dayshift: "The Day Shift", seat: "A Free Seat", better: "A Better Offer", outfit: "Nice Outfit", gymbag: "The Gym Bag", interns: "Thirty Interns", race: "The Race", shoulder: "Asleep on Your Shoulder",
  studio: "A Studio", parkedcar: "The Parked Car", atwork: "At Work",
  open: "OPEN", tuesday: "Back on Tuesday", daysix: "Day Six", departments: "Two Departments", tennis: "Tennis Balls", cemetery: "The Small Cemetery", rules: "The Rules of This Elevator", cubes: "Iron Cubes", right: "Absolutely Right",
  chairlift: "The Chairlift", soda: "With Cream in It", flag: "The Orange Flag", committee: "The Committee", barbecue: "Which Side Are You On?", doughnuts: "Twelve Doughnuts",
  incline: "An Elevator Up a Hill", cookies: "Three Thousand Cookies", chair: "The Kitchen Chair", microphones: "Two Microphones", pedals: "The Bar with Pedals", brisket: "The Line for the Brisket",
  nearhere: "School Near Here", engineers: "Eleven Engineers", rowers: "The Wrong Boat", members: "Members Only", strangers: "A Stranger's Car", staffcards: "Your Staff Cards",
};
/** The places on him, as the pages say them. */
export const SLOT_NAMES: Readonly<Record<Slot, string>> = { head: "Head", torso: "Torso", pants: "Pants", feet: "Feet", gloves: "Gloves" };
/** The building a fight is in. */
export const GROUP_NAMES: Readonly<Record<string, string>> = {
  lawn: "Two Lawns", recoveryroom: "The Recovery Room", smoothie: "The House with the Blender", slides: "Consulting, Second Floor", kitchen: "The Office Kitchen", study: "The Study Room", errands: "The Run Club's Office", golfhouse: "The House on the Golf Course", homeoffice: "The House with the Home Office", sauna: "The House with the Sauna", phones: "The House with the Three Phones", boxes: "The House with the Moving Boxes", lunch: "Lunch with Dad",
  lawoffice: "The Law Office", nightdesk: "The Night Desk", nightward: "The Night Shift", mill: "The Old Steel Mill", slopehouse: "The House at the Top of the Steps", farewell: "The Farewell Party", lab: "The Laboratory", liftlot: "The Parking Lot at the Lift", porch: "The Front Door", cartbarn: "The Golf Cart Garage", garage: "The Garage", longtable: "The Long Table", thesis: "The Doctorate Office", penthouse: "The Penthouse", triplex: "The Triplex", retreat: "The Writing Retreat", thirteenth: "The Thirteenth Car Wash", villa: "The Retirement Villa",
  studio: "The Podcast Studio", glassfloor: "The Glass Floor", corridor: "The Corridor", boathouse: "The Boathouse", places: "The Kindergarten Office", members: "The Members' Club", heights: "Marina Heights", breakfast: "Second Breakfast", questions: "Nine Hundred Questions", market: "The Trading Floor", embassy: "The Embassy", coworking: "The Coworking Space", briefing: "The Briefing Room", screens: "Eight Screens", sleeplab: "The Sleep Lab", offchart: "Off the Chart", longlist: "The Long List", onebridge: "The Bridge", cubes: "Sold at a Loss", roundhouse: "The House Around the House", greenhouse: "The Greenhouse", bigtree: "The Tree",
  foodtruck: "The Food Truck", lecture: "The Lecture Hall", redphone: "The Red Telephone", stairs: "The Office on the Stairs",
  scaffold: "The Tower", waitinglist: "The Waiting List", overnight: "Pls Fix", interview: "The Very Small Table", roofgarden: "The Garden on the Roof", fatherslawn: "The Lawn on the Roof", finishline: "The Charity Run", wineladder: "The Apartment with the Wine", standing: "The Standing Desks", gym: "The House with the Gym", helpline: "The Help Line", plunge: "The Cold Plunge", winewall: "The Apartment with the Wine",
  openhouse: "Open House", copyshop: "The Copy Shop", rollcall: "Roll Call", powerplant: "The Power Station", theletter: "The Letter", twelvedays: "The Twelve Days", everyroom: "The Apartment With Somebody in Every Room", nightlight: "The House Where the Light Is Always On", lobby: "The Lobby on a Friday", launchpad: "The Launch Pad", weatherroom: "The Weather Room", graveyard: "The Graveyard of Good Ideas", twodoors: "Two Doors", finishedgame: "The House of the Man Who Finished the Board Game", keepposted: "Keep Me Posted", hundredzeros: "Hundred Zeros",
  quiet: "The Quiet Floor", tower: "The Tower", gala: "The Charity Run", summit: "The Summit", waiting: "The Waiting List", pool: "The Apartment with the Pool", garden: "The Garden on the Roof",
  rooflawn: "The Lawn on the Roof", plsfix: "Pls Fix", smalltable: "The Very Small Table", calmvoice: "The Calm Voice", posted: "Keep Me Posted", lighthouse: "The House Where the Light Is Always On",
};
/** The kinds of stop on the map, and what each holds. The two random encounters are the owner's words, 2026-12-29: the title "Elevator Pitch", "Or ride the bus", and under it "Random Encounter". */
export const STOPS = {
  fight: { name: "Office", says: "A fight." }, hard: { name: "Luxury apartment", says: "A harder fight, and always something to wear." },
  shop: { name: "Closing-down sale", says: "Cards for sale. For a price you can also cross one line off your list for good." }, rest: { name: "A bed", says: "Get patience back, or underline a line of your list, which makes that card better." },
  unknown: { name: "Elevator Pitch", says: "Random encounter" }, ride: { name: "Ride the Bus", says: "Random encounter" }, boss: { name: "The last building", says: "The boss of the city." },
} as const;
export const RESTS: Readonly<Record<string, string>> = { lie: "Lie down", feedback: "Go over your list", cross: "Cross a line off" };
/** What one of them does, where the kit's own words only say its name again. */
export const REST_SAYS: Readonly<Record<string, string>> = { cross: "That card never comes up again." };
/** The bed before the last building of all, where she comes home as he gets up. */
export const LAST_NIGHT = { says: `${PARTNER} comes home from her shift.`, rests: { lie: "Say good night" } as Readonly<Record<string, string>> } as const;

/** The map: its name, which way it runs, and the title of the page between two acts. */
export const WAY = { name: "The calendar", runs: "across", seam: "The night bus", home: "The night bus home" } as const;
/** What the bus means at a stop. */
export const BUS = `${PARTNER} drives it. She fights this one beside you.`;
/** What somebody posts who has just signed (the first five are the story's own lines, letter 692). */
const POSTS = [
  `Thrilled to announce that I'm mowing ${HERO}'s lawn.`, `Some personal news. I work for ${HERO} now.`, "He never told me what the goal was. That's leadership.",
  `I asked ${HERO} for feedback. He was asleep. Powerful.`, `${HERO} said 'sure'. I'm still processing that.`, "I'm humbled. I'm also covered in grass.", "Unpopular opinion: lawns. Agree?",
  "I used to have a plan. Now I have a mower.", "I said no to a promotion today. There wasn't one.", "Day one. I was here at five. Nobody else was.", "What a hedge taught me about teams. A thread.", "Nobody clapped. I clapped.", "I've never been this tired. I've never been this aligned.",
  `I reached out to ${HERO}. He reached for the blanket.`, "Hiring: somebody to hold the other end of the hose.", "My kids asked what I do. I said: the left side.", "Met my idol today. He was looking for his other sock.",
  "Feedback is a gift. Mine was \"huh\".", "We mowed. We failed. We mowed again.", "Woke up at three to get ahead of the grass.", `I wrote ${HERO} a thank-you note. He used it as a coaster.`,
  "I haven't had a day off since Tuesday. It's Wednesday.", "If you're not mowing at six, who is?", "Ask me about my edges.",
] as const;
/** Whoever sat at the top of an act has a post of their own. */
const TOPS: Readonly<Record<string, string>> = {
  onething: "Today I did the edge. Tomorrow I will do the edge.",
  cameback: "I have been let go. I have been hired back. I have been mowing.",
  rival: `Taking a step up. It is ${HERO}'s front step. I'm sweeping it.`,
  founder: "Big news: we're pivoting. To a lawn.",
  carwash: "Big announcement: I'm in lawns now. I don't own a single one.",
  retired: "I'm leaving retirement. It was too much work.",
  angel: "I'm stepping back to spend more time with somebody else's lawn.",
  fund: "I've put everything into grass. It grows every single day.",
  survey: "Quick poll: how do you feel about lawns? Good, or very good?",
};
/** Which line is said: each act has its own of them, so that none comes twice in a run, and begins at another in every run. */
export type Turn = { /** How often somebody has wanted to come along. */ readonly asked: number; readonly act: number; /** Which fight won in this act it is, from 0. */ readonly nth: number; /** A number of this run's. */ readonly run: number };
const lineOf = (lines: readonly string[], { act, nth, run }: Turn): string => ((own) => own[(run + nth) % own.length]!)(lines.filter((_, i) => i % 4 === act - 1));
/** `top`: whoever says it, where they sat at the top of the act. */
export const postOf = (at: Turn, top: string | undefined): string => (top === undefined ? undefined : TOPS[top]) ?? lineOf(POSTS, at);
/** What whoever sat at the top says after a won fight, where that is an owner, who does not come along: each has a reason of their own. */
const STAYS: Readonly<Record<string, string>> = {
  cameback: "Go without me. Something will happen on Friday.",
  onething: "Go without me. I'd have to do it all day.",
  rival: "Go without me. It's my turn on the mower.",
  founder: "Go without me. I'm about to start something. I'm always about to.",
  carwash: "Go without me. Tomorrow I open the fourteenth.",
  retired: "Go without me. I'm retired. Unless you need somebody. Do you need somebody?",
  angel: "Go without me. I'll have a small percentage of how it was.",
  survey: "Go without me. I still have eight hundred and ninety questions.",
  fund: "Go without me. I've put money on you getting there.",
  club: "Go without me. I'd have to introduce you to everybody.",
  passive: "I'd come along. But then I'd be doing something.",
  philanthropist: "Go without me. I'm giving a dinner for those who can't come.",
};
/** Two of them are met in two acts, and have something else to say then. */
const STAYS_AGAIN: Readonly<Record<string, string>> = { passive: "You again. That's twice this week. People will think I work.", philanthropist: "Go without me. They're naming tonight's dinner after me." };
export const ownerStays = (who: string, signed: readonly string[]): string => (signed.filter((x) => x === who).length > 1 ? STAYS_AGAIN[who] : undefined) ?? STAYS[who] ?? "Go without me. I own the building.";
/** What makes it hard to have them along all day, after "Costs you 2 patience a fight: ". */
const HARD_TO_BEAR: Readonly<Record<string, string>> = {
  intern: "says \"no worries\" about everything",
  banker: "answers emails out loud",
  consultant: "shakes your hand every morning, with a card in it",
  lawyer: "corrects your sentences",
  hustles: "has a course on whatever you are doing",
  morning: "is cheerful at five",
  recovery: "takes your pulse without asking",
  growth: "claps when you get off the bus",
  partner: "asks every evening what you did today",
  runclub: "runs beside the bus and waves",
  poster: "films you eating",
  triathlon: "does push‑ups at red lights",
  covers: "sits in your seat",
  interim: "says that all of this is only for now",
  doctor: "falls asleep on your shoulder, and snores",
  middleman: "takes a bite of everything he passes you",
  reception: "asks whether you have an appointment, on your own bus",
  door: "rings, although the door is open",
  dean: "gives you a grade",
  assistant: "asks who your assistant is",
  working: "takes a vote on where to sit",
  recruiter: "offers your seat to two people",
  copyowner: "says everything twice",
  headofno: "says no before you have asked",
  newsletter: "has signed you up",
  rocket: "counts backwards",
  department: "is sure that nobody else does this",
  otherdept: "is sure that nobody else does this",
  earlybird: "is back before you are awake, and tells you what you missed",
  review: "has a few comments",
  hand: "reads your own words back to you",
  vest: "wants everybody to say their name first, every morning",
  night: "bills you for the ride",
  chief: "has put your lunch in a calendar",
  efficiency: "times how long you tie your shoes",
  brand: "says that you could be a lifestyle",
  rival: `is ${RIVAL}`,
};
export const hardToBear = (who: string): string => HARD_TO_BEAR[who] ?? "";
/** What the first of them says who would come along. */
const ALONG = ["I could come along tomorrow. I'm up anyway.", "Where are we going next? I made a list.", "Can I come? I already told my followers.", "I'm free at five. In the morning. Every morning.",
  "I blocked the whole day for this. And the one after.", "What should I bring? I brought everything.", "Can I put this on my résumé?", "Is there a seat at the back? I've never sat at the back.",
  "I can sit. I took a course in it.", "Do I need shoes for this? I have four pairs with me.", "I'll be quiet. I'm very good at being quiet. Ask anybody.", "My mother says that I should get out more.", "I've put you down as a reference. Is that okay?", "Is it far? I could run there first.",
  "I don't sleep on buses. I don't sleep.", "What's the goal? No. Don't tell me.", "I told my wife it's a retreat.", "I've already made us matching fleeces.", "I'll drive. I'll also navigate.", "I'll take the middle. I work well in the middle."] as const;
/** None twice in a run: one page after another had the same line (a player at a desk, 2026-12-29). */
export const asksAlong = ({ asked }: Turn): string => ALONG[asked % ALONG.length]!;
/** What she says as he gets on for the first time, for he left the house in slippers; with shoes on there is nothing to say. */
export const FIRST_RIDE = `${PARTNER}, who drives: "You're in slippers."`;
/** The last ride, home: she is not at the wheel. One of those who signed is, and has waited for it. */
const HOME_RIDES = ["I asked for nights. Can I do tomorrow too?", "I learned to drive this on Thursday. I read the book twice.", "I've done this route nineteen times today. My best is thirty-one minutes."] as const;
/** Who drives this time, of those who may, and what they say. */
export const homeRide = <T,>(who: readonly T[], { run }: Turn): { readonly drives: T | undefined; readonly says: string } => ({ drives: who[run % Math.max(1, who.length)], says: HOME_RIDES[run % HOME_RIDES.length]! });
/** What she says on the later rides, by the act that is over. The last of them says that one more city is left. */
export const RIDES: Readonly<Record<number, string>> = { 2: `${PARTNER}, who drives: "That one had a mentor too?"`, 3: `${PARTNER}, who drives: "One more city. Then I'm going home."` };
/** What whoever owned the act says as he leaves it, act by act: there is always one more. */
export const MENTORS = ["You have to meet my mentor. I'll make an intro.", "My mentor has a mentor. I told him all about you.", "There is one mentor left. I got you six o'clock."] as const;
/**
 * The last page. The owner, 2026-12-27: "he's happy, watching reels in bed with his girlfriend, and the strivers are
 * mowing his lawn." The first page is the same room on a Saturday at seven in the morning, with one mower outside.
 */
export const ENDINGS = {
  won: { title: "Saturday, 11:40" },
  lost: { title: "\"Fine. I'll download the app.\"", says: "It is five in the morning, and he is up." },
} as const;
/** Under the last picture, which is the first one again: on that morning it was Bryce, and his own lawn (the owner, 2026-12-29). */
export const mowsNow = (boss: string, many: boolean): string => `${boss} ${many ? "are" : "is"} mowing your lawn.`;
/** What a won run came to: how many signed, and its biggest day, with what the cards had them do before the evening: no button had ever said 7,093 (a player on Hard, 2026-12-30). It says of when it is: another one had never seen more than 4,438 in the last act (the same day). The days of the fights stay in the fights, for the story takes one week. */
export const wonBy = (signed: number, hard: boolean, biggest: number): string => `You have won${hard ? " on Hard" : ""}. ${signed} of them signed.${biggest > 0 ? ` On the best day of the whole run they did ${biggest.toLocaleString("en-US")} hours of your work.` : ""}`;
/** How far a lost run came: which city, and how many had signed. */
export const farOf = (act: number, city: string, signed: number): string => `${HERO} ${act === 1 ? `never got out of ${city}` : `got as far as ${city}`}${signed === 0 ? "." : `, and ${signed === 1 ? "one of them" : `${signed} of them`} signed.`}`;
/** What stands over his list, on the paper itself: the owner's story, 2026-12-27 (letter 699). */
export const LIST = "THIS WEEKEND";
/** After a fight its noise has stopped, and "somebody holds a list of their own out of the window, draws the curtain and turns over" (letter 699). What it is for is said once in a run. */
export const QUIET = { title: "Another list", first: "One line of it goes on yours." } as const;
/** At a closing-down sale: two of three players had not known it until the button was gone (on Hard, 2026-12-30). */
export const ONE_LINE = "One line at each sale.";
/** A line picked off the list: the question, what comes of it, and the button. */
export const PICKS = {
  remove: { ask: "Which line do you cross off?", gone: "It is off your list for the rest of the run.", take: "Cross it off" },
  upgrade: { ask: "Which line do you underline?", gone: "That card is better for the rest of the run.", take: "Underline it" },
  copy: { ask: "Which line do you write twice?", gone: "One more like it on your list.", take: "Write it again" },
  change: { ask: "Which line do you give away?", gone: "Another one, drawn by lot, is written in its place.", take: "Give it away" },
};
/** How each kind of card is played. */
/** Where a card is let go, in words, by what the rules call it (fight/cards.ts `dropOn`); and what each says of itself. */
export const GOES = { foe: "one of them", mine: "one of yours", two: "two of yours", seat: "a seat", none: "your row" } as const;
export const KINDS: Readonly<Record<(typeof GOES)[keyof typeof GOES], string>> = { "one of them": "Let go on one of them.", "one of yours": "Let go on one of yours.", "two of yours": "Let go on one of yours, then on another.", "a seat": "Let go on a place in your row.", "your row": "Let go on your row." };
/** Money that comes or goes later, by the encounter it was agreed in: whose it is, for the bar over every page and the page after a fight. */
export const LATER: Readonly<Record<string, string>> = { daysix: "Something new every day", rules: "The rules of the elevator", accounts: "The spreadsheet", sleep: "The sleep app", shuttle: "The shuttle" };
export const laterSays = (n: number, left: number | undefined): string => (left === undefined ? `You get $${n} once the boss of this city has signed.` : n > 0 ? `You get $${n} after this fight.` : `You pay $${-n} after ${left === 1 ? "your next fight" : `each of your next ${left} fights`}.`);
/** Of somebody of his who is learning something, for the bar and beside the choice. */
export const awaySays = (left: number): string => `Back ${left === 1 ? "after your next fight" : `after ${left} more fights`}, and better at it.`;
/** On the page after the fight that somebody came back with. */
export const BACK = "is back, and better.";
/** The same for what came with it: a card, or lines of his list that got better. */
export const NEW = "is new on your list.", /** Which of them got better: "2 lines of your list" said not which (a player on Hard, 2026-12-30). */ betterNow = (names: readonly string[]): string => `${names.length < 2 ? (names[0] ?? "") : names.length > 4 ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more` : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`} got better.`;
/** Of a rest that would give him more than he has lost: "+8" of a bed was taken for all that a bed gives (a player by hand, 2026-12-29). */
export const onlyMissing = (n: number): string => (n === 0 ? "You have all of it." : `You are only missing ${n}.`);
/** Of somebody who would come along, by whether a chair of his is free. */
export const COMES = { list: "Goes onto your list.", back: "Comes back onto your list.", gone: "Off your list.", free: "Can come along, if you like.", full: "Can come along if one of yours goes home." } as const;
/** On the map, while the bus takes him to any street. */
export const ROAMS = "You are still on the bus. Get off wherever you like.";
/** Why a rest or a choice can't be taken, by the verb of it that can't be done now. */
export const SHUT: Readonly<Record<string, string>> = {
  pay: "You don't have the money.", hurt: "You don't have the patience for it.", heal: "You have all your patience.", mend: "You have all your patience.",
  remove: "You have no card to spare.", upgrade: "None of your cards gets better.", better: "None of your cards gets better.", piece: "You have it already.",
};
/** The owner's words for the rarities, 2026-12-27: "Rarity is white collar / executive / owner instead of common/uncommon/rare." The rules keep the kit's three. */
export const RARITIES: Readonly<Record<string, string>> = { starter: "From your fridge", common: "White collar", uncommon: "Executive", rare: "Owner" };
export const RARE = "How rare a card is: many are white collar, fewer are executive, and few are owner.";

export const words = tongue<Hands & Work & GearHands & MeetHands>({
  verbs: VERBS, cards: ALL, artifacts: GEAR as Readonly<Record<string, Artifact>>, names: { ...NAMES, ...Object.fromEntries(Object.keys(PERSONS).map((id) => [id, PEOPLE[whoOf(id)!]!.name])) },
  phrases: { when: { fightWon: () => "After each fight" }, rest: (says) => `In a bed you can also: ${says}`, unplayable: "It can't be played." },
  weigh: { often: { fightWon: 14 }, energy: 3, dead: 6, fit: 0.7, partners: 4, rest: 0.25 },
});
