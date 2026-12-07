import React, { useMemo, useState } from 'react';
import { Calendar, Check, MoonStar, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PRESET_CITIES,
  computeDailyPrayerTimes,
  formatPrayerHour,
  matchCityPreset,
  toBengaliDigits,
} from '../shared/prayerTimes';
import { getRecentDateKeys } from '../shared/ibadahStats';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

export function RamadanView() {
  const { locale, state, navigate, toggleDailyIbadahFlag } = useApp();
  const initialCity = useMemo(
    () => matchCityPreset(state.preferences.savedCity),
    [state.preferences.savedCity]
  );
  const [cityId, setCityId] = useState(initialCity.id);
  const city = useMemo(
    () => PRESET_CITIES.find((c) => c.id === cityId) ?? PRESET_CITIES[0],
    [cityId]
  );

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
        method: 'karachi',
        madhhab: 'hanafi',
      }),
    [city]
  );

  const schedule15 = useMemo(() => {
    const out = [];
    const base = new Date();
    for (let i = 0; i < 15; i += 1) {
      const dt = new Date(base);
      dt.setDate(base.getDate() + i);
      const t = computeDailyPrayerTimes({
        date: dt,
        lat: city.lat,
        lng: city.lng,
        utcOffsetHours: city.utcOffsetHours,
        method: 'karachi',
        madhhab: 'hanafi',
      });
      out.push({
        label: new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-US', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }).format(dt),
        sehri: formatPrayerHour(t.sehriEnd, locale),
        fajr: formatPrayerHour(t.fajr, locale),
        iftar: formatPrayerHour(t.iftar, locale),
        dateKey: t.dateKey,
      });
    }
    return out;
  }, [city, locale]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'রমজান, সেহরি-ইফতার ও রোজা' : 'Ramadan, Sehri-Iftar & Fasting'}
        subtitle={
          locale === 'bn'
            ? 'আপনার শহরের সেহরি ও ইফতারের সময়সূচি, রোজার নিয়ত-দোয়া এবং ব্যক্তিগত রোজা ট্র্যাকার।'
            : 'Daily Sehri and Iftar times for your city, authentic duas, and your personal fasting tracker.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
      />

      {/* Sehri & Iftar Hero Banner */}
      <section className="rounded-3xl bg-[#0B3D32] p-5 text-[#FAF8F2] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#D8C289]">
              {locale === 'bn' ? `${city.nameBn}, ${city.countryBn}` : `${city.nameEn}, ${city.countryEn}`}
            </div>
            <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
              {locale === 'bn' ? 'আজকের সেহরি ও ইফতারের সময়' : "Today's Sehri & Iftar"}
            </h2>
          </div>

          <select
            aria-label={locale === 'bn' ? 'শহর নির্বাচন' : 'Select city'}
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            className="min-h-[40px] rounded-xl border border-white/25 bg-white/10 px-3 text-xs font-medium text-white focus:outline-none"
          >
            {PRESET_CITIES.map((c) => (
              <option key={c.id} value={c.id} className="text-slate-900">
                {locale === 'bn' ? c.nameBn : c.nameEn}
              </option>
            ))}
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

      {/* Authentic Iftar Dua */}
      <SurfaceCard className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--text-main)]">
          {locale === 'bn' ? 'ইফতারের বিশুদ্ধ দোয়া' : 'Authentic Dua for Breaking the Fast'}
        </h2>
        <p dir="rtl" lang="ar" className="font-arabic-quran text-right text-2xl leading-loose text-[var(--text-main)]">
          ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ
        </p>
        <p className="text-sm font-medium text-[var(--text-main)]">
          {locale === 'bn'
            ? 'উচ্চারণ: যাহাবায যামাউ ওয়াবতাল্লাতিল উরূকু ওয়া সাবাতাল আজরু ইনশা-আল্লাহ।'
            : 'Dhahaba adh-dhama’u wabtallatil-‘urooqu wa thabatal-ajru in sha Allah.'}
        </p>
        <p className="text-sm text-[var(--text-secondary)]">
          {locale === 'bn'
            ? 'অর্থ: পিপাসা দূর হলো, শিরা-উপশিরা সিক্ত হলো এবং ইনশা-আল্লাহ প্রতিদান নিশ্চিত হলো। (সুনানে আবু দাউদ ২৩৫৭)'
            : 'Meaning: The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills. (Sunan Abi Dawud 2357)'}
        </p>
      </SurfaceCard>

      {/* 15-Day Sehri & Iftar Table */}
      <SurfaceCard className="space-y-3 overflow-x-auto">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'আগামী ১৫ দিনের সেহরি ও ইফতার সময়সূচি' : '15-Day Sehri & Iftar Calendar'}
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate({ tab: 'amal' })}>
            <span>{locale === 'bn' ? 'সম্পূর্ণ আমল লগ' : 'Full Amal Log'}</span>
          </Button>
        </div>

        <table className="w-full min-w-[460px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              <th className="py-2 pr-3 font-medium">{locale === 'bn' ? 'তারিখ' : 'Date'}</th>
              <th className="py-2 px-3 font-medium">{locale === 'bn' ? 'সেহরি শেষ' : 'Sehri Ends'}</th>
              <th className="py-2 px-3 font-medium">{locale === 'bn' ? 'ফজর শুরু' : 'Fajr'}</th>
              <th className="py-2 pl-3 font-medium">{locale === 'bn' ? 'ইফতার' : 'Iftar'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] tabular-nums">
            {schedule15.map((row, idx) => (
              <tr key={row.dateKey} className={idx === 0 ? 'bg-[var(--brand-soft)]/50 font-semibold' : ''}>
                <td className="py-2.5 pr-3 text-[var(--text-main)]">{row.label}</td>
                <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.sehri}</td>
                <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.fajr}</td>
                <td className="py-2.5 pl-3 font-medium text-[var(--brand-primary)]">{row.iftar}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-xs text-[var(--text-muted)]">
          {locale === 'bn'
            ? 'দ্রষ্টব্য: হিজরি তারিখ ও রমজান শুরু হওয়া স্থানীয় চাঁদ দেখার ওপর নির্ভরশীল; সতর্কতামূলকভাবে সেহরির সময় ফজরের ৩ মিনিট আগে দেখানো হয়েছে।'
            : 'Note: Islamic dates and the start of Ramadan depend on local moon sighting. Sehri end includes a 3-minute precaution before Fajr.'}
        </p>
      </SurfaceCard>
    </div>
  );
}
