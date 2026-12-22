import sys; sys.path.insert(0,'~/wt/scp'); sys.path.insert(0,'~/wt/scp/tests/table')
import test_match as T, json
for f in (T.test_a_preview_is_what_happens,T.test_undo_gives_back_the_board_and_the_same_future,T.test_a_match_is_its_setup_and_its_moves,T.test_steps_only_grow_and_each_has_a_board):
    try: f('scp'); print('ok',f.__name__)
    except Exception as e:
        import traceback; traceback.print_exc(limit=-4)
