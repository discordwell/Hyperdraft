// Where a card's picture is cut when the words leave it less than its own height. Most show her with her head near the top,
// so one not named here hangs a little under the card's head and is cut below (its ground is the card's own white: no edge
// shows). The rest say how far down their middle is kept, in hundredths, or how far under the head they hang, in px.

export const AIM = "7px";
export const AIMS: Readonly<Record<string, string>> = {
  crusher: "42%",
  cut: "42%",
  eyes: "42%",
  holding: "90%",
  joint: "42%",
  left: "55%",
  pick: "10px",
  plate: "42%",
  shoulder: "4px",
  show: "4px",
  stretch: "10px",
};
