# NOOR Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Owner Isolation (Zero-Trust PII)**: Every document under `/users/{userId}` and its subcollections (`settings`, `dailyLogs`, `bookmarks`, `readingProgress`) is strictly readable and writable ONLY by the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. **Master Gate Relational Sync**: No subcollection document (`settings`, `dailyLogs`, `bookmarks`, `readingProgress`) can be created, updated, or read unless the parent `/users/{userId}` profile document exists and its `ownerId == request.auth.uid`.
3. **Immutable Identity & Timestamps**: `ownerId` and `createdAt` cannot be modified after creation. `createdAt` (on create) and `updatedAt` (on create/update) MUST equal `request.time`.
4. **No Shadow Fields or Value Poisoning**: Every create and update runs through a dedicated `isValid[Entity]()` validator enforcing `hasAll`/`hasOnly`, strict types, string `.size()` bounds, integer ranges, enum allowlists, and array length/element-type guards.
5. **Path ID Hardening**: All single-document path IDs (`userId`, `settingId`, `bookmarkId`, `progressId`) must match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), and `dateKey` must match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`.
6. **Zero Blanket List Queries**: `/users/{userId}` denies `list`. Subcollection `list` (`dailyLogs`, `bookmarks`) requires `isVerifiedOwner(userId) && resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Read `/users/uid1/settings/main` with `request.auth == null`.
2. **Unverified Email Spoofing**: Create `/users/uid1` with `email_verified: false`.
3. **Cross-User PII Read**: User `uid2` attempts `get` on `/users/uid1`.
4. **Cross-User Subcollection Hijack**: User `uid2` attempts `list` or `create` on `/users/uid1/dailyLogs/2026-12-06`.
5. **OwnerId Identity Spoofing**: User `uid1` writes `/users/uid1/bookmarks/bm-1-1` with `ownerId: "uid2"`.
6. **Shadow Field Injection**: User `uid1` creates `/users/uid1` with extra ghost field `isAdmin: true`.
7. **Orphaned Subcollection Write**: User `uid1` writes `/users/uid1/settings/main` before `/users/uid1` profile document exists.
8. **Immutable Field Tampering**: User `uid1` updates `/users/uid1/bookmarks/bm-1-1` changing `createdAt` or `ownerId`.
9. **Client Timestamp Forgery**: User `uid1` writes `updatedAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` (`request.time`).
10. **Path ID Poisoning**: User `uid1` writes `/users/uid1/bookmarks/../../../evil` or 200-char junk ID.
11. **Value & Enum Poisoning**: User `uid1` writes `fajr: "invalid_status"` or `surahNumber: 999` or 2KB `note` (> 600 chars).
12. **Array Overflow / Type Poisoning**: User `uid1` writes `completedHabits` with 50 items (> 40) or non-string first element `[123]`.
