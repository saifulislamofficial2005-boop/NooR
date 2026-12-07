import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Copy,
  Droplets,
  Heart,
  ListChecks,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FIVE_WAQT_RAKATS,
  FORBIDDEN_PRAYER_TIMES,
  JANAZAH_GUIDE,
  NAMAZ_STEPS,
  PURITY_GUIDES,
  SAHU_SIJDA_GUIDE,
  SPECIAL_PRAYERS,
  type NamazGuideTab,
} from '../shared/namazGuideData';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

export function NamazGuideView() {
  const { locale, navigate, pushToast } = useApp();
  const [activeTab, setActiveTab] = useState<NamazGuideTab>('steps');

  const isBn = locale === 'bn';

  const tabs: Array<{
    id: NamazGuideTab;
    labelBn: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'purity', labelBn: 'পবিত্রতা (অজু-গোসল)', labelEn: 'Purity & Wudu', icon: Droplets },
    { id: 'rakats', labelBn: '৫ ওয়াক্ত ও রাকাত', labelEn: '5 Waqt & Rakats', icon: Clock },
    { id: 'steps', labelBn: 'ধাপে ধাপে নামাজ', labelEn: 'Step-by-Step Salah', icon: ListChecks },
    { id: 'sahu', labelBn: 'সাহু সিজদা (ভুল হলে)', labelEn: 'Sahu Sijda & Errors', icon: AlertTriangle },
    { id: 'special', labelBn: 'বিশেষ নামাজ', labelEn: 'Witr, Eid & Nafl', icon: Sparkles },
    { id: 'janazah', labelBn: 'জানাজার নামাজ', labelEn: 'Janazah Prayer', icon: Heart },
  ];

  const copyArabicText = async (arabic: string, label: string) => {
    try {
      await navigator.clipboard.writeText(arabic);
      pushToast(
        isBn ? `${label} কপি করা হয়েছে।` : `${label} copied to clipboard.`,
        'success'
      );
    } catch {
      pushToast(isBn ? 'কপি করা যায়নি।' : 'Could not copy.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? 'সম্পূর্ণ নামাজ শিক্ষা, সাহু সিজদা ও ফিকহ গাইড' : 'Complete Salah, Sahu Sijda & Fiqh Guide'}
        subtitle={
          isBn
            ? 'অজু-গোসল-তায়াম্মুম, ৫ ওয়াক্ত ও জুমার রাকাত, ধাপে ধাপে নামাজের নিয়ম, নামাজে ভুল হলে সাহু সিজদা, বিতর-তাহাজ্জুদ-ঈদ-ইস্তিখারা ও জানাজার নামাজের পূর্ণাঙ্গ নির্দেশিকা।'
            : 'Complete practical Islamic guide covering Wudu & Ghusl, all 5 daily prayer rakats, step-by-step Salah with Arabic duas, Sahu Sijda for mistakes, special prayers, and Janazah.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={isBn ? 'ফিরে যান' : 'Back'}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate({ tab: 'more', sub: 'prayer' })}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{isBn ? 'নামাজের সময়' : 'Prayer Times'}</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate({ tab: 'amal' })}
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>{isBn ? 'কাজা ও আমল' : 'Amal & Qaza'}</span>
            </Button>
          </div>
        }
      />

      {/* Section Tab Switcher */}
      <div
        role="tablist"
        aria-label={isBn ? 'নামাজ শিক্ষার অধ্যায়' : 'Salah guide sections'}
        className="flex flex-wrap gap-2"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isBn ? tab.labelBn : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PURITY (WUDU, GHUSL, TAYAMMUM) */}
      {activeTab === 'purity' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SurfaceCard className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'অজুর ফরজ ৪টি' : '4 Obligatory (Fard) Acts of Wudu'}
              </h2>
              <ol className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn ? PURITY_GUIDES.wuduFardBn : PURITY_GUIDES.wuduFardEn).map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-primary)] tabular-nums">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
            </SurfaceCard>

            <SurfaceCard className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'যেসব কারণে অজু ভেঙে যায়' : 'Acts That Nullify Wudu'}
              </h2>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn ? PURITY_GUIDES.wuduBreakersBn : PURITY_GUIDES.wuduBreakersEn).map(
                  (line, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-gold)]" />
                      <span>{line}</span>
                    </li>
                  )
                )}
              </ul>
            </SurfaceCard>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SurfaceCard className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'ফরজ গোসলের ফরজ ৩টি' : '3 Obligatory Acts of Ghusl'}
              </h2>
              <ol className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn ? PURITY_GUIDES.ghuslFardBn : PURITY_GUIDES.ghuslFardEn).map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-primary)] tabular-nums">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
            </SurfaceCard>

            <SurfaceCard className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'তায়াম্মুমের নিয়ম ও ফরজ' : 'Tayammum (Dry Ablution)'}
              </h2>
              <div className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn ? PURITY_GUIDES.tayammumBn : PURITY_GUIDES.tayammumEn).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </SurfaceCard>
          </div>

          {/* Post-Wudu Masnoon Dua */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'অজুর পরের মাসনুন দোয়া (জান্নাতের ৮ দরজা খোলার সুসংবাদ)' : 'Masnoon Supplication After Wudu'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  void copyArabicText(
                    PURITY_GUIDES.wuduAfterDua.arabic,
                    isBn ? 'অজুর দোয়া' : 'Wudu Dua'
                  )
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'কপি' : 'Copy'}</span>
              </button>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-4 text-right text-2xl leading-[2.1] text-[var(--text-main)]"
            >
              {PURITY_GUIDES.wuduAfterDua.arabic}
            </p>
            {isBn && (
              <p className="text-sm font-medium text-[var(--text-main)]">
                <span className="text-[var(--text-muted)]">উচ্চারণ: </span>
                {PURITY_GUIDES.wuduAfterDua.pronunciationBn}
              </p>
            )}
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBn
                ? PURITY_GUIDES.wuduAfterDua.meaningBn
                : PURITY_GUIDES.wuduAfterDua.meaningEn}
            </p>
          </SurfaceCard>
        </div>
      )}

      {/* TAB 2: 5 WAQT RAKATS & FORBIDDEN TIMES */}
      {activeTab === 'rakats' && (
        <div className="space-y-6">
          <SurfaceCard className="overflow-x-auto p-0 sm:p-0">
            <div className="border-b border-[var(--border-subtle)] px-5 py-4">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? '৫ ওয়াক্ত ও জুমার নামাজের রাকাত তালিকা' : 'Rakat Breakdown for 5 Daily Prayers & Jumu’ah'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {isBn
                  ? 'প্রতিটি ওয়াক্তের ফরজ, সুন্নতে মুয়াক্কাদা, ওয়াজিব ও ঐচ্ছিক নফলের পূর্ণ বিবরণ।'
                  : 'Complete overview of Fard, Sunnah Muakkadah, Witr, and optional Nafl rakats.'}
              </p>
            </div>
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]">
                  <th className="px-4 py-3 font-semibold">{isBn ? 'ওয়াক্ত' : 'Prayer'}</th>
                  <th className="px-3 py-3 font-semibold">{isBn ? 'আগের সুন্নত' : 'Sunnah Before'}</th>
                  <th className="px-3 py-3 font-semibold">{isBn ? 'ফরজ' : 'Fard'}</th>
                  <th className="px-3 py-3 font-semibold">{isBn ? 'পরের সুন্নত' : 'Sunnah After'}</th>
                  <th className="px-3 py-3 font-semibold">{isBn ? 'বিতর / নফল' : 'Witr / Nafl'}</th>
                  <th className="px-4 py-3 font-semibold">{isBn ? 'মোট' : 'Total'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {FIVE_WAQT_RAKATS.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[var(--text-main)]">
                        {isBn ? row.nameBn : row.nameEn}
                      </div>
                      <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-[var(--text-muted)]">
                        {isBn ? row.timeRuleBn : row.timeRuleEn}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-[var(--text-secondary)]">{row.sunnatBeforeBn}</td>
                    <td className="px-3 py-3.5 font-semibold text-[var(--brand-primary)]">
                      {row.fardBn}
                    </td>
                    <td className="px-3 py-3.5 text-[var(--text-secondary)]">{row.sunnatAfterBn}</td>
                    <td className="px-3 py-3.5 text-[var(--text-secondary)]">{row.naflWitrBn}</td>
                    <td className="px-4 py-3.5 font-semibold text-[var(--text-main)] tabular-nums">
                      {row.totalBn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  {isBn ? 'নামাজের নিষিদ্ধ ৩টি সময় (মাকরূহ তাহরীমী)' : '3 Forbidden Prayer Times'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {isBn
                    ? 'সহীহ মুসলিম (৮৩১) অনুযায়ী নিচের ৩ সময়ে যেকোনো নামাজ (ফরজ, কাজা, নফল বা জানাজা) আদায় করা নিষিদ্ধ।'
                    : 'According to Sahih Muslim 831, prayer is prohibited during these three brief solar windows.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {FORBIDDEN_PRAYER_TIMES.map((item) => (
                <div
                  key={item.titleEn}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <div className="text-sm font-semibold text-[var(--text-main)]">
                    {isBn ? item.titleBn : item.titleEn}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {isBn ? item.detailBn : item.detailEn}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* TAB 3: STEP-BY-STEP SALAH (10 STEPS) */}
      {activeTab === 'steps' && (
        <div className="space-y-4">
          {NAMAZ_STEPS.map((step) => (
            <SurfaceCard key={step.stepNumber} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-xs font-bold text-white tabular-nums">
                    {step.stepNumber}
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-[var(--text-main)]">
                      {isBn ? step.titleBn : step.titleEn}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {isBn ? step.descBn : step.descEn}
                    </p>
                  </div>
                </div>

                {step.arabic && (
                  <button
                    type="button"
                    onClick={() =>
                      void copyArabicText(
                        step.arabic!,
                        isBn ? step.titleBn : step.titleEn
                      )
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBn ? 'কপি' : 'Copy'}</span>
                  </button>
                )}
              </div>

              {step.arabic && (
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-4 text-right text-2xl leading-[2.1] text-[var(--text-main)]"
                >
                  {step.arabic}
                </p>
              )}

              {(step.pronunciationBn || step.meaningBn) && (
                <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-sm">
                  {isBn && step.pronunciationBn && (
                    <p className="font-medium text-[var(--text-main)]">
                      <span className="text-[var(--text-muted)]">উচ্চারণ: </span>
                      {step.pronunciationBn}
                    </p>
                  )}
                  <p className="leading-relaxed text-[var(--text-secondary)]">
                    {isBn ? step.meaningBn : step.meaningEn}
                  </p>
                </div>
              )}
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* TAB 4: SAHU SIJDA (MISTAKES IN SALAH & MASBUQ) */}
      {activeTab === 'sahu' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-2 bg-[var(--brand-soft)]/50">
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {isBn ? 'নামাজে ভুল হলে করণীয় — সাহু সিজদা' : 'Sajdah as-Sahw — Correcting Mistakes in Salah'}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBn ? SAHU_SIJDA_GUIDE.introBn : SAHU_SIJDA_GUIDE.introEn}
            </p>
          </SurfaceCard>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SurfaceCard className="space-y-4">
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'সাহু সিজদা আদায়ের সঠিক পদ্ধতি (৫ ধাপ)' : 'How to Perform Sahu Sijda (5 Steps)'}
              </h3>
              <ol className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn
                  ? SAHU_SIJDA_GUIDE.howToPerformStepsBn
                  : SAHU_SIJDA_GUIDE.howToPerformStepsEn
                ).map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-xs font-bold text-white tabular-nums">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </SurfaceCard>

            <SurfaceCard className="space-y-4">
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'কোন কোন ভুলে সাহু সিজদা ওয়াজিব হয়?' : 'When is Sahu Sijda Required?'}
              </h3>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn ? SAHU_SIJDA_GUIDE.whenWajibBn : SAHU_SIJDA_GUIDE.whenWajibEn).map(
                  (item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </SurfaceCard>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SurfaceCard className="space-y-3">
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'যেসব কারণে নামাজ ভেঙে যায় (পুনরায় পড়তে হবে)' : 'What Breaks Salah (Must Restart)'}
              </h3>
              <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn
                  ? SAHU_SIJDA_GUIDE.whatInvalidatesBn
                  : SAHU_SIJDA_GUIDE.whatInvalidatesEn
                ).map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-error)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </SurfaceCard>

            <SurfaceCard className="space-y-3">
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'জামাতে দেরিতে যোগ দিলে (মাসবুক নামাজ)' : 'Joining Congregation Late (Masbuq Rule)'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {isBn ? SAHU_SIJDA_GUIDE.masbuqRuleBn : SAHU_SIJDA_GUIDE.masbuqRuleEn}
              </p>
            </SurfaceCard>
          </div>
        </div>
      )}

      {/* TAB 5: SPECIAL PRAYERS (WITR, TAHAJJUD, ISHRAQ, EID, TARAWIH, ISTIKHARA, QASR/QAZA) */}
      {activeTab === 'special' && (
        <div className="space-y-4">
          {SPECIAL_PRAYERS.map((prayer) => (
            <SurfaceCard key={prayer.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    {isBn ? prayer.titleBn : prayer.titleEn}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--brand-primary)]">
                      {isBn ? prayer.rakatBn : prayer.rakatEn}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{isBn ? prayer.timingBn : prayer.timingEn}</span>
                  </div>
                </div>
                {prayer.arabicDua && (
                  <button
                    type="button"
                    onClick={() =>
                      void copyArabicText(
                        prayer.arabicDua!,
                        isBn ? prayer.titleBn : prayer.titleEn
                      )
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBn ? 'দোয়া কপি' : 'Copy Dua'}</span>
                  </button>
                )}
              </div>

              <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {(isBn ? prayer.methodBn : prayer.methodEn).map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              {prayer.arabicDua && (
                <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3.5">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-4 text-right text-2xl leading-[2.1] text-[var(--text-main)]"
                  >
                    {prayer.arabicDua}
                  </p>
                  {isBn && prayer.duaPronunciationBn && (
                    <p className="text-sm font-medium text-[var(--text-main)]">
                      <span className="text-[var(--text-muted)]">উচ্চারণ: </span>
                      {prayer.duaPronunciationBn}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {isBn ? prayer.duaMeaningBn : prayer.duaMeaningEn}
                  </p>
                </div>
              )}
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* TAB 6: JANAZAH PRAYER */}
      {activeTab === 'janazah' && (
        <div className="space-y-5">
          <SurfaceCard className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'জানাজার নামাজের নিয়ম (৪ তাকবীর)' : 'Salat al-Janazah (Funeral Prayer — 4 Takbirs)'}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                {isBn ? JANAZAH_GUIDE.introBn : JANAZAH_GUIDE.introEn}
              </p>
            </div>

            <ol className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {(isBn ? JANAZAH_GUIDE.stepsBn : JANAZAH_GUIDE.stepsEn).map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-xs font-bold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'প্রাপ্তবয়স্ক মৃত ব্যক্তির জন্য জানাজার দোয়া' : 'Janazah Dua for Adults'}
              </h3>
              <button
                type="button"
                onClick={() =>
                  void copyArabicText(
                    JANAZAH_GUIDE.adultDua.arabic,
                    isBn ? 'জানাজার দোয়া' : 'Janazah Dua'
                  )
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'কপি' : 'Copy'}</span>
              </button>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-4 text-right text-2xl leading-[2.1] text-[var(--text-main)]"
            >
              {JANAZAH_GUIDE.adultDua.arabic}
            </p>
            {isBn && (
              <p className="text-sm font-medium text-[var(--text-main)]">
                <span className="text-[var(--text-muted)]">উচ্চারণ: </span>
                {JANAZAH_GUIDE.adultDua.pronunciationBn}
              </p>
            )}
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBn ? JANAZAH_GUIDE.adultDua.meaningBn : JANAZAH_GUIDE.adultDua.meaningEn}
            </p>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[var(--text-main)]">
                {isBn ? 'নাবালেগ শিশুর জানাজার দোয়া' : 'Janazah Dua for a Child'}
              </h3>
              <button
                type="button"
                onClick={() =>
                  void copyArabicText(
                    JANAZAH_GUIDE.childDua.arabic,
                    isBn ? 'শিশুর জানাজার দোয়া' : 'Child Janazah Dua'
                  )
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'কপি' : 'Copy'}</span>
              </button>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic-quran rounded-2xl bg-[var(--bg-canvas)] px-4 py-4 text-right text-2xl leading-[2.1] text-[var(--text-main)]"
            >
              {JANAZAH_GUIDE.childDua.arabic}
            </p>
            {isBn && (
              <p className="text-sm font-medium text-[var(--text-main)]">
                <span className="text-[var(--text-muted)]">উচ্চারণ: </span>
                {JANAZAH_GUIDE.childDua.pronunciationBn}
              </p>
            )}
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {isBn ? JANAZAH_GUIDE.childDua.meaningBn : JANAZAH_GUIDE.childDua.meaningEn}
            </p>
          </SurfaceCard>
        </div>
      )}

      {/* Quick Footer Link to Quran & Duas */}
      <SurfaceCard className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
          <BookOpen className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>
            {isBn
              ? 'নামাজের পরের তাসবীহ, ৬ কালিমা ও সকাল-সন্ধ্যার দোয়া পড়তে চান?'
              : 'Looking for post-Salah adhkar, Six Kalimas, and daily duas?'}
          </span>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate({ tab: 'more', sub: 'dua' })}>
          {isBn ? 'দোয়া ও ৬ কালিমা দেখুন' : 'Open Duas & Kalimas'}
        </Button>
      </SurfaceCard>
    </div>
  );
}
