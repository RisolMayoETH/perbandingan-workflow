# Aset untuk lampu-kamar

Data di contoh ini **simulasi**. Foto produk sengaja belum ada: contoh tidak diisi gambar kartun atau SVG sebagai pengganti.

Untuk memproduksi video sungguhan, ganti data simulasi dengan data penjual, hapus `"simulation"`, lalu isi folder berikut:

| Folder | Isi | Jumlah |
|---|---|---|
| `ref/product-a/` | foto asli penjual dan `seller.txt` | 3 atau lebih |
| `raw/product-a/` | hasil Muse atau Gemini dari `prompts/product-a.md` (layar green) | 8 |
| `ref/product-b/` | foto asli penjual dan `seller.txt` | 3 atau lebih |
| `raw/product-b/` | hasil Muse atau Gemini dari `prompts/product-b.md` (layar green) | 8 |
| `ref/product-c/` | foto asli penjual dan `seller.txt` | 3 atau lebih |
| `raw/product-c/` | hasil Muse atau Gemini dari `prompts/product-c.md` (layar green) | 8 |
| `ref/product-d/` | foto asli penjual dan `seller.txt` | 3 atau lebih |
| `raw/product-d/` | hasil Muse atau Gemini dari `prompts/product-d.md` (layar magenta) | 8 |
| `photos/` | dibuat otomatis oleh `photos.py key` | 32 |

Melihat susunannya tanpa foto:

```sh
node scripts/render.mjs examples/lampu-kamar --images --wireframe
```
