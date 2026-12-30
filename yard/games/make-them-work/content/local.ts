// Random encounters that belong to one city, three for each of acts 2 and 3. What is true of the city is true (looked up 30 December 2026):
// the orange flags, the chairlifts and the sodas with cream in them of Salt Lake City; the doctorates, the border between two kinds of
// barbecue and the race with twelve doughnuts of Raleigh; the elevator up a hillside, the cookies at a wedding and the chair in a parking
// space of Pittsburgh; the podcasts, the bars with pedals and the line for the brisket of Austin; the low bridges, the rowers and those
// who went to school "near here" of Boston; the elevators for members, the strangers' cars and the first question anybody asks of Washington; the man in his
// parked car while the street is swept, somebody who is paid for sitting there, and the rat with its slice of pizza of New York.

import { pick } from "../../../packages/run/src/index.ts";
import { amid, inSentence } from "../fight/people.ts";
import { moreOf } from "./cities.ts";
import type { Run, Story } from "./story.ts";
import { notHis, pupils, somebody } from "./story.ts";

/** The offices he could go to next, but for the one with the night bus outside. */
const nextOffices = (s: Run): readonly string[] => ((at) => s.chart.stops.filter((x) => at?.next.includes(x.id) === true && x.kind === "fight" && moreOf(x)?.bus !== true).map((x) => x.id))(s.chart.stops.find((x) => x.id === s.path.at(-1)));
/** What $15 are worth on the way up a hill, stretch by stretch, and how likely it goes on up. */
const WORTH = [15, 30, 60, 120] as const, UP = 70;

export const LOCAL: Readonly<Record<string, Story>> = {
  // Salt Lake City.
  chairlift: {
    kind: "lift", city: "saltlake",
    tells: () => ({
      says: "You are on a chairlift. The man beside you has all his meetings up here, because nobody can leave.",
      options: [
        { id: "meet", word: "Sit through the meeting", price: [{ v: "hurt", n: 6 }], gain: [{ v: "any", rarity: "uncommon" }], then: "You are down for two follow-ups." },
        { id: "jump", word: "Jump", price: [], gain: [{ v: "chance", of: 65, win: [{ v: "find" }], lose: [{ v: "hurt", n: 12 }] }], then: "The snow is soft, and somebody has lost something in it.", lost: "The snow is not soft." },
      ],
      leave: "RIDE TO THE TOP",
    }),
  },
  soda: {
    kind: "lift", city: "saltlake",
    tells: () => ({
      says: "Everybody in the elevator has a soda as big as a bucket, with cream in it. It is seven in the morning.",
      options: [
        { id: "drink", word: "Have what they are having", price: [], gain: [{ v: "soon", rule: "cans", n: 1 }], then: "So that is how they do it." },
        { id: "tray", word: "Hold the tray for somebody", price: [{ v: "hurt", n: 4 }], gain: [{ v: "card", id: "nightshift", up: 1 }], then: "Nobody takes it back." },
      ],
    }),
  },
  flag: {
    kind: "ride", city: "saltlake",
    tells: () => ({
      says: "Here you carry an orange flag across the street, so that nobody runs you over. You hold it up, and four lanes stop.",
      options: [
        { id: "keep", word: "Take the flag along", price: [], gain: [{ v: "soon", rule: "ready", n: 14 }], then: "It works on people, too." },
        { id: "cross", word: "Walk everybody across", price: [{ v: "hurt", n: 5 }], gain: [{ v: "gold", n: 40 }], then: "You have held signs for years. This is the first one that anybody has stopped for." },
      ],
      leave: "GET ON THE BUS",
    }),
  },

  // Raleigh.
  committee: {
    kind: "lift", city: "raleigh",
    draws: (s, d) => ((of) => (of.length > 1 ? { who: pick(d, of) } : {}))(s.own.people === "cards" ? pupils(s) : []),
    tells: ({ who, full }) => ({
      says: "Three professors are in the elevator. They think that you are their two o'clock.",
      options: [
        { id: "defend", word: "Defend your list", price: [], gain: [{ v: "chance", of: 55, win: [{ v: "upgrade", n: 2 }], lose: [{ v: "hurt", n: 10 }] }], then: "You pass. They ask what it is good for, and you say that you don't know.", won: "You pass.", lost: "They would like to see you again in four years." },
        who !== undefined
          ? { id: "send", word: `Send in ${amid(who)}`, price: [{ v: "lends", who, fights: 2 }], gain: [], then: "Here a doctorate takes two fights. Everywhere else it takes six years." }
          : { id: "ask", word: "Ask them the first question", price: [], ...(full ? { gain: [{ v: "remove", n: 1 }] } : { gain: [{ v: "heal", n: 12 }] }), then: "None of them has the answer. They think about it for six floors." },
      ],
    }),
  },
  barbecue: {
    kind: "ride", city: "raleigh",
    draws: (s, d) => ((who) => ({ who, other: somebody(s, d, "", "white", [who]) }))(somebody(s, d, "")),
    tells: ({ who = "", other = "", full }) => ({
      says: "There are two kinds of barbecue here, and the border runs through the bus. Everybody wants to know which side you are on.",
      options: [
        { id: "vinegar", word: "The one with vinegar", price: [{ v: "hurt", n: 5 }], gain: [{ v: "signs", who }], then: `${inSentence(who)} hugs you.` },
        { id: "tomato", word: "The one with tomato in it", price: [{ v: "hurt", n: 5 }], gain: [{ v: "signs", who: other }], then: `${inSentence(other)} hugs you.` },
        ...(full ? [] : [{ id: "both", word: "Say that you like both", price: [], gain: [{ v: "heal", n: 14 }], then: "Nobody says another word to you until the last stop." } as const]),
      ],
    }),
  },
  doughnuts: {
    kind: "ride", city: "raleigh",
    tells: () => ({
      says: "The bus has to wait for a race. They run two and a half miles, eat twelve doughnuts, and run back.",
      options: [
        { id: "eat", word: "Do the middle part", price: [], gain: [{ v: "healthMax", n: 6 }], then: "Nobody asks whether you ran." },
        { id: "sign", word: "Hold the sign at the turn", price: [], gain: [{ v: "gold", n: 30 }], then: "It says TURN HERE. All of them do." },
      ],
      leave: "GET BACK ON",
    }),
  },

  // Pittsburgh.
  incline: {
    kind: "lift", city: "pittsburgh",
    tells({ times, full }) {
      const now = WORTH[times] ?? 0, next = WORTH[times + 1];
      if (times === 0)
        return {
          says: "The elevator here goes up the side of a hill. The man beside you says that his company looks exactly like this.",
          options: [
            { id: "in", word: `Put $${now} into it`, price: [{ v: "pay", n: now }], gain: [{ v: "chance", of: UP, win: [{ v: "paper", n: next! }], lose: [] }], then: "", lost: "It goes down again. He says that he should have mentioned that.", more: true },
            { id: "look", word: "Look out of the window", price: [], ...(full ? { gain: [{ v: "soon", rule: "early", n: 2 }], then: "You can see the next office from here. They can't see you." } : { gain: [{ v: "heal", n: 9 }], then: "You can see the whole town from here. Nobody else is looking." }) },
          ],
        };
      return {
        says: next === undefined ? `You are at the top, and your $${WORTH[0]} are worth $${now}.` : `You are ${times === 1 ? "a third" : "two thirds"} of the way up, and your $${WORTH[0]} are worth $${now}.`,
        options: next === undefined ? [] : [{ id: "in", word: "Stay in", price: [], gain: [{ v: "chance", of: UP, win: [{ v: "paper", n: next }], lose: [] }], then: "", lost: "It goes down again. He says that he should have mentioned that.", more: true }],
        leave: `GET OUT WITH $${now}`, leaves: [{ v: "gold", n: now }],
      };
    },
  },
  cookies: {
    kind: "lift", city: "pittsburgh",
    tells: ({ full }) => ({
      says: "There are three thousand cookies in the elevator. The wedding is on four.",
      options: [
        { id: "carry", word: "Help carry them in", price: [{ v: "hurt", n: 4 }], gain: [{ v: "card", id: "wedding", up: 1 }], then: "By the time all of them are on the table you are a cousin." },
        full
          ? { id: "try", word: "Try one of each", price: [], gain: [{ v: "healthMax", n: 5 }], then: "You were full already. That is not a reason here." }
          : { id: "try", word: "Try one of each", price: [], gain: [{ v: "heal", n: 16 }], then: "There are forty kinds. An aunt writes down what you say about hers." },
      ],
    }),
  },
  chair: {
    kind: "ride", city: "pittsburgh",
    when: (s) => nextOffices(s).length > 0,
    draws: (s, d) => ({ stop: pick(d, nextOffices(s)) }),
    tells: ({ stop = "", full }) => ({
      says: "Somebody has put a kitchen chair in the parking space, so the bus can't stop. Nobody here would dream of moving it.",
      options: [
        { id: "put", word: "Put one in front of an office", price: [], gain: [{ v: "shuts", stop }], then: "Nobody will dream of moving it." },
        { id: "sit", word: "Sit down on it", price: [], ...(full ? { gain: [{ v: "gold", n: 20 }], then: "Somebody gives you $20 for the space." } : { gain: [{ v: "heal", n: 13 }], then: "You sit there for ten minutes. The bus waits, and so does everybody behind it." }) },
      ],
    }),
  },

  // Austin.
  microphones: {
    kind: "lift", city: "austin",
    when: notHis("podcast"),
    draws: (s, d) => ({ who: somebody(s, d, "podcast") }),
    tells: ({ who = "", full }) => ({
      says: "There are two microphones in the elevator. He has been recording since you got in.",
      options: [
        { id: "guest", word: "Say something", price: [], gain: [{ v: "chance", of: 60, win: [{ v: "signs", who }], lose: [{ v: "hurt", n: 10 }] }], then: "He listens to it twice. Then he asks whether you have a job for him.", lost: "He says that the show was better before you came." },
        { id: "stop", word: "Press STOP", price: [], ...(full ? { gain: [{ v: "card", id: "sowhat", up: 1 }] } : { gain: [{ v: "heal", n: 12 }] }), then: "It is the most popular episode so far." },
      ],
    }),
  },
  pedals: {
    kind: "ride", city: "austin",
    tells: ({ full }) => ({
      says: "This bus is a bar, and it has pedals. Nobody is drinking. All of them are looking at their heart rates.",
      options: [
        { id: "pedal", word: "Pedal", price: [{ v: "hurt", n: 9 }], gain: [{ v: "card", id: "openbar" }], then: "They tell you your numbers. You did not ask for your numbers." },
        { id: "steer", word: "Steer", price: [], ...(full ? { gain: [{ v: "soon", rule: "early", n: 3 }] } : { gain: [{ v: "heal", n: 14 }] }), then: "It is the only seat without pedals." },
      ],
    }),
  },
  brisket: {
    kind: "ride", city: "austin",
    tells: () => ({
      says: "You get in line for the bus. It is the line for the brisket, and it has been here since five.",
      options: [
        { id: "hold", word: "Keep a place for somebody", price: [{ v: "hurt", n: 5 }], gain: [{ v: "gold", n: 45 }], then: "Standing there was your job. They have never seen anybody do it so well." },
        { id: "eat", word: "Wait until it is your turn", price: [{ v: "pay", n: 25 }], gain: [{ v: "healthMax", n: 10 }], then: "It was worth it. You will never tell anybody how long it took." },
      ],
      leave: "GET OUT OF LINE",
    }),
  },

  // Boston.
  nearhere: {
    kind: "lift", city: "boston",
    when: notHis("valedictorian"),
    draws: (s, d) => ({ who: somebody(s, d, "valedictorian") }),
    tells: ({ who = "", full }) => ({
      says: "She went to school near here. She is waiting for you to ask where.",
      options: [
        { id: "ask", word: "Ask", price: [{ v: "hurt", n: 6 }], gain: [{ v: "card", id: "overqualified" }], then: "It has a river, a bell and a library. She would rather not say the name." },
        ...(full ? [] : [{ id: "not", word: "Don't ask", price: [], gain: [{ v: "heal", n: 12 }], then: "She makes it to the fourth floor." } as const]),
        { id: "too", word: "Say that you did too", price: [], gain: [{ v: "chance", of: 50, win: [{ v: "signs", who }], lose: [{ v: "hurt", n: 9 }] }], then: "She would do anything for somebody from school.", lost: "She wants to sing the song with you." },
      ],
    }),
  },
  engineers: {
    kind: "ride", city: "boston",
    tells: () => ({
      says: "The bus is stuck under a low bridge. Eleven of the passengers are engineers, and each of them has a plan.",
      options: [
        { id: "wave", word: "Wave it back out", price: [], gain: [{ v: "gold", n: 30 }], then: "It takes a minute. They ask you to write it up." },
        { id: "listen", word: "Listen to all eleven", price: [{ v: "hurt", n: 7 }], gain: [{ v: "better", n: 3 }], then: "Three of the plans are good. None of them is about the bridge." },
      ],
    }),
  },
  rowers: {
    kind: "ride", city: "boston",
    draws: (s, d) => ({ who: somebody(s, d, "coach") }),
    tells: ({ who = "", full }) => ({
      says: "You have got on a boat by mistake. Eight people row it, and somebody small shouts at all nine of you.",
      options: [
        { id: "row", word: "Row", price: [{ v: "hurt", n: 8 }], gain: [{ v: "soon", rule: "energy", n: 1 }], then: "You are not good at it. You are very awake." },
        { id: "shout", word: "Take the megaphone", price: [{ v: "hurt", n: 5 }], gain: [{ v: "signs", who }], then: "You say \"sure\". It is their best time this year." },
        ...(full ? [] : [{ id: "lie", word: "Lie down in it", price: [], gain: [{ v: "heal", n: 14 }], then: "It is faster with you lying down." } as const]),
      ],
      leave: "GO ASHORE",
    }),
  },

  // Washington.
  members: {
    kind: "lift", city: "washington",
    draws: (s, d) => ({ who: somebody(s, d, "lobbyist", "executive") }),
    tells: ({ who = "" }) => ({
      says: "It says MEMBERS ONLY over the door. Everybody inside smiles at you and tries to remember your name.",
      options: [
        { id: "nod", word: "Nod", price: [], gain: [{ v: "chance", of: 55, win: [{ v: "signs", who }], lose: [{ v: "hurt", n: 14 }] }], then: `${inSentence(who)} gets out with you and asks what is next.`, lost: "One of them does remember. You are not a member." },
        { id: "circle", word: "Say: \"Let's circle back.\"", price: [{ v: "hurt", n: 4 }], gain: [{ v: "copy", n: 1 }], then: "Everybody nods. It is in the calendar twice now." },
      ],
    }),
  },
  strangers: {
    kind: "ride", city: "washington",
    draws: (s, d) => ({ who: somebody(s, d, "press") }),
    tells: ({ who = "", full }) => ({
      says: "Strangers stand in line here to ride along in a stranger's car. The rule is that nobody talks.",
      options: [
        { id: "ride", word: "Get in", price: [], ...(full ? { gain: [{ v: "upgrade", n: 1 }] } : { gain: [{ v: "heal", n: 18 }] }), then: "Forty minutes, and nobody has asked what you do." },
        { id: "talk", word: "Say good morning", price: [{ v: "hurt", n: 6 }], gain: [{ v: "signs", who }], then: `${inSentence(who)} has waited eleven years for somebody to start.` },
      ],
      leave: "WALK",
    }),
  },
  staffcards: {
    kind: "lift", city: "washington",
    when: (s) => s.own.signed.length >= 10,
    draws: (s) => ({ n: s.own.signed.length }),
    tells: ({ n = 0, full }) => ({
      says: `You have ${n} staff cards around your neck. The woman in the elevator has never met anybody so important.`,
      options: [
        { id: "let", word: "Let her think so", price: [], gain: [{ v: "gold", n: 30 }], then: "You are on a panel now. They pay you and give you another card to wear." },
        { id: "tell", word: "Say that you do nothing", price: [], ...(full ? { gain: [{ v: "card", id: "ooo", up: 1 }] } : { gain: [{ v: "heal", n: 14 }] }), then: "She writes it down. It is the best answer she has had all week." },
      ],
    }),
  },

  // New York.
  studio: {
    kind: "lift", city: "newyork",
    tells: ({ full }) => ({
      says: "A woman is showing the elevator to nine people. It is $3,100 a month, and she calls it a studio.",
      options: [
        { id: "live", word: "Say that you live here", price: [{ v: "hurt", n: 6 }], gain: [{ v: "gold", n: 65 }], then: "All nine of them leave. She gives you $65 not to be here on Thursday." },
        { id: "lie", word: "Lie down in it", price: [], ...(full ? { gain: [{ v: "soon", rule: "ready", n: 20 }] } : { gain: [{ v: "heal", n: 16 }] }), then: "\"And this is the bedroom,\" she says." },
      ],
    }),
  },
  parkedcar: {
    kind: "ride", city: "newyork",
    tells: ({ full }) => ({
      says: "The bus can't get past a parked car with a man in it. He sits there twice a week for an hour and a half, so that nobody tows it away.",
      options: [
        { id: "sit", word: "Sit in it for him", price: [{ v: "hurt", n: 5 }], gain: [{ v: "gold", n: 60 }], then: "He goes to work. You are the best he has ever had." },
        { id: "beside", word: "Sit down beside him", price: [], ...(full ? { gain: [{ v: "remove", n: 1 }] } : { gain: [{ v: "heal", n: 18 }] }), then: "They sweep the street around you. Neither of you says a word." },
      ],
      leave: "GET BACK ON",
    }),
  },
  atwork: {
    kind: "ride", city: "newyork",
    tells: () => ({
      says: "On the stairs beside the bus stop a rat is dragging a slice of pizza down to the subway, one step at a time. Everybody stops and lets it work.",
      options: [
        { id: "end", word: "Take the other end", price: [{ v: "hurt", n: 6 }], gain: [{ v: "better", n: 2 }], then: "You are down in no time. It doesn't say thank you, it has another one waiting." },
        { id: "notes", word: "Take notes", price: [{ v: "hurt", n: 8 }], gain: [{ v: "any", rarity: "uncommon" }], then: "\"What a rat taught me about pizza.\" By noon four thousand people have agreed." },
      ],
      leave: "LET IT WORK",
    }),
  },
};
