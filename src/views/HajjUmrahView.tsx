import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Compass,
  Landmark,
  MapPin,
  Navigation,
  Plane,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FIVE_MIQATS,
  HAJJ_BUDGET_DEFAULTS,
  HAJJ_JOURNEY_STEPS,
  SACRED_ZIYARAH_SITES,
  TALBIYAH_ARABIC,
  TALBIYAH_BN,
  TALBIYAH_EN,
  UMRAH_BUDGET_DEFAULTS,
  UMRAH_JOURNEY_STEPS,
  buildGoogleMapsDirectionsUrl,
  type JourneyStep,
} from '../shared/hajjUmrahData';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

type HajjTab = 'umrah' | 'hajj' | 'miqat' | 'ziyarah' | 'budget';

const STORAGE_KEY_PROGRESS = 'noor_hajj_umrah_progress_v1';
const STORAGE_KEY_BUDGET = 'noor_hajj_umrah_budget_v1';

interface SavedProgress {
  completedSteps: string[];
  tawafRound: number;
  saiLap: number;
}

interface SavedBudgets {
  umrah: Record<string, number>;
  hajj: Record<string, number>;
  travelersUmrah: number;
  travelersHajj: number;
}

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
    if (!raw) return { completedSteps: [], tawafRound: 0, saiLap: 0 };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      completedSteps: Array.isArray(parsed.completedSteps) ? parsed.completedSteps : [],
      tawafRound: typeof parsed.tawafRound === 'number' ? Math.max(0, Math.min(7, parsed.tawafRound)) : 0,
      saiLap: typeof parsed.saiLap === 'number' ? Math.max(0, Math.min(7, parsed.saiLap)) : 0,
    };
  } catch {
    return { completedSteps: [], tawafRound: 0, saiLap: 0 };
  }
}

function createDefaultBudgets(): SavedBudgets {
  const umrah: Record<string, number> = {};
  for (const item of UMRAH_BUDGET_DEFAULTS) umrah[item.id] = item.defaultAmountBdt;
  const hajj: Record<string, number> = {};
  for (const item of HAJJ_BUDGET_DEFAULTS) hajj[item.id] = item.defaultAmountBdt;
  return { umrah, hajj, travelersUmrah: 1, travelersHajj: 1 };
}

function loadBudgets(): SavedBudgets {
  const defaults = createDefaultBudgets();
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BUDGET);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SavedBudgets>;
    return {
      umrah: { ...defaults.umrah, ...(parsed.umrah ?? {}) },
      hajj: { ...defaults.hajj, ...(parsed.hajj ?? {}) },
      travelersUmrah:
        typeof parsed.travelersUmrah === 'number' && parsed.travelersUmrah >= 1
          ? Math.min(20, Math.floor(parsed.travelersUmrah))
          : 1,
      travelersHajj:
        typeof parsed.travelersHajj === 'number' && parsed.travelersHajj >= 1
          ? Math.min(20, Math.floor(parsed.travelersHajj))
          : 1,
    };
  } catch {
    return defaults;
  }
}

export function HajjUmrahView() {
  const { locale, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<HajjTab>('umrah');
  const [ziyarahFilter, setZiyarahFilter] = useState<'all' | 'makkah' | 'madinah' | 'saudi_history'>('all');
  const [progress, setProgress] = useState<SavedProgress>(loadProgress);
  const [budgets, setBudgets] = useState<SavedBudgets>(loadBudgets);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BUDGET, JSON.stringify(budgets));
    } catch {
      // ignore storage errors
    }
  }, [budgets]);

  const toggleStep = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      completedSteps: prev.completedSteps.includes(id)
        ? prev.completedSteps.filter((x) => x !== id)
        : [...prev.completedSteps, id],
    }));
  };

  const filteredSites = useMemo(
    () =>
      ziyarahFilter === 'all'
        ? SACRED_ZIYARAH_SITES
        : SACRED_ZIYARAH_SITES.filter((s) => s.city === ziyarahFilter),
    [ziyarahFilter]
  );

  const umrahPerPerson = useMemo(
    () => UMRAH_BUDGET_DEFAULTS.reduce((sum, item) => sum + (budgets.umrah[item.id] || 0), 0),
    [budgets.umrah]
  );
  const hajjPerPerson = useMemo(
    () => HAJJ_BUDGET_DEFAULTS.reduce((sum, item) => sum + (budgets.hajj[item.id] || 0), 0),
    [budgets.hajj]
  );

  const renderJourneyCard = (step: JourneyStep) => {
    const done = progress.completedSteps.includes(step.id);
    return (
      <SurfaceCard
        key={step.id}
        className={`space-y-3 transition-colors ${
          done ? 'border-[var(--brand-primary)]/50 bg-[var(--brand-soft)]/30' : ''
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[var(--brand-primary)]">
              {locale === 'bn' ? step.dayLabelBn : step.dayLabelEn}
            </div>
            <h3 className="mt-1 text-base font-bold text-[var(--text-main)]">
              {locale === 'bn' ? step.titleBn : step.titleEn}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
              <span className="font-medium text-[var(--text-main)]">
                {locale === 'bn' ? step.fromBn : step.fromEn}
              </span>
              <span aria-hidden="true">→</span>
              <span className="font-semibold text-[var(--brand-primary)]">
                {locale === 'bn' ? step.toBn : step.toEn}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {step.lat !== undefined && step.lng !== undefined && (
              <a
                href={buildGoogleMapsDirectionsUrl(step.lat, step.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--brand-primary)]"
              >
                <Navigation className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>{locale === 'bn' ? 'রুট ম্যাপ' : 'Route Map'}</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => toggleStep(step.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                done
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{done ? (locale === 'bn' ? 'সম্পন্ন' : 'Done') : locale === 'bn' ? 'মার্ক করুন' : 'Mark Done'}</span>
            </button>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {locale === 'bn' ? step.summaryBn : step.summaryEn}
        </p>

        <ul className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-main)] sm:text-sm">
          {(locale === 'bn' ? step.actionsBn : step.actionsEn).map((act, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]" aria-hidden="true" />
              <span>{act}</span>
            </li>
          ))}
        </ul>

        {step.duaArabic && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="font-arabic-quran text-right text-xl text-[var(--text-main)]">
              {step.duaArabic}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn' ? step.duaBn : step.duaEn}
            </p>
          </div>
        )}
      </SurfaceCard>
    );
  };

  const tabs: Array<{ id: HajjTab; labelBn: string; labelEn: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'umrah', labelBn: 'ওমরাহ ও তাওয়াফ', labelEn: 'Umrah & Tawaf', icon: Plane },
    { id: 'hajj', labelBn: 'সম্পূর্ণ হজ (৫ দিন)', labelEn: 'Complete Hajj', icon: Compass },
    { id: 'miqat', labelBn: 'ইহরাম ও ৫ মীকাত', labelEn: 'Ihram & Miqats', icon: ShieldCheck },
    { id: 'ziyarah', labelBn: 'রওজা ও জিয়ারত', labelEn: 'Rawdah & Ziyarah', icon: Landmark },
    { id: 'budget', labelBn: 'আলাদা বাজেট', labelEn: 'Separate Budgets', icon: Calculator },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'সম্পূর্ণ হজ, ওমরাহ ও মক্কা–মদিনা গাইড' : 'Complete Hajj, Umrah & Makkah–Madinah Guide'}
        subtitle={
          locale === 'bn'
            ? 'এয়ারপোর্ট থেকে মীকাত, ইহরাম, তাওয়াফ–সাঈ কাউন্টার, হজের ৫ দিনের পূর্ণাঙ্গ রুট, নবীজির রওজা, সৌদি ইসলামী ইতিহাস এবং হজ ও ওমরাহর আলাদা বাজেট হিসাব।'
            : 'Airport-to-Haram step-by-step navigation, Ihram & 5 Miqats, live Tawaf & Sa‘i counters, 5 days of Hajj, Prophet’s Rawdah, sacred history, and separate Hajj/Umrah budgets.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'সকল সেবায় ফিরুন' : 'Back to Services'}
      />

      {/* Talbiyah Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] p-5 text-white shadow-sm sm:p-6">
        <div className="text-xs font-semibold tracking-wide text-white/80">
          {locale === 'bn' ? 'হজ ও ওমরাহর তালবিয়াহ' : 'Sacred Talbiyah of Hajj & Umrah'}
        </div>
        <p className="font-arabic-quran mt-2 text-right text-2xl leading-loose text-amber-100 sm:text-3xl">
          {TALBIYAH_ARABIC}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-white/90 sm:text-sm">
          {locale === 'bn' ? TALBIYAH_BN : TALBIYAH_EN}
        </p>
      </section>

      {/* Primary Section Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer sm:text-sm ${
                active
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{locale === 'bn' ? tab.labelBn : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: UMRAH + LIVE TAWAF & SA'I COUNTERS */}
      {activeTab === 'umrah' && (
        <div className="space-y-5">
          {/* Interactive Tawaf & Sa'i Live Counters */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SurfaceCard className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-main)]">
                    {locale === 'bn' ? 'তাওয়াফ কাউন্টার (৭ চক্কর)' : 'Tawaf Counter (7 Rounds)'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {locale === 'bn' ? 'হাজরে আসওয়াদ থেকে শুরু ও শেষ' : 'Starts & ends at Black Stone line'}
                  </p>
                </div>
                <span className="text-2xl font-bold tabular-nums text-[var(--brand-primary)]">
                  {progress.tawafRound}/7
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    setProgress((p) => ({ ...p, tawafRound: Math.min(7, p.tawafRound + 1) }))
                  }
                  disabled={progress.tawafRound >= 7}
                >
                  {progress.tawafRound >= 7
                    ? locale === 'bn'
                      ? '৭ চক্কর সম্পন্ন!'
                      : '7 Rounds Complete!'
                    : locale === 'bn'
                    ? `+ ১ চক্কর যোগ (${progress.tawafRound + 1}/৭)`
                    : `+ Add Round (${progress.tawafRound + 1}/7)`}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setProgress((p) => ({ ...p, tawafRound: 0 }))}
                  aria-label="Reset Tawaf"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </SurfaceCard>

            <SurfaceCard className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-main)]">
                    {locale === 'bn' ? 'সাফা–মারওয়া সাঈ কাউন্টার (৭ চক্কর)' : 'Safa–Marwah Sa‘i Counter (7 Laps)'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {progress.saiLap === 0
                      ? locale === 'bn'
                        ? 'সাফা পাহাড় থেকে শুরু করুন'
                        : 'Start at Mount Safa'
                      : progress.saiLap >= 7
                      ? locale === 'bn'
                        ? 'মারওয়ায় সাঈ সম্পন্ন হয়েছে'
                        : 'Completed at Mount Marwah'
                      : progress.saiLap % 2 === 1
                      ? locale === 'bn'
                        ? 'এখন মারওয়া থেকে সাফার দিকে যান'
                        : 'Now walk Marwah → Safa'
                      : locale === 'bn'
                      ? 'এখন সাফা থেকে মারওয়ার দিকে যান'
                      : 'Now walk Safa → Marwah'}
                  </p>
                </div>
                <span className="text-2xl font-bold tabular-nums text-[var(--accent-gold)]">
                  {progress.saiLap}/7
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    setProgress((p) => ({ ...p, saiLap: Math.min(7, p.saiLap + 1) }))
                  }
                  disabled={progress.saiLap >= 7}
                >
                  {progress.saiLap >= 7
                    ? locale === 'bn'
                      ? '৭ চক্কর সম্পন্ন!'
                      : '7 Laps Complete!'
                    : locale === 'bn'
                    ? `+ ১ চক্কর যোগ (${progress.saiLap + 1}/৭)`
                    : `+ Add Lap (${progress.saiLap + 1}/7)`}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setProgress((p) => ({ ...p, saiLap: 0 }))}
                  aria-label="Reset Sai"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </SurfaceCard>
          </div>

          <div className="space-y-4">{UMRAH_JOURNEY_STEPS.map(renderJourneyCard)}</div>
        </div>
      )}

      {/* TAB 2: COMPLETE HAJJ (5 DAYS) */}
      {activeTab === 'hajj' && (
        <div className="space-y-4">{HAJJ_JOURNEY_STEPS.map(renderJourneyCard)}</div>
      )}

      {/* TAB 3: IHRAM RULES & 5 MIQATS */}
      {activeTab === 'miqat' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-main)]">
              {locale === 'bn' ? 'ইহরাম বাঁধার সঠিক নিয়ম ও নিষেধাজ্ঞা' : 'How to Wear Ihram & Prohibitions'}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs leading-relaxed text-[var(--text-main)] sm:text-sm">
                <div className="font-bold text-[var(--brand-primary)]">
                  {locale === 'bn' ? 'পুরুষ ও মহিলাদের ইহরাম পোশাক' : 'Ihram Attire for Men & Women'}
                </div>
                <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                  <li>
                    •{' '}
                    {locale === 'bn'
                      ? 'পুরুষরা ২টি সেলাইবিহীন সাদা কাপড় পরবেন—নিচে ইজার (লুঙ্গির মতো), উপরে রিদা (চাদরের মতো) এবং গোড়ালি খোলা স্যান্ডেল।'
                      : 'Men wear 2 unstitched white sheets (Izar & Rida) and open sandals exposing the ankle bone.'}
                  </li>
                  <li>
                    •{' '}
                    {locale === 'bn'
                      ? 'মহিলারা স্বাভাবিক শালীন পোশাক, হিজাব ও মোজা পরবেন; শুধু মুখমণ্ডলে কাপড় স্পর্শ করানো (নিকাব) ও হাতমোজা পরা নিষিদ্ধ।'
                      : 'Women wear modest regular attire; only face-touching niqab and gloves are avoided in Ihram.'}
                  </li>
                  <li>
                    •{' '}
                    {locale === 'bn'
                      ? 'গোসলের পর শরীরে আতর লাগানো সুন্নত (কাপড়ে নয়), এরপর ২ রাকাত নফল পড়ে নিয়ত ও তালবিয়াহ শুরু করুন।'
                      : 'Apply light scent to the body before Niyyah (not on garments), pray 2 rak‘ats, then declare Niyyah & Talbiyah.'}
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs leading-relaxed text-[var(--text-main)] sm:text-sm">
                <div className="font-bold text-[var(--status-error)]">
                  {locale === 'bn' ? 'ইহরাম অবস্থায় বর্জনীয় (নাহি)' : 'Strictly Avoid While in Ihram'}
                </div>
                <ul className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
                  <li>
                    •{' '}
                    {locale === 'bn'
                      ? 'সুগন্ধিযুক্ত সাবান, পারফিউম, ক্রিম বা আতর ব্যবহার করা যাবে না।'
                      : 'No scented soaps, perfumes, lotions, or fragrances.'}
                  </li>
                  <li>
                    •{' '}
                    {locale === 'bn'
                      ? 'মাথা বা শরীরের কোনো চুল, দাড়ি বা নখ কাটা যাবে না।'
                      : 'Do not cut hair, trim nails, or pluck body hair.'}
                  </li>
                  <li>
                    •{' '}
                    {locale === 'bn'
                      ? 'পুরুষদের মাথা বা মুখ ঢাকা, সেলাইযুক্ত জামা-প্যান্ট-আন্ডারওয়্যার পরা নিষিদ্ধ।'
                      : 'Men must not cover their head or wear stitched clothing.'}
                  </li>
                  <li>
                    •{' '}
                    {locale === 'bn'
                      ? 'ঝগড়া-বিবাদ, অশ্লীল কথা, স্বামী-স্ত্রীর মিলন এবং স্থলজ প্রাণী শিকার সম্পূর্ণ হারাম।'
                      : 'No arguing, harsh words, marital intimacy, or hunting land animals.'}
                  </li>
                </ul>
              </div>
            </div>
          </SurfaceCard>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {FIVE_MIQATS.map((m) => (
              <SurfaceCard key={m.id} className="flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[var(--text-main)]">
                        {locale === 'bn' ? m.nameBn : m.nameEn}
                      </h3>
                      <div className="text-xs text-[var(--text-muted)]">
                        {m.arabicName} · {m.distanceFromMakkahKm} km {locale === 'bn' ? 'মক্কা থেকে' : 'from Makkah'}
                      </div>
                    </div>
                    <a
                      href={buildGoogleMapsDirectionsUrl(m.lat, m.lng)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-primary)]"
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{locale === 'bn' ? 'ম্যাপ' : 'Map'}</span>
                    </a>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[var(--brand-primary)]">
                    {locale === 'bn' ? m.forTravelersBn : m.forTravelersEn}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {locale === 'bn' ? m.noteBn : m.noteEn}
                  </p>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SACRED ZIYARAH & SAUDI ISLAMIC HISTORY */}
      {activeTab === 'ziyarah' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', bn: 'সব পবিত্র স্থান', en: 'All Sacred Sites' },
                { id: 'makkah', bn: 'মক্কা মুকাররমা', en: 'Makkah' },
                { id: 'madinah', bn: 'মদিনা ও নবীজির রওজা', en: 'Madinah & Rawdah' },
                { id: 'saudi_history', bn: 'সৌদি ইসলামী ইতিহাস', en: 'Islamic History' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setZiyarahFilter(f.id)}
                className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  ziyarahFilter === f.id
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {locale === 'bn' ? f.bn : f.en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredSites.map((site) => (
              <SurfaceCard key={site.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-main)]">
                      {locale === 'bn' ? site.nameBn : site.nameEn}
                    </h3>
                    <div className="text-xs text-[var(--text-muted)]">{site.arabicName}</div>
                  </div>
                  <a
                    href={buildGoogleMapsDirectionsUrl(site.lat, site.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-primary)]"
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === 'bn' ? 'দিকনির্দেশনা' : 'Directions'}</span>
                  </a>
                </div>
                <p className="text-xs leading-relaxed text-[var(--brand-primary)] font-medium">
                  {locale === 'bn' ? `ফজিলত: ${site.virtueBn}` : `Virtue: ${site.virtueEn}`}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-main)]">
                  {locale === 'bn' ? `করণীয়: ${site.whatToDoBn}` : `What to do: ${site.whatToDoEn}`}
                </p>
                <p className="border-t border-[var(--border-subtle)] pt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {locale === 'bn' ? `ইতিহাস: ${site.historyBn}` : `History: ${site.historyEn}`}
                </p>
              </SurfaceCard>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SEPARATE UMRAH & HAJJ BUDGET CALCULATORS */}
      {activeTab === 'budget' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Umrah Budget Card */}
          <SurfaceCard className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {locale === 'bn' ? 'ওমরাহ বাজেট হিসাব (আলাদা)' : 'Umrah Budget Planner (Separate)'}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'আপনার পছন্দমতো টাকার অঙ্ক পরিবর্তন করুন' : 'Adjust amounts in BDT per pilgrim'}
                </p>
              </div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)]">
                <span>{locale === 'bn' ? 'জন:' : 'People:'}</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={budgets.travelersUmrah}
                  onChange={(e) =>
                    setBudgets((b) => ({
                      ...b,
                      travelersUmrah: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                    }))
                  }
                  className="w-16 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1 text-center tabular-nums"
                />
              </label>
            </div>

            <div className="space-y-2.5">
              {UMRAH_BUDGET_DEFAULTS.map((item) => (
                <label key={item.id} className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-[var(--text-main)]">
                    {locale === 'bn' ? item.labelBn : item.labelEn}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={budgets.umrah[item.id] ?? 0}
                    onChange={(e) =>
                      setBudgets((b) => ({
                        ...b,
                        umrah: { ...b.umrah, [item.id]: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className="w-32 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-right font-semibold tabular-nums text-[var(--text-main)]"
                  />
                </label>
              ))}
            </div>

            <div className="rounded-2xl bg-[var(--brand-soft)] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>{locale === 'bn' ? 'জনপ্রতি মোট ওমরাহ খরচ' : 'Per Person Umrah Total'}</span>
                <span className="font-semibold tabular-nums text-[var(--text-main)]">
                  ৳ {umrahPerPerson.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-base font-bold text-[var(--brand-primary)]">
                <span>
                  {locale === 'bn'
                    ? `সর্বমোট (${budgets.travelersUmrah} জন)`
                    : `Grand Total (${budgets.travelersUmrah} pilgrims)`}
                </span>
                <span className="tabular-nums">
                  ৳ {(umrahPerPerson * budgets.travelersUmrah).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </SurfaceCard>

          {/* Hajj Budget Card */}
          <SurfaceCard className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text-main)]">
                  {locale === 'bn' ? 'হজ বাজেট হিসাব (আলাদা)' : 'Hajj Budget Planner (Separate)'}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'হজের সম্পূর্ণ খরচ ও দমে শোকর কুরবানিসহ' : 'Complete Hajj costs including Hady Qurbani'}
                </p>
              </div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)]">
                <span>{locale === 'bn' ? 'জন:' : 'People:'}</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={budgets.travelersHajj}
                  onChange={(e) =>
                    setBudgets((b) => ({
                      ...b,
                      travelersHajj: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                    }))
                  }
                  className="w-16 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1 text-center tabular-nums"
                />
              </label>
            </div>

            <div className="space-y-2.5">
              {HAJJ_BUDGET_DEFAULTS.map((item) => (
                <label key={item.id} className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-[var(--text-main)]">
                    {locale === 'bn' ? item.labelBn : item.labelEn}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={budgets.hajj[item.id] ?? 0}
                    onChange={(e) =>
                      setBudgets((b) => ({
                        ...b,
                        hajj: { ...b.hajj, [item.id]: Math.max(0, Number(e.target.value) || 0) },
                      }))
                    }
                    className="w-32 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-right font-semibold tabular-nums text-[var(--text-main)]"
                  />
                </label>
              ))}
            </div>

            <div className="rounded-2xl bg-[var(--accent-gold-soft)] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>{locale === 'bn' ? 'জনপ্রতি মোট হজ খরচ' : 'Per Person Hajj Total'}</span>
                <span className="font-semibold tabular-nums text-[var(--text-main)]">
                  ৳ {hajjPerPerson.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-base font-bold text-[var(--accent-gold)]">
                <span>
                  {locale === 'bn'
                    ? `সর্বমোট (${budgets.travelersHajj} জন)`
                    : `Grand Total (${budgets.travelersHajj} pilgrims)`}
                </span>
                <span className="tabular-nums">
                  ৳ {(hajjPerPerson * budgets.travelersHajj).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
