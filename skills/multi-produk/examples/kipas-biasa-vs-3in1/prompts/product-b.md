# Kipas 3 in 1 · 8 foto

Kipas angin 3 in 1 tiang lepas pasang (simulasi)

Layar potong: **green #00FF00**. Tidak ada bagian hijau pada produk

1. Buat foto **01** dulu dengan melampirkan foto asli. Bandingkan dengan foto asli sebelum lanjut.
2. Untuk foto 02 sampai 08, lampirkan **foto asli yang tertulis** dan foto 01 yang sudah lolos. Bila bertentangan, foto asli yang benar.
3. Satu prompt untuk satu gambar. Simpan dengan nama yang tertulis.
4. Setelah selesai: `python scripts/photos.py key job/kipas-biasa-vs-3in1` lalu `python scripts/photos.py qc job/kipas-biasa-vs-3in1`.

## 01 · master-hero

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `01` |
| Simpan sebagai | `raw/product-b/01-master-hero.png` |
| Tujuan | Foto utama dan identitas visual produk |
| Dipakai di adegan | buka |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg` |
| Komposisi | front three-quarter hero view that shows the complete silhouette |
| Sudut kamera | camera slightly above product mid-height |
| Lensa | 70mm |
| Cahaya | large neutral softbox front-left, gentle fill right |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: front three-quarter hero view that shows the complete silhouette.
Camera: 70mm look, camera slightly above product mid-height. Lighting: large neutral softbox front-left, gentle fill right, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Foto utama dan identitas visual produk
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi

## 02 · front

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `02` |
| Simpan sebagai | `raw/product-b/02-front.png` |
| Tujuan | Menjelaskan bentuk dan proporsi dari depan |
| Dipakai di adegan | tiga-posisi, pilih |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg`, `photos/product-b/01-master-hero.png` |
| Komposisi | straight-on front view, camera level, true symmetry or asymmetry preserved |
| Sudut kamera | camera level with product center |
| Lensa | 85mm |
| Cahaya | even frontal softbox, neutral |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: straight-on front view, camera level, true symmetry or asymmetry preserved.
Camera: 85mm look, camera level with product center. Lighting: even frontal softbox, neutral, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.
This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Menjelaskan bentuk dan proporsi dari depan
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi

## 03 · three-quarter

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `03` |
| Simpan sebagai | `raw/product-b/03-three-quarter.png` |
| Tujuan | Memperlihatkan kedalaman dari sisi berlawanan |
| Dipakai di adegan | cadangan |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg`, `photos/product-b/01-master-hero.png` |
| Komposisi | opposite three-quarter view that reveals depth and the second side |
| Sudut kamera | camera slightly higher than photo 01, opposite side |
| Lensa | 70mm |
| Cahaya | softbox front-right, fill left |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: opposite three-quarter view that reveals depth and the second side.
Camera: 70mm look, camera slightly higher than photo 01, opposite side. Lighting: softbox front-right, fill left, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.
This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Memperlihatkan kedalaman dari sisi berlawanan
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi

## 04 · side-rear

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `04` |
| Simpan sebagai | `raw/product-b/04-side-rear.png` |
| Tujuan | Bagian samping atau belakang yang punya fungsi |
| Dipakai di adegan | cadangan |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg`, `photos/product-b/01-master-hero.png` |
| Komposisi | clean side or rear view showing the motor housing and cable exit |
| Sudut kamera | camera level, perpendicular to the side |
| Lensa | 85mm |
| Cahaya | broad side softbox with neutral fill |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: clean side or rear view showing the motor housing and cable exit.
Camera: 85mm look, camera level, perpendicular to the side. Lighting: broad side softbox with neutral fill, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.
This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Bagian samping atau belakang yang punya fungsi
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi

## 05 · primary-detail

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `05` |
| Simpan sebagai | `raw/product-b/05-primary-detail.png` |
| Tujuan | Detail fitur utama yang dijelaskan video |
| Dipakai di adegan | tiang |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg`, `photos/product-b/01-master-hero.png` |
| Komposisi | complete product angled so the pole joint and fan head faces the lens in sharp focus |
| Sudut kamera | camera angled toward the feature, whole product still in frame |
| Lensa | 90mm |
| Cahaya | raking softbox that reveals the feature texture |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: complete product angled so the pole joint and fan head faces the lens in sharp focus.
Camera: 90mm look, camera angled toward the feature, whole product still in frame. Lighting: raking softbox that reveals the feature texture, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.
This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Detail fitur utama yang dijelaskan video
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi

## 06 · secondary-detail

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `06` |
| Simpan sebagai | `raw/product-b/06-secondary-detail.png` |
| Tujuan | Detail kedua yang relevan untuk keputusan |
| Dipakai di adegan | cadangan |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg`, `photos/product-b/01-master-hero.png` |
| Komposisi | complete product angled so the round base and control knob faces the lens in sharp focus |
| Sudut kamera | a clearly different side or height from photo 05 |
| Lensa | 90mm |
| Cahaya | soft top light with neutral fill |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: complete product angled so the round base and control knob faces the lens in sharp focus.
Camera: 90mm look, a clearly different side or height from photo 05. Lighting: soft top light with neutral fill, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.
This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Detail kedua yang relevan untuk keputusan
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi

## 07 · configuration

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `07` |
| Simpan sebagai | `raw/product-b/07-configuration.png` |
| Tujuan | Konfigurasi yang benar-benar tersedia dan terbukti |
| Dipakai di adegan | tiga-posisi |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg`, `photos/product-b/01-master-hero.png` |
| Komposisi | the product in its documented configuration: the short table position without the pole |
| Sudut kamera | camera at natural standing eye line |
| Lensa | 50mm |
| Cahaya | large neutral softbox, soft fill |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: the product in its documented configuration: the short table position without the pole.
Camera: 50mm look, camera at natural standing eye line. Lighting: large neutral softbox, soft fill, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.
This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Konfigurasi yang benar-benar tersedia dan terbukti
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi

## 08 · final-beauty

| | |
|---|---|
| ID produk | `product-b` |
| ID foto | `08` |
| Simpan sebagai | `raw/product-b/08-final-beauty.png` |
| Tujuan | Foto penutup untuk keputusan pembelian |
| Dipakai di adegan | cek |
| Lampirkan | `ref/product-b/01.jpg`, `ref/product-b/02.jpg`, `ref/product-b/03.jpg`, `photos/product-b/01-master-hero.png` |
| Komposisi | refined low three-quarter beauty view, calm and premium |
| Sudut kamera | camera slightly below product mid-height |
| Lensa | 100mm |
| Cahaya | soft gradient highlight along the product edge, neutral color |
| Wajib dipertahankan | Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height |
| Layar | green #00FF00 |

```text
Create ONE photorealistic commercial product photograph, vertical 3:4, high resolution. A single image of a single view. Not a collage, grid or split panel.
Subject (reference label, do not print it): Kipas angin 3 in 1 tiang lepas pasang (simulasi). The attached original seller photographs are the only authority for the product.
View: refined low three-quarter beauty view, calm and premium.
Camera: 100mm look, camera slightly below product mid-height. Lighting: soft gradient highlight along the product edge, neutral color, color-neutral.
Identity lock, keep exactly: Shape: round fan head on a slim pole with a round flat base; Proportions: pole about three times the fan head diameter; Color: matte white; Material: plastic housing and metal grille; Texture: smooth matte; Component count: one fan head, two pole sections, one base; Button positions: one rotary knob on the front of the base; Joints and connections: one visible twist joint in the middle of the pole; Signature details: visible twist joint on the pole; Available configurations: table, medium and standing height.
STRICT 1:1 FIDELITY to the original photographs: same shape, proportions, part count, material texture, hardware, logo placement and true color. ZERO redesign, ZERO added parts, ZERO green color cast.
If a detail is not visible in the originals (not documented: logo and printed text, verified dimensions), do not invent it. Use the closest documented angle instead.
The approved photo 01 guides scale and color only. Use the lighting described above. If it conflicts with the originals, follow the originals.
This view should be clearly different from the other photos in the set, unless that would require inventing an undocumented side. Accuracy comes first.
Background: 100% solid flat chroma-key green #00FF00, uniform edge to edge, zero gradient, zero vignetting, zero dark corners. The only exception is the soft contact shadow directly beneath the product.
Show the complete, uncropped product with about 15 to 20% empty background on all four sides, resting naturally on the ground plane.
PRODUCT QUALITY CONTROL: clean, flawless product edges; no black marks, no black patches, no dark artifacts, and no unwanted objects underneath the product; no black outlines and no unnatural dark areas; a soft, subtle, realistic contact shadow directly beneath the product; the entire bottom surface of the product clearly visible; clean studio product photography; preserve the original design, shape, color, and details exactly; the product must not look like it is floating; no excessive dark shadows.
Avoid: cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts.
```

Negative prompt (bila alatnya punya kolom terpisah):

```text
cartoon, illustration, vector art, 3D render look, clay, low-poly, collage, grid, split panels, multiple angles, text overlay, price badge, watermark, added logo, hands, people, faces, animals, props, table, room, green tint on product, black outline, floating product, cropped product, redesigned parts, extra parts, missing parts
```

- [ ] Bentuk, proporsi, dan jumlah bagian sama dengan foto asli
- [ ] Warna dan bahan sama, tidak ada pantulan warna layar
- [ ] Logo dan tulisan sama persis, atau tidak ada bila memang tidak ada
- [ ] Layar hijau rata tanpa gradasi
- [ ] Produk utuh, ada jarak di keempat sisi
- [ ] Bayangan lembut, tidak ada bercak hitam
- [ ] Tujuan foto tercapai: Foto penutup untuk keputusan pembelian
- [ ] Tidak ada tangan, orang, teks, atau benda tambahan
- [ ] Perhatikan khusus: baling-baling, kisi-kisi
