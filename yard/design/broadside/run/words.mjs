// The five stops of the Harbor as the page says them, word for word docs/yard/broadside/world-ship/first-stops.md (road.test.mjs compares them). Prices and gains are the table's: `told`.
export const WORDS = {
  bell: {
    place: "The bridge is as wide as a market square, and one lamp is on in it. Outside the window are the harbor's stairs and chimneys and washing lines, and past them her own lit windows, going on to where the hull turns pale. Down at the twelfth fire four hundred people with poles and wet blankets are waiting to carry it ashore. You have just rung the bell.",
    says: [["Una Hale", "They've come for the last fire. It takes four hundred to lift one."], ["Una Hale", "There are three orders on the desk. Somebody laid them out for the morning, nine hundred years ago. We dust around them."]],
    answers: {
      desk: { order: "Give one of the three", then: "Una reads it, and reads it again. \"We can do that. We've always been able to do that.\"" },
      drawer: { order: "Open the drawer", then: "\"That's the last captain's hand. It was going to be given in the morning.\"" },
      leave: { order: "Leave the desk as it is", then: "\"Then we'll go with what she knows.\"" },
    },
  },
  sixBehind: {
    place: "A tug is crossing under the bow with six small ones behind her on a line. The last is no longer than a rowing boat and carries its own lamp. They have crossed here every morning of their lives, because here there was always a wall.",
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
    place: "A grain ship and a ferry lie across the harbor mouth with their bows locked. There is a round hole in each of them, the same size in both. High on your starboard side is a mooring ring of that size, and there is grain in it.",
    says: [["The grain ship", "She came out of nowhere!"], ["The ferry", "I come out of there every hour. He wasn't looking."], ["Una Hale", "There was a noise on Tuesday. We put it down as weather."]],
    answers: {
      grain: { order: "Say it was the grain ship", then: "The ferry gives three cheers. The grain ship has brothers in the harbor, and they have cast off." },
      us: { order: "Say it was us", then: "The ferry wants that in writing. The grain ship's mate rows over. \"Nobody up there ever spoke to us before,\" he says, and asks if there is a place aboard." },
      wait: { order: "Say nothing, and lie still until they are done", then: "By evening they have worked loose, and nobody is hurt. Una has used the day." },
    },
  },
  chain: {
    place: "A chain lies across the way out. There is a house on the middle link, with a garden, and smoke coming out of the chimney. Everything that floats has made fast to it. The Harbormaster stands at her gate in a coat and slippers.",
    says: [["The Harbormaster", "You're taking the fire out of my children's stove."], ["Una Hale", "She's right. We are."]],
    answers: {
      light: { order: "Send a light back to them", then: "Sabine: \"Kiln End and the Nurseries have said they'll sit in the dark. The lamps are going over now.\"" },
      ask: { order: "Ask her what she would do", then: "\"I'd have asked us first.\" Then she tells you what else, and it is good advice. The boats use the time." },
      on: { order: "Go on", then: "At the house, somebody takes in the washing." },
    },
  },
}

/** Which words of a text are new against the old one: [[word, new]]. */
export function fresh(was, is) {
  const a = was.split(' '), b = is.split(' '), L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out = []; for (let i = 0, j = 0; j < b.length;) { if (i < a.length && a[i] === b[j]) { out.push([b[j++], false]); i++ } else if (i < a.length && L[i + 1][j] >= L[i][j + 1]) i++; else out.push([b[j++], true]) }
  return out
}
