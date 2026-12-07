import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const BLUEPRINT_PATH = path.resolve(process.cwd(), 'firebase-blueprint.json');

test('Firestore security rules satisfy the Eight Pillars and Dirty Dozen invariants', () => {
  assert.ok(fs.existsSync(RULES_PATH), 'firestore.rules must exist');
  assert.ok(fs.existsSync(BLUEPRINT_PATH), 'firebase-blueprint.json must exist');

  const rules = fs.readFileSync(RULES_PATH, 'utf8');
  const blueprint = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, 'utf8')) as {
    entities: Record<string, { required: string[]; properties: Record<string, unknown> }>;
    firestore: Record<string, unknown>;
  };

  // Pillar 1 / Safety Net
  assert.ok(rules.includes("rules_version = '2';"), 'Must use rules_version 2');
  assert.ok(
    rules.includes('match /{document=**} {\n      allow read, write: if false;\n    }'),
    'Must start with default-deny catch-all'
  );

  // Pillar 2: Validation Blueprints exist and are invoked on create/update
  for (const fn of [
    'isValidUserProfile',
    'isValidUserPreferences',
    'isValidDailyIbadahLog',
    'isValidQuranBookmark',
    'isValidReadingProgress',
  ]) {
    assert.ok(rules.includes(`function ${fn}(`), `Missing validator ${fn}`);
  }

  // Pillar 3: Path ID hardening & DateKey validation
  assert.ok(rules.includes('function isValidId(id)'), 'Missing isValidId');
  assert.ok(rules.includes('function isValidDateKey(dateKey)'), 'Missing isValidDateKey');

  // Pillar 4 & 13: Immutability, verified user check, and server timestamp integrity
  assert.ok(rules.includes('request.auth.token.email_verified == true'), 'Must require verified email');
  assert.ok(rules.includes('incoming().updatedAt == request.time'), 'Must enforce server timestamp');
  assert.ok(rules.includes('incoming().ownerId == existing().ownerId'), 'Must enforce ownerId immutability');
  assert.ok(rules.includes('affectedKeys().hasOnly('), 'Must enforce explicit update field allowlists');

  // Pillar 6: PII Isolation (users collection denies list)
  assert.ok(rules.includes('match /users/{userId} {'));
  assert.ok(rules.includes('allow list: if false;'), 'Users collection must deny list');

  // Pillar 8: Secure List Queries (every allow list evaluates resource.data.ownerId)
  const listRules = rules.match(/allow list:[^;]+;/g) ?? [];
  assert.ok(listRules.length > 0);
  for (const lr of listRules) {
    assert.ok(
      lr.includes('if false') || lr.includes('resource.data.ownerId == request.auth.uid'),
      `Insecure list rule detected: ${lr}`
    );
  }

  // All 5 blueprint collections are covered in firestore.rules
  for (const sub of ['match /users/{userId}', 'match /settings/{settingId}', 'match /dailyLogs/{dateKey}', 'match /bookmarks/{bookmarkId}', 'match /readingProgress/{progressId}']) {
    assert.ok(rules.includes(sub), `Missing rules block for ${sub}`);
  }

  // Blueprint defines all 5 entities
  assert.equal(Object.keys(blueprint.entities).length, 5);
  assert.equal(Object.keys(blueprint.firestore).length, 5);

  // Synced 6 Ummah locales and 5 Quran script styles
  assert.ok(
    rules.includes("data.locale in ['bn', 'en', 'ar', 'ur', 'id', 'tr']"),
    'firestore.rules must allow all 6 Ummah locales'
  );
  assert.ok(
    rules.includes(
      "data.quranScriptStyle in ['uthmani', 'indopak', 'noorani_hafezi', 'amiri_classic', 'noto_naskh']"
    ),
    'firestore.rules must allow all 5 Quran script styles'
  );
});
