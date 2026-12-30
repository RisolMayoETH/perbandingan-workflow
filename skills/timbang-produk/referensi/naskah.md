# Menulis naskah perbandingan

## Mulai dari dilema, bukan dari fitur

Penonton tidak bertanya "apa bedanya". Mereka bertanya "perlu nggak aku bayar lebih?" Tulis dulu satu kalimat ini:

> **[Siapa]** mau **[tujuan]**, bingung antara **[A]** dan **[B]**, takut **[salah beli yang seperti apa]**.

Contoh: orang kos mau satu kipas untuk meja dan lantai, bingung antara yang biasa dan 3 in 1, takut bayar lebih untuk fitur yang tidak dipakai.

## Memilih ronde

Kumpulkan 6 sampai 8 perbedaan, lalu sisakan 3. Buang yang jawabannya "terus kenapa?".

| Urutan | Isi | Tugas |
|---|---|---|
| Ronde 1 | Perbedaan paling terlihat | Langsung paham lewat gambar |
| Ronde 2 | Angka atau detail yang sering disalahpahami | Penonton merasa dapat ilmu |
| Ronde terakhir | Kekurangan yang jarang dibahas penjual | Hasil berbalik |

Ronde terakhir paling penting. Di sinilah produk biasa bisa menang, dan penonton jadi percaya pada kesimpulanmu. Jika ronde terakhir menguntungkan sisi yang sama dengan ronde pertama, susun ulang.

Bila produk A yang unggul di suatu ronde, isi `"mulaiDari": "b"` supaya jawabannya muncul belakangan.

## Hook

Kalimat pertama memuat dua pilihan dan taruhannya. Maksimal 70 huruf. Dua produk sudah terlihat sejak gambar pertama, jadi jangan memperkenalkannya.

| Pola | Contoh |
|---|---|
| Perlu nggak? | Kipas 3 in 1 emang perlu, atau yang biasa udah cukup? |
| Salah beli | Banyak yang beli ini, padahal butuhnya yang sebelah. |
| Selisih harga | Bedanya dua kali lipat. Bedanya di mana? (hanya jika harganya dicek hari itu) |
| Tebak | Bilahnya delapan lawan tiga. Kencang mana? |

Hindari: "Halo guys", "Ini kipas biasa, ini kipas 3 in 1", "Sini aku jelasin", "Jujur, nyesel baru tahu". Teks di layar (`hook.layar`) bukan salinan ucapan, tetapi pertanyaan versi pendeknya.

## Kalimat

- Satu kalimat, satu gambar. 4 sampai 9 kata.
- Tulis seperti bicara ke teman: "Colok, nyala." lebih baik dari "Produk ini mudah digunakan."
- Teks besar (`layar`) adalah kesimpulannya dalam 1 sampai 4 kata: "Tinggal colok", "8 bilah".
- Akui batasnya: "Yang ini delapan. Tapi belum tentu lebih kencang."
- Hasil ronde menyebut alasannya, bukan hanya pemenangnya.
- Jangan mengulang nama produk di setiap kalimat. Gambarnya sudah menunjuk.

Untuk ElevenLabs v4, arahan suara boleh ditulis dalam kurung siku, misalnya `[penasaran] Terus, kencang mana?`. Arahan tidak ikut tampil di layar. Cukup satu atau dua per video.

## Kesimpulan dan ajakan

"Pilih A kalau..." dan "pilih B kalau..." menyebut **keadaan pembeli**, bukan fitur. "Kipasnya diam di satu ruangan" lebih berguna dari "ingin yang simpel".

Ajakan memberi alasan membuka halaman produk: "Cek ukuran tiangnya di keranjang bawah." Shopee memakai "keranjang bawah", TikTok "keranjang kuning". Tidak ada "beli sekarang" atau stok terbatas.

## Penilaian isi

`nilai.json` berisi 16 pertanyaan. Yang paling sering lemah di format perbandingan:

- **Akhirnya mudah ditebak.** Produk yang dijual menang terus. Perbaiki di ronde terakhir.
- **Bagian membosankan.** Biasanya kalimat yang hanya menyebut spesifikasi. Buang, atau ubah menjadi akibatnya bagi pemakai.
- **Bedanya dari video lain.** Harus ada satu hal yang tidak ditulis di halaman produk.
- **Diingat setelah 24 jam.** Coba tulis dalam satu kalimat. Kalau tidak bisa, idenya belum tajam.
