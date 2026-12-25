# How a run starts

Every game's title has the same ways to begin, and each is one press (the owner, 2026-12-24): **Continue** first where a run
is saved, **Regular**, **Hard**, **Tutorial**. No page stands between a title and the first page of the run. The shell keeps
the words, the order, what is lit, what a press does and what it asks first. A game that draws its own title keeps the looks.

## A title of your own

Take the ways from `useStarts()` and hang each on a button. This is whole:

```tsx
import { StartButton, StartLine, useStarts } from "../../../packages/shell/src/app/Starts.tsx";
import { RecordNotice } from "../../../packages/shell/src/app/NewRun.tsx";

export function Title({ box }: Props) {
  const { onward, regular, hard, tutorial, ending } = useStarts();
  return (
    <div data-region="title">
      <h1>My game</h1>
      {onward !== null && <StartButton way={onward} className="big" />}
      <StartButton way={regular} />
      <button {...hard.button} className="sign">
        <MyHook />{hard.word}<StartLine way={hard} />
      </button>
      {tutorial !== null && <StartButton way={tutorial} />}
      {ending !== null && <StartButton way={ending} className="quiet" />}
      <RecordNotice holds />
    </div>
  );
}
```

Then **delete `newRun` from your `views`**. That is the switch: while a game has a new-run page of its own, NEW RUN and the old page
work as before; without one the shell's title, the page before the script and the endings all start runs in one press.

What each has: `word`, `line` (what stands under it now), `lit`, `asking`, and `button`, everything its button carries: the press,
the explanation, and its name on the page, `data-control="continue"`, `"new-regular"`, `"new-hard"`, `"lesson"`. Keep the names: the checks, the
photographers and the players find the ways by them. Do not write an `onClick` of your own over them.

- **`onward`** is null where no run waits. **`ending`** is the ending of a run that is over (null without one): a quiet button, never the first.
- **`StartLine`** has the line under a word, in the room it needs at rest and as it asks, so that nothing moves between the two.
  Give your button that room. Under Regular stands the owner's clause, `Undo as far back as the last boss.`, and before it a short line of
  your own if you give one: `words.starts: { regular, hard, tutorial }`. `words.hard` and `words.regular` are what pointing at the button says.
- **Over a saved run** the first press on Regular or Hard asks in the button's own place: "You have a run in act 2 on Hard. Press again to give
  it up". The second begins. A press within half a second is no answer; Escape, a press elsewhere and a press on another way take the question back.
  You write nothing for it. A run that is won or lost is nothing to give up.
- **A way out of your own** (she rides out of her picture, and then the run begins): `useStarts({ goes: (begin) => rideOut(begin) })`. It is
  handed what begins the run once the question is answered; the page of deals on Hard comes at once. **No room for a line under Regular?**
  `useStarts({ under: false })`: `StartLine` is empty at rest, and how far UNDO goes is said with the rest as one points at Regular. While the
  title still stands for the run on its way, its ways are as they were; `useAsLeft` (`src/app/as-left.ts`) keeps anything else of yours so.
- **More asked after every run won**: `GameClient.startsUnder` is handed the runs this browser remembers and the level, and says which of your
  named tunings the new run plays (Santa Claude, whose list grows on Hard). Such runs count as the game's own.
- **Dress them** by `button[data-lit]` (the one to press: Continue, or the Tutorial for a browser that never played, or what he started last;
  while a button asks, that button alone) and `button[data-asking]`. Neither may change the button's size or place.

## Hard, where deals are offered

Your page for them is the first page of the run. Put it in `views.deals.Page`: the deals (`<DealOffer send={send} />`) and a way back
(`<BackButton />` from `src/app/DealsPage.tsx`, or your own with `data-control="back"`), without the two difficulties and without START. The page's kind and the
screen stay `newRun`. The saved run is safe until a deal, or none, is chosen. Without `Page` the shell draws one on its own ground.

## The Tutorial

It opens by a press and never by itself, for any game, lies over whatever stands, and gives that back when it ends or is left (Escape leaves it too).
`store.openTutorial()` opens it, `store.leaveTutorial()` leaves it, `store.inTutorial()` says which kind is on the page, or null.
Your `lesson`, `boards` or `coached` is the Tutorial with nothing more to write. A game with none of the three gives `guided`:
one whole fight, laid over the run, beside the words of `tutorial`; with `own: true` you draw the words and the way out.

## What went, and what stands in its place

| Gone | Now |
| --- | --- |
| `lessonDue`, and every other way a lesson came unasked | `litOf` lights the Tutorial for a browser that never played |
| `askLesson`, `passLesson` and `playLesson` called by a page | `store.openTutorial()`, `store.leaveTutorial()` |
| `LESSON_LABEL` | the word Tutorial (`START_WORD`, and `TUTORIAL_TIP` for its explanation) |
| `<ChooseButton>` on an ending | `<OtherButton difficulty={the one just played} />` |
| the guide in a run's first fight | the same steps, in the Tutorial's own fight |

What each game's Tutorial is: The Beast its coached fight, Delve! its boards, Mothlight, Only Skating and Pelagic their
`lesson`, Moult its six steps, Last Train the six steps of its first fight.

## An ending

`<AgainButton>` as before, first and largest. Beside it `<OtherButton difficulty={the one just played} />`, the other difficulty by its name, in one
press, and the title.
