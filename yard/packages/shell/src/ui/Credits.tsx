// The shell's credits page (asks G5-shell-credits, T1-credits, T2-credit-3125; B5.26-licence): a drawer reached from the
// title and from the settings, drawing the game's credits (game.ts `GameWords.credits`, packages/protocol credits.ts)
// part by part, each line in whole sentences with a link to the page that states what it credits and its licence. The
// game's wiki draws the same list on its own credits page.

import { useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import { PHONE } from "../theme/css.ts";
import { Drawer } from "./Drawer.tsx";
import { useTip } from "./Tip.tsx";

/** The shell's drawer of credits, by its name in the store. */
export const CREDITS_DRAWER = "credits";

/** What the control that opens the credits says when pointed at. */
export const CREDITS_TIP = { title: "Credits", line: "Who made the music, the words and the pictures this game takes, and under what licence." } as const;

const PAGE_TIP = { title: "Its page", line: "Opens the page that says what it is and its licence." } as const;

/** On a phone a link is pressed with a finger: a tap's height, its words in the middle of it (theme/css.ts PHONE). */
const PHONE_LINK = { display: "inline-flex", alignItems: "center", minHeight: PHONE.tap, minWidth: PHONE.tap, verticalAlign: "middle" } as const;

/** The way to the page that states what a line of the credits credits. */
export function CreditPage(props: { readonly href: string }) {
  const tip = useTip(PAGE_TIP);
  const phone = useForm() === "phone";
  return (
    <a {...tip} href={props.href} target="_blank" rel="noreferrer" data-control="credit-page" style={{ color: "inherit", whiteSpace: "nowrap", ...(phone ? PHONE_LINK : {}) }}>
      Its page
    </a>
  );
}

export function Credits() {
  const store = useStore();
  const credits = store.game.words.credits ?? [];
  return (
    <Drawer title="CREDITS" kind={CREDITS_DRAWER}>
      <div className="col" style={{ gap: 16, marginTop: 8 }}>
        {credits.map((part) => (
          <section key={part.title} className="col" style={{ gap: 8 }}>
            <h3 className="display" style={{ margin: 0, fontSize: "var(--fs-sm)" }}>
              {part.title.toUpperCase()}
            </h3>
            {part.lines.map((l) => (
              <p key={l.line} data-credit="" style={{ margin: 0 }}>
                {l.line}
                {l.page !== null && (
                  <>
                    {" "}
                    <CreditPage href={l.page} />
                  </>
                )}
              </p>
            ))}
          </section>
        ))}
      </div>
    </Drawer>
  );
}
