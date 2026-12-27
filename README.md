# OpenWrt untuk TP-Link TL-MR3020 v3

Catatan perjalanan mengubah TP-Link TL-MR3020 v3 menjadi router saku dengan OpenWrt 24.10 dan Tomato Tunnel Lite: dari ubahan hardware, pasang firmware, sampai menjalankan sistem lengkap dari flashdisk.

> [!WARNING]
> **Risiko ditanggung sendiri.** Membongkar router, menyolder, dan memasang firmware pihak ketiga bisa merusak router dan menghilangkan garansi. Semua yang ditulis di sini dicoba di satu unit milik sendiri. Hasil di unit lain bisa berbeda.

![Halaman login LuCI di MR3020 v3](docs/img/luci-login.png)

![Halaman Overview OpenWrt di MR3020 v3](docs/img/luci-overview.png)

## Daftar isi

| | Bab | Isi |
|---|---|---|
| 1 | [Jumper 5V langsung ke USB-A](docs/01-jumper-5v-usb.md) | Ubahan hardware supaya modem dan HP mendapat listrik cukup |
| 2 | [Pasang firmware](docs/02-pasang-firmware.md) | TFTP dari firmware TP-Link, sysupgrade dari OpenWrt, pengaturan awal |
| 3 | [Tomato Tunnel Lite](docs/03-tomato-tunnel-lite.md) | Tunnel Xray VLESS, VMess, Trojan dengan halaman LuCI |
| 4 | [Flashdisk](docs/04-flashdisk.md) | Sistem dan swap 512 MB di flashdisk, disiapkan dari router atau laptop |
| 5 | [Menu setup dan paket tambahan](docs/05-menu-setup.md) | Menu terminal `setup`, pasang paket, update menu |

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

### TL-MR3420 v5

Firmware yang sama juga dibuat untuk **TL-MR3420 v5** (chip MT7628 yang sama, flash 8 MB, 1 USB 2.0, 4 LAN + 1 WAN). Isinya sama, nama yang tampil `MR3420`. Internet utama tetap USB tethering, port WAN kabel menjadi cadangan. Firmware MR3420 v5 belum dicoba di unit sendiri.

## Firmware

| File | Isi |
|---|---|
| **Firmware** | OpenWrt 24.10, LuCI tema Argon, Tomato Tunnel Lite, menu terminal `setup`, dukungan flashdisk dan swap |
| **Paket saja** | `luci-app-tomato-lite_<versi>_mipsel_24kc.ipk`, untuk yang sudah memakai OpenWrt 24.10 sendiri |

Cara kerjanya: Firmware dipasang sekali ke flash router. Kalau flashdisk yang sudah disiapkan tercolok, router menyala dari flashdisk dengan ruang beberapa GB dan swap 512 MB, lalu paket tambahan bisa dipasang lewat menu `setup`. Kalau tidak ada flashdisk, router tetap menyala dari flash dengan isi Firmware saja.

Semua file ada di [Releases](../../releases) beserta `sha256sums`.

## Pengaturan bawaan

| | |
|---|---|
| LuCI | http://192.168.1.1, user `root`, tanpa password |
| Hostname | `MR3020` (di MR3420 v5: `MR3420`) |
| WiFi | `Tomato-WRT`, password `tomatowrt` |
| Internet | USB tethering Android (`usb0`) atau modem HiLink (`eth1`) |
| Port Ethernet | LAN (MR3420 v5: 4 LAN, port WAN = internet cadangan) |
| Tomato Tunnel Lite | Mati sampai akun diisi dan Start ditekan |
| Menu terminal | ketik `setup` setelah masuk SSH |
| Listrik | adaptor minimal 2 A kalau memakai flashdisk |

## Isi repo

| Folder | Isi |
|---|---|
| `docs/` | Tulisan jurnal dan gambar |
| `firmware/flash/` | Konfigurasi, tampilan, dan file tambahan Firmware (`files/`) |
| `menu/` | Versi dan sha256 menu `setup` untuk Update Menu |
| `paket/` | Pembuat paket `luci-app-tomato-lite` (menyusul) |
| `tools/` | Siapkan flashdisk dari laptop, rilis menu |

## Lisensi

Tulisan dan skrip di repo ini: Apache-2.0. Tomato Tunnel Lite: freeware, bebas dipakai dan dibagikan. OpenWrt: GPL-2.0.

Terima kasih kepada:

| | |
|---|---|
| Tema LuCI Argon | jerrykuku, Apache-2.0 |
| Wallpaper login (Magic Cliffs Environment) | ansimuz, CC0, [opengameart.org](https://opengameart.org/content/magic-cliffs-environment) |
