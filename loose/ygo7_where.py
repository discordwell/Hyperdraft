import re
src = open('src/cards/yugioh/core_cards.py').read().split('\n')
for i, l in enumerate(src, 1):
    if re.search(r'Y\.(summon|land|token|give|arrive|turn_up)\(', l): print(i, l.strip()[:170])
