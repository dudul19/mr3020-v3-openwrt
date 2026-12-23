# 5. Menu setup dan paket tambahan

[Kembali ke daftar isi](../README.md)

Firmware punya menu terminal untuk menyiapkan flashdisk dan memasang paket. Masuk SSH lalu ketik:

```
setup
```

| Menu | Isi |
|---|---|
| [1] Siapkan Flashdisk | Format flashdisk dan pindahkan sistem ke sana ([Flashdisk](04-image-flashdisk.md)) |
| [2] Paket Tambahan | Pasang paket dari repo resmi OpenWrt atau dari repo ini |
| [3] Hapus Paket | Hapus paket yang dipasang lewat menu |
| [4] Status Lengkap | CPU, ruang, RAM, swap, LAN, WAN, WiFi |
| [5] Update Menu | Perbarui menu dari GitHub tanpa flash ulang |
| [6] About | Versi dan kredit |

Memasang paket butuh internet di router: USB tethering, modem, kabel LAN, atau WiFi client (Network › Wireless › Scan).

## Daftar paket

| Paket | Sumber | Fungsi | Status |
|---|---|---|---|
| vnStat | resmi | Catat pemakaian kuota per jam, hari, dan bulan | Diuji, jalan |
| ttyd | resmi | Terminal di browser, tanpa aplikasi SSH | Belum diuji |
| htop + nano | resmi | Lihat proses dan CPU, edit file | Belum diuji |
| Speedtest | resmi | Tes kecepatan ke server speedtest.net | Diuji, jalan |
| Watchcat | resmi | Restart otomatis kalau internet putus terlalu lama | Belum diuji |
| WiFi Schedule | resmi | WiFi mati dan nyala di jam tertentu | Belum diuji |
| SQM QoS | repo ini | Menjaga ping tetap rendah saat jaringan penuh | Disiapkan |
| Tomato Tunnel | repo ini | Tomato Tunnel versi lengkap | Disiapkan |
| Passwall Lite | repo ini | Proxy dengan aturan routing, versi ringan | Disiapkan |
| OpenClash Lite | repo ini | Clash dengan aturan routing, versi ringan | Disiapkan |
| Samba (ksmbd) | repo ini | Isi flashdisk bisa dibuka dari HP atau PC | Disiapkan |
| Driver modem extra | repo ini | Driver untuk modem USB yang belum dikenali | Disiapkan |

Paket bertanda `!` di menu butuh flashdisk dan swap. Speedtest di MR3020 tertahan kecepatan CPU, sekitar 30–50 Mbps.

## Untuk pengurus repo

| File | Isi |
|---|---|
| `firmware/flash/files/usr/share/mr3020/catalog` | Daftar paket di menu. Paket dari repo ini diisi nama file `.ipk` dan sha256-nya |
| `menu/VERSION`, `menu/sha256sums` | Dibuat oleh `tools/rilis-menu.sh` setelah `VER` di `setup` dinaikkan |
| Release `paket` | Tempat file `.ipk` paket dari repo ini |

Router mengambil daftar paket dan update menu dari repo ini, jadi repo harus public.

## Tidak disarankan

| Paket | Alasan |
|---|---|
| nlbwmon, collectd | Terlalu berat untuk RAM 64 MB |
| Adblock dengan daftar besar | Daftar blokir dimuat ke RAM |
| mwan3 | Berat dan port USB cuma satu |
