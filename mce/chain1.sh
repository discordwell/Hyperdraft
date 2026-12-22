#!/bin/bash
while [ -z "$(cat /tmp/mce/base1.log)" ]; do sleep 5; done
/tmp/mce/F play base 1400 4 50000 all > /tmp/mce/base2.log 2>&1
/tmp/mce/F play base 1400 4 50000 all > /tmp/mce/base3.log 2>&1
