#!/usr/bin/env node
// node scripts/review.mjs job/nama --stage script|preview     Membuat lembar review kosong, atau memeriksa yang sudah diisi.
import fs from "node:fs";
import path from "node:path";
import { publicTexts } from "./validate.mjs";
import { clean, overlaps, unproven } from "./text.mjs";
import { check, episode, jobDir, main, opt, read, sha, canonical, write } from "./lib.mjs";
export const ROLES = { product: "Product Analyst", creative: "Creative Director", visual: "Visual Director", buyer: "Buyer Perspective", technical: "Technical QA" };
export const QUESTIONS = {
  whyWatch: "Kenapa orang mau menonton?", whyStay: "Kenapa mereka bertahan sampai akhir?", firstThree: "Apakah tiga detik pertama menarik?", boring: "Apakah ada bagian membosankan?",
  productsClear: "Apakah setiap produk terlihat jelas?", benefits: "Apakah penonton memahami manfaat setiap produk?", decision: "Apakah video membantu keputusan pembelian?", trust: "Apakah informasi dapat dipercaya?",
  overclaim: "Apakah ada klaim berlebihan?", different: "Apa yang membuat konten ini berbeda?", valueWithoutBuying: "Apa manfaatnya walaupun tidak membeli?", follow: "Apakah penonton punya alasan mengikuti akun ini?",
  answersHook: "Apakah kesimpulan menjawab hook?", muted: "Apakah tetap mudah dipahami tanpa suara?",
};
const good = (s, n) => typeof s === "string" && s.trim().length >= n && !/\bISI\b/.test(s);
export const scriptHash = ep => sha(canonical({ s: ep.scenes.map(({ shots, ...x }) => x), h: ep.hooks?.[ep.hook], e: ep.evidence })).slice(0, 16);
export const KINDS = ["fakta", "situasi", "saran", "batasan"];
/** Kalimat yang tidak bisa dibuktikan mesin, harus dinilai satu per satu. */
export function claims(ep) {
  const seen = new Set(), out = []; for (const t of publicTexts(ep)) for (const s of unproven(t.text, ep.products, (ep.evidence ?? []).filter(e => t.evidence.includes(e.id)))) if (!seen.has(s.s)) { seen.add(s.s); out.push({ where: t.where, text: s.s, risk: s.risk, kind: "ISI", basis: "ISI" }); } return out.sort((a, b) => b.risk - a.risk);
}
export function reviewProblems(dir, stage) {
  const f = path.join(dir, "review.json"); if (!fs.existsSync(f)) return [`Review ${stage} belum ada. Jalankan review.mjs --stage ${stage}`];
  const r = read(f)[stage]; if (!r) return [`Review ${stage} belum ada`];
  const out = [], ep = episode(dir), scores = [];
  if (r.scriptHash !== scriptHash(ep)) out.push(`Naskah berubah sejak review ${stage}. Tinjau lagi, lalu jalankan review.mjs --stage ${stage} --refresh`);
  for (const [k, name] of Object.entries(ROLES)) {
    const x = r.reviewers?.[k]; if (!x) { out.push(`Review ${stage}: ${name} belum mengisi`); continue; }
    if (!(x.score >= 1 && x.score <= 10)) out.push(`Review ${stage}: nilai ${name} harus 1 sampai 10`); else { scores.push(x.score); if (x.score < 7) out.push(`Review ${stage}: ${name} memberi ${x.score}. Perbaiki dulu.`); }
    if (!x.findings?.length) out.push(`Review ${stage}: ${name} wajib menunjukkan minimal satu masalah konkret`);
    (x.findings ?? []).forEach((y, i) => { if (!good(y.where, 2) || !good(y.issue, 12) || !good(y.fix, 8)) out.push(`Review ${stage}: temuan ${i + 1} dari ${name} belum lengkap (where, issue, fix)`); if (y.severity === "high" && !good(y.resolution, 8)) out.push(`Review ${stage}: masalah penting belum diselesaikan, ${y.where}: ${y.issue}`); });
  }
  if (scores.length === 5 && scores.every(s => s === 10)) out.push(`Review ${stage}: nilai sempurna semua tidak diterima`);
  const ids = new Set(ep.scenes.map(s => s.id)), all = Object.entries(ROLES).flatMap(([k, name]) => (r.reviewers?.[k]?.findings ?? []).map(y => ({ name, y })));
  for (const { name, y } of all) if (good(y.where, 2) && ![...ids].some(i => y.where.toLowerCase().includes(i)) && !/product-|hook|foto|suara|musik|subtitle|audio|seluruh|semua/i.test(y.where)) out.push(`Review ${stage}: "where" dari ${name} harus menyebut id adegan, produk, atau bagian yang jelas ("${y.where}")`);
  const dup = all.map(x => clean(x.y.issue).toLowerCase()); if (all.length > 1 && new Set(dup).size < dup.length) out.push(`Review ${stage}: beberapa peran menulis masalah yang sama persis`);
  const ans = Object.values(r.answers ?? {}).map(x => clean(x).toLowerCase()); if (new Set(ans).size < ans.length && ans.every(x => x !== "isi")) out.push(`Review ${stage}: ada jawaban yang disalin untuk pertanyaan berbeda`);
  if (stage === "script") for (const c of claims(ep)) { const x = r.claims?.find(y => y.text === c.text); if (!x || !KINDS.includes(x.kind) || !good(x.basis, 8)) out.push(`Review script: ${c.where} belum dinilai, "${c.text}" (kind: ${KINDS.join(", ")}, dan basis)`); else if (["fakta", "batasan"].includes(x.kind)) {
    const src = (ep.evidence ?? []).filter(e => new RegExp(`(^|[^a-z0-9-])${e.id}($|[^a-z0-9-])`, "i").test(x.basis)), lim = x.kind === "batasan" && ep.products.some(p => overlaps(c.text, [{ value: (p.limitations ?? []).join(" ") }]));
    if (!src.length && !lim) out.push(`Review script: "${c.text}" disebut ${x.kind}, jadi basis harus menyebut ID bukti`); else if (src.length && !lim && !overlaps(c.text + " " + (x.why ?? ""), src)) out.push(`Review script: bukti ${src.map(e => e.id).join(", ")} tidak menyinggung "${c.text}". Pilih bukti yang tepat, ubah kalimatnya, atau tulis hubungannya di "why"`);
  } }
  for (const [k, q] of Object.entries(QUESTIONS)) if (!good(r.answers?.[k], 15)) out.push(`Review ${stage}: belum dijawab, ${q}`);
  return out;
}
main(import.meta.url, () => {
  const d = jobDir(), stage = opt("stage", "script"), f = path.join(d, "review.json"), all = fs.existsSync(f) ? read(f) : {}, ep = episode(d);
  check(["script", "preview"].includes(stage), "--stage harus script atau preview");
  if (!all[stage]) {
    all[stage] = { scriptHash: scriptHash(ep), ...(stage === "script" ? { claims: claims(ep) } : {}), reviewers: Object.fromEntries(Object.entries(ROLES).map(([k, role]) => [k, { role, score: 0, findings: [{ severity: "high|medium|low", where: "ISI", issue: "ISI", fix: "ISI", resolution: "" }] }])), answers: Object.fromEntries(Object.keys(QUESTIONS).map(k => [k, "ISI"])) };
    write(f, all); console.log(`Lembar review ${stage} dibuat di review.json. Isi dengan reviewer terpisah, lihat panduan/review.md`); return;
  }
  if (process.argv.includes("--refresh") && all[stage].scriptHash !== scriptHash(ep)) {
    // Naskah berubah: nilai dan jawaban dikosongkan supaya benar-benar ditinjau lagi. Temuan lama disimpan sebagai catatan.
    const x = all[stage]; x.scriptHash = scriptHash(ep); for (const y of Object.values(x.reviewers)) y.score = 0; for (const k of Object.keys(x.answers)) x.answers[k] = "ISI"; if (stage === "script") x.claims = claims(ep).map(c => x.claims?.find(o => o.text === c.text) ?? c); write(f, all);
  }
  const p = reviewProblems(d, stage); p.forEach(x => console.log("SALAH  " + x)); console.log(p.length ? `${p.length} hal harus dilengkapi` : `Review ${stage} lengkap`); if (p.length) process.exitCode = 1;
});
