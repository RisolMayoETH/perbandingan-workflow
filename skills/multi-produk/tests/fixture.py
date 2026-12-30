"""Bentuk uji teknis untuk memeriksa pemotongan dan render. Bukan contoh foto produk."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

job = sys.argv[1]
ep = json.load(open(os.path.join(job, "episode.json"), encoding="utf-8"))
SIZE = (1080, 1440)
for n, p in enumerate(ep["products"]):
    bg = (255, 0, 255) if p["chroma"]["key"] == "magenta" else (0, 255, 0)
    fg = [(70, 74, 82), (205, 208, 212), (120, 92, 70), (84, 130, 96)][n]
    os.makedirs(os.path.join(job, "raw", p["id"]), exist_ok=True)
    for k, x in enumerate(p["photos"]):
        sh = Image.new("L", SIZE, 0)
        ImageDraw.Draw(sh).ellipse((250, 1110, 830, 1190), fill=110)
        im = Image.composite(Image.new("RGB", SIZE, (0, 0, 0)), Image.new("RGB", SIZE, bg), sh.filter(ImageFilter.GaussianBlur(14)))
        d = ImageDraw.Draw(im)
        w = 150 + 26 * k
        d.rounded_rectangle((540 - w, 330 + 22 * k, 540 + w, 1150), 60, fill=fg)
        d.rectangle((540 - w + 40, 1080 - 70 * k, 540 + w - 40, 1110 - 70 * k), fill=tuple(int(c * 0.6) for c in fg))
        d.ellipse((480 + 9 * k, 520, 560 + 9 * k, 600), fill=bg)
        im.save(os.path.join(job, "raw", p["id"], os.path.splitext(os.path.basename(x["file"]))[0] + ".png"))
