# Panduan untuk agent

Baca ini sebelum menyentuh proyek apa pun. Berlaku untuk Claude, Codex, Gemini, Muse, dan agent lain.

## Urutan yang tidak boleh ditukar

1. Data produk dulu, lalu analisis, lalu cerita. Jangan menulis hook sebelum tahu apa yang bisa dibuktikan.
2. Naskah lolos dulu, baru membuat foto. Naskah menentukan foto mana yang dipakai.
3. Foto 01 benar dulu, baru foto 02 sampai 08.
4. Gambar disetujui dulu, baru membuat suara.
5. Video disetujui dulu, baru final atau ZIP.

Skrip menolak bila urutan dilompati. Jangan mengakali penolakan dengan mengubah skrip, `approvals.json`, `review.json`, atau `qc/confirmed.json` secara manual.

## Dua produk: pakai format kiri-kanan

`start.mjs` memasang `"format": "split"` untuk dua produk. Baca [panduan format kiri-kanan](panduan/format-belah.md) sampai selesai sebelum menulis adegan. Tiga hal yang paling sering terlewat:

1. Dua adegan dalam satu topik harus memakai **judul yang sama persis**.
2. Pasangan foto harus **sepose dan searah**. Lihat gambarnya, jangan percaya nomornya.
3. Kirim **draf bergerak** sebelum membuat suara.

## Dua titik berhenti

Agent **wajib berhenti dan menunggu jawaban pengguna** di dua tempat:

| Kapan | Yang dikirim | Yang ditanyakan |
|---|---|---|
| Setelah `render.mjs --images` dan `--draft` | `preview/lembar.jpg`, `preview/kalimat.md`, dan `preview/draf-gerak.mp4` | Apakah gambar, gerakan, teks, dan urutannya sudah pas? Adakah kalimat yang tidak benar? |
| Setelah `render.mjs --video` dan review preview selesai | `preview/video.mp4` | Apakah suara, gerakan, dan subtitle sudah pas? |

Contoh jawaban revisi dari pengguna: "Adegan 3 ganti fotonya", "suaranya kecepetan", "judul adegan 2 kepanjangan". Kerjakan yang diminta saja, lalu buat preview lagi.

"Lanjut", "oke", atau "sudah bagus" dari pengguna dihitung sebagai persetujuan untuk satu preview itu saja. Diam tidak dihitung.

Bila aset berubah setelah disetujui, persetujuannya hangus. Render ulang preview dan tanyakan lagi.

## Yang diputuskan mesin, bukan agent

- **Style dan palet diundi** oleh `pick-look.mjs`. Jangan memilih biru, jangan memilih favorit. Riwayatnya dicatat supaya video berikutnya tidak sama. Pakai `--style` atau `--palette` hanya bila pengguna memintanya.
- Tata letak, ukuran huruf, area aman, alas kontras, dan musik.
- Warna layar chroma key, dipilih dari warna foto asli.

## Yang diputuskan agent

Pertanyaan pembelian, format cerita, hook, kalimat, bukti yang dipakai, foto mana di adegan mana, dan gerakan kamera.

## Yang harus dikerjakan pengguna

Membuat gambar di AI Image Generator (kecuali agent punya alatnya), menyetujui preview, dan memberi kunci ElevenLabs bila ingin suara itu.

## Kesalahan yang paling sering

| Salah | Benar |
|---|---|
| Mengisi foto yang belum ada dengan ilustrasi | Kirim prompt, lalu tunggu fotonya |
| Menulis "pasti awet" karena bahannya tebal | Tulis bahannya saja |
| "8 bilah jadi lebih kencang" | "8 bilah. Kekuatan anginnya tidak ditulis penjual." |
| Menulis naskah sebelum membaca `ref/` dan `seller.txt` | Baca data dan foto asli dulu |
| Memasangkan foto kiri dan kanan dari nomornya | Lihat gambarnya, lalu isi `pose` |
| Membuat suara berkali-kali untuk mencoba | Setujui gambar dan gerakan dulu, lalu buat suara sekali |
| Memakai spesifikasi toko lain | Pakai data dari tautan yang dijual |
| Memberi nilai 10 dan "tidak ada masalah" | Tulis masalah yang paling mengganggu, lalu perbaiki |
| Mengatakan "sudah diuji" padahal belum | Sebutkan perintah yang dijalankan dan hasilnya |
