// Memeriksa kalimat terhadap bukti terstruktur: angka, satuan, bahan, dan klaim.
const WORD = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, seratus: 100, seribu: 1000 };
const SCALE = { puluh: 10, ratus: 100, ribu: 1000, juta: 1e6 };
const UNIT = Object.entries({
  cm: "cm sentimeter senti", mm: "mm milimeter mili", m: "m meter", inci: "inci inch", kg: "kg kilogram kilo", g: "g gr gram", ml: "ml mililiter cc", l: "l liter ltr",
  w: "w watt", v: "v volt", mah: "mah", hz: "hz hertz", rpm: "rpm", db: "db desibel", "°": "° derajat", "%": "% persen", jam: "jam", menit: "menit", detik: "detik", hari: "hari", bulan: "bulan", tahun: "tahun",
  rupiah: "rupiah rb", kali: "kali x lipat",
}).reduce((o, [k, v]) => { v.split(" ").forEach(a => o[a] = k); return o; }, {});
export const unit = u => { const x = String(u ?? "").toLowerCase().replace(/\.$/, "").trim(); return UNIT[x] ?? x.replace(/nya$/, ""); };
export const knownUnit = u => Object.hasOwn(UNIT, String(u).toLowerCase());
const FILLER = new Set(["pilihan", "macam", "jenis", "buah", "pcs", "tingkat", "mode", "bagian"]);
const FUNCTION = new Set("yang ini itu tapi tetapi dan atau jadi buat untuk aja saja doang ya nih loh lho deh dong kok sih di ke dari dengan pada bisa punya ada karena kalau kalo lalu terus dulu juga lagi sama lawan belum bukan nggak gak tidak apakah".split(" "));
const COUNTABLE = new Set("produk pilihan model varian jenis barang tipe opsi keduanya duanya semuanya".split(" "));
export const clean = t => String(t ?? "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const sentences = t => clean(t).split(/(?<=[.!?…])\s+|\n+/).filter(Boolean);

// Nama produk boleh memuat angka ("3 in 1", "Rak 4 susun") tanpa dianggap klaim terpisah.
export function stripNames(text, products) {
  const names = products.flatMap(p => [p.fullName, p.name, ...(p.aliases ?? [])]).filter(Boolean).sort((a, b) => b.length - a.length);
  const inner = names.flatMap(n => n.match(/\d+\s+in\s+\d+/gi) ?? []);
  return [...names, ...inner].reduce((t, n) => t.replace(new RegExp("(?<![\\p{L}\\p{N}])" + esc(n) + "(?![\\p{L}\\p{N}])", "giu"), " · "), clean(text));
}
export function numbers(text) {
  const tok = [...clean(text).toLowerCase().matchAll(/\d+(?:[.,]\d+)*|[a-zà-ÿ]+(?:-[a-zà-ÿ]+)*|[%°]|[.,!?;:–—·-]/g)].map(m => m[0]), out = [];
  const isNum = t => /^\d/.test(t ?? ""), val = t => /^\d{1,3}(\.\d{3})+$/.test(t) ? Number(t.replaceAll(".", "")) : Number(t.replace(",", "."));
  for (let i = 0; i < tok.length; i++) {
    let v, j = i, word = false;
    if (isNum(tok[i])) { v = val(tok[i]); j = i + 1; while (SCALE[tok[j]]) v *= SCALE[tok[j++]]; if (tok[j] === "rb") { v *= 1000; j++; } }
    else if (tok[i] === "setengah") { v = .5; j = i + 1; }
    else if (Object.hasOwn(WORD, tok[i])) {
      word = true; let total = 0, cur = 0; j = i;
      for (; j < tok.length; j++) {
        const t = tok[j];
        if (Object.hasOwn(WORD, t)) { if (cur && cur < 10 && WORD[t] < 10) break; cur += WORD[t]; }
        else if (t === "belas") cur += 10; else if (t === "puluh") cur *= 10; else if (t === "ratus") cur *= 100;
        else if (t === "ribu" || t === "juta") { total += (cur || 1) * SCALE[t]; cur = 0; } else break;
      }
      v = total + cur;
    } else continue;
    // Rentang seperti "60 sampai 90 cm" memakai satuan di belakangnya.
    let k = j; if (/^(sampai|hingga|–|—|-|ke)$/.test(tok[k] ?? "") && (isNum(tok[k + 1]) || Object.hasOwn(WORD, tok[k + 1] ?? ""))) { k++; while (isNum(tok[k]) || Object.hasOwn(WORD, tok[k] ?? "") || SCALE[tok[k]] || tok[k] === "belas") k++; }
    let next = tok[k]; if (FILLER.has(next) && tok[k + 1] && !FUNCTION.has(tok[k + 1]) && /^[a-z]/.test(tok[k + 1])) next = tok[k + 1];
    const has = next && /^[a-zà-ÿ%°]/.test(next) && !FUNCTION.has(next);
    out.push({ value: v, unit: has ? unit(next) : null, raw: tok.slice(i, k + (has ? 1 : 0)).join(" "), next: has ? next : null, word, prev: tok[i - 1] ?? null });
    i = Math.max(i, j - 1);
  }
  return out.filter(n => !(n.word && n.value === 1 && !knownUnit(n.next ?? "")) && !(n.next === null && n.word && n.value === 1));
}
// Kelas klaim. Setiap kelas butuh bukti dengan atribut yang cocok (nama Inggris atau Indonesia).
const N = "(?:tidak|nggak|gak|ga|enggak|tak|bukan)";
export const CLASSES = {
  airflow: [/angin|airflow|embus/, `kencang|kenceng|sejuk|adem|semilir|angin(?:nya)? (?:\\w+ )?(?:kuat|deras|besar|merata|nendang)|embusan(?:nya)? (?:deras|kuat)|nendang|keringat|kayak (?:pakai |pake )?ac|(?:kamar|ruangan|udara|langsung)(?: \\w+)? dingin`],
  noise: [/noise|suara|bising|kebisingan/, `senyap|hening|silent|berisik|bising|${N} bersuara|kedengeran|kedengaran|terdengar|suara(?:nya)? (?:halus|pelan|kecil|lembut)|ganggu tidur|kebangun|tetap tenang`],
  durability: [/durab|awet|ketahanan|umur/, `awet|tahan lama|kokoh|kuat|ringkih|rusak|karatan|anti karat|tahan karat|tahan banting|bandel|rewel|ngadat|bertahun-tahun|jangka panjang|umur(?:nya)? panjang|patah|jebol|sobek|goyah|belum pernah masalah`],
  comfort: [/comfort|nyaman|empuk/, "nyaman|betah|empuk|lembut|pegal|pegel|lecet|capek|capai|di atas awan|enak dipakai"],
  safety: [/safe|aman|slip|licin/, "aman(?!kan)|anti ?slip|anti ?selip|licin|kepeleset|terpeleset|copet|maling|bebas main"],
  efficiency: [/power|daya|watt|listrik|energi/, "hemat|irit|boros|tagihan|token listrik|low watt|daya(?:nya)? (?:kecil|rendah)|watt(?:nya)? (?:kecil|rendah)"],
  speed: [/speed|kecepatan|waktu/, "cepat kering|cepat panas|cepat dingin|ngebut"],
  waterproof: [/water|air|waterproof/, `anti air|tahan air|waterproof|kehujanan|hujan|tetap kering|air ${N}|tembus|kamar mandi|kena air|dicuci`],
  weight: [/weight|berat|bobot/, "ringan|enteng|berat"],
  capacity: [/capacity|kapasitas|muat|volume/, "muat(?:nya)?|lega|lapang|masuk semua|cukup buat semua"],
  load: [/load|beban|max_weight/, "beban(?:nya)?|nahan|menahan|menopang|sanggup|galon"],
  cleaning: [/clean|bersih/, "mudah dibersihkan|gampang dibersihkan|tinggal dilap|anti noda"],
  stability: [/stab/, "stabil|goyang|oleng"],
  brightness: [/bright|lumen|terang|cahaya/, "terang|menerangi|redup|silau"],
  warranty: [/warranty|garansi/, "garansi|bergaransi|diganti baru"],
  authenticity: [/authentic|asli|official|resmi/, "original|ori|asli(?:nya)?|kw|resmi"],
  certification: [/certif|sertif|sni|bpom|standar/, "sni|bpom|lolos uji|bersertifikat|sertifikat|food grade|halal"],
  popularity: [/sold|terjual|rating|review/, "laris|best ?seller|viral|terjual|rating(?:nya)?|(?:ribuan|ratusan|banyak) (?:orang|yang) (?:sudah |udah )?(?:beli|pakai|suka)|bintang (?:lima|5)|banyak orang|favorit"],
  price: [/price|harga/, "murah|semurah|mahal|semahal|miring|diskon|promo|ongkir|cashback"],
  health: [/health|medis/, "dokter|sakit|sembuh|menyembuhkan|kesehatan|terapi|higienis"],
  battery: [/batter|baterai/, "sekali cas|seminggu(?:an)?|tahan seharian|baterai(?:nya)? awet"],
  residue: [/residue|bekas/, "bekas(?:nya)?|ninggalin|meninggalkan"],
  origin: [/origin|asal|made|buatan/, "buatan (?:jepang|jerman|korea|eropa|amerika|italia|lokal|indonesia)|made in|impor"],
  quality: [/^$/, "bagus|puas|premium|mantap|berkualitas|kualitas(?:nya)?|hebat|canggih|investasi|sempurna|recommended|mewah"],
};
const CRX = Object.entries(CLASSES).map(([k, [attr, words]]) => [k, attr, new RegExp(`(?<![\\p{L}\\p{N}-])(?:${words})(?:nya)?(?![\\p{L}\\p{N}])`, "iu")]);
// Dipakai sebagai barang atau warna, bukan klaim: "foto aslinya", "barang yang berat", "angkat beban".
const NOTCLAIM = /\b(foto|gambar|warna|ukuran|halaman|bentuk|harga) asli(?:nya)?\b|\bbarang(?: yang)? (?:berat|ringan|besar)\b|\b(?:cek|tanya|tanyakan) (?:batas |dulu |soal )?(?:harga|ulasan|rating|garansi|beban|berat|ukuran|daya|bahan)(?:nya)?(?: maksimal(?:nya)?)?\b/giu;
const FACTUAL = new Set(["weight", "capacity", "price", "warranty", "certification", "popularity", "authenticity", "load"]);
const MATERIAL = "stainless|baja|besi|aluminium|titanium|logam|metal|kuningan|kulit|eva|karet|kanvas|katun|bambu|tembaga|kaca|akrilik|abs|suede|beludru|polyester|nilon|mdf|kayu|plastik|silikon|keramik|marmer|rotan|jati|sutra|wol|busa".split("|");
const FEATURE = "remote|timer|otomatis|muter|berputar|bluetooth|usb|sensor|dimmer|wifi|speaker|roda|lipat|dilipat|adaptor|baterai|rechargeable|magnet|resleting|ritsleting|perekat|velcro|layar|lampu led".split("|");
const HEDGE = new RegExp(`\\b(belum tentu|belum pasti|bukan berarti|${N} otomatis|${N} menjamin|belum bisa dipastikan|${N} menentukan|${N} berarti|bukan jaminan|jangan (?:berharap|kira|anggap|langsung percaya|beli karena|taruh))\\b`, "i");
const SAY = "(?:nulis|bilang|jelasin|tulis|ditulis|menulis|sebut|disebut|menyebut|disebutkan|menyebutkan|cantumkan|mencantumkan|dicantumkan|jelaskan|menjelaskan|dijelaskan|tertulis|bilang|diketahui|tahu|yakin|jelas)";
const UNKNOWN = new RegExp(`\\b(?:${N}|belum) (?:ada (?:data|info|informasi|keterangan|bukti)(?:nya)?|(?:\\w+ )?${SAY})\\b|\\b(?:data|info|keterangan)nya (?:${N} ada|kosong)\\b`, "i");
const TOPIC = /^(?:soal|kalau|apakah|seberapa|untuk urusan|berapa)\b|\batau (?:tidak|nggak|gak|enggak)\b|\batau\b|\bbisa .+ bisa\b/i;
const INQUIRY = /\b(apakah|berarti|benarkah|bener(?:an)? (?:nggak|gak)|emang(?:nya)?|menentukan|perlu(?: \w+)? (?:nggak|gak|tidak)|seberapa|berapa|belum tentu|harus(?:kah)?)\b/i;
const NEED = /^(?:kalau|kalo|bila|mau|butuh|cari|pengen|ingin)\b/i, CHECK = /\b(cek|lihat|tanya|tanyakan|cari|baca|bandingkan|ukur)\b/i;
const SELLER = "(?:penjual|toko|tokonya|deskripsi|deskripsinya|halaman|halamannya|spesifikasi|spesifikasinya|produsen|label|labelnya)";
const ATTRIB = new RegExp(`\\b(?:menurut ${SELLER}|kata ${SELLER}|penjual(?:nya)? (?:menulis|mencantumkan|menyebut|bilang)|(?:dicantumkan|tertulis) (?:di )?${SELLER}|di ${SELLER}|(?:menurut|di|dari) ulasan)\\b`, "i");
const ABSOLUTE = new RegExp(`\\b(pasti|dijamin|selalu|${N} akan|${N} bakal(?:an)?|${N} mungkin|anti rusak|seumur hidup|permanen|seratus persen|segalanya)\\b|\\b100\\s?%`, "i");
const SUPER = /\b(terbaik|termurah|terkuat|terawet|ternyaman|terkencang|terlaris|nomor (?:1|satu)|satu-satunya|paling (?:bagus|baik|murah|miring|kuat|awet|kencang|kenceng|nyaman|hemat|ringan|senyap|terang|laris|recommended|worth it))\b/i;
const SELL = /\b(beli sekarang|checkout sekarang|langsung checkout|buruan|stok(?:nya)? (?:terbatas|menipis|tinggal|hampir)|kapan lagi|jangan sampai kehabisan|sebelum kehabisan|amankan sekarang|sekarang juga|harga(?:nya)? naik|wajib (?:banget )?beli|racun shopee)\b/i;
const LOW = /\b(jelek|sampah|murahan|abal-abal|rongsok(?:an)?|penipu|nyesel beli|rugi beli|gagal total)\b/i;
const MATCHUP = /\b(mengungguli|unggul|kalah|menang|pemenang|juara|juaranya|telak)\b/i;
const TRIAL = /\b(?:aku|saya|gue|gw|kami) (?:udah |sudah |pernah |sering |tiap hari )*(?:pakai|pake|coba|cobain|beli|punya|tes|uji|cek sendiri)\b|\b(?:tetangga|temen|teman|ibu|mama|suami|istri|kakak|adik)ku\b|\bdi (?:kamar|rumah|dapur|kos)ku\b|\btes sendiri\b/i;
const VAGUE = /\b(belasan|puluhan|ratusan|ribuan|jutaan|selusin|sekodi)\b/i;
const BETTER = "hebat|bagus|baik|oke|unggul|keren|canggih|mantap|premium|worth it|mending|recommended|berkualitas";
// Kata ukuran dalam kalimat menentukan atribut bukti yang boleh dipakai.
const DIM = [["tinggi", /height|tinggi/], ["lebar", /width|lebar/], ["panjang", /length|panjang/], ["dalam(?:nya)", /depth|dalam/], ["hak", /heel|hak/], ["bobot|berat", /weight|berat|bobot/], ["beban", /load|beban/], ["diameter", /diameter/], ["daya", /power|daya|watt/], ["tebal", /thick|tebal/]];
const ADJ = { tinggi: [1, /height|tinggi/], pendek: [-1, /height|tinggi|length|panjang/], lebar: [1, /width|lebar/], sempit: [-1, /width|lebar/], panjang: [1, /length|panjang/], berat: [1, /weight|berat/], ringan: [-1, /weight|berat/], banyak: [1, /count|jumlah|position|posisi/], sedikit: [-1, /count|jumlah|position|posisi/], tebal: [1, /thick|tebal/], tipis: [-1, /thick|tebal/], besar: [1, /size|diameter|capacity|volume|ukuran/], kecil: [-1, /size|diameter|capacity|volume|ukuran/] };
const NEUTRALCMP = new Set("dulu dahulu dari suka sering dekat paham jelas kelihatan terlihat cocok pas perlu butuh mudah gampang".split(" "));
const CM = { mm: .1, cm: 1, m: 100, inci: 2.54 }, G = { g: 1, kg: 1000 }, same = (a, ua, b, ub) => { if (ua === ub || ua === null) return Math.abs(a - b) < 1e-6; for (const t of [CM, G]) if (t[ua] && t[ub]) return Math.abs(a * t[ua] - b * t[ub]) < 1e-6; return false; };
const wordRe = w => new RegExp("(^|[^a-z])" + esc(w) + "(nya)?(?=$|[^a-z])", "i");
const VALUES = e => Array.isArray(e.value) ? e.value : [e.value];
const STRONG = new Set(["measurement", "footage"]);
export const evidenceText = e => [e.attribute?.replaceAll("_", " "), ...VALUES(e), e.unit, ...(e.keywords ?? []), e.note].filter(x => x !== undefined && x !== null).join(" ").toLowerCase();
const attrText = e => (e.attribute ?? "") + " " + (e.supports ?? []).join(" ");

/** Bagian nama yang khas untuk satu produk: "Rak 3 susun" juga dikenali dari "3 susun". */
export function handles(products) {
  const names = products.map(p => [p.name, ...(p.aliases ?? [])].filter(Boolean).map(x => x.toLowerCase()));
  return products.map((p, i) => { const h = new Set(); for (const n of names[i]) { const w = n.split(/\s+/); for (let k = 0; k < w.length; k++) { const x = w.slice(k).join(" "); if (x.length > 2 && !names.some((o, j) => j !== i && o.some(y => y.includes(x)))) h.add(x); } } return { id: p.id, h: [...h].sort((a, b) => b.length - a.length) }; });
}
/** Potongan teks yang jelas membicarakan satu produk: dari sebutan produk sampai sebutan berikutnya. */
export function mentions(text, products) {
  const t = clean(text).toLowerCase(), found = [];
  for (const { id, h } of handles(products)) for (const x of h) for (const m of t.matchAll(new RegExp("(?<![\\p{L}\\p{N}])" + esc(x) + "(?![\\p{L}\\p{N}])", "giu"))) if (!found.some(f => m.index < f.to && m.index + x.length > f.at)) found.push({ id, at: m.index, to: m.index + x.length });
  return found.sort((a, b) => a.at - b.at);
}

/** Kembalikan daftar masalah untuk satu teks. cited = bukti yang dirujuk adegan. */
export function checkText({ text, products, cited, all }) {
  const out = [], nm = id => products.find(p => p.id === id)?.name ?? id, bad = m => { if (!out.includes(m)) out.push(m); };
  if (/\b(ISI|TODO|TBD|PLACEHOLDER)\b/.test(text)) bad("masih berisi penanda ISI");
  const nouns = new Set(products.flatMap(p => [p.name?.split(" ")[0], p.kind]).filter(Boolean).map(x => x.toLowerCase()));
  const norm = clean(text).replace(/([a-zA-Z])\1{2,}/g, "$1").replace(/\bsemeter\b/gi, "satu meter").replace(/\bsekilo\b/gi, "satu kilo");
  // "Tapi" memulai pernyataan baru, jadi keraguan di depannya tidak melindungi klaim di belakangnya.
  for (const s of sentences(norm).flatMap(x => x.split(/,?\s+(?=(?:tapi|tetapi|namun|padahal)\b)/i))) {
    const men = mentions(s, products), question = /\?$/.test(s), NEGATIVE = /\b(?:mungkin|bisa|kadang|gampang|mudah)\b.*\b(?:pegal|pegel|lecet|rusak|licin|bekas|tertinggal|bising|berisik|kotor|capek)\b|\bbekas\b.*\b(?:bisa|mungkin|kadang)\b/i, unknown = UNKNOWN.test(s), clauses = s.split(/[,;:–—]\s+/); let pos = 0, carry = [];
    const advice = NEED.test(s) && CHECK.test(s);
    for (const c of clauses) {
      const from = s.indexOf(c, pos); pos = from + c.length; const other = /\b(yang (?:ini|itu|satu(?:nya)?|sana)|sebelah(?:nya)?|satunya|lawannya)\b/i.test(c);
      const plain = stripNames(c, products).replace(NOTCLAIM, " · "), here = men.filter(m => m.at >= from && m.at < pos), own = here.length === 1 ? here[0].id : new Set(here.map(m => m.id)).size === 0 && men.length && from > men[0].at && new Set(men.map(m => m.id)).size === 1 && !other ? men[0].id : null, mine = own ? cited.filter(e => e.productId === own) : cited;
      // Angka: nilainya, satuannya, atributnya, dan pemiliknya harus cocok.
      const dimsHere = DIM.filter(([w]) => new RegExp(`\\b(?:se)?(?:${w})(?:nya)?\\b`, "i").test(plain)), dims = dimsHere.length ? dimsHere : carry; if (dimsHere.length) carry = dimsHere;
      for (const n of numbers(plain)) {
        if (n.value === products.length && nouns.has(n.next)) continue;
        if (n.word && n.value === products.length && (n.next === null || COUNTABLE.has(n.next)) || (n.value === products.length && COUNTABLE.has(n.next))) continue;
        if (n.next && men.some(m => s.slice(m.at, m.to).includes(n.raw)) && !knownUnit(n.next)) continue;
        const nums = list => list.filter(e => VALUES(e).some(v => typeof v === "number" && (v === n.value || same(n.value, n.unit, v, unit(e.unit)))));
        if (/\b(?:ruang|tempat|celah|kolong|meja|kasur|dinding|rak|pintu|kaki)(?:an)?mu\b/i.test(plain) || NEED.test(s) && /\b(?:ruang|tempat|celah|kolong)(?:nya)?\b/i.test(plain)) continue; // ukuran milik penonton
        const gapTalk = /\b(beda(?:nya)?|selisih(?:nya)?|lebih)\b/i.test(s), wrongDim = e => dims.length && !dims.some(([, re]) => re.test(attrText(e)));
        const pick = gapTalk ? nums(mine).filter(e => !wrongDim(e)) : nums(mine);
        if (!pick.length) {
          // Selisih dua nilai dengan atribut yang sama boleh disebut.
          if (gapTalk) { const by = Object.values(Object.groupBy ? Object.groupBy(cited, e => e.attribute) : cited.reduce((o, e) => ((o[e.attribute] ??= []).push(e), o), {})), gap = by.some(g => g.some((x, i) => g.slice(i + 1).some(y => { const [a, b] = [x, y].map(z => VALUES(z)[0]); return typeof a === "number" && typeof b === "number" && same(n.value, n.unit === null || knownUnit(n.next) ? n.unit : null, Math.abs(a - b), unit(x.unit)); }))); if (gap) continue; }
          const near = nums(all), o = near.filter(e => unit(e.unit) === n.unit).length ? near.filter(e => unit(e.unit) === n.unit) : near; bad(o.length ? `"${n.raw}" berasal dari data ${[...new Set(o.map(e => nm(e.productId)))].join(", ")}, bukan ${own ? "milik " + nm(own) : "dari bukti yang dirujuk adegan ini"}` : `angka "${n.raw}" tidak ada di bukti`); continue;
        }
        if (n.unit !== null) { const ok = pick.some(e => same(n.value, n.unit, VALUES(e).find(v => typeof v === "number"), unit(e.unit)) || VALUES(e).includes(n.value) && unit(e.unit) === n.unit || (!knownUnit(n.next) && evidenceText(e).split(/[^a-z0-9]+/).includes(n.unit))); if (!ok) { bad(`satuan salah: "${n.raw}", padahal buktinya ${pick.map(e => VALUES(e).join("–") + " " + (e.unit ?? "(tanpa satuan)")).join(" / ")}`); continue; } }
        if (dims.length && knownUnit(n.next) && !pick.some(e => dims.some(([w, re]) => re.test(attrText(e)) || new RegExp(`\\b(?:${w})\\b`).test((e.keywords ?? []).join(" "))))) bad(`"${n.raw}" adalah ${pick.map(e => e.attribute).join("/")}, bukan ${dims[0][0].replace(/\W.*/, "")}`);
      }
      if (VAGUE.test(plain)) bad(`jumlah kira-kira "${plain.match(VAGUE)[0]}" tidak ada di bukti`);
      // Isi bukti yang tertukar antarproduk: "Merek B pakai remote" padahal remote milik Merek A.
      if (own && !unknown) for (const e of all) if (e.productId !== own) for (const v of VALUES(e)) if (typeof v === "string" && v.length > 3 && wordRe(v).test(plain) && !new RegExp(`${N}\\b`, "i").test(plain) && !all.some(x => x.productId === own && wordRe(v).test(evidenceText(x)))) bad(`"${v}" milik ${nm(e.productId)}, bukan ${nm(own)}`);
      const hedged = HEDGE.test(c), silent = hedged || advice || (unknown && (UNKNOWN.test(c) || TOPIC.test(c))) || (question && INQUIRY.test(s)) || (TOPIC.test(c) && /\btergantung\b/i.test(s)) || (NEGATIVE.test(c) && !new RegExp(`\\b${N}\\b`, "i").test(c));
      if (ABSOLUTE.test(c) && !hedged) bad(`klaim mutlak "${c.match(ABSOLUTE)[0]}"`);
      if (SUPER.test(c)) bad(`superlatif "${c.match(SUPER)[0]}"`);
      if (SELL.test(c)) bad(`ajakan memaksa "${c.match(SELL)[0]}"`);
      if (LOW.test(c)) bad(`merendahkan "${c.match(LOW)[0]}"`);
      if (MATCHUP.test(c)) bad(`bahasa pertandingan "${c.match(MATCHUP)[0]}"`);
      if (TRIAL.test(c)) bad(`pengalaman pribadi yang tidak punya sumber: "${c.match(TRIAL)[0].trim()}"`);
      if (/\brp\.?\s?\d|\b\d+\s?(?:rb|ribu)\b/i.test(plain) && !mine.some(e => /price|harga/.test(e.attribute))) bad("menyebut harga atau promo tanpa bukti harga");
      if (silent) continue;
      for (const [list, name] of [[MATERIAL, "bahan"], [FEATURE, "fitur"]]) for (const m of list) if (wordRe(m).test(plain) && !new RegExp(`(?:${N} (?:ada|punya|pakai)|tanpa|malas(?: \\w+)?) ${m}\\b`, "i").test(plain) && !mine.some(e => wordRe(m).test(evidenceText(e))) && !(name === "fitur" && products.some(p => (!own || p.id === own) && wordRe(m).test(p.name ?? "")))) bad(`${name} "${m}" tidak ada di bukti`);
      const mat = plain.match(/\b(?:bahan(?:nya)?|material(?:nya)?|terbuat)(?: dari| pakai)? ([a-z]{4,})/i); if (mat && !/^(dari|yang|juga|sama|cocok|tidak|belum|beda|untuk|kelihatan|terlihat|seperti|disebut|ditulis)$/i.test(mat[1]) && !MATERIAL.includes(mat[1].toLowerCase()) && !mine.some(e => evidenceText(e).includes(mat[1].toLowerCase()))) bad(`bahan "${mat[1]}" tidak ada di bukti`);
      for (const [k, attr, re] of CRX) {
        const hit = plain.match(re); if (!hit) continue; const w = hit[0];
        const src = mine.filter(e => e.attribute === k || attr.test(attrText(e)) || e.supports?.includes(k));
        if (!src.length) bad(`klaim "${w}" butuh bukti untuk "${k}"`);
        else if (!FACTUAL.has(k) && !src.some(e => STRONG.has(e.type)) && !(src.some(e => ["listing", "review"].includes(e.type)) && ATTRIB.test(s)) && !src.some(e => e.limitation && wordRe(w).test(evidenceText(e)))) bad(`klaim "${w}" hanya boleh disebut dengan sumbernya, misalnya "menurut penjual"`);
      }
      const cmp = plain.replace(/\bkurang lebih\b/gi, " · ").match(new RegExp(`\\b(?:jauh )?lebih (${BETTER}|[a-z]+)`, "i"));
      if (cmp && !NEUTRALCMP.has(cmp[1].toLowerCase())) {
        const w = cmp[1].toLowerCase().replace(/nya$/, ""), adj = ADJ[w], pair = attr => { const by = {}; cited.filter(e => attr.test(e.attribute)).forEach(e => (by[e.attribute] ??= new Map()).set(e.productId, VALUES(e)[0])); return Object.values(by).filter(x => x.size > 1); };
        if (new RegExp(`^(?:${BETTER})$`, "i").test(w)) bad(`perbandingan "${cmp[0]}" tidak bisa diukur`);
        else if (adj) { const P = pair(adj[1]); if (!P.length) bad(`perbandingan "${cmp[0]}" butuh atribut yang sama dari minimal dua produk`); else if (men.length > 1 && /\b(dari|daripada|dibanding)\b/i.test(s)) { const [x, y] = [men[0].id, men[1].id]; if (P.some(m => m.has(x) && m.has(y) && Math.sign(m.get(x) - m.get(y)) !== adj[0])) bad(`perbandingan terbalik: ${nm(x)} tidak ${cmp[0]} dari ${nm(y)}`); } }
        else if (!CRX.some(([, , re]) => re.test(w)) && Object.values(cited.reduce((o, e) => ((o[e.attribute] ??= new Set()).add(e.productId), o), {})).every(x => x.size < 2)) bad(`perbandingan "${cmp[0]}" butuh atribut yang sama dari minimal dua produk`);
      }
    }
  }
  return out;
}
// Kata sehari-hari yang bukan klaim tentang produk. Kalimat dengan kata di luar ini dan di luar bukti ditinjau manusia.
const PLAIN = new Set("kalau cuma dipakai pakai pake dipake kamu sebenarnya yang mana butuh pilih ambil lihat cocokkan bandingkan sering suka taruh tempat rumah kamar kasur dapur meja lantai dinding pojok samping jalan keluar masuk setiap tiap waktu malam siang pagi hari perlu punya bisa buat sama beda bedanya jadi tapi satu semua dulu lagi kalian model bentuk ukuran foto fotonya kelihatan penjual keranjang bawah kuning tergantung kebiasaan kebiasaanmu kebutuhan pertanyaan jawab jawabannya sekilas mirip perhatikan bagian kecil belum tentu tidak nggak menentukan cara atur mengatur diam pindah tinggal langsung selesai buka tutup lepas pasang ukur cocok berdiri duduk tidur baca nonton belanja kerja produk barang pilihan varian jenis ditulis menulis data sehari ukurannya ukuran tempatnya tanya situ mulai ketemu isinya senti sentimeter meter tingginya lebarnya panjangnya patokan patokannya warna detail detailnya coba baru tambahan titik ruang ruangan pegang dipegang susun kamera lengkap panduan".split(" "));
const BROAD = new RegExp(`\\b(?:${N}|tanpa|semua|mana pun|manapun|apa pun|siapa pun|beda-beda|juga|terus|langsung|makin|cukup)\\b`, "i");
/** Kalimat yang tidak bisa dibuktikan mesin, diurutkan dari yang paling berisiko. Reviewer Product Analyst wajib menilainya satu per satu. */
export function unproven(text, products, cited) {
  const known = [...cited.map(evidenceText), ...products.flatMap(p => [p.name, p.kind])].join(" ").toLowerCase();
  return sentences(text).map(s => { const odd = keywords(stripNames(s, products)).filter(w => !PLAIN.has(w) && !known.includes(w)), broad = BROAD.test(s); return { s, risk: (odd.length ? 1 : 0) + (broad ? 1 : 0) + (odd.length > 1 && !NEED.test(s) && !CHECK.test(s) ? 1 : 0) }; }).filter(x => x.risk);
}
const STOP = new Set("yang dan atau untuk buat dengan dari kalau kalo ini itu bisa jadi pilih cocok lebih punya sama juga kamu produk model satu saat mau butuh sering cuma cukup tidak nggak ada di ke".split(" "));
export const keywords = t => [...new Set(clean(t).toLowerCase().match(/[a-z]{4,}/g) ?? [])].filter(w => !STOP.has(w)).map(w => w.replace(/(nya|kan)$/, ""));
/** Kesimpulan harus menyentuh isi bukti, atau menjelaskan jembatannya. */
export const overlaps = (text, cited) => { const src = cited.map(evidenceText).join(" "); return keywords(text).some(w => src.includes(w)); };
