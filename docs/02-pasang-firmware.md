# 2. Pasang firmware

[Kembali ke daftar isi](../README.md)

## File yang dipakai

| Router sekarang menjalankan | File |
|---|---|
| Firmware bawaan TP-Link, atau router mati total | `...-tplink_tl-mr3020-v3-squashfs-tftp-recovery.bin` (TFTP) |
| OpenWrt | `...-tplink_tl-mr3020-v3-squashfs-sysupgrade.bin` |

Untuk TL-MR3420 v5 pakai file `...-tplink_tl-mr3420-v5-...` dengan cara yang sama. File untuk router lain akan ditolak.

Cocokkan file dengan `sha256sums` di halaman Releases sebelum dipasang.

## Dari firmware bawaan TP-Link (TFTP)

Halaman web bawaan TP-Link tidak menerima firmware ini, jadi pakai TFTP recovery.

### Windows (Tftpd64)

1. Matikan WiFi di PC. Sambungkan PC ke port Ethernet router.
2. Atur IP adapter Ethernet PC ke `192.168.0.225`, subnet mask `255.255.255.0`, tanpa gateway.
3. Ganti nama file tftp-recovery menjadi persis `tp_recovery.bin` dan taruh di folder Tftpd64.
4. Jalankan Tftpd64, pilih interface `192.168.0.225`. Izinkan di Windows Firewall kalau ditanya.
5. Dengan router mati, tahan tombol reset, colokkan listrik, lalu lepas setelah sekitar 5 detik.
6. Tunggu sekitar 2 menit selama router menulis firmware dan reboot. Jangan cabut listrik.
7. Kembalikan adapter Ethernet ke otomatis (DHCP), lalu buka http://192.168.1.1.

### Linux

Atur IP Ethernet PC ke `192.168.0.225/24`, ganti nama file tftp-recovery menjadi `tp_recovery.bin`, lalu jalankan server TFTP di folder file itu, misalnya dengan dnsmasq:

```sh
sudo dnsmasq --no-daemon --port=0 --enable-tftp --tftp-root="$PWD" --listen-address=192.168.0.225
```

Lalu lakukan langkah 5 dan 6 di atas. Kalau file tidak terkirim, buka port TFTP di firewall PC (misalnya `sudo firewall-cmd --add-service=tftp`).

## Dari OpenWrt (sysupgrade)

LuCI: System › Backup / Flash Firmware › *Flash new firmware image*, pilih file sysupgrade. Hilangkan centang *Keep settings* kalau sebelumnya memakai firmware lain.

Atau dari PC:

```sh
scp -O <file-sysupgrade.bin> root@192.168.1.1:/tmp/fw.bin
ssh root@192.168.1.1 sysupgrade /tmp/fw.bin
```

Tambahkan `-n` (`sysupgrade -n /tmp/fw.bin`) untuk menghapus pengaturan lama.

## Setelah terpasang

1. Sambungkan ke WiFi `Tomato-WRT` (password `tomatowrt`), buka http://192.168.1.1.
2. Login sebagai `root` tanpa password, lalu buat password di System › Administration.
3. Ganti nama dan password WiFi di Network › Wireless.
4. Colokkan HP dengan USB tethering menyala, atau modem HiLink.
5. Isi akun di Services › Tomato Tunnel Lite, lalu tekan Start ([Tomato Tunnel Lite](03-tomato-tunnel-lite.md)).
6. Kalau punya flashdisk, masuk SSH lalu ketik `setup` ([Flashdisk](04-flashdisk.md), [Menu setup](05-menu-setup.md)).
