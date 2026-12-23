# 4. Exroot dan swap di flashdisk

[Kembali ke daftar isi](../README.md)

Flash 8 MB hanya menyisakan sekitar 500 KB untuk paket tambahan, dan RAM 64 MB cepat habis. Exroot memindahkan ruang paket ke flashdisk, dan swap menambah memori cadangan.

## Yang dibutuhkan

- Firmware **Exroot** dari Releases
- USB hub, sebaiknya yang punya colokan listrik sendiri, karena port USB cuma satu (untuk flashdisk dan modem/HP sekaligus)
- Flashdisk minimal 2 GB (dites dengan 4 GB)

## Kenapa firmware khusus

Kernel resmi OpenWrt 24.10 untuk MR3020 v3 dibuat tanpa dukungan swap. Firmware Exroot memakai kernel yang dibuild sendiri dengan swap menyala. Akibatnya:

- Kmod (modul kernel) dari repo resmi OpenWrt **tidak bisa** dipasang lewat opkg.
- Kmod yang dibutuhkan sudah ada di firmware atau disediakan di Releases.
- Paket biasa (bukan kmod) tetap bisa dipasang dari repo resmi.

## Susunan flashdisk

| Partisi | Isi | Ukuran |
|---|---|---|
| 1 | ext4, untuk exroot | sisa flashdisk |
| 2 | swap | _(menyusul setelah diuji)_ |

## Langkah

_(menyusul setelah diuji di router: siapkan flashdisk, jalankan `tools/setup-exroot.sh`, reboot, cek ruang dan swap)_

## Hasil

_(menyusul: ruang paket, RAM, swap, dan kecepatan dengan hub)_
