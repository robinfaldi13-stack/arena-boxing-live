# Konektor TikTok LIVE — Arena Boxing LIVE

Konektor ini membaca event TikTok LIVE **@robinfaldi** dan meneruskannya ke game Arena Boxing LIVE secara real-time.

**Penting soal keamanan:** konektor hanya memakai username publik `robinfaldi`. Tidak ada kata sandi, OTP, cookie, session, API key, atau stream key yang diminta, dipakai, atau disimpan. Kalau ada situs/aplikasi yang meminta itu untuk konektor ini, berhenti — itu bukan dari paket ini.

Library yang dipakai adalah `tiktok-live-connector` versi 2.6.0, library **tidak resmi** (bukan API resmi TikTok). TikTok bisa mengubah sistemnya sewaktu-waktu sehingga konektor perlu diperbarui, dan event penonton hadir yang senyap tidak selalu dikirim TikTok di semua wilayah/versi aplikasi. Karena itu game juga memakai cadangan: penonton yang berkomentar, gift, like, share, follow, atau Love Oranye pasti dimasukkan ke ring.

## Event yang diteruskan ke game

| Event TikTok LIVE | Di game |
|---|---|
| Penonton hadir (`member`) | Langsung masuk ring tanpa komentar |
| Komentar (`chat`) | Cadangan tanda hadir, langsung masuk ring |
| Gift | 1 koin = 10 energy. Gift streak/combo dihitung sekali saat streak selesai, total koin × jumlah streak, tidak dobel. **Pemain yang KO: gift minimal 1 koin dari akunnya sendiri = reset/hidup lagi** HP penuh, energy mulai lagi dari gift itu, langsung masuk ring; pertandingan berjalan terus tanpa ronde |
| Gift **Heart Me** (Love Oranye / gabung Fan Club) | +50 energy, 1x per username per nyawa |
| Like | Diakumulasi per username: 100 like = 10 energy |
| Share LIVE | 1x share = 1 energy |
| Follow | +50 energy, 1x per username per nyawa |
| Jumlah penonton (`roomUser`) | Ditampilkan di badge konektor kiri atas arena |

Badge di kiri atas arena menunjukkan status: ⚪ belum tersambung, 🟠 menunggu LIVE, 🟢 LIVE tersambung, 🟡 mode simulasi, 🔴 terputus/error. Game menyambung ulang otomatis ke server konektor bila terputus, dan server mencoba menyambung lagi ke TikTok tiap 30 detik bila belum LIVE.

## Cara 1 — Uji simulasi dulu (tanpa LIVE)

Di komputer atau Termux HP, dari folder `connector`:

```bash
npm install
npm run simulate
```

Lalu buka di browser: `http://localhost:8787/`

Game terbuka dan otomatis tersambung ke konektor (badge 🟡 mode simulasi). Dua belas pemain contoh masuk satu-satu, lalu ada contoh gift 100 koin, 100 like, share, follow, dan Love Oranye. Ini membuktikan jalur server → WebSocket → game jalan.

Uji pemetaan event saja:

```bash
npm test
```

## Cara 2 — Uji LIVE asli dari komputer/laptop satu Wi-Fi dengan HP

1. Di komputer: `cd connector && npm install && npm start`
2. Catat alamat IP komputer di Wi-Fi, misalnya `192.168.1.10`.
3. Di browser HP buka `http://192.168.1.10:8787/` — game otomatis tersambung, badge 🟠 menunggu LIVE.
4. Mulai TikTok LIVE @robinfaldi, lalu screen-share / Mobile gaming dari browser yang membuka game.
5. Badge berubah 🟢 LIVE. Minta satu penonton hadir, like, share, follow, dan bila ada yang mau, kirim Heart Me/gift kecil untuk verifikasi tiap event masuk.

Ganti akun target bila perlu: `TIKTOK_USERNAME=namaakun npm start` (tanpa @).

## Cara 3 — HP saja lewat Termux (belum diuji di Infinix Robin)

1. Pasang Termux dari sumber resmi, lalu `pkg install nodejs unzip`.
2. Ekstrak ZIP Arena Boxing, masuk folder `connector`, jalankan `npm install` lalu `npm start`.
3. Buka browser HP ke `http://localhost:8787/`.
4. Mulai TikTok LIVE dan screen-share browser game.

Catatan jujur: cara ini membebani satu HP untuk TikTok LIVE + server + game sekaligus, bisa panas/patah-patah dan Android bisa mematikan Termux di latar belakang. Bila berat, turunkan Panel Host ke Ring 16 atau 12 petinju. Cara komputer satu Wi-Fi atau server online lebih ringan untuk HP.

## Cara 4 — Pasang server online (Render/Railway sejenis)

Paket ini siap deploy sebagai layanan web Node/Docker:

- `Dockerfile` ada di folder `arena-boxing-live` (konteks build = folder itu).
- `render.yaml` contoh blueprint Render.
- Environment: `TIKTOK_USERNAME=robinfaldi`. `PORT` mengikuti penyedia hosting.
- Setelah online, buka URL HTTPS layanan itu di browser HP. Game otomatis memakai `wss://domain-kamu/ws`.

Jangan janji gratis permanen: paket gratis hosting bisa tidur saat tidak dipakai, membatasi WebSocket, atau berubah syaratnya. Periksa syarat penyedia sebelum membayar apa pun, dan jangan masukkan kata sandi TikTok ke hosting mana pun — konektor ini tidak membutuhkannya.

## Bila sign server menolak akses anonim (error 401)

Uji LIVE asli 25 Desember 2026 ke @maujadiwibu membuktikan konektor mendeteksi akun sedang LIVE, tetapi sign server EulerStream menolak akses anonim dari jaringan server/datacenter dengan error 401 "Anonymous access is not available from your network". Ini bukan kata sandi TikTok yang kurang. Dua jalan keluar:

1. Buat akun EulerStream paket Community gratis di https://www.eulerstream.com, ambil API key dari dashboard, lalu jalankan server dengan environment `EULER_API_KEY` terisi key itu. Jangan tempel API key di chat, kode, GitHub, atau ZIP. Di hosting, isi lewat pengaturan Environment Variables penyedia.
2. Jalankan konektor dari jaringan HP/rumah sendiri (Termux/komputer satu Wi-Fi), yang mungkin masih diterima akses anonim dengan batas komunitas. Ini belum terbukti di jaringan Robin, jadi perlakukan sebagai uji.

Contoh menjalankan dengan key di komputer sendiri (ganti nilainya di terminalmu sendiri, jangan kirim ke siapa pun):

```bash
EULER_API_KEY=key-kamu TIKTOK_USERNAME=maujadiwibu npm start
```


## Hasil uji LIVE asli 25 Desember 2026

- Uji pertama ke @maujadiwibu tanpa API key: LIVE terdeteksi, tetapi sign server EulerStream menolak akses anonim dari jaringan server/datacenter (401). Key pertama yang disimpan ternyata invalid (kemungkinan copy kepotong); key kedua valid, batas Community terbaca 1.500 request/hari.
- Setelah key valid, koneksi sempat gagal `EPROTO ... wrong version number` karena WebSocket wss TikTok di jaringan berproxy harus ditunnel CONNECT. Server sekarang otomatis memakai `https-proxy-agent` bila environment `HTTPS_PROXY`/`HTTP_PROXY` terisi.
- Setelah perbaikan proxy, konektor **berhasil tersambung ke TikTok LIVE @maujadiwibu** pada 25 Desember 2026 pukul 12.19 WIB (status `live`, room terdeteksi, penonton saat itu 0). Event penonton/gift/like/share/follow/Love Oranye berikutnya masih perlu diverifikasi saat ada penonton yang beraksi.
- Jalur Termux di HP Robin gagal: Termux dari Play Store repo-nya error SSL sehingga nodejs/npm tidak terpasang, dan ZIP belum ada di folder Download. Robin memilih X menjalankan konektor dari server; jangan suruh ia mengulang Termux kecuali ia meminta.

## Bila ada masalah

- Badge tetap 🟠: akun belum LIVE, username salah, atau TikTok belum mengirim data. Tunggu 30 detik untuk percobaan ulang otomatis, cek log server.
- Badge 🔴 terputus: server konektor mati/alamat salah. Game mencoba menyambung ulang otomatis; pastikan `npm start` masih berjalan dan HP satu jaringan (cara lokal).
- Penonton hadir senyap tidak masuk, tetapi yang komentar/gift masuk: itu batas event `member` dari TikTok, bukan bug game. Ajak penonton tap like/share/follow atau komentar sekali agar pasti terdaftar, tanpa mewajibkan gift.
- Gift streak terasa terlambat: memang dihitung saat streak selesai agar tidak dobel.
- Like tidak langsung jadi energy: memang harus terkumpul 100 like per username = 10 energy, sisa like disimpan.

## Aturan main yang adil untuk LIVE

Sampaikan ke penonton bahwa ini game hiburan: hadir gratis langsung masuk ring, gift bersifat sukarela dan memberi energy, tidak ada jaminan menang/hadiah uang. Jangan menjanjikan hadiah dari gift, jangan menyuruh anak-anak membeli koin, dan patuhi aturan TikTok LIVE yang berlaku.
