import json
exec(open("/tmp/stone/mk_yg.py").read().split("json.dump")[0])
keep={"Hard clears away its own cards","Hard looks for no win","a sorcerer banishes his own sheep","the same answers tell what is hidden"}
f=[x for x in f if x["name"] in keep]
M="tests/table/test_minecraft_rules.py"
def G(name,file,old,new,tests): f.append(dict(name=name,file=file,old=old,new=new,tests=tests))
G("guest's line breaks at what the table answers",T,"    def forced(self, game: Any, decision: Decision, moves: list[Action]) -> Optional[Action]:","    def forced(self, game: Any, decision: Decision, moves: list[Action]) -> Optional[Action]:\n        return None",["tests/table/test_yugioh_bots.py","tests/table/test_yugioh_promises.py"])
G("Metamorphosis brings anybody",C,"def may_come(self, seat: int) -> int:","def may_come(self, seat: int) -> int:\n        return self.room(seat)",YC)
G("a guess wrong deals anything",C,"def could_hide(d: Duel, seat: int) -> list[str]:","def could_hide(d: Duel, seat: int) -> list[str]:\n    return [c for c in d.lists[seat]]",YP)
G("battle ends not after a summon",C,"def ends_battle(d: Duel, move: Move) -> bool:","def ends_battle(d: Duel, move: Move) -> bool:\n    return False",YP)
G("their hidden card is known to who reads",T,"known = side == me or m.pos != SET or m.id in d.known","known = True",YP)
json.dump(f,open("/tmp/stone/yg2.json","w"))
