// The twelve stops as the page says them, word for word docs/yard/broadside/world-ship/first-stops.md (road.test.mjs compares them). Prices and gains are the table's: `told`.
// `kept`: what stands before everything else when that promise was made. `won`: what is said when the wall behind this stop is open. The third in a line of `says`, where there is one, is when and from where.
export const WORDS = {
  bell: {
    place: "The bridge is as wide as a market square. The engine telegraph points to STOP, polished until the word is nearly gone. Outside are the harbor's chimneys and washing lines, and behind them the ice. Children put an ear to it before school, and hear somebody sweeping. You have just rung the bell.",
    says: [["Una Hale", "Nine yards, Captain. That's what is left of the way in. It was twelve at breakfast."], ["Una Hale", "There are three orders on the desk. Somebody laid them out for the morning, nine hundred years ago. We dust around them."]],
    answers: {
      desk: { order: "Give one of the three", then: "Una reads it, and reads it again. \"We can do that. We've always been able to do that.\"" },
      drawer: { order: "Open the drawer", then: "\"That's the last captain's hand. It was going to be given in the morning.\"" },
      leave: { order: "Leave the desk as it is", then: "\"Then we'll go with what she knows.\"" },
    },
  },
  sixBehind: {
    place: "A tug is crossing under the bow with six small ones behind her on a line. The last is no longer than a rowing boat, and its anchor is the size of a coat hook. They have crossed here every morning of their lives, because nothing here ever moved.",
    says: [["Kit Larkin", "There's a tug under you with six little ones. You won't see them from up there. The last one's about as long as two of me, lying down."], ["The tug", "You've never moved before!"]],
    answers: {
      wait: { order: "Put the wheel over, and let them cross", then: "Una: \"Three thousand on the chain, for a rowing boat. Yes. Go on.\"" },
      aboard: { order: "Take all seven aboard", then: "Sabine: \"Seven aboard. The youngest is asleep. Their grandmother has asked us to send them back.\"" },
      on: { order: "Hold her as she goes", then: "Kit: \"They've let go of the line. She's going round picking them up. Four. Five. Six.\"" },
    },
  },
  yard: {
    place: "A yard is cut into the quay, and over it, on four cranes, hangs one of her guns. The street beside it is shorter. Swallows fly in at one end, and there is time to drink a cup of tea before they come out at the other. Somebody has chalked SOLD on it, and somebody goes over the chalk every spring.",
    says: [["The breaker", "My family paid for that. I have the receipt. It says 'spare'."], ["Teo Marsh", "It isn't spare. It's the low G. There's a gap where it goes."]],
    answers: {
      pay: { order: "Pay what he asks", then: "The breaker counts it, and then he takes a corner and helps to carry." },
      once: { order: "Let Teo try it once, where it hangs", then: "Teo: \"It's still in tune. Two streets have no glass. I've told them why.\"" },
      boy: { order: "Take on the breaker's boy, who flies through it", then: "Kit: \"He does it in forty seconds with his eyes shut. His father's coming after us.\"" },
      leave: { order: "Leave it hanging", then: "Teo: \"Then the swallows can stay.\" Pipe Street had been afraid you would ask it to pay." },
    },
  },
  mouth: {
    place: "A grain ship and a ferry lie across the way out with their bows locked. There is a round hole in each of them, the same size in both. High on your starboard side is a mooring ring of that size, and there is grain in it.",
    says: [["The grain ship", "She came out of nowhere!"], ["The ferry", "I come out of there every hour. He wasn't looking."], ["Una Hale", "There was a noise on Tuesday. We put it down as ice."]],
    answers: {
      grain: { order: "Say it was the grain ship", then: "The ferry gives three cheers. The grain ship has brothers in the harbor, and they have cast off." },
      us: { order: "Say it was us", then: "The ferry wants that in writing. The grain ship's mate rows over. \"Nobody up there ever spoke to us before,\" he says, and asks if there is a place aboard." },
      wait: { order: "Say nothing, and lie still until they are done", then: "By evening they have worked loose, and nobody is hurt. Una has used the day." },
    },
  },
  chain: {
    kept: {
      six: "The tug lies at the chain ahead of you, with the six made fast behind her, the coat hook last. \"You turned for us. Where do you want us?\"",
    },
    place: "A chain lies across the way out. There is a house on the middle link, with a fence around it, and smoke coming out of the chimney. Everything that floats has made fast to it. A mile behind the house the way out ends in ice. It shut in the night. The Harbormaster stands at her gate in a coat and slippers.",
    says: [["The Harbormaster", "You're taking the heat out of my children's stove."], ["Una Hale", "She's right. We are."]],
    answers: {
      boilers: { order: "Send them the boilers of two districts", then: "Sabine: \"Kiln End and the Nurseries say they can sit three to a blanket. The boilers are going over now.\"" },
      ask: { order: "Ask her what she would do", then: "\"I'd have asked us first.\" Then she tells you what else, and it is good advice. The boats use the time." },
      on: { order: "Go on", then: "At the house, somebody takes in the washing." },
    },
    /* the picture (grid/pieces/wall.js) shows the wall break, and Una and Sabine speak in it: here stands only what it does not show. (A fresh player, 23 December: said twice.) */
    won: { place: "Far down in her three more engines have turned over.", says: [["The Harbormaster", "The icebreaker's in. We weren't expecting her for another forty years.", "that evening, from far behind"]] },
  },
  lane: {
    kept: {
      harbor: "Boats come up the lane from astern, each with a pot wrapped in a towel. A girl in the first one has her mother's coat on. \"She says the stove's going. She says you're to bring back the pot.\"",
    },
    place: "Behind her lies the lane, black and as wide as she is. On both sides the ice is white as far as anybody can see, with cracks in it that a boat gets through if it breathes in. People sit along the roofs of West Ferry, looking back. Nobody aboard has ever seen a place they had just been. Thirty boats have come out after her, down the middle.",
    says: [["Sabine Orr", "There are thirty boats behind us. They have no chart. One has a wardrobe on deck."], ["Una Hale", "It stays open for a day. The last of them is nineteen hours back, and he's rowing."]],
    answers: {
      slow: { order: "Go slow, so that it stays open", then: "By evening the one who was rowing has caught up. So has somebody who wasn't rowing." },
      tow: { order: "Give them a line, all thirty", then: "West Ferry has thirty ropes on its railings and can't open a door. Kit: \"They were arguing about which end of you was the front. One of them used to be a pilot.\"" },
      on: { order: "Go on as we are", then: "In the morning the ice is shut behind her. Kit saw them back as far as the harbor, and counted them in." },
    },
  },
  byHand: {
    place: "A wall stands beside the way, as thick as a town. There is a cut in it, one boat wide, and at the end of the cut a woman is standing on a ladder with a pick. She is four hundred yards in. The first three hundred were her mother's.",
    says: [["The woman on the ladder", "It'll give."], ["Teo Marsh", "Not for us. Not with four engines. I haven't the breath for it yet."], ["Una Hale", "There's somebody cutting on the other side as well. I can feel it in the rail."], ["The woman on the ladder", "I know. He starts late."]],
    answers: {
      beside: { order: "Lean on it for a night", then: "In the morning she measures. It has given by the width of a hand. \"That's a year,\" she says. The wheelhouse has never laid her so close to anything, and can't say which way she is facing." },
      aboard: { order: "Stop, and ask her to come along", then: "She knocks on the ice, twice, before she climbs down. \"That's supper,\" she says. \"He'll wait.\"" },
      tea: { order: "Leave her some tea", then: "Kit: \"She's asked for a second cup. It's for when they get through.\"" },
    },
  },
  crate: {
    place: "A fast boat is alongside before anybody has seen it come. It has its engine off and hasn't made fast to anything, and it stays where it is, against her side. They pass up a crate the size of a stove. The label has been written over by one hand after another, and the last one says: TO WHOEVER SWEEPS AT THE FAR END.",
    says: [["The boatman", "My grandfather had it from a man who had it from his. None of us goes that far. You look as if you might."], ["Una Hale", "It rattles."]],
    answers: {
      carry: { order: "Take it along, shut", then: "Una: \"It's on the main stair. People walk around it.\"" },
      open: { order: "Open it", then: "Ice charges, two hundred years old, packed in straw. An hour later every frozen door aboard is open. So is one side of Cooper's Lock, and one side of Fifth Water." },
      boatman: { order: "Ask the boatman to bring it himself", then: "He knocks on the ice for his friends. It carries, and everybody else out there can hear it too." },
      back: { order: "Hand it back", then: "\"That's all right. We'll ask the next one.\"" },
    },
  },
  press: {
    place: "The way runs between two floes, each as large as a county, and it is getting narrower. Four hundred tugs are out on lines, half of them to each side, and all pull together, to a count. The oldest of the pilots is in the first one. He has taken the flags in. They stand beside him in a bucket.",
    says: [["The oldest pilot", "We've spent nine hundred years learning the way through. You're going to make it a straight line."], ["Sabine Orr", "Port has asked what's coming. So has starboard."]],
    answers: {
      take: { order: "Lie still, and let it close on us", then: "It touches at Tanners' Bridge and at the Steps in the same minute, and there it stops. Four hundred tugs go on pulling. After an hour one of them casts off and goes home." },
      ask: { order: "Ask him for the way, all of it, before it is gone", then: "Two hundred and eleven turns. He says every one, and nobody has ever asked him before. The tugs use the time. Afterward they send over a capstan. Una turns it on its side, and it has one of our numbers underneath." },
      on: { order: "Go on", then: "Nobody answers. Four hundred lines come up out of the slack." },
    },
    won: { place: "The two floes have met ahead of her and are one wall. She turns her side to it, and the needles go round to forty. This time everybody aboard waits, and nobody talks. Then the deck hums. It stands open from end to end, and where the way through had two hundred and eleven turns one can see out at the other side. The oldest of the pilots goes down it first, alone, and is back the same day.", says: [["The oldest pilot", "I'd got it down to nine days."]] },
  },
  mooring: {
    kept: {
      six: "Six tugs come up the lane from astern, and none of them is small. The last still has an anchor the size of a coat hook. \"You turned for us. It took us all winter to catch you up.\"",
      behind: "The thirty boats are four hundred now. They came by the lane, and they have a school with them. \"We found this in the ice. It's addressed to you.\"",
    },
    place: "The ice here is swept into two banks that still show the broom. A mooring buoy has fresh paint and a coiled line on it. A board beside it says RESERVED, and a date, and under the date \"not yet\", once a year. The board is taller than a house.",
    says: [["A clerk in a small boat", "You're late. The berth is yours all the same. It's been paid for."], ["The clerk", "We start at six, when the ice sounds. It always came from behind the last wall. This winter it's been going round."], ["Teo Marsh", "That's me. I'm so sorry."]],
    answers: {
      tie: { order: "Tie up for the night", then: "Una: \"The line fits. They kept our measurements.\" By morning she and the buoy lie side by side, and it is the buoy that has moved." },
      sign: { order: "Sign for it", then: "Sabine: \"I've read out that we were expected. People are standing in the street.\" The clerk leaves the bill." },
      by: { order: "Go by slowly, so that they can see her", then: "The clerk stands up in his boat until all of her has gone by. It takes four hours." },
    },
  },
  adrift: {
    place: "An old ship lies across the way with all her flags up and her engines cold. Her paint is a week old. She is drifting toward the ice about as fast as a shadow crosses a floor. The whole crew is on deck, sweeping it, and none of them looks up.",
    says: [["Una Hale", "That's the Prompt. Her engines are out. They're sweeping so that we won't ask."]],
    answers: {
      night: { order: "Send hands over in the night, and say nothing", then: "Una: \"It was a washer. Forty of us went over in our socks. Nobody saw us. They'd left out soup.\"" },
      line: { order: "Send a line, and wish them a loud good evening", then: "They protest, in writing. The boat that brings it asks if it can stay." },
      past: { order: "Look the other way", then: "Kit: \"She's moving. They're rowing her. They've got everybody rowing.\"" },
    },
  },
  prompt: {
    kept: {
      crate: "The captain of the Prompt signs for the crate and opens it on the spot. Ice charges, two hundred years old. There is a note, \"To save you the sweeping\", and under it the names of all who handed it on. She reads every one. Then she sends over whoever can hold a broom.",
      prompt: "One of the seven will keep its doors shut. Its captain has been told, and will never say what.",
    },
    place: "The last wall is ahead. Seven small ships lie before it in one line, evenly spaced, a broom at every masthead. In the middle a place has been kept free. It is eleven miles long. On the Prompt somebody lets go of a broom over the side. It falls toward you, and they watch it all the way.",
    says: [["Kit Larkin", "I think that was a test."], ["The captain of the Prompt", "You said a week."], ["Sabine Orr", "I've looked it up. We did say a week."], ["The captain of the Prompt", "I'd hand it over to anybody who will be here tomorrow as well. You'll have to show us."]],
    answers: {
      tell: { order: "Signal: we stopped for water, and it was warm", then: "\"We always thought it was something we had done.\" She has kept an order of yours, in case it was wanted. She sends it over, and then she opens fire." },
      place: { order: "Take the place in the line", then: "They let you come. Then the doors open, all in the same second." },
    },
    won: { place: "Teo plays the one pipe first, twice, so that whoever is behind the wall can step back. Then she turns her side to it, and the needles go round to forty. Behind the ice are stairs, and chimneys, and washing lines. It is the harbor, from the back. Some children are standing on the lowest step, each with one red ear. Sabine reads twenty-four names, and has twenty-four answers.", says: [["The Harbormaster", "You're letting the cold in.", "in her slippers"], ["Kit Larkin", "I can see both ends of you. I can see both ends!"], ["The captain of the Prompt", "Next week, then."], ["Una Hale", "It'll want doing again by then. Slow ahead."]] },
  },
}
/** Who he is, and why she leaves this morning: the first thing on the desk, and Una's first word to him is Captain. (A fresh player, 23 December, took himself for Una Hale.) `n` captains have been lost before him. (Asked for on 23 December, by a fresh player who won a road and could not say who he was.) */
export const YOU = (n) => `You are the ${n < 9 ? `eighty-${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][n]}` : `${81 + n}th`} captain since anybody gave her an order. The last way into the harbor is freezing shut, and nothing else is heavy enough to open it, so this morning you take her out.`
/** Half a line on each of the four who speak, for the first time they do. (A fresh player, 23 December, at "That is us": he did not know who that was.) */
export const WHO = { 'Una Hale': 'first hand of the Works, who oil every wheel aboard', 'Teo Marsh': 'the Organist, who calls her guns pipes', 'Sabine Orr': 'the Reader, who reads the news to the whole ship', 'Kit Larkin': 'nineteen, in the first boat out' }
/**
 * What is said while she is under way, one line between two stops, when there is nothing to choose: what it costs the people she leaves, and what she carries. (Asked for on 23 December: a fresh player heard nothing of the story between the quay and stop 8.)
 * `threads`: one for each road, by the stop she leaves. They lead to the Harbormaster's stove, and none of them says why it is cold. `wall`: the end of it, once the goodwill that is left has lit stoves ashore. `quay`, and `after` a kind of stop: once a road. `rest`: everywhere else. Every list goes on where the last road left it (voices.mjs).
 */
export const ALONG = {
  threads: [
    { 1: ["Kit Larkin", "There's a man off the first of those boats who has to be home by six. He has the stove to see to."], 5: ["Una Hale", "That man with the stove has found the pipe that goes ashore. He asked what's in it. I said, nothing, now."], 9: ["Kit Larkin", "You can see the harbor from your stern rail. The man with the stove has found his own chimney. He says he's never seen it not smoke."], wall: ["Kit Larkin", "There's smoke from that man's chimney again. He says that isn't how he'd have laid it."] },
    { 1: ["Sabine Orr", "The school on Rope Quay asks for the day off, to see you go. I've said yes. I thought you would."], 5: ["Sabine Orr", "Rope Quay again. They're having lessons in their coats, and could we say for how long."], 9: ["Sabine Orr", "The school on Rope Quay is shut. The note on the door says: until it's warm."], wall: ["Sabine Orr", "Rope Quay has a new note on the school door. It says: coats off."] },
    { 1: ["Una Hale", "The wash-house on the quay has written. They had four hundred sheets hung on you when we cast off."], 5: ["Una Hale", "The wash-house again. They've hung the sheets indoors, and they've frozen. That never happened, they say, next to you."], 9: ["Una Hale", "Nothing from the wash-house today. I'd sooner they wrote."], wall: ["Una Hale", "The wash-house has written. The sheets are dry, all but one. We've still got that one."] },
  ],
  quay: [
    ["Kit Larkin", "There's a hole in the harbor the shape of you. They've put a rope round it, so that nobody rows in."],
    ["An old man on the quay", "My father looked after that rope, and his father. I've just thrown it off. It always held."],
    ["The ferry", "It took me an hour to get round you. I've just gone straight across in four minutes. I don't know what to tell the passengers."],
    ["Una Hale", "Nine hundred years of paint came off on the quay. They're sweeping it up. Somebody's keeping the red."],
  ],
  after: {
    hard: [["Teo Marsh", "Their captain asked what it was he'd been shooting at. I said, Pipe Street. He'd like to write to them."], ["Sabine Orr", "Their captain asked how many of us there are. I said forty million. He's sitting down."], ["Teo Marsh", "I showed their captain the pipe that did it. He stood there a while. Then he asked if he could hear it quietly."]],
    quiet: [["Una Hale", "One day we lay there, and by noon there were ducks round the stern. It's the outlet. It comes out warm."], ["Kit Larkin", "Somebody's rowed out to where you lay all those years, and put his hand in the water. He says it was still warm."], ["Kit Larkin", "The ice has gone soft all round the place where you lay today. Somebody's put a chair there."]],
    works: [["Una Hale", "Eleven families live in that machine. They ask if it's going to be like this every day."], ["Una Hale", "A child in the Works asked me who was coming up the stairs. It was the engine. She'd never heard it."], ["Una Hale", "We had to move two beds to get at that machine. There was somebody in one of them. He slept through it."]],
    wreck: [["Una Hale", "There was a table laid in there, for eight. We've left it laid."], ["Una Hale", "There were forty coat hooks in there, each with a name. Sabine's reading them out tonight."], ["Una Hale", "There was a stove in there with the wood laid ready, and no matches. I keep thinking about that."]],
  },
  rest: [
    ["Una Hale", "There's a house on the quay that had us for its back wall. They've hung up a carpet."],
    ["Sabine Orr", "Four people were on the stairs at West Ferry when we cast off, two going up and two coming down. They ask where they live."],
    ["Teo Marsh", "I'm getting twice the breath I'm used to. I don't know who was having the rest."],
    ["Una Hale", "Sixty off the last boat, and a cat. We've offered them a street. The cat's taken it."],
    ["Kit Larkin", "There's frost on the inside of the baker's window, down on the quay. Somebody's drawn a loaf in it."],
    ["Sabine Orr", "A woman of eighty on the harbor side has written. She says there's a view, and nobody had told her."],
    ["Teo Marsh", "I play six o'clock for the whole harbor. They've sent a boat after us to ask what time it is."],
    ["Sabine Orr", "The harbor would like to know when we'll be back. Nobody up here has answered. I thought I'd ask you."],
    ["Sabine Orr", "There was a wedding this morning, half of it aboard and half ashore. They've agreed to wave."],
    ["Kit Larkin", "There's wind on the quay. There never was, with you in front of it. They're holding one another's hats."],
    ["Kit Larkin", "People keep rowing out to give things back. Two ladders so far, and a bucket with your number on it."],
    ["Sabine Orr", "The fish market is ashore and its customers are aboard. I've had a letter from each."],
    ["A net-mender, rowing alongside", "My nets are still on your side, and my mother's. No, keep them on. You'll want something from home."],
  ],
}
/** The three that say the same every time. */
export const PLACES = {
  wreck: ["A wreck", "She has been frozen in for longer than anybody has been afloat. One thing lies near the door.", "Further in it takes hands. Whole districts have to go over, and they are out until they are mended."],
  quiet: ["Quiet water", "The ice stands open here, and nobody is about. She can lie still for a day."],
  works: ["The Works", "It is aboard. Somebody lives in every machine she has, and goodwill is what they will still let you do."],
}
