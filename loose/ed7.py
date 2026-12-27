import pathlib, json, sys
sys.path.insert(0, ".")
from src.wiki import cats as wiki
words = {g.term: g.sentence for g in wiki.build().glossary}
p = pathlib.Path("frontend/src/table/games/cats/rules.json")
rules = json.loads(p.read_text()); rules.pop("kinds")
head = json.dumps(rules)[1:-1]
p.write_text("{ " + head + ",\n  \"words\": {\n" + ",\n".join(f"    {json.dumps(k)}: {json.dumps(v)}" for k, v in words.items()) + "\n  } }\n")
