cd ~/lab/clankers-even; . ~/venv/bin/activate; P=${P:-5}
r() { python try.py x7 $1 free $2 7001 $P REGULAR ${@:3} | sed 's/free //;s/ REGULAR//;s/mirth v bulwark, mirth wins:/M-B/;s/forge v bulwark, forge wins:/F-B/;s/ethos v bulwark, ethos wins:/E-B/;s/forge v mirth, forge wins:/F-M/;s/forge v ethos, forge wins:/F-E/;s/ethos v mirth, ethos wins:/E-M/'; }
r forge-bulwark,forge-mirth,mirth-bulwark 800
for i in Anvil_Drone BUZZSAW_MK-III Big_Swing Sacrificial_Plating Buzzsaw_Arm Apex_Hulk; do r forge-bulwark,forge-mirth 800 list.forge=Tungsten_Carapace-1/$i+1; done
