import sys; C=['Druid','Hunter','Mage','Paladin','Priest','Rogue','Shaman','Warlock','Warrior']; k=sys.argv[1:]
print(','.join(f'{a}-{b}' for i,a in enumerate(C) for b in C[i+1:] if a in k or b in k))
