#!/bin/sh

TABLE=1090
PREF_MAIN=1088
PREF_TUN=1090
STATE=/etc/tomato-lite
DNSBAK=$STATE/dnsmasq.bak
TUN=${TUN:-tl0}
LAN=${LAN:-br-lan}
DNS_PORT=${DNS_PORT:-10853}
REDIR_PORT=${REDIR_PORT:-0}
NFT_TABLE=tomato_lite

if command -v flock >/dev/null 2>&1; then
	mkdir -p /var/lock
	exec 8>/var/lock/tomato-lite-net.lock
	i=0
	while ! flock -n 8; do
		[ $i -lt 30 ] || break
		sleep 1
		i=$((i + 1))
	done
fi

rules_del() {
	for p in $PREF_MAIN $PREF_TUN; do
		while ip -4 rule del pref $p 2>/dev/null; do :; done
		while ip -6 rule del pref $p 2>/dev/null; do :; done
	done
	ip -4 route flush table $TABLE 2>/dev/null
	ip -6 route flush table $TABLE 2>/dev/null
}

fw_allow() {
	nft list chain inet fw4 forward >/dev/null 2>&1 || return 0
	nft list chain inet fw4 forward | grep -q tomato-lite && return 0
	nft insert rule inet fw4 forward iifname "$TUN" counter accept comment "tomato-lite-rt"
	nft insert rule inet fw4 forward oifname "$TUN" counter accept comment "tomato-lite-rt"
}

fw_revoke() {
	nft -a list chain inet fw4 forward 2>/dev/null | sed -n 's/.*tomato-lite-rt.*# handle \([0-9]*\).*/\1/p' | while read -r h; do
		nft delete rule inet fw4 forward handle "$h"
	done
}

redir_del() {
	nft delete table ip $NFT_TABLE 2>/dev/null
	return 0
}

redir_up() {
	redir_del
	[ "$REDIR_PORT" -gt 0 ] 2>/dev/null || return 0
	nft -f - <<EOF || { echo "redirect not available, TCP uses TUN"; redir_del; }
table ip $NFT_TABLE {
	chain pre {
		type nat hook prerouting priority dstnat - 5; policy accept;
		iifname "$LAN" meta l4proto tcp fib daddr type local return
		iifname "$LAN" ip daddr { 0.0.0.0/8, 10.0.0.0/8, 100.64.0.0/10, 127.0.0.0/8, 169.254.0.0/16, 172.16.0.0/12, 192.168.0.0/16, 224.0.0.0/3 } return
		iifname "$LAN" meta l4proto tcp counter redirect to :$REDIR_PORT
	}
	chain in {
		type filter hook input priority filter - 5; policy accept;
		tcp dport $REDIR_PORT ct status & dnat == 0 drop
	}
}
EOF
}

tun_up() {
	rules_del
	ip -4 route replace default dev "$TUN" table $TABLE || return 1
	ip -4 rule add pref $PREF_MAIN lookup main suppress_prefixlength 0
	ip -4 rule add pref $PREF_TUN iif "$LAN" lookup $TABLE
	ip -6 rule add pref $PREF_TUN iif "$LAN" unreachable 2>/dev/null
	fw_allow
	redir_up
}

conf_file() {
	local d sec
	d=$(uci -q get dhcp.@dnsmasq[0].confdir)
	if [ -z "$d" ]; then
		sec=$(uci -q show dhcp.@dnsmasq[0] | sed -n '1s/^dhcp\.\([^.=]*\)=dnsmasq$/\1/p')
		d=/tmp/dnsmasq${sec:+.$sec}.d
	fi
	echo "${d%%,*}/tomato-lite.conf"
}

legacy_clean() {
	local nr srv s left
	case " $(uci -q get dhcp.@dnsmasq[0].server) " in
		*" 127.0.0.1#$DNS_PORT "*) ;;
		*) rm -f "$DNSBAK"; return 1 ;;
	esac
	srv=$(uci -q get dhcp.@dnsmasq[0].server)
	nr=""
	if [ -f "$DNSBAK" ]; then
		nr=$(sed -n 's/^noresolv=//p' "$DNSBAK")
		srv=$(sed -n 's/^server=//p' "$DNSBAK")
	fi
	uci -q delete dhcp.@dnsmasq[0].server
	left=""
	for s in $srv; do
		[ "$s" = "127.0.0.1#$DNS_PORT" ] && continue
		uci -q add_list dhcp.@dnsmasq[0].server="$s"
		left=1
	done
	if [ -n "$left" ] && [ "$nr" = 1 ]; then uci -q set dhcp.@dnsmasq[0].noresolv=1; else uci -q delete dhcp.@dnsmasq[0].noresolv; fi
	uci -q commit dhcp
	rm -f "$DNSBAK"
	return 0
}

dns_up() {
	local f
	legacy_clean
	f=$(conf_file)
	mkdir -p "${f%/*}"
	printf 'no-resolv\nserver=127.0.0.1#%s\n' "$DNS_PORT" > "$f"
	/etc/init.d/dnsmasq restart >/dev/null 2>&1
}

dns_down() {
	local f changed=""
	f=$(conf_file)
	[ -f "$f" ] && { rm -f "$f"; changed=1; }
	legacy_clean && changed=1
	[ -n "$changed" ] && /etc/init.d/dnsmasq restart >/dev/null 2>&1
	return 0
}

case "$1" in
	up)
		tun_up || exit 1
		dns_up
		;;
	down)
		for p in $(pidof hev-socks5-tunnel); do
			grep -q tomato-lite "/proc/$p/cmdline" 2>/dev/null && kill "$p"
		done
		fw_revoke
		redir_del
		rules_del
		dns_down
		;;
	*)
		echo "usage: $0 up|down" >&2
		exit 2
		;;
esac
exit 0
