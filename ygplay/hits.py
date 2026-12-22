import re,inspect
from src.engine import yugioh_core as Y
print(inspect.getsource(Y.begin_turn)); 
print([n for n in dir(Y) if 'control' in n or 'steal' in n or 'take' in n or 'home' in n])
