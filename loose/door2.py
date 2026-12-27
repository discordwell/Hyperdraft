def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)

sub('src/engine/priority.py',[
('''                # DSK Impending: alternate cast cost from hand. The
''','''                # A room is cast as either door: its first is the plain cast above.
                door = second_door(card)
                if door is not None:
                    door_cost = get_effective_mana_cost(card, player_id, self.state, base_cost=ManaCost.parse(door.cost))
                    if self._can_cast(card, player_id, cost_override=door_cost):
                        actions.append(LegalAction(
                            type=ActionType.CAST_SPELL,
                            card_id=card_id,
                            ability_id="hand:door",
                            description=f"Cast {door.name}",
                            requires_mana=not door_cost.is_free(),
                            mana_cost=door_cost,
                        ))

                # DSK Impending: alternate cast cost from hand. The
'''),
('''        elif action.ability_id == "hand:impending" and is_impending_castable_from_hand(card, self.state, action.player_id):
''','''        elif action.ability_id == "hand:door" and card.zone == ZoneType.HAND and second_door(card) is not None:
            paid_cost = ManaCost.parse(second_door(card).cost)
        elif action.ability_id == "hand:impending" and is_impending_castable_from_hand(card, self.state, action.player_id):
'''),
('''            cast_from = card.zone  # the stack takes it from there
''','''            if (both := doors(card)):
                card.state.cast_door = both[action.ability_id == "hand:door"].name

            cast_from = card.zone  # the stack takes it from there
'''),
])
sub('src/cards/interceptor_helpers.py',[
('''    On ETB the setup:
      1. Initializes ``obj.state.unlocked_doors = []``.
      2. Fires an UNLOCK_DOOR event for ``door1_name`` (Door 1 enters
         unlocked by default — cast-time door selection is engine gap).
      3. Registers an UNLOCK_DOOR REACT interceptor that emits the door's
         unlock effect events whenever the matching door is unlocked.
      4. Registers a sorcery-speed activated ability for door2_cost that
         emits UNLOCK_DOOR for door2.
      5. Calls ``extra_setup`` for any extra interceptors (continuous
''','''    On ETB the setup:
      1. Initializes ``obj.state.unlocked_doors = []``.
      2. Fires an UNLOCK_DOOR event for the door it was cast as
         (``rooms.cast_as``), the first one when nobody cast it.
      3. Registers an UNLOCK_DOOR REACT interceptor that emits the door's
         unlock effect events whenever the matching door is unlocked.
      4. Registers, for each door, that its controller may unlock it for its
         cost as a sorcery could be cast (a special action: no stack).
      5. Calls ``extra_setup`` for any extra interceptors (continuous
'''),
('''            sorcery_speed=True,
            once_per_turn=False,
            precondition_fn=lambda o, st: not is_door_unlocked(o, door2_name),
        )

        # As it enters, Door 1 is unlocked (no trigger: a door's own "When you unlock this door" is one).
''','''            sorcery_speed=True,
            once_per_turn=False,
            precondition_fn=lambda o, st: not is_door_unlocked(o, door2_name),
        ).special = True
        first = next(iter(doors(obj)), None)
        if first is not None:
            _register_first_door(obj, first)

        # As it enters, the door it was cast as is unlocked (a door's own "When you unlock this door" triggers on that).
'''),
('''                    payload={"object_id": obj.id, "door_name": door1_name},
''','''                    payload={"object_id": obj.id, "door_name": as_cast.name if (as_cast := cast_as(obj)) else door1_name},
'''),
('''def make_room_setup(
''','''def _register_first_door(obj: GameObject, door: Any) -> None:
    """The first door of a room that was cast as its second."""
    from src.engine.activated import register_activated_ability

    def unlock(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.UNLOCK_DOOR, payload={"object_id": o.id, "door_name": door.name}, source=o.id,
                      controller=o.controller)]

    register_activated_ability(obj, cost=door.cost, effect_fn=unlock, description=f"{door.cost}: Unlock {door.name}",
                               sorcery_speed=True, precondition_fn=lambda o, st: not is_door_unlocked(o, door.name)).special = True


def make_room_setup(
'''),
])
sub('src/engine/activated.py',[
('''    # Marvin-style ability mirror marker. When True, this ActivatedAbility is
''','''    # A special action (CR 116.2, unlocking a room's door): what it does happens at once, without the stack.
    special: bool = False

    # Marvin-style ability mirror marker. When True, this ActivatedAbility is
'''),
])
sub('src/engine/priority.py',[
('''        if self.stack:
            self.stack.push(StackItem(
                id="",
                type=StackItemType.ACTIVATED_ABILITY,
                source_id=source.id,
                controller_id=action.player_id,
                chosen_targets=action.targets,
                resolve_fn=_resolve_activated,
''','''        if ability.special:
            record_activation(ability, self.state)
            return events + _resolve_activated(action.targets, self.state)
        if self.stack:
            self.stack.push(StackItem(
                id="",
                type=StackItemType.ACTIVATED_ABILITY,
                source_id=source.id,
                controller_id=action.player_id,
                chosen_targets=action.targets,
                resolve_fn=_resolve_activated,
'''),
])
