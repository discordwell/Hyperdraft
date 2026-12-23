#!/bin/bash
# restart the desk browser, back in the same match
id=$(./d <<<'return ID+" "+G'); ./down desk >/dev/null; ./up desk; set -- $id; ./d <<<"await go('$1','$2'); return 'again $1'"
