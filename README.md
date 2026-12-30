# Perbandingan Workflow

Skill untuk membuat video affiliate yang **menjelaskan 2 sampai 4 produk** di Shopee Video dan TikTok, supaya penonton tahu mana yang cocok untuk kebutuhannya.

Versi 2.0.0-rc.2. Tidak ada maskot, skor, atau pemenang. Foto produknya fotorealistis, dibuat di AI Image Generator berdasarkan foto asli.

**[Format kiri-kanan](skills/multi-produk/panduan/format-belah.md)** · **[Workflow 24 langkah](WORKFLOW.md)** · **[Instruksi skill](skills/multi-produk/SKILL.md)** · [Panduan agent](skills/multi-produk/PANDUAN-AGENT.md) · [Runbook](skills/multi-produk/RUNBOOK.md) · [Perubahan](CHANGELOG.md)

## Yang bisa dibuat

| Mode | Contoh pertanyaan |
|---|---|
| Jenis sama, beda merek | Dua sandal wanita, mana yang cocok buat jalan jauh? |
| Biasa dan upgrade | Kalau kipasnya cuma di kamar, perlu yang 3 in 1? |
| Panduan varian | Rak 3, 4, atau 5 susun buat dapur sempit? |
| Satu masalah, beberapa barang | Kamar gelap, lampunya yang mana? |

Untuk dua produk, tampilannya **kiri dan kanan**. Sisi yang sedang dibahas melebar, lalu gantian.

## Yang kamu kerjakan

Kamu tidak perlu menulis kode. Tugasmu hanya empat:

1. **Ambil data produk.** Pakai ekstensi Chrome Affiliate Auto-Factory di halaman produk Shopee, untuk setiap produk. Hasilnya satu ZIP per produk di folder Unduhan. Ekstrak dulu.
2. **Buat foto dari prompt.** Agent memberi 8 prompt per produk. Dua produk berarti 16 gambar, empat produk berarti 32. Buat di AI Image Generator, lalu simpan di folder yang disebut agent.
3. **Setujui preview gambar.** Agent mengirim satu lembar berisi semua adegan dan draf bergerak tanpa narator.
4. **Setujui preview video.** Setelah itu video akhir dibuat.

Sisanya dikerjakan agent. Mulai dengan mengirim ini:

> Baca `skills/multi-produk/PANDUAN-AGENT.md`, `SKILL.md`, dan `panduan/format-belah.md`. Buat video kiri-kanan dari folder `kipas-a` dan `kipas-b`. Berhenti dan kirim lembar gambar serta draf bergeraknya dulu, sebelum membuat suara.

Belum punya data ekstensinya? Kirim tautan, tangkapan layar halaman produk, dan foto aslinya ke agent. Agent bisa mengisi datanya manual.

## Memasang di komputer

Cukup sekali, dan agent bisa mengerjakannya. Perlu Node 20+, Python 3.10+, FFmpeg, dan Google Chrome.

```sh
cd skills/multi-produk
npm install
python -m pip install -r requirements.txt
npm run contoh
```

Perintah terakhir membuat `examples/kipas-biasa-vs-3in1/preview/lembar.jpg`. Buka berkas itu untuk melihat susunan videonya. Fotonya masih berupa kotak bertulisan, karena contoh sengaja tidak diisi foto pengganti.

## Isi repo

| Folder | Isi |
|---|---|
| `skills/multi-produk/scripts` | Semua perintah, dari mengambil data sampai render |
| `skills/multi-produk/engine` | Mesin tata letak dan animasi, 10 style |
| `skills/multi-produk/config` | Format cerita, foto, durasi, palet, dan suara |
| `skills/multi-produk/panduan` | Sebelas panduan pendek |
| `skills/multi-produk/examples` | Enam contoh bertanda simulasi, dengan prompt foto lengkap |
| `skills/multi-produk/colab` | Render di Google Colab |
| `legacy/timbang-produk` | Versi 1, tetap bisa dipakai untuk proyek lama |

Pasang ke agent: salin seluruh folder `skills/multi-produk` ke folder skill agent, misalnya `.agents/skills/multi-produk`.

## Lisensi font

Semua font memakai SIL Open Font License. Lisensinya ada di `skills/multi-produk/engine/fonts`. Musik dan bunyi bawaan dibuat oleh `scripts/audio.mjs`.
