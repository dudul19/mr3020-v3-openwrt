# 5. Paket tambahan

[Kembali ke daftar isi](../README.md)

Hanya untuk firmware **Exroot**. Paket dipasang ke flashdisk lewat opkg atau `tools/setup-extras.sh`.

| Paket | Fungsi | Status |
|---|---|---|
| vnstat2 + luci-app-vnstat2 | Catat pemakaian kuota per hari dan bulan; datanya disimpan di flashdisk | Belum diuji |
| watchcat | Cek internet berkala; kalau putus, sambungan modem direstart atau router reboot | Belum diuji |
| ttyd | Terminal di browser, tanpa aplikasi SSH | Belum diuji |
| wifischedule | WiFi mati dan nyala otomatis di jam tertentu | Belum diuji |
| ksmbd | Isi flashdisk bisa dibuka dari HP atau PC | Belum diuji |
| SQM (cake) | Menjaga ping tetap rendah saat jaringan penuh | Belum diuji, CPU mungkin tidak cukup |

## Tidak disarankan

| Paket | Alasan |
|---|---|
| Tomato Tunnel (versi lengkap) | Butuh RAM 20–70 MB; RAM router ini 64 MB dengan sisa sekitar 25 MB |
| nlbwmon, collectd | Terlalu berat untuk RAM 64 MB |
| Adblock dengan daftar besar | Daftar blokir dimuat ke RAM |
| mwan3 | Berat dan port USB cuma satu |
