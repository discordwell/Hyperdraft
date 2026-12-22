from cut import *
A='ironclad_foreman smelter_frame salvager_7 foundryman plant_foreman iron_spire tungsten_walker apex_hulk carbon_steel_drudge forge_δ mirthbot_1 heavy_assembly'.split()
B='conga_constructor joyful_walker crowd_marcher hum_swarm_alpha magenta_buzzer linked_crawler sparkbot tinkerling whirring_initiate quickforge_drudge affection_bot skitterswarm'.split()
for nm,L in (('a',A),('b',B)):
    sheet([(n,on(load(n),isnet(load(n)))) for n in L],f'try_{nm}.jpg')
