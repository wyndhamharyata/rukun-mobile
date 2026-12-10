#!/bin/sh
# Opens a link the way a tap does: a BROWSABLE VIEW intent with no package, so Android runs the App Link check.
# The device shell would read `#` as a comment, so the link goes over in single quotes.
exec adb -s "${ANDROID_SERIAL:-emulator-5554}" shell am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "'$1'"
