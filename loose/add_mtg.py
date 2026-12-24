p='~/wt/wiki-frame/src/wiki/about/mtg.py'; s=open(p).read()
i=s.index('# ------------------------------------------------------------------------------------------------ and by hand')
s=s[:i]+'''# --------------------------------------------------------------------------------------- what takes each of them away

#: The least burn that brings down so much toughness.
ENOUGH = {1: "Shock", 2: "Shock", 3: "Lightning Strike", 4: "Sear"}
#: What there is to mind about a creature besides its size.
_MIND = {
    "Hexing Squelcher": "Aiming at it costs you 2 life, and at each other creature of theirs too, so it goes first.",
    "The Unagi of Kyoshi Island": "Aiming at it costs you 4 mana more, or your spell is countered. Day of Judgment and Ultima aim at nobody.",
    "Ouroboroid": "Do it at once: at each attack of theirs it makes all their creatures bigger, and those counters stay.",
    "Badgermole Cub": "Do it early: it gives them mana. The land it woke stays.", "Llanowar Elves": "Do it in the first turns or not at all: later the mana it gives matters little.",
    "Bristly Bill, Spine Sower": "Do it early: with each land of theirs a creature grows.", "Sazh's Chocobo": "Do it early: it grows with each land of theirs, and that stays.",
    "Deep-Cavern Bat": "When it is gone, you get back the card it took.",
    "Nova Hellkite": "Cast with warp it leaves by itself at the end of the turn, so spend nothing on it then.",
    "Quantum Riddler": "Cast with warp it leaves by itself at the end of the turn, so spend nothing on it then.",
    "Mightform Harmonizer": "Cast with warp it leaves by itself at the end of the turn. Otherwise do it before their next land doubles something.",
    "Craterhoof Behemoth": "What it gave the others stays to the end of that turn all the same. So kill the small ones before it comes, for it counts them.",
    "Qarsi Revenant": "In their graveyard it can still make another creature strong, so The End, which exiles it, is best.",
    "Doomsday Excruciator": "It gives them a card more each turn, so do not wait.",
    "Demon Wall": "Without a counter on it it cannot attack, so you can leave it alone.",
    "Keen-Eyed Curator": "With four kinds of cards exiled it is a 7/7, so do it early.",
}


def creatures() -> list[str]:
    return [n for n in _ALL if any(t.name == "CREATURE" for t in ALL_CARDS[n].characteristics.types)]


def takes(name: str) -> list[str]:
    """The spells that take one creature away, whatever its toughness, and may be aimed at this one."""
    small = sum(int(s) if s.isdigit() else 1 for s in re.findall(r"\\{(.+?)\\}", ALL_CARDS[name].mana_cost)) <= 2
    return ["Bitter Triumph", "Get Lost", *(["Requiting Hex"] if small else []), *(["Shoot the Sheriff"] if name not in outlaws() else [])]


def _beat(name: str) -> Row:
    c, text = ALL_CARDS[name].characteristics, ALL_CARDS[name].text or ""
    first = text.split("\\n")[0].lower()
    says = [f"It is a {c.power}/{c.toughness}" + (f": {ENOUGH[c.toughness]} is enough for it, and so {'are' if len(takes(name)) > 1 else 'is'} {listed(takes(name))}." if c.toughness in ENOUGH else
                                                  f", too large for most burn. Take {listed(takes(name), 'or')}.")]
    if name in outlaws():
        says.append("Shoot the Sheriff does not get it, because it is an outlaw.")
    if re.match(r"flying", first):
        says.append("Only a creature with flying or reach can block it.")
    elif re.search(r"^menace", text, re.I | re.M):
        says.append("It takes two creatures to block it.")
    elif c.toughness >= 4 and name not in _MIND:
        says.append("Or block it with two together.")
    if name in _MIND:
        says.append(_MIND[name])
    return (name, f"How do I beat {name}?", " ".join(says), f"how do i get rid of {name}", f"what kills {name}", f"how do i stop {name}", f"how do i block {name}")


def _rid(name: str) -> Row:
    """Of an enchantment."""
    small = len(re.findall(r"\\{[WUBRG]\\}", ALL_CARDS[name].mana_cost)) == 1 and "{2}" not in ALL_CARDS[name].mana_cost
    by = ["Get Lost", "Maelstrom Pulse", "Aang's Iceberg", "Vivien Reid", *(["Seam Rip"] if small else [])]
    back = " What it took comes back then." if "until this enchantment leaves" in ALL_CARDS[name].text else " The Treefolk that are there stay." if name == "Sapling Nursery" else ""
    return (name, f"How do I get rid of {name}?", f"With {listed([n for n in by if n != name], 'or')}. Marang River Regent sends it back to their hand, and Negate stops it while it is cast. What kills creatures does nothing to it.{back}",
            f"what destroys {name}", f"how do i beat {name}", f"how do i stop {name}")


'''+s[i:]
s=s.replace('''        *(_early(n) for n in _ALL if "unless you control two or fewer other lands" in (ALL_CARDS[n].text or "")),
''','''        *(_early(n) for n in _ALL if "unless you control two or fewer other lands" in (ALL_CARDS[n].text or "")),
        *(_beat(n) for n in creatures()), *(_rid(n) for n in _ALL if any(t.name == "ENCHANTMENT" for t in ALL_CARDS[n].characteristics.types)),
        ("Vivien Reid", "How do I get rid of Vivien Reid?", "Attack her: each point of damage takes 1 of her loyalty, and at 0 she is gone. Sear takes 4 at once. Bitter Triumph, Get Lost, The End and Maelstrom Pulse take her away whole.",
         "how do i beat vivien reid", "what stops vivien reid", "what kills vivien reid"),
''')
open(p,'w').write(s)
