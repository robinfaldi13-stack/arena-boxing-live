'use strict';

/*
 * Konektor TikTok LIVE -> Arena Boxing LIVE
 *
 * Cara kerja:
 * 1. Server ini menyajikan game di http://HOST:PORT/
 * 2. Game membuka WebSocket ke ws://HOST:PORT/ws
 * 3. Server membaca event TikTok LIVE akun TIKTOK_USERNAME (default: robinfaldi)
 *    memakai library tidak resmi tiktok-live-connector, HANYA dengan username.
 *    Tidak ada kata sandi, OTP, cookie, session, atau stream key yang dipakai/disimpan.
 * 4. Event diteruskan ke game: penonton hadir, gift, like, share, follow, Love Oranye (Heart Me).
 *
 * Mode uji tanpa LIVE: SIMULATE=1 npm start
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer, WebSocket } = require('ws');
const { mapGift, mapLike, mapSocial, mapViewer, usernameOf } = require('./mapping');

const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '0.0.0.0';
const TIKTOK_USERNAME = (process.env.TIKTOK_USERNAME || 'robinfaldi').replace(/^@/, '');
const SIMULATE = process.env.SIMULATE === '1';
const EULER_API_KEY = process.env.EULER_API_KEY || ''; // opsional, dari eulerstream.com; jangan tulis di kode/chat
const RETRY_MS = Math.max(15000, Number(process.env.RETRY_MS) || 30000);
const CONNECT_TIMEOUT_MS = Math.max(5000, Number(process.env.CONNECT_TIMEOUT_MS) || 20000);
const GAME_FILE = path.join(__dirname, '..', 'index.html');

let status = {
  state: SIMULATE ? 'simulate' : 'waiting_live',
  username: TIKTOK_USERNAME,
  message: SIMULATE
    ? 'Mode simulasi: event contoh dikirim otomatis, bukan dari TikTok.'
    : `Menunggu @${TIKTOK_USERNAME} LIVE. Konektor mencoba menyambung otomatis.`,
  viewerCount: null,
  updatedAt: new Date().toISOString(),
};

const clients = new Set();
const recentSocial = new Map(); // cegah follow/share dobel dari event turunan + social

function broadcast(payload) {
  const text = JSON.stringify(payload);
  for (const ws of clients) {
    if (ws.readyState === WebSocket.OPEN) {
      try { ws.send(text); } catch (_) { /* abaikan klien putus */ }
    }
  }
}

function setStatus(state, message, extra) {
  status = { ...status, state, message, ...(extra || {}), updatedAt: new Date().toISOString() };
  console.log(`[status] ${state}: ${message}`);
  broadcast({ type: 'status', ...status });
}

function emitGameEvent(event, rawLabel) {
  if (!event) return;
  console.log(`[event] ${rawLabel || event.type}:`, JSON.stringify(event));
  broadcast(event);
}

function emitSocial(data, forcedType) {
  const event = mapSocial(data, forcedType);
  if (!event) return;
  const key = `${event.type}:${event.username.toLowerCase()}`;
  const now = Date.now();
  if (now - (recentSocial.get(key) || 0) < 4000) return;
  recentSocial.set(key, now);
  emitGameEvent(event, event.type);
}

// ---------- HTTP: sajikan game ----------
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/' || url.pathname === '/index.html') {
    fs.readFile(GAME_FILE, (err, data) => {
      if (err) { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('File game tidak ditemukan.'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(data);
    });
    return;
  }
  if (url.pathname === '/health' || url.pathname === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ok: true, ...status, gameClients: clients.size }));
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Tidak ditemukan.');
});

// ---------- WebSocket: server -> game ----------
const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('connection', (ws) => {
  clients.add(ws);
  ws.send(JSON.stringify({ type: 'status', ...status }));
  ws.on('close', () => clients.delete(ws));
  ws.on('error', () => clients.delete(ws));
});
setInterval(() => {
  for (const ws of clients) if (ws.readyState === WebSocket.OPEN) { try { ws.ping(); } catch (_) {} }
}, 25000);

// ---------- Mode simulasi untuk uji tanpa LIVE ----------
function startSimulation() {
  const names = ['budi', 'sari', 'andi', 'rina', 'dedi', 'maya', 'fajar', 'putri', 'agus', 'nina', 'rizki', 'dewi'];
  let step = 0;
  setStatus('simulate', 'Mode simulasi aktif. Event contoh mengalir seperti dari TikTok LIVE.');
  const tick = () => {
    if (step < names.length) {
      emitGameEvent({ type: 'viewer', username: names[step], source: 'simulate' }, 'viewer(simulasi)');
    } else if (step === names.length) {
      emitGameEvent({ type: 'gift', username: 'putri', coins: 100, giftName: 'Simulasi Gift' }, 'gift(simulasi)');
      emitGameEvent({ type: 'like', username: 'sari', count: 100 }, 'like(simulasi)');
      emitGameEvent({ type: 'share', username: 'andi', count: 1 }, 'share(simulasi)');
      emitGameEvent({ type: 'follow', username: 'rina' }, 'follow(simulasi)');
      emitGameEvent({ type: 'orangeHeart', username: 'maya', giftName: 'Heart Me' }, 'orangeHeart(simulasi)');
    }
    step++;
    if (step <= names.length + 1) setTimeout(tick, step <= names.length ? 700 : 4000);
  };
  setTimeout(tick, 1200);
}

// ---------- Koneksi TikTok LIVE asli ----------
let tiktokConnection = null;
let reconnectTimer = null;
let connecting = false;

function scheduleReconnect(reason) {
  if (SIMULATE || reconnectTimer) return;
  setStatus('waiting_live', `${reason} Mencoba lagi dalam ${Math.round(RETRY_MS / 1000)} detik. Pastikan @${TIKTOK_USERNAME} sedang LIVE.`);
  reconnectTimer = setTimeout(() => { reconnectTimer = null; connectTikTok(); }, RETRY_MS);
}


function proxyOptions() {
  // Di jaringan yang wajib lewat proxy HTTP (mis. server/datacenter), WebSocket
  // wss:// TikTok harus ditunnel dengan CONNECT. Tanpa agent ini muncul error
  // EPROTO "wrong version number" karena TLS dikirim ke port proxy polos.
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
  if (!proxy) return {};
  try {
    const { HttpsProxyAgent } = require('https-proxy-agent');
    const agent = new HttpsProxyAgent(proxy);
    console.log('[proxy] Memakai proxy dari environment untuk HTTP/WebSocket TikTok.');
    return {
      webClientOptions: { agent: { https: agent } },
      wsClientOptions: { agent },
    };
  } catch (err) {
    console.error('[proxy] https-proxy-agent tidak tersedia:', err.message);
    return {};
  }
}

async function connectTikTok() {
  if (SIMULATE || connecting) return;
  connecting = true;
  let TikTokLiveConnection, WebcastEvent, ControlEvent;
  try {
    ({ TikTokLiveConnection, WebcastEvent, ControlEvent } = require('tiktok-live-connector'));
  } catch (err) {
    connecting = false;
    setStatus('error', `Library konektor gagal dimuat: ${err.message}. Jalankan npm install di folder connector.`);
    return;
  }

  try {
    if (tiktokConnection) { try { await tiktokConnection.disconnect(); } catch (_) {} }
    const connection = new TikTokLiveConnection(TIKTOK_USERNAME, {
      processInitialData: false, // jangan putar ulang chat/gift lama
      enableExtendedGiftInfo: true, // nama + harga koin gift, termasuk Heart Me
      // Sengaja TANPA session/cookie TikTok: hanya username publik.
      // apiKey EulerStream hanya bila jaringan server menolak akses anonim sign server.
      ...(EULER_API_KEY ? { apiKey: EULER_API_KEY } : {}),
      ...proxyOptions(),
    });
    tiktokConnection = connection;

    connection.on(ControlEvent.CONNECTED, (state) => {
      setStatus('live', `Tersambung ke TikTok LIVE @${TIKTOK_USERNAME}. Penonton hadir langsung masuk ring.`, { roomId: state && state.roomId ? String(state.roomId) : null });
    });
    connection.on(ControlEvent.DISCONNECTED, () => scheduleReconnect('Koneksi TikTok terputus.'));
    connection.on(ControlEvent.ERROR, (err) => {
      console.error('[tiktok error]', err && err.message ? err.message : err);
    });

    // Penonton hadir -> langsung masuk ring, tanpa komentar.
    connection.on(WebcastEvent.MEMBER, (data) => emitGameEvent(mapViewer(data, 'member'), 'member'));
    // Cadangan: yang berkomentar pasti hadir, bila event member senyap tidak terkirim TikTok.
    connection.on(WebcastEvent.CHAT, (data) => emitGameEvent(mapViewer(data, 'chat'), 'chat->viewer'));
    connection.on(WebcastEvent.GIFT, (data) => emitGameEvent(mapGift(data), 'gift'));
    connection.on(WebcastEvent.LIKE, (data) => emitGameEvent(mapLike(data), 'like'));
    connection.on(WebcastEvent.FOLLOW, (data) => emitSocial(data, 'follow'));
    connection.on(WebcastEvent.SHARE, (data) => emitSocial(data, 'share'));
    connection.on(WebcastEvent.SOCIAL, (data) => emitSocial(data));
    // Gabung Fan Club / Love Oranye selain lewat gift Heart Me.
    if (WebcastEvent.SUPER_FAN_JOIN) {
      connection.on(WebcastEvent.SUPER_FAN_JOIN, (data) => {
        const username = usernameOf(data);
        if (username) emitGameEvent({ type: 'orangeHeart', username, giftName: 'Super Fan Join' }, 'superFanJoin');
      });
    }
    connection.on(WebcastEvent.ROOM_USER, (data) => {
      const count = Number(data && (data.viewerCount ?? data.total ?? data.memberCount));
      if (Number.isFinite(count)) {
        status.viewerCount = count;
        broadcast({ type: 'roomUser', viewerCount: count });
      }
    });
    connection.on(WebcastEvent.STREAM_END, () => scheduleReconnect('LIVE selesai.'));

    console.log(`[tiktok] Menyambung ke @${TIKTOK_USERNAME} ...`);
    setStatus('waiting_live', `Menyambung ke TikTok LIVE @${TIKTOK_USERNAME}… Bila belum LIVE, konektor menunggu dan mencoba lagi otomatis.`);
    await Promise.race([
      connection.connect(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('connect timeout: akun kemungkinan belum LIVE')), CONNECT_TIMEOUT_MS)),
    ]);
  } catch (err) {
    if (tiktokConnection) { try { await tiktokConnection.disconnect(); } catch (_) {} tiktokConnection = null; }
    const msg = err && err.message ? err.message : String(err);
    const offline = /offline|not live|user.*live|room.*not|404|connect timeout/i.test(msg) || (err && err.name === 'UserOfflineError');
    const signBlocked = /401|Anonymous access is not available/i.test(msg);
    scheduleReconnect(offline ? `@${TIKTOK_USERNAME} belum LIVE.`
      : signBlocked ? 'LIVE terdeteksi, tetapi sign server EulerStream menolak akses anonim dari jaringan server ini. Perlu API key EulerStream gratis (env EULER_API_KEY) atau jalankan konektor dari jaringan HP/rumah.'
      : `Gagal menyambung (${msg}).`);
  } finally {
    connecting = false;
  }
}

server.listen(PORT, HOST, () => {
  console.log(`Arena Boxing LIVE berjalan di http://${HOST}:${PORT}/`);
  console.log(`WebSocket game: ws://${HOST}:${PORT}/ws`);
  console.log(SIMULATE ? 'Mode: SIMULASI (tanpa TikTok)' : `Mode: TikTok LIVE @${TIKTOK_USERNAME} (hanya username, tanpa kata sandi/cookie TikTok; API key EulerStream: ${EULER_API_KEY ? 'terpasang' : 'tidak ada/anonim'})`);
  if (SIMULATE) startSimulation();
  else connectTikTok();
});

process.on('SIGINT', async () => {
  console.log('\nMenutup konektor...');
  if (reconnectTimer) clearTimeout(reconnectTimer);
  if (tiktokConnection) { try { await tiktokConnection.disconnect(); } catch (_) {} }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500);
});
