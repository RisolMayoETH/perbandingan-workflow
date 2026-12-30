# Isi episode.json

Contoh lengkap: [../contoh/kipas/episode.json](../contoh/kipas/episode.json)

| Kunci | Isi | Batas |
|---|---|---|
| `slug` | nama pendek | huruf kecil, angka, `-` |
| `platform` | `shopee` atau `tiktok` | |
| `mode` | `biasa-vs-upgrade`, `dua-produk`, `varian` | |
| `palet` | hasil undian `mulai.mjs` | lihat `config/palet.json` |
| `produk.a`, `produk.b` | `nama`, `foto`, `tertaut` | nama 18 huruf |
| `produk.*.ukuran` | 0.4 sampai 1, bila satu produk aslinya lebih kecil | opsional |
| `sumber[]` | `id`, `produk`, `jenis`, `isi`, `asal` | lihat [bukti.md](bukti.md) |
| `hook` | `ucap`, `layar` | 70 dan 46 huruf |
| `ronde[]` | 2 sampai 4 ronde, idealnya 3 | |
| `putusan.a`, `putusan.b` | `ucap`, `layar`, `foto` opsional | 78 dan 32 huruf |
| `cta` | `ucap`, `layar` | 60 dan 40 huruf |

## Satu ronde

```json
{
  "judul": "Hitung bilahnya",
  "tanya": "Sekarang lihat dari dekat.",
  "mulaiDari": "a",
  "tampilan": "angka",
  "a": { "ucap": "Yang ini tiga bilah.", "layar": "3 bilah", "nilai": 3, "foto": "foto/a-bilah.png", "gambar": "close front view of the fan head", "bukti": ["s3"] },
  "b": { "ucap": "Yang ini delapan.", "layar": "8 bilah", "nilai": 8, "foto": "foto/b-bilah.png", "titik": [0.5, 0.4], "bukti": ["s4"] },
  "hasil": { "ucap": "Jadi, seri dulu.", "layar": "Seri, cek hembusannya", "menang": "seri" }
}
```

- `judul` (28 huruf): tampil besar selama ronde. Pertanyaan biasanya lebih kuat dari kata benda.
- `tanya` (45 huruf): boleh dihapus supaya lebih cepat.
- `mulaiDari`: `b` bila jawaban yang mengejutkan ada di A.
- `tampilan: "angka"`: menambah kolom yang tingginya sesuai `nilai`. Pakai untuk satuan yang sama saja.
- `foto`: hapus bila cukup memakai foto utama. PNG transparan tampil sebagai potongan. JPG tampil dalam bingkai.
- `gambar`: keterangan bahasa Inggris untuk prompt foto. Tidak tampil di video.
- `titik`: letak lingkaran penunjuk, `[kiri ke kanan, atas ke bawah]`, 0 sampai 1 dari ukuran foto.
- `hasil.menang`: `a`, `b`, atau `seri`. Seri memberi bobot ke keduanya.
- `hasil.bobot`: isi `2` hanya untuk ronde yang benar-benar menentukan.

## Nama baris suara

`hook`, `r1-tanya`, `r1-a`, `r1-b`, `r1-hasil`, dan seterusnya, `putusan-a`, `putusan-b`, `cta`. Nama ini dipakai untuk berkas di `audio/`. Musik sendiri bisa ditaruh sebagai `audio/musik.mp3`. Tanpa itu, dipakai musik bawaan buatan skrip.
