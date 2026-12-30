# Storytelling

Video ini menjawab satu pertanyaan pembelian, bukan mencari pemenang. Penonton selesai menonton dengan tahu mana yang cocok untuk dirinya, termasuk bila jawabannya "tidak perlu beli".

## Pilih format cerita

Format cerita terpisah dari style. Style diundi, format cerita dipilih dari isi produknya.

| Format | Pakai bila | Alur |
|---|---|---|
| `product-by-product` | Setiap produk punya cerita sendiri | Kenalkan satu per satu, lalu cocokkan |
| `feature-by-feature` | Bedanya jelas pada 2 atau 3 hal yang sama | Satu fitur, semua produk, lanjut fitur berikutnya |
| `problem-solution` | Pembeli punya masalah nyata | Masalah, cara tiap produk membantu, batasnya |
| `buyer-scenario` | Pilihan bergantung pada kebiasaan | "Kalau kamu begini, lihat yang ini" |
| `hidden-details` | Ada detail penting yang jarang dilihat | Sembunyikan satu detail di hook, buka di tengah |
| `before-you-buy` | Ada hal yang harus dicek dulu | Daftar cek pendek sebelum membeli |
| `variant-guide` | Varian dari produk yang sama (mode varian) | Yang sama, yang beda, ukuran tempatnya |
| `myth-reality` | Ada anggapan yang bisa diluruskan dengan bukti | Isi juga `myth` di episode.json |
| `worth-the-upgrade` | Fitur tambahan belum tentu perlu | Kapan perlu, kapan tidak |
| `one-problem-many-solutions` | Satu masalah, beberapa jenis barang | Empat jalan untuk satu masalah |

`outline.mjs` membuat kerangka adegannya. Kerangka boleh diubah selama tetap dimulai `opening` dan diakhiri `cta`.

## Hook

Tulis minimal 5 kandidat yang **sudutnya berbeda**, bukan 5 versi kalimat yang sama. Isi `angle` pada setiap kandidat. Tidak boleh ada dua yang sama.

| Sudut | Contoh |
|---|---|
| Momen repot | "HP bunyi di dalam tas. Tarik resleting atau angkat magnet?" |
| Cek diri | "Kipasmu selama ini pernah pindah tempat nggak?" |
| Salah beli | "Udah kebeli, eh raknya mentok di kolong meja." |
| Bantahan | "Nggak semua kamar butuh kipas 3 in 1." |
| Urutan cek | "Sebelum lihat modelnya, lihat cara masukin kakinya." |

Nilai 1 sampai 5:

| Nilai | Yang ditanyakan |
|---|---|
| `relevance` | Apakah penonton merasa ini masalahnya? |
| `curiosity` | Apakah ada yang ingin diketahui? |
| `clarity` | Apakah langsung paham dalam sekali dengar? |
| `visual` | Apakah gambarnya ikut berbicara? |
| `holding` | Apakah ada alasan menunggu sampai akhir? |
| `evidence` | Apakah bisa dibuktikan? Di bawah 3 tidak boleh dipakai |
| `loop` | Apakah pertanyaannya terjawab nanti? |
| `benefit` | Apakah penonton dapat sesuatu meski tidak membeli? |

Setiap hook dengan `loop` harus menunjuk adegan yang menjawabnya (`answeredIn`) dan kata jawabannya (`answer`). Yang ditanyakan di hook harus dijawab, bukan diganti pertanyaan lain. Hook "dipakai seharian?" tidak terjawab oleh "mau atur tali?".

Dihindari: "halo guys", "stop scroll", "racun", "ini dia", "wajib banget", dan kalimat pengantar seperti "jadi gini".

## Menulis kalimat

- Satu adegan, satu gagasan. Maksimal 130 huruf.
- Bahasa ngobrol, bukan bahasa brosur. "Tiangnya bisa dilepas", bukan "dilengkapi dengan sistem tiang modular".
- Judul layar membantu penonton tanpa suara. Jangan sama persis dengan ucapan.
- Sebutkan keterbatasan setiap produk minimal sekali. Ini yang membuat video dipercaya, dan validator menolak bila tidak ada.
- Kesimpulan membawa hal baru. Jangan membacakan ulang adegan sebelumnya.
- Adegan `cta` hanya menampilkan produk yang ditautkan. Pembanding generik tidak ada di keranjang.
- Porsi penjelasan antarproduk dibuat seimbang. Validator memberi peringatan bila timpang.
- Penutup menyuruh mengecek sesuatu yang berguna ("Cek tinggi tiangnya"), bukan "beli sekarang".

## Durasi

| Mode | Detik | Cocok untuk |
|---|---|---|
| `quick` | 12 sampai 15 | 2 produk, satu perbedaan |
| `standard` | 16 sampai 25 | 2 atau 3 produk. Untuk 2 produk usahakan 18 sampai 22 |
| `detailed` | 26 sampai 40 | 4 produk, atau penjelasan cara pakai |

## Supaya video tidak terasa sama

Kerangka `outline.mjs` hanya titik awal. Bila semua video berakhir dengan "kebiasaan X, produk Y, cek keranjang", penonton bisa menebak akhirnya di video kedua. Tiga bentuk penutup lain:

- **Satu ukuran sendiri:** "Ukur tinggi tempatmu, ambil yang masih masuk."
- **Mulai dari satu hal:** "Nggak perlu semuanya. Cari titik gelap yang paling ganggu."
- **Pilih repotnya:** "Malas bangun, pakai remote. Malas nyarinya, pakai tombol."

Lihat dua video terakhir di akun sebelum memilih format dan penutup.
