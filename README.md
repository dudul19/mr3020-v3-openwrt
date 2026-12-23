# OpenWrt untuk TP-Link TL-MR3020 v3

Catatan perjalanan mengubah TP-Link TL-MR3020 v3 menjadi router saku dengan OpenWrt 24.10 dan Tomato Tunnel Lite: dari ubahan hardware, pasang firmware, sampai exroot dan swap di flashdisk.

> [!WARNING]
> **Risiko ditanggung sendiri.** Membongkar router, menyolder, dan memasang firmware pihak ketiga bisa merusak router dan menghilangkan garansi. Semua yang ditulis di sini dicoba di satu unit milik sendiri. Hasil di unit lain bisa berbeda.

![Halaman Overview OpenWrt di MR3020 v3](docs/img/luci-overview.png)

## Daftar isi

1. [Jumper 5V langsung ke USB-A](docs/01-jumper-5v-usb.md)
2. [Pasang firmware](docs/02-pasang-firmware.md)
3. [Tomato Tunnel Lite](docs/03-tomato-tunnel-lite.md)
4. [Exroot dan swap di flashdisk](docs/04-exroot-swap.md)
5. [Paket tambahan](docs/05-paket-tambahan.md)

## Router ini

| | TL-MR3020 v3 |
|---|---|
| Chip | MediaTek MT7628NN, 580 MHz, 1 core |
| RAM | 64 MB |
| Flash | 8 MB |
| USB | 1 port USB 2.0 |
| LAN | 1 port 100 Mbps |
| WiFi | 2,4 GHz 802.11n 2x2 |
| Listrik | 5 V lewat mini-USB |

Cek stiker di bawah router: semua yang ada di sini **hanya untuk v3**.

## Pilihan firmware

| Firmware | Isi | Untuk siapa |
|---|---|---|
| **Standar** | OpenWrt 24.10 + LuCI + Tomato Tunnel Lite | Pakai langsung tanpa flashdisk |
| **Exroot** | Standar + exroot + swap + opkg | Butuh paket tambahan (vnstat, watchcat, dan lain-lain) dan punya USB hub + flashdisk |
| **Paket saja** | `luci-app-tomato-lite_<versi>_mipsel_24kc.ipk` | Sudah memakai OpenWrt 24.10 sendiri |

Semua file ada di [Releases](../../releases) beserta `sha256sums`. Firmware Exroot memakai kernel yang dibuild sendiri supaya swap bisa jalan, jadi kmod dari repo resmi OpenWrt tidak bisa dipasang di firmware itu (keterangannya di [Exroot dan swap](docs/04-exroot-swap.md)).

## Pengaturan bawaan

| | |
|---|---|
| LuCI | http://192.168.1.1, user `root`, tanpa password |
| WiFi | `Tomato-WRT`, password `tomatowrt` |
| Internet | USB tethering Android (`usb0`) atau modem HiLink (`eth1`) |
| Port Ethernet | LAN |
| Tomato Tunnel Lite | Mati sampai akun diisi dan Start ditekan |

## Isi repo

| Folder | Isi |
|---|---|
| `docs/` | Tulisan jurnal dan gambar |
| `firmware/standar/` | Daftar paket dan file tambahan firmware Standar |
| `firmware/exroot/` | Konfigurasi kernel dan paket firmware Exroot |
| `paket/` | Pembuat paket `luci-app-tomato-lite` |
| `tools/` | Alat flash (TFTP, sysupgrade) dan skrip exroot |

## Lisensi

Tulisan dan skrip di repo ini: Apache-2.0. Tomato Tunnel Lite: freeware, bebas dipakai dan dibagikan. OpenWrt: GPL-2.0.
