# Format kiri-kanan (dua panel)

Format bawaan untuk **dua produk**. Produk pertama selalu di kiri, produk kedua selalu di kanan. Sisi yang sedang dibahas melebar, lalu gantian. Semua gerakannya dikerjakan mesin.

```jsonc
"format": "split"   // di episode.json, diisi otomatis oleh start.mjs
```

Untuk 3 atau 4 produk format ini tidak berlaku. Hapus barisnya bila pengguna meminta susunan lama.

## Enam aturan

1. **Data dan foto asli dulu, naskah belakangan.** Baca `ref/` dan `seller.txt` kedua produk sebelum menulis satu kalimat pun.
2. **Satu topik = dua adegan.** Kiri dulu, lalu kanan.
3. **Judul kedua adegan harus sama persis.** Itu tanda satu topik. Foto kedua sisi berganti bersamaan di awal topik.
4. **Pasangan foto harus sepose.** Samping dengan samping, belakang dengan belakang. Validator menolak yang tidak cocok.
5. **`at` menentukan kapan poin muncul.** Isinya kata yang sama persis dengan yang ada di `say`. Di adegan berisi dua produk, `at` juga menentukan sisi mana yang mendapat giliran.
6. **Jangan mengatur posisi, ukuran panel, atau ayunan.** Tidak ada setelannya, dan memang tidak perlu.

## Pola adegan

```sh
node scripts/outline.mjs J --story buyer-scenario --topics 2
```

| Adegan | Layout | Produk | Judul |
|---|---|---|---|
| `buka` | `opening` | kiri dan kanan | Kesamaan atau pertanyaannya |
| `topik1-kiri` | `feature` | kiri | Lihat tumitnya |
| `topik1-kanan` | `feature` | kanan | Lihat tumitnya |
| `topik2-kiri` | `feature` | kiri | Cek ukurannya |
| `topik2-kanan` | `feature` | kanan | Cek ukurannya |
| `pilih` | `recommend` | kiri dan kanan | Mau dipakai ke mana? |
| `cek` | `cta` | kiri dan kanan | Pilih warnamu |

Dua topik cukup untuk 20 sampai 28 detik.

### Contoh satu topik

```json
[
  {
    "id": "topik1-kiri", "layout": "feature", "products": ["product-a"],
    "say": "Mary Jane ini tumitnya tertutup.",
    "title": "Lihat tumitnya",
    "points": [{ "product": "product-a", "text": "Tumit tertutup", "at": "tertutup" }],
    "evidence": ["a2"],
    "shots": [{ "product": "product-a", "photo": "06", "motion": "push-in" }]
  },
  {
    "id": "topik1-kanan", "layout": "feature", "products": ["product-b"],
    "say": "MARLYN Yuki tumitnya terbuka.",
    "title": "Lihat tumitnya",
    "points": [{ "product": "product-b", "text": "Tumit terbuka", "at": "terbuka" }],
    "evidence": ["b2"],
    "shots": [{ "product": "product-b", "photo": "02", "motion": "slide" }]
  }
]
```

### Contoh adegan rekomendasi

Dua poin dalam satu adegan. Panel kiri melebar saat "rapat" diucapkan, lalu panel kanan saat "praktis" diucapkan.

```json
{
  "id": "pilih", "layout": "recommend", "products": ["product-a", "product-b"],
  "say": "Mau tumit rapat, lihat Mary Jane. Mau praktis, lihat MARLYN.",
  "title": "Mau dipakai ke mana?",
  "points": [
    { "product": "product-a", "text": "Tumit rapat", "at": "rapat" },
    { "product": "product-b", "text": "Tinggal selip", "at": "praktis" }
  ]
}
```

Potongan ini hanya menunjukkan susunannya. Tambahkan `evidence` dan `shots` seperti biasa.

## Memasangkan foto

**Lihat gambarnya, jangan percaya nomornya.** Generator sering memberi sudut yang berbeda dari permintaan, jadi foto 02 kiri belum tentu sepose dengan foto 02 kanan.

1. Jalankan `python scripts/photos.py qc J`, lalu buka `qc/product-a.jpg` dan `qc/product-b.jpg` berdampingan.
2. Isi `pose` pada setiap foto yang dipakai di video:

```json
{ "id": "06", "role": "secondary-detail", "pose": "samping" }
```

   Biarkan isian lain pada foto itu tetap ada. Pilihan `pose`: `samping`, `serong`, `depan`, `belakang`, `atas`, `alas`, `jajaran`, `detail`.

3. Pilih pasangan yang memenuhi semuanya:

| Yang dicek | Benar | Salah |
|---|---|---|
| Sudut | Serong dengan serong | Serong dengan tampak atas |
| Arah hadap | Dua-duanya ke luar, atau dua-duanya ke dalam | Satu ke luar, satu ke dalam |
| Jumlah | Sepasang dengan sepasang | Sepasang dengan satu buah |
| Warna produk | Warna yang sama di sepanjang video | Hitam lalu tiba-tiba krem |

Validator hanya membandingkan `pose`. **Arah hadap, jumlah, dan warna harus dilihat sendiri.** Bila tidak ada pasangan yang cocok, minta satu foto baru. Jangan mencerminkan foto, karena logo dan gespernya ikut terbalik.

`photo-prompts.mjs` sudah meminta foto kiri menghadap ke kiri dan foto kanan menghadap ke kanan.

## Urutan kerja

| No | Langkah | Perintah |
|---|---|---|
| 1 | Baca data dan foto asli | |
| 2 | Kerangka, lalu naskah | `outline.mjs`, `validate.mjs J --stage script` |
| 3 | Potong foto dan periksa | `photos.py key J`, `photos.py qc J` |
| 4 | Bersihkan rona hijau bila diminta QC | `photos.py clean J`, lalu `photos.py qc J` lagi |
| 5 | Pasangkan foto, isi `pose` | `validate.mjs J --stage assets` |
| 6 | Undi tampilan | `pick-look.mjs J` |
| 7 | Lembar gambar dan draf bergerak | `render.mjs J --images`, `render.mjs J --draft` |
| 8 | **Berhenti.** Kirim `preview/lembar.jpg`, `preview/kalimat.md`, dan `preview/draf-gerak.mp4` | tunggu jawaban, lalu `approve.mjs J images --note "..."` |
| 9 | Pasang suara | [Panduan suara](suara.md) |
| 10 | Preview video, tonton, review | `render.mjs J --video`, `review.mjs J --stage preview` |
| 11 | **Berhenti.** Kirim `preview/video.mp4` | tunggu jawaban, lalu `approve.mjs J video --note "..."` |
| 12 | Final | `render.mjs J --final` |

Kirim draf bergerak **sebelum** membuat suara. Pengguna menilai format ini dari gerakannya, dan mengubah naskah setelah suara jadi berarti membayar kredit lagi.

## Kesalahan yang pernah terjadi

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Foto kiri menghadap depan, kanan menghadap belakang | Memasangkan foto dari nomornya | Lihat gambarnya, isi `pose` |
| Foto hanya berganti di satu sisi | Judul dua adegan dalam satu topik berbeda | Samakan judulnya |
| `topik "..." hanya membahas satu sisi` | Topik itu tidak punya adegan untuk produk satunya | Tambahkan adegannya dengan judul yang sama |
| Dua panel diam saja di adegan rekomendasi | Poin tidak punya `at` | Isi `at` untuk kedua poin |
| Ada rona hijau pada produk cokelat atau hitam | Pantulan layar hijau | `photos.py clean J` |
| Kalimat harus dibuang karena ternyata salah | Naskah ditulis sebelum membaca data penjual | Kembali ke langkah 1 |
| Latar biru lagi | Undian memang bisa memberi biru | Bila pengguna minta ganti, `pick-look.mjs J --reroll` |
