#!/usr/bin/env python3
# Bangun app/assets/js/data.js offline dari data/*.json (jalankan saat data sumber diperbarui).
# Tidak ada pemanggilan jaringan saat aplikasi berjalan; unduh sumber hanya di tahap build.
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = ROOT / "app" / "assets" / "js" / "data.js"

# Arti nama surah dalam Bahasa Indonesia (umum dipakai di mushaf Indonesia)
ARTI = {
1:"Pembukaan",2:"Sapi (Besar)",3:"Keluarga Imran",4:"Wanita",5:"Hidangan Yang Disajikan",
6:"Binatang Ternak",7:"Tempat Tertinggi",8:"Harta Rampasan Perang",9:"Pengampunan (Taubah)",
10:"Yunus",11:"Hud",12:"Yusuf",13:"Guruh (Petir)",14:"Ibrahim",15:"Bukit Batu (Al-Hijr)",
16:"Lebah",17:"Perjalanan Malam",18:"Gua",19:"Maryam",20:"Ta Ha",21:"Para Nabi",22:"Haji",
23:"Orang-Orang Beriman",24:"Cahaya",25:"Pembeda (Al-Furqan)",26:"Para Penyair",27:"Semut",
28:"Kisah (Al-Qasas)",29:"Laba-Laba",30:"Bangsa Romawi",31:"Luqman",32:"Sujud",
33:"Golongan-Golongan",34:"Kaum Saba'",35:"Pencipta (Fatir)",36:"Ya Sin",37:"Yang Berbaris",
38:"Sad",39:"Rombongan",40:"Maha Pengampun",41:"Yang Dijelaskan Rinci",42:"Musyawarah",
43:"Perhiasan",44:"Kabut",45:"Berlutut",46:"Bukit Pasir",47:"Muhammad",48:"Kemenangan",
49:"Kamar-Kamar",50:"Qaf",51:"Angin Yang Menerbangkan",52:"Bukit (At-Tur)",53:"Bintang",
54:"Bulan",55:"Maha Pengasih",56:"Peristiwa Yang Dahsyat",57:"Besi",58:"Wanita Yang Menggugat",
59:"Pengusiran",60:"Wanita Yang Diuji",61:"Barisan",62:"Hari Jumat",63:"Orang-Orang Munafik",
64:"Hari Penyesalan",65:"Talak (Perceraan)",66:"Pengharaman",67:"Kerajaan",68:"Pena",
69:"Kebenaran (Hari Kiamat)",70:"Tempat Naik",71:"Nuh",72:"Jin",73:"Orang Yang Berkemul",
74:"Orang Yang Berjubah",75:"Hari Kebangkitan",76:"Manusia",77:"Malaikat Utusan",
78:"Berita Besar",79:"Malaikat Yang Mencabut",80:"Bermuka Masam",81:"Penggulungan",
82:"Terbelah",83:"Yang Curang",84:"Terbelah (Al-Inshiqaq)",85:"Gugusan Bintang",
86:"Pengunjung Malam",87:"Maha Tinggi",88:"Peristiwa Yang Menutupi",89:"Fajar",90:"Negeri",
91:"Matahari",92:"Malam",93:"Waktu Dhuha",94:"Kelapangan (Lapang Dada)",95:"Buah Tin",
96:"Gumpalan Darah",97:"Kemuliaan (Lailatul Qadar)",98:"Bukti Nyata",99:"Gempa Bumi",
100:"Kuda Perang Yang Berlari",101:"Guncangan Dahsyat",102:"Banyak-Banyakan",103:"Masa (Al-'Asr)",
104:"Pencela (Pengumpat)",105:"Gajah",106:"Suku Quraisy",107:"Barang Berguna",
108:"Nikmat Yang Banyak",109:"Orang-Orang Kafir",110:"Pertolongan",111:"Tali (Serat)",
112:"Ikhlas (Murni)",113:"Fajar (Subuh)",114:"Manusia",
}

BASMALA_RE = re.compile(r"^\s*بِسْمِ.*?حِيمِ\s*")

chapters_meta = json.loads((DATA / "chapters.json").read_text(encoding="utf-8"))
quran = json.loads((DATA / "uthmani-quran.json").read_text(encoding="utf-8"))

meta_by_id = {c["id"]: c for c in chapters_meta}
out = []
total = 0
for ch in quran:
    cid = ch["id"]
    m = meta_by_id[cid]
    verses = []
    for idx, v in enumerate(ch["verses"], start=1):
        text = v["text"]
        if cid not in (1, 9):
            text = BASMALA_RE.sub("", text).strip()
        verses.append({"n": idx, "t": text})
    total += len(verses)
    out.append({
        "id": cid,
        "ar": m["name"],
        "lat": m["transliteration"],
        "arti": ARTI.get(cid, m.get("translation", "")),
        "type": "meccan" if m["type"] == "meccan" else "medinan",
        "count": m["total_verses"],
        "verses": verses,
    })

payload = {
    "app": "Al-Qur'an Offline",
    "source": "Teks Arab: Tanzil Project (Uthmani, CC BY 3.0) — dibundel lokal, tanpa API saat aplikasi berjalan.",
    "basmala": "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
    "totalVerses": total,
    "chapters": out,
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("window.QURAN = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("chapters:", len(out), "verses:", total, "bytes:", OUT.stat().st_size)
