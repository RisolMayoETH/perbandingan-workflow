#!/usr/bin/env python3
"""Analisis warna, chroma key, dan pemeriksaan foto produk.

python scripts/photos.py colors job/nama                      Pilih hijau, magenta, atau matte dari foto referensi
python scripts/photos.py key    job/nama [--product ID] [--photo 05]   Potong latar raw/ menjadi photos/
python scripts/photos.py qc     job/nama                      PASS, REVIEW, atau REGENERATE untuk setiap foto

Dikembangkan dari chroma-key-green-shadow.py di my-affiliate-skill: bayangan kontak tetap dijaga,
lubang kecil (kisi kipas, rak berlubang) ikut dibuka, dan setiap produk boleh memakai layar berbeda.
"""
import argparse, hashlib, json, os, sys

try:
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    from scipy import ndimage as nd
except ImportError as e:
    sys.exit(f"GAGAL: {e.name} belum terpasang. Jalankan: python -m pip install -r requirements.txt")

EXT = (".png", ".jpg", ".jpeg", ".webp")
KEYS = {"green": (0, 255, 0), "magenta": (255, 0, 255)}


def load(job):
    with open(os.path.join(job, "episode.json"), encoding="utf-8") as f:
        return json.load(f)


def save(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path + ".tmp", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(path + ".tmp", path)


def dominance(a, key):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return g - np.maximum(r, b) if key == "green" else np.minimum(r, b) - g


def border(a, w=3):
    return np.concatenate([a[:w].reshape(-1, a.shape[2]), a[-w:].reshape(-1, a.shape[2]), a[:, :w].reshape(-1, a.shape[2]), a[:, -w:].reshape(-1, a.shape[2])])


def foreground(a):
    """Perkiraan area produk pada foto referensi: buang warna tepi yang menyambung ke pinggir."""
    e = border(a)
    med = np.median(e, axis=0)
    if np.mean(np.abs(e - med).max(axis=1) < 34) < 0.6:
        h, w = a.shape[:2]
        m = np.zeros((h, w), bool)
        m[h // 6: -h // 6, w // 6: -w // 6] = True
        return m, False
    lab, _ = nd.label(np.abs(a - med).max(axis=2) < 34)
    ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    m = ~np.isin(lab, ids[ids > 0])
    return (m, True) if m.mean() > 0.02 else (np.ones(a.shape[:2], bool), False)


def hexa(c):
    return "#%02X%02X%02X" % tuple(int(round(float(v))) for v in c)


def screen_for(images):
    """Layar yang paling aman, dari bagian produk yang warnanya mirip hijau atau magenta."""
    share = {"green": 0.0, "magenta": 0.0}
    edge, sure = [], True
    for im in images:
        a = np.asarray(im.convert("RGB").resize((256, 256))).astype(np.float32)
        m, ok = foreground(a)
        sure &= ok
        for k in share:
            share[k] = max(share[k], float((dominance(a, k)[m] > 38).mean()))
        rim = m & ~nd.binary_erosion(m, iterations=6)
        edge.append(np.median(a[rim if rim.sum() > 50 else m], axis=0))
    LIMIT = 0.01
    key = "green" if share["green"] <= LIMIT else "magenta" if share["magenta"] <= LIMIT else "matte"
    return key, share, hexa(np.median(edge, axis=0)), sure


def cmd_colors(job, args):
    ep = load(job)
    for p in ep["products"]:
        files = [os.path.join(job, r) for r in p.get("refs", []) if os.path.exists(os.path.join(job, r))][:6]
        if not files:
            print(f"{p['id']}: belum ada foto referensi, layar tetap {p['chroma']['key']}")
            continue
        key, share, color, sure = screen_for([Image.open(f) for f in files[: args.refs]])
        p["chroma"] = {"key": key, "reason": f"Bagian mirip hijau {share['green']:.1%}, mirip magenta {share['magenta']:.1%}" + ("" if sure else ". Latar foto ramai, periksa manual"), "conflict": {k: round(v, 4) for k, v in share.items()}}
        p["color"] = color
        print(f"{p['id']}: layar {key.upper()}, warna tepi {color}. {p['chroma']['reason']}")
    save(os.path.join(job, "episode.json"), ep)


def flatness(a):
    """Selisih warna antar sisi layar. Nol berarti rata."""
    s = max(4, min(a.shape[:2]) // 40)
    parts = [a[:s, :s], a[:s, -s:], a[-s:, :s], a[-s:, -s:], a[:s, a.shape[1] // 2 - s: a.shape[1] // 2 + s]]
    med = np.array([np.median(x.reshape(-1, 3), axis=0) for x in parts])
    return float((med.max(axis=0) - med.min(axis=0)).max())


def key_image(im, key, matte=None):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    if key == "matte":
        if matte is None:
            raise ValueError("butuh matte abu-abu di matte/")
        m = matte.convert("L")
        if m.size != im.size:
            raise ValueError(f"ukuran matte {m.size} berbeda dari foto {im.size}")
        if m.getextrema()[1] < 200 or m.getextrema()[0] > 60:
            raise ValueError("matte harus berisi hitam dan putih")
        return Image.fromarray(np.dstack([a.astype(np.uint8), np.asarray(m)]))
    col = np.median(border(a), axis=0)
    dk = float(col[1] - max(col[0], col[2]) if key == "green" else min(col[0], col[2]) - col[1])
    if dk < 60 or np.mean(np.abs(border(a) - col).max(axis=1) < 45) < 0.8:
        raise ValueError(f"tepi foto bukan layar {key} yang rata (terbaca {hexa(np.clip(col, 0, 255))})")
    d = dominance(a, key)
    ratio = np.clip(d / dk, 0, 1.2)
    # Kisi dan lubang kecil ikut terbuka asalkan punya inti warna layar yang kuat.
    # Bagian produk yang hanya sedikit kehijauan tidak punya inti itu, jadi tetap utuh.
    lab, n = nd.label(ratio > 0.12)
    keep = np.zeros(n + 1, bool)
    if n:
        ids = np.arange(1, n + 1)
        core = nd.sum(ratio > 0.62, lab, ids)
        keep[1:] = core >= 3
        edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        keep[edge] = True
        keep[0] = False
    zone = keep[lab]
    alpha = np.where(zone, np.clip((0.93 - ratio) / 0.93, 0, 1), 1.0)
    alpha[alpha < 0.02] = 0
    if not (alpha > 0.9).any():
        raise ValueError("produk ikut terhapus seluruhnya, ganti warna layar atau pakai matte")
    rgb = a.copy()
    semi = (alpha > 0) & (alpha < 0.995)
    s = alpha[semi][:, None]
    rgb[semi] = np.clip((a[semi] - (1 - s) * col) / np.maximum(s, 0.02), 0, 255)
    # Buang pantulan warna layar di pita tepi, tanpa menyentuh bagian dalam.
    band = nd.binary_dilation(alpha < 0.5, iterations=max(4, min(a.shape[:2]) // 220)) & (alpha > 0)
    if key == "green":
        rgb[..., 1][band] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) + 4)[band]
    else:
        over = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 4)
        for c in (0, 2):
            rgb[..., c][band] -= over[band]
    # Warna di balik piksel transparan mengikuti produk, supaya tidak muncul garis saat diperkecil.
    solid = alpha > 0.6
    if solid.any():
        near = nd.binary_dilation(alpha > 0, iterations=4) & (alpha < 0.05)
        idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        rgb[near] = rgb[idx[0][near], idx[1][near]]
    al = Image.fromarray((alpha * 255).round().astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    al = np.where(alpha >= 1, np.maximum(np.asarray(al), (nd.binary_erosion(alpha >= 1, iterations=2) * 255).astype(np.uint8)), np.asarray(al))
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255).round().astype(np.uint8), al.astype(np.uint8)]))


def find(folder, stem):
    return next((os.path.join(folder, stem + e) for e in EXT if os.path.exists(os.path.join(folder, stem + e))), None)


def cmd_key(job, args):
    ep, bad, done = load(job), 0, 0
    for p in ep["products"]:
        if args.product and p["id"] != args.product:
            continue
        for x in p.get("photos", []):
            if args.photo and x["id"] != args.photo:
                continue
            stem = os.path.splitext(os.path.basename(x["file"]))[0]
            raw = find(os.path.join(job, "raw", p["id"]), stem)
            if not raw:
                continue
            f = safe(job, x["file"])
            key, m = p["chroma"]["key"], find(os.path.join(job, "matte", p["id"]), stem)
            try:
                out = key_image(Image.open(raw), "matte" if m else key, Image.open(m) if m else None)
            except ValueError as e:
                bad += 1
                print(f"GAGAL {p['id']} {stem}: {e}")
                continue
            os.makedirs(os.path.dirname(f), exist_ok=True)
            out.save(f, optimize=True)
            done += 1
            print(f"{p['id']} {stem}: {'matte' if m else key}")
    print(f"{done} foto dipotong, {bad} gagal. Lanjutkan: python scripts/photos.py qc {job}")
    return 1 if bad else 0


def inspect(path, raw, key, pieces, native=False):
    """Kembalikan (issues berat, issues ringan, data)."""
    hard, soft = [], []
    im = Image.open(path)
    if im.mode != "RGBA":
        return ["bukan PNG transparan"], [], {}
    a = np.asarray(im).astype(np.int16)
    al, rgb, (h, w) = a[..., 3], a[..., :3], a.shape[:2]
    vis = al > 128
    if vis.mean() < 0.01:
        return ["produk kosong"], [], {}
    if al.min() > 15:
        return ["latar belum transparan"], [], {}
    ys, xs = np.where(vis)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    if min(h, w) < 600:
        hard.append(f"resolusi terlalu kecil ({w}x{h})")
    elif min(h, w) < 1000:
        soft.append(f"resolusi {w}x{h}, sebaiknya minimal 1080 lebar")
    if abs(w / h - 0.75) > 0.03:
        soft.append("rasio bukan 3:4")
    m = min(x0 / w, y0 / h, 1 - x1 / w, 1 - y1 / h)
    if m < 0.004:
        hard.append("produk terpotong tepi foto")
    elif m < 0.06:
        soft.append("margin sempit")
    if key in KEYS:
        d = dominance(a.astype(np.float32), key)
        rim = vis & ~nd.binary_erosion(vis, iterations=5)
        spill = float((d[rim] > 30).mean()) if rim.any() else 0
        left = float((vis & (d > 90)).sum() / vis.sum())
        if spill > 0.06 or left > 0.02:
            hard.append(f"sisa warna {key} terlihat di {max(spill, left):.1%} tepi atau permukaan")
        elif spill > 0.012 or left > 0.002:
            soft.append(f"sedikit sisa warna {key} ({max(spill, left):.1%})")
    # Bagian dalam yang setengah tembus menandakan produk ikut terhapus.
    fill = nd.binary_fill_holes(nd.binary_closing(vis, iterations=3))
    inner = nd.binary_erosion(fill, iterations=max(4, min(h, w) // 150))
    part = nd.binary_opening((al > 25) & (al < 200) & inner, iterations=2)
    part[int(y1 - (y1 - y0) * 0.06):] = False
    lost = float(part.sum() / max(1, inner.sum()))
    if lost > 0.12:
        hard.append(f"{lost:.0%} badan produk ikut tembus pandang")
    elif lost > 0.025:
        soft.append(f"{lost:.0%} badan produk setengah tembus, periksa kaca atau bagian yang terhapus")
    # Pantulan layar pada produk gelap tidak terlihat dari selisih besar, jadi dihitung relatif terhadap kecerahannya.
    if key == "green" and not native:
        c = rgb.astype(np.float32)
        cast = vis & (c[..., 1] > np.maximum(c[..., 0], c[..., 2]) * 1.12 + 5)
        if cast.sum() > vis.sum() * 0.004:
            soft.append(f"rona hijau di {cast.sum() / vis.sum():.1%} produk, jalankan photos.py clean")
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722])
    # Bayangan: gelap dan setengah tembus. Bercak: gelap dan pekat menempel di bawah produk.
    sh = (al > 10) & (al < 190) & (lum < 70)
    shadow = bool(sh.sum() > vis.sum() * 0.004)
    low = np.zeros_like(vis)
    low[int(y1 - (y1 - y0) * 0.05):] = True
    blot = low & (al > 190) & (lum < 14)
    body = ~low & (al > 200)
    if blot.sum() > low[vis].sum() * 0.3 and (lum[body] < 14).mean() < 0.08:
        soft.append("ada area hitam pekat di bawah produk")
    rim2 = vis & ~nd.binary_erosion(vis, iterations=3)
    ins = nd.binary_erosion(vis, iterations=9) & ~nd.binary_erosion(vis, iterations=14)
    if ins.any() and lum[ins].mean() > 90 and np.percentile(lum[rim2], 75) < 38:
        soft.append("ada garis hitam mengelilingi produk")
    lab, n = nd.label(nd.binary_dilation(vis, iterations=3))
    if n > 1:
        size = np.sort(nd.sum(vis, lab, range(1, n + 1)))[::-1]
        big = int((size > size[0] * 0.12).sum())
        if big > pieces:
            soft.append(f"terbaca {big} benda terpisah, seharusnya {pieces}")
    if raw:
        f = flatness(np.asarray(Image.open(raw).convert("RGB")).astype(np.float32))
        if key != "matte" and f > 60:
            hard.append(f"layar tidak rata (selisih {f:.0f})")
        elif key != "matte" and f > 24:
            soft.append(f"layar sedikit bergradasi (selisih {f:.0f})")
    edge = np.median(rgb[vis & ~nd.binary_erosion(vis, iterations=max(6, min(h, w) // 110))], axis=0)
    g = Image.new("RGB", im.size, (128, 128, 128))
    g.paste(im, (0, 0), im)
    t = np.asarray(g.crop((int(x0), int(y0), int(x1), int(y1))).convert("L").resize((17, 16))).astype(np.int16)
    return hard, soft, {"bbox": [round(float(v), 4) for v in (x0 / w, y0 / h, (x1 - x0) / w, (y1 - y0) / h)], "ratio": round(float((x1 - x0) / (y1 - y0)), 3), "edgeColor": hexa(edge), "shadow": shadow, "_hash": (t[:, 1:] > t[:, :-1]).flatten()}


def safe(job, rel):
    """Berkas foto harus tetap di dalam folder kerja."""
    f = os.path.abspath(os.path.join(job, rel))
    if not f.startswith(os.path.abspath(job) + os.sep):
        raise SystemExit(f"GAGAL: {rel} berada di luar folder kerja")
    return f


def cmd_clean(job, args):
    """Netralkan rona hijau sisa layar. Hanya untuk produk yang memang tidak punya warna hijau."""
    n = 0
    for p in load(job)["products"]:
        if args.product and p["id"] != args.product or p["chroma"]["key"] != "green":
            continue
        for x in p.get("photos", []):
            f = safe(job, x["file"])
            if args.photo and x["id"] != args.photo or not os.path.exists(f):
                continue
            a = np.asarray(Image.open(f).convert("RGBA")).copy()
            top = np.maximum(a[..., 0], a[..., 2])
            hit = (a[..., 1] > top) & (a[..., 3] > 0)
            a[..., 1] = np.where(hit, top, a[..., 1])
            Image.fromarray(a).save(f, optimize=True)
            n += 1
            print(f"{p['id']} {x['id']}: {int(hit.sum())} piksel dinetralkan")
    print(f"{n} foto dibersihkan. Lihat hasilnya, lalu jalankan lagi photos.py qc {job}")
    return 0


def cmd_qc(job, args):
    ep = load(job)
    out = {}
    for p in ep["products"]:
        seen, tiles = [], []
        for x in p.get("photos", []):
            f = safe(job, x["file"])
            if not os.path.exists(f):
                continue
            stem = os.path.splitext(os.path.basename(x["file"]))[0]
            key = "matte" if find(os.path.join(job, "matte", p["id"]), stem) else p["chroma"]["key"]
            hard, soft, data = inspect(f, find(os.path.join(job, "raw", p["id"]), stem), key, int(p.get("pieces", 1)), (p["chroma"].get("conflict") or {}).get("green", 1) > 0.01)
            hs = data.pop("_hash", None)
            if hs is not None:
                for other, oh, ob in seen:
                    if int((hs != oh).sum()) <= 14 and abs(ob - data["ratio"]) < 0.06:
                        soft.append(f"hampir sama dengan foto {other}")
                seen.append((x["id"], hs, data["ratio"]))
            status = "REGENERATE" if hard else "REVIEW" if soft else "PASS"
            with open(f, "rb") as fh:
                digest = hashlib.sha256(fh.read()).hexdigest()
            out[x["file"]] = {"product": p["id"], "photo": x["id"], "status": status, "issues": hard + soft, "sha": digest, **data}
            print(f"{status:<10} {p['id']} {stem}" + (": " + "; ".join(hard + soft) if hard or soft else ""))
            tiles.append((f, x["id"], status))
        if tiles:
            sheet = Image.new("RGB", (len(tiles) * 250, 700), "#FFFFFF")
            pen = ImageDraw.Draw(sheet)
            for i, (f, pid, st) in enumerate(tiles):
                im = Image.open(f).convert("RGBA")
                im.thumbnail((240, 320))
                for j, c in enumerate(("#F4F1EA", "#23262E")):
                    pen.rectangle((i * 250, j * 330, i * 250 + 245, j * 330 + 325), fill=c)
                    sheet.paste(im, (i * 250 + (245 - im.width) // 2, j * 330 + (325 - im.height) // 2), im)
                pen.text((i * 250 + 8, 672), f"{pid}  {st}", fill="#111111")
            os.makedirs(os.path.join(job, "qc"), exist_ok=True)
            sheet.save(os.path.join(job, "qc", p["id"] + ".jpg"), quality=88)
    save(os.path.join(job, "qc", "photos.json"), out)
    n = {s: sum(v["status"] == s for v in out.values()) for s in ("PASS", "REVIEW", "REGENERATE")}
    print(f"PASS {n['PASS']}, REVIEW {n['REVIEW']}, REGENERATE {n['REGENERATE']}. Lembar pemeriksaan ada di qc/. Buat ulang hanya foto berstatus REGENERATE.")
    return 1 if n["REGENERATE"] else 0


if __name__ == "__main__":
    q = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    q.add_argument("command", choices=["colors", "key", "clean", "qc"])
    q.add_argument("job")
    q.add_argument("--product")
    q.add_argument("--photo")
    q.add_argument("--refs", type=int, default=3, help="jumlah foto referensi yang dianalisis")
    n = q.parse_args()
    if not os.path.exists(os.path.join(n.job, "episode.json")):
        sys.exit("GAGAL: episode.json tidak ada di " + n.job)
    sys.exit({"colors": cmd_colors, "key": cmd_key, "clean": cmd_clean, "qc": cmd_qc}[n.command](n.job, n) or 0)
