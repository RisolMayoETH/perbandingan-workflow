# Analisis produk

Kerjakan sebelum menulis hook. Buka semua foto asli dan `ref/<produk>/seller.txt`.

## 12 pertanyaan untuk setiap produk

Isi di `analysis.json`. Nama kolomnya ada di kiri.

| Kolom | Pertanyaan |
|---|---|
| `function` | Apa fungsi utamanya? |
| `problem` | Masalah apa yang diselesaikan? |
| `usefulFeatures` | Fitur apa yang benar-benar berguna? |
| `howToUse` | Bagaimana cara menggunakannya? |
| `difference` | Apa yang membedakannya? |
| `limitations` | Apa keterbatasannya? |
| `bestFor` | Siapa yang cocok? |
| `situation` | Situasi apa yang membuat fiturnya berguna? |
| `checkBeforeBuying` | Apa yang harus diperhatikan sebelum membeli? |
| `unknown` | Apa yang belum diketahui dari sumber? |
| `visualDetails` | Detail mana yang bisa dijelaskan lewat gambar? |
| `reasonToLook` | Apa alasan orang tertarik melihatnya? |

`unknown` paling sering diisi asal. Isinya hal yang **tidak ditulis penjual**, misalnya "tingkat suara tidak disebut". Hal di kolom ini tidak boleh muncul sebagai klaim di video.

## Satu pertanyaan pembelian utama

Dari jawaban di atas, tulis satu pertanyaan di `question`. Pertanyaan yang baik bisa dijawab berbeda oleh dua orang yang kebutuhannya berbeda.

- Lemah: "Kipas mana yang lebih bagus?"
- Kuat: "Kalau kipasnya cuma dipakai di kamar, perlu yang 3 in 1?"

## Mode

| Mode | Isi | Contoh |
|---|---|---|
| `same-category` | Jenis sama, beda merek atau bentuk | Dua sandal wanita |
| `upgrade` | Barang biasa dan versi dengan fitur tambahan | Kipas berdiri dan kipas 3 in 1 |
| `variants` | Satu produk, beda ukuran atau isi | Rak 3, 4, dan 5 susun |
| `needs` | Beda jenis barang, masalahnya sama | Empat lampu untuk kamar gelap |

`start.mjs` menebak modenya. Betulkan dengan `--mode` bila salah.

## Produk generik

Pembanding seperti "kipas berdiri biasa" boleh dipakai tanpa tautan (`generic: true`, `affiliate: false`). Data umum hanya boleh dipakai untuk produk generik. Merek dan tokonya tidak boleh disebut.

## Data dari ekstensi

`start.mjs` membaca `product.json` dari Affiliate Auto-Factory: judul, tautan, harga, varian, spesifikasi, deskripsi, dan foto. Spesifikasi berubah menjadi bukti dengan `verified: false`. Periksa satu per satu terhadap halaman produk, lalu ubah menjadi `true`.
