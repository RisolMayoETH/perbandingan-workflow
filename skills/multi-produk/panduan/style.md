# Style dan animasi

Style diundi oleh `pick-look.mjs`. Setiap style punya huruf, posisi teks, hiasan, dan perpindahan sendiri, jadi video berikutnya tidak terasa sama.

| No | Nama | Ciri |
|---|---|---|
| 1 | Bright Studio | Huruf Anton besar, teks berjalan samar, sapuan diagonal |
| 2 | Editorial | Tebal dan miring berpasangan, garis emas, tirai vertikal |
| 3 | POV Organic | Tulisan tangan, stabilo, geser galeri |
| 4 | Kinetic Pop | Gelombang warna, pita miring, perpindahan cepat |
| 5 | Upgrade Check | Tanda registrasi, fokus aktif, judul muncul dari kabur |
| 6 | Femme Chic | Serif miring, garis tipis, sapuan sutra |
| 7 | Real Life UGC | Rekaman asli penuh layar |
| 8 | Premium Cinematic | Serif di tengah, cahaya lokal, pudar pelan |
| 9 | Product Demonstration | Rekaman asli dengan langkah bernomor |
| 10 | Native Social Review | Teks tebal bergaris bawah, sederhana |

Susunannya juga berbeda. Style 3 dan 4 menaruh dua produk bertingkat, style 5 dan 9 menyusun perbandingan per baris, serta style 8 dan 10 menaruh judul di bawah produk pada adegan tertentu.

Style 7 dan 9 hanya masuk undian bila ada **rekaman asli** (`footage` dengan `real: true`). Video hasil AI atau foto yang digerakkan tidak dihitung sebagai rekaman.

```sh
node scripts/pick-look.mjs J            # undi
node scripts/pick-look.mjs J --reroll   # undi lagi
node scripts/pick-look.mjs J --style 6  # hanya bila pengguna meminta
```

Undian menghabiskan semua style yang tersedia sebelum mengulang. Riwayatnya ada di `riwayat-tampilan.json`.

## Gerakan

| Tujuan | Gerakan |
|---|---|
| Mengenalkan produk | `rise`, `reveal`, `push-in` |
| Menunjuk bagian kecil | `detail-zoom` dengan `focus` |
| Membandingkan | `split`, `slide`, `rack-focus` |
| Pindah produk atau posisi | `match-cut`, `pan` |
| Kesan luas | `pull-out`, `parallax` |
| Menekankan kata | `bounce` |
| Memberi waktu membaca | `hold` |

Yang tidak dibuat: foto diputar seolah objek 3D, produk berubah bentuk menjadi produk lain, dan satu gerakan yang sama terus-menerus. Satu foto datar hanya punya satu sisi, jadi putaran palsu membuat produk terlihat bengkok.

Durasi satu adegan paling enak 2 sampai 4 detik. Ganti foto di tengah adegan dengan menambah `shots` kedua yang punya `at`.

## Suara

| Pilihan | Perintah | Waktu kata |
|---|---|---|
| ElevenLabs | `voice.mjs J` | Asli dari penyedia |
| Edge TTS | `voice.mjs J --edge` | Asli dari penyedia |
| Rekaman sendiri | `voice.mjs J --files` | Perkiraan dari jeda suara, perlu dicek |

Kata yang sedang diucapkan disorot di subtitle. Bila waktunya perkiraan, video final ditolak sampai preview ditonton dan dicatat dengan `--sync-checked`.

Musik dan bunyi dibuat oleh skrip sendiri. Ganti musik dengan menaruh `audio/music.mp3`, pastikan haknya boleh dipakai.
