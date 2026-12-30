# Suara

Buat suara hanya setelah preview gambar disetujui. Pilih satu cara:

| Punya apa | Cara |
|---|---|
| Kunci ElevenLabs di komputer | `node scripts/voice.mjs J` |
| Konektor ElevenLabs di agent, tanpa kunci | **Satu MP3 dan waktu kata**, lihat di bawah |
| Tidak punya ElevenLabs | `node scripts/voice.mjs J --edge` |
| Rekaman sendiri per adegan | Simpan `audio/source/<id adegan>.wav`, lalu `node scripts/voice.mjs J --files` |

Pakai suara yang diminta pengguna. Bila pengguna menyebut nama, misalnya Bimo, cari di daftar suara akunnya. Jangan menebak ID.

## Satu MP3 dan waktu kata

1. **Gabungkan semua `say` sesuai urutan adegan.** Beri `[short pause]` di antara adegan. Kata-katanya harus sama dengan naskah. Angka ditulis dengan huruf: "40" menjadi "empat puluh".
2. **Buat suaranya sekali saja.** Setiap percobaan memakai kredit pengguna.
3. **Ambil waktu katanya.** Di konektor ElevenLabs, hasil `creative_get_flow_run_status` memuat `words`. Simpan apa adanya sebagai `kata.json`:

```json
{ "words": [{ "text": "Dua-duanya", "start": 0.12, "end": 0.71 }] }
```

4. **Ambil MP3-nya.** Bila jaringan agent memblokir unduhan, minta pengguna mengunduh MP3 itu dan mengirimnya ke chat. Jangan mencari jalan memutar.
5. **Pasang:**

```sh
node scripts/voice-import.mjs J suara.mp3 kata.json --voice Bimo
```

Skrip mencocokkan setiap kata dengan naskah, memotong di tengah jeda, menyamakan keras suaranya, dan menulis `audio/voice.json`. Arahan dalam kurung siku dilewati.

## Bila ditolak

| Pesan | Artinya |
|---|---|
| `naskah "x", suara "y"` | Kalimat yang diucapkan berbeda dari naskah. Samakan `say` dengan suaranya, atau buat ulang suaranya |
| `angka "40" tidak cocok` | Angka di suara lain dengan di naskah |
| `Suara punya kata tambahan` | MP3 berisi kalimat yang tidak ada di naskah |
| `Waktu kata melebihi panjang suara` | `kata.json` berasal dari MP3 lain |
| `belum disetujui` atau `kedaluwarsa` | Preview gambar perlu disetujui dulu |

Mengubah `say` membatalkan persetujuan gambar. Buat lembarnya lagi dan tanyakan lagi.
