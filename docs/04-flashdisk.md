# 4. Flashdisk

[Kembali ke daftar isi](../README.md)

Flash 8 MB tidak cukup untuk banyak paket, dan RAM 64 MB cepat habis. Dengan flashdisk, sistem OpenWrt pindah ke flashdisk (ruang beberapa GB) dan router mendapat swap 512 MB. Firmware tetap sama, tidak perlu flash ulang.

## Yang dibutuhkan

- **Firmware** dari Releases sudah terpasang di router ([Pasang firmware](02-pasang-firmware.md))
- Flashdisk minimal 2 GB. Isinya akan dihapus semua
- Adaptor listrik **minimal 2 A**. Dengan adaptor yang lebih kecil flashdisk bisa putus-sambung sendiri

Flashdisk bisa langsung dicolok ke port USB router. Kalau port USB juga dipakai untuk HP atau modem, pakai USB hub yang punya colokan listrik sendiri.

## Susunan flashdisk

| Partisi | Label | Isi | Ukuran |
|---|---|---|---|
| 1 | `MR3020SWAP` | swap | 512 MB |
| 2 | `MR3020ROOT` | ext4, sistem OpenWrt dan paket tambahan | sisa flashdisk |

Router mencari flashdisk dari **label** partisinya. Flashdisk biasa yang belum disiapkan tidak dipakai sebagai sistem.

## Cara 1: dari router

1. Colok flashdisk ke router.
2. Masuk SSH (`ssh root@192.168.1.1`), ketik `setup`, pilih **[1] Siapkan Flashdisk**.
3. Ketik `HAPUS` untuk konfirmasi.
4. Pengaturan router (WiFi, password, LAN) ikut disalin ke flashdisk. Router restart sendiri dan menyala dari flashdisk.

Menu `setup` sebelum flashdisk disiapkan:

```
----------------------------------------
  MR3020 Setup 1.0
----------------------------------------
  TL-MR3020 v3 | OpenWrt 24.10.5
  internal | 1.4 MB bebas | online
  ram 34/57 MB | swap mati
----------------------------------------
  1) Siapkan Flashdisk
  2) Hapus Paket
  3) Status Lengkap
  4) Update Menu
  5) About
  0) Keluar
----------------------------------------
  Paket Tambahan muncul setelah
  flashdisk disiapkan (menu 1).
----------------------------------------
  pilih:
```

Setelah router menyala dari flashdisk, baris kedua menunjukkan `flashdisk` dan **Paket Tambahan** muncul:

```
----------------------------------------
  MR3020 Setup 1.0
----------------------------------------
  TL-MR3020 v3 | OpenWrt 24.10.5
  flashdisk | 2.8 GB bebas | online
  ram 34/57 MB | swap 0/511 MB
----------------------------------------
  1) Siapkan Flashdisk
  2) Paket Tambahan [0]
  3) Hapus Paket
  4) Status Lengkap
  5) Update Menu
  6) About
  0) Keluar
----------------------------------------
  pilih:
```

Perintah yang sama tanpa menu: `siapkan-flashdisk`.

## Cara 2: dari laptop Linux

```
sudo sh tools/siapkan-flashdisk.sh /dev/sdX
```

Ganti `/dev/sdX` dengan flashdisk (jalankan tanpa argumen untuk melihat daftarnya). Untuk ikut membawa pengaturan router, unduh backup dari LuCI (System › Backup) lalu tambahkan nama filenya di belakang:

```
sudo sh tools/siapkan-flashdisk.sh /dev/sdX backup-MR3020.tar.gz
```

Setelah selesai, colok flashdisk ke router lalu nyalakan. Kalau router sebelumnya belum pernah memakai flashdisk, aktifkan sekali lewat SSH:

```
uci set fstab.mr3020root.enabled=1; uci commit fstab; reboot
```

## Saat menyala

| Keadaan | Hasil |
|---|---|
| Flashdisk tercolok | Router menyala dari flashdisk, swap aktif |
| Tanpa flashdisk | Router menyala dari flash dengan isi Firmware saja, tanpa menunggu flashdisk |
| Flashdisk sudah dipakai lalu dicabut | Router menunggu flashdisk sekitar 40 detik, lalu menyala dari flash |

Di menu `setup` baris kedua menunjukkan `flashdisk` atau `internal`.

## Hasil

Dicoba dengan flashdisk 4 GB:

| | |
|---|---|
| Ruang sistem | 3,0 GB (flash internal: 1,3 MB) |
| Swap | 511 MB |
| RAM terpakai setelah menyala | sekitar 30 MB dari 57 MB |
