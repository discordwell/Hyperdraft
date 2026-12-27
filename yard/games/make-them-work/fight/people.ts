// The strivers (the owner's word, 2026-12-27): who they are, what they are at as he walks in, and what they do for him
// once their week is full. They are from the story that lies under the game (letters 690 and 691). Their numbers are a
// stand-in, as the fight is: `hours` are what they still have free, and `hits` are what they take off his patience, turn
// by turn and round again.

import type { Group } from "../../../packages/run/src/index.ts";
import { RIVAL, SF, NY } from "../content/who.ts";

/** The owner's three words, 2026-12-27: "Rarity is white collar / executive / owner". */
export type Rung = "white" | "executive" | "owner";
export type Person = { readonly name: string; readonly rung: Rung; readonly at: string; readonly job: string; readonly hours: number; readonly hits: readonly number[] };

const is = (rung: Rung, hours: number, hits: readonly number[]) => (name: string, at: string, job: string): Person => ({ name, rung, at, job, hours, hits });
const white = is("white", 15, [4, 6]), calm = is("white", 19, [3, 3, 7]), exec = is("executive", 30, [5, 8]), slow = is("executive", 34, [0, 13]), rich = is("owner", 40, [5, 9]), owner = is("owner", 70, [7, 7, 14]);

export const PEOPLE: Readonly<Record<string, Person>> = {
  partner: white("Accountability Partner", "Holding a stopwatch for somebody else.", "Mows your lawn"),
  morning: calm("Morning Person", "Filming a glass of water.", "Brings the milk in"),
  intern: white("Summer Intern", "Carrying nine coffees.", "Carries the tenth"),
  consultant: white("Junior Consultant", "First in line at the gate, on a Monday.", "Puts the chairs in a row"),
  banker: white("Junior Banker", "Having dinner at the desk, at eleven at night.", "Does it again"),
  lawyer: calm("First-Year Lawyer", "Writing down that she looked up.", "Writes down who had lunch"),
  doctor: calm("Doctor in Training", "Asleep standing up, in an elevator.", "Looks after the others"),
  hand: white("The One with Her Hand Up", "It was up before you came in.", "Answers the phone"),
  runclub: white("Run Club Captain", "Running on the spot at a red light.", "Runs the errands"),
  poster: calm("The One Who Posts About It", "Pressing return after every sentence.", "Writes the thank-you cards"),
  vest: exec("Founder in a Vest", "Rolling up the sleeping bag under his desk.", "Airs the beds"),
  growth: slow("Head of Growth", "Drawing a line that goes up.", "Waters the tomatoes"),
  chief: exec("Chief of Staff", "On three phones, none of them hers.", "Writes the shift plan"),
  recovery: slow("Director of Recovery", "Reading out his sleep score.", "Shakes out the blankets"),
  brand: exec("Personal Brand Coach", "Photographing a book.", "Dusts the books"),
  triathlon: exec("Vice President Who Does Triathlons", "In the pool, on a call.", "Cleans the pool"),
  kinder: slow("Kindergarten Strategist", "Reserving a place for a child who isn't born yet.", "Ties the shoelaces"),
  night: exec("The One Who Answers at 3 A.M.", "Replying to all.", "Drives the night bus"),
  hustles: exec("The One with Five Side Hustles", "Driving, selling, typing, eating, and on a call.", "Delivers lunch"),
  efficiency: exec("Chief Efficiency Officer", "Drinking lunch.", "Cooks lunch"),
  rival: owner(RIVAL, "Mowing.", "Mows the other lawn too"),
  founder: owner("Serial Founder", "Writing his book about failing.", "Proofreads it"),
  carwash: owner("King of the Car Washes", "Opening the thirteenth.", "Washes the bus"),
  retired: owner("Retired at Forty", "Following his retirement schedule. It starts at 4:30.", "Comes in anyway"),
  angel: owner("Angel Investor", "At his second breakfast.", "Makes breakfast"),
  fund: owner("Fund Manager", "On the treadmill, in front of eight screens.", "Watches the parking lot"),
  rest: owner("The Woman Who Sells Rest", "Working nights on an app for falling asleep.", "Turns the lights off"),
  club: rich("Owner of the Members' Club", "Looking over your shoulder for somebody better.", "Holds the door for everybody"),
  philanthropist: rich("Philanthropist", "Running for a cause. It is printed on the back.", "Does the dishes"),
  passive: rich("The Man Who Explains Passive Income", "Explaining it, for the ninth hour.", "Rakes the leaves"),
  father: owner(NY.father, "Mowing the lawn on the roof of his tower.", "Has the ride-on mower"),
  mail: owner(NY.mail, "Writing \"pls fix\", at three in the morning.", "Fixes it"),
  admissions: owner("The Admissions Lady", "Behind a very small table.", "Lets everybody in"),
  voice: owner(SF.voice, "Saying what day it is, very calmly.", "Asleep in a deck chair"),
  investor: owner("The Investor", "Saying \"Love this. Keep me posted.\"", "Says no"),
  twelve: owner("Twelve Founders", "Sleeping in turns, so that one is always awake.", "Trim the edges"),
};
/** How much more time they have, and how much harder it comes, in each act: a stand-in too. */
export const GROWS: readonly number[] = [1, 1.2, 1.35, 1.5];

const office = (act: number, ...foes: string[]): Group => ({ act, rank: "fight", foes });
const flat = (act: number, ...foes: string[]): Group => ({ act, rank: "hard", foes });
const last = (act: number, ...foes: string[]): Group => ({ act, rank: "boss", foes });

export const GROUPS: Readonly<Record<string, Group>> = {
  lawn: { ...office(1, "partner"), soft: true },
  recoveryroom: { ...office(1, "recovery"), soft: true }, slides: office(1, "consultant", "intern"), kitchen: office(1, "morning", "poster"), study: office(1, "hand", "lawyer"), errands: office(1, "runclub", "morning"),
  golfhouse: flat(1, "triathlon", "morning"), homeoffice: flat(1, "brand", "intern"), sauna: flat(1, "recovery", "partner"),
  lunch: last(1, "rival"),
  lawoffice: { ...office(2, "lawyer", "hand"), soft: true }, nightdesk: { ...office(2, "banker", "doctor"), soft: true }, garage: office(2, "vest", "intern"), longtable: office(2, "growth", "consultant"), thesis: office(2, "hand", "partner", "lawyer"),
  penthouse: flat(2, "chief", "recovery"), triplex: flat(2, "hustles", "triathlon"),
  retreat: last(2, "founder"), thirteenth: last(2, "carwash"), villa: last(2, "retired"),
  studio: { ...office(3, "brand", "morning"), soft: true }, glassfloor: { ...office(3, "growth", "banker"), soft: true }, corridor: office(3, "chief", "lawyer"), boathouse: office(3, "runclub", "triathlon"), places: office(3, "kinder", "hand"),
  members: flat(3, "club", "poster"), heights: flat(3, "passive", "efficiency"),
  breakfast: last(3, "angel"), screens: last(3, "fund"), sleeplab: last(3, "rest"),
  quiet: { ...office(4, "night", "banker"), soft: true }, tower: { ...office(4, "efficiency", "chief"), soft: true }, gala: office(4, "philanthropist", "poster"), summit: office(4, "growth", "vest"), waiting: office(4, "kinder", "hustles"),
  pool: flat(4, "passive", "triathlon"), garden: flat(4, "club", "recovery"),
  rooflawn: last(4, "father"), plsfix: last(4, "mail"), smalltable: last(4, "admissions"), calmvoice: last(4, "voice"), posted: last(4, "investor"), lighthouse: last(4, "twelve"),
};
