import React, { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Compass, LocateFixed, MapPin, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CALCULATION_METHODS,
  PRESET_CITIES,
  computeDailyPrayerTimes,
  formatCountdown,
  formatPrayerHour,
  getNextPrayerCountdown,
  matchCityPreset,
  type AsrMadhhab,
  type CalculationMethodId,
  type WaqtKey,
} from '../shared/prayerTimes';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

export function PrayerTimesView() {
  const { locale, state, navigate, updatePreferences, setSalatStatus, pushToast } = useApp();

  const matchedCity = useMemo(
    () => matchCityPreset(state.preferences.savedCity),
    [state.preferences.savedCity]
  );

  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    utcOffsetHours: number;
    labelBn: string;
    labelEn: string;
  }>({
    lat: matchedCity.lat,
    lng: matchedCity.lng,
    utcOffsetHours: matchedCity.utcOffsetHours,
    labelBn: `${matchedCity.nameBn}, ${matchedCity.countryBn}`,
    labelEn: `${matchedCity.nameEn}, ${matchedCity.countryEn}`,
  });

  const [method, setMethod] = useState<CalculationMethodId>('karachi');
  const [madhhab, setMadhhab] = useState<AsrMadhhab>('hanafi');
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
        lat: coords.lat,
        lng: coords.lng,
        utcOffsetHours: coords.utcOffsetHours,
        method,
        madhhab,
      }),
    [now, coords, method, madhhab]
  );

  const countdown = useMemo(() => getNextPrayerCountdown(times, now), [times, now]);
  const today = getTodayDateKey();
  const todayIbadah = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);

  const selectCity = (cityId: string) => {
    const c = PRESET_CITIES.find((item) => item.id === cityId);
    if (!c) return;
    setCoords({
      lat: c.lat,
      lng: c.lng,
      utcOffsetHours: c.utcOffsetHours,
      labelBn: `${c.nameBn}, ${c.countryBn}`,
      labelEn: `${c.nameEn}, ${c.countryEn}`,
    });
    updatePreferences({ savedCity: `${c.nameEn}, ${c.countryEn}` });
  };

  const useGpsLocation = () => {
    if (!navigator.geolocation) {
      pushToast(
        locale === 'bn'
          ? 'এই ব্রাউজারে লোকেশন সেন্সর পাওয়া যায়নি। তালিকা থেকে শহর বেছে নিন।'
          : 'Geolocation is not available here. Please select a city from the list.',
        'error'
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const tzHours = -new Date().getTimezoneOffset() / 60;
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          utcOffsetHours: tzHours,
          labelBn: `আপনার বর্তমান অবস্থান (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`,
          labelEn: `Current Location (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`,
        });
        pushToast(
          locale === 'bn'
            ? 'আপনার বর্তমান অবস্থান অনুযায়ী নামাজের সময়সূচি হালনাগাদ হয়েছে।'
            : 'Prayer times updated for your current location.',
          'success'
        );
      },
      () => {
        setLocating(false);
        pushToast(
          locale === 'bn'
            ? 'লোকেশন অনুমতি পাওয়া যায়নি। নিচের তালিকা থেকে আপনার শহর বেছে নিন।'
            : 'Location permission declined. Select your city from the list below.',
          'info'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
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
        lat: coords.lat,
        lng: coords.lng,
        utcOffsetHours: coords.utcOffsetHours,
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
  }, [now, coords, method, madhhab, locale]);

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
          <Button variant="secondary" size="sm" onClick={() => navigate({ tab: 'more', sub: 'qibla' })}>
            <Compass className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{locale === 'bn' ? 'কিবলা' : 'Qibla'}</span>
          </Button>
        }
      />

      {/* Live Next Waqt Banner */}
      <section className="rounded-3xl bg-[#0B3D32] p-5 text-[#FAF8F2] sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#D8C289]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'bn' ? coords.labelBn : coords.labelEn}</span>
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

      {/* City, Madhhab & Calculation Method Settings */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? 'অবস্থান ও হিসাবের নিয়ম' : 'Location & Calculation Settings'}
          </h2>
          <Button variant="secondary" size="sm" disabled={locating} onClick={useGpsLocation}>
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
              {locale === 'bn' ? 'শহর নির্বাচন করুন' : 'Select City'}
            </label>
            <select
              id="prayer-city-select"
              value={PRESET_CITIES.find((c) => c.lat === coords.lat && c.lng === coords.lng)?.id ?? 'dhaka'}
              onChange={(e) => selectCity(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              {PRESET_CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {locale === 'bn' ? `${city.nameBn} (${city.countryBn})` : `${city.nameEn} (${city.countryEn})`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prayer-madhhab-select" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {locale === 'bn' ? 'আসর নামাজের মাযহাব' : 'Asr Juristic Method'}
            </label>
            <select
              id="prayer-madhhab-select"
              value={madhhab}
              onChange={(e) => setMadhhab(e.target.value as AsrMadhhab)}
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
              onChange={(e) => setMethod(e.target.value as CalculationMethodId)}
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
