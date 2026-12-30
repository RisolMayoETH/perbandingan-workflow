# Perbandingan Workflow

Skill untuk membuat video affiliate yang membandingkan dua produk, untuk Shopee Video dan TikTok.

![Pratinjau contoh kipas biasa vs kipas 3 in 1](skills/timbang-produk/contoh/kipas/lembar.jpg)

Timbi, maskot timbangan, memegang satu produk di tiap tangan. Setiap bukti menjatuhkan bobot, lalu ia miring. Produk yang dijual tidak selalu menang, dan video selalu ditutup dengan siapa yang cocok membeli yang mana.

**[Workflow](WORKFLOW.md)** · **[Instruksi agent](skills/timbang-produk/SKILL.md)** · [Cara menulis naskah](skills/timbang-produk/referensi/naskah.md) · [Aturan bukti](skills/timbang-produk/referensi/bukti.md) · [Isi episode.json](skills/timbang-produk/referensi/episode.md)

## Coba dalam 2 menit

Perlu Node 20+, FFmpeg, dan Google Chrome.

```sh
cd skills/timbang-produk
npm install
npm run contoh
```

Buka `contoh/kipas/pratinjau/lembar.jpg`. Untuk video contoh tanpa suara narator:

```sh
node scripts/render.mjs contoh/kipas --final --disetujui --tanpa-suara
```

## Pasang ke agent

Salin seluruh folder `skills/timbang-produk` ke folder skill agent, misalnya `.agents/skills/timbang-produk`. Contoh perintah pertama ada di [WORKFLOW.md](WORKFLOW.md).

## Isi

| Folder | Isi |
|---|---|
| `skills/timbang-produk/scripts` | mulai, cek, prompt foto, suara, render, paket |
| `skills/timbang-produk/mesin` | Animasi, maskot, dan font |
| `skills/timbang-produk/config` | Palet dan setelan suara |
| `skills/timbang-produk/contoh` | Contoh lengkap dengan data simulasi |

Uji: `npm test`. Font Bagel Fat One dan Plus Jakarta Sans memakai SIL Open Font License, lisensinya ada di `mesin/font`. Musik dan bunyi bawaan dibuat oleh `scripts/efek.mjs`.
