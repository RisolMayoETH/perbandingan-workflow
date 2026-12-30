# Review

Dilakukan dua kali: setelah naskah lolos (`--stage script`) dan setelah preview video ditonton (`--stage preview`).

```sh
node scripts/review.mjs J --stage script
```

Perintah pertama membuat lembar kosong di `review.json`. Isi, lalu jalankan lagi untuk memeriksa kelengkapannya.

## Lima peran

| Peran | Yang dicari |
|---|---|
| Product Analyst | Klaim yang melebihi bukti, data tertukar antarproduk, keterbatasan yang disembunyikan |
| Creative Director | Hook lemah, adegan membosankan, urutan yang bisa ditebak, kalimat kaku |
| Visual Director | Foto tidak mirip aslinya, produk terlalu kecil, teks menutupi, gerakan monoton |
| Buyer Perspective | Yang masih membingungkan sebelum membeli, anjuran yang terasa memaksa |
| Technical QA | Subtitle terlambat, suara putus, teks di luar area aman, durasi |

Bila agent bisa menjalankan sub-agent, beri setiap peran sub-agent sendiri dan jangan tunjukkan nilai peran lain. Bila tidak, kerjakan satu per satu dan tulis temuan **sebelum** memberi nilai.

## Menilai kalimat satu per satu

Lembar review naskah berisi `claims`: kalimat yang tidak bisa dibuktikan skrip. Product Analyst mengisi setiap baris.

| `kind` | Untuk | `basis` |
|---|---|---|
| `fakta` | Menyatakan sesuatu tentang produk | Wajib menyebut ID bukti |
| `situasi` | Kebiasaan atau tempat penonton | Alasan singkat |
| `saran` | Hal yang perlu dicek | Alasan singkat |
| `batasan` | Hal yang tidak diketahui atau kekurangan | Asal informasinya |

Bila sebuah kalimat ternyata klaim tanpa bukti, ubah kalimatnya. Jangan memberi label `situasi` supaya lolos.

## Aturan

- `where` menyebut id adegan, produk, atau bagian yang jelas.

- Setiap peran menulis minimal satu masalah nyata: `where`, `issue`, `fix`.
- Masalah `high` wajib punya `resolution`, yaitu apa yang sudah diubah. Bukan "akan diperbaiki".
- Nilai di bawah 7 menghentikan proses.
- Semua peran memberi 10 ditolak.
- Naskah berubah berarti review diulang. `--refresh` mengosongkan nilai dan jawaban lama.
- Dua peran tidak boleh menulis masalah yang sama persis.

Temuan yang tidak berguna: "sudah bagus, bisa ditingkatkan". Temuan yang berguna: "Adegan 3 mengulang isi adegan 2. Ganti dengan cara melepas tiangnya."

## 14 pertanyaan

Jawab di `answers`, minimal satu kalimat yang spesifik untuk video ini: alasan menonton, alasan bertahan, tiga detik pertama, bagian membosankan, kejelasan tiap produk, manfaat, bantuan keputusan, kepercayaan, klaim berlebihan, pembeda, manfaat tanpa membeli, alasan mengikuti akun, hook terjawab, dan paham tanpa suara.

## Batasnya

Skrip memeriksa bahwa review diisi lengkap. Skrip tidak bisa memastikan reviewer benar-benar menonton. Mutunya tetap bergantung pada agent yang mengisi.
