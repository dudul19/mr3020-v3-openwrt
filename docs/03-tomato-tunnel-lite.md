# 3. Tomato Tunnel Lite

[Kembali ke daftar isi](../README.md)

Tunnel Xray ringan untuk semua perangkat yang tersambung ke router, dengan halaman LuCI sendiri.

| | |
|---|---|
| Protokol | VLESS, VMess, Trojan |
| Transport | WebSocket, HTTPUpgrade, TCP, dengan atau tanpa TLS |
| Akun | 1 akun |
| Menu | Services › Tomato Tunnel Lite |

## Tampilan

_(screenshot menyusul: Status, tab Account, Network, Log, About, dan tampilan di HP)_

- **Status**: tunnel, Last check, akun, memori, tipe, dan server (disamarkan, tanpa port).
- **Account**: semua isian koneksi dalam satu daftar. Tempel link `vless://`, `vmess://` atau `trojan://` di Import link lalu tekan Fill.
- **Network**: DNS server dan Block QUIC.
- **Log**: catatan terakhir Tomato Tunnel Lite.
- **About**: versi, pembuat, dan lisensi.

## Hasil di MR3020 v3

| | Tomato Tunnel Lite 1.0.0 | Tomato Tunnel Lite 1.1.0 |
|---|---|---|
| Kecepatan (modem di USB 1.1) | 5,4–6,8 Mbps | 7,2 Mbps |
| CPU router | 78–89% | 54% |
| RAM Tomato Tunnel Lite | 5,6 MB | 1,6 MB |

Di router ini kecepatan dibatasi USB 1.1, jadi yang berubah terutama sisa CPU.

## Paket untuk OpenWrt 24.10 lain

```sh
opkg install /tmp/luci-app-tomato-lite_<versi>_mipsel_24kc.ipk
```

Butuh `kmod-tun`, `ip-tiny` atau `ip-full`, `libmbedtls21`, dan `firewall4`.
