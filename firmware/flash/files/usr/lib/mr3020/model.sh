mr3020_model() {
	local m
	m=$(sed -n 's/.*TL-\([A-Z0-9]*\).*/\1/p' /tmp/sysinfo/model 2>/dev/null)
	echo "${m:-MR3020}"
}
