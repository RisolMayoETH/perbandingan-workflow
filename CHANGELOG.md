# Perubahan

## 2.0.0-rc.2 (31 Desember 2026)

- **Format kiri-kanan** (`"format": "split"`), bawaan untuk proyek baru berisi dua produk. Proyek lama tidak berubah.
- Panduan baru: [format kiri-kanan](skills/multi-produk/panduan/format-belah.md) dan [suara](skills/multi-produk/panduan/suara.md).
- `render.mjs --draft`: draf bergerak tanpa narator, untuk dinilai sebelum membuat suara.
- `voice-import.mjs`: memasang satu MP3 beserta waktu katanya.
- `photos.py clean`: menetralkan rona hijau. `photos.py qc` sekarang memperingatkan rona itu.
- Validator menolak pasangan foto yang tidak sepose dan topik yang hanya membahas satu sisi.
- Dua produk melebar disusun atas bawah pada format lama, dan ekor huruf judul tidak lagi terpotong.

## 2.0.0-rc.1 (30 Desember 2026)

Arah baru: menjelaskan 2 sampai 4 produk, bukan mempertandingkan dua produk.

**Dihapus dari alur utama**
- Maskot Timbi, timbangan, ronde, bobot, skor, dan kewajiban setiap produk menang.
- Ilustrasi SVG sebagai pengganti foto produk.

**Baru**
- Skill `multi-produk` dengan empat mode dan sepuluh format cerita.
- 8 prompt foto per produk dengan penguncian identitas.
- Potong latar hijau, magenta, dan matte per produk, dengan status PASS, REVIEW, atau REGENERATE.
- Bukti terstruktur. Validator membandingkan angka, satuan, varian, dan pemilik bukti.
- Style 1 sampai 10 dan undian palet yang menghitung kontras semua produk.
- Suara ElevenLabs, Edge, atau rekaman, dengan sorotan kata.
- Review lima peran yang wajib menemukan masalah.
- Kalimat yang tidak bisa dibuktikan skrip wajib dinilai satu per satu, dan yang berisiko ikut dikirim ke pengguna.
- Keterbatasan setiap produk wajib disebut di video.
- Persetujuan mencakup semua aset, dipakai sama oleh render final dan ZIP.
- Notebook Google Colab untuk preview dan final.
- `migrate.mjs` untuk memindahkan data proyek v1.

**Dipindahkan**
- `skills/timbang-produk` menjadi `legacy/timbang-produk`. Proyek v1 tetap bisa dirender.
- `WORKFLOW.md` lama menjadi `legacy/WORKFLOW-v1.md`.

**Celah v1 yang ditutup**
- "8 bilah" bisa ditulis "8 watt" dan lolos.
- Klaim "pasti awet" lolos di bagian putusan.
- Sumber yang masih bertulisan ISI lolos.
- Mengganti foto atau suara setelah disetujui tidak membatalkan persetujuan.
- Suara lama dan baru bisa tercampur bila pembuatan suara terputus.

## 1.0.0

Skill `timbang-produk`: dua produk, maskot Timbi, timbangan, dan ronde.
