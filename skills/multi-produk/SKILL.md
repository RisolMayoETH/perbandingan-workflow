---
name: multi-produk
description: Membuat video affiliate vertikal yang menjelaskan 2 sampai 4 produk Shopee atau TikTok supaya penonton tahu mana yang cocok untuk kebutuhannya. Pakai saat pengguna meminta video dua produk, beda merek, biasa vs upgrade, panduan varian, atau beberapa pilihan untuk satu masalah. Bukan pertandingan dan tidak ada pemenang.
---

# Multi-Product Affiliate Explainer

Hasil: video 1080x1920 dengan foto produk fotorealistis, suara Indonesia, subtitle per kata, dan animasi. Setiap produk dijelaskan jujur: gunanya, batasnya, dan cocok untuk siapa.

Agent mengisi data. Mesin yang mengurus tata letak, animasi, dan pemeriksaan. **Jangan menulis proyek animasi sendiri.**

## Larangan

- Tidak ada maskot, kartun, timbangan, skor, ronde, bobot, pemenang, atau pecundang.
- Foto produk wajib hasil AI Image Generator berdasarkan foto asli. Bukan SVG, vektor, clay, low-poly, gambar kode, atau foto barang lain.
- Klaim tanpa bukti tidak ditulis. Bila datanya tidak ada, katakan tidak ada.
- Tidak ada render final atau ZIP sebelum pengguna menyetujui preview gambar **dan** preview video.
- `approve.mjs` hanya dijalankan setelah pengguna menjawab di chat. Isi `--note` dengan kalimat pengguna, bukan kalimat agent.

## Alur singkat

Semua perintah dijalankan dari folder ini. `J` adalah folder kerja, contoh `job/kipas`.

| Tahap | Perintah | Agent mengisi |
|---|---|---|
| 1. Mulai | `node scripts/start.mjs J --product "<folder ekstensi>" --product "<folder ekstensi>"` | |
| 2. Analisis | | `analysis.json`, `evidence[]`, `identity`, [panduan](panduan/analisis-produk.md) |
| 3. Cerita | `node scripts/outline.mjs J --story <format>` | `hooks[]`, `scenes[]`, [panduan](panduan/storytelling.md). Dua produk: [kiri-kanan](panduan/format-belah.md) |
| 4. Cek naskah | `node scripts/validate.mjs J --stage script` | Perbaiki sampai LOLOS |
| 5. Review | `node scripts/review.mjs J --stage script` | `review.json`, [panduan](panduan/review.md) |
| 6. Prompt foto | `python scripts/photos.py colors J` lalu `node scripts/photo-prompts.mjs J` | Kirim `prompts/*.md` ke pengguna |
| 7. Potong foto | `python scripts/photos.py key J` lalu `python scripts/photos.py qc J` | Bandingkan dengan foto asli, `confirm-photo.mjs`. Ada rona hijau: `photos.py clean J` |
| 8. Undi tampilan | `node scripts/pick-look.mjs J` | |
| 9. **Preview gambar** | `node scripts/render.mjs J --images` lalu `node scripts/render.mjs J --draft` | **Kirim `preview/lembar.jpg`, `preview/kalimat.md`, dan `preview/draf-gerak.mp4`, tunggu jawaban** |
| 10. Suara | `node scripts/voice.mjs J` (`--edge` gratis, `--files` rekaman), atau `voice-import.mjs` untuk satu MP3 | [Panduan suara](panduan/suara.md) |
| 11. Preview video | `node scripts/render.mjs J --video` lalu `node scripts/review.mjs J --stage preview` | Tonton, isi `review.json`, perbaiki |
| 12. **Persetujuan** | | **Kirim `preview/video.mp4`, tunggu jawaban** |
| 13. Final | `node scripts/render.mjs J --final` atau `node scripts/package.mjs J` | |

Urutan lengkap 24 langkah ada di [WORKFLOW.md](../../WORKFLOW.md). Cara menangani error ada di [RUNBOOK.md](RUNBOOK.md).

## Isi `episode.json` yang ditulis agent

```jsonc
{
  "question": "Kalau kipasnya cuma di kamar, perlu yang 3 in 1?",
  "story": "worth-the-upgrade",
  "evidence": [{ "id": "b1", "productId": "product-b", "type": "listing", "attribute": "height_positions",
                 "value": 3, "unit": "position", "source": "Spesifikasi toko", "verified": true }],
  "hooks": [{ "text": "...", "angle": "momen repot", "visual": "...", "scores": { "relevance": 4, "curiosity": 4, "clarity": 5, "visual": 4, "holding": 3, "evidence": 5, "loop": 4, "benefit": 4 },
              "loop": "...", "answeredIn": "pilih", "answer": "..." }],
  "hook": 0,
  "scenes": [{ "id": "buka", "layout": "opening", "products": ["product-a", "product-b"],
               "say": "...", "title": "...", "evidence": ["b1"],
               "shots": [{ "product": "product-a", "photo": "01", "motion": "rise" }] }]
}
```

- `layout`: `opening`, `hero`, `detail`, `feature`, `compare`, `transition`, `recommend`, `closing`, `cta`.
- `motion`: `push-in`, `pull-out`, `pan`, `rise`, `slide`, `reveal`, `detail-zoom`, `parallax`, `rack-focus`, `match-cut`, `split`, `bounce`, `hold`. Gerakan yang sama tidak boleh dipakai dua adegan berturut-turut.
- `at` pada poin, penunjuk, dan ukuran diisi kata yang sama persis dengan yang ada di `say`. Elemen itu muncul saat kata tersebut diucapkan.
- `focus: [x, y]` menunjuk bagian produk, dihitung dari **badan produknya**, bukan tepi foto. `[0,0]` kiri atas, `[.5,.5]` tengah, `[1,1]` kanan bawah.
- `measure` menggambar garis ukuran. Labelnya wajib sama dengan nilai bukti.
- `limitations` setiap produk harus benar-benar terdengar atau terlihat di video. Validator menolaknya bila tidak.
- `"format": "split"` adalah tampilan kiri-kanan, bawaan untuk dua produk. **Baca [panduan format kiri-kanan](panduan/format-belah.md) sebelum menulis adegan.** Judul yang sama berarti satu topik, dan pasangan foto wajib sepose dan searah.
- `size` pada produk (0.4 sampai 1) menjaga perbandingan tinggi antarproduk tetap wajar.

Contoh yang lolos pemeriksaan naskah ada di `examples/`.

## Panduan

[**Format kiri-kanan**](panduan/format-belah.md) · [Suara](panduan/suara.md) · [Storytelling](panduan/storytelling.md) · [Analisis produk](panduan/analisis-produk.md) · [Bukti](panduan/bukti.md) · [Prompt foto](panduan/prompt-foto.md) · [Chroma key](panduan/chroma-key.md) · [Style dan animasi](panduan/style.md) · [Palet](panduan/palet.md) · [Review](panduan/review.md) · [Migrasi dari v1](panduan/migrasi.md)
