import sys; sys.path.insert(0,'~/wt/yugioh-balance')
from tests.yugioh_scene import Scene
# Monarchs: the Frog given for the Vortex is back the same turn, and food for a king
s=Scene(hand=["Lightning Vortex","Treeborn Frog","Raiza the Storm Monarch"],theirs=["Luster Dragon","Vorse Raider"],their_backs=["Waboku"])
s.do("play","Lightning Vortex").pick("Treeborn Frog"); print('theirs',s.at("their Luster Dragon"),s.at("their Vorse Raider"),'frog',s.at("Treeborn Frog"),'may come',s.can("call","Treeborn Frog"))
s.do("call","Treeborn Frog"); print('king moves',s.moves("summon","Raiza the Storm Monarch"))
# Dragons
s=Scene(hand=["Lightning Vortex","The White Stone of Legend","Trade-In"],theirs=["Luster Dragon"],deck=["Blue-Eyes White Dragon","Sangan","Sangan"])
print('stone', s.do("play","Lightning Vortex").pick("The White Stone of Legend").at("Blue-Eyes White Dragon"))
# Raigeki Break with the Serpent
s=Scene(backs=["Raigeki Break"],hand=["Sinister Serpent","Sangan"],theirs=["Luster Dragon"],their_backs=["Gravity Bind"])
print('break moves',s.moves("play","Raigeki Break"))
# Book of Moon and Nobleman
s=Scene(hand=["Book of Moon","Nobleman of Crossout"],mine=["Luster Dragon"],theirs=["Thousand-Eyes Restrict"])
print('attacks before',s.moves("attack")); s.do("play","Book of Moon","their Thousand-Eyes Restrict"); print('after',s.moves("attack"), s.moves("play","Nobleman of Crossout"))
