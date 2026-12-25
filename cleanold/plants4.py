import sys; sys.path.insert(0,'/tmp/cleanold'); from plant import plant
import re
A=['tests/test_old_addresses.py']; G=['tests/test_old_games.py']; N=['tests/test_names_exist.py']
plant('both walls of the library','src/cards/interceptor_helpers.py',"""            source = state.objects.get(source_id)
            if not source or source.zone != ZoneType.BATTLEFIELD:
                return False
            target_id = event.payload.get('object_id')""","""            source = state.objects.get(source_id)
            target_id = event.payload.get('object_id')""",['tests/test_magic_rules.py'])
plant('enum name','src/engine/combat.py',"EventType.DAMAGE","EventType.DAMAGEZ",N)
