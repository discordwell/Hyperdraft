p='src/table/games/cats.py'; s=open(p).read()
s=s.replace('''"bowl_takes": max(0, E.FULL - you["counts"]["bowl"])}''','''"bowl_takes": max(0, you["holds"] - you["counts"]["bowl"])}''')
s=s.replace('cards[c]["breed"] not in ("scrappy", "sneaky")','cards[c]["breed"] not in (E.SCRAPPY, E.SNEAKY)').replace('cards[c]["breed"] == "sneaky"','cards[c]["breed"] == E.SNEAKY')
open(p,'w').write(s)
open('frontend/src/table/games/cats/lesson.json','w').write('''{
  "seed": 94,
  "later": "The next step comes in another round.",
  "else": [
    { "say": "Their cat is hidden, but {card} wins for sure, so answer with it.", "do": { "kind": "answer", "card": "you.takes" }, "if": { "trick.covered": true } },
    { "say": "Their cat is hidden, so answer with a cat you do not mind losing.", "do": { "kind": "answer" }, "if": { "trick.covered": true } },
    { "say": "The smaller number wins this time, so answer with {card}.", "do": { "kind": "answer", "card": "you.takes" }, "if": { "trick.smaller_wins": true } },
    { "say": "They played first, so answer with {card}, whose number is bigger.", "do": { "kind": "answer", "card": "you.takes" }, "if": { "trick.smaller_wins": false } },
    { "say": "None of your cats can win this, so answer with one you do not mind losing.", "do": { "kind": "answer" }, "if": { "you.loses": true } },
    { "say": "They played first, so answer with any cat you like.", "do": { "kind": "answer" } },
    { "say": "Your cat has a power, so choose what it does.", "do": { "kind": ["place", "choose", "pass"] } }
  ],
  "steps": [
    { "say": "Play {card} for the couch, because the bigger number takes both cats home.", "do": { "kind": "lead", "card": "you.plain", "at": "couch" }, "or": [{ "kind": "lead" }] },
    { "say": "Cats on your couch make the others better, so play {card} for the sunbeam.", "do": { "kind": "lead", "card": "you.plain", "at": "sunbeam" }, "or": [{ "kind": "lead" }], "if": { "you.couch_better": 1 },
      "else": [{ "say": "Play {card} for the sunbeam, where each cat gives {you.sun_each} points.", "do": { "kind": "lead", "card": "you.plain", "at": "sunbeam" } }] },
    { "say": "Play {card} for the bowl, where each cat gives 3 points but five get sick.", "do": { "kind": "lead", "card": "you.plain", "at": "bowl" }, "or": [{ "kind": "lead" }], "if": { "you.bowl_takes": 2 } },
    { "say": "They played first, so answer with {card}, whose number is bigger.", "do": { "kind": "answer", "card": "you.takes" }, "or": [{ "kind": "answer" }], "if": { "trick.smaller_wins": false },
      "else": [{ "say": "Whoever wins a round begins the next, so play any cat for any place.", "do": { "kind": "lead" } }] },
    { "say": "Play {card}, which goes under a blanket, so that they answer without seeing it.", "do": { "kind": "lead", "card": "you.hidden" },
      "else": [{ "say": "Play any cat you like, for any place you like.", "do": { "kind": "lead" } }] },
    { "say": "After ten rounds the house with more points wins, so play on as you like.", "do": { "kind": ["lead", "answer"] } }
  ]
}
''')
q='tests/table/test_lesson_lines.py'; t=open(q).read()
a='''    "minecraft": {'''; assert a in t
t=t.replace(a,'''    "cats": {
        "The next step comes in another round.": lambda o: False,
        "Their cat is hidden, but {card} wins for sure, so answer with it.": lambda o: o.all("answer") and o.board["trick"]["covered"] and all(all(w for *_, w in o.board["bets"][m.source]["rivals"]) for m in o.lit),
        "Their cat is hidden, so answer with a cat you do not mind losing.": lambda o: o.all("answer") and o.board["trick"]["covered"],
        "The smaller number wins this time, so answer with {card}.": lambda o: o.all("answer") and all(o.wins(m) and o.board["marks"][m.source]["number"] <= o.board["trick"]["number"] for m in o.lit),
        "They played first, so answer with {card}, whose number is bigger.": lambda o: o.all("answer") and all(o.wins(m) and o.board["marks"][m.source]["number"] >= o.board["trick"]["number"] for m in o.lit),
        "None of your cats can win this, so answer with one you do not mind losing.": lambda o: o.all("answer") and not any(o.wins(m) for m in o.open),
        "They played first, so answer with any cat you like.": lambda o: o.all("answer") and o.board["leader"] == "foe",
        "Your cat has a power, so choose what it does.": lambda o: not o.kinds & {"lead", "answer"},
        "Play {card} for the couch, because the bigger number takes both cats home.": lambda o: o.all("lead") and all(o.card(m)["breed"] != "scrappy" and m.placement == "couch" for m in o.lit),
        "Cats on your couch make the others better, so play {card} for the sunbeam.": lambda o: o.all("lead") and o.you["counts"]["couch"] > 0 and all(m.placement == "sunbeam" for m in o.lit),
        "Play {card} for the sunbeam, where each cat gives {you.sun_each} points.": lambda o: o.all("lead") and all(m.placement == "sunbeam" for m in o.lit),
        "Play {card} for the bowl, where each cat gives 3 points but five get sick.": lambda o: o.all("lead") and o.you["bowl_each"] == 3 and o.you["counts"]["bowl"] < 3 and o.you["holds"] == 4 and all(m.placement == "bowl" for m in o.lit),
        "Whoever wins a round begins the next, so play any cat for any place.": lambda o: o.all("lead"),
        "Play {card}, which goes under a blanket, so that they answer without seeing it.": lambda o: o.all("lead") and all(o.card(m)["breed"] == "sneaky" for m in o.lit),
        "Play any cat you like, for any place you like.": lambda o: o.all("lead"),
        "After ten rounds the house with more points wins, so play on as you like.": lambda o: o.board["rounds"] == 10,
    },
'''+a,1)
a='''    def monster(self) -> bool:'''; assert a in t
t=t.replace(a,'''    def wins(self, move: Any) -> bool:
        """Whether this answer takes the trick (Cats)."""
        return bool((self.board["marks"].get(move.source) or {}).get("wins"))

'''+a)
open(q,'w').write(t)
