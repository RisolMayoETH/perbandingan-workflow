# Migrasi dari v1

Versi 1 (Timbi, timbangan, ronde, dan skor) dipindahkan utuh ke `legacy/timbang-produk`. Proyek lama tetap bisa dirender dari sana.

```sh
node scripts/migrate.mjs ../../legacy/timbang-produk/contoh/kipas job/kipas-baru
```

| v1 | v2 |
|---|---|
| `produk.a`, `produk.b` | `products[]`, 2 sampai 4 |
| `sumber[]` berupa kalimat | `evidence[]` dengan atribut, nilai, dan satuan |
| `ronde[]`, skor, bobot | Tidak dibawa. Naskah ditulis ulang dari `question` |
| `putusan` | Adegan `recommend` yang ditopang bukti |
| Maskot dan ilustrasi | Tidak dibawa |
| 3 foto | 8 foto per produk |
| `layar` hijau atau magenta | `chroma.key`, dihitung ulang dari foto asli |
| Persetujuan episode saja | Persetujuan mencakup semua aset |

Kalimat lama disimpan di `migratedFrom.notes` sebagai bahan, dan tidak tampil di video.

Setelah migrasi:

1. Isi `analysis.json` dan `question`.
2. Lengkapi `attribute`, `value`, dan `unit` pada setiap bukti, lalu cek ke sumbernya sebelum mengubah `verified` menjadi `true`.
3. Isi `identity` setiap produk.
4. `outline.mjs`, lalu tulis hook dan adegan.
5. Buat 8 foto per produk.

Contoh hasil akhirnya: `examples/kipas-biasa-vs-3in1`, dibuat ulang dari contoh kipas v1.
