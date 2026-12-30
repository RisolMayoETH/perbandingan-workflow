# Untuk semua agent

Baca [skills/multi-produk/PANDUAN-AGENT.md](skills/multi-produk/PANDUAN-AGENT.md), lalu [SKILL.md](skills/multi-produk/SKILL.md), dan kerjakan berurutan.

- Untuk dua produk, baca juga [panduan format kiri-kanan](skills/multi-produk/panduan/format-belah.md) sebelum menulis adegan.
- Isi `job/<slug>/episode.json`. Jangan menulis animasi atau tata letak sendiri.
- Style dan palet diundi `pick-look.mjs`. Jangan memilih sendiri kecuali pengguna memintanya.
- Foto produk wajib hasil AI Image Generator dari foto asli. Jangan diganti SVG, kartun, atau gambar kode.
- Setiap klaim menunjuk ke `evidence` yang sudah dicek.
- Berhenti dua kali dan tunggu jawaban pengguna: setelah `preview/lembar.jpg` dengan `preview/draf-gerak.mp4`, dan setelah `preview/video.mp4`.
- Jangan mengubah `approvals.json` secara manual.
- Jangan memasukkan `job/`, kunci API, atau video ke Git.
- `legacy/` hanya untuk proyek versi 1.
