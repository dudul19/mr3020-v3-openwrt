E=$(printf '\033')

W=40

ui_rep() {
	local c="$1" n="$2" s=""
	while [ "$n" -gt 0 ]; do s="$s$c"; n=$((n - 1)); done
	printf %s "$s"
}

ui_clear() { printf '%s[H%s[2J' "$E" "$E"; }
ui_line() { ui_rep - $W; echo; }
ui_eq() { ui_line; }
ui_ds() { ui_line; }
ui_say() {
	printf '%s\n' "$*" | awk '{
		n = split($0, w, " "); l = ""
		for (i = 1; i <= n; i++) {
			if (l != "" && length(l) + 1 + length(w[i]) > 38) { print "  " l; l = w[i] }
			else l = (l == "" ? w[i] : l " " w[i])
		}
		print "  " l }'
}
ui_text() { ui_say "$2"; }
ui_blank() { echo; }
ui_head() { ui_line; ui_say "$1${2:+ $2}"; }
ui_row() { printf '  %-13s%s\n' "$1" "$2"; }
ui_item() { printf '  %s) %s%s\n' "$1" "$2" "${3:+ [$3]}"; }
ui_wait() { printf '  %-13s...\r' "$1"; }

ui_ask() {
	printf '  %s' "$1"
	read -r ANS
}

ui_pause() {
	printf '  enter untuk kembali'
	read -r _
}

ui_size() {
	awk -v k="$1" 'BEGIN {
		if (k >= 1048576) printf "%.1f GB", k / 1048576
		else if (k >= 1024) printf "%.1f MB", k / 1024
		else printf "%d KB", k
	}'
}
