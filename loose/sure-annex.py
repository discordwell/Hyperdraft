import sys; sys.path.insert(0,"~/wt/mtg")
import tests.ai.mtg.test_bot as T
lands=["Blooming Marsh","Blooming Marsh","Forest","Forest","Swamp"]; hand=["Bitter Triumph","Unholy Annex","Requiting Hex","Unholy Annex","Requiting Hex","Demon Wall","Ouroboroid"]
g,me,did=T._whole_turn({"board":[*lands,"Qarsi Revenant","Unholy Annex"],"hand":hand},{"life":7,"board":[("Harvester of Misery",{"sick":True})]})
print(did,{p:x.life for p,x in g.state.players.items()},g.turn_manager.phase,[g.state.objects[o].name for o in g.state.zones["battlefield"].objects])
