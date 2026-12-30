# Prompt foto

`photo-prompts.mjs` membuat 8 prompt untuk **setiap** produk. Dua produk berarti 16 foto, empat produk berarti 32. Petunjuknya berbahasa Indonesia, prompt untuk generatornya berbahasa Inggris.

| No | Foto | Dipakai untuk |
|---|---|---|
| 01 | Master Hero | Identitas produk dan pembuka |
| 02 | Front View | Bentuk dan proporsi |
| 03 | Three Quarter View | Kedalaman |
| 04 | Side or Rear View | Bagian samping atau belakang |
| 05 | Primary Feature Detail | Fitur utama yang dijelaskan |
| 06 | Secondary Feature Detail | Detail kedua |
| 07 | Configuration or Function | Susunan yang benar-benar ada |
| 08 | Final Beauty Shot | Penutup |

## Isi identitas dulu

Sebelum membuat prompt, isi `identity` pada setiap produk dari foto asli: `shape`, `proportion`, `color`, `material`, `texture`, `logo`, `componentCount`, `buttons`, `joints`, `dimensions`, `signature`, `configurations`. Tulis dalam bahasa Inggris karena masuk ke prompt. Bagian yang tidak kelihatan ditulis "tidak terlihat", jangan ditebak.

Kalimat identitas yang sama masuk ke kedelapan prompt. Inilah yang menjaga produk tidak berubah bentuk antaradegan.

## Cara membuat

1. Lampirkan foto asli, lalu jalankan prompt **01**.
2. Bandingkan 01 dengan foto asli. Salah jumlah tombol atau bentuk sambungan berarti ulang. Jangan lanjut.
3. Untuk 02 sampai 08, lampirkan foto asli **dan** foto 01.
4. Satu prompt satu gambar. Jangan meminta kolase 8 foto.
5. Simpan di `raw/<produk>/` dengan nama yang tertulis di prompt.

Pilih rasio 3:4 dan ukuran terbesar yang tersedia. Sisi terpanjang minimal 1200 piksel, supaya detail tetap tajam saat didekatkan.

## Periksa kemiripan

```sh
node scripts/confirm-photo.mjs J product-a 05
node scripts/confirm-photo.mjs J product-a 05 --mismatch "tombolnya jadi empat"
```

Kemiripan diperiksa manusia atau agent yang bisa melihat gambar. Skrip hanya memeriksa hal teknis seperti ketajaman, tepi, dan sisa warna layar. Skrip **tidak** tahu apakah jumlah bilahnya benar.

## Bila hasilnya terus salah

- Kurangi sudut yang sulit. Sudut depan dengan pencahayaan berbeda lebih baik daripada sudut belakang karangan.
- Bila sisi belakang tidak ada di foto asli, minta sudut samping yang terlihat di foto asli.
- Pakai foto asli yang resolusinya paling tinggi sebagai lampiran pertama.
