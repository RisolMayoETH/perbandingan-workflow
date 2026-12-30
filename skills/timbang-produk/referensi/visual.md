# Foto dan tampilan

## Tata letak

| Bagian | Yang terjadi |
|---|---|
| Pembuka | Dua produk jatuh ke tangan Timbi, timbangan goyah, pertanyaan tampil besar |
| Ronde | Layar terbelah. Sisi yang dibahas melebar, sisi lain mengecil dan memudar. Timbi berdiri di sisi redup dan menunjuk |
| Hasil | Bobot bernomor jatuh, Timbi miring, wilayah warna pemenang melebar |
| Putusan | Layar terbelah lagi: kebutuhan A, lalu kebutuhan B |
| Ajakan | Timbi mengedip, panah menunjuk ke arah keranjang |

Teks bawah ada di tengah, tanpa kotak, di atas lantai gelap yang memang menjadi bagian gambar. Area paling bawah sengaja kosong karena tertutup tombol aplikasi. Cek sekali di ponsel sebelum tayang.

## Foto yang dibutuhkan

- Satu foto **utama** per produk, utuh, tampak depan agak menyamping.
- Satu foto per ronde bila ada bagian yang harus dilihat dari dekat. Bila tidak, hapus `foto` dan mesin memakai foto utama.

`PROMPT_FOTO.md` menyamakan kamera dan cahaya kedua produk. Jangan mengubah bagian itu untuk satu produk saja.

```sh
python -m pip install -r requirements.txt
python scripts/potong-latar.py job/<slug>/mentah/a job/<slug>/foto --key-color auto
python scripts/potong-latar.py job/<slug>/mentah/b job/<slug>/foto --key-color auto
```

Produk hijau memakai latar magenta. Produk kaca atau yang warnanya mirip latar memerlukan masker: `--mask-dir`.

Foto penjual boleh dipakai langsung sebagai JPG bila bersih dan jelas. Hindari foto promosi yang penuh tulisan, karena tidak terbaca di ponsel.

## Periksa hasil AI

Bandingkan dengan foto asli: jumlah bagian, letak tombol, logo, proporsi, warna. Gambar produk yang salah berarti klaim yang salah. Buat ulang, jangan dipaksakan.

## Warna dan maskot

Delapan palet diundi bergantian oleh `mulai.mjs`. Setiap palet berisi warna sisi A, sisi B, tinta, dan warna Timbi. Untuk menambah palet, ikuti pola di `config/palet.json` lalu jalankan `npm test`, yang memeriksa keterbacaannya.

Timbi digambar oleh `mesin/maskot.js`. Ekspresi, arah mata, jarum, dan gerak mulutnya mengikuti isi episode. Tidak perlu gambar tambahan.
