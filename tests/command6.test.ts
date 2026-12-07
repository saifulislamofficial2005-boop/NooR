import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { ASMA_UL_HUSNA } from '../src/shared/asmaUlHusnaData.ts';
import { MASTER_ROADMAP } from '../src/shared/provenance.ts';
import { createApp } from '../server.ts';

test('Asma-ul-Husna contains all 99 Beautiful Names sequentially with complete bilingual data', () => {
  assert.equal(ASMA_UL_HUSNA.length, 99);
  for (let i = 0; i < 99; i += 1) {
    const entry = ASMA_UL_HUSNA[i];
    assert.equal(entry.number, i + 1, `Expected name #${i + 1}`);
    assert.ok(entry.arabic.trim().length > 0);
    assert.ok(entry.bnName.trim().length > 0);
    assert.ok(entry.enName.trim().length > 0);
    assert.ok(entry.meaningBn.trim().length > 0);
    assert.ok(entry.meaningEn.trim().length > 0);
  }
});

test('PWA icon assets and mobile meta tags are complete for Android & iOS installability', () => {
  const requiredIcons = [
    'public/pwa-192x192.png',
    'public/pwa-512x512.png',
    'public/pwa-maskable-512x512.png',
    'public/apple-touch-icon.png',
    'public/noor-logo.png',
    'public/favicon.svg',
  ];

  for (const rel of requiredIcons) {
    const full = path.resolve(process.cwd(), rel);
    assert.ok(fs.existsSync(full), `Missing required PWA icon: ${rel}`);
    assert.ok(fs.statSync(full).size > 300, `PWA icon appears empty: ${rel}`);
  }

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('rel="apple-touch-icon"'));
  assert.ok(indexHtml.includes('/apple-touch-icon.png'));
  assert.ok(indexHtml.includes('name="apple-mobile-web-app-capable"'));
  assert.ok(indexHtml.includes('name="mobile-web-app-capable"'));
  assert.ok(indexHtml.includes('name="theme-color"'));

  // All 6 phases marked completed
  assert.equal(MASTER_ROADMAP.length, 6);
  assert.ok(MASTER_ROADMAP.every((step) => step.status === 'completed'));
});

test('Hardened Express API enforces security headers, JSON 404s, malformed JSON handling, and safe error responses', async () => {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // 1. Security headers (microphone=(self) enabled for Voice Practice, camera=() blocked)
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-powered-by'), null);
    const permPolicy = healthRes.headers.get('permissions-policy') ?? '';
    assert.ok(permPolicy.includes('microphone=(self)'), 'microphone=(self) must be allowed for local voice practice');
    assert.ok(permPolicy.includes('geolocation=(self)'), 'geolocation=(self) must be allowed for prayer/qibla/mosques');
    assert.ok(permPolicy.includes('camera=()'), 'camera must remain disabled');

    // 2. Unknown /api/* route returns clean JSON 404 (not HTML)
    const notFoundRes = await fetch(`${baseUrl}/api/non-existent-route`);
    assert.equal(notFoundRes.status, 404);
    const notFoundJson = (await notFoundRes.json()) as { code?: string };
    assert.equal(notFoundJson.code, 'API_NOT_FOUND');

    // 3. Malformed JSON returns clean 400 without stack trace
    const malformedRes = await fetch(`${baseUrl}/api/maps/mosques`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"query": broken-json',
    });
    assert.equal(malformedRes.status, 400);
    const malformedText = await malformedRes.text();
    assert.ok(!malformedText.includes('SyntaxError:'), 'Must not leak stack trace or raw SyntaxError');
    const malformedJson = JSON.parse(malformedText) as { code?: string };
    assert.equal(malformedJson.code, 'INVALID_JSON');

    // 4. Audio proxy blocks path traversal / SSRF payloads
    const ssrfRes = await fetch(`${baseUrl}/api/audio/ayah/..%2F..%2Fetc%2Fpasswd/128/1`);
    assert.equal(ssrfRes.status, 400);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
