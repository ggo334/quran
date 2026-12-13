# Al-Qur'an Offline (Android APK)

Aplikasi Al-Qur'an **tanpa API dan tanpa internet**: seluruh teks Arab (Utsmani,
6.236 ayat, 114 surah) dibundel di `app/assets/js/data.js` saat build. Saat jalan,
WebView dikunci (`setBlockNetworkLoads(true)`) dan manifest tidak meminta izin
`INTERNET`, sehingga tidak ada permintaan jaringan sama sekali.

## Fitur

- 114 surah, teks Arab Utsmani lengkap (6.236 ayat)
- Daftar surah: nama Arab, nama Latin, arti Bahasa Indonesia, jumlah ayat, Mekah/Madinah
- Tampilan mushaf RTL dengan font Amiri lokal; basmalah otomatis (kecuali At-Tawbah)
- Pencarian nama surah, arti, dan teks Arab (tanpa harakat)
- Penanda bintang ayat favorit, terakhir dibaca (localStorage), ukuran teks A−/A+
- MinSdk 24 (Android 7.0), ukuran APK ±700 KB

## Build otomatis (GitHub Actions)

Workflow `.github/workflows/build-apk.yml` berjalan setiap push ke `main` dan
menghasilkan `AlQuran-Offline.apk` sebagai artifact (tab **Actions → Artifacts**).

## Build manual

Prasyarat: JDK 11+, Android SDK `platforms;android-33` dan `build-tools;33.0.0`.

```bash
export ANDROID_HOME=/path/to/android-sdk
bash scripts/build.sh        # menghasilkan AlQuran-Offline.apk di root repo
```

Perbarui data bila sumber teks diganti (unduh sekali di tahap build, bukan runtime):

```bash
python3 scripts/build_data.py
```

## Struktur

```
├─ app/
│  ├─ AndroidManifest.xml
│  ├─ src/com/alkuran/offline/MainActivity.java
│  ├─ res/                    # ikon + tema
│  └─ assets/                 # UI web offline + data.js + font Amiri
├─ data/                      # JSON mentah metadata surah + teks Arab
├─ scripts/
│  ├─ build.sh                # pipeline APK: aapt2/javac/d8/zipalign/apksigner
│  └─ build_data.py           # pembuat data.js
└─ .github/workflows/build-apk.yml
```

## Sumber teks dan lisensi

- Teks Arab: **Tanzil Project**, Utsmani, CC BY 3.0; dibundel offline saat build.
  Basmalah awal ayat pertama (selain Al-Fatihah/At-Tawbah) dipisah ke kepala surah.
- Font: Amiri (Khaled Hosny), SIL OFL 1.1.

APK contoh memakai tanda tangan debug. Untuk distribusi resmi, gunakan keystore rilis
sendiri (set environment `KEYSTORE` menunjuk ke berkas keystore).
