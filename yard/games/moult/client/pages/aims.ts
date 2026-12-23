// Where a card's picture is cut when the words leave it less than its own height: how far down its middle is kept, in
// hundredths, 0 the top of it; or, for one painted up to its very top, how far under the card's head it hangs, in px (its
// ground is the card's own white, so no edge shows). One not named here is cut a little more below than above.

export const AIM = "42%";
export const AIMS: Readonly<Record<string, string>> = {
  arm: "8px",
  back: "8px",
  brace: "8px",
  pick: "10px",
  shoulder: "4px",
  show: "4px",
  slip: "8px",
  stretch: "10px",
};
