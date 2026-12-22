#!/bin/bash
# cc.sh files...   compile with mypyc --disable-error-code=func-returns-value --disable-error-code=dict-item --disable-error-code=misc in place (run in the scratch tree)
. /tmp/strong/venv/bin/activate
mypyc --disable-error-code=func-returns-value --disable-error-code=dict-item --disable-error-code=misc --disable-error-code=operator --disable-error-code=index --disable-error-code=union-attr --disable-error-code=misc --disable-error-code=arg-type --disable-error-code=call-overload --disable-error-code=assignment --disable-error-code=attr-defined --disable-error-code=var-annotated --disable-error-code=return-value --ignore-missing-imports "$@" 2>&1 | grep -E "error|warning:" | head -30
