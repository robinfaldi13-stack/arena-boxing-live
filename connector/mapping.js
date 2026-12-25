'use strict';

// Pemetaan event TikTok LIVE -> event game Arena Boxing.
// File ini murni logika (tanpa jaringan) supaya bisa diuji otomatis.

function usernameOf(data) {
  if (!data || typeof data !== 'object') return '';
  const candidates = [
    data.user && data.user.uniqueId,
    data.user && data.user.displayId,
    data.uniqueId,
    data.displayId,
    data.user && data.user.nickname,
    data.nickname,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim().replace(/^@/, '').slice(0, 32);
  }
  return '';
}

function giftNameOf(data) {
  const candidates = [
    data.extendedGiftInfo && data.extendedGiftInfo.name,
    data.extendedGiftInfo && data.extendedGiftInfo.giftName,
    data.giftDetails && data.giftDetails.giftName,
    data.giftName,
    data.gift && data.gift.name,
  ];
  for (const c of candidates) if (typeof c === 'string' && c.trim()) return c.trim();
  return '';
}

function giftCoinsOf(data) {
  const candidates = [
    data.extendedGiftInfo && data.extendedGiftInfo.diamondCount,
    data.extendedGiftInfo && data.extendedGiftInfo.cost,
    data.giftDetails && data.giftDetails.diamondCount,
    data.diamondCount,
    data.gift && data.gift.diamondCount,
  ];
  for (const c of candidates) {
    const n = Number(c);
    if (Number.isFinite(n) && n > 0) return Math.floor(n);
  }
  return 0;
}

function isOrangeHeartGift(data) {
  const name = giftNameOf(data).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return (
    name === 'heart me' ||
    name.includes('heart me') ||
    name.includes('love oranye') ||
    name.includes('hati oranye') ||
    name.includes('orange heart')
  );
}

// Mengembalikan event game, atau null bila event harus diabaikan
// (misalnya gift streak yang belum selesai agar tidak terhitung dobel).
function mapGift(data) {
  const username = usernameOf(data);
  if (!username) return null;
  if (isOrangeHeartGift(data)) {
    return { type: 'orangeHeart', username, giftName: giftNameOf(data) };
  }
  const giftType = Number(
    (data.giftDetails && data.giftDetails.giftType) ??
    (data.extendedGiftInfo && data.extendedGiftInfo.giftType) ??
    data.giftType ?? 0
  );
  const combo = Boolean(
    (data.giftDetails && data.giftDetails.combo) ||
    (data.extendedGiftInfo && data.extendedGiftInfo.combo) ||
    giftType === 1
  );
  const repeatCount = Math.max(1, Math.floor(Number(data.repeatCount) || 1));
  const repeatEnd = Number(data.repeatEnd);
  // Gift streak/combo: TikTok mengirim banyak event selama streak berjalan.
  // Hanya hitung sekali saat streak selesai (repeatEnd = 1), total = koin x repeatCount.
  if (combo && repeatEnd !== 1) return null;
  const perGift = giftCoinsOf(data);
  if (perGift <= 0) return null;
  return {
    type: 'gift',
    username,
    coins: perGift * repeatCount,
    giftName: giftNameOf(data),
    repeatCount,
  };
}

function mapLike(data) {
  const username = usernameOf(data);
  if (!username) return null;
  let count = Math.floor(Number(data.likeCount) || 0);
  if (count <= 0) count = 1;
  if (count > 10000) count = 10000;
  return { type: 'like', username, count, totalLikeCount: Number(data.totalLikeCount) || null };
}

function mapSocial(data, forcedType) {
  const username = usernameOf(data);
  if (!username) return null;
  if (forcedType === 'follow' || forcedType === 'share') return { type: forcedType, username };
  const haystack = [
    data.displayType,
    data.action,
    data.shareType,
    data.label,
    data.common && data.common.displayText && data.common.displayText.defaultPattern,
  ].filter(Boolean).join(' ').toLowerCase();
  if (haystack.includes('follow')) return { type: 'follow', username };
  if (haystack.includes('share')) return { type: 'share', username, count: 1 };
  return null;
}

function mapViewer(data, source) {
  const username = usernameOf(data);
  if (!username) return null;
  return { type: 'viewer', username, source: source || 'member' };
}

module.exports = { usernameOf, giftNameOf, giftCoinsOf, isOrangeHeartGift, mapGift, mapLike, mapSocial, mapViewer };
