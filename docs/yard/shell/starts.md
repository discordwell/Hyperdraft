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
  Give your button that room. What stands there is your own short line, if you give one: `words.starts: { regular, hard, tutorial }`; else nothing.
  How far UNDO goes is not said here (the owner, 2026-12-26); the wiki says it ([going-back.md](going-back.md)). `words.hard` and `words.regular` are what pointing at the button says.
- **Over a saved run** the first press on Regular or Hard asks in the button's own place: "You have a run in act 2 on Hard. Press again to give
  it up". The second begins. A press within half a second is no answer; Escape, a press elsewhere and a press on another way take the question back.
  You write nothing for it. A run that is won or lost is nothing to give up.
- **A way out of your own** (she rides out of her picture, and then the run begins): `useStarts({ goes: (begin) => rideOut(begin) })`. It is
  handed what begins the run once the question is answered; the page of deals on Hard comes at once. **No room for a line under them?**
  `useStarts({ under: false })`: `StartLine` is empty at rest. While the
  title still stands for the run on its way, its ways are as they were; `useAsLeft` (`src/app/as-left.ts`) keeps anything else of yours so.
- **More asked after a run won on Hard**: give `GameClient.harder`, the rules in their order, each with the named tuning that has it and
  all before it, a name if it has one, and one plain sentence that says what it does. The shell does the rest: a run won on Hard with
  every rule that is open opens the next, and the level is called Hard +1, Hard +2 and so on. The Hard button's word says which one it is. Before the first win nothing
  speaks of it. Such runs count as the game's own.
  - **At the button**: put `<HardSteps />` (`src/ui/Harder.tsx`) under it, the small minus and plus, and `<HardRules />`, the plain list, newest
    first (`most`: so many, and the rest by a press). The shell's own title and new-run page have both. A game that writes the rules
    on its title in its own way (Santa Claude's naughty list) leaves the list out and reads `store.hard()`: `at` of `open`, the `rules` that
    are on, and `fresh` while the newest has not been played.
  - **What he chose stays chosen on the device** until another win opens one more, which is chosen then.
  - **Said without your doing**: on the page of the run that opened one (`EndingParts`, else `<OpenedLine />`), on `RunBar` (`level={false}` where
    a bar has no room), in the settings during a run, at Continue, and by the marks of the last runs. A saved run keeps the rules it began with.
  - **The wiki** says them all where `how.harder` of the game's `wiki/entries.ts` has them (Santa Claude's takes them from the same table).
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
