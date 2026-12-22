exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
p='src/ai/mtg/port.py'
s=open(p).read()
i=s.index("def _apply_attack("); j=s.index("def chosen(ids: list)",i)
new='''def _paired(action_id: str) -> list[list[str]]:
    return [p.split(">") for p in action_id.partition(":")[2].split(",") if p]


def _attack_refused(game: Any, seat: str, pairs: list[list[str]]) -> str:
    """Why these attackers may not be declared, or nothing."""
    if any(len(p) != 2 for p in pairs):
        return "Unknown attack"
    cm, defenders, seen = game.combat_manager, _defenders_of(game, seat), set()
    for attacker, target in pairs:
        if attacker in seen:
            return f"{_name(game, attacker)} can attack only once"
        seen.add(attacker)
        if not cm._can_attack(attacker, seat):
            return f"{_name(game, attacker)} can't attack now"
        if target not in defenders:
            return f"{_name(game, attacker)} can't attack {_name(game, target)}"
    return ""


def _apply_attack(game: Any, d: Decision, action_id: str) -> tuple[bool, str]:
    pairs = _paired(action_id)
    if refused := _attack_refused(game, d.seat, pairs):
        return False, refused
    _decided(game)
    _attacks_declared(game, [AttackDeclaration(attacker_id=a, defending_player_id=t) for a, t in pairs])
    return True, ""


def _block_refused(game: Any, seat: str, pairs: list[list[str]]) -> str:
    """Why these blockers may not be declared, or nothing."""
    if any(len(p) != 2 for p in pairs):
        return "Unknown blocks"
    blockers = [b for b, _ in pairs]
    if len(set(blockers)) != len(blockers):
        return "A creature can block only one attacker"
    legal, attackers = set(game.combat_manager._get_legal_blockers(seat)), set(_relevant_attackers(game, seat))
    for blocker, attacker in pairs:
        if blocker not in legal:
            return f"{_name(game, blocker)} can't block"
        if attacker not in attackers:
            return f"{_name(game, attacker)} is not attacking you"
    refused = game.combat_manager.check_blocks(seat, [BlockDeclaration(b, a) for b, a in pairs])[1]
    return refused[0][1] if refused else ""


def _apply_block(game: Any, d: Decision, action_id: str) -> tuple[bool, str]:
    pairs = _paired(action_id)
    if refused := _block_refused(game, d.seat, pairs):
        return False, refused
    _decided(game)
    _blocks_declared(game, [BlockDeclaration(b, a) for b, a in pairs])
    return True, ""


'''
s=s[:i]+new+s[j:]
open(p,'w').write(s)
sub(p,[('''    def apply(self, game: Any, a: Action, listed: Optional[list] = None) -> Result:
''','''    def named(self, game: Any, move_id: str) -> Optional[Action]:
        """The move of this id, for one of the attacks, blocks and selections that ``legal`` leaves out: on a wide board
        there are more than ``MAX_LISTED``."""
        d, kind = self.decision(game), move_id.partition(":")[0]
        if d is None:
            return None
        if kind == d.kind == "attack" and not _attack_refused(game, d.seat, pairs := _paired(move_id)):
            return Action(move_id, "", "attack", attackers=tuple(a for a, _ in pairs), targets=tuple(t for _, t in pairs))
        if kind == d.kind == "block" and not _block_refused(game, d.seat, pairs := _paired(move_id)):
            return Action(move_id, "", "block", blocks=tuple((b, a) for b, a in pairs))
        choice = game.state.pending_choice
        if kind == "choose" and d.kind in ("choice", "target") and choice is not None and choice.validate_selection(selection(move_id))[0]:
            return Action(move_id, "", "choose")
        return None

    def apply(self, game: Any, a: Action, listed: Optional[list] = None) -> Result:
''')])
sub('src/table/games/mtg.py',[('''class _BotPort(_Watched, P.MTGPort):
    pass
''','''class _BotPort(_Watched, P.MTGPort):
    def named(self, game: Any, move_id: str) -> Optional[Action]:
        a = super().named(game, move_id)
        return a and Words(game, _readers(game)[0]).moves([a], P.PORT.decision(game).seat)[0]
''')])
