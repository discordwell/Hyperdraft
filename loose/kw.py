from sub import sub
sub("src/table/games/_mtg_board.py", [
('_KEYWORDS = P._KEYWORDS + ("prowess", "menace", "cant_block", "cant_be_blocked", "cant_attack")\n# What the page and the log call the last of them (the page draws signs for these words).\nSAID = {"cant_be_blocked": "can\'t be blocked", "cant_block": "can\'t block", "cant_attack": "can\'t attack"}\n',
'''# The engine's words for what a creature is, each with what the page and the log call it (the page draws signs for these).
SAID = {k: k.replace("_", " ") for k in (*P._KEYWORDS, "prowess")} | {"cant_be_blocked": "can't be blocked", "cant_block": "can't block"}
'''),
('            keywords=[SAID.get(k, k) for k in dict.fromkeys(_KEYWORDS) if has_ability(obj, k, state)],\n','            keywords=[said for k, said in SAID.items() if has_ability(obj, k, state)],\n'),
('        out["keywords"] = [SAID.get(k, k) for k in dict.fromkeys(_KEYWORDS) if has_ability(obj, k, state)]\n','        out["keywords"] = [said for k, said in SAID.items() if has_ability(obj, k, state)]\n'),
])
