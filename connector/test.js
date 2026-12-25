'use strict';
const assert = require('assert');
const { mapGift, mapLike, mapSocial, mapViewer } = require('./mapping');

// Penonton hadir
assert.deepStrictEqual(mapViewer({ user: { uniqueId: 'budi123' } }, 'member'),
  { type: 'viewer', username: 'budi123', source: 'member' });

// Gift biasa 5 koin x1
assert.strictEqual(mapGift({
  user: { uniqueId: 'sari' }, repeatCount: 1, repeatEnd: 1,
  giftDetails: { giftName: 'Rose', diamondCount: 5, giftType: 0 },
}).coins, 5);

// Gift streak belum selesai tidak dihitung (anti dobel), selesai dihitung total
assert.strictEqual(mapGift({
  user: { uniqueId: 'andi' }, repeatCount: 7, repeatEnd: 0,
  giftDetails: { giftName: 'Rose', diamondCount: 1, giftType: 1, combo: true },
}), null);
assert.strictEqual(mapGift({
  user: { uniqueId: 'andi' }, repeatCount: 20, repeatEnd: 1,
  giftDetails: { giftName: 'Rose', diamondCount: 1, giftType: 1, combo: true },
}).coins, 20);

// Heart Me = Love Oranye, bukan gift koin biasa
assert.strictEqual(mapGift({
  user: { uniqueId: 'maya' }, repeatCount: 1, repeatEnd: 1,
  extendedGiftInfo: { name: 'Heart Me', diamondCount: 1 },
}).type, 'orangeHeart');

// Like batch
assert.deepStrictEqual(mapLike({ user: { uniqueId: 'rina' }, likeCount: 100, totalLikeCount: 5000 }).count, 100);

// Follow/share dari event turunan dan social mentah
assert.strictEqual(mapSocial({ user: { uniqueId: 'dedi' } }, 'follow').type, 'follow');
assert.strictEqual(mapSocial({ user: { uniqueId: 'dedi' }, displayType: 'pm_mt_guidance_share' }).type, 'share');
assert.strictEqual(mapSocial({ user: { uniqueId: 'dedi' }, displayType: 'pm_main_follow_message_viewer_2' }).type, 'follow');

console.log('Semua uji pemetaan event konektor lulus.');
