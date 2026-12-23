#!/bin/sh
set -e
cd "$(dirname "$0")/.."
SRC=firmware/flash/files
VER=$(sed -n 's/^VER=//p' $SRC/usr/bin/setup)
[ -n "$VER" ] || { echo "VER tidak ditemukan di setup"; exit 1; }
for f in usr/bin/setup usr/lib/mr3020/ui.sh usr/sbin/siapkan-flashdisk usr/share/mr3020/catalog; do
	sh -n "$SRC/$f" 2>/dev/null || [ "${f##*/}" = catalog ] || { echo "error sintaks: $f"; exit 1; }
done
mkdir -p menu
echo "$VER" > menu/VERSION
sha256sum $SRC/usr/bin/setup $SRC/usr/lib/mr3020/ui.sh $SRC/usr/sbin/siapkan-flashdisk $SRC/usr/share/mr3020/catalog > menu/sha256sums
echo "menu $VER siap, commit folder menu/ dan $SRC"
