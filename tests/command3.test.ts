import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  DEFAULT_RECITER_ID,
  VERIFIED_RECITERS,
  buildAyahAudioApiUrl,
  getGlobalAyahNumber,
  getSurahGlobalRange,
  resolveReciterBitrate,
  validateAudioProxyParams,
} from '../src/shared/audioCatalog.ts';
import { validateGuestBackupPayload } from '../src/shared/validation.ts';
import { JUZ_TRADITIONAL_NAMES, getJuzTraditionalName } from '../src/shared/juzNames.ts';
import { createDefaultGuestState } from '../src/state/guestStore.ts';
import { createApp } from '../server.ts';

test('Verified reciter catalog maps canonical global ayahs (1..6236) and resolves bitrates accurately', () => {
  assert.equal(VERIFIED_RECITERS.length, 7);
  assert.equal(DEFAULT_RECITER_ID, 'ar.alafasy');

  // Bitrate resolution respects lowDataMode while staying within reciter supported bitrates
  assert.equal(resolveReciterBitrate('ar.alafasy', false), 128);
  assert.equal(resolveReciterBitrate('ar.alafasy', true), 64);
  assert.equal(resolveReciterBitrate('ar.abdurrahmaansudais', false), 192);
  assert.equal(resolveReciterBitrate('ar.abdurrahmaansudais', true), 64);
  assert.equal(resolveReciterBitrate('ar.minshawi', true), 128); // Only 128kbps supported

  // Canonical global ayah numbers (Hafs / Kufi numbering)
  assert.equal(getGlobalAyahNumber(1, 1), 1);
  assert.equal(getGlobalAyahNumber(1, 7), 7);
  assert.equal(getGlobalAyahNumber(2, 1), 8);
  assert.equal(getGlobalAyahNumber(2, 255), 262); // Ayat al-Kursi
  assert.equal(getGlobalAyahNumber(114, 6), 6236); // Final ayah of the Quran

  // Out-of-range surah or ayah rejected
  assert.equal(getGlobalAyahNumber(0, 1), null);
  assert.equal(getGlobalAyahNumber(115, 1), null);
  assert.equal(getGlobalAyahNumber(1, 8), null);
  assert.equal(getGlobalAyahNumber(2, 287), null);

  // Surah Al-Mulk (67) has exactly 30 ayahs
  const mulkRange = getSurahGlobalRange(67);
  assert.ok(mulkRange);
  assert.equal(mulkRange.count, 30);
  assert.equal(mulkRange.end - mulkRange.start + 1, 30);

  assert.equal(
    buildAyahAudioApiUrl('ar.alafasy', 128, 262),
    '/api/audio/ayah/ar.alafasy/128/262'
  );
});

test('Audio proxy parameter validation enforces strict SSRF-safe allowlist', () => {
  const valid = validateAudioProxyParams('ar.alafasy', 128, 1);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(
      valid.upstreamUrl,
      'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3'
    );
  }

  // Reject unverified reciter / traversal / SSRF injection
  assert.equal(validateAudioProxyParams('ar.unknown', 128, 1).ok, false);
  assert.equal(validateAudioProxyParams('../etc/passwd', 128, 1).ok, false);
  assert.equal(validateAudioProxyParams('https://evil.example', 128, 1).ok, false);

  // Reject unsupported bitrate for reciter
  assert.equal(validateAudioProxyParams('ar.minshawi', 64, 1).ok, false);
  assert.equal(validateAudioProxyParams('ar.alafasy', 320, 1).ok, false);

  // Reject out-of-range global ayah
  assert.equal(validateAudioProxyParams('ar.alafasy', 128, 0).ok, false);
  assert.equal(validateAudioProxyParams('ar.alafasy', 128, 6237).ok, false);
  assert.equal(validateAudioProxyParams('ar.alafasy', 128, 1.5).ok, false);
});

test('All 30 traditional Juz opening names are complete and mapped 1..30', () => {
  assert.equal(JUZ_TRADITIONAL_NAMES.length, 30);
  for (let i = 1; i <= 30; i += 1) {
    const entry = getJuzTraditionalName(i);
    assert.ok(entry, `Missing Juz ${i}`);
    assert.equal(entry.juzNumber, i);
    assert.ok(entry.arabic.trim().length > 0);
    assert.ok(entry.nameBn.trim().length > 0);
    assert.ok(entry.nameEn.trim().length > 0);
  }
  assert.equal(getJuzTraditionalName(1)?.arabic, 'الٓمٓ');
  assert.equal(getJuzTraditionalName(30)?.arabic, 'عَمَّ');
});

test('Guest backup validation preserves Command 3 audio, script, Mushaf layout, and bookmark page fields', () => {
  const base = createDefaultGuestState();
  base.preferences.selectedReciterId = 'ar.husary';
  base.preferences.audioAutoAdvance = false;
  base.preferences.audioFollowAlongScroll = false;
  base.preferences.quranScriptStyle = 'indopak';
  base.preferences.mushafLayout = 'mushaf_page';
  base.bookmarks.push({
    id: '2:255',
    reference: '2:255',
    surahNumber: 2,
    ayahNumber: 255,
    surahNameBn: 'আল-বাকারা',
    surahNameEn: 'Al-Baqara',
    page: 42,
    note: 'Ayat al-Kursi',
    createdAt: new Date().toISOString(),
  });

  const validRes = validateGuestBackupPayload(base);
  assert.equal(validRes.ok, true);
  assert.equal(validRes.data?.preferences.selectedReciterId, 'ar.husary');
  assert.equal(validRes.data?.preferences.audioAutoAdvance, false);
  assert.equal(validRes.data?.preferences.audioFollowAlongScroll, false);
  assert.equal(validRes.data?.preferences.quranScriptStyle, 'indopak');
  assert.equal(validRes.data?.preferences.mushafLayout, 'mushaf_page');
  assert.equal(validRes.data?.bookmarks[0]?.page, 42);

  // Legacy backup missing Command 3 keys or containing invalid reciter/script falls back cleanly
  const legacyRes = validateGuestBackupPayload({
    ...base,
    preferences: {
      ...base.preferences,
      selectedReciterId: 'not.a.real.reciter',
      audioAutoAdvance: undefined,
      audioFollowAlongScroll: undefined,
      quranScriptStyle: 'invalid_script',
      mushafLayout: 'invalid_layout',
    },
  });
  assert.equal(legacyRes.ok, true);
  assert.equal(legacyRes.data?.preferences.selectedReciterId, DEFAULT_RECITER_ID);
  assert.equal(legacyRes.data?.preferences.audioAutoAdvance, true);
  assert.equal(legacyRes.data?.preferences.audioFollowAlongScroll, true);
  assert.equal(legacyRes.data?.preferences.quranScriptStyle, 'uthmani');
  assert.equal(legacyRes.data?.preferences.mushafLayout, 'cards');
});

test('Express /api/audio/* endpoints serve verified reciter catalog and reject invalid proxy requests', async () => {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const recitersRes = await fetch(`${baseUrl}/api/audio/reciters`);
    assert.equal(recitersRes.status, 200);
    const recitersJson = (await recitersRes.json()) as {
      timingModel: string;
      reciters: Array<{ id: string }>;
    };
    assert.equal(recitersJson.timingModel, 'per-ayah-canonical-files');
    assert.equal(recitersJson.reciters.length, 7);
    assert.ok(recitersJson.reciters.some((r) => r.id === 'ar.alafasy'));

    // Invalid reciter / bitrate / ayah rejected with 400
    const badReciter = await fetch(`${baseUrl}/api/audio/ayah/fake.reciter/128/1`);
    assert.equal(badReciter.status, 400);

    const badBitrate = await fetch(`${baseUrl}/api/audio/ayah/ar.minshawi/64/1`);
    assert.equal(badBitrate.status, 400);

    const badAyah = await fetch(`${baseUrl}/api/audio/ayah/ar.alafasy/128/9999`);
    assert.equal(badAyah.status, 400);

    // Provenance registry reflects verified Command 3 & 4 modules while keeping Command 5+ pending
    const provRes = await fetch(`${baseUrl}/api/provenance`);
    assert.equal(provRes.status, 200);
    const provJson = (await provRes.json()) as {
      records: Array<{ id: string; status: string }>;
    };
    assert.equal(
      provJson.records.find((r) => r.id === 'reciter-audio-catalogue')?.status,
      'verified'
    );
    assert.equal(
      provJson.records.find((r) => r.id === 'ayah-timing-sync')?.status,
      'verified'
    );
    assert.equal(
      provJson.records.find((r) => r.id === 'self-learning-reference')?.status,
      'verified'
    );
    assert.equal(
      provJson.records.find((r) => r.id === 'hadith-tafsir-dua')?.status,
      'verified'
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
