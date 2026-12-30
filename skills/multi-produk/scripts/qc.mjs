#!/usr/bin/env node
// node scripts/qc.mjs video.mp4    Pemeriksaan teknis hasil akhir.
import { spawnSync } from "node:child_process";
import { check, ff, main } from "./lib.mjs";
export function inspectVideo(file, tl) {
  const p = JSON.parse(ff("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file])), v = p.streams.find(s => s.codec_type === "video"), a = p.streams.find(s => s.codec_type === "audio"), issues = [], bad = (x, m) => { if (!x) issues.push(m); }, sec = Number(p.format.duration);
  bad(v?.codec_name === "h264" && v.pix_fmt === "yuv420p", "video bukan H.264 yuv420p"); bad(v?.width === 1080 && v.height === 1920, `ukuran ${v?.width}x${v?.height}, seharusnya 1080x1920`); bad(v?.avg_frame_rate === "30/1", "bukan 30 fps"); bad(v?.color_space === "bt709" && v.color_range === "tv", "tanda warna bukan BT.709"); bad(a?.codec_name === "aac", "audio bukan AAC");
  if (tl) { bad(Math.abs(sec - tl.total) < .12, `durasi ${sec.toFixed(2)} detik, rencana ${tl.total.toFixed(2)}`); bad(Number(v?.nb_frames) === tl.frames, `jumlah frame ${v?.nb_frames}, rencana ${tl.frames}`); }
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vf", "blackdetect=d=0.15:pix_th=0.06,freezedetect=n=-62dB:d=2", "-af", "ebur128=peak=true,silencedetect=n=-45dB:d=1.2", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 27 }).stderr, tail = r.slice(r.lastIndexOf("Summary:")), loud = Number(tail.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]), peak = Number(tail.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  bad(loud > -17 && loud < -12, `kenyaringan ${loud} LUFS, sasaran sekitar -14`); bad(peak <= -.5, `puncak audio ${peak} dBFS, hampir pecah`); bad(!/black_start/.test(r), "ada layar hitam"); bad(!/freeze_start/.test(r), "gambar diam lebih dari 2 detik"); bad(!/silence_start: (?!0\b)/.test(r), "ada hening lebih dari 1,2 detik");
  return { seconds: sec, loudness: loud, peak, issues };
}
main(import.meta.url, () => { check(process.argv[2], "Sebutkan berkas video"); const q = inspectVideo(process.argv[2]); console.log(`${q.seconds.toFixed(1)} detik, ${q.loudness} LUFS, puncak ${q.peak} dBFS`); q.issues.forEach(x => console.log("PERIKSA  " + x)); if (q.issues.length) process.exitCode = 1; else console.log("LOLOS pemeriksaan teknis"); });
