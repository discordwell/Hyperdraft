exec(open('/tmp/clk_edit2.py').read().split("edit('src/table")[0])
edit('src/table/guides/clankers/game.md',[("What is left of a hit goes on into the workshop, blocked or not.","What is left of an attack goes on into the workshop, blocked or not.")])
edit('src/table/guides/clankers/forge.md',[("and the robot may be exhausted when it swings.","and the robot may be exhausted when it swings. Aimed at a robot, what is left of it still goes on into the workshop.")])
edit('docs/cards/clankers.md',[("A block stops as much as the blocker has body.","A block stops as much as the blocker has body. What is left of a card's hit on a robot goes nowhere, unless the card says so, as Big Swing does.")])
edit('src/engine/clankers_core.py',[("- **What is left of an attack goes on into the workshop**, blocked or not.\n","- **What is left of an attack goes on into the workshop**, blocked or not. What a card's hit leaves does so only where\n  the card says it.\n")])
F='src/cards/clankers/CLAN/data/'
edit(F+'forge.py',[('"What its robot gets through to the workshop is doubled."','"What its attack gets through to the workshop is doubled."'),
 ('"Before its robot hits another, it cuts the outermost part off it."','"Before its robot fights another, it cuts the outermost part off it."')])
edit(F+'mirth.py',[('" Before its robot hits another, it cuts the outermost part off it."','" Before its robot fights another, it cuts the outermost part off it."')])
edit(F+'ethos.py',[('"Its robot hits the chassis, past every part on it."','"In a fight its robot hits the chassis, past every part on it."')])
edit(F+'bulwark.py',[('"No robot gets more than 5 through to your workshop."','"No attacking robot gets more than 5 through to your workshop."')])
