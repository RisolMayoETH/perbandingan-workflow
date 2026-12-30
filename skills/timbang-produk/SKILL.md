---
name: timbang-produk
description: >-
  Buat video affiliate vertikal yang membandingkan dua produk (biasa vs upgrade, dua produk, atau dua varian)
  untuk Shopee Video dan TikTok, dengan maskot timbangan yang miring setiap ronde. Gunakan saat pengguna meminta
  video perbandingan, perbedaan, "A vs B", "mending mana", atau memberi dua produk untuk dibandingkan. Mencakup
  naskah, bukti, prompt foto, suara, pratinjau, render, dan paket render. Untuk satu produk saja, pakai my-affiliate-skill.
compatibility: Node 20+, FFmpeg, Google Chrome. Python 3.10+ dengan numpy, Pillow, scipy untuk memotong latar foto.
metadata:
  version: "1.0.0"
---

# Timbang Produk

Timbi, maskot berkepala timbangan dapur, memegang satu produk di tiap tangan. Setiap ronde menjatuhkan bobot ke produk yang unggul, lalu tubuh Timbi, jarumnya, dan batas warna di layar ikut miring. Penonton menunggu akhirnya: mana yang lebih berat?

Tugasmu mengisi **satu berkas**, `episode.json`. Mesin yang mengurus tata letak, gerak, warna, teks bawah, bunyi, dan musik. Jangan membuat proyek animasi sendiri dan jangan mengubah isi `mesin/` untuk satu video.

Jalankan semua perintah dari folder ini. Pakai bahasa pengguna, dan bahasa Indonesia sehari-hari untuk naskah.

## Tiga janji ke penonton

1. **Jujur.** Setiap klaim punya sumber. Setiap produk menang atau seri di minimal satu ronde. Kalau tidak ada yang bisa dimenangkan produk satunya, topiknya salah pilih.
2. **Ada jawabannya.** Selalu ditutup dengan "pilih A kalau..." dan "pilih B kalau...".
3. **Tidak buang waktu.** 28 sampai 40 detik. Setiap kalimat mengubah gambar atau skor.

## Urutan kerja

### 1. Mulai

```sh
npm install
node scripts/mulai.mjs job/<slug> --a "Kipas biasa" --b "<folder produk dari ekstensi>"
```

`--a` dan `--b` menerima folder hasil ekstensi Affiliate Auto-Factory (berisi `product.json`) atau nama produk biasa tanpa merek. Tambahkan `--platform tiktok` bila perlu. Palet diundi otomatis dan tidak berulang. Pakai `--palet` hanya jika pengguna menyebut warna.

Baca `ref/a/`, `ref/b/`, dan lihat setiap foto. Bila data penting tidak ada, tanyakan.

### 2. Tulis naskah

Baca [referensi/naskah.md](referensi/naskah.md) dan [referensi/bukti.md](referensi/bukti.md), lalu isi `episode.json` sesuai [referensi/episode.md](referensi/episode.md). Contoh jadi: [contoh/kipas/episode.json](contoh/kipas/episode.json).

Urutan berpikir: tentukan dilema pembeli, cari 3 hal yang mengubah keputusan, cari kekurangan produk yang dijual, baru tulis kalimatnya.

### 3. Nilai isinya

Isi `nilai.json`. Setiap pertanyaan dijawab `kuat`, `cukup`, atau `lemah` dengan alasan yang menunjuk ke bagian video. Yang belum `kuat` berarti naskahnya diperbaiki, bukan nilainya dinaikkan.

```sh
node scripts/cek.mjs job/<slug>
```

Foto yang belum ada masih wajar di tahap ini. Kesalahan lain harus selesai.

### 4. Siapkan foto

```sh
node scripts/prompt-foto.mjs job/<slug>
```

Buat gambarnya di Muse atau Gemini dari `PROMPT_FOTO.md`, periksa terhadap foto asli, lalu potong latarnya. Panduan: [referensi/visual.md](referensi/visual.md).

### 5. Suara

```sh
node scripts/suara.mjs job/<slug>            # ElevenLabs, butuh ELEVENLABS_API_KEY
node scripts/suara.mjs job/<slug> --edge     # gratis, butuh: pip install edge-tts
node scripts/suara.mjs job/<slug> --berkas   # rekaman sendiri di audio/mentah/<id>.mp3
```

Suara boleh dibuat setelah pratinjau pertama disetujui supaya tidak boros. Waktu gambar mengikuti suara secara otomatis.

### 6. Pratinjau, lalu berhenti

```sh
node scripts/render.mjs job/<slug>
```

Buka `pratinjau/lembar.jpg` dan periksa sendiri dengan daftar di bawah. Lalu kirim ke pengguna dan **tunggu persetujuan**. Jangan merender video sebelum itu.

### 7. Render atau kirim paket

```sh
node scripts/render.mjs job/<slug> --final --disetujui   # hasil: video.mp4
node scripts/paket.mjs job/<slug> --disetujui            # ZIP untuk dirender di tempat lain, misalnya Muse
```

`--disetujui` hanya dipakai setelah pengguna benar-benar menyetujui pratinjau terakhir. Bila `episode.json` berubah, buat pratinjau baru.

## Periksa pratinjau

- [ ] Gambar pertama sudah memperlihatkan dua produk dan pertanyaannya.
- [ ] Bentuk, warna, logo, dan jumlah bagian produk sama dengan foto asli.
- [ ] Kedua produk difoto setara: ukuran, cahaya, dan sudutnya adil.
- [ ] Lingkaran kuning menunjuk bagian yang sedang dibicarakan.
- [ ] Tidak ada sisa hijau atau magenta di tepi produk.
- [ ] Teks besar bisa dipahami tanpa suara.
- [ ] Hasil tiap ronde cocok dengan buktinya.
- [ ] Label "contoh, data simulasi" tidak muncul di video asli.

## Lapor ke pengguna

Sebutkan: dilema yang dijawab, hasil tiap ronde, palet hasil undian, durasi, klaim yang sumbernya lemah, dan apa yang belum diperiksa. Jangan mengatakan sudah diperiksa bila belum.
