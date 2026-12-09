/**
 * Pure local astronomical Prayer Times & Qibla Calculation Engine.
 * Based on standard NOAA / Islamic astronomical solar position equations.
 * Runs 100% offline with zero network requests.
 */

import type { Locale } from './validation';
import {
  BANGLADESH_64_DISTRICTS,
  type BangladeshDivisionId,
} from './bangladeshDistricts';

export type CalculationMethodId = 'karachi' | 'mwl' | 'isna' | 'makkah' | 'egypt';
export type AsrMadhhab = 'hanafi' | 'standard';

export interface CityPreset {
  id: string;
  division?: BangladeshDivisionId;
  nameBn: string;
  nameEn: string;
  countryBn: string;
  countryEn: string;
  lat: number;
  lng: number;
  utcOffsetHours: number;
}

export interface CalculationMethodConfig {
  id: CalculationMethodId;
  nameBn: string;
  nameEn: string;
  fajrAngle: number;
  ishaAngle?: number;
  ishaMinutesAfterMaghrib?: number;
}

export const CALCULATION_METHODS: Record<CalculationMethodId, CalculationMethodConfig> = {
  karachi: {
    id: 'karachi',
    nameBn: 'ইসলামিক ফাউন্ডেশন / করাচি (বাংলাদেশ ও উপমহাদেশ)',
    nameEn: 'Islamic Foundation / Karachi (South Asia)',
    fajrAngle: 18,
    ishaAngle: 18,
  },
  mwl: {
    id: 'mwl',
    nameBn: 'মুসলিম ওয়ার্ল্ড লীগ (MWL)',
    nameEn: 'Muslim World League (MWL)',
    fajrAngle: 18,
    ishaAngle: 17,
  },
  isna: {
    id: 'isna',
    nameBn: 'ইসনা (উত্তর আমেরিকা)',
    nameEn: 'ISNA (North America)',
    fajrAngle: 15,
    ishaAngle: 15,
  },
  makkah: {
    id: 'makkah',
    nameBn: 'উম্মুল কুরা (মক্কা)',
    nameEn: 'Umm al-Qura (Makkah)',
    fajrAngle: 18.5,
    ishaMinutesAfterMaghrib: 90,
  },
  egypt: {
    id: 'egypt',
    nameBn: 'ইজিপশিয়ান জেনারেল অথরিটি',
    nameEn: 'Egyptian General Authority',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
};

export const GLOBAL_PRESET_CITIES: readonly CityPreset[] = [
  { id: 'makkah', nameBn: 'মক্কা আল-মুকাররামাহ', nameEn: 'Makkah', countryBn: 'সৌদি আরব', countryEn: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, utcOffsetHours: 3 },
  { id: 'madinah', nameBn: 'মদিনা আল-মুনাওয়ারাহ', nameEn: 'Madinah', countryBn: 'সৌদি আরব', countryEn: 'Saudi Arabia', lat: 24.4672, lng: 39.6112, utcOffsetHours: 3 },
  { id: 'riyadh', nameBn: 'রিয়াদ', nameEn: 'Riyadh', countryBn: 'সৌদি আরব', countryEn: 'Saudi Arabia', lat: 24.7136, lng: 46.6753, utcOffsetHours: 3 },
  { id: 'jeddah', nameBn: 'জেদ্দা', nameEn: 'Jeddah', countryBn: 'সৌদি আরব', countryEn: 'Saudi Arabia', lat: 21.4858, lng: 39.1925, utcOffsetHours: 3 },
  { id: 'kolkata', nameBn: 'কলকাতা', nameEn: 'Kolkata', countryBn: 'ভারত', countryEn: 'India', lat: 22.5726, lng: 88.3639, utcOffsetHours: 5.5 },
  { id: 'dubai', nameBn: 'দুবাই', nameEn: 'Dubai', countryBn: 'সংযুক্ত আরব আমিরাত', countryEn: 'UAE', lat: 25.2048, lng: 55.2708, utcOffsetHours: 4 },
  { id: 'doha', nameBn: 'দোহা', nameEn: 'Doha', countryBn: 'কাতার', countryEn: 'Qatar', lat: 25.2854, lng: 51.531, utcOffsetHours: 3 },
  { id: 'london', nameBn: 'লন্ডন', nameEn: 'London', countryBn: 'যুক্তরাজ্য', countryEn: 'United Kingdom', lat: 51.5072, lng: -0.1276, utcOffsetHours: 0 },
  { id: 'newyork', nameBn: 'নিউ ইয়র্ক', nameEn: 'New York', countryBn: 'যুক্তরাষ্ট্র', countryEn: 'USA', lat: 40.7128, lng: -74.006, utcOffsetHours: -5 },
  { id: 'kualalumpur', nameBn: 'কুয়ালালামপুর', nameEn: 'Kuala Lumpur', countryBn: 'মালয়েশিয়া', countryEn: 'Malaysia', lat: 3.139, lng: 101.6869, utcOffsetHours: 8 },
  { id: 'istanbul', nameBn: 'ইস্তাম্বুল', nameEn: 'Istanbul', countryBn: 'তুরস্ক', countryEn: 'Turkey', lat: 41.0082, lng: 28.9784, utcOffsetHours: 3 },
  { id: 'jakarta', nameBn: 'জাকার্তা', nameEn: 'Jakarta', countryBn: 'ইন্দোনেশিয়া', countryEn: 'Indonesia', lat: -6.2088, lng: 106.8456, utcOffsetHours: 7 },
];

export const PRESET_CITIES: readonly CityPreset[] = [
  ...BANGLADESH_64_DISTRICTS,
  ...GLOBAL_PRESET_CITIES,
];

export function matchCityPreset(savedCity: string): CityPreset {
  const lower = savedCity.trim().toLowerCase();
  if (!lower) return PRESET_CITIES[0];
  const found = PRESET_CITIES.find(
    (c) =>
      lower.includes(c.id) ||
      lower.includes(c.nameEn.toLowerCase()) ||
      lower.includes(c.nameBn)
  );
  return found ?? PRESET_CITIES[0];
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function dsin(d: number): number {
  return Math.sin(d * DEG2RAD);
}
function dcos(d: number): number {
  return Math.cos(d * DEG2RAD);
}
function dtan(d: number): number {
  return Math.tan(d * DEG2RAD);
}
function darcsin(x: number): number {
  return Math.asin(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darccos(x: number): number {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darccot(x: number): number {
  return Math.atan(1 / x) * RAD2DEG;
}
function darctan2(y: number, x: number): number {
  return Math.atan2(y, x) * RAD2DEG;
}

function fixAngle(a: number): number {
  return ((a % 360) + 360) % 360;
}

function fixHour(h: number): number {
  return ((h % 24) + 24) % 24;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { decl: number; eqTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15;
  const eqTime = q / 15 - fixHour(RA);
  const decl = darcsin(dsin(e) * dsin(L));
  return { decl, eqTime };
}

function sunAngleTime(
  jd: number,
  lat: number,
  angle: number,
  midDay: number,
  direction: 'ccw' | 'cw'
): number {
  const { decl } = sunPosition(jd);
  const cosVal =
    (-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat));
  // High-latitude safety fallback (1/7th night rule when sun does not reach angle)
  if (cosVal > 1 || cosVal < -1) {
    return direction === 'ccw' ? midDay - 6.5 : midDay + 6.5;
  }
  const t = darccos(cosVal) / 15;
  return midDay + (direction === 'ccw' ? -t : t);
}

function asrTime(jd: number, lat: number, shadowFactor: number, midDay: number): number {
  const { decl } = sunPosition(jd);
  const angle = -darccot(shadowFactor + dtan(Math.abs(lat - decl)));
  return sunAngleTime(jd, lat, angle, midDay, 'cw');
}

export interface DailyPrayerTimes {
  dateKey: string;
  fajr: number; // fractional hours in local timezone
  sehriEnd: number;
  sunrise: number;
  ishraq: number;
  chashtStart: number;
  chashtEnd: number;
  zawalStart: number;
  zawalEnd: number;
  dhuhr: number;
  asr: number;
  sunsetMakruhStart: number;
  maghrib: number;
  iftar: number;
  awwabinStart: number;
  awwabinEnd: number;
  isha: number;
  tahajjud: number;
}

export function computeDailyPrayerTimes(params: {
  date: Date;
  lat: number;
  lng: number;
  utcOffsetHours: number;
  method?: CalculationMethodId;
  madhhab?: AsrMadhhab;
}): DailyPrayerTimes {
  const {
    date,
    lat,
    lng,
    utcOffsetHours,
    method = 'karachi',
    madhhab = 'hanafi',
  } = params;

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const cfg = CALCULATION_METHODS[method];
  const jdBase = julianDate(year, month, day) - lng / (15 * 24);
  const { eqTime } = sunPosition(jdBase + 0.5);
  const midDay = fixHour(12 - eqTime);

  const tzShift = utcOffsetHours - lng / 15;

  const rawFajr = sunAngleTime(jdBase + 5 / 24, lat, cfg.fajrAngle, midDay, 'ccw');
  const rawSunrise = sunAngleTime(jdBase + 6 / 24, lat, 0.833, midDay, 'ccw');
  const rawDhuhr = midDay + 1 / 60; // 1 min past solar zenith
  const rawAsr = asrTime(jdBase + 13 / 24, lat, madhhab === 'hanafi' ? 2 : 1, midDay);
  const rawMaghrib = sunAngleTime(jdBase + 18 / 24, lat, 0.833, midDay, 'cw');
  const rawIsha = cfg.ishaMinutesAfterMaghrib
    ? rawMaghrib + cfg.ishaMinutesAfterMaghrib / 60
    : sunAngleTime(jdBase + 18 / 24, lat, cfg.ishaAngle ?? 18, midDay, 'cw');

  const fajr = fixHour(rawFajr + tzShift);
  const sunrise = fixHour(rawSunrise + tzShift);
  const dhuhr = fixHour(rawDhuhr + tzShift);
  const asr = fixHour(rawAsr + tzShift);
  const maghrib = fixHour(rawMaghrib + tzShift);
  const isha = fixHour(rawIsha + tzShift);

  const sehriEnd = fixHour(fajr - 3 / 60); // 3-min precaution before Fajr
  const ishraq = fixHour(sunrise + 15 / 60);
  // Chasht / Duha: starts ~15–20 mins after Ishraq (or quarter of daylight), ends before Zawal
  const daylightHours = Math.max(8, fixHour(maghrib - sunrise));
  const chashtStart = fixHour(Math.max(ishraq + 15 / 60, sunrise + daylightHours * 0.2));
  const zawalStart = fixHour(dhuhr - 10 / 60);
  const zawalEnd = dhuhr;
  const chashtEnd = zawalStart;
  const sunsetMakruhStart = fixHour(maghrib - 15 / 60);
  const iftar = maghrib;
  const awwabinStart = fixHour(maghrib + 12 / 60);
  const awwabinEnd = isha;

  // Last third of the night (between Maghrib and next Fajr)
  const nightDuration = fixHour(fajr + 24 - maghrib);
  const tahajjud = fixHour(fajr - nightDuration / 3);

  return {
    dateKey,
    fajr,
    sehriEnd,
    sunrise,
    ishraq,
    chashtStart,
    chashtEnd,
    zawalStart,
    zawalEnd,
    dhuhr,
    asr,
    sunsetMakruhStart,
    maghrib,
    iftar,
    awwabinStart,
    awwabinEnd,
    isha,
    tahajjud,
  };
}

export type RamadanAshra = 'rahmat' | 'maghfirah' | 'najat';

export interface RamadanCalendarDay {
  ramadanDay: number; // 1..30
  ashra: RamadanAshra;
  dateKey: string;
  dateObj: Date;
  times: DailyPrayerTimes;
}

/**
 * Generates a full 30-day district-accurate Ramadan Sehri, Fajr, and Iftar calendar
 * grouped into Rahmat (1-10), Maghfirah (11-20), and Najat (21-30).
 */
export function compute30DayRamadanCalendar(params: {
  startDateIso: string; // YYYY-MM-DD of 1st Ramadan
  lat: number;
  lng: number;
  utcOffsetHours: number;
  method?: CalculationMethodId;
  madhhab?: AsrMadhhab;
}): RamadanCalendarDay[] {
  const parts = params.startDateIso.split('-').map(Number);
  const baseDate =
    parts.length === 3 && parts.every(Number.isFinite)
      ? new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0)
      : new Date(2027, 1, 8, 12, 0, 0);

  const days: RamadanCalendarDay[] = [];
  for (let i = 0; i < 30; i += 1) {
    const d = new Date(baseDate.getTime());
    d.setDate(baseDate.getDate() + i);
    const ramadanDay = i + 1;
    const ashra: RamadanAshra =
      ramadanDay <= 10 ? 'rahmat' : ramadanDay <= 20 ? 'maghfirah' : 'najat';
    const times = computeDailyPrayerTimes({
      date: d,
      lat: params.lat,
      lng: params.lng,
      utcOffsetHours: params.utcOffsetHours,
      method: params.method,
      madhhab: params.madhhab,
    });
    days.push({
      ramadanDay,
      ashra,
      dateKey: times.dateKey,
      dateObj: d,
      times,
    });
  }
  return days;
}

export function toBengaliDigits(input: string | number): string {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(input).replace(/\d/g, (d) => bn[Number(d)] ?? d);
}

export function formatPrayerHour(hoursFloat: number, locale: Locale): string {
  const totalMinutes = Math.round(fixHour(hoursFloat) * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const min = totalMinutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(min).padStart(2, '0');
  const suffix =
    locale === 'bn'
      ? h24 < 5
        ? 'ভোর'
        : h24 < 12
        ? 'সকাল'
        : h24 < 15
        ? 'দুপুর'
        : h24 < 18
        ? 'বিকেল'
        : h24 < 20
        ? 'সন্ধ্যা'
        : 'রাত'
      : locale === 'ar'
      ? h24 >= 12
        ? 'م'
        : 'ص'
      : h24 >= 12
      ? 'PM'
      : 'AM';

  if (locale === 'bn') {
    return `${toBengaliDigits(`${h12}:${mm}`)} ${suffix}`;
  }
  return `${h12}:${mm} ${suffix}`;
}

export function formatCompactTime(hoursFloat: number, locale: Locale): string {
  const totalMinutes = Math.round(fixHour(hoursFloat) * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const min = totalMinutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(min).padStart(2, '0');
  const ampm = locale === 'ar' ? (h24 >= 12 ? 'م' : 'ص') : h24 >= 12 ? 'PM' : 'AM';
  if (locale === 'bn') {
    return toBengaliDigits(`${h12}:${mm}`);
  }
  return `${h12}:${mm} ${ampm}`;
}

export type WaqtKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface NextPrayerInfo {
  currentWaqt: WaqtKey;
  nextWaqt: WaqtKey;
  nextNameBn: string;
  nextNameEn: string;
  nextTimeFloat: number;
  remainingSeconds: number;
}

const WAQT_NAMES: Record<WaqtKey, { bn: string; en: string }> = {
  fajr: { bn: 'ফজর', en: 'Fajr' },
  dhuhr: { bn: 'যোহর', en: 'Dhuhr' },
  asr: { bn: 'আসর', en: 'Asr' },
  maghrib: { bn: 'মাগরিব', en: 'Maghrib' },
  isha: { bn: 'এশা', en: 'Isha' },
};

export function getNextPrayerCountdown(
  times: DailyPrayerTimes,
  now: Date
): NextPrayerInfo {
  const nowHours = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const schedule: Array<{ key: WaqtKey; hour: number }> = [
    { key: 'fajr', hour: times.fajr },
    { key: 'dhuhr', hour: times.dhuhr },
    { key: 'asr', hour: times.asr },
    { key: 'maghrib', hour: times.maghrib },
    { key: 'isha', hour: times.isha },
  ];

  for (let i = 0; i < schedule.length; i += 1) {
    if (nowHours < schedule[i].hour) {
      const next = schedule[i];
      const prev = schedule[(i + schedule.length - 1) % schedule.length];
      return {
        currentWaqt: prev.key,
        nextWaqt: next.key,
        nextNameBn: WAQT_NAMES[next.key].bn,
        nextNameEn: WAQT_NAMES[next.key].en,
        nextTimeFloat: next.hour,
        remainingSeconds: Math.max(0, Math.round((next.hour - nowHours) * 3600)),
      };
    }
  }

  // After Isha -> next is tomorrow's Fajr
  const remainingHours = 24 - nowHours + times.fajr;
  return {
    currentWaqt: 'isha',
    nextWaqt: 'fajr',
    nextNameBn: WAQT_NAMES.fajr.bn,
    nextNameEn: WAQT_NAMES.fajr.en,
    nextTimeFloat: times.fajr,
    remainingSeconds: Math.max(0, Math.round(remainingHours * 3600)),
  };
}

export function formatCountdown(totalSeconds: number, locale: Locale): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const raw = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return locale === 'bn' ? toBengaliDigits(raw) : raw;
}

// =========================================================================
// Exact Qibla Bearing & Great-Circle Distance to Kaaba (Makkah)
// =========================================================================
const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export interface QiblaCalculation {
  bearingDegrees: number; // 0..360 clockwise from True North
  distanceKm: number;
  cardinalBn: string;
  cardinalEn: string;
}

export function calculateQiblaDirection(lat: number, lng: number): QiblaCalculation {
  const phi1 = lat * DEG2RAD;
  const phi2 = KAABA_LAT * DEG2RAD;
  const deltaLambda = (KAABA_LNG - lng) * DEG2RAD;

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const bearingDegrees = Math.round(fixAngle(Math.atan2(y, x) * RAD2DEG) * 10) / 10;

  // Haversine distance in km
  const dLat = (KAABA_LAT - lat) * DEG2RAD;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(6371 * c);

  const dirs: Array<{ max: number; bn: string; en: string }> = [
    { max: 22.5, bn: 'উত্তর (N)', en: 'North (N)' },
    { max: 67.5, bn: 'উত্তর-পূর্ব (NE)', en: 'Northeast (NE)' },
    { max: 112.5, bn: 'পূর্ব (E)', en: 'East (E)' },
    { max: 157.5, bn: 'দক্ষিণ-পূর্ব (SE)', en: 'Southeast (SE)' },
    { max: 202.5, bn: 'দক্ষিণ (S)', en: 'South (S)' },
    { max: 247.5, bn: 'দক্ষিণ-পশ্চিম (SW)', en: 'Southwest (SW)' },
    { max: 292.5, bn: 'পশ্চিম (W)', en: 'West (W)' },
    { max: 337.5, bn: 'উত্তর-পশ্চিম (NW)', en: 'Northwest (NW)' },
    { max: 360.1, bn: 'উত্তর (N)', en: 'North (N)' },
  ];
  const dir = dirs.find((d) => bearingDegrees < d.max) ?? dirs[0];

  return {
    bearingDegrees,
    distanceKm,
    cardinalBn: dir.bn,
    cardinalEn: dir.en,
  };
}
