import React, { useMemo, useState } from 'react';
import { Calendar, Check, MapPin, MoonStar, Sparkles, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  GLOBAL_PRESET_CITIES,
  PRESET_CITIES,
  compute30DayRamadanCalendar,
  computeDailyPrayerTimes,
  formatPrayerHour,
  matchCityPreset,
  toBengaliDigits,
  type RamadanAshra,
} from '../shared/prayerTimes';
import {
  BANGLADESH_64_DISTRICTS,
  BANGLADESH_DIVISIONS,
} from '../shared/bangladeshDistricts';
import { getRecentDateKeys } from '../shared/ibadahStats';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

const RAMADAN_START_STORAGE_KEY = 'noor_ramadan_start_iso_v1';

function getDefaultRamadanStartIso(): string {
  try {
    const saved = window.localStorage.getItem(RAMADAN_START_STORAGE_KEY);
    if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return '2027-02-08';
}

export function RamadanView() {
  const { locale, state, navigate, toggleDailyIbadahFlag, updatePreferences } = useApp();
  const initialCity = useMemo(
    () => matchCityPreset(state.preferences.savedCity),
    [state.preferences.savedCity]
  );
  const [cityId, setCityId] = useState(initialCity.id);
  const [ramadanStartIso, setRamadanStartIso] = useState<string>(getDefaultRamadanStartIso);
  const [ashraFilter, setAshraFilter] = useState<'all' | RamadanAshra>('all');

  const city = useMemo(
    () => PRESET_CITIES.find((c) => c.id === cityId) ?? PRESET_CITIES[0],
    [cityId]
  );

  const handleCityChange = (nextId: string) => {
    setCityId(nextId);
    const chosen = PRESET_CITIES.find((c) => c.id === nextId);
    if (chosen) {
      updatePreferences({
        savedCity: `${chosen.nameEn}, ${chosen.countryEn}`,
        savedLat: undefined,
        savedLng: undefined,
        savedUtcOffset: undefined,
      });
    }
  };

  const handleStartDateChange = (nextIso: string) => {
    setRamadanStartIso(nextIso);
    try {
      window.localStorage.setItem(RAMADAN_START_STORAGE_KEY, nextIso);
    } catch {
      // ignore storage errors
    }
  };

  const today = getTodayDateKey();
  const todayIbadah = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);
  const last30Keys = useMemo(() => getRecentDateKeys(30, today), [today]);
  const fastedLast30 = useMemo(
    () => last30Keys.filter((k) => state.dailyIbadah[k]?.fastingDone).length,
    [last30Keys, state.dailyIbadah]
  );

  const todayTimes = useMemo(
    () =>
      computeDailyPrayerTimes({
        date: new Date(),
        lat: city.lat,
        lng: city.lng,
        utcOffsetHours: city.utcOffsetHours,
        method: state.preferences.prayerMethod,
        madhhab: state.preferences.asrMadhhab,
      }),
    [city, state.preferences.prayerMethod, state.preferences.asrMadhhab]
  );

  const ramadan30 = useMemo(
    () =>
      compute30DayRamadanCalendar({
        startDateIso: ramadanStartIso,
        lat: city.lat,
        lng: city.lng,
        utcOffsetHours: city.utcOffsetHours,
        method: state.preferences.prayerMethod,
        madhhab: state.preferences.asrMadhhab,
      }),
    [city, ramadanStartIso, state.preferences.prayerMethod, state.preferences.asrMadhhab]
  );

  const visibleDays = useMemo(
    () =>
      ashraFilter === 'all'
        ? ramadan30
        : ramadan30.filter((d) => d.ashra === ashraFilter),
    [ramadan30, ashraFilter]
  );

  const ashraTabs: Array<{
    id: 'all' | RamadanAshra;
    bn: string;
    en: string;
  }> = [
    { id: 'all', bn: 'সম্পূর্ণ ৩০ দিন', en: 'All 30 Days' },
    { id: 'rahmat', bn: 'রহমত (১–১০)', en: 'Rahmat (1–10)' },
    { id: 'maghfirah', bn: 'মাগফিরাত (১১–২০)', en: 'Maghfirah (11–20)' },
    { id: 'najat', bn: 'নাজাত (২১–৩০)', en: 'Najat (21–30)' },
  ];

  const isOddLastTen = (day: number) => day >= 21 && day % 2 === 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'রমজান ৩০ দিনের ক্যালেন্ডার ও রোজা' : '30-Day Ramadan Calendar & Fasting'}
        subtitle={
          locale === 'bn'
            ? 'বাংলাদেশের ৬৪ জেলা ও বিশ্ব শহরের জন্য আলাদা সেহরি-ইফতারের ৩০ দিনের সময়সূচি, রহমত-মাগফিরাত-নাজাত ও রোজা ট্র্যাকার।'
            : 'District-accurate 30-day Sehri & Iftar calendar across all 64 Bangladesh districts and global cities, grouped by Ashra.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
      />

      {/* Sehri & Iftar Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] p-5 text-[#FAF8F2] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#D8C289]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {locale === 'bn'
                  ? `${city.nameBn}, ${city.countryBn}`
                  : `${city.nameEn}, ${city.countryEn}`}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
              {locale === 'bn' ? 'আজকের সেহরি ও ইফতারের সময়' : "Today's Sehri & Iftar"}
            </h2>
          </div>

          <select
            aria-label={locale === 'bn' ? '৬৪ জেলা / শহর নির্বাচন' : 'Select district or city'}
            value={cityId}
            onChange={(e) => handleCityChange(e.target.value)}
            className="min-h-[42px] rounded-xl border border-white/25 bg-white/10 px-3 text-xs font-medium text-white focus:outline-none"
          >
            {BANGLADESH_DIVISIONS.map((div) => (
              <optgroup
                key={div.id}
                label={locale === 'bn' ? div.nameBn : div.nameEn}
                className="text-slate-900"
              >
                {BANGLADESH_64_DISTRICTS.filter((d) => d.division === div.id).map((c) => (
                  <option key={c.id} value={c.id} className="text-slate-900">
                    {locale === 'bn' ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </optgroup>
            ))}
            <optgroup
              label={locale === 'bn' ? 'আন্তর্জাতিক শহরসমূহ' : 'International Cities'}
              className="text-slate-900"
            >
              {GLOBAL_PRESET_CITIES.map((c) => (
                <option key={c.id} value={c.id} className="text-slate-900">
                  {locale === 'bn' ? c.nameBn : c.nameEn}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/10 p-4">
            <div className="flex items-center gap-1.5 text-xs text-[#D8C289]">
              <MoonStar className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? 'সেহরির শেষ সময়' : 'Sehri Ends'}</span>
            </div>
            <div className="mt-1.5 font-display text-2xl font-bold text-white tabular-nums">
              {formatPrayerHour(todayTimes.sehriEnd, locale)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#C8DDD5]">
              {locale === 'bn'
                ? `ফজর শুরু: ${formatPrayerHour(todayTimes.fajr, locale)}`
                : `Fajr starts: ${formatPrayerHour(todayTimes.fajr, locale)}`}
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 p-4">
            <div className="flex items-center gap-1.5 text-xs text-[#D8C289]">
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? 'ইফতারের সময়' : 'Iftar Time'}</span>
            </div>
            <div className="mt-1.5 font-display text-2xl font-bold text-white tabular-nums">
              {formatPrayerHour(todayTimes.iftar, locale)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#C8DDD5]">
              {locale === 'bn' ? 'সূর্যাস্ত / মাগরিবের সাথে সাথে' : 'At sunset / Maghrib'}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-white/10 p-4">
            <div>
              <div className="text-xs text-[#D8C289]">
                {locale === 'bn' ? 'গত ৩০ দিনে রোজা' : 'Fasts in Last 30 Days'}
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                {locale === 'bn' ? `${toBengaliDigits(fastedLast30)} দিন` : `${fastedLast30} days`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleDailyIbadahFlag(today, 'fastingDone')}
              className={`mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                todayIbadah.fastingDone
                  ? 'bg-[#FAF8F2] text-[#0B3D32]'
                  : 'border border-white/30 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>
                {todayIbadah.fastingDone
                  ? locale === 'bn'
                    ? 'আজ রোজা রেখেছি (সংরক্ষিত)'
                    : 'Fasting Today (Logged)'
                  : locale === 'bn'
                  ? 'আজ রোজা রেখেছি'
                  : 'Log Today’s Fast'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Authentic Iftar & Laylatul Qadr Duas */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SurfaceCard className="space-y-2.5">
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? 'ইফতারের বিশুদ্ধ দোয়া' : 'Authentic Iftar Dua'}
          </h2>
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic-quran text-right text-xl leading-loose text-[var(--text-main)]"
          >
            ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ
          </p>
          <p className="text-xs font-medium text-[var(--text-main)]">
            {locale === 'bn'
              ? 'উচ্চারণ: যাহাবায যামাউ ওয়াবতাল্লাতিল উরূকু ওয়া সাবাতাল আজরু ইনশা-আল্লাহ।'
              : 'Dhahaba adh-dhama’u wabtallatil-‘urooqu wa thabatal-ajru in sha Allah.'}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            {locale === 'bn'
              ? 'অর্থ: পিপাসা দূর হলো, শিরা-উপশিরা সিক্ত হলো এবং ইনশা-আল্লাহ প্রতিদান নিশ্চিত হলো। (আবু দাউদ ২৩৫৭)'
              : 'Thirst has gone, veins are moistened, and reward is confirmed, if Allah wills. (Abu Dawud 2357)'}
          </p>
        </SurfaceCard>

        <SurfaceCard className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'লাইলাতুল কদরের দোয়া (শেষ ১০ রাত)' : 'Laylatul Qadr Dua (Last 10 Nights)'}
            </h2>
          </div>
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic-quran text-right text-xl leading-loose text-[var(--text-main)]"
          >
            اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي
          </p>
          <p className="text-xs font-medium text-[var(--text-main)]">
            {locale === 'bn'
              ? 'উচ্চারণ: আল্লাহুম্মা ইন্নাকা আফুউয়ুন তুহিব্বুল আফওয়া ফা’ফু আন্নী।'
              : 'Allahumma innaka ‘Afuwwun tuhibbul-‘afwa fa‘fu ‘anni.'}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            {locale === 'bn'
              ? 'অর্থ: হে আল্লাহ! আপনি ক্ষমাশীল, ক্ষমা করতে ভালোবাসেন; অতএব আমাকে ক্ষমা করে দিন। (তিরমিযি ৩৫১৩)'
              : 'O Allah, You are Pardoning and love to pardon, so pardon me. (Jami‘ at-Tirmidhi 3513)'}
          </p>
        </SurfaceCard>
      </div>

      {/* Full 30-Day District Ramadan Calendar */}
      <SurfaceCard className="space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn'
                ? `${city.nameBn} — সম্পূর্ণ ৩০ দিনের রমজান ক্যালেন্ডার`
                : `${city.nameEn} — Complete 30-Day Ramadan Calendar`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="ramadan-start-date"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              {locale === 'bn' ? '১ম রমজান:' : '1st Ramadan:'}
            </label>
            <input
              id="ramadan-start-date"
              type="date"
              value={ramadanStartIso}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="min-h-[38px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-main)]"
            />
            <Button variant="ghost" size="sm" onClick={() => navigate({ tab: 'amal' })}>
              <span>{locale === 'bn' ? 'আমল লগ' : 'Amal Log'}</span>
            </Button>
          </div>
        </div>

        {/* Ashra Filter Tabs (Rahmat / Maghfirah / Najat) */}
        <div className="flex flex-wrap items-center gap-1.5">
          {ashraTabs.map((tab) => {
            const active = ashraFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAshraFilter(tab.id)}
                className={`min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {locale === 'bn' ? tab.bn : tab.en}
              </button>
            );
          })}
        </div>

        <table className="w-full min-w-[540px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              <th className="py-2 pr-3 font-medium">{locale === 'bn' ? 'রমজান' : 'Ramadan'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'তারিখ' : 'Date'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'সেহরি শেষ' : 'Sehri Ends'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'ফজর শুরু' : 'Fajr'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'ইফতার' : 'Iftar'}</th>
              <th className="py-2 pl-2 font-medium">{locale === 'bn' ? 'আশরা / রোজা' : 'Ashra / Log'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] tabular-nums">
            {visibleDays.map((row) => {
              const isTodayRow = row.dateKey === today;
              const oddQadr = isOddLastTen(row.ramadanDay);
              const fasted = Boolean(state.dailyIbadah[row.dateKey]?.fastingDone);
              const dateLabel = new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-US', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              }).format(row.dateObj);
              const ashraLabel =
                row.ashra === 'rahmat'
                  ? locale === 'bn'
                    ? 'রহমত'
                    : 'Rahmat'
                  : row.ashra === 'maghfirah'
                  ? locale === 'bn'
                    ? 'মাগফিরাত'
                    : 'Maghfirah'
                  : locale === 'bn'
                  ? 'নাজাত'
                  : 'Najat';

              return (
                <tr
                  key={row.ramadanDay}
                  className={
                    isTodayRow
                      ? 'bg-[var(--brand-soft)] font-semibold'
                      : oddQadr
                      ? 'bg-[var(--accent-gold-soft)]/50'
                      : ''
                  }
                >
                  <td className="py-2.5 pr-3 font-semibold text-[var(--text-main)]">
                    {locale === 'bn'
                      ? `${toBengaliDigits(row.ramadanDay)} রমজান`
                      : `Day ${row.ramadanDay}`}
                    {oddQadr && (
                      <span className="ml-1.5 text-[10px] font-semibold text-[var(--accent-gold)]">
                        ★ {locale === 'bn' ? 'কদর' : 'Qadr'}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-2 text-[var(--text-secondary)]">{dateLabel}</td>
                  <td className="py-2.5 px-2 font-medium text-[var(--text-main)]">
                    {formatPrayerHour(row.times.sehriEnd, locale)}
                  </td>
                  <td className="py-2.5 px-2 text-[var(--text-secondary)]">
                    {formatPrayerHour(row.times.fajr, locale)}
                  </td>
                  <td className="py-2.5 px-2 font-semibold text-[var(--brand-primary)]">
                    {formatPrayerHour(row.times.iftar, locale)}
                  </td>
                  <td className="py-2.5 pl-2">
                    <button
                      type="button"
                      onClick={() => toggleDailyIbadahFlag(row.dateKey, 'fastingDone')}
                      className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg border px-2 text-[11px] font-medium cursor-pointer ${
                        fasted
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {fasted && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{fasted ? (locale === 'bn' ? 'রোজা ✓' : 'Fasted') : ashraLabel}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <p className="text-xs text-[var(--text-muted)]">
          {locale === 'bn'
            ? 'দ্রষ্টব্য: ১ম রমজানের তারিখ চাঁদ দেখার ওপর নির্ভরশীল; উপরের তারিখ বক্স থেকে যেকোনো বছরের ১ম রমজান বসালেই আপনার জেলার ৩০ দিনের সময়সূচি স্বয়ংক্রিয়ভাবে হিসাব হয়ে যাবে। সতর্কতামূলকভাবে সেহরির শেষ সময় ফজরের ৩ মিনিট আগে দেখানো হয়েছে।'
            : 'Note: The 1st of Ramadan depends on local moon sighting. Pick the 1st Ramadan date above to automatically generate a 30-day timetable for your district. Sehri end includes a 3-minute precaution before Fajr.'}
        </p>
      </SurfaceCard>
    </div>
  );
}
