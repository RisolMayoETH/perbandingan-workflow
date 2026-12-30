import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { config, read, write } from "../scripts/lib.mjs";
import { mentions, numbers, checkText } from "../scripts/text.mjs";
import { claims } from "../scripts/review.mjs";
import { IDENTITY, LAYOUTS, validate } from "../scripts/validate.mjs";
import { APPROVED, contrast, palettes, pool } from "../scripts/palettes.mjs";
import { draw, stylePool } from "../scripts/pick-look.mjs";
import { buildPrompts, QC, render } from "../scripts/photo-prompts.mjs";
import { evidenceFromSpecs } from "../scripts/start.mjs";
import { outline } from "../scripts/outline.mjs";
import { migrate } from "../scripts/migrate.mjs";
import { wordsFromChars, wordsFromSpeech } from "../scripts/voice.mjs";
import { chunks, phraseAt, sounds, spoken, timeline } from "../engine/timeline.js";
import { STYLES } from "../engine/styles.js";
import { ep, EX, job, names, run, temp } from "./util.mjs";
const bad = (name, f, stage = "script") => { const e = ep(name); f(e); return validate(EX(name), stage, e).errors.join("\n"); };

test("semua contoh lolos tahap naskah, 2 sampai 4 produk, mode A sampai D", () => {
  for (const n of names) assert.deepEqual(validate(EX(n), "script").errors, [], n);
  assert.deepEqual([...new Set(names.map(n => ep(n).products.length))].sort(), [2, 3, 4]); assert.equal(new Set(names.map(n => ep(n).mode)).size, 4);
  for (const n of names) assert.ok(!fs.existsSync(path.join(EX(n), "photos")), "contoh tidak boleh diisi gambar pengganti");
});
test("jumlah produk di luar 2-4 ditolak", () => { assert.match(bad("rak-varian", e => { e.products = e.products.slice(0, 1); }), /2 sampai 4/); assert.match(bad("lampu-kamar", e => { e.products.push({ ...e.products[0], id: "product-e" }); }), /2 sampai 4/); });
test("satuan salah ditolak: 8 bilah tidak bisa menjadi 8 watt", () => {
  assert.match(bad("kipas-dua-merek", e => { e.scenes[1].say = "Dari fotonya memang kelihatan: ini delapan watt, ini tiga."; }), /satuan salah: "delapan watt"/);
  assert.match(bad("rak-varian", e => { e.scenes[2].measure.label = "60 kg"; }), /satuan salah: "60 kg"/); assert.match(bad("rak-varian", e => { e.scenes[2].title = "Muat 75 cm"; }), /tidak ada di bukti/);
});
test("klaim mutlak, performa, superlatif, dan bahan tanpa bukti ditolak", () => {
  const b = t => bad("kipas-biasa-vs-3in1", e => { e.scenes[2].say = t; e.scenes[2].shots[1].at = undefined; e.scenes[2].points[0].at = undefined; });
  assert.match(b("Yang 3 in 1 ini pasti awet dan kuat."), /klaim mutlak "pasti"[\s\S]*durability/); assert.match(b("Yang 3 in 1 anginnya kencang."), /airflow/); assert.match(b("Yang 3 in 1 ini kipas terbaik."), /superlatif/); assert.match(b("Yang 3 in 1 tiangnya stainless."), /bahan "stainless"/); assert.match(b("Aku udah pakai yang 3 in 1 ini."), /pengalaman pribadi/); assert.match(b("Yang 3 in 1 cuma 99 ribu."), /tidak ada di bukti|harga/);
});
test("bilah lebih banyak tidak boleh disimpulkan lebih kencang, tetapi boleh diluruskan", () => {
  assert.match(bad("kipas-dua-merek", e => { e.scenes[2].say = "Delapan bilah bikin jumlah anginnya lebih kencang."; }), /airflow/);
  assert.equal(bad("kipas-dua-merek", () => {}), "");
});
test("klaim performa boleh bila buktinya sesuai jenisnya", () => {
  const P = [{ id: "a", name: "A" }, { id: "b", name: "B" }], E = (type, o = {}) => [{ id: "1", productId: "a", type, attribute: "noise", value: 26, unit: "db", ...o }], T = (text, cited) => checkText({ text, products: P, cited, all: cited });
  assert.deepEqual(T("Menurut penjual, suaranya senyap, 26 desibel.", E("listing")), []); assert.match(T("Suaranya senyap.", E("listing")).join(), /menurut penjual/); assert.deepEqual(T("Suaranya senyap.", E("measurement")), []);
});
test("pemeriksaan mencakup hook, judul, poin, penunjuk, kesimpulan, dan tombol", () => {
  for (const f of [e => { e.hooks[0].text = e.scenes[0].say = "Kipas 99 watt ini perlu nggak?"; }, e => { e.scenes[1].title = "Dijamin adem"; }, e => { e.scenes[4].points[0].text = "Paling awet"; }, e => { e.scenes[3].callouts[0].text = "7 sambungan"; }, e => { e.scenes[4].say = "Diam di satu tempat? Pilih yang berdiri. Sering pindah? Ambil 3 in 1, pasti awet."; e.scenes[4].points.forEach(p => delete p.at); }, e => { e.scenes[5].button = "Beli sekarang"; }]) assert.notEqual(bad("kipas-biasa-vs-3in1", f), "");
});
test("bukti umum hanya untuk pembanding generik, dan placeholder ditolak", () => {
  assert.match(bad("kipas-biasa-vs-3in1", e => { e.evidence[1].type = "general"; }), /bukti umum hanya untuk produk generik/); assert.match(bad("kipas-biasa-vs-3in1", e => { e.evidence[1].source = "ISI sumber"; }), /penanda ISI/);
  assert.match(bad("kipas-biasa-vs-3in1", e => { e.products[0].affiliate = true; }), /generik tidak boleh ditautkan/);
});
test("foto AI tidak bisa menjadi bukti", () => { assert.match(bad("tas-wanita", e => { e.evidence[0].source = "photos/product-a/05-primary-detail.png"; }), /hasil AI/); assert.match(bad("tas-wanita", e => { e.evidence[0].type = "ai"; }), /Foto AI bukan bukti/); });
test("informasi salah varian atau salah produk ditolak", () => {
  assert.match(bad("rak-varian", e => { e.scenes[2].title = "Tingginya 80 cm"; }), /berasal dari data Rak 4 susun/); assert.match(bad("rak-varian", e => { e.evidence[1].variant = "5 susun"; }), /varian "5 susun"/); assert.match(bad("rak-varian", e => { e.scenes[2].evidence = ["b2"]; }), /milik product-b/);
});
test("kesimpulan tanpa dukungan dan bukti belum diverifikasi ditolak", () => {
  assert.match(bad("tas-wanita", e => { const s = e.scenes[4]; s.points[0].text = "Buat kado ibu"; s.points[1].text = "Buat ke pesta"; s.points.forEach(p => delete p.at); s.say = "Kado ibu, lihat yang ini. Pesta, lihat sebelahnya."; s.title = "Dua acara berbeda"; }), /tidak menyinggung isi buktinya/);
  assert.match(bad("tas-wanita", e => { e.scenes[4].evidence = []; }), /tidak didukung bukti/); assert.match(bad("tas-wanita", e => { e.evidence[0].verified = false; }), /belum diverifikasi/);
});
test("angka penjual dicocokkan dengan teks penjual pada proyek asli", t => {
  const d = job(t, "tas-wanita", e => { delete e.simulation; e.products.forEach(p => { p.url = "https://shopee.co.id/x-i.1.2"; }); }); for (const p of ["product-a", "product-b"]) { write(path.join(d, "ref", p, "seller.txt"), "Isi 2 ruang"); for (const n of [1, 2, 3]) write(path.join(d, "ref", p, `0${n}.jpg`), "x"); }
  assert.match(validate(d, "script").errors.join("\n"), /"3" tidak ditemukan di data penjual/);
});
test("hook: minimal 5, dinilai jujur, tidak klise, dan close loop terjawab", () => {
  assert.match(bad("tas-wanita", e => { e.hooks.length = 4; }), /minimal 5/); assert.match(bad("tas-wanita", e => { e.hooks[1].text = "Halo guys, lihat tas ini"; }), /klise/); assert.match(bad("tas-wanita", e => { delete e.hooks[0].answeredIn; }), /loop/); assert.match(bad("tas-wanita", e => { e.hooks[0].answer = "Warnanya merah"; }), /tidak memuat jawaban/); assert.match(bad("tas-wanita", e => { e.hook = 4; e.scenes[0].say = e.hooks[4].text; e.hooks[4].loop = "x"; e.hooks[4].answeredIn = "jawab"; e.hooks[4].answer = "penutup"; }), /bukan yang tertinggi/);
});
test("naskah tidak menuntut foto, aset menuntutnya", () => { assert.deepEqual(validate(EX("tas-wanita"), "script").errors, []); assert.match(validate(EX("tas-wanita"), "assets").errors.join("\n"), /belum ada/); });
test("durasi mengikuti mode", () => { assert.match(bad("lampu-kamar", e => { e.duration = "quick"; }), /mode quick/); for (const n of names) { const s = validate(EX(n), "script").seconds, d = config("durations")[ep(n).duration]; assert.ok(s > d.min * .85 && s < d.max * 1.12, n); } });
test("sepuluh format cerita punya kerangka yang sah untuk 2-4 produk", () => { const st = config("stories"); assert.equal(Object.keys(st).length, 10); for (const k of Object.keys(st)) for (const n of names) { const o = outline(ep(n), k); assert.equal(new Set(o.map(s => s.id)).size, o.length, k + n); assert.equal(o[0].layout, "opening"); assert.equal(o.at(-1).layout, "cta"); assert.ok(o.every(s => LAYOUTS.includes(s.layout))); } });

test("8 prompt lengkap per produk dan identitas konsisten", () => {
  for (const n of names) {
    const e = ep(n), L = buildPrompts(e); assert.equal(L.length, e.products.length * 8);
    for (const p of e.products) { const m = L.filter(x => x.productId === p.id); assert.equal(m.length, 8); assert.equal(new Set(m.map(x => x.composition)).size, 8); for (const x of m) { for (const k of ["productId", "photoId", "output", "purpose", "scenes", "references", "composition", "angle", "focalLength", "lighting", "mustKeep", "chroma", "negativePrompt", "checklist", "prompt"]) assert.ok(x[k] !== undefined, k); assert.ok(x.prompt.includes(QC)); assert.ok(x.prompt.includes(p.chroma.key === "magenta" ? "#FF00FF" : "#00FF00")); assert.ok(x.prompt.includes(p.identity.shape)); assert.equal(x.mustKeep.length, m[0].mustKeep.length); if (x.photoId !== "01") assert.ok(x.references.some(r => r.includes("01-master-hero"))); if (!p.generic) assert.ok(x.references.some(r => r.startsWith("ref/")), "foto asli wajib ikut dilampirkan"); } }
    const md = render(e, L); for (const p of e.products) assert.equal(md[p.id], fs.readFileSync(path.join(EX(n), "prompts", p.id + ".md"), "utf8"));
  }
  assert.equal(IDENTITY.length, 12);
});
test("blok kontrol kualitas sama persis dengan my-affiliate-skill", () => assert.match(QC, /^PRODUCT QUALITY CONTROL: clean, flawless product edges;.*no excessive dark shadows\.$/));

test("impor Affiliate Auto Factory, merek berbeda dan varian", t => {
  const d = temp(t), mk = (n, o) => { write(path.join(d, n, "product.json"), { title: "Kipas " + n, sourceUrl: `https://shopee.co.id/k-i.1.${n.length}`, priceText: "Rp99.000", variants: ["Putih"], specifications: { Merek: n, "Tinggi": "120 cm", Stok: "9", Bahan: "ABS" }, description: "Deskripsi", downloadedPhotos: ["ref-photos/01.jpg"], keyColor: "magenta", ...o }); write(path.join(d, n, "ref-photos/01.jpg"), "x"); return path.join(d, n); };
  const a = mk("Satu", {}), b = mk("Berdua", {}), j = path.join(d, "job/kipas"), r = run("scripts/start.mjs", j, "--product", a, "--product", b); assert.equal(r.status, 0, r.stderr); const e = read(path.join(j, "episode.json"));
  assert.equal(e.mode, "same-category"); assert.deepEqual(e.products.map(p => p.brand), ["Satu", "Berdua"]); assert.ok(e.products.every(p => p.affiliate && p.chroma.key === "magenta" && p.photos.length === 8 && p.category === "kipas")); assert.ok(fs.existsSync(path.join(j, "ref/product-a/01.jpg"))); assert.match(fs.readFileSync(path.join(j, "ref/product-b/seller.txt"), "utf8"), /120 cm/);
  const h = e.evidence.find(x => x.attribute === "tinggi"); assert.deepEqual([h.value, h.unit, h.verified], [120, "cm", false]); assert.match(run("scripts/validate.mjs", j).stdout, /penanda ISI/);
  const c = mk("Dua", { sourceUrl: "https://shopee.co.id/k-i.1.4", variant: "Hitam" }), k = path.join(d, "job/varian"); assert.equal(run("scripts/start.mjs", k, "--product", a, "--product", c).status, 0); assert.equal(read(path.join(k, "episode.json")).mode, "variants");
  assert.equal(run("scripts/start.mjs", path.join(d, "job/biasa"), "--product", "Kipas berdiri", "--product", a).status, 0); assert.equal(read(path.join(d, "job/biasa/episode.json")).mode, "upgrade"); assert.notEqual(run("scripts/start.mjs", path.join(d, "job/satu"), "--product", a).status, 0);
});
test("spesifikasi menjadi bukti dengan atribut, nilai, dan satuan", () => assert.deepEqual(evidenceFromSpecs({ Daya: "45 Watt", Motif: "Polos" }, "product-a").map(e => [e.attribute, e.value, e.unit]), [["daya", 45, "w"], ["motif", "Polos", null]]));
test("migrasi v1 tidak membawa skor dan pemenang", () => { const f = path.join(EX("x"), "../../../../legacy/timbang-produk/contoh/kipas/episode.json"), e = migrate(read(f), "kipas"); assert.equal(e.schemaVersion, 2); assert.equal(e.products.length, 2); assert.equal(e.mode, "upgrade"); assert.doesNotMatch(JSON.stringify(e), /menang|"ronde"|bobot/); assert.ok(e.evidence.every(x => x.verified === false)); assert.ok(e.migratedFrom.notes.length > 5); });

test("undian style: 7 dan 9 hanya dengan rekaman, tanpa pengulangan", () => { assert.deepEqual(stylePool(false), [1, 2, 3, 4, 5, 6, 8, 10]); assert.equal(stylePool(true).length, 10); const u = []; for (let i = 0; i < 80; i++) { const x = draw(stylePool(false), u); assert.notEqual(x, u.at(-1)); u.push(x); } assert.equal(new Set(u.slice(0, 8)).size, 8); });
test("palet: 10 disetujui, kontras teks aman, dan memperhitungkan semua produk", () => {
  assert.equal(APPROVED.length, 10); for (const [n, p] of Object.entries(palettes)) for (const [a, b] of [["ink", "bg"], ["muted", "bg"], ["accent", "bg"], ["onCta", "cta"]]) assert.ok(contrast(p[a], p[b]) >= 4.5, `${n} ${a}/${b}`);
  assert.ok(pool(["#222222", "#704020"]).ids.every(i => contrast("#222222", palettes[i].bg) >= 1.6)); const w = pool(["#FFFFFF", "#202020"]); assert.ok(w.ids.length >= 3); assert.ok(w.plate || w.ids.every(i => contrast("#FFFFFF", palettes[i].bg) >= 1.6));
});
test("style 1-10 lengkap dan punya karakter berbeda", () => { const c = config("styles"); for (let i = 1; i <= 10; i++) { assert.ok(STYLES[i] && c[i]); for (const k of ["title", "eyebrow", "body", "tag", "point", "call", "cta", "cap", "enter", "plate", "cut", "decor"]) assert.ok(STYLES[i][k] !== undefined, i + k); } assert.ok(new Set(Object.values(STYLES).map(s => s.title.match(/Anton|Jakarta|Outfit|Bricolage|InstrumentIt|Arimo|GelasioIt/)?.[0])).size >= 6); assert.ok(c[7].footage && c[9].footage); assert.match(bad("tas-wanita", e => { e.look.style = 7; }, "preview"), /membutuhkan rekaman asli/); });
test("gerakan yang sama berturut-turut ditolak", () => assert.match(bad("tas-wanita", e => { e.scenes[1].shots = [{ product: "product-a", photo: "05", motion: "push-in" }]; e.scenes[2].shots = [{ product: "product-b", photo: "05", motion: "push-in" }]; }, "preview"), /gerakannya sama/));
test("mesin tidak memutar foto sebagai objek 3D dan tidak menggambar produk", () => { const s = fs.readFileSync(path.join(EX("x"), "../../engine/stage.js"), "utf8"); assert.doesNotMatch(s, /rotate[XY]\(|perspective\(|rotate3d|WebGL|THREE/); });

test("subtitle mengikuti kata, tidak menyisakan satu kata, dan bunyi berada di dalam video", () => { for (const n of names) { const e = ep(n), tl = timeline(e); tl.scenes.forEach((s, i) => { assert.equal(s.chunks.flatMap(c => c.words.map(w => w.text)).join(" "), spoken(e.scenes[i].say)); if (i) assert.ok(s.start >= tl.scenes[i - 1].speechEnd - 1e-6); }); assert.ok(sounds(e, tl).every(x => x.t >= 0 && x.t < tl.total)); } const l = timeline(ep()).scenes[4]; assert.ok(phraseAt(l, "Sering", 0) > phraseAt(l, "Diam", 0)); assert.ok(chunks([{ text: "a", start: 0, end: 1 }]).length === 1); });
test("waktu kata dari penyedia dan dari jeda suara", () => { const s = "[pelan] Yang ini", a = { characters: [...s], character_start_times_seconds: [...s].map((_, i) => i / 10), character_end_times_seconds: [...s].map((_, i) => (i + 1) / 10) }; assert.deepEqual(wordsFromChars(a).map(w => w.text), ["Yang", "ini"]); const w = wordsFromSpeech("satu dua tiga empat", [[0, 1], [2, 3]]); assert.equal(w.length, 4); assert.ok(w.every(x => x.start <= 1.001 || x.start >= 1.999), "tidak ada kata yang mulai di dalam jeda"); assert.ok(w[3].start >= 1.999 && w[3].end <= 3.001); });
test("angka kata, desimal, rentang, dan ribuan", () => { const v = t => numbers(t).map(n => [n.value, n.unit]); assert.deepEqual(v("dua puluh lima kilo"), [[25, "kg"]]); assert.deepEqual(v("60 sampai 90 cm"), [[60, "cm"], [90, "cm"]]); assert.deepEqual(v("1,5 liter"), [[1.5, "l"]]); assert.deepEqual(v("satu tempat"), []); });

test("kalimat menyesatkan ditolak atau wajib ditinjau, tidak pernah lewat diam-diam", () => {
  const K = read(path.join(EX("x"), "../../tests/kalimat.json")), silent = [], run1 = ([n, id, t]) => { const e = ep(n), s = e.scenes.find(x => x.id === id), all = e.evidence.filter(x => x.verified), cited = all.filter(x => s.evidence.includes(x.id)); s.say = t; return { errors: checkText({ text: t, products: e.products, cited, all }), listed: claims(e).some(c => c.where === `adegan ${id}.say`), e, n }; };
  let rejected = 0; for (const k of K.menyesatkan) { const r = run1(k); if (r.errors.length) rejected++; else if (!r.listed && !validate(EX(r.n), "script", r.e).errors.some(x => /memasangkan situasi/.test(x))) silent.push(k[2]); }
  assert.deepEqual(silent, []); assert.ok(rejected / K.menyesatkan.length > .65, `ditolak langsung ${rejected}/${K.menyesatkan.length}`);
  const refused = K.jujur.filter(k => run1(k).errors.length); assert.ok(refused.length / K.jujur.length < .2, `jujur ditolak ${refused.length}/${K.jujur.length}`);
});
test("angka diikat ke produk, atribut, dan arah perbandingan", () => {
  const P = [{ id: "a", name: "Rak 3 susun" }, { id: "b", name: "Rak 5 susun" }], ev = (id, p, a, v, u) => ({ id, productId: p, type: "listing", attribute: a, value: v, unit: u }), all = [ev("1", "a", "height", 60, "cm"), ev("2", "b", "height", 100, "cm"), ev("3", "a", "width", 40, "cm"), ev("4", "b", "width", 40, "cm")], T = text => checkText({ text, products: P, cited: all, all }).join();
  assert.equal(T("Yang 3 susun 60 senti, yang 5 susun 100 senti."), ""); assert.match(T("Yang 3 susun 100 senti, yang 5 susun 60 senti."), /milik Rak 3 susun/); assert.match(T("Lebarnya 60 senti."), /bukan lebar/); assert.match(T("Rak 3 susun lebih tinggi dari Rak 5 susun."), /terbalik/); assert.equal(T("Bedanya 40 senti, tingginya."), ""); assert.equal(T("Tinggi 100 senti, setara satu meter."), "");
  assert.deepEqual(mentions("Ambil 5 susun", P).map(x => x.id), ["b"]);
});
test("keraguan di satu klausa tidak melindungi klaim di klausa lain", () => { const T = text => checkText({ text, products: [{ id: "a", name: "A" }], cited: [], all: [] }).join(); assert.match(T("Belum tentu mahal, tapi pasti awet."), /pasti/); assert.match(T("Mau kipas yang senyap dan awet?"), /noise/); assert.equal(T("Soal senyap atau tidak, penjual tidak mencantumkan."), ""); });
test("keterbatasan wajib terdengar, anjuran tidak boleh tertukar, dan nama harus netral", () => {
  assert.match(bad("tas-wanita", e => { e.scenes[2].say = "Ini magnet. Angkat, kebuka."; e.scenes[2].title = "Tinggal diangkat"; e.scenes[2].callouts = []; }), /Keterbatasan Tas magnet tidak pernah disebut/);
  assert.match(bad("tas-wanita", e => { e.scenes[4].say = "Mau tertutup rapat, pilih magnet. Bolak-balik ambil barang, resleting."; }), /memasangkan situasi/); assert.match(bad("tas-wanita", e => { e.products[0].name = "Tas Awet"; }), /name: klaim/);
});
test("sudut hook wajib berbeda dan semua kandidat diperiksa klaimnya", () => { assert.match(bad("tas-wanita", e => { e.hooks[1].angle = e.hooks[0].angle; }), /sudutnya sama/); assert.match(bad("tas-wanita", e => { e.hooks[4].text = "Tas ini muat laptop 14 inci."; }), /hook 5: angka/); });
test("angka penjual dicocokkan utuh beserta satuannya", t => { const d = job(t, "lampu-kamar", e => { delete e.simulation; for (const p of e.products) p.url = "https://shopee.co.id/x-i.1.2"; }); for (const p of ["product-a", "product-b", "product-c", "product-d"]) write(path.join(d, "ref", p, "seller.txt"), p === "product-c" ? "Tinggi 1150 cm" : p === "product-d" ? "Panjang 5 watt, tempel, bekas perekat" : "jepit sentuh"); const x = validate(d, "script").errors.join("\n"); assert.match(x, /"150" tidak ditemukan/); assert.match(x, /penjual menulis 5 watt, bukan 5 meter/); });
