# Runbook

## Persiapan

Perlu Node 20+, Python 3.10+, FFmpeg, dan Google Chrome.

```sh
npm install
python -m pip install -r requirements.txt
```

**Suara.** Ada empat pilihan, cukup satu. Rinciannya di [panduan suara](panduan/suara.md):

| Pilihan | Biaya | Perintah |
|---|---|---|
| ElevenLabs | Kredit akunmu | Isi kunci, lalu `voice.mjs J` |
| Satu MP3 dan waktu kata, misalnya dari konektor ElevenLabs | Kredit akunmu | `voice-import.mjs J suara.mp3 kata.json` |
| Edge | Gratis | `voice.mjs J --edge` |
| Rekaman sendiri | Gratis | Simpan `audio/source/<id adegan>.wav`, lalu `voice.mjs J --files` |

**Mengisi kunci dan lokasi Chrome** (Chrome hanya bila tidak ditemukan otomatis):

```powershell
# Windows PowerShell
$env:ELEVENLABS_API_KEY = "kunci-kamu"
$env:CHROME_BIN = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

```sh
# Mac atau Linux
export ELEVENLABS_API_KEY="kunci-kamu"
```

Kunci hanya berlaku di jendela itu. Jangan menulisnya di berkas mana pun di repo.

## Istilah

| Istilah | Artinya |
|---|---|
| `J` | Folder kerja satu video, contoh `job/kipas` |
| Bukti (`evidence`) | Fakta produk beserta asalnya |
| Identitas (`identity`) | Ciri fisik produk yang tidak boleh berubah di foto AI |
| Matte | Gambar hitam putih yang menandai mana produk dan mana latar |
| Sidik jari | Kode yang berubah kalau isi berkas berubah |

## Produksi lengkap

```sh
node scripts/start.mjs job/kipas --product "D:/Unduhan/kipas-a" --product "D:/Unduhan/kipas-b"
# isi analysis.json, identity, dan evidence
node scripts/outline.mjs job/kipas --story worth-the-upgrade
# tulis hooks dan scenes
node scripts/validate.mjs job/kipas --stage script
node scripts/review.mjs job/kipas --stage script       # buat lembar, isi, jalankan lagi

python scripts/photos.py colors job/kipas
node scripts/photo-prompts.mjs job/kipas
# buat foto, simpan di job/kipas/raw/<produk>/
python scripts/photos.py key job/kipas
python scripts/photos.py qc job/kipas
node scripts/confirm-photo.mjs job/kipas product-a 01  # ulangi untuk setiap foto

node scripts/pick-look.mjs job/kipas
node scripts/validate.mjs job/kipas --stage assets
node scripts/render.mjs job/kipas --images
node scripts/render.mjs job/kipas --draft              # BERHENTI, kirim lembar.jpg, kalimat.md, dan draf-gerak.mp4
node scripts/approve.mjs job/kipas images --note "kalimat pengguna"

node scripts/voice.mjs job/kipas
node scripts/render.mjs job/kipas --video
node scripts/review.mjs job/kipas --stage preview      # tonton, isi, perbaiki yang penting
                                                       # BERHENTI, kirim video.mp4
node scripts/approve.mjs job/kipas video --note "kalimat pengguna"

node scripts/render.mjs job/kipas --final              # tambah --light untuk berkas kecil
node scripts/package.mjs job/kipas                     # bila dirender di tempat lain
```

Di Windows, ganti `python` dengan `py` bila perlu.

## Melihat susunan sebelum fotonya ada

```sh
node scripts/render.mjs job/kipas --images --wireframe
```

Slot foto tampil sebagai kotak bertulisan nama foto. Lembar ini tidak bisa disetujui dan tidak bisa menjadi video.

## Mengulang satu bagian

| Yang salah | Perintah |
|---|---|
| Satu foto jelek | Ganti berkas di `raw/`, lalu `photos.py key J --product product-a --photo 05`, `photos.py qc J`, `confirm-photo.mjs J product-a 05` |
| Ada rona hijau pada produk | `photos.py clean J --product product-a --photo 05`, `photos.py qc J`, lalu `confirm-photo.mjs` lagi |
| Tampilan kurang cocok | `pick-look.mjs J --reroll` |
| Satu kalimat berubah | Ubah `say`, validasi, preview gambar dan persetujuan, lalu `voice.mjs J`. Kalimat lain tidak dibuat ulang |
| Suara putus di tengah | Jalankan `voice.mjs J` lagi. Bagian yang selesai dilanjutkan, suara lama tetap utuh sampai semuanya lengkap |

## Pesan yang sering muncul

| Pesan | Artinya |
|---|---|
| `satuan salah: "8 watt"` | Angkanya ada di bukti, tetapi untuk hal lain |
| `klaim mutlak "pasti"` | Hapus kata mutlaknya |
| `persetujuan kedaluwarsa, berubah: ...` | Aset yang disebut berubah sejak disetujui. Buat preview lagi |
| `Pasangannya harus sepose` | Foto kiri dan kanan beda sudut. Lihat [cara memasangkan foto](panduan/format-belah.md) |
| `hanya membahas satu sisi` | Judul kedua adegan dalam satu topik belum sama, atau salah satu adegannya belum ada |
| `belum dibandingkan` | Jalankan `confirm-photo.mjs` setelah melihat foto dan foto aslinya berdampingan |
| `memakai perkiraan waktu` | Tonton preview video, lalu `voice.mjs J --sync-checked` bila subtitlenya pas. Berlaku untuk rekaman sendiri |
| `Aset berubah selama render` | Ada berkas yang diganti saat render berjalan. Hasilnya dibuang, ulangi rendernya |
| `... rusak atau tidak lengkap` | Berkas JSON yang disebut salah tulis, biasanya koma atau tanda kutip |
| Chrome tidak ditemukan | Isi `CHROME_BIN` |

## Google Colab

Unggah `colab/render.ipynb` ke Colab, jalankan sel dari atas, unggah ZIP dari `package.mjs`, pilih `preview`, `final`, atau `final ringan`. Render memakai CPU, jadi GPU tidak diperlukan.

## Pengujian

```sh
npm test
```

Tes membuat bentuk uji teknis sendiri di folder sementara. Bentuk itu hanya untuk memeriksa mesin, bukan contoh foto produk.
