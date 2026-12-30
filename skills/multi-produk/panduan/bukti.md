# Bukti

Setiap angka, bahan, fitur, dan klaim di video harus menunjuk ke `evidence`.

```json
{ "id": "b-tinggi", "productId": "product-b", "type": "listing", "attribute": "height",
  "value": 120, "unit": "cm", "source": "Spesifikasi toko", "verified": true }
```

| Kolom | Isi |
|---|---|
| `productId` | Produk pemilik bukti. Bukti produk A tidak bisa dipakai untuk B |
| `attribute` | Hal yang dibuktikan, contoh `blade_count`, `height`, `material`, `noise` |
| `value`, `unit` | Angka wajib punya satuan. Rentang ditulis `[60, 90]` |
| `source` | Asal data. Untuk foto: `ref/product-b/03.jpg` |
| `variant` | Isi bila datanya hanya berlaku untuk satu varian |
| `verified` | `true` hanya setelah dicek di sumbernya |

## Jenis bukti

| `type` | Bisa membuktikan |
|---|---|
| `listing` | Yang ditulis penjual. Untuk performa, kalimatnya wajib menyebut "menurut penjual" |
| `photo` | Yang terlihat di foto **asli**: jumlah, bentuk, warna, posisi |
| `footage` | Yang terlihat di rekaman asli |
| `measurement` | Hasil ukur sendiri. `source` wajib berupa foto atau video pengukurannya di `ref/` atau `footage/` |
| `review` | Pendapat pembeli, ditulis sebagai pendapat pembeli |
| `general` | Pengetahuan umum, hanya untuk produk generik yang tidak ditautkan |

**Foto AI tidak pernah menjadi bukti.** Foto AI hanya menampilkan ulang produk.

## Yang ditolak validator

| Kalimat | Alasan |
|---|---|
| "8 watt" padahal buktinya 8 bilah | Angka cocok, satuannya tidak |
| "Pasti awet", "dijamin", "100%" | Klaim mutlak |
| "8 bilah jadi lebih kencang" | Jumlah bilah tidak membuktikan kekuatan angin |
| "Suaranya senyap" dari data penjual | Harus "menurut penjual" atau ada hasil ukur |
| "Tingginya 80 cm" untuk Rak 5 susun | Angka milik varian lain |
| "Lebarnya 60 senti" padahal 60 itu tingginya | Angkanya benar, ukurannya tertukar |
| "Rak 3 susun lebih tinggi dari Rak 5 susun" | Arah perbandingan terbalik |
| "Belum tentu mahal, tapi pasti awet" | Keraguan di depan tidak melindungi klaim di belakang |
| "Mau kipas yang senyap?" | Kalimat tanya juga bisa menjadi klaim |
| "Aku udah pakai ini" | Pengalaman pribadi tanpa rekaman |
| "Terbaik", "paling" | Superlatif |
| Harga lebih dari 7 hari | Harga cepat berubah |

Pemeriksaan ini mencakup hook, ucapan, judul, poin, penunjuk, garis ukuran, kesimpulan, dan tombol.

## Kesimpulan harus nyambung

Pada adegan `recommend`, anjuran untuk setiap produk harus menyinggung bukti produknya. Bila hubungannya tidak langsung, tulis di `bridge`. Contoh: bukti "tiang bisa dilepas", anjuran "sering pindah ke meja", `bridge`: "Tiang dilepas membuat kipas cukup pendek untuk meja".

## Batas pemeriksaan otomatis

Validator membaca pola kata, bukan makna penuh. Pada uji dengan 76 kalimat menyesatkan yang belum pernah dilihatnya, validator hanya menolak langsung sekitar sepertiganya.

Karena itu kalimat yang tidak bisa dibuktikan mesin masuk daftar `claims` di `review.json` dan wajib dinilai satu per satu. Yang paling berisiko ditulis ke `preview/kalimat.md` dan ikut dikirim ke pengguna. Daftar ini penjaga utamanya, jadi jangan diisi asal.

## Keterbatasan

Isi `limitations` pada setiap produk, lalu sebutkan minimal satu di video. Untuk kekurangan yang terlihat di foto atau ditulis penjual, tambahkan `"limitation": true` pada buktinya.
