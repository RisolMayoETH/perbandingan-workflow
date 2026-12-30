#!/usr/bin/env node
// node scripts/render.mjs job/nama                  -> pratinjau: satu gambar per baris + lembar.jpg
// node scripts/render.mjs job/nama --final --disetujui  -> video.mp4
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { ada, baca, durasi, ff, folderKerja, opsi, paletSemua, pastikan, RUMAH, suaraJob, tulis, utama } from "./umum.mjs";
import { periksa } from "./cek.mjs";
import { bunyi, FPS, susun } from "../mesin/waktu.js";
import { buatEfek } from "./efek.mjs";

const TIPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };
function layani(job) {
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, "http://x").pathname), [akar, rel] = u.startsWith("/job/") ? [job, u.slice(5)] : [path.join(RUMAH, "mesin"), u.slice(1)];
    const f = path.resolve(akar, rel);
    if (path.relative(akar, f).startsWith("..") || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end();
    r.writeHead(200, { "content-type": TIPE[path.extname(f).toLowerCase()] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  return new Promise(ok => s.listen(0, "127.0.0.1", () => ok({ s, url: "http://127.0.0.1:" + s.address().port })));
}
async function peramban() {
  let pw; try { pw = await import("playwright-core"); } catch { throw Error("playwright-core belum terpasang. Jalankan: npm install"); }
  const chromium = pw.chromium ?? pw.default.chromium, jalur = process.env.CHROME_BIN;
  for (const o of jalur ? [{ executablePath: jalur }] : [{ channel: "chrome" }, { channel: "msedge" }, {}])
    try { return await chromium.launch(o); } catch (e) { if (jalur) throw e; }
  throw Error("Chrome tidak ditemukan. Pasang Google Chrome atau isi CHROME_BIN.");
}
async function halaman(br, url, data) {
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }), salah = [];
  p.on("pageerror", e => salah.push(e.message));
  await p.goto(url + "/index.html"); await p.waitForFunction(() => window.mesinSiap);
  const info = await p.evaluate(d => window.siapkan(d), data);
  pastikan(!salah.length, salah.join("; "));
  return { p, info };
}
const sidik = ep => createHash("sha256").update(JSON.stringify(ep)).digest("hex").slice(0, 16);

export async function campur(job, ep, wk, keluar) {
  const efek = path.join(job, "audio/efek"); buatEfek(efek);
  const musik = ["mp3", "wav", "m4a"].map(x => path.join(job, "audio/musik." + x)).find(f => fs.existsSync(f)) ?? path.join(efek, "musik.wav");
  const arg = ["-y", "-v", "error"], f = [], vo = [], sfx = []; let n = 0;
  for (const b of wk.baris) {
    const s = path.join(job, "audio", b.id + ".mp3"); if (!fs.existsSync(s)) continue;
    arg.push("-i", s); f.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(b.mulai * 1000)}:all=1[v${n}]`); vo.push(`[v${n}]`); n++;
  }
  const KERAS = { jatuh: .5, geser: .22, tik: .22, bobot: .75, cling: .32 };
  for (const e of bunyi(ep, wk)) { arg.push("-i", path.join(efek, e.nama + ".wav")); f.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${KERAS[e.nama]},adelay=${Math.round(e.t * 1000)}:all=1[s${n}]`); sfx.push(`[s${n}]`); n++; }
  arg.push("-stream_loop", "-1", "-i", musik);
  f.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.34,atrim=0:${wk.total},afade=t=out:st=${wk.total - .9}:d=0.9[m]`);
  f.push(`${sfx.join("")}amix=inputs=${sfx.length}:normalize=0[sfx]`);
  if (vo.length) f.push(`${vo.join("")}amix=inputs=${vo.length}:normalize=0,apad=whole_dur=${wk.total},asplit[vo][kunci]`, "[m][kunci]sidechaincompress=threshold=0.03:ratio=7:attack=15:release=260[md]", "[vo][sfx][md]amix=inputs=3:normalize=0[x]");
  else f.push("[sfx][m]amix=inputs=2:normalize=0[x]");
  f.push(`[x]loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,atrim=0:${wk.total}[out]`);
  ff("ffmpeg", [...arg, "-filter_complex", f.join(";"), "-map", "[out]", "-t", String(wk.total), "-c:a", "pcm_s16le", keluar]);
}

const jalan = async () => {
  const job = folderKerja(), ep = baca(path.join(job, "episode.json")), final = ada("final"), suara = suaraJob(job);
  const r = periksa(job, ep, { final });
  if (r.salah.length) { console.error(r.salah.map(x => "- " + x).join("\n")); throw Error("Perbaiki dulu. Lihat: node scripts/cek.mjs " + process.argv[2]); }
  const cap = path.join(job, "pratinjau/sidik.txt");
  if (final) {
    pastikan(ada("disetujui"), "Kirim pratinjau ke pengguna dulu. Setelah disetujui, tambahkan --disetujui.");
    pastikan(fs.existsSync(cap) && fs.readFileSync(cap, "utf8") === sidik(ep), "episode.json berubah sejak pratinjau terakhir. Buat dan kirim pratinjau baru dulu.");
    pastikan(suara || ada("tanpa-suara"), "Suara belum dibuat. Jalankan: node scripts/suara.mjs " + process.argv[2]);
  }
  const wk = susun(ep, suara ?? {}), data = { episode: ep, suara, palet: paletSemua()[ep.palet], akar: "/job/" };
  const { s, url } = await layani(job), br = await peramban();
  try {
    if (!final) {
      const out = path.join(job, "pratinjau"); fs.mkdirSync(out, { recursive: true });
      for (const f of fs.readdirSync(out)) if (/^\d\d-.*\.jpg$|^lembar\.jpg$/.test(f)) fs.unlinkSync(path.join(out, f));
      const { p, info } = await halaman(br, url, data);
      let i = 0; const daftar = [];
      for (const b of info.baris) {
        const t = b.jenis === "hook" ? b.mulai + 1.1 : Math.min(b.mulai + (b.jenis === "hasil" ? 1.5 : 1.3), b.akhir - .05), f = path.join(out, String(++i).padStart(2, "0") + `-${b.id}.jpg`);
        await p.evaluate(x => window.gambar(x), t); await p.screenshot({ path: f, type: "jpeg", quality: 90 }); daftar.push(f);
      }
      const kol = 5, br2 = Math.ceil(daftar.length / kol);
      ff("ffmpeg", ["-y", "-v", "error", ...daftar.flatMap(f => ["-i", f]), "-filter_complex", daftar.map((_, k) => `[${k}]scale=360:640[p${k}]`).join(";") + ";" + daftar.map((_, k) => `[p${k}]`).join("") + `xstack=inputs=${daftar.length}:fill=white:layout=${daftar.map((_, k) => `${(k % kol) * 372}_${Math.floor(k / kol) * 652}`).join("|")}`, "-frames:v", "1", "-q:v", "3", path.join(out, "lembar.jpg")]);
      fs.writeFileSync(cap, sidik(ep));
      console.log(`Pratinjau: ${daftar.length} gambar, durasi ${wk.total.toFixed(1)} detik${suara ? "" : " (perkiraan, suara belum ada)"}\n${path.join(out, "lembar.jpg")}\nKirim ke pengguna dan tunggu persetujuan.`);
      return;
    }
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "timbang-")), n = Math.max(1, Math.min(8, Number(opsi("paralel", Math.min(4, os.cpus().length)))));
    const awal = Date.now(); let jadi = 0;
    const wav = path.join(tmp, "suara.wav"), video = path.join(job, "video.mp4");
    try {
    await campur(job, ep, wk, wav);
    const kelompok = await Promise.all(Array.from({ length: n }, () => halaman(br, url, data)));
    await Promise.all(kelompok.map(async ({ p }, k) => {
      for (let i = k; i < wk.frame; i += n) {
        await p.evaluate(x => window.gambar(x), i / FPS);
        await p.screenshot({ path: path.join(tmp, String(i).padStart(5, "0") + ".jpg"), type: "jpeg", quality: 95 });
        if (++jadi % 150 === 0) console.log(`${jadi}/${wk.frame} frame, ${((Date.now() - awal) / 1000).toFixed(0)} detik`);
      }
    }));
    ff("ffmpeg", ["-y", "-v", "error", "-framerate", String(FPS), "-i", path.join(tmp, "%05d.jpg"), "-i", wav, "-vf", "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", String(wk.total), video]);
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    tulis(path.join(job, "laporan.json"), { slug: ep.slug, palet: ep.palet, durasi: durasi(video), rencana: wk.total, frame: wk.frame, suara: !!suara });
    pastikan(Math.abs(durasi(video) - wk.total) < .2, "Durasi video tidak sesuai rencana");
    console.log("Selesai: " + video + ` (${durasi(video).toFixed(1)} detik)`);
  } finally { await br.close(); s.close(); }
};
if (process.argv[1]?.endsWith("render.mjs")) utama(jalan);
