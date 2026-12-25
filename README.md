# Arena Boxing LIVE

Game TikTok LIVE buatan sendiri: penonton hadir langsung masuk ring, pertandingan continue tanpa ronde/timer, energy dari gift/like/share/follow/Love Oranye, pemain KO hidup lagi dengan gift minimal 1 koin.

## Jalankan online (Render)

Repo ini siap deploy sebagai Web Service Docker di Render memakai `render.yaml` (plan free, region Singapore, health check `/health`).

Environment variables:

- `TIKTOK_USERNAME` — username TikTok yang LIVE, tanpa @ (contoh: `maujadiwibu`).
- `EULER_API_KEY` — API key EulerStream Community gratis. Isi hanya di pengaturan hosting, jangan pernah commit ke repo/chat.

Setelah deploy, buka alamat service dengan tambahan `?live=1` di browser HP agar panel host tersembunyi dan arena 9:16 tampil penuh untuk dibagikan layarnya ke TikTok LIVE.

## Jalankan lokal

```bash
cd connector
npm install
TIKTOK_USERNAME=maujadiwibu npm start
# buka http://127.0.0.1:8787/?live=1
```

Konektor hanya membaca event publik TikTok LIVE dengan username. Tidak memakai kata sandi, cookie, OTP, atau stream key TikTok, tidak login TikTok, dan tidak mengirim chat.

Panduan lengkap Bahasa Indonesia: `README-ID.md` dan `connector/README-KONEKTOR-ID.md`.
