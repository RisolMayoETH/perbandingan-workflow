#!/usr/bin/env node
// node scripts/validate.mjs job/nama --stage script|assets|preview|audio|final|package
import fs from "node:fs";
import path from "node:path";
import { config, episode, isMain, jobDir, main, opt, read, safeRel, shaFile, HOME } from "./lib.mjs";
import { checkText, clean, keywords, mentions, numbers, overlaps, sentences, unit } from "./text.mjs";
import { contrast } from "./palettes.mjs";
import { timeline } from "../engine/timeline.js";
import { reviewProblems } from "./review.mjs";
import { approvalProblems } from "./manifest.mjs";

export const STAGES = ["script", "assets", "preview", "audio", "final", "package"];
export const LAYOUTS = ["opening", "hero", "detail", "feature", "compare", "transition", "recommend", "closing", "cta"];
export const MOTIONS = ["push-in", "pull-out", "pan", "rise", "slide", "reveal", "detail-zoom", "parallax", "rack-focus", "match-cut", "split", "bounce", "hold"];
export const MODES = { "same-category": "A", upgrade: "B", variants: "C", needs: "D" };
export const ANALYSIS = {
  function: "Apa fungsi utamanya?", problem: "Masalah apa yang diselesaikan?", usefulFeatures: "Fitur apa yang benar-benar berguna?", howToUse: "Bagaimana cara menggunakannya?",
  difference: "Apa yang membedakannya?", limitations: "Apa keterbatasannya?", bestFor: "Siapa yang cocok?", situation: "Situasi apa yang membuat fiturnya berguna?",
  checkBeforeBuying: "Apa yang harus diperhatikan sebelum membeli?", unknown: "Apa yang belum diketahui dari sumber?", visualDetails: "Detail mana yang bisa dijelaskan secara visual?", reasonToLook: "Apa alasan orang tertarik melihatnya?",
};
export const HOOK_SCORES = ["relevance", "curiosity", "clarity", "visual", "holding", "evidence", "loop", "benefit"];
export const IDENTITY = ["shape", "proportion", "color", "material", "texture", "logo", "componentCount", "buttons", "joints", "dimensions", "signature", "configurations"];
const TYPES = ["listing", "photo", "footage", "review", "measurement", "general"];
const CLICHE = /^(halo|hai|hallo|guys|gais|stop scroll|jujur|racun|wajib banget|sini aku|ini (?:dia|adalah))\b/i;
const EMPTY = /^(jadi gini|oke jadi|nah jadi|seperti yang kita tahu|di video kali ini|kali ini kita)\b/i;
const placeholder = x => /\b(ISI|TODO|TBD|PLACEHOLDER)\b/.test(x);
const strings = (x, p = "") => typeof x === "string" ? [[p, x]] : x && typeof x === "object" ? Object.entries(x).flatMap(([k, v]) => strings(v, p ? p + "." + k : k)) : [];

/** Semua teks yang dilihat atau didengar penonton, berikut bukti dan produknya. */
export function publicTexts(ep) {
  const out = [];
  ep.scenes.forEach((s, i) => {
    const w = `adegan ${s.id ?? i + 1}`, base = s.evidence ?? [];
    const add = (part, text, ev, pid) => text && out.push({ where: `${w}.${part}`, text, evidence: ev ?? (pid ? base.filter(id => ep.evidence?.find(e => e.id === id)?.productId === pid) : base), products: pid ? [pid] : s.products ?? [], scene: s });
    add("say", s.say); add("eyebrow", s.eyebrow); add("title", s.title); add("body", s.body);
    (s.points ?? []).forEach((p, k) => add(`points[${k}]`, [p.label, p.text].filter(Boolean).join(". "), p.evidence, p.product));
    (s.callouts ?? []).forEach((c, k) => add(`callouts[${k}]`, c.text, c.evidence ? [].concat(c.evidence) : undefined, c.product));
    if (s.measure) add("measure", s.measure.label, [].concat(s.measure.evidence ?? []), s.measure.product);
    add("button", s.button);
  });
  return out;
}

function checkScript(dir, ep, E, W) {
  const len = (v, n, max, need = true) => { if (typeof v !== "string" || !clean(v)) { if (need) E(`${n} kosong`); return; } if (clean(v).length > max) E(`${n} terlalu panjang (${clean(v).length}/${max}): "${clean(v)}"`); };
  for (const [p, v] of strings(ep)) if (placeholder(v)) E(`${p} masih berisi penanda ISI`);
  if (!/^[a-z0-9-]+$/.test(ep.slug ?? "")) E("slug hanya boleh huruf kecil, angka, dan tanda hubung");
  if (!["shopee", "tiktok"].includes(ep.platform)) E("platform harus shopee atau tiktok");
  if (!Object.hasOwn(MODES, ep.mode ?? "")) E("mode harus same-category, upgrade, variants, atau needs");
  const D = config("durations"), stories = config("stories"), story = stories[ep.story];
  if (!D[ep.duration]) E("duration harus quick, standard, atau detailed");
  if (!story) E("story tidak dikenal. Lihat config/stories.json");
  else if (story.modes && !story.modes.includes(ep.mode)) E(`Format ${story.name} dipakai untuk mode ${story.modes.join(" atau ")}`);
  if (ep.simulation) W("Proyek bertanda simulasi. Label simulasi akan tampil di video.");
  // Produk
  const P = ep.products ?? [], ids = new Set(P.map(p => p.id));
  if (P.length < 2 || P.length > 4) E(`Jumlah produk harus 2 sampai 4, sekarang ${P.length}`);
  if (ids.size !== P.length) E("ID produk ganda");
  if (ep.format !== undefined && ep.format !== "split") E('format hanya boleh "split", atau dihapus'); if (ep.format === "split" && P.length !== 2) E('"format": "split" hanya untuk tepat dua produk');
  for (const p of P) {
    const n = `produk ${p.id}`;
    if (!/^[a-z0-9-]+$/.test(p.id ?? "")) E(`${n}: id tidak sah`);
    len(p.name, `${n} name`, 22); for (const m of checkText({ text: p.name ?? "", products: [], cited: [], all: [] })) if (/klaim|superlatif|merendahkan/.test(m)) E(`${n} name: ${m}. Nama tampil di layar, jadi pakai nama yang netral.`); len(p.fullName, `${n} fullName`, 220);
    if (p.affiliate && !p.url && !ep.simulation) E(`${n}: produk tertaut wajib punya url`);
    if (p.generic && p.affiliate) E(`${n}: produk generik tidak boleh ditautkan. Pakai data dan foto produk aslinya.`);
    if (!p.generic && !(p.refs?.length) && !ep.simulation) E(`${n}: belum ada foto referensi asli`);
    for (const r of p.refs ?? []) if (!safeRel(r) || !r.startsWith("ref/")) E(`${n}: foto referensi harus di ref/ (${r})`); else if (!ep.simulation && !fs.existsSync(path.join(dir, r))) E(`${n}: ${r} tidak ditemukan`);
    if (!p.limitations?.length) E(`${n}: tulis minimal satu keterbatasan`); if (!p.audience?.length) E(`${n}: tulis untuk siapa produk ini`);
    if (p.size !== undefined && !(p.size >= .4 && p.size <= 1)) E(`${n}: size harus 0.4 sampai 1`);
  }
  if (P.length && !P.some(p => p.affiliate)) E("Minimal satu produk harus tertaut");
  // Analisis
  const af = path.join(dir, "analysis.json");
  if (!fs.existsSync(af)) E("analysis.json belum ada. Analisis setiap produk dulu.");
  else { const a = read(af); for (const p of P) for (const [k, q] of Object.entries(ANALYSIS)) { const v = a.products?.[p.id]?.[k]; if (!(clean(v).length >= 8) || placeholder(v)) E(`analysis ${p.id}: belum dijawab, ${q}`); } }
  len(ep.question, "question (pertanyaan pembelian utama)", 140); if (ep.question && !ep.question.trim().endsWith("?")) E("question harus berupa pertanyaan");
  // Bukti
  const EV = new Map(), af2 = path.join(dir, "approvals.json"), priceNow = Date.parse(fs.existsSync(af2) ? read(af2).video?.approvedAt ?? "" : "") || Date.now(); // paket yang sudah disetujui tidak kedaluwarsa di tujuan
  for (const e of ep.evidence ?? []) {
    const n = `bukti ${e.id}`, p = P.find(x => x.id === e.productId);
    if (EV.has(e.id)) E(`${n}: ID ganda`); EV.set(e.id, e);
    if (!p) { E(`${n}: productId ${e.productId} tidak ada`); continue; }
    if (!TYPES.includes(e.type)) E(`${n}: type "${e.type}" tidak sah. Foto AI bukan bukti.`);
    if (!/^[a-z][a-z0-9_]*$/.test(e.attribute ?? "")) E(`${n}: attribute harus huruf kecil, contoh blade_count`);
    const vals = Array.isArray(e.value) ? e.value : [e.value];
    if (!vals.length || vals.some(v => v === undefined || v === null || v === "")) E(`${n}: value kosong`);
    if (vals.some(v => typeof v === "number") && !e.unit) E(`${n}: angka wajib punya unit`);
    if (!e.source) E(`${n}: source kosong`);
    else if (/(^|[\\/])(photos|raw|cutout|preview|matte)[\\/]/i.test(e.source) || /muse|gemini|midjourney|\bai\b/i.test(e.source)) E(`${n}: source menunjuk hasil AI (${e.source})`);
    else if (["photo", "footage", "measurement"].includes(e.type)) { if (!safeRel(e.source) || !/^(ref|footage)[\\/]/.test(e.source)) E(`${n}: source ${e.type} harus berupa berkas di ref/ atau footage/`); else if (!ep.simulation && !fs.existsSync(path.join(dir, e.source))) E(`${n}: ${e.source} tidak ditemukan`); }
    if (e.verified !== true) W(`${n} belum diverifikasi, jadi belum boleh dipakai di adegan`);
    if (e.type === "general" && !(p.generic && !p.affiliate)) E(`${n}: bukti umum hanya untuk produk generik yang tidak ditautkan, bukan ${p.name}`);
    if (e.variant && p.variant && e.variant !== p.variant) E(`${n}: bukti untuk varian "${e.variant}", padahal produknya varian "${p.variant}"`);
    if (e.attribute === "price" && !(priceNow - Date.parse(e.capturedAt) < 7 * 864e5)) E(`${n}: harga harus dicek dalam 7 hari terakhir (isi capturedAt)`);
    // Angka dari penjual harus benar-benar ada di teks penjual.
    if (e.type === "listing" && !ep.simulation) {
      const f = path.join(dir, "ref", e.productId, "seller.txt");
      if (!fs.existsSync(f)) E(`${n}: ref/${e.productId}/seller.txt tidak ada`);
      else {
        const t = fs.readFileSync(f, "utf8").toLowerCase(), N = numbers(t.replace(/(\d)([a-z])/g, "$1 $2"));
        for (const v of vals) if (typeof v === "number") { const at = N.filter(x => x.value === v); if (!at.length) E(`${n}: "${v}" tidak ditemukan di data penjual`); else if (["w", "cm", "mm", "m", "kg", "g", "l", "ml", "v", "mah", "db", "hz", "rpm", "inci"].includes(unit(e.unit)) && !at.some(x => x.unit === unit(e.unit) || x.unit === null)) E(`${n}: penjual menulis ${v} ${at[0].next}, bukan ${v} ${e.unit}`); }
        else if (!t.includes(String(v).toLowerCase()) && !keywords(String(v)).every(w => t.includes(w))) E(`${n}: "${v}" tidak ditemukan di data penjual. Tulis value dengan kata penjual.`);
      }
    }
  }
  // Hook
  const H = ep.hooks ?? [];
  if (H.length < 5) E(`Buat minimal 5 kandidat hook (baru ${H.length})`);
  const total = h => HOOK_SCORES.reduce((n, k) => n + (h.scores?.[k] ?? NaN), 0);
  H.forEach((h, i) => {
    len(h.text, `hook ${i + 1}`, 95); if (CLICHE.test(clean(h.text))) E(`hook ${i + 1} klise: "${h.text}"`);
    for (const k of HOOK_SCORES) if (!(h.scores?.[k] >= 1 && h.scores[k] <= 5)) E(`hook ${i + 1}: nilai ${k} harus 1 sampai 5`);
    if (!h.visual) E(`hook ${i + 1}: tulis gambar pembukanya`);
    if (!clean(h.angle)) E(`hook ${i + 1}: isi angle, sudut yang dipakai (contoh: momen, bantahan, detail, cek diri, sebelum beli)`);
  });
  if (H.length > 1 && new Set(H.map(total)).size === 1) E("Semua hook bernilai sama. Nilai dengan jujur supaya bisa dipilih.");
  if (new Set(H.map(x => clean(x.angle).toLowerCase())).size < H.length) E("Ada hook yang sudutnya sama. Setiap kandidat harus punya angle berbeda.");
  if (H.some(h => HOOK_SCORES.every(k => h.scores?.[k] === 5))) E("Hook tidak boleh bernilai sempurna di semua hal");
  const h = H[ep.hook];
  if (!h) E("Pilih hook (isi nomor urut di \"hook\", mulai dari 0)");
  else {
    if (total(h) < Math.max(...H.map(total)) && !ep.hookReason) E("Hook terpilih bukan yang tertinggi. Jelaskan di hookReason.");
    if (ep.scenes?.[0] && clean(ep.scenes[0].say) !== clean(h.text)) E("Ucapan adegan pertama harus sama dengan hook terpilih");
    if (h.scores?.evidence < 3) E("Hook terpilih lemah buktinya");
  }
  // Adegan
  const S = ep.scenes ?? [], sid = new Set(S.map(s => s.id));
  if (sid.size !== S.length) E("ID adegan ganda");
  if (S[0]?.layout !== "opening") E("Adegan pertama harus opening"); if (S.at(-1)?.layout !== "cta") E("Adegan terakhir harus cta");
  if (D[ep.duration] && (S.length < D[ep.duration].scenes[0] || S.length > D[ep.duration].scenes[1])) E(`Mode ${ep.duration} memakai ${D[ep.duration].scenes.join(" sampai ")} adegan, sekarang ${S.length}`);
  S.forEach((s, i) => {
    const n = `adegan ${s.id}`;
    if (!/^[a-z0-9-]+$/.test(s.id ?? "")) E(`${n}: id tidak sah`); if (["music", "source", "voice"].includes(s.id)) E(`${n}: id ini dipakai sistem, pilih nama lain`);
    if (!LAYOUTS.includes(s.layout)) E(`${n}: layout tidak dikenal`);
    if (!s.products?.length || s.products.some(p => !ids.has(p))) E(`${n}: daftar produk tidak sah`);
    if (["hero", "detail"].includes(s.layout) && s.products?.length !== 1) E(`${n}: layout ${s.layout} hanya untuk satu produk`);
    if (["compare", "transition"].includes(s.layout) && s.products?.length < 2) E(`${n}: layout ${s.layout} butuh minimal dua produk`);
    if (s.layout === "transition" ? s.say && clean(s.say).length > 60 : !clean(s.say)) E(`${n}: ucapan ${s.say ? "terlalu panjang untuk transisi" : "kosong"}`);
    if (s.say) { len(s.say, `${n} say`, 130); if (EMPTY.test(clean(s.say))) E(`${n}: kalimat pengantar kosong`); }
    len(s.title, `${n} title`, 44, s.layout !== "transition"); len(s.eyebrow, `${n} eyebrow`, 30, false); len(s.body, `${n} body`, 60, false); len(s.button, `${n} button`, 34, s.layout === "cta");
    if ((s.points?.length ?? 0) > 4) E(`${n}: maksimal 4 poin`);
    (s.points ?? []).forEach((p, k) => { len(p.text, `${n} poin ${k + 1}`, 34); len(p.label, `${n} poin ${k + 1} label`, 16, false); if (p.product && !s.products?.includes(p.product)) E(`${n} poin ${k + 1}: produk tidak ada di adegan`); if (p.at && !clean(s.say).toLowerCase().includes(p.at.toLowerCase())) E(`${n} poin ${k + 1}: "${p.at}" tidak ada di ucapan`); });
    if (["compare", "recommend"].includes(s.layout) && s.products?.length > 1 && s.products.some(p => !s.points?.some(x => x.product === p))) E(`${n}: setiap produk butuh satu poin`);
    (s.callouts ?? []).forEach((c, k) => len(c.text, `${n} callout ${k + 1}`, 26));
    if (i > 0 && s.say && S[i - 1].say && keywords(s.say).length > 2) { const a = new Set(keywords(S[i - 1].say)), b = keywords(s.say); if (b.filter(w => a.has(w)).length / b.length > .7) W(`${n} mengulang isi adegan sebelumnya`); }
    const T = clean(s.title).toLowerCase(); if (T && s.say && T.length > 14 && clean(s.say).toLowerCase() === T) W(`${n}: judul sama persis dengan ucapan`);
    if (["recommend", "closing"].includes(s.layout)) for (const pid of s.products ?? []) {
      const pts = (s.points ?? []).filter(x => x.product === pid), src = [...new Set([...(s.evidence ?? []), ...pts.flatMap(x => x.evidence ?? [])])].map(x => EV.get(x)).filter(e => e?.productId === pid && e.verified);
      if (s.layout === "recommend" && !src.length) E(`${n}: kesimpulan untuk ${pid} tidak didukung bukti`);
      else if (s.layout === "recommend" && !overlaps(pts.length ? pts.map(x => x.text).join(" ") : s.say, src) && !(clean(s.bridge).length >= 20)) E(`${n}: kesimpulan untuk ${pid} tidak menyinggung isi buktinya. Tulis hubungannya di "bridge" atau perbaiki kalimatnya.`);
    }
  });
  for (const p of P) if (!S.some(s => s.products?.includes(p.id) && ["hero", "detail", "feature", "compare"].includes(s.layout))) E(`produk ${p.id} tidak pernah dijelaskan`);
  for (const p of P) {
    const shown = S.filter(s => s.products?.includes(p.id)).map(s => clean([s.say, s.title, s.body, ...(s.points ?? []).filter(x => !x.product || x.product === p.id).map(x => x.text)].join(" ")).toLowerCase()), ok = (p.limitations ?? []).some(l => { const k = keywords(l); return k.length && shown.some(t => k.filter(w => t.includes(w)).length >= Math.min(2, k.length)); });
    if (!ok) (p.generic ? W : E)(`Keterbatasan ${p.name} tidak pernah disebut di video: ${(p.limitations ?? []).join("; ")}`);
  }
  // Anjuran tertukar: situasi milik satu produk dipasangkan dengan nama produk lain.
  for (const s of S.filter(x => x.layout === "recommend")) {
    const T = sentences(s.say).reduce((o, x) => { const l = o.at(-1); if (l && /\?$/.test(l)) o[o.length - 1] = l + " " + x; else o.push(x); return o; }, []), units = T.flatMap(x => mentions(x, P).length > 1 ? x.split(/[,;]\s+/) : [x]);
    for (const u of units) { const m = [...new Set(mentions(u, P).map(x => x.id))]; if (m.length !== 1) continue; const hit = (s.points ?? []).filter(x => keywords(x.text).some(w => u.toLowerCase().includes(w))).map(x => x.product); if (hit.length && !hit.includes(m[0])) E(`adegan ${s.id}: "${u}" memasangkan situasi ${hit[0]} dengan ${m[0]}`); }
  }
  const share = Object.fromEntries(P.map(p => [p.id, S.filter(s => s.products?.length === 1 && s.products[0] === p.id && !["cta"].includes(s.layout)).reduce((n, s) => n + clean(s.say).length, 0)])), v = Object.values(share);
  if (v.length > 1 && Math.max(...v) > 0 && Math.min(...v) < Math.max(...v) * .34) W(`Porsi penjelasan timpang: ${Object.entries(share).map(([k, n]) => k + " " + n).join(", ")} huruf`);
  // Close loop
  if (h) {
    const a = S.findIndex(s => s.id === h.answeredIn);
    if (!h.loop || a < 1) E("Hook terpilih harus punya loop (pertanyaan yang dibuka) dan answeredIn (adegan yang menjawab)");
    else { if (a < S.length * .4) W("Jawaban hook muncul terlalu awal"); const u = clean([S[a].say, S[a].title, ...(S[a].points ?? []).map(x => x.text)].join(" ")); if (/\?$/.test(clean(S[a].say)) || !clean(h.answer)) E("Tulis jawaban hook di hooks[].answer, dan adegan penjawab harus berupa pernyataan"); else if (keywords(h.answer).filter(w => u.toLowerCase().includes(w)).length < Math.min(2, keywords(h.answer).length)) E(`Adegan ${h.answeredIn} tidak memuat jawaban hook "${h.answer}"`); }
  }
  if (story?.needs === "myth" && !(ep.myth?.assumption && ep.myth?.reality && ep.myth?.evidence?.length)) E("Format Myth and Reality butuh myth {assumption, reality, evidence}");
  // Klaim
  const all = (ep.evidence ?? []).filter(e => e.verified === true);
  const texts = [...publicTexts(ep), ...H.map((x, i) => ({ where: `hook ${i + 1}`, text: x.text ?? "", evidence: [...(x.evidence ?? []), ...(i === ep.hook ? S[0]?.evidence ?? [] : [])], products: [...ids] })), ...(ep.myth ? [{ where: "myth.reality", text: ep.myth.reality ?? "", evidence: ep.myth.evidence ?? [], products: [...ids] }] : [])];
  for (const t of texts) {
    const cited = [];
    for (const id of new Set(t.evidence)) { const e = EV.get(id); if (!e) E(`${t.where}: bukti ${id} tidak ada`); else if (e.verified !== true) E(`${t.where}: bukti ${id} belum diverifikasi`); else if (t.products.length && !t.products.includes(e.productId)) E(`${t.where}: bukti ${id} milik ${e.productId}, bukan produk di adegan ini`); else cited.push(e); }
    for (const m of checkText({ text: t.text, products: P, cited, all })) E(`${t.where}: ${m}`);
  }
  const cta = S.at(-1), kw = ep.platform === "tiktok" ? "keranjang kuning" : "keranjang bawah", wrong = ep.platform === "tiktok" ? "keranjang bawah" : "keranjang kuning";
  if (texts.some(t => t.text.toLowerCase().includes(wrong))) E(`${ep.platform} memakai "${kw}"`);
  if (cta && !clean(cta.say).toLowerCase().includes("keranjang")) W("CTA belum menyebut keranjang");
  const tl = timeline(ep), d = D[ep.duration];
  if (d && (tl.total < d.min * .85 || tl.total > d.max * 1.12)) E(`Perkiraan ${tl.total.toFixed(1)} detik, di luar mode ${ep.duration} (${d.min} sampai ${d.max} detik)`);
  else if (d && (tl.total < d.min || tl.total > d.max)) W(`Perkiraan ${tl.total.toFixed(1)} detik, sedikit di luar mode ${ep.duration}. Panjang akhirnya mengikuti suara.`);
  return tl;
}

export const usedPhotos = ep => { const u = new Map(); ep.scenes.forEach(s => (s.shots ?? []).forEach(x => { if (x.photo) u.set(x.product + "/" + x.photo, { product: x.product, photo: x.photo }); })); return [...u.values()]; };
export const photoFile = (ep, pid, id) => ep.products.find(p => p.id === pid)?.photos?.find(x => x.id === id)?.file;

/** Tahap assets memeriksa berkas yang dirujuk. Tahap preview menambah style, palet, dan ragam gerakan. */
function checkShots(dir, ep, E0, W, need, look) {
  const styles = config("styles"), st = styles[ep.look?.style], E = E0, L = look ? E0 : () => {};
  if (look) { if (!st) E("Style belum diundi. Jalankan scripts/pick-look.mjs"); if (!Object.hasOwn(config("palettes"), ep.look?.palette ?? "")) E("Palet belum diundi. Jalankan scripts/pick-look.mjs"); }
  if (!look) for (const x of pairProblems(ep)) E(x);
  const footage = ep.products.some(p => p.footage?.length); if (st?.footage && !footage) L(`Style ${ep.look.style} membutuhkan rekaman asli`);
  let prev = null, same = 0;
  ep.scenes.forEach(s => {
    const n = `adegan ${s.id}`; if (!s.shots?.length) return E(`${n}: belum ada shots`);
    for (const p of s.products) if (!s.shots.some(x => x.product === p)) E(`${n}: ${p} belum punya foto`);
    s.shots.forEach((x, k) => {
      const m = `${n} shot ${k + 1}`; if (!s.products.includes(x.product)) E(`${m}: produk tidak ada di adegan`); if (!MOTIONS.includes(x.motion)) E(`${m}: motion tidak dikenal`);
      if (x.focus && !(x.focus.length === 2 && x.focus.every(v => v >= 0 && v <= 1))) E(`${m}: focus harus [x, y] antara 0 dan 1`); if (x.motion === "detail-zoom" && !x.focus) E(`${m}: detail-zoom butuh focus`);
      if (x.at && !clean(s.say).toLowerCase().includes(x.at.toLowerCase())) E(`${m}: "${x.at}" tidak ada di ucapan`);
      if (x.footage) { const f = ep.products.find(p => p.id === x.product)?.footage?.find(y => y.id === x.footage); if (!f) E(`${m}: rekaman ${x.footage} tidak terdaftar`); else { if (!safeRel(f.file) || !/^footage[\\/]/.test(f.file)) E(`${m}: file rekaman harus di dalam footage/`); if (!f.source || f.real !== true) E(`${m}: rekaman wajib punya source dan real: true`); if (need && !fs.existsSync(path.join(dir, f.file))) E(`${m}: ${f.file} tidak ditemukan`); } }
      else if (!photoFile(ep, x.product, x.photo)) E(`${m}: foto ${x.photo} tidak ada di daftar foto ${x.product}`);
    });
    if (st?.footage && ["hero", "detail", "feature"].includes(s.layout) && !s.shots.some(x => x.footage)) L(`${n}: Style ${ep.look.style} butuh rekaman asli di adegan penjelasan`);
    const key = s.shots.map(x => x.motion).join(); same = key === prev ? same + 1 : 0; prev = key; if (same) L(`${n}: gerakannya sama dengan adegan sebelumnya (${key})`);
  });
  const kinds = new Set(ep.scenes.flatMap(s => (s.shots ?? []).map(x => x.motion))); if (ep.scenes.length > 3 && kinds.size < 3) L("Pakai minimal 3 jenis gerakan");
}
/** Dua panel: foto kiri dan kanan pada topik yang sama harus sepose, dan setiap topik membahas kedua sisi. */
export const POSES = ["samping", "serong", "depan", "belakang", "atas", "alas", "jajaran", "detail"];
export function pairProblems(ep) {
  if (ep.format !== "split" || ep.products?.length !== 2) return []; const out = [], T = []; for (const s of ep.scenes ?? []) { if (T.at(-1)?.title !== s.title) T.push({ title: s.title, S: [] }); T.at(-1).S.push(s); }
  for (const t of T) {
    const f = ep.products.map(p => t.S.flatMap(s => s.shots ?? []).filter(x => x.product === p.id && x.photo).map(x => p.photos?.find(y => y.id === x.photo)).filter(Boolean));
    if (f.some(x => !x.length)) { out.push(`topik "${t.title}": hanya membahas satu sisi. Beri kedua produk giliran dengan judul yang sama`); continue; } if (f[0].length !== f[1].length) { out.push(`topik "${t.title}": jumlah foto kiri dan kanan berbeda`); continue; }
    f[0].forEach((a, i) => { const b = f[1][i]; for (const x of [a, b]) if (x.pose && !POSES.includes(x.pose)) out.push(`pose "${x.pose}" tidak dikenal: ${POSES.join(", ")}`); if (a.pose && b.pose ? a.pose !== b.pose : a.id !== b.id) out.push(a.pose && b.pose ? `topik "${t.title}": foto kiri ${a.id} ${a.pose}, foto kanan ${b.id} ${b.pose}. Pasangannya harus sepose` : `topik "${t.title}": foto kiri ${a.id} dan kanan ${b.id} berbeda nomor. Lihat fotonya, lalu isi "pose" pada kedua foto`); });
  } return out;
}
function checkAssets(dir, ep, E, W, tl) {
  for (const x of reviewProblems(dir, "script")) E(x);
  checkShots(dir, ep, E, W, true, false);
  const qcF = path.join(dir, "qc/photos.json"), qc = fs.existsSync(qcF) ? read(qcF) : null, okF = path.join(dir, "qc/confirmed.json"), ok = fs.existsSync(okF) ? read(okF) : {}, pal = config("palettes")[ep.look?.palette];
  for (const p of ep.products) {
    for (const k of IDENTITY) if (!clean(p.identity?.[k])) E(`identitas ${p.id}: ${k} belum diisi (tulis "tidak terlihat" bila memang tidak ada di foto)`);
    if ((p.photos?.length ?? 0) < 8 && !p.photosReason) E(`${p.id}: daftar foto baru ${p.photos?.length ?? 0} dari 8`);
    if (new Set((p.photos ?? []).map(x => x.file)).size !== (p.photos ?? []).length) E(`${p.id}: nama file foto ganda`);
    for (const x of p.photos ?? []) if (!safeRel(x.file) || !x.file.startsWith(`photos/${p.id}/`)) E(`${p.id} foto ${x.id}: file harus di photos/${p.id}/`);
    if (!["green", "magenta", "matte"].includes(p.chroma?.key)) E(`${p.id}: chroma.key harus green, magenta, atau matte`);
  }
  const used = usedPhotos(ep), need = [...used, ...[...new Set(used.map(x => x.product))].map(product => ({ product, photo: "01" }))];
  for (const { product, photo } of new Map(need.map(x => [x.product + x.photo, x])).values()) {
    const f = photoFile(ep, product, photo), n = `${product} foto ${photo}`; if (!f) continue;
    if (!fs.existsSync(path.join(dir, f))) { E(`${n}: ${f} belum ada`); continue; }
    const h = shaFile(path.join(dir, f)), q = qc?.[f];
    if (!q || q.sha !== h) E(`${n}: belum diperiksa. Jalankan photos.py qc`); else { if (q.status === "REGENERATE") E(`${n}: harus dibuat ulang (${q.issues.join("; ")})`); if (q.status === "REVIEW" && ok[f]?.reviewed !== true) E(`${n}: perlu ditinjau (${q.issues.join("; ")}). Bila aman, konfirmasi dengan confirm-photo.mjs --reviewed`);
      if (pal && q.edgeColor && contrast(q.edgeColor, pal.bg) < 1.25) W(`${n}: tepinya mirip latar ${pal.name}, mesin menambah alas otomatis`); }
    if (ok[f]?.sha !== h || ok[f]?.identity !== "match") E(`${n}: belum dibandingkan dengan foto asli. Jalankan confirm-photo.mjs`);
  }
}
function checkAudio(dir, ep, E, W, strict) {
  const f = path.join(dir, "audio/voice.json"); if (!fs.existsSync(f)) return E("Suara belum dibuat");
  const v = read(f), lines = ep.scenes.filter(s => s.say);
  if (!v.complete) E("Pembuatan suara belum selesai. Jalankan voice.mjs lagi.");
  if (new Set(Object.values(v.lines ?? {}).map(x => x.voiceKey)).size > 1) E("Suara tercampur dari pembuatan yang berbeda. Jalankan voice.mjs --fresh.");
  for (const s of lines) { const x = v.lines?.[s.id], g = path.join(dir, "audio", s.id + ".mp3"); if (!x || !fs.existsSync(g)) E(`Suara ${s.id} belum ada`); else { if (x.text !== s.say) E(`Suara ${s.id} dari naskah lama`); if (x.sha !== shaFile(g)) E(`Berkas suara ${s.id} berubah di luar voice.mjs`); if (x.timing === "estimated") W(`Waktu kata ${s.id} memakai perkiraan`); if (x.cps > 21) E(`Suara ${s.id} terlalu cepat (${x.cps.toFixed(1)} huruf per detik)`); } }
  const est = Object.values(v.lines ?? {}).filter(x => x.timing === "estimated").length; if (est && !v.syncChecked) (strict ? E : W)(`${est} baris memakai perkiraan waktu. Tonton preview video, lalu jalankan voice.mjs --sync-checked`);
  const tl = timeline(ep, v.lines), d = config("durations")[ep.duration];
  if (d && (tl.total < d.min - 1 || tl.total > d.max + 2)) E(`Durasi nyata ${tl.total.toFixed(1)} detik, di luar mode ${ep.duration}. Ubah naskah atau modenya, jangan mempercepat suara.`);
  return tl;
}
export function validate(dir, stage, ep = episode(dir)) {
  const errors = [], warnings = [], E = x => { if (!errors.includes(x)) errors.push(x); }, W = x => { if (!warnings.includes(x)) warnings.push(x); }, at = STAGES.indexOf(stage); let tl;
  if (at < 0) throw Error("Tahap harus salah satu dari: " + STAGES.join(", "));
  try {
    tl = checkScript(dir, ep, E, W);
    if (at >= 1) checkAssets(dir, ep, E, W);
    if (at >= 2) checkShots(dir, ep, E, W, true, true);
    if (at >= 3) { for (const x of approvalProblems(dir, ep, "images")) E(x); tl = checkAudio(dir, ep, E, W, at >= 4) ?? tl; }
    if (at >= 4) { for (const x of approvalProblems(dir, ep, "video")) E(x); for (const x of reviewProblems(dir, "preview")) E(x); }
  } catch (e) { E(/rusak/.test(e.message) ? e.message : "episode.json tidak lengkap: " + e.message); }
  return { errors, warnings, seconds: tl?.total };
}
main(import.meta.url, () => {
  const d = jobDir(), stage = opt("stage", "script"), r = validate(d, stage);
  if (r.seconds) console.log(`Tahap ${stage}, durasi ${r.seconds.toFixed(1)} detik`);
  r.warnings.forEach(x => console.log("INGAT  " + x)); r.errors.forEach(x => console.log("SALAH  " + x));
  console.log(r.errors.length ? `${r.errors.length} hal harus diperbaiki` : "LOLOS"); if (r.errors.length) process.exitCode = 1;
});
