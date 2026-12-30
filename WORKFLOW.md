# Workflow

24 langkah dari data produk sampai video. Perintah lengkapnya ada di [RUNBOOK](skills/multi-produk/RUNBOOK.md).

**P** dikerjakan pengguna, **A** oleh agent, **S** oleh skrip.

| No | Langkah | Siapa | Hasil | Pemeriksaan |
|---|---|---|---|---|
| 1 | Ambil data produk dengan ekstensi | P | Folder produk berisi `product.json` dan foto asli | |
| 2 | Buat proyek, `start.mjs` | S | `episode.json`, `ref/` | |
| 3 | Lihat semua foto asli dan teks penjual | A | | |
| 4 | Jawab 12 pertanyaan per produk | A | `analysis.json` | |
| 5 | Periksa bukti ke sumbernya | A | `evidence[]` terverifikasi | |
| 6 | Tulis satu pertanyaan pembelian | A | `question` | |
| 7 | Pilih format cerita, `outline.mjs` | A | Kerangka adegan | |
| 8 | Tulis dan nilai minimal 5 hook | A | `hooks[]` | |
| 9 | Tulis adegan. Dua produk: ikuti [format kiri-kanan](skills/multi-produk/panduan/format-belah.md) | A | `scenes[]` | `--stage script` |
| 10 | Review naskah oleh lima peran, lalu revisi | A | `review.json` | |
| 11 | Isi identitas dan pilih layar, `photos.py colors` | A, S | `identity`, `chroma` | |
| 12 | Buat prompt, `photo-prompts.mjs` | S | `prompts/`, 8 per produk | |
| 13 | Pengguna membuat foto 01. Agent membandingkannya dengan foto asli | P, A | `raw/.../01` | |
| 14 | Pengguna membuat foto 02 sampai 08 dengan 01 sebagai acuan. Agent membandingkan lagi | P, A | `raw/` | |
| 15 | Potong latar, `photos.py key` | S | `photos/` | |
| 16 | Periksa mutu, kemiripan, dan pasangan foto kiri-kanan | S, A | `qc/` | `photos.py qc`, `confirm-photo.mjs` |
| 17 | Undi style dan palet, `pick-look.mjs` | S | `look` | `--stage assets`, lalu `--stage preview` |
| 18 | Preview gambar dan draf bergerak | S | `preview/lembar.jpg`, `preview/draf-gerak.mp4` | |
| 19 | **Berhenti. Pengguna menyetujui gambar** | **P** | `approvals.json` | |
| 20 | Buat suara, `voice.mjs` atau `voice-import.mjs` | S | `audio/` | `--stage audio` |
| 21 | Preview video 360x640 | S | `preview/video.mp4` | |
| 22 | Review preview oleh lima peran, lalu revisi | A | `review.json` | |
| 23 | **Berhenti. Pengguna menyetujui video** | **P** | `approvals.json` | `--stage final` |
| 24 | Render final, atau paket ZIP untuk Colab dan Muse | S | MP4 atau ZIP | `--stage package` |

Bila langkah 22 menemukan masalah penting, perbaiki lalu kembali ke langkah 18 atau 21 sebelum videonya dikirim ke pengguna. Aset yang berubah membatalkan persetujuan lama.

## Isi folder kerja

```
job/kipas/
  episode.json      data video
  analysis.json     analisis produk
  review.json       hasil review
  approvals.json    persetujuan dan sidik jari aset
  ref/product-a/    foto asli dan seller.txt
  prompts/          prompt foto
  raw/product-a/    hasil generator, masih berlatar hijau atau magenta
  matte/product-a/  topeng, bila diperlukan
  photos/product-a/ PNG transparan yang dipakai video
  footage/          rekaman asli, bila ada
  qc/               hasil pemeriksaan foto
  audio/            suara dan waktu per kata
  preview/          lembar gambar dan video preview
```

Folder `job/` tidak ikut ke Git.

## Persetujuan

Persetujuan mencatat sidik jari semua yang memengaruhi hasil: naskah, foto, rekaman, style, palet, suara, waktu kata, musik, bayangan foto, setelan render, dan versi mesin. Render final dan ZIP memakai daftar yang sama. Satu berkas berubah berarti preview dibuat ulang.
