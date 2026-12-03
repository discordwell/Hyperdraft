# Brief: the report

When your run ends, write `RUN/report.json` in your run folder. Every claim in
it is checked against a replay of your log, so tie each one to the log line
it is about. A log line number is the `[N]` the driver printed before an
action. Line `N` means that action and the screen you chose it from. Use
line 0 for the first screen, before your first action.

Do not rate fun, difficulty or enjoyment with numbers or scores. The
designers use your observations, not ratings.

## What goes in it

1. **The result.** `outcome` is `"won"`, `"lost"` or `"unfinished"`, as the
   game's last screen says. `summary` is one to three sentences: how far you
   got and what ended the run.

2. **Observations**, as many as you have. Each one is one of these kinds:

   | Kind | Use it when |
   |---|---|
   | `confusion` | You misread a rule or the screen, or could not work out what an action would do. |
   | `wording` | A card, relic, intent, rule or screen line reads two ways, or says something other than what it means. |
   | `missing information` | You needed something to decide and the screen did not show it. |
   | `suspected bug` | The game did something its text or the manual says it should not. |
   | `exploit` | A line of play that looks far too strong, or a way around a rule. |

   Each observation has the log `line`, what you `expected`, and what
   `happened`. Write `expected` and `happened` as plain facts: "I expected
   Duck's Block to stop the Hook" and "I took 5 damage anyway". One
   observation per problem.

3. **The three hardest decisions**, exactly three: the log `line`, the
   `decision` you faced, and `why` it was hard.

4. **Picks:** every card and relic you were offered, at rewards, boss relics
   and the Fence. For each one: `kind` (`"card"` or `"relic"`), `name`,
   `took` (`true` or `false`), the log `line` where you took or passed it,
   and `why` in one line.

## The format

```json
{
  "result": { "outcome": "lost", "summary": "Reached day 9 of Act 1. Died to the Ragman with 14 cards in the deck." },
  "observations": [
    {
      "kind": "wording",
      "line": 37,
      "expected": "Rough Up's Exposed to raise the damage of this same hit",
      "happened": "The hit dealt 9; the Exposed applied after it"
    }
  ],
  "hardest": [
    { "line": 52, "decision": "Spend Case File for book or play it to dig for Duck", "why": "The step needed one more book and the Hook would deal 9" },
    { "line": 88, "decision": "Follow the docks lead or rest", "why": "At 31 HP the lead's fight looked like 15 damage" },
    { "line": 140, "decision": "Take Night Owl or skip", "why": "My deck already drew more cards than I could spend" }
  ],
  "picks": [
    { "kind": "card", "name": "Night Owl", "took": false, "line": 140, "why": "Too much draw for a spend limit of 2" },
    { "kind": "relic", "name": "Matchbook", "took": true, "line": 141, "why": "Free Block every turn" }
  ]
}
```

No other fields. Check the file with `play:session check --dir RUN`. It
reports every field that does not fit and every line number outside your
log. Fix the file until the check passes.
