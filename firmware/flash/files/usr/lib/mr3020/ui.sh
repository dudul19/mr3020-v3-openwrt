E=$(printf '\033')
C0="$E[0m"
CD="$E[38;2;125;136;147m"
CA="$E[38;2;46;196;182m"
CH="$E[1;38;2;255;255;255m"
CG="$E[38;2;95;211;138m"
CY="$E[38;2;232;176;74m"
CR="$E[38;2;255;112;112m"
CB="$E[38;2;127;184;255m"
W=40

ui_len() {
	printf %s "$1" | sed 's/✓/x/g;s/·/x/g;s/›/x/g;s/═/x/g;s/┄/x/g;s/▌/x/g' | awk '{ n += length($0) } END { print n + 0 }'
}

ui_rep() {
	local c="$1" n="$2" s=""
	while [ "$n" -gt 0 ]; do s="$s$c"; n=$((n - 1)); done
	printf %s "$s"
}

ui_clear() { printf '%s[H%s[2J' "$E" "$E"; }
ui_eq() { printf '%s%s%s\n' "$CA" "$(ui_rep ═ $W)" "$C0"; }
ui_ds() { printf '%s%s%s\n' "$CD" "$(ui_rep ┄ $W)" "$C0"; }
ui_text() { printf '%s%s%s\n' "$1" "$2" "$C0"; }
ui_blank() { echo; }

ui_head() {
	local n=$((W - $(ui_len "$1") - $(ui_len "$2")))
	[ $n -lt 1 ] && n=1
	printf '%s%s%s%s%s%s%s\n' "$CH" "$1" "$C0" "$(ui_rep ' ' $n)" "$CD" "$2" "$C0"
}

ui_row() {
	local n=$((W - $(ui_len "$1") - $(ui_len "$2") - 2))
	[ $n -lt 1 ] && n=1
	printf '%s %s%s%s %s%s%s\n' "$1" "$CD" "$(ui_rep · $n)" "$C0" "${3:-}" "$2" "$C0"
}

ui_item() {
	local k="[$1]"
	if [ -z "$3" ]; then
		printf '%s%s%s %s\n' "$CA" "$k" "$C0" "$2"
		return
	fi
	local n=$((W - ${#k} - $(ui_len "$2") - $(ui_len "$3") - 3))
	[ $n -lt 1 ] && n=1
	printf '%s%s%s %s %s%s%s %s%s%s\n' "$CA" "$k" "$C0" "$2" "$CD" "$(ui_rep · $n)" "$C0" "${4:-$CD}" "$3" "$C0"
}

ui_ask() {
	printf '%s' "$1"
	read -r ANS
}

ui_pause() {
	printf '%senter untuk kembali%s' "$CD" "$C0"
	read -r _
}

ui_size() {
	awk -v k="$1" 'BEGIN {
		if (k >= 1048576) printf "%.1f GB", k / 1048576
		else if (k >= 1024) printf "%.1f MB", k / 1024
		else printf "%d KB", k
	}'
}
