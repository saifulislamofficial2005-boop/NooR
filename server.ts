import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { CONTENT_PROVENANCE_REGISTRY, MASTER_ROADMAP } from './src/shared/provenance.ts';
import { validateMosqueSearchRequest } from './src/shared/validation.ts';
import {
  getAllSurahs,
  getJuzDetail,
  getJuzIndex,
  getMushafPage,
  getQuranManifest,
  getSurahDetail,
  searchQuran,
} from './server/quranService.ts';
import type { TranslationEditionId } from './src/shared/quranTypes.ts';
import {
  VERIFIED_RECITERS,
  validateAudioProxyParams,
} from './src/shared/audioCatalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Bounded sliding-window rate limiter to protect quota and prevent unbounded memory growth
const MAX_RATE_BUCKET_KEYS = 2000;

function createSlidingRateLimiter(windowMs: number, maxRequests: number) {
  const bucket = new Map<string, number[]>();

  return function checkLimit(clientKey: string): { allowed: boolean; retryAfterSec?: number } {
    const now = Date.now();

    // Evict stale entries when approaching cap
    if (bucket.size >= MAX_RATE_BUCKET_KEYS && !bucket.has(clientKey)) {
      for (const [key, list] of bucket.entries()) {
        const fresh = list.filter((ts) => now - ts < windowMs);
        if (fresh.length === 0) {
          bucket.delete(key);
        } else {
          bucket.set(key, fresh);
        }
        if (bucket.size < MAX_RATE_BUCKET_KEYS * 0.8) break;
      }
      if (bucket.size >= MAX_RATE_BUCKET_KEYS) {
        const firstKey = bucket.keys().next().value;
        if (firstKey !== undefined) bucket.delete(firstKey);
      }
    }

    const timestamps = (bucket.get(clientKey) ?? []).filter((ts) => now - ts < windowMs);
    if (timestamps.length >= maxRequests) {
      const oldest = timestamps[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
      bucket.set(clientKey, timestamps);
      return { allowed: false, retryAfterSec };
    }
    timestamps.push(now);
    bucket.set(clientKey, timestamps);
    return { allowed: true };
  };
}

const checkMosqueRateLimit = createSlidingRateLimiter(5 * 60 * 1000, 15);
const checkSearchRateLimit = createSlidingRateLimiter(60 * 1000, 120);

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface GroundedPlace {
  title: string;
  uri: string;
  reviewSnippets: string[];
}

export function extractMapsPlaces(groundingChunks: unknown): GroundedPlace[] {
  if (!Array.isArray(groundingChunks)) return [];
  const seen = new Set<string>();
  const places: GroundedPlace[] = [];

  for (const chunk of groundingChunks) {
    if (!chunk || typeof chunk !== 'object') continue;
    const maps = (chunk as Record<string, unknown>).maps;
    if (!maps || typeof maps !== 'object') continue;

    const mapsObj = maps as Record<string, unknown>;
    const uri = typeof mapsObj.uri === 'string' ? mapsObj.uri.trim() : '';
    const title = typeof mapsObj.title === 'string' ? mapsObj.title.trim() : '';

    if (!uri || seen.has(uri)) continue;
    // Allow only standard http/https links (blocks javascript:, data:, vbscript:, etc.)
    if (!/^https?:\/\//i.test(uri)) continue;

    seen.add(uri);

    const reviewSnippets: string[] = [];
    const answerSources = mapsObj.placeAnswerSources as Record<string, unknown> | undefined;
    if (answerSources && Array.isArray(answerSources.reviewSnippets)) {
      for (const snippet of answerSources.reviewSnippets) {
        if (typeof snippet === 'string' && snippet.trim()) {
          reviewSnippets.push(snippet.trim());
        } else if (snippet && typeof snippet === 'object') {
          const text =
            (snippet as Record<string, unknown>).content ??
            (snippet as Record<string, unknown>).text;
          if (typeof text === 'string' && text.trim()) {
            reviewSnippets.push(text.trim());
          }
        }
      }
    }

    places.push({
      title: title || 'Mosque Location',
      uri,
      reviewSnippets: reviewSnippets.slice(0, 2),
    });
  }

  return places;
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Baseline security headers (allow microphone=(self) for private local voice practice & geolocation=(self) for prayer/qibla/mosques)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(self)');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  // Ensure Web App Manifest always resolves with proper MIME type in both dev and production
  app.get('/manifest.webmanifest', (_req: Request, res: Response) => {
    const prodPath = path.resolve(__dirname, 'dist', 'manifest.webmanifest');
    const pubPath = path.resolve(__dirname, 'public', 'manifest.webmanifest');
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(IS_PRODUCTION ? prodPath : pubPath);
  });

  // Google Play Store Trusted Web Activity (TWA) Digital Asset Links endpoint
  app.get('/.well-known/assetlinks.json', (_req: Request, res: Response) => {
    const packageName = process.env.ANDROID_PACKAGE_NAME || 'app.noor.islamic.companion';
    const sha256Fingerprint =
      process.env.ANDROID_SHA256_FINGERPRINT ||
      '00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00';
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.json([
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: packageName,
          sha256_cert_fingerprints: [sha256Fingerprint],
        },
      },
    ]);
  });

  // Play Store & Apple App Store Privacy & Data Safety Policy endpoint
  app.get('/api/privacy', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json({
      app: 'NOOR (নূর) — The Islamic Companion',
      version: '1.0.0',
      policyUpdated: '2026-12-09',
      zeroAds: true,
      zeroDataSale: true,
      guestFirstOffline: true,
      permissions: {
        geolocation:
          'Used strictly on user request to calculate accurate 64-district / local prayer times, Qibla compass bearing, and nearby mosques.',
        microphone:
          'Used strictly on-device via browser SpeechRecognition for Qaida and Surah pronunciation practice. Audio is never uploaded or stored on our servers.',
        notificationsAndAudio:
          'Used strictly on-device for 5-Waqt Adhan alerts, Nafl prayer reminders, and Sehri/Iftar alarms.',
      },
      dataControl: {
        localResetAvailableInApp: true,
        cloudAccountDeletionAvailableInApp: true,
        jsonExportAvailableInApp: true,
      },
    });
  });

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      app: 'NOOR',
      version: '1.0.0',
      mode: 'guest-first-free',
      timestamp: new Date().toISOString(),
    });
  });

  // Content Provenance & Licensing Registry endpoint
  app.get('/api/provenance', (_req: Request, res: Response) => {
    res.json({
      registryVersion: '6.0.0-final',
      policy: {
        noAiGeneratedScripture: true,
        noAdminOrLmsFeatures: true,
        freeTierFirst: true,
      },
      roadmap: MASTER_ROADMAP,
      records: CONTENT_PROVENANCE_REGISTRY,
    });
  });

  // Verified Quran Dataset Endpoints (Zero AI calls, local verified dataset)
  app.get('/api/quran/manifest', (_req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.json(getQuranManifest());
    } catch {
      res.status(503).json({
        code: 'QURAN_DATA_UNAVAILABLE',
        message: 'Verified Quran dataset is not loaded.',
      });
    }
  });

  app.get('/api/quran/surahs', (_req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.json(getAllSurahs());
    } catch {
      res.status(503).json({
        code: 'QURAN_DATA_UNAVAILABLE',
        message: 'Verified Quran dataset is not loaded.',
      });
    }
  });

  app.get('/api/quran/surahs/:number', (req: Request, res: Response) => {
    const surahNumber = Number(req.params.number);
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
      res.status(400).json({
        code: 'INVALID_SURAH',
        message: 'Surah number must be an integer between 1 and 114.',
      });
      return;
    }
    const detail = getSurahDetail(surahNumber);
    if (!detail) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Surah not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json(detail);
  });

  app.get('/api/quran/juz', (_req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.json(getJuzIndex());
    } catch {
      res.status(503).json({
        code: 'QURAN_DATA_UNAVAILABLE',
        message: 'Verified Quran dataset is not loaded.',
      });
    }
  });

  app.get('/api/quran/juz/:number', (req: Request, res: Response) => {
    const juzNumber = Number(req.params.number);
    if (!Number.isInteger(juzNumber) || juzNumber < 1 || juzNumber > 30) {
      res.status(400).json({
        code: 'INVALID_JUZ',
        message: 'Juz number must be an integer between 1 and 30.',
      });
      return;
    }
    const detail = getJuzDetail(juzNumber);
    if (!detail) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Juz not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json(detail);
  });

  app.get('/api/quran/page/:number', (req: Request, res: Response) => {
    const pageNumber = Number(req.params.number);
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 604) {
      res.status(400).json({
        code: 'INVALID_PAGE',
        message: 'Mushaf page must be an integer between 1 and 604.',
      });
      return;
    }
    const detail = getMushafPage(pageNumber);
    if (!detail) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Mushaf page not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json(detail);
  });

  app.get('/api/quran/search', (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkSearchRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        message: 'Too many search requests. Please pause briefly and try again.',
        retryAfterSec: rate.retryAfterSec,
      });
      return;
    }
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : '';
    const rawEd = typeof req.query.edition === 'string' ? req.query.edition : 'bn.bengali';
    const edition: TranslationEditionId =
      rawEd === 'bn.hoque' || rawEd === 'en.sahih' ? rawEd : 'bn.bengali';
    const result = searchQuran(rawQuery, edition, 45);
    res.json(result);
  });

  // Verified Quran Audio Endpoints (Strict Allowlisted Public Reciter CDN Proxy)
  app.get('/api/audio/reciters', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json({
      provider: 'Islamic Network Audio Archive',
      timingModel: 'per-ayah-canonical-files',
      reciters: VERIFIED_RECITERS,
    });
  });

  app.get('/api/audio/ayah/:reciterId/:bitrate/:globalAyah', async (req: Request, res: Response) => {
    const reciterId = String(req.params.reciterId ?? '');
    const bitrate = Number(req.params.bitrate);
    const globalAyah = Number(req.params.globalAyah);

    const validated = validateAudioProxyParams(reciterId, bitrate, globalAyah);
    if (!validated.ok) {
      res.status(400).json({ code: 'INVALID_AUDIO_PARAMS', message: validated.error });
      return;
    }

    try {
      const upstreamHeaders: Record<string, string> = {
        'User-Agent': 'NOOR-Islamic-Companion/1.0',
      };
      const rangeHeader = req.headers.range;
      if (typeof rangeHeader === 'string' && /^bytes=\d*-\d*$/i.test(rangeHeader.trim())) {
        upstreamHeaders.Range = rangeHeader.trim();
      }

      const upstream = await fetch(validated.upstreamUrl, {
        headers: upstreamHeaders,
        signal: AbortSignal.timeout(12000),
      });

      if (!upstream.ok && upstream.status !== 206) {
        res.status(upstream.status === 404 ? 404 : 502).json({
          code: 'AUDIO_UPSTREAM_UNAVAILABLE',
          message: 'Recitation audio could not be retrieved right now.',
        });
        return;
      }

      const rawType = (upstream.headers.get('content-type') || 'audio/mpeg').toLowerCase();
      const safeContentType =
        rawType.startsWith('audio/') || rawType.startsWith('application/octet-stream')
          ? rawType
          : 'audio/mpeg';
      const contentLength = upstream.headers.get('content-length');
      const contentRange = upstream.headers.get('content-range');
      const acceptRanges = upstream.headers.get('accept-ranges') || 'bytes';

      res.status(upstream.status);
      res.setHeader('Content-Type', safeContentType);
      res.setHeader('Accept-Ranges', acceptRanges);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      if (contentLength) res.setHeader('Content-Length', contentLength);
      if (contentRange) res.setHeader('Content-Range', contentRange);

      const arrayBuffer = await upstream.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch {
      res.status(502).json({
        code: 'AUDIO_FETCH_FAILED',
        message: 'Could not reach the recitation audio server.',
      });
    }
  });

  // Verified Authentic Adhan Audio Proxy (Strict Allowlisted Muezzin Sources)
  const VERIFIED_ADHAN_SOURCES: Record<
    string,
    { id: string; nameBn: string; nameEn: string; urls: string[] }
  > = {
    makkah: {
      id: 'makkah',
      nameBn: 'মক্কা শরীফ (মসজিদুল হারাম)',
      nameEn: 'Makkah (Masjid al-Haram)',
      urls: [
        'https://cdn.aladhan.com/audio/adhans/a1.mp3',
        'https://www.islamcan.com/audio/adhan/azan1.mp3',
      ],
    },
    madinah: {
      id: 'madinah',
      nameBn: 'মদিনা শরীফ (মসজিদে নববী)',
      nameEn: 'Madinah (Masjid an-Nabawi)',
      urls: [
        'https://cdn.aladhan.com/audio/adhans/a2.mp3',
        'https://www.islamcan.com/audio/adhan/azan2.mp3',
      ],
    },
    alafasy: {
      id: 'alafasy',
      nameBn: 'শাইখ মিশারী রাশিদ আল-আফাসী',
      nameEn: 'Sheikh Mishary Rashid Alafasy',
      urls: [
        'https://cdn.aladhan.com/audio/adhans/a4.mp3',
        'https://www.islamcan.com/audio/adhan/azan3.mp3',
      ],
    },
  };

  app.get('/api/audio/adhans', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.json({
      adhans: Object.values(VERIFIED_ADHAN_SOURCES).map(({ id, nameBn, nameEn }) => ({
        id,
        nameBn,
        nameEn,
      })),
    });
  });

  app.get('/api/audio/adhan/:muezzin', async (req: Request, res: Response) => {
    const muezzinId = String(req.params.muezzin ?? '').toLowerCase();
    const entry = VERIFIED_ADHAN_SOURCES[muezzinId];
    if (!entry) {
      res.status(400).json({
        code: 'INVALID_MUEZZIN',
        message: 'Unknown Adhan muezzin. Allowed: makkah, madinah, alafasy.',
      });
      return;
    }

    const upstreamHeaders: Record<string, string> = {
      'User-Agent': 'NOOR-Islamic-Companion/1.0',
    };
    const rangeHeader = req.headers.range;
    if (typeof rangeHeader === 'string' && /^bytes=\d*-\d*$/i.test(rangeHeader.trim())) {
      upstreamHeaders.Range = rangeHeader.trim();
    }

    for (const url of entry.urls) {
      try {
        const upstream = await fetch(url, {
          headers: upstreamHeaders,
          signal: AbortSignal.timeout(12000),
        });
        if (!upstream.ok && upstream.status !== 206) continue;

        const rawType = (upstream.headers.get('content-type') || 'audio/mpeg').toLowerCase();
        const safeContentType =
          rawType.startsWith('audio/') || rawType.startsWith('application/octet-stream')
            ? rawType
            : 'audio/mpeg';
        const contentLength = upstream.headers.get('content-length');
        const contentRange = upstream.headers.get('content-range');

        res.status(upstream.status);
        res.setHeader('Content-Type', safeContentType);
        res.setHeader('Accept-Ranges', upstream.headers.get('accept-ranges') || 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=604800');
        if (contentLength) res.setHeader('Content-Length', contentLength);
        if (contentRange) res.setHeader('Content-Range', contentRange);

        const arrayBuffer = await upstream.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));
        return;
      } catch {
        // Try next allowlisted source
      }
    }

    res.status(502).json({
      code: 'ADHAN_AUDIO_UNAVAILABLE',
      message: 'Authentic Adhan audio could not be retrieved right now.',
    });
  });

  // Nearby mosques & Islamic centers lookup
  app.post('/api/maps/mosques', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkMosqueRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        message: 'Too many lookup requests. Please wait a few minutes and try again.',
        retryAfterSec: rate.retryAfterSec,
      });
      return;
    }

    const validation = validateMosqueSearchRequest(req.body);
    if (!validation.ok || !validation.data) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        message: validation.error ?? 'Invalid mosque search request.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'SERVICE_UNAVAILABLE',
        message: 'Nearby mosque search is temporarily unavailable. Please try again later.',
      });
      return;
    }

    const { query, latitude, longitude, locale } = validation.data;
    const locationPhrase = query
      ? `near "${query}"`
      : 'near the provided user coordinates';

    const prompt =
      locale === 'bn'
        ? `Google Maps ডেটা ব্যবহার করে ${locationPhrase} অবস্থিত কাছাকাছি ৫টি পরিচিত মসজিদ বা ইসলামিক সেন্টারের তালিকা দিন। প্রতিটি মসজিদের নাম, সংক্ষিপ্ত এলাকা/ঠিকানা এবং প্রযোজ্য হলে জুমার বা নামাজের সুবিধা সম্পর্কে শুধু যাচাইকৃত ম্যাপ তথ্য বাংলায় সংক্ষেপে লিখুন। কোনো তথ্য অনুমান করবেন না।`
        : `Using Google Maps data, list up to 5 well-known nearby mosques or Islamic centers ${locationPhrase}. For each place, briefly include its name, neighborhood/address, and any verified practical details from Maps. Do not invent unverified details.`;

    try {
      const config: {
        tools: Array<{ googleMaps: Record<string, never> }>;
        toolConfig?: {
          retrievalConfig: {
            latLng: { latitude: number; longitude: number };
          };
        };
      } = {
        tools: [{ googleMaps: {} }],
      };

      if (latitude !== undefined && longitude !== undefined) {
        config.toolConfig = {
          retrievalConfig: {
            latLng: { latitude, longitude },
          },
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config,
      });

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const places = extractMapsPlaces(groundingChunks);
      const summaryMarkdown = (response.text ?? '').trim();

      res.json({
        summary: summaryMarkdown,
        places,
        source: 'Map Directory',
        retrievedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      if (/RESOURCE_EXHAUSTED|429|quota/i.test(errMsg)) {
        res.status(429).json({
          code: 'QUOTA_EXCEEDED',
          message: 'Mosque lookup limit reached for now. Please try again shortly.',
        });
        return;
      }
      if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(errMsg)) {
        res.status(502).json({
          code: 'SERVICE_AUTH_ERROR',
          message: 'Nearby mosque lookup is temporarily unavailable.',
        });
        return;
      }
      res.status(502).json({
        code: 'UPSTREAM_ERROR',
        message: 'Could not load nearby mosques right now. Please try again shortly.',
      });
    }
  });

  // Clean JSON 404 for unknown /api/* routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({
      code: 'API_NOT_FOUND',
      message: 'Requested endpoint does not exist.',
    });
  });

  // Global error handler (prevents leaking stack traces on malformed JSON or runtime errors)
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const syntaxErr = err as { status?: number; type?: string };
    if (syntaxErr && (syntaxErr.status === 400 || syntaxErr.type === 'entity.parse.failed')) {
      res.status(400).json({
        code: 'INVALID_JSON',
        message: 'Malformed JSON request body.',
      });
      return;
    }
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred.',
    });
  });

  return app;
}

async function ensureQuranDatasetOnStartup() {
  const fs = await import('node:fs');
  const completePath = path.resolve(__dirname, 'data/quran/quran-complete.json');
  if (fs.existsSync(completePath)) return;
  console.log('Verified Quran dataset not found on disk. Bootstrapping from canonical source...');
  const { execFile } = await import('node:child_process');
  await new Promise<void>((resolve) => {
    execFile(
      process.execPath,
      ['--import', 'tsx', path.resolve(__dirname, 'scripts/import-quran-data.ts')],
      { cwd: __dirname, timeout: 60000 },
      (err) => {
        if (err) {
          console.error('Automatic Quran dataset bootstrap failed:', err.message);
        } else {
          console.log('Verified Quran dataset bootstrapped successfully.');
        }
        resolve();
      }
    );
  });
}

async function startServer() {
  await ensureQuranDatasetOnStartup();
  const app = createApp();

  if (!IS_PRODUCTION) {
    // HMR is disabled in preview; provide Vite's CSS/client helpers without opening a failing WebSocket.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) { return url; }
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NOOR server running on http://0.0.0.0:${PORT}`);
  });
}

// Start only when executed directly (allows tests to import createApp without binding port)
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer().catch((err) => {
    console.error('Failed to start NOOR server:', err);
    process.exit(1);
  });
}
