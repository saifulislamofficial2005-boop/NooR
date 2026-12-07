import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  CONTENT_PROVENANCE_REGISTRY,
  MASTER_ROADMAP,
  PROHIBITED_PRODUCT_SCOPES,
} from '../src/shared/provenance.ts';
import {
  validateGuestBackupPayload,
  validateMosqueSearchRequest,
} from '../src/shared/validation.ts';
import {
  createDefaultGuestState,
  loadGuestStateFromStorage,
  parseGuestBackupJson,
  saveGuestStateToStorage,
  serializeGuestBackup,
} from '../src/state/guestStore.ts';
import { createApp, extractMapsPlaces } from '../server.ts';

test('Content provenance registry enforces sacred content verification gate', () => {
  const quranArabic = CONTENT_PROVENANCE_REGISTRY.find(
    (r) => r.category === 'quran_arabic'
  );
  assert.ok(quranArabic, 'Quran Arabic provenance record must exist');
  assert.equal(
    quranArabic.status,
    'verified',
    'Quran Arabic text must be verified in Command 2'
  );
  assert.ok(
    quranArabic.checksum && /^[0-9a-f]{64}$/i.test(quranArabic.checksum),
    'Quran Arabic provenance record must include a valid SHA-256 checksum'
  );

  const hadithRecord = CONTENT_PROVENANCE_REGISTRY.find(
    (r) => r.category === 'hadith'
  );
  assert.ok(hadithRecord, 'Hadith provenance record must exist');
  assert.equal(
    hadithRecord.status,
    'verified',
    'Hadith, Tafsir, and Dua dataset is verified in Command 5'
  );

  const mapsRecord = CONTENT_PROVENANCE_REGISTRY.find(
    (r) => r.category === 'maps_grounding'
  );
  assert.ok(mapsRecord, 'Maps grounding provenance record must exist');
  assert.equal(mapsRecord.status, 'active_live_grounding');

  // Ensure exactly 6 Master Commands exist (never a 7th)
  assert.equal(MASTER_ROADMAP.length, 6);

  // Ensure zero prohibited LMS/Admin terms appear in provenance record IDs
  const allIds = CONTENT_PROVENANCE_REGISTRY.map((r) => r.id.toLowerCase());
  for (const forbidden of PROHIBITED_PRODUCT_SCOPES) {
    assert.ok(
      !allIds.some((id) => id.includes(forbidden)),
      `Prohibited scope ${forbidden} must never exist`
    );
  }
});

test('Guest local storage round-trip, backup serialization, and schema validation', () => {
  const memory = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
  };

  const initial = createDefaultGuestState();
  initial.preferences.locale = 'en';
  initial.preferences.theme = 'dark';
  initial.preferences.arabicFontSize = 38;
  initial.amalLogs['2026-12-05'] = ['salah-five-daily'];

  assert.equal(saveGuestStateToStorage(mockStorage, initial), true);

  const loaded = loadGuestStateFromStorage(mockStorage);
  assert.equal(loaded.preferences.locale, 'en');
  assert.equal(loaded.preferences.theme, 'dark');
  assert.equal(loaded.preferences.arabicFontSize, 38);
  assert.deepEqual(loaded.amalLogs['2026-12-05'], ['salah-five-daily']);

  // Export & import backup JSON
  const jsonText = serializeGuestBackup(loaded);
  const parsed = parseGuestBackupJson(jsonText);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data?.preferences.theme, 'dark');

  // Out-of-range values are safely clamped
  const clamped = validateGuestBackupPayload({
    ...loaded,
    preferences: { ...loaded.preferences, arabicFontSize: 999, translationFontSize: 2 },
  });
  assert.equal(clamped.ok, true);
  assert.equal(clamped.data?.preferences.arabicFontSize, 46);
  assert.equal(clamped.data?.preferences.translationFontSize, 14);

  // Invalid schema version is rejected
  const bad = validateGuestBackupPayload({ schemaVersion: 99 });
  assert.equal(bad.ok, false);
});

test('Mosque search input validation accepts valid queries/coords and rejects invalid payloads', () => {
  assert.equal(validateMosqueSearchRequest({ query: 'Dhaka', locale: 'bn' }).ok, true);
  assert.equal(
    validateMosqueSearchRequest({ latitude: 23.7465, longitude: 90.376, locale: 'en' }).ok,
    true
  );
  assert.equal(validateMosqueSearchRequest({}).ok, false);
  assert.equal(validateMosqueSearchRequest({ query: '   ' }).ok, false);
  assert.equal(
    validateMosqueSearchRequest({ latitude: 120, longitude: 90 }).ok,
    false
  );
  assert.equal(
    validateMosqueSearchRequest({ query: 'a'.repeat(130) }).ok,
    false
  );
});

test('extractMapsPlaces safely extracts https Google Maps URLs and rejects unsafe schemes', () => {
  const places = extractMapsPlaces([
    {
      maps: {
        title: 'Baitul Mukarram National Mosque',
        uri: 'https://maps.google.com/?cid=12345',
        placeAnswerSources: {
          reviewSnippets: [{ content: 'Spacious central mosque in Dhaka.' }],
        },
      },
    },
    {
      maps: {
        title: 'Duplicate Link',
        uri: 'https://maps.google.com/?cid=12345',
      },
    },
    {
      maps: {
        title: 'Malicious Link',
        uri: 'javascript:alert(1)',
      },
    },
  ]);

  assert.equal(places.length, 1);
  assert.equal(places[0].title, 'Baitul Mukarram National Mosque');
  assert.equal(places[0].uri, 'https://maps.google.com/?cid=12345');
  assert.deepEqual(places[0].reviewSnippets, ['Spacious central mosque in Dhaka.']);
});

test('Express API endpoints return health, provenance, security headers, and validate mosque input', async () => {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-powered-by'), null);
    const healthJson = (await healthRes.json()) as Record<string, unknown>;
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.app, 'NOOR');

    const provRes = await fetch(`${baseUrl}/api/provenance`);
    assert.equal(provRes.status, 200);
    const provJson = (await provRes.json()) as {
      policy: Record<string, boolean>;
      records: unknown[];
    };
    assert.equal(provJson.policy.noAiGeneratedScripture, true);
    assert.equal(provJson.policy.noAdminOrLmsFeatures, true);
    assert.ok(provJson.records.length >= 6);

    const badMosqueRes = await fetch(`${baseUrl}/api/maps/mosques`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '' }),
    });
    assert.equal(badMosqueRes.status, 400);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
