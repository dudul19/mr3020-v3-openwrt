# 1. Jumper 5V langsung ke USB-A

[Kembali ke daftar isi](../README.md)

## Kenapa

Listrik ke port USB-A di MR3020 v3 lewat jalur dan saklar di papan router. Modem dan HP yang menarik arus besar bisa membuat tegangan di port USB turun. Jumper ini mengambil 5V langsung dari elko di dekat colokan listrik (mini-USB), lalu menyambungkannya ke pin VBUS port USB-A.

![Port MR3020 v3 dari samping](img/01-port.jpg)

## Yang dibutuhkan

- Kabel tembaga yang cukup tebal (misalnya kabel dari dalam kabel USB bekas)
- Solder, timah, dan obeng untuk membuka casing
- Adaptor 5V 2A yang bagus

## Langkah 1: buka casing

Buka casing router dan keluarkan papannya.

## Langkah 2: cari elko 5V

Elko ada di antara port USB-A dan colokan listrik.

![Papan atas: elko 5V di antara USB-A dan colokan listrik](img/01-papan-atas.jpg)

## Langkah 3: cari dua titik di sisi bawah papan

Balik papan. Titik pertama adalah kaki **+** elko, yaitu pad yang kotak. Titik kedua adalah pin **VBUS** port USB-A, yaitu pin USB yang paling dekat ke elko.

![Papan bawah: kaki + elko dan pin VBUS USB-A yang harus disambung](img/01-papan-bawah.jpg)

## Langkah 4: solder kabel

Solder kabel dari kaki + elko ke pin VBUS. Pastikan timah tidak menyentuh pin USB di sebelahnya.

![Hasil jumper di sisi bawah papan](img/01-jumper.jpg)

## Langkah 5: tutup dan coba

Tutup casing, nyalakan router, lalu colokkan modem atau HP.

## Hasil

- Modem tetap menyala walaupun daya USB dimatikan dari sistem (`usbpower=0`), tanda jumper sudah tersambung.
- Masalah HP dan modem yang turun ke USB 1.1 **tidak hilang** dengan jumper ini. Penyebabnya bukan daya.

## Pelajaran: jangan pakai kabel tipis

Pakai kabel tembaga yang cukup tebal. Kabel tipis seperti benang gampang putus dan tidak kuat dialiri arus besar, sehingga perangkat di USB bisa mati sendiri.
