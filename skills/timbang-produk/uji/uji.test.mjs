import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { baca, durasi, ff, paletSemua, RUMAH, tulis } from "../scripts/umum.mjs";
import { angka, periksa } from "../scripts/cek.mjs";
import { undi } from "../scripts/mulai.mjs";
import { promptFoto } from "../scripts/prompt-foto.mjs";
import { kataDariHuruf } from "../scripts/suara.mjs";
import { campur } from "../scripts/render.mjs";
import { baris, bersih, bunyi, skor, susun } from "../mesin/waktu.js";

const CONTOH = path.join(RUMAH, "contoh/kipas"), ep = () => baca(path.join(CONTOH, "episode.json"));
const salah = (ubah, o) => { const e = ep(); ubah(e); return periksa(CONTOH, e, o).salah.join("\n"); };
const node = (...a) => spawnSync(process.execPath, a, { cwd: RUMAH, encoding: "utf8" });
const sementara = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "timbang uji ")); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };

test("contoh lolos semua pemeriksaan", () => assert.equal(salah(() => {}, { final: true }), ""));
test("menolak perbandingan yang berat sebelah", () => {
  assert.match(salah(e => e.ronde.forEach(r => r.hasil.menang = "b")), /Itu iklan/);
  assert.match(salah(e => e.ronde.forEach(r => r.hasil.menang = "seri")), /seri/);
});
test("menolak klaim tanpa sumber", () => {
  assert.match(salah(e => { e.ronde[1].b.layar = "9 bilah"; }), /angka 9/);
  assert.match(salah(e => { e.ronde[0].b.bukti = ["s1"]; }), /milik produk a/);
  assert.match(salah(e => { e.ronde[0].b.bukti = []; }), /belum ada bukti/);
  assert.match(salah(e => { e.sumber[1].jenis = "ai"; }), /AI bukan bukti/);
  assert.match(salah(e => { e.ronde[0].b.ucap = "Ini yang terbaik."; }), /tidak didukung/);
  assert.match(salah(e => { e.ronde[0].a.ucap = "Yang biasa murahan."; }), /merendahkan/);
  assert.match(salah(e => { e.sumber[1].jenis = "umum"; }), /tanpa merek/);
});
test("menolak hook klise, CTA salah platform, dan penanda kosong", () => {
  assert.match(salah(e => { e.hook.ucap = "Halo guys, ini perbandingannya."; }), /klise/);
  assert.match(salah(e => { e.platform = "tiktok"; }), /keranjang kuning/);
  assert.match(salah(e => { e.cta.layar = "ISI"; }), /penanda ISI/);
  assert.match(salah(e => { e.ronde[0].b.foto = "foto/tidak-ada.png"; }), /belum ada/);
  assert.match(salah(e => { delete e.putusan; }), /tidak lengkap/);
});
test("angka kata dan digit disamakan", () => assert.deepEqual(angka("Delapan bilah, 8 cm, 1,5 liter"), [8, 8, 1.5]));
test("garis waktu berurutan dan teks bawah mudah dibaca", () => {
  const w = susun(ep());
  w.baris.forEach((b, i) => {
    assert.ok(b.akhir > b.mulai && b.selesai >= b.akhir); if (i) assert.ok(b.mulai >= w.baris[i - 1].akhir);
    assert.equal(b.layar.flatMap(g => g.kata.map(k => k.teks)).join(" "), bersih(b.ucap));
    for (const g of b.layar) assert.ok(g.kata.map(k => k.teks).join(" ").length <= 26);
  });
  assert.ok(bunyi(ep(), w).every(x => x.t >= 0 && x.t < w.total));
  assert.equal(baris(ep()).find(b => b.ronde === 2 && b.sisi).sisi, "b");
});
test("skor memiringkan ke pemenang dan seri tetap imbang", () => {
  assert.ok(skor(ep(), 1).miring > 0); assert.equal(skor(ep(), 1).miring, skor(ep(), 2).miring); assert.equal(skor(ep()).miring, 0);
});
test("semua palet terbaca jelas", () => {
  const c = h => h.slice(1).match(/../g).map(x => { const v = parseInt(x, 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
  const r = (x, y) => (Math.max(c(x), c(y)) + .05) / (Math.min(c(x), c(y)) + .05);
  for (const [n, p] of Object.entries(paletSemua())) for (const [a, b] of [["tinta", "a"], ["tinta", "b"], ["tinta", "krem"], ["sorot", "tinta"], ["krem", "tinta"]]) assert.ok(r(p[a], p[b]) >= 5, `${n} ${a}/${b} ${r(p[a], p[b]).toFixed(1)}`);
});
test("undian palet memakai semua pilihan dan tidak berulang", () => {
  const semua = Object.keys(paletSemua()), r = [];
  for (let i = 0; i < 80; i++) { const x = undi(semua, r); assert.notEqual(x, r.at(-1)); r.push(x); }
  assert.equal(new Set(r.slice(0, semua.length)).size, semua.length);
});
test("arahan suara tidak ikut tampil di teks", () => {
  const s = "[pelan] Yang ini", al = { characters: [...s], character_start_times_seconds: [...s].map((_, i) => i / 10), character_end_times_seconds: [...s].map((_, i) => (i + 1) / 10) };
  assert.deepEqual(kataDariHuruf(al).map(k => k.teks), ["Yang", "ini"]); assert.equal(bersih(s), "Yang ini");
});
test("mulai membaca hasil ekstensi dan prompt foto setara", t => {
  const d = sementara(t), p = path.join(d, "produk");
  tulis(path.join(p, "product.json"), { title: "Kipas X", sourceUrl: "https://shopee.co.id/x-i.1.2", description: "Teks", specifications: { Bahan: "ABS", Stok: "9" }, downloadedPhotos: ["ref-photos/01.jpg"], keyColor: "magenta" });
  tulis(path.join(p, "ref-photos/01.jpg"), "x");
  const j = path.join(d, "job/tes-1"), r = node("scripts/mulai.mjs", j, "--a", "Kipas biasa", "--b", p); assert.equal(r.status, 0, r.stderr);
  const e = baca(path.join(j, "episode.json"));
  assert.equal(e.mode, "biasa-vs-upgrade"); assert.deepEqual(e.sumber.map(x => x.isi).slice(1), ["Bahan: ABS"]); assert.ok(fs.existsSync(path.join(j, "ref/b/01.jpg")));
  assert.match(node("scripts/cek.mjs", j).stdout, /penanda ISI/); assert.notEqual(node("scripts/mulai.mjs", j, "--a", "x", "--b", p).status, 0);
  const m = promptFoto(e); assert.match(m, /#FF00FF/); assert.match(m, /generic, unbranded/); assert.equal(m.match(/```text/g).length, 8);
});
test("render akhir butuh persetujuan", () => assert.match(node("scripts/render.mjs", "contoh/kipas", "--final").stderr, /disetujui/));
test("rekaman sendiri, campuran suara, dan naskah basi terdeteksi", async t => {
  const d = sementara(t), j = path.join(d, "kipas"); fs.cpSync(CONTOH, j, { recursive: true, filter: f => !/pratinjau|video|audio/.test(f) });
  fs.mkdirSync(path.join(j, "audio/mentah"), { recursive: true });
  for (const b of baris(ep())) ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "sine=f=220:d=1.6", path.join(j, "audio/mentah", b.id + ".wav")]);
  const r = node("scripts/suara.mjs", j, "--berkas"); assert.equal(r.status, 0, r.stderr);
  assert.equal(periksa(j, ep(), { final: true }).salah.join(), "");
  const e = ep(); e.cta.ucap = "Cek tinggi tiangnya di keranjang bawah."; assert.match(periksa(j, e, { final: true }).salah.join(), /naskah lama/);
  assert.ok(Math.abs(durasi(path.join(j, "audio/hook.mp3")) - 1.6) < .1);
  for (const [w, nama] of [[susun(ep(), baca(path.join(j, "audio/suara.json"))), "a.wav"], [susun(ep()), "b.wav"]]) { await campur(nama === "a.wav" ? j : CONTOH, ep(), w, path.join(d, nama)); assert.ok(Math.abs(durasi(path.join(d, nama)) - w.total) < .1); }
});
