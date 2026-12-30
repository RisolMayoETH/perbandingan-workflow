# Aset untuk kipas-biasa-vs-3in1

Data di contoh ini **simulasi**. Foto produk sengaja belum ada: contoh tidak diisi gambar kartun atau SVG sebagai pengganti.

Untuk memproduksi video sungguhan, ganti data simulasi dengan data penjual, hapus `"simulation"`, lalu isi folder berikut:

| Folder | Isi | Jumlah |
|---|---|---|
| `ref/product-a/` | tidak perlu, produk pembanding generik | 0 |
| `raw/product-a/` | hasil Muse atau Gemini dari `prompts/product-a.md` (layar green) | 8 |
| `ref/product-b/` | foto asli penjual dan `seller.txt` | 3 atau lebih |
| `raw/product-b/` | hasil Muse atau Gemini dari `prompts/product-b.md` (layar green) | 8 |
| `photos/` | dibuat otomatis oleh `photos.py key` | 16 |

Melihat susunannya tanpa foto:

```sh
node scripts/render.mjs examples/kipas-biasa-vs-3in1 --images --wireframe
```
