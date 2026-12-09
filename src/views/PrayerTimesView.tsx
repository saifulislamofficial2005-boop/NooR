import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Compass,
  LocateFixed,
  MapPin,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CALCULATION_METHODS,
  GLOBAL_PRESET_CITIES,
  PRESET_CITIES,
  computeDailyPrayerTimes,
  formatCountdown,
  formatPrayerHour,
  getNextPrayerCountdown,
  type AsrMadhhab,
  type CalculationMethodId,
  type WaqtKey,
} from '../shared/prayerTimes';
import {
  BANGLADESH_64_DISTRICTS,
  BANGLADESH_DIVISIONS,
} from '../shared/bangladeshDistricts';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { ReminderSettingsPanel } from '../components/reminders/ReminderSettingsPanel';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

export function PrayerTimesView() {
  const {
    locale,
    state,
    activeCoords,
    detectCurrentLocation,
    navigate,
    updatePreferences,
    setSalatStatus,
  } = useApp();

  const method = state.preferences.prayerMethod;
  const madhhab = state.preferences.asrMadhhab;
  const [locating, setLocating] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const times = useMemo(
    () =>
      computeDailyPrayerTimes({
        date: now,
        lat: activeCoords.lat,
        lng: activeCoords.lng,
        utcOffsetHours: activeCoords.utcOffsetHours,
        method,
        madhhab,
      }),
    [now, activeCoords, method, madhhab]
  );

  const countdown = useMemo(() => getNextPrayerCountdown(times, now), [times, now]);
  const today = getTodayDateKey();
  const todayIbadah = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);

  const selectCity = (cityId: string) => {
    const c = PRESET_CITIES.find((item) => item.id === cityId);
    if (!c) return;
    updatePreferences({
      savedCity: `${c.nameEn}, ${c.countryEn}`,
      savedLat: undefined,
      savedLng: undefined,
      savedUtcOffset: undefined,
    });
  };

  const useGpsLocation = async () => {
    setLocating(true);
    try {
      await detectCurrentLocation();
    } finally {
      setLocating(false);
    }
  };

  const fivePrayers: Array<{
    key: WaqtKey;
    nameBn: string;
    nameEn: string;
    hour: number;
  }> = [
    { key: 'fajr', nameBn: 'ফজর', nameEn: 'Fajr', hour: times.fajr },
    { key: 'dhuhr', nameBn: 'যোহর', nameEn: 'Dhuhr', hour: times.dhuhr },
    { key: 'asr', nameBn: 'আসর', nameEn: 'Asr', hour: times.asr },
    { key: 'maghrib', nameBn: 'মাগরিব', nameEn: 'Maghrib', hour: times.maghrib },
    { key: 'isha', nameBn: 'এশা', nameEn: 'Isha', hour: times.isha },
  ];

  const weekSchedule = useMemo(() => {
    const rows = [];
    for (let i = 0; i < 7; i += 1) {
      const dt = new Date(now);
      dt.setDate(now.getDate() + i);
      const dayTimes = computeDailyPrayerTimes({
        date: dt,
        lat: activeCoords.lat,
        lng: activeCoords.lng,
        utcOffsetHours: activeCoords.utcOffsetHours,
        method,
        madhhab,
      });
      rows.push({
        date: dt,
        label: new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-US', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }).format(dt),
        times: dayTimes,
      });
    }
    return rows;
  }, [now, activeCoords, method, madhhab, locale]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'নামাজের সময়সূচি' : 'Prayer Times'}
        subtitle={
          locale === 'bn'
            ? 'আপনার শহর বা বর্তমান অবস্থান অনুযায়ী ৫ ওয়াক্ত নামাজ, সেহরি, ইফতার ও তাহাজ্জুদের সময়সূচি।'
            : 'Daily five prayer times, Sehri, Iftar, sunrise, and Tahajjud for your city or location.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate({ tab: 'more', sub: 'ramadan' })}
            >
              <Calendar className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{locale === 'bn' ? 'রমজান ক্যালেন্ডার' : 'Ramadan'}</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate({ tab: 'more', sub: 'qibla' })}
            >
              <Compass className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{locale === 'bn' ? 'কিবলা' : 'Qibla'}</span>
            </Button>
          </div>
        }
      />

      {/* Live Next Waqt Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] p-5 text-[#FAF8F2] sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#D8C289]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'bn' ? activeCoords.labelBn : activeCoords.labelEn}</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              {locale === 'bn'
                ? `পরবর্তী ওয়াক্ত: ${countdown.nextNameBn}`
                : `Next Prayer: ${countdown.nextNameEn}`}
            </h2>
            <p className="mt-1 text-sm text-[#D7E6E0] tabular-nums">
              {locale === 'bn' ? 'শুরু হবে ' : 'Starts at '}
              <strong className="text-white">{formatPrayerHour(countdown.nextTimeFloat, locale)}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 text-left sm:text-right">
            <div className="text-xs text-[#D8C289]">
              {locale === 'bn' ? 'বাকি সময়' : 'Time Remaining'}
            </div>
            <div className="mt-1 font-display text-3xl font-bold tracking-tight text-white tabular-nums">
              {formatCountdown(countdown.remainingSeconds, locale)}
            </div>
          </div>
        </div>

        {/* Special Times Row */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 sm:grid-cols-4">
          {[
            {
              labelBn: 'সেহরি শেষ',
              labelEn: 'Sehri Ends',
              time: formatPrayerHour(times.sehriEnd, locale),
            },
            {
              labelBn: 'সূর্যোদয়',
              labelEn: 'Sunrise',
              time: formatPrayerHour(times.sunrise, locale),
            },
            {
              labelBn: 'ইফতার / মাগরিব',
              labelEn: 'Iftar / Maghrib',
              time: formatPrayerHour(times.iftar, locale),
            },
            {
              labelBn: 'তাহাজ্জুদ (শেষ তৃতীয়াংশ)',
              labelEn: 'Tahajjud (Last Third)',
              time: formatPrayerHour(times.tahajjud, locale),
            },
          ].map((item) => (
            <div key={item.labelEn} className="rounded-xl bg-white/8 px-3 py-2.5">
              <div className="text-[11px] text-[#C8DDD5]">
                {locale === 'bn' ? item.labelBn : item.labelEn}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">{item.time}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Today's 5 Waqt Schedule + Direct Mark Prayed */}
      <SurfaceCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? 'আজকের ৫ ওয়াক্ত নামাজ' : "Today's Five Daily Prayers"}
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            {locale === 'bn' ? 'নামাজ পড়ে থাকলে ট্যাপ করে টিক দিন' : 'Tap to mark as prayed'}
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {fivePrayers.map((p) => {
            const isNext = countdown.nextWaqt === p.key;
            const status = todayIbadah[p.key];
            const isPrayed = status === 'prayed' || status === 'qaza_done';
            return (
              <div
                key={p.key}
                className={`flex min-h-[60px] items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 ${
                  isNext ? 'text-[var(--brand-primary)]' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isNext
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                    }`}
                  >
                    {p.key === 'fajr' || p.key === 'isha' ? (
                      <Moon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Sun className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
                      <span>{locale === 'bn' ? p.nameBn : p.nameEn}</span>
                      {isNext && (
                        <span className="text-xs font-medium text-[var(--brand-primary)]">
                          · {locale === 'bn' ? 'পরবর্তী ওয়াক্ত' : 'Upcoming'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] tabular-nums">
                      {formatPrayerHour(p.hour, locale)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSalatStatus(today, p.key, isPrayed ? 'unmarked' : 'prayed')}
                  aria-pressed={isPrayed}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isPrayed
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isPrayed
                      ? locale === 'bn'
                        ? 'আদায় হয়েছে'
                        : 'Prayed'
                      : locale === 'bn'
                      ? 'আদায় করুন'
                      : 'Mark Prayed'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </SurfaceCard>

      {/* Complete Nafl & 3 Forbidden (Makruh) Prayer Windows */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SurfaceCard className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'নফল নামাজের উত্তম সময়সূচি' : 'Recommended Nafl Prayer Windows'}
            </h2>
          </div>
          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {[
              {
                nameBn: 'তাহাজ্জুদ (শেষ তৃতীয়াংশ)',
                nameEn: 'Tahajjud (Last Third of Night)',
                descBn: 'ফজরের আগে শ্রেষ্ঠ নফল ইবাদতের সময়',
                descEn: 'Best night prayer window before Fajr',
                time: `${formatPrayerHour(times.tahajjud, locale)} – ${formatPrayerHour(times.sehriEnd, locale)}`,
              },
              {
                nameBn: 'ইশরাক নামাজ',
                nameEn: 'Ishraq Prayer',
                descBn: 'সূর্যোদয়ের ১৫ মিনিট পর থেকে (২–৪ রাকাত)',
                descEn: '15 mins after sunrise (2–4 rakats)',
                time: `${formatPrayerHour(times.ishraq, locale)} – ${formatPrayerHour(times.chashtStart, locale)}`,
              },
              {
                nameBn: 'চাশত / দোহা নামাজ',
                nameEn: 'Chasht / Duha Prayer',
                descBn: 'বেলা বাড়ার পর যাওয়ালের আগ পর্যন্ত (২–৮ রাকাত)',
                descEn: 'Mid-morning until before Zawal (2–8 rakats)',
                time: `${formatPrayerHour(times.chashtStart, locale)} – ${formatPrayerHour(times.chashtEnd, locale)}`,
              },
              {
                nameBn: 'আওয়াবিন নামাজ',
                nameEn: 'Awwabin Prayer',
                descBn: 'মাগরিবের সুন্নতের পর এশার আগ পর্যন্ত (৬ রাকাত)',
                descEn: 'After Maghrib Sunnah until Isha (6 rakats)',
                time: `${formatPrayerHour(times.awwabinStart, locale)} – ${formatPrayerHour(times.awwabinEnd, locale)}`,
              },
            ].map((item) => (
              <div key={item.nameEn} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <div className="font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? item.nameBn : item.nameEn}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {locale === 'bn' ? item.descBn : item.descEn}
                  </div>
                </div>
                <span className="shrink-0 font-semibold text-[var(--brand-primary)] tabular-nums">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard className="space-y-3 border-amber-500/30">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'নামাজ পড়ার নিষিদ্ধ (মাকরুহ) ৩টি সময়'
                : '3 Forbidden (Makruh) Prayer Windows'}
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {locale === 'bn'
              ? 'সহীহ মুসলিম (৮৩১) অনুযায়ী এই ৩টি সংক্ষিপ্ত সময়ে যেকোনো নামাজ (জানাজা ও সিজদায়ে তিলাওয়াতসহ) পড়া নিষেধ:'
              : 'Per Sahih Muslim (831), avoid performing voluntary or funeral prayers during these 3 brief solar windows:'}
          </p>
          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {[
              {
                nameBn: '১. সূর্যোদয়ের সময়',
                nameEn: '1. Sunrise Window',
                noteBn: 'সূর্য উদয় থেকে ১৫ মিনিট পর্যন্ত',
                noteEn: 'From sunrise until ~15 mins after',
                time: `${formatPrayerHour(times.sunrise, locale)} – ${formatPrayerHour(times.ishraq, locale)}`,
              },
              {
                nameBn: '২. ঠিক দ্বিপ্রহর (যাওয়াল)',
                nameEn: '2. Solar Zenith (Zawal)',
                noteBn: 'যোহরের ঠিক আগে সূর্য মধ্যাকাশে থাকাকালে',
                noteEn: 'Brief ~10 mins directly before Dhuhr',
                time: `${formatPrayerHour(times.zawalStart, locale)} – ${formatPrayerHour(times.zawalEnd, locale)}`,
              },
              {
                nameBn: '৩. সূর্যাস্তের সময়',
                nameEn: '3. Sunset Window',
                noteBn: 'সূর্য লাল হয়ে অস্ত যাওয়ার পূর্বের ১৫ মিনিট (সেদিনের আসর ব্যতীত)',
                noteEn: '~15 mins before sunset (except same-day Asr)',
                time: `${formatPrayerHour(times.sunsetMakruhStart, locale)} – ${formatPrayerHour(times.maghrib, locale)}`,
              },
            ].map((item) => (
              <div key={item.nameEn} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <div className="font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? item.nameBn : item.nameEn}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {locale === 'bn' ? item.noteBn : item.noteEn}
                  </div>
                </div>
                <span className="shrink-0 font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>

      {/* City (All 64 Districts of Bangladesh + Global), Madhhab & Calculation Method Settings */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {locale === 'bn'
              ? '৬৪ জেলা ও বিশ্ব শহর নির্বাচন ও হিসাবের নিয়ম'
              : 'All 64 Bangladesh Districts, Global Cities & Calculation Settings'}
          </h2>
          <Button variant="secondary" size="sm" disabled={locating} onClick={() => void useGpsLocation()}>
            <LocateFixed className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>
              {locating
                ? locale === 'bn'
                  ? 'লোকেশন নেওয়া হচ্ছে…'
                  : 'Locating…'
                : locale === 'bn'
                ? 'বর্তমান লোকেশন ব্যবহার করুন'
                : 'Use Current Location'}
            </span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="prayer-city-select" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {locale === 'bn' ? 'বাংলাদেশের ৬৪ জেলা / বিশ্ব শহর' : '64 Bangladesh Districts / World Cities'}
            </label>
            <select
              id="prayer-city-select"
              value={PRESET_CITIES.find((c) => c.lat === activeCoords.lat && c.lng === activeCoords.lng)?.id ?? 'dhaka'}
              onChange={(e) => selectCity(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              {BANGLADESH_DIVISIONS.map((div) => (
                <optgroup
                  key={div.id}
                  label={locale === 'bn' ? div.nameBn : div.nameEn}
                >
                  {BANGLADESH_64_DISTRICTS.filter((d) => d.division === div.id).map((city) => (
                    <option key={city.id} value={city.id}>
                      {locale === 'bn' ? city.nameBn : city.nameEn}
                    </option>
                  ))}
                </optgroup>
              ))}
              <optgroup label={locale === 'bn' ? 'আন্তর্জাতিক শহরসমূহ' : 'International Cities'}>
                {GLOBAL_PRESET_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {locale === 'bn'
                      ? `${city.nameBn} (${city.countryBn})`
                      : `${city.nameEn} (${city.countryEn})`}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label htmlFor="prayer-madhhab-select" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {locale === 'bn' ? 'আসর নামাজের মাযহাব' : 'Asr Juristic Method'}
            </label>
            <select
              id="prayer-madhhab-select"
              value={madhhab}
              onChange={(e) => updatePreferences({ asrMadhhab: e.target.value as AsrMadhhab })}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              <option value="hanafi">{locale === 'bn' ? 'হানাফি (বাংলাদেশ ও উপমহাদেশ)' : 'Hanafi'}</option>
              <option value="standard">{locale === 'bn' ? 'শাফেয়ি / মালিকি / হাম্বলি' : "Shafi'i / Standard"}</option>
            </select>
          </div>

          <div>
            <label htmlFor="prayer-method-select" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {locale === 'bn' ? 'ক্যালকুলেশন পদ্ধতি' : 'Calculation Method'}
            </label>
            <select
              id="prayer-method-select"
              value={method}
              onChange={(e) =>
                updatePreferences({ prayerMethod: e.target.value as CalculationMethodId })
              }
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              {Object.values(CALCULATION_METHODS).map((m) => (
                <option key={m.id} value={m.id}>
                  {locale === 'bn' ? m.nameBn : m.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>
      </SurfaceCard>

      {/* Prayer, Adhan, Quran & Dua Reminders Panel */}
      <ReminderSettingsPanel />

      {/* 7-Day Upcoming Schedule */}
      <SurfaceCard className="space-y-3 overflow-x-auto">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? 'আগামী ৭ দিনের সময়সূচি' : '7-Day Prayer Schedule'}
          </h2>
        </div>
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              <th className="py-2 pr-3 font-medium">{locale === 'bn' ? 'তারিখ' : 'Date'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'ফজর' : 'Fajr'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'সূর্যোদয়' : 'Sunrise'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'যোহর' : 'Dhuhr'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'আসর' : 'Asr'}</th>
              <th className="py-2 px-2 font-medium">{locale === 'bn' ? 'মাগরিব' : 'Maghrib'}</th>
              <th className="py-2 pl-2 font-medium">{locale === 'bn' ? 'এশা' : 'Isha'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] tabular-nums">
            {weekSchedule.map((row, idx) => (
              <tr key={row.times.dateKey} className={idx === 0 ? 'bg-[var(--brand-soft)]/50 font-semibold' : ''}>
                <td className="py-2.5 pr-3 text-[var(--text-main)]">{row.label}</td>
                <td className="py-2.5 px-2 text-[var(--text-secondary)]">{formatPrayerHour(row.times.fajr, locale)}</td>
                <td className="py-2.5 px-2 text-[var(--text-secondary)]">{formatPrayerHour(row.times.sunrise, locale)}</td>
                <td className="py-2.5 px-2 text-[var(--text-secondary)]">{formatPrayerHour(row.times.dhuhr, locale)}</td>
                <td className="py-2.5 px-2 text-[var(--text-secondary)]">{formatPrayerHour(row.times.asr, locale)}</td>
                <td className="py-2.5 px-2 text-[var(--text-secondary)]">{formatPrayerHour(row.times.maghrib, locale)}</td>
                <td className="py-2.5 pl-2 text-[var(--text-secondary)]">{formatPrayerHour(row.times.isha, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SurfaceCard>
    </div>
  );
}
