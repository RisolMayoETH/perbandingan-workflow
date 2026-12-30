#!/usr/bin/env node
// node scripts/render.mjs job/nama --images [--wireframe]   Lembar gambar. --wireframe: slot foto yang belum ada tampil sebagai kerangka
// node scripts/render.mjs job/nama --draft                  Draf gerakan 540x960 dengan musik, tanpa narator. Untuk menilai gerakan, tidak bisa disetujui
// node scripts/render.mjs job/nama --video                  Preview 360x640 dengan suara, subtitle, dan animasi lengkap
// node scripts/render.mjs job/nama --final [--light]        1080x1920. Hanya setelah kedua preview disetujui. --light memakai CRF 30
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { check, config, duration, episode, ff, has, HOME, jobDir, main, opt, read, sha, shaFile, write } from "./lib.mjs";
import { FPS, timeline } from "../engine/timeline.js";
import { differences, manifest } from "./manifest.mjs";
import { validate } from "./validate.mjs";
import { mix } from "./audio.mjs";
import { inspectVideo } from "./qc.mjs";
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };
export function serve(roots) {
  const s = http.createServer((q, r) => { const [, k, ...x] = decodeURIComponent(new URL(q.url, "http://x").pathname).split("/"), root = roots[k], f = root && path.resolve(root, x.join("/")); if (!f || path.relative(root, f).startsWith("..") || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPE[path.extname(f).toLowerCase()] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
  s.unref(); return new Promise(ok => s.listen(0, "127.0.0.1", () => ok({ s, url: "http://127.0.0.1:" + s.address().port })));
}
export async function browser() {
  let pw; try { pw = await import("playwright-core"); } catch { throw Error("playwright-core belum terpasang. Jalankan: npm install"); } const c = pw.chromium ?? pw.default.chromium, bin = process.env.CHROME_BIN, args = ["--font-render-hinting=none", "--disable-lcd-text"]; let last;
  for (const o of bin ? [{ executablePath: bin }] : [{ channel: "chrome" }, { channel: "msedge" }, {}]) try { return await c.launch({ ...o, args }); } catch (e) { last = e; } throw Error("Chrome tidak bisa dibuka. Pasang Google Chrome atau isi CHROME_BIN. " + String(last?.message).split("\n")[0]);
}
export async function open(br, url, data, scale = 1) {
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale }), bad = []; p.on("pageerror", e => bad.push(e.message)); await p.goto(url + "/engine/index.html"); await p.waitForFunction(() => window.engineReady, null, { timeout: 20000 }).catch(() => { throw Error("Mesin gagal dimuat: " + bad.join("; ")); });
  const info = await p.evaluate(d => window.prepare(d), data).catch(e => { throw Error(e.message.split("\n")[0].replace("page.evaluate: Error: ", "")); }); check(!bad.length, bad.join("; ")); return { p, info };
}
/** Rekaman asli dipecah menjadi frame supaya setiap render persis sama. */
function footage(d, ep, cache) {
  const out = {}; for (const p of ep.products) for (const f of p.footage ?? []) { const src = path.join(d, f.file); if (!fs.existsSync(src) || !ep.scenes.some(s => s.shots?.some(x => x.product === p.id && x.footage === f.id))) continue; const k = shaFile(src).slice(0, 16), dir = path.join(cache, "footage", k), ok = path.join(dir, "ok"); if (!fs.existsSync(ok)) { fs.mkdirSync(dir, { recursive: true }); ff("ffmpeg", ["-y", "-v", "error", "-i", src, "-an", "-vf", `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`, "-q:v", "3", path.join(dir, "%05d.jpg")]); fs.writeFileSync(ok, ""); } out[p.id + "/" + f.id] = { url: `/cache/footage/${k}/`, frames: fs.readdirSync(dir).filter(x => x.endsWith(".jpg")).length }; } return out;
}
export function pageData(d, ep, voice, cache) {
  const qc = fs.existsSync(path.join(d, "qc/photos.json")) ? read(path.join(d, "qc/photos.json")) : {}, assets = {}; for (const p of ep.products) for (const x of p.photos ?? []) if (fs.existsSync(path.join(d, x.file))) assets[x.file] = { shadow: qc[x.file]?.shadow };
  return { episode: ep, voice, palette: config("palettes")[ep.look.palette], assets, footage: footage(d, ep, cache), root: "/job/" };
}
/** Dua gambar per adegan: saat informasi muncul dan menjelang akhir. */
export const samples = tl => tl.scenes.flatMap((s, i) => { const d = s.end - s.start; return d < 1.6 ? [s.start + d * .6] : [i ? s.start + Math.min(1, d * .4) : s.start + .05, s.speechEnd - Math.min(.25, d * .1)]; });
/** Aset tidak boleh berubah selama render, supaya yang disetujui pasti sama dengan yang tampil. */
const same = (d, ep, kind, before) => { const now = manifest(d, episode(d), kind); check(now.id === before.id, `Aset berubah selama render (${differences(before, now).join(", ")}). Hasil ini dibuang, ulangi rendernya.`); };
async function images(d, ep, voice, cache, wire) {
  const before = manifest(d, ep, "images");
  const tl = timeline(ep, voice), out = path.join(d, "preview"), { s, url } = await serve({ engine: path.join(HOME, "engine"), job: d, cache }), br = await browser(); fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^\d\d-.*\.jpg$|^lembar\.jpg$/.test(f)) fs.unlinkSync(path.join(out, f));
  try {
    const { p, info } = await open(br, url, pageData(d, ep, voice, cache)), list = [], issues = new Set(info.report.issues), T = samples(tl); check(wire || !info.report.missing.length, "Foto belum ada: " + info.report.missing.join(", ") + ". Untuk melihat susunannya dulu, tambahkan --wireframe");
    for (const [i, t] of T.entries()) { const k = tl.scenes.findLastIndex(x => t >= x.start), sc = ep.scenes[k], f = path.join(out, `${String(i + 1).padStart(2, "0")}-${sc.id}.jpg`); await p.evaluate(x => window.draw(x), t); (await p.evaluate(() => window.audit())).forEach(x => issues.add(`adegan ${sc.id} detik ${t.toFixed(1)}: ${x}`)); await p.screenshot({ path: f, type: "jpeg", quality: 90 }); list.push({ file: f, time: t, scene: sc.id, layout: sc.layout, assets: (sc.shots ?? []).map(x => `${x.product}/${x.footage ?? x.photo}`).join(" ") }); }
    const q = await br.newPage({ viewport: { width: 5 * 296 + 24, height: Math.ceil(list.length / 5) * 590 + 90 } }), esc = x => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    await q.setContent(`<body style="margin:0;padding:12px;font:600 15px/1.35 sans-serif;background:#fff;color:#111"><div style="font-size:20px;padding:6px 4px 14px">${esc(ep.slug)} · Style ${ep.look.style} ${config("styles")[ep.look.style].name} · ${ep.look.palette} · ${tl.total.toFixed(1)} detik${voice ? "" : " (perkiraan)"}${info.report.missing.length ? " · KERANGKA, foto belum lengkap" : ""}</div><div style="display:grid;grid-template-columns:repeat(5,284px);gap:12px">${list.map(x => `<div><img style="width:284px;display:block" src="data:image/jpeg;base64,${fs.readFileSync(x.file).toString("base64")}"><div style="padding-top:5px">${x.time.toFixed(1)}s · ${esc(x.scene)}</div><div style="font-weight:400;font-size:13px">${esc(x.assets)}</div></div>`).join("")}</div>`);
    await q.screenshot({ path: path.join(out, "lembar.jpg"), type: "jpeg", quality: 84, fullPage: true });
    same(d, ep, "images", before); write(path.join(out, "images.json"), { wireframe: info.report.missing.length > 0, manifest: before, sha: shaFile(path.join(out, "lembar.jpg")), issues: [...issues], plates: info.report.plates, frames: list.map(x => ({ ...x, file: path.basename(x.file), time: Number(x.time.toFixed(2)) })) });
    console.log(`${list.length} gambar, ${tl.total.toFixed(1)} detik\n${path.join(out, "lembar.jpg")}`); if (info.report.plates.length) console.log("Alas kontras dipasang di: " + info.report.plates.join(", ")); [...issues].forEach(x => console.log("PERIKSA  " + x)); return issues.size;
  } finally { await br.close(); s.close(); }
}
async function video(d, ep, voice, cache, o) {
  const before = manifest(d, ep, "video"), part = `${o.out}.${process.pid}.tmp.mp4`, tl = timeline(ep, voice), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "multi-")), wavF = path.join(tmp, "a.wav"), n = Math.max(1, Math.min(8, Number(opt("workers", Math.min(4, os.cpus().length)))));
  let br, s; try {
    mix(o.silent ? path.join(tmp, "kosong") : d, ep, tl, wavF, path.join(cache, "sound-" + shaFile(path.join(HOME, "scripts/audio.mjs")).slice(0, 12))); const sv = await serve({ engine: path.join(HOME, "engine"), job: d, cache }); s = sv.s; br = await browser(); const data = pageData(d, ep, voice, cache), pages = await Promise.all(Array.from({ length: n }, () => open(br, sv.url, data, o.scale))), t0 = Date.now(); let done = 0; check(!pages[0].info.report.missing.length, "Foto belum ada: " + pages[0].info.report.missing.join(", "));
    await Promise.all(pages.map(async ({ p }, k) => { for (let i = k; i < tl.frames; i += n) { await p.evaluate(x => window.draw(x), i / FPS); await p.screenshot({ path: path.join(tmp, String(i).padStart(5, "0") + ".jpg"), type: "jpeg", quality: o.jpeg }); if (++done % 200 === 0) console.log(`${done}/${tl.frames} frame, ${((Date.now() - t0) / 1000).toFixed(0)} detik`); } }));
    ff("ffmpeg", ["-y", "-v", "error", "-framerate", String(FPS), "-i", path.join(tmp, "%05d.jpg"), "-i", wavF, "-vf", `scale=${o.w}:${o.h}:flags=lanczos:in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p`, "-c:v", "libx264", "-preset", o.preset, "-crf", String(o.crf), "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", o.ab, "-ar", "48000", "-movflags", "+faststart", "-frames:v", String(tl.frames), "-t", String(tl.total), part]); same(d, ep, "video", before); fs.renameSync(part, o.out);
    return { ...tl, manifest: before };
  } finally { await br?.close(); s?.close(); fs.rmSync(part, { force: true }); fs.rmSync(tmp, { recursive: true, force: true }); }
}
main(import.meta.url, async () => {
  const d = jobDir(), ep = episode(d), cache = path.join(d, ".cache"), vf = path.join(d, "audio/voice.json"), v = fs.existsSync(vf) ? read(vf) : null, voice = v?.complete ? v.lines : null, arg = process.argv[2], kind = ["images", "draft", "video", "final"].filter(has); check(kind.length === 1, "Pilih satu: --images, --draft, --video, atau --final");
  const need = stage => { const r = validate(d, stage, ep); if (r.errors.length) { r.errors.forEach(x => console.error("SALAH  " + x)); throw Error(`Tahap ${stage} belum lolos`); } };
  if (kind[0] === "images") { const w = has("wireframe"); need(w ? "script" : "preview"); check(ep.look?.style, "Style belum diundi. Jalankan scripts/pick-look.mjs"); const bad = await images(d, ep, voice, cache, w), rf = path.join(d, "review.json");
    // Pengguna ikut melihat kalimat yang hanya dinilai reviewer, bukan dibuktikan skrip.
    if (!w && fs.existsSync(rf)) { const L = (read(rf).script?.claims ?? []).filter(c => c.risk > 1), kf = path.join(d, "preview/kalimat.md"); fs.writeFileSync(kf, `# Kalimat yang perlu kamu cek\n\nSkrip tidak bisa membuktikan kalimat ini. Cocokkan dengan pengetahuanmu tentang produknya.\n\n| Kalimat | Dinilai sebagai | Alasan |\n|---|---|---|\n${L.map(c => `| ${c.text} | ${c.kind} | ${c.basis} |`).join("\n")}\n`); console.log(`${kf} (${L.length} kalimat). Kirim bersama lembar gambar.`); } console.log(w ? "Kerangka ini untuk memeriksa susunan, belum bisa disetujui." : `Kirim ke pengguna dan tunggu jawabannya. Setelah disetujui: node scripts/approve.mjs ${arg} images --note "..."`); if (bad) process.exitCode = 1; return; }
  if (kind[0] === "draft") { need("preview"); const out = path.join(d, "preview/draf-gerak.mp4"); fs.mkdirSync(path.dirname(out), { recursive: true }); const tl = await video(d, ep, null, cache, { scale: .5, jpeg: 90, w: 540, h: 960, crf: 23, preset: "veryfast", ab: "96k", out, silent: true }); console.log(`${out} (${tl.total.toFixed(1)} detik, tanpa narator)\nKirim ke pengguna untuk menilai gerakannya.`); return; }
  if (kind[0] === "video") { need("audio"); const out = path.join(d, "preview/video.mp4"), tl = await video(d, ep, voice, cache, { scale: 1 / 3, jpeg: 88, w: 360, h: 640, crf: 26, preset: "veryfast", ab: "96k", out }); write(path.join(d, "preview/video.json"), { manifest: tl.manifest, sha: shaFile(out), seconds: tl.total }); console.log(`${out} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB, ${tl.total.toFixed(1)} detik)\nKirim ke pengguna. Setelah disetujui: node scripts/approve.mjs ${arg} video --note "..."`); return; }
  need("final"); const light = has("light"), out = path.join(d, light ? `${ep.slug}-ringan.mp4` : `${ep.slug}.mp4`), tl = await video(d, ep, voice, cache, { scale: 1, jpeg: 95, w: 1080, h: 1920, crf: light ? 30 : 18, preset: light ? "medium" : "slow", ab: light ? "128k" : "192k", out });
  const q = inspectVideo(out, tl); write(path.join(d, "qc/final.json"), { file: path.basename(out), sha: shaFile(out), manifest: tl.manifest.id, ...q }); q.issues.forEach(x => console.log("PERIKSA  " + x)); console.log(`${out} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB, ${q.seconds.toFixed(1)} detik)${q.issues.length ? "" : ", lolos pemeriksaan teknis"}`); if (q.issues.length) process.exitCode = 1;
});
