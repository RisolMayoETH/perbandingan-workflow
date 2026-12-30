import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { episode, ff, HOME, read, write } from "../scripts/lib.mjs";
import { splitOutline } from "../scripts/outline.mjs";
import { buildPrompts } from "../scripts/photo-prompts.mjs";
import { pairProblems, validate } from "../scripts/validate.mjs";
import { align } from "../scripts/voice-import.mjs";
import { browser, open, pageData, samples, serve } from "../scripts/render.mjs";
import { STYLES } from "../engine/styles.js";
import { spoken, timeline } from "../engine/timeline.js";
import { assets, ep, EX, job, py, run, temp } from "./util.mjs";
/** Contoh dua produk dengan dua topik kiri lalu kanan. */
function split() {
  const e = ep("sandal-wanita"); e.format = "split"; e.look = { style: 1, palette: "oat-cherry" }; e.scenes = splitOutline(e);
  const say = ["Dua sandal ini kelihatannya mirip.", "Yang kiri talinya satu.", "Yang kanan talinya dua.", "Yang kiri alasnya rata.", "Yang kanan alasnya tebal.", "Pilih kiri buat santai, pilih kanan buat jalan.", "Cek ukurannya dulu ya."];
  e.scenes.forEach((s, i) => { s.say = say[i]; s.title = ["Dua sandal", "Lihat talinya", "Lihat talinya", "Lihat alasnya", "Lihat alasnya", "Mau dipakai ke mana?", "Cek ukurannya"][i]; s.points?.forEach((p, k) => { p.text = ["Tali satu", "Tali dua"][k]; if (s.points.length > 1) p.at = ["kiri", "kanan"][k]; }); if (s.button) s.button = "Cek keranjang"; });
  return e;
}
test("format kiri-kanan hanya untuk dua produk", () => {
  const e = ep("rak-varian"); e.format = "split"; assert.match(validate(EX("rak-varian"), "script", e).errors.join("\n"), /tepat dua produk/); e.format = "belah"; assert.match(validate(EX("rak-varian"), "script", e).errors.join("\n"), /format hanya boleh/);
});
test("kerangka kiri-kanan membahas kedua sisi pada setiap topik", () => {
  const e = ep("sandal-wanita"); e.format = "split";
  for (const n of [1, 2, 3]) { e.scenes = splitOutline(e, n); assert.equal(e.scenes.length, 3 + n * 2); assert.deepEqual(pairProblems(e), []); assert.equal(new Set(e.scenes.map(s => s.id)).size, e.scenes.length); }
});
test("perintah outline memakai kerangka kiri-kanan", t => {
  const d = job(t, "sandal-wanita", e => { e.format = "split"; }), r = run("scripts/outline.mjs", d, "--story", "buyer-scenario", "--topics", "1", "--replace"); assert.equal(r.status, 0, r.stderr); assert.deepEqual(episode(d).scenes.map(s => s.id), ["buka", "topik1-kiri", "topik1-kanan", "pilih", "cek"]);
});
test("pasangan foto wajib sepose dan setiap topik punya dua sisi", () => {
  let e = split(); e.scenes[2].shots[0].photo = "06"; assert.match(pairProblems(e).join(), /berbeda nomor/);
  const P = (k, id, pose) => { e.products[k].photos.find(x => x.id === id).pose = pose; }; P(0, "02", "samping"); P(1, "06", "samping"); assert.deepEqual(pairProblems(e).filter(x => /talinya/.test(x)), []);
  P(1, "06", "belakang"); assert.match(pairProblems(e).join(), /harus sepose/); P(1, "06", "miring"); assert.match(pairProblems(e).join(), /tidak dikenal/);
  e = split(); e.scenes[2].title = "Judul lain"; assert.match(pairProblems(e).join(), /hanya membahas satu sisi/); delete e.format; assert.deepEqual(pairProblems(e), []);
});
test("prompt foto meminta arah hadap kiri dan kanan", () => {
  const e = split(), of = id => buildPrompts(e).find(x => x.productId === id).prompt; assert.match(of("product-a"), /toward the LEFT edge/); assert.match(of("product-b"), /toward the RIGHT edge/); delete e.format; assert.doesNotMatch(of("product-a"), /Pairing:/);
});
test("kata suara dicocokkan dengan naskah, termasuk angka dan arahan", () => {
  const W = s => s.split(" ").map((text, i) => ({ text, start: i, end: i + .8 })), S = [{ id: "a", say: "Ukuran 40 dan 41 jadi satu." }, { id: "b", say: "Naik satu ukuran." }];
  const [a, b] = align(S, W("[pelan] Ukuran empat puluh dan empat puluh satu jadi satu. [short pause] Naik satu ukuran."));
  assert.deepEqual(a.map(x => x.text), ["Ukuran", "40", "dan", "41", "jadi", "satu."]); assert.deepEqual([a[1].start, a[1].end], [2, 3.8]); assert.deepEqual([a[3].start, a[3].end], [5, 7.8]); assert.equal(b[0].start, 12);
  assert.throws(() => align(S, W("Ukuran empat puluh dan empat puluh dua jadi satu. Naik satu ukuran.")), /41/); assert.throws(() => align(S, W("Ukuran 40 dan 41 jadi satu. Turun satu ukuran.")), /naskah "Naik", suara "Turun"/); assert.throws(() => align(S, W("Ukuran 40 dan 41 jadi satu. Naik satu ukuran. Yuk")), /kata tambahan/); assert.throws(() => align(S, W("Ukuran 40")), /habis/);
});
test("rona hijau diperingatkan QC lalu hilang setelah clean, produk hijau tidak dituduh", t => {
  const d = job(t, "sandal-wanita"), J = path.join(d, "episode.json"), f = "photos/product-a/02-front.png"; assert.equal(py("tests/fixture.py", d).status, 0); assert.equal(py("scripts/photos.py", "key", d).status, 0); const e = episode(d); e.products[0].chroma = { key: "green", conflict: { green: 0 } }; write(J, e);
  ff("ffmpeg", ["-y", "-v", "error", "-i", path.join(d, f), "-vf", "format=rgba,geq=r='40':g='62':b='30':a='alpha(X,Y)'", path.join(d, "x.png")]); fs.renameSync(path.join(d, "x.png"), path.join(d, f)); const qc = () => { py("scripts/photos.py", "qc", d); return read(path.join(d, "qc/photos.json"))[f].issues.join(); };
  assert.match(qc(), /rona hijau/); e.products[0].chroma.conflict.green = .3; write(J, e); assert.doesNotMatch(qc(), /rona hijau/); e.products[0].chroma.conflict.green = 0; write(J, e);
  const r = py("scripts/photos.py", "clean", d, "--product", "product-a", "--photo", "02"); assert.equal(r.status, 0, r.stderr); assert.doesNotMatch(qc(), /rona hijau/);
});
test("semua style aman pada format kiri-kanan", { timeout: 600000 }, async t => {
  const br = await browser(), d = temp(t); t.after(() => br.close()); const issues = [];
  for (const style of Object.keys(STYLES).map(Number)) { const e = split(); e.look.style = style; delete e.simulation; const { s, url } = await serve({ engine: path.join(HOME, "engine"), job: EX("sandal-wanita"), cache: d }), { p, info } = await open(br, url, pageData(EX("sandal-wanita"), e, null, d), 1 / 3); info.report.issues.forEach(x => issues.push(`style ${style}: ${x}`)); for (const x of samples(timeline(e))) { await p.evaluate(v => window.draw(v), x); (await p.evaluate(() => window.audit())).forEach(m => issues.push(`style ${style} detik ${x.toFixed(1)}: ${m}`)); } await p.close(); s.close(); }
  assert.deepEqual([...new Set(issues)], []);
});
test("draf bergerak dan pemasangan MP3 berjalan sampai preview video", { timeout: 900000 }, t => {
  const d = job(t, "sandal-wanita"), ok = (...a) => { const r = run(...a); assert.equal(r.status, 0, a.join(" ") + "\n" + r.stdout + r.stderr); return r.stdout; }; assets(d); const e = episode(d); ok("scripts/render.mjs", d, "--draft");
  const probe = f => JSON.parse(ff("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", path.join(d, f)])); const a = probe("preview/draf-gerak.mp4"); assert.deepEqual([a.streams[0].width, a.streams[0].height], [540, 960]); assert.notEqual(run("scripts/approve.mjs", d, "video", "--note", "oke").status, 0, "draf tidak boleh bisa disetujui");
  let x = .2; const words = e.scenes.filter(s => s.say).flatMap(s => { const w = spoken(s.say).split(" ").map(text => { const y = { text, type: "word", start: x, end: x + .3 }; x += .34; return y; }); x += .4; return w; }), J = path.join(d, "kata.json"), M = path.join(d, "suara.mp3"); write(J, { words }); ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", `sine=f=190:d=${(x + .5).toFixed(2)}`, "-af", "volume=0.4", M]);
  assert.notEqual(run("scripts/voice-import.mjs", d, M, J).status, 0, "gambar belum disetujui"); ok("scripts/render.mjs", d, "--images"); ok("scripts/approve.mjs", d, "images", "--note", "oke lanjut"); ok("scripts/voice-import.mjs", d, M, J, "--voice", "Bimo"); const v = read(path.join(d, "audio/voice.json")); assert.ok(v.complete && v.syncChecked && Object.values(v.lines).every(l => l.words.every(w => w.start >= 0 && w.end <= l.duration + .01)));
  ok("scripts/render.mjs", d, "--video"); assert.equal(probe("preview/video.mp4").streams[1].codec_name, "aac");
});
