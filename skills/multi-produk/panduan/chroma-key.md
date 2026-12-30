# Chroma key

## Memilih layar

```sh
python scripts/photos.py colors J
```

Skrip membaca warna foto asli setiap produk dan memilih:

| Layar | Kapan |
|---|---|
| Hijau `#00FF00` | Produk tidak punya bagian hijau |
| Magenta `#FF00FF` | Produk punya bagian hijau |
| Matte | Produk punya hijau dan merah muda atau ungu, transparan, atau berambut |

Setiap produk punya layarnya sendiri. Produk A boleh hijau dan produk B magenta dalam satu video.

## Memotong

```sh
python scripts/photos.py key J
python scripts/photos.py key J --product product-a --photo 05
```

Hasilnya PNG transparan di `photos/`. Lubang di dalam produk ikut terbuka, bayangan lantai dipertahankan sebagai bayangan, dan pantulan warna layar di tepi dinetralkan.

## Matte

Bila `matte/<produk>/<nama foto>.png` ada, skrip memakainya sebagai topeng: putih berarti produk, hitam berarti latar. Matte selalu didahulukan daripada warna layar, dan foto itu diperiksa sebagai matte. Buat dengan alat hapus latar apa pun, lalu simpan topengnya dengan ukuran yang sama dengan foto.

## Hasil pemeriksaan

`python scripts/photos.py qc J` menulis `qc/photos.json` dan satu lembar gambar per produk.

| Status | Tindakan |
|---|---|
| PASS | Teknisnya baik. Tetap bandingkan dengan foto asli |
| REVIEW | Lihat pada ukuran penuh. Bila bisa diterima, `confirm-photo.mjs ... --reviewed` |
| REGENERATE | Buat ulang foto itu saja |

Yang diperiksa: ukuran, ketajaman, produk terpotong, sisa warna layar, tepi compang-camping, latar tidak hilang, dan foto yang hampir sama dengan foto lain.
