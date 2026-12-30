# Workflow video perbandingan

```mermaid
flowchart TD
  A[Pilih dua produk] --> B[Ambil data dengan ekstensi Shopee]
  B --> C[mulai.mjs: folder kerja dan undian warna]
  C --> D[Tulis dilema, 3 ronde, dan sumbernya]
  D --> E{cek.mjs dan nilai.json}
  E -- belum kuat --> D
  E -- lolos --> F[prompt-foto.mjs, lalu Muse atau Gemini]
  F --> G[Potong latar foto]
  G --> H[Pratinjau 1 gambar per kalimat]
  H --> I{Kamu setuju?}
  I -- revisi --> D
  I -- setuju --> J[suara.mjs dan pratinjau ulang]
  J --> K{Render di mana?}
  K -- laptop --> L[render.mjs --final]
  K -- Muse atau Colab --> M[paket.mjs]
  L --> N[Cek di ponsel, lalu tayang]
  M --> N
```

## Siapa mengerjakan apa

| Tahap | Kamu | Agent | Hasil |
|---|---|---|---|
| 1. Pilih produk | Tentukan dua produk, simpan lewat ekstensi | Menolak pasangan yang tidak sebanding | Dua folder produk, atau satu folder dan satu nama barang biasa |
| 2. Mulai | | `mulai.mjs` | `job/<slug>/` dan palet |
| 3. Naskah | | Isi `episode.json` dan `nilai.json` | Lolos `cek.mjs` |
| 4. Foto | Jalankan prompt di Muse atau Gemini | Tulis prompt, periksa, potong latar | `foto/` |
| 5. Pratinjau | **Setujui atau minta revisi** | `render.mjs`, periksa sendiri dulu | `pratinjau/lembar.jpg` |
| 6. Suara | Pilih suara bila mau ganti | `suara.mjs`, pratinjau ulang | `audio/` |
| 7. Render | | `render.mjs --final` atau `paket.mjs` | `video.mp4` atau ZIP |
| 8. Tayang | Unggah dan tautkan produk | | |

Dua gerbang yang tidak boleh dilewati: naskah lolos `cek.mjs`, dan pratinjau disetujui kamu.

## Perintah untuk agent

> Baca skills/timbang-produk/SKILL.md dan ikuti urutannya. Bandingkan [A] dengan [B] untuk Shopee. Data produknya ada di [folder]. Kirim naskah dan pratinjau dulu, jangan render sebelum aku setujui.

## Memilih pasangan produk

Pasangan yang bagus punya **dilema nyata**: orang memang ragu di antara keduanya, dan masing-masing cocok untuk kebutuhan berbeda.

| Mode | Contoh | Tautan |
|---|---|---|
| `biasa-vs-upgrade` | Kipas biasa vs kipas 3 in 1 | Yang upgrade |
| `dua-produk` | Blender portabel vs blender kaca | Keduanya |
| `varian` | Rak 3 susun vs 5 susun | Produk yang sama |

Lewati pasangan yang satu sisinya unggul di semua hal, atau yang bedanya hanya warna.

## Setelah tayang

Catat retensi 3 detik, persen tonton habis, dan klik. Perbaiki satu hal saja per video berikutnya:

| Yang rendah | Ubah |
|---|---|
| Retensi 3 detik | Hook dan dilemanya |
| Tonton habis | Urutan ronde, buang kalimat spesifikasi |
| Klik | Kalimat "pilih B kalau..." dan alasan membuka keranjang |
| Komentar | Ronde terakhir, buat hasilnya lebih bisa diperdebatkan tetapi tetap berdasar |
