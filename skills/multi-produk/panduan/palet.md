# Palet

Sepuluh palet utama diambil dari `my-affiliate-skill`. Sisanya cadangan bila semua produk berwarna terang.

| ID | Latar | Teks | Aksen | Peran |
|---|---|---|---|---|
| `oat-cherry` | `#FFF1DA` | `#3D1927` | `#A32148` | Utama |
| `ice-cobalt` | `#DBF1FF` | `#122849` | `#1349B0` | Utama |
| `sage-ink` | `#DAEFE4` | `#102F31` | `#036455` | Utama |
| `lilac-berry` | `#EDE7FF` | `#2C194C` | `#912858` | Utama |
| `butter-teal` | `#FFF2AC` | `#103A39` | `#00605C` | Utama |
| `dusty-rose` | `#F6D9E3` | `#442338` | `#8E3D5C` | Utama |
| `urban-mist` | `#E6E9ED` | `#202A35` | `#465972` | Utama |
| `aqua-turquoise` | `#9ADCE0` | `#123B44` | `#135F6F` | Utama |
| `denim-blue` | `#B5CDE5` | `#162F4B` | `#28558B` | Utama |
| `pistachio` | `#DEE8B0` | `#29381C` | `#4B671E` | Utama |
| `peach-cocoa` | `#FFDFCB` | `#411F1A` | `#9B3420` | Cadangan produk terang |
| `plum-sorbet` | `#381831` | `#FFF2DF` | `#FFAC98` | Cadangan produk terang |
| `night-lime` | `#122537` | `#FCF7E8` | `#D4F795` | Cadangan produk terang |

## Cara memilih

`pick-look.mjs` mengundi dari palet yang memisahkan **semua** produk dari latarnya, bukan hanya satu produk. Palet yang baru dipakai dilewati.

Bila tidak ada palet yang cocok untuk semua produk, misalnya satu putih dan satu hitam, mesin memasang **alas** berwarna di belakang produk. Bentuk alasnya mengikuti style.

## Batas kontras

- Teks terhadap latar minimal 4,5 banding 1.
- Produk terhadap latar minimal 1,6 banding 1. Di bawah itu mesin memasang alas.

Kontras produk dihitung dari tepi foto yang sebenarnya, bukan dari warna rata-rata.

## Memilih sendiri

```sh
node scripts/pick-look.mjs J --palette oat-cherry
```

Hanya bila pengguna memintanya.
