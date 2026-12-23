#!/bin/sh
set -e

DEV="$1"
SETTINGS="$2"
SWAP_MB="${SWAP_MB:-512}"

if [ -z "$DEV" ]; then
	echo "Pakai: sudo sh $0 /dev/sdX [pengaturan.tgz]"
	echo
	echo "Flashdisk yang terdeteksi:"
	lsblk -d -o NAME,SIZE,TRAN,MODEL | awk 'NR==1 || $3=="usb"'
	exit 1
fi

[ "$(id -u)" = 0 ] || { echo "Jalankan dengan sudo."; exit 1; }
[ -b "$DEV" ] || { echo "$DEV bukan perangkat blok."; exit 1; }
[ "$(lsblk -dno TRAN "$DEV")" = usb ] || { echo "$DEV bukan flashdisk USB, dibatalkan."; exit 1; }
[ -z "$SETTINGS" ] || [ -f "$SETTINGS" ] || { echo "File $SETTINGS tidak ada."; exit 1; }

case "$DEV" in
	*[0-9]) P="${DEV}p" ;;
	*) P="$DEV" ;;
esac

echo "Flashdisk ini akan DIHAPUS SELURUHNYA:"
lsblk -o NAME,SIZE,MODEL,LABEL,FSTYPE "$DEV"
echo
printf "Ketik HAPUS untuk lanjut: "
read -r ok
[ "$ok" = HAPUS ] || { echo "Dibatalkan."; exit 1; }

for p in $(lsblk -lno NAME "$DEV" | tail -n +2); do
	umount "/dev/$p" 2>/dev/null || true
done

wipefs -a "$DEV" >/dev/null
sfdisk -q "$DEV" <<EOF
label: dos
,${SWAP_MB}M,82
,,83
EOF
partprobe "$DEV" 2>/dev/null || true
udevadm settle 2>/dev/null || sleep 2

mkswap -L MR3020SWAP "${P}1" >/dev/null
mkfs.ext4 -q -F -L MR3020ROOT "${P}2"

M=$(mktemp -d)
mount "${P}2" "$M"
mkdir -p "$M/upper" "$M/work"
if [ -n "$SETTINGS" ]; then
	tar -C "$M" -xzf "$SETTINGS"
	echo "Pengaturan router disalin ke flashdisk."
fi
sync
umount "$M"
rmdir "$M"

echo
lsblk -o NAME,SIZE,LABEL,FSTYPE "$DEV"
echo
echo "Selesai. Cabut flashdisk, colok ke MR3020, lalu restart router."
