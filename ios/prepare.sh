#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p Preview
# This development build must never read or write live shifts.
sed '/cdn.jsdelivr.net.*supabase/d' ../index.html > Preview/index.html
cp ../kitt.html ../tracker-tabs.css ../icon.svg Preview/
xcodegen generate
