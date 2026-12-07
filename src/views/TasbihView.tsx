import React, { useState } from 'react';
import { RotateCcw, Sparkles, Vibrate } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toBengaliDigits } from '../shared/prayerTimes';
import { createEmptyDailyIbadahEntry } from '../shared/validation';
import { getTodayDateKey } from '../state/guestStore';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

interface DhikrPreset {
  id: string;
  arabic: string;
  bnTitle: string;
  enTitle: string;
  meaningBn: string;
  meaningEn: string;
  target: number;
}

const DHIKR_PRESETS: readonly DhikrPreset[] = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    bnTitle: 'সুবহানাল্লাহ',
    enTitle: 'SubhanAllah',
    meaningBn: 'আল্লাহ অতি পবিত্র',
    meaningEn: 'Glory be to Allah',
    target: 33,
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    bnTitle: 'আলহামদুলিল্লাহ',
    enTitle: 'Alhamdulillah',
    meaningBn: 'সমস্ত প্রশংসা আল্লাহর',
    meaningEn: 'All praise is due to Allah',
    target: 33,
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    bnTitle: 'আল্লাহু আকবার',
    enTitle: 'Allahu Akbar',
    meaningBn: 'আল্লাহ সর্বশ্রেষ্ঠ',
    meaningEn: 'Allah is the Greatest',
    target: 34,
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    bnTitle: 'আস্তাগফিরুল্লাহাল আযীম',
    enTitle: 'Astaghfirullah',
    meaningBn: 'আমি মহান আল্লাহর নিকট ক্ষমা প্রার্থনা করছি',
    meaningEn: 'I seek forgiveness from Allah the Almighty',
    target: 100,
  },
  {
    id: 'lailaha',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ',
    bnTitle: 'লা ইলাহা ইল্লাল্লাহ',
    enTitle: 'La ilaha illallah',
    meaningBn: 'আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই',
    meaningEn: 'There is no deity worthy of worship except Allah',
    target: 100,
  },
  {
    id: 'durood',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    bnTitle: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ',
    enTitle: 'Durood Sharif',
    meaningBn: 'হে আল্লাহ, মুহাম্মাদ (সা.)-এর ওপর রহমত বর্ষণ করুন',
    meaningEn: 'O Allah, send blessings upon Muhammad (PBUH)',
    target: 100,
  },
];

export function TasbihView() {
  const { locale, state, navigate, incrementTasbih, pushToast } = useApp();
  const today = getTodayDateKey();
  const todayEntry = state.dailyIbadah[today] ?? createEmptyDailyIbadahEntry(today);

  const [selectedId, setSelectedId] = useState<string>(DHIKR_PRESETS[0].id);
  const [sessionCount, setSessionCount] = useState<number>(0);
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(true);

  const preset = DHIKR_PRESETS.find((p) => p.id === selectedId) ?? DHIKR_PRESETS[0];
  const progress = Math.min(1, sessionCount / preset.target);
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const handleTap = () => {
    const next = sessionCount + 1;
    setSessionCount(next);
    incrementTasbih(today, 1);

    if (hapticEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(next === preset.target ? [35, 30, 50] : 12);
      } catch {
        // Ignore unsupported vibration
      }
    }

    if (next === preset.target) {
      pushToast(
        locale === 'bn'
          ? `মাশাআল্লাহ! ${preset.bnTitle} (${toBengaliDigits(preset.target)} বার) সম্পন্ন হয়েছে।`
          : `MashaAllah! Completed ${preset.target}× ${preset.enTitle}.`,
        'success'
      );
    }
  };

  const selectPreset = (id: string) => {
    setSelectedId(id);
    setSessionCount(0);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'ডিজিটাল তাসবীহ ও যিকির' : 'Digital Tasbih Counter'}
        subtitle={
          locale === 'bn'
            ? 'এক ট্যাপে শান্তভাবে যিকির গণনা করুন — আপনার দৈনিক আমলে স্বয়ংক্রিয়ভাবে যুক্ত হবে।'
            : 'Calm tactile Dhikr counter — every count syncs automatically to your daily Ibadah.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'সকল সেবা' : 'All Tools'}
      />

      {/* Preset Selector */}
      <div className="flex flex-wrap gap-2">
        {DHIKR_PRESETS.map((item) => {
          const active = item.id === preset.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--brand-primary)]'
              }`}
            >
              {locale === 'bn'
                ? `${item.bnTitle} (${toBengaliDigits(item.target)})`
                : `${item.enTitle} (${item.target})`}
            </button>
          );
        })}
      </div>

      {/* Main Tactile Counter Surface */}
      <SurfaceCard className="flex flex-col items-center text-center">
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic-quran text-3xl leading-[2] text-[var(--text-main)] sm:text-4xl"
        >
          {preset.arabic}
        </p>
        <div className="mt-1 text-base font-bold text-[var(--brand-primary)]">
          {locale === 'bn' ? preset.bnTitle : preset.enTitle}
        </div>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          {locale === 'bn' ? preset.meaningBn : preset.meaningEn}
        </p>

        {/* Circular Interactive Tap Ring */}
        <button
          type="button"
          onClick={handleTap}
          aria-label={locale === 'bn' ? 'তাসবীহ গণনা করুন' : 'Count Dhikr'}
          className="group relative mt-6 flex h-56 w-56 items-center justify-center rounded-full bg-gradient-to-br from-[#0B3D32] to-[#145A46] text-white shadow-md transition-transform active:scale-95 cursor-pointer select-none"
        >
          <svg
            viewBox="0 0 210 210"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="105"
              cy="105"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="8"
            />
            <circle
              cx="105"
              cy="105"
              r={radius}
              fill="none"
              stroke="#E5CF93"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 150ms ease' }}
            />
          </svg>
          <div className="relative flex flex-col items-center">
            <span className="font-display text-5xl font-bold tracking-tight tabular-nums">
              {locale === 'bn' ? toBengaliDigits(sessionCount) : sessionCount}
            </span>
            <span className="mt-1 text-xs font-medium text-[#E5CF93] tabular-nums">
              {locale === 'bn'
                ? `লক্ষ্য: ${toBengaliDigits(preset.target)} বার`
                : `Target: ${preset.target}`}
            </span>
            <span className="mt-2 text-[11px] text-white/75">
              {locale === 'bn' ? 'ট্যাপ করুন' : 'Tap to count'}
            </span>
          </div>
        </button>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => setSessionCount(0)}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'bn' ? 'এই চক্র রিসেট' : 'Reset Cycle'}</span>
          </Button>
          <Button
            variant={hapticEnabled ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setHapticEnabled((v) => !v)}
          >
            <Vibrate className="h-4 w-4" aria-hidden="true" />
            <span>
              {hapticEnabled
                ? locale === 'bn'
                  ? 'ভাইব্রেশন চালু'
                  : 'Haptics On'
                : locale === 'bn'
                ? 'ভাইব্রেশন বন্ধ'
                : 'Haptics Off'}
            </span>
          </Button>
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-xl bg-[var(--bg-canvas)] px-4 py-2.5 text-xs text-[var(--text-secondary)] tabular-nums">
          <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
          <span>
            {locale === 'bn'
              ? `আজকের মোট যিকির: ${toBengaliDigits(todayEntry.tasbihCount)} বার`
              : `Today's total Dhikr count: ${todayEntry.tasbihCount}`}
          </span>
        </div>
      </SurfaceCard>
    </div>
  );
}
