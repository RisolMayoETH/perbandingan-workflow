import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config, episode, ff, HOME, read, shaFile, write } from "../scripts/lib.mjs";
import { validate } from "../scripts/validate.mjs";
import { manifest } from "../scripts/manifest.mjs";
import { inspectVideo } from "../scripts/qc.mjs";
import { STYLES } from "../engine/styles.js";
import { timeline } from "../engine/timeline.js";
import { browser, open, pageData, samples, serve } from "../scripts/render.mjs";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { assets, ep, EX, job, names, py, review, run, temp, voice } from "./util.mjs";
/** Suara uji bernada 190 Hz. Pastikan narator terdengar keras dan mulai tepat waktu di berkas akhir. */
function heard(file, tl) {
  const b = ff("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]), x = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), tone = t => { const o = Math.round(t * 8000), n = 400; let re = 0, im = 0; for (let i = 0; i < n; i++) { const v = (x[o + i] ?? 0) / 32768; re += v * Math.cos(2 * Math.PI * 190 * i / 8000); im += v * Math.sin(2 * Math.PI * 190 * i / 8000); } return Math.hypot(re, im) / n * 2; };
  for (const s of tl.scenes.filter(s => s.words.length)) { const loud = tone((s.start + s.speechEnd) / 2); assert.ok(loud > .1, `${s.id}: narator terlalu pelan (${loud.toFixed(3)})`); let at = null; for (let t = Math.max(0, s.start - .15); t < s.start + .6; t += .01) if (tone(t) > loud * .55) { at = t; break; } assert.ok(at !== null && Math.abs(at - s.start) < .09, `${s.id}: narator mulai di ${at?.toFixed(2)}, seharusnya ${s.start.toFixed(2)}`); }
}
const err = (d, s) => validate(d, s).errors.join("\n");

test("chroma key hijau, magenta, dan matte; lubang terbuka, bayangan terjaga", t => {
  const d = job(t, "lampu-kamar"); assert.equal(py("tests/fixture.py", d).status, 0); assert.equal(py("scripts/photos.py", "key", d).status, 0);
  const probe = (f, x, y) => [...ff("ffmpeg", ["-v", "error", "-i", path.join(d, f), "-vf", `crop=1:1:${x}:${y}`, "-f", "rawvideo", "-pix_fmt", "rgba", "-frames:v", "1", "-"])];
  for (const p of ["product-a", "product-d"]) { const f = `photos/${p}/01-master-hero.png`; assert.equal(probe(f, 20, 20)[3], 0); assert.equal(probe(f, 520, 560)[3], 0, "lubang harus terbuka"); assert.equal(probe(f, 540, 800)[3], 255); const s = probe(f, 300, 1150); assert.ok(s[3] > 20 && s[3] < 200, "bayangan " + s); const e = probe(f, 540, 800); if (p === "product-d") assert.ok(e[1] > e[0] && e[1] > e[2], "warna hijau produk tetap"); }
  // Matte mengalahkan warna layar untuk produk yang berisi hijau dan magenta.
  const e = episode(d), g = path.join(d, "raw/product-a/01-master-hero.png"), m = path.join(d, "matte/product-a/01-master-hero.png"); fs.mkdirSync(path.dirname(m), { recursive: true }); ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "color=black:s=1080x1440", "-vf", "drawbox=300:300:480:800:white:fill", "-frames:v", "1", m]); assert.match(py("scripts/photos.py", "key", d, "--product", "product-a", "--photo", "01").stdout, /matte/); assert.equal(probe("photos/product-a/01-master-hero.png", 540, 560)[3], 255); assert.equal(probe("photos/product-a/01-master-hero.png", 200, 200)[3], 0);
  e.products[1].chroma.key = "matte"; write(path.join(d, "episode.json"), e); assert.match(py("scripts/photos.py", "key", d, "--product", "product-b", "--photo", "02").stdout, /butuh matte/);
});
test("layar dipilih dari warna foto referensi", t => {
  const d = job(t, "tas-wanita"), put = (n, c) => { fs.mkdirSync(path.join(d, "ref", n), { recursive: true }); for (const k of [1, 2, 3]) ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "color=white:s=600x600", "-vf", c, "-frames:v", "1", path.join(d, "ref", n, `0${k}.jpg`)]); };
  put("product-a", "drawbox=150:150:300:300:0x2E9E4F:fill"); put("product-b", "drawbox=150:150:150:300:0x2E9E4F:fill,drawbox=300:150:150:300:0xD030C0:fill"); assert.equal(py("scripts/photos.py", "colors", d).status, 0); const e = episode(d); assert.equal(e.products[0].chroma.key, "magenta"); assert.equal(e.products[1].chroma.key, "matte"); assert.match(e.products[0].color, /^#[0-9A-F]{6}$/);
});
test("QC foto: PASS, REVIEW, REGENERATE, dan hanya foto gagal yang diulang", t => {
  const d = job(t, "sandal-wanita"); py("tests/fixture.py", d); py("scripts/photos.py", "key", d); const f = path.join(d, "photos/product-a/03-three-quarter.png"), g = path.join(d, "photos/product-a/04-side-rear.png"), h = path.join(d, "photos/product-a/06-secondary-detail.png");
  ff("ffmpeg", ["-y", "-v", "error", "-i", f, "-vf", "crop=500:900:300:300", f + ".png"]); fs.renameSync(f + ".png", f); fs.copyFileSync(path.join(d, "raw/product-a/04-side-rear.png"), g); fs.copyFileSync(path.join(d, "photos/product-a/05-primary-detail.png"), h); py("scripts/photos.py", "qc", d); const q = read(path.join(d, "qc/photos.json"));
  assert.equal(q["photos/product-a/03-three-quarter.png"].status, "REGENERATE"); assert.equal(q["photos/product-a/04-side-rear.png"].status, "REGENERATE"); assert.match(q["photos/product-a/06-secondary-detail.png"].issues.join(), /hampir sama/); assert.ok(Object.values(q).some(x => x.status === "PASS")); assert.ok(fs.existsSync(path.join(d, "qc/product-a.jpg")));
});
test("foto 01 harus lolos dulu, dan foto yang diganti harus diperiksa lagi", t => {
  const d = job(t, "sandal-wanita"); py("tests/fixture.py", d); py("scripts/photos.py", "key", d); assert.match(run("scripts/confirm-photo.mjs", d, "product-a", "05").stderr, /master/); assets(d); assert.equal(err(d, "assets"), "");
  const f = path.join(d, "photos/product-a/05-primary-detail.png"); fs.appendFileSync(f, "x"); assert.match(err(d, "assets"), /belum diperiksa[\s\S]*belum dibandingkan/);
});
test("review wajib menunjukkan masalah dan tidak boleh sempurna otomatis", t => {
  const d = job(t, "sandal-wanita"); assert.match(err(d, "assets"), /Review script belum ada/); review(d, "script"); assert.doesNotMatch(err(d, "assets"), /Review/); const f = path.join(d, "review.json"), r = read(f), save = () => write(f, r);
  for (const x of Object.values(r.script.reviewers)) x.score = 10; save(); assert.match(err(d, "assets"), /nilai sempurna/); r.script.reviewers.buyer.findings = []; save(); assert.match(err(d, "assets"), /Buyer Perspective wajib menunjukkan/); r.script.reviewers.buyer.findings = [{ severity: "high", where: "adegan pilih", issue: "Kesimpulan membingungkan pembeli", fix: "Tulis ulang" }]; save(); assert.match(err(d, "assets"), /belum diselesaikan/);
});

test("semua style tampil aman untuk 2, 3, dan 4 produk: area aman, tabrakan, ukuran huruf", { timeout: 600000 }, async t => {
  const br = await browser(), d = temp(t); t.after(() => br.close()); const issues = [];
  for (const n of ["kipas-biasa-vs-3in1", "rak-varian", "lampu-kamar"]) for (const style of Object.keys(STYLES).map(Number)) {
    const e = ep(n); e.look = { style, palette: "oat-cherry" }; delete e.simulation; const { s, url } = await serve({ engine: path.join(HOME, "engine"), job: EX(n), cache: d }), { p, info } = await open(br, url, pageData(EX(n), e, null, d), 1 / 3), tl = timeline(e); info.report.issues.forEach(x => issues.push(`${n} style ${style}: ${x}`));
    for (const x of samples(tl)) { await p.evaluate(v => window.draw(v), x); (await p.evaluate(() => window.audit())).forEach(m => issues.push(`${n} style ${style} detik ${x.toFixed(1)}: ${m}`)); } await p.close(); s.close();
  }
  assert.deepEqual([...new Set(issues)], []);
});
test("render tidak berubah untuk waktu yang sama", async t => {
  const br = await browser(), d = temp(t), e = ep("tas-wanita"), { s, url } = await serve({ engine: path.join(HOME, "engine"), job: EX("tas-wanita"), cache: d }); t.after(async () => { await br.close(); s.close(); }); const { p } = await open(br, url, pageData(EX("tas-wanita"), e, null, d), 1 / 3), shot = async x => { await p.evaluate(v => window.draw(v), x); const f = path.join(d, "f.png"); fs.writeFileSync(f, await p.screenshot()); return ff("ffmpeg", ["-v", "error", "-i", f, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]); }; const a = await shot(7.3), far = await shot(15); await shot(2); const b = await shot(7.3), worst = (x, y) => x.reduce((m, v, i) => Math.max(m, Math.abs(v - y[i])), 0);
  // Chrome bisa membulatkan warna 1 tingkat berbeda; perubahan yang terlihat mata tidak boleh ada.
  assert.ok(a.length > 1e5 && worst(a, b) <= 2, "beda " + worst(a, b)); assert.ok(worst(a, far) > 50, "pembanding harus benar-benar peka");
});
test("rekaman asli tampil pada Style 7 dan 9", { timeout: 300000 }, async t => {
  const d = job(t, "sandal-wanita", e => { e.look = { style: 9, palette: "sage-ink" }; for (const p of e.products) p.footage = [{ id: "f1", file: `footage/${p.id}.mp4`, source: "Klip uji sintetis", real: true }]; e.scenes[1].shots = [{ product: "product-a", footage: "f1", motion: "hold" }]; e.scenes[2].shots = [{ product: "product-b", footage: "f1", motion: "push-in" }]; });
  fs.mkdirSync(path.join(d, "footage")); for (const p of ["product-a", "product-b"]) ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "testsrc2=s=540x960:r=30:d=4", "-pix_fmt", "yuv420p", path.join(d, "footage", p + ".mp4")]); const r = run("scripts/render.mjs", d, "--images", "--wireframe"); assert.equal(r.status, 0, r.stdout + r.stderr);
  const e = episode(d); e.products[0].footage[0].real = false; write(path.join(d, "episode.json"), e); assert.match(err(d, "assets"), /real: true/);
});

test("alur penuh: aset, persetujuan, suara, preview, final, perubahan aset, dan paket", { timeout: 900000 }, t => {
  const d = job(t, "sandal-wanita"), ok = (...a) => { const r = run(...a); assert.equal(r.status, 0, a.join(" ") + "\n" + r.stdout + r.stderr); return r.stdout; }, no = (re, ...a) => { const r = run(...a); assert.notEqual(r.status, 0); assert.match(r.stdout + r.stderr, re); };
  no(/belum ada/, "scripts/render.mjs", d, "--images"); ok("scripts/render.mjs", d, "--images", "--wireframe"); no(/kerangka/i, "scripts/approve.mjs", d, "images", "--note", "oke"); assets(d); ok("scripts/render.mjs", d, "--images"); assert.ok(fs.existsSync(path.join(d, "preview/lembar.jpg"))); const im = read(path.join(d, "preview/images.json")); assert.ok(im.frames.every(f => f.assets && f.time >= 0));
  no(/belum disetujui/, "scripts/voice.mjs", d, "--files"); no(/--note/, "scripts/approve.mjs", d, "images"); ok("scripts/approve.mjs", d, "images", "--note", "oke lanjut"); voice(d); no(/tonton preview video dulu/, "scripts/voice.mjs", d, "--sync-checked"); ok("scripts/render.mjs", d, "--video"); no(/Waktu kata memakai perkiraan/, "scripts/approve.mjs", d, "video", "--note", "oke"); ok("scripts/voice.mjs", d, "--sync-checked"); const pv = path.join(d, "preview/video.mp4"), info = JSON.parse(ff("ffprobe", ["-v", "error", "-show_streams", "-of", "json", pv])).streams; assert.deepEqual([info[0].width, info[0].height, info[1].codec_name], [360, 640, "aac"]); assert.ok(fs.statSync(pv).size < 4e6);
  no(/Preview video belum disetujui/, "scripts/render.mjs", d, "--final"); no(/Preview video belum disetujui/, "scripts/package.mjs", d); no(/Selesaikan review preview dulu/, "scripts/approve.mjs", d, "video", "--note", "sudah pas"); review(d, "preview"); ok("scripts/approve.mjs", d, "video", "--note", "sudah pas"); assert.match(fs.readFileSync(path.join(d, "preview/kalimat.md"), "utf8"), /Kalimat yang perlu kamu cek/); ok("scripts/render.mjs", d, "--final", "--light"); const out = path.join(d, "sandal-wanita-ringan.mp4"), q = inspectVideo(out, timeline(episode(d), read(path.join(d, "audio/voice.json")).lines)); assert.deepEqual(q.issues, []); heard(out, timeline(episode(d), read(path.join(d, "audio/voice.json")).lines));
  ok("scripts/package.mjs", d); const z = temp(t); assert.equal(py("-m", "zipfile", "-e", path.join(d, "sandal-wanita-render.zip"), z).status, 0); const root = path.join(z, "sandal-wanita-render"), kit = path.join(root, "job/sandal-wanita"); assert.equal(err(kit, "package"), ""); assert.equal(manifest(kit, episode(kit), "video").id, read(path.join(d, "approvals.json")).video.manifest.id); assert.ok(fs.existsSync(path.join(root, "colab/render.ipynb")));
  // Paket harus benar-benar bisa dirender dari hasil ekstraknya, dan hasilnya sama.
  fs.symlinkSync(path.dirname(path.dirname(fileURLToPath(import.meta.resolve("playwright-core")))), path.join(root, "node_modules"), "junction"); const rz = spawnSync(process.execPath, ["scripts/render.mjs", "job/sandal-wanita", "--final", "--light"], { cwd: root, encoding: "utf8" }); assert.equal(rz.status, 0, rz.stdout + rz.stderr); const md5 = f => ff("ffmpeg", ["-v", "error", "-i", f, "-f", "md5", "-"]).toString(); assert.equal(md5(path.join(kit, "sandal-wanita-ringan.mp4")), md5(out));
  // Setiap aset yang memengaruhi hasil membatalkan persetujuan.
  const change = (f, edit, re) => { const g = path.join(d, f), old = fs.readFileSync(g); edit(g); assert.match(err(d, "final"), re, f); assert.match(err(d, "package"), re, f); fs.writeFileSync(g, old); assert.equal(err(d, "final"), "", f); };
  change("photos/product-a/01-master-hero.png", g => fs.appendFileSync(g, "x"), /kedaluwarsa, berubah: photos\/product-a\/01/); change("audio/buka.mp3", g => fs.appendFileSync(g, "x"), /audio\/buka\.mp3/); change("audio/voice.json", g => { const v = read(g); v.lines.buka.words[0].end += .1; write(g, v); }, /waktu kata/); change("episode.json", g => { const e = read(g); e.look.palette = "pistachio"; write(g, e); }, /palet/); change("episode.json", g => { const e = read(g); e.look.style = 2; write(g, e); }, /style/); change("episode.json", g => { const e = read(g); e.scenes[1].title = "Tali bisa diatur"; write(g, e); }, /data episode/); fs.writeFileSync(path.join(d, "audio/music.mp3"), "x"); assert.match(err(d, "final"), /music/); fs.rmSync(path.join(d, "audio/music.mp3"));
  change("qc/photos.json", g => { const q = read(g); for (const x of Object.values(q)) x.shadow = !x.shadow; write(g, q); }, /bayangan foto/);
  assert.ok(manifest(d, episode(d), "video").settings && manifest(d, episode(d), "video").template && manifest(d, episode(d), "video").engineVersion);
});
test("suara yang terputus tidak mencampur hasil lama dan baru", t => {
  const d = job(t, "sandal-wanita"); fs.mkdirSync(path.join(d, "audio/source"), { recursive: true }); const say = (id, f) => ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", `sine=f=${f}:d=2`, path.join(d, "audio/source", id + ".wav")]), S = episode(d).scenes; for (const s of S) say(s.id, 200); assert.equal(run("scripts/voice.mjs", d, "--files", "--test").status, 0); const before = S.map(s => shaFile(path.join(d, "audio", s.id + ".mp3")));
  for (const s of S) say(s.id, 400); fs.rmSync(path.join(d, "audio/source", S[3].id + ".wav")); assert.notEqual(run("scripts/voice.mjs", d, "--files", "--test").status, 0); assert.deepEqual(S.map(s => shaFile(path.join(d, "audio", s.id + ".mp3"))), before, "suara lama harus utuh"); assert.ok(read(path.join(d, "audio/voice.json")).complete);
  say(S[3].id, 400); assert.equal(run("scripts/voice.mjs", d, "--files", "--test").status, 0); assert.ok(S.every((s, i) => shaFile(path.join(d, "audio", s.id + ".mp3")) !== before[i])); assert.ok(!fs.existsSync(path.join(d, "audio/.baru")));
});

test("pergantian adegan tidak pernah kosong atau berkedip gelap", { timeout: 300000 }, async t => {
  const br = await browser(), c = temp(t); t.after(() => br.close()); const bad = [];
  for (const style of Object.keys(STYLES).map(Number)) { const e = ep("kipas-biasa-vs-3in1"); e.look = { style, palette: "oat-cherry" }; const { s, url } = await serve({ engine: path.join(HOME, "engine"), job: EX("kipas-biasa-vs-3in1"), cache: c }), { p } = await open(br, url, pageData(EX("kipas-biasa-vs-3in1"), e, null, c), 1 / 6), tl = timeline(e);
    const px = async x => { await p.evaluate(v => window.draw(v), x); const f = path.join(c, "k.png"); fs.writeFileSync(f, await p.screenshot()); const b = ff("ffmpeg", ["-v", "error", "-i", f, "-vf", "format=gray", "-f", "rawvideo", "-"]); const m = b.reduce((n, v) => n + v, 0) / b.length; return { m, sd: Math.sqrt(b.reduce((n, v) => n + (v - m) ** 2, 0) / b.length) }; }, base = await px(1);
    for (const sc of tl.scenes.slice(1)) { let empty = 0; for (let k = -8; k <= 8; k++) { const q = await px(sc.start + k / 30); if (base.m - q.m > 70) bad.push(`style ${style} ${sc.id}: gelap mendadak`); if (q.sd < 6) empty++; } if (empty > 3) bad.push(`style ${style} ${sc.id}: ${empty} frame hampir kosong`); } await p.close(); s.close(); }
  assert.deepEqual([...new Set(bad)], []);
});

test("subtitle benar-benar tergambar di layar pada setiap style", async t => {
  const br = await browser(), c = temp(t); t.after(() => br.close());
  for (const style of Object.keys(STYLES).map(Number)) { const e = ep("tas-wanita"); e.look = { style, palette: "oat-cherry" }; const { s, url } = await serve({ engine: path.join(HOME, "engine"), job: EX("tas-wanita"), cache: c }), { p } = await open(br, url, pageData(EX("tas-wanita"), e, null, c), 1 / 3), l = timeline(e).scenes[2].chunks[0]; await p.evaluate(v => window.draw(v), (l.start + l.end) / 2); const f = path.join(c, "s.png"); fs.writeFileSync(f, await p.screenshot({ clip: { x: 135, y: 1290, width: 780, height: 124 } })); const b = ff("ffmpeg", ["-v", "error", "-i", f, "-vf", "format=gray", "-f", "rawvideo", "-"]), bg = [...b].sort((x, y) => x - y)[b.length >> 1], ink = b.reduce((n, v) => n + (Math.abs(v - bg) > 60 ? 1 : 0), 0) / b.length; assert.ok(ink > .03, `style ${style}: subtitle tidak terlihat (${ink.toFixed(3)})`); await p.close(); s.close(); }
});
test("nama produk tidak bisa menyisipkan kode, dan berkas di luar folder kerja ditolak", async t => {
  const br = await browser(), c = temp(t), e = ep("tas-wanita"); t.after(() => br.close()); e.look = { style: 1, palette: "oat-cherry" }; e.products[0].name = "<img src=x onerror=window.kena=1>"; const { s, url } = await serve({ engine: path.join(HOME, "engine"), job: EX("tas-wanita"), cache: c }), { p } = await open(br, url, pageData(EX("tas-wanita"), e, null, c), 1 / 6); await p.evaluate(() => window.draw(1)); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => window.kena), undefined); s.close();
  const d = job(t, "sandal-wanita", x => { x.products[0].photos[0].file = "../luar.png"; x.products[0].footage = [{ id: "f", file: "../../x.mp4", source: "x", real: true }]; x.scenes[1].shots = [{ product: "product-a", footage: "f", motion: "hold" }]; }); fs.mkdirSync(path.join(d, "raw/product-a"), { recursive: true }); fs.writeFileSync(path.join(d, "raw/product-a/luar.png"), ff("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=green:s=600x800", "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"])); assert.match(py("scripts/photos.py", "key", d).stderr, /luar folder kerja/); assert.ok(!fs.existsSync(path.join(d, "../luar.png"))); assert.match(err(d, "assets"), /harus di photos[\s\S]*|dalam footage/); assert.match(err(d, "assets"), /di dalam footage/);
  const k = path.join(c, "kipas"); write(path.join(k, "product.json"), { title: "Kipas", sourceUrl: "https://shopee.co.id/a-i.1.2", downloadedPhotos: ["../../../../etc/hostname", "/etc/hostname"] }); assert.equal(run("scripts/start.mjs", path.join(c, "job/a"), "--product", k, "--product", "Kipas biasa").status, 0); assert.deepEqual(read(path.join(c, "job/a/episode.json")).products[0].refs, []); assert.match(run("scripts/start.mjs", path.join(c, "job/b"), "--product", k, "--product", "Kipas biasa", "--mode", "ngawur").stderr, /--mode/);
});
test("--fresh yang terputus tetap membuat ulang semua baris saat dilanjutkan", t => {
  // Server ElevenLabs tiruan: nada dan batas permintaan diatur lewat variabel lingkungan.
  const d = job(t, "sandal-wanita"), c = temp(t), fake = path.join(c, "tiruan.mjs"); fs.writeFileSync(fake, `import { execFileSync } from "node:child_process"; let n = 0; globalThis.fetch = async (u, o) => { if (++n > Number(process.env.BATAS)) return new Response("kuota habis", { status: 429 }); const { text } = JSON.parse(o.body), s = text.length / 16, b = execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "sine=f=" + process.env.NADA + ":d=" + s, "-f", "mp3", "-"]), c = [...text]; return Response.json({ audio_base64: b.toString("base64"), alignment: { characters: c, character_start_times_seconds: c.map((_, i) => i / 16), character_end_times_seconds: c.map((_, i) => (i + 1) / 16) } }); };`);
  const go = (nada, batas, ...a) => spawnSync(process.execPath, ["--import", pathToFileURL(fake).href, "scripts/voice.mjs", d, "--test", ...a], { cwd: HOME, encoding: "utf8", env: { ...process.env, ELEVENLABS_API_KEY: "tiruan", NADA: nada, BATAS: batas } }), S = episode(d).scenes, shas = () => S.map(s => shaFile(path.join(d, "audio", s.id + ".mp3")));
  const r = go("200", "99"); assert.equal(r.status, 0, r.stdout + r.stderr); assert.ok(Object.values(read(path.join(d, "audio/voice.json")).lines).every(x => x.timing === "word")); const old = shas(), cut = go("400", "2", "--fresh"); assert.notEqual(cut.status, 0); assert.match(cut.stderr, /429/); assert.deepEqual(shas(), old); assert.equal(go("400", "99").status, 0); assert.ok(shas().every((x, i) => x !== old[i]), "tidak boleh ada baris lama yang tersisa");
});
test("matte per foto diperiksa sebagai matte walau layar produknya hijau", t => {
  const d = job(t, "sandal-wanita"); py("tests/fixture.py", d); const m = path.join(d, "matte/product-a/01-master-hero.png"); fs.mkdirSync(path.dirname(m), { recursive: true }); ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "color=0x20C040:s=1080x1440", "-frames:v", "1", path.join(d, "raw/product-a/01-master-hero.png")]); ff("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "color=black:s=1080x1440", "-vf", "drawbox=300:300:480:800:white:fill", "-frames:v", "1", m]); py("scripts/photos.py", "key", d); py("scripts/photos.py", "qc", d); assert.doesNotMatch(read(path.join(d, "qc/photos.json"))["photos/product-a/01-master-hero.png"].issues.join(), /sisa warna green/);
});
