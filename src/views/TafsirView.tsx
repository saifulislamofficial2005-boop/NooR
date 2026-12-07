import React from 'react';
import { BookOpen, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VERIFIED_TAFSIR_ENTRIES } from '../shared/tafsirData';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

export function TafsirView() {
  const { locale, navigate, openSurah } = useApp();

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'তাফসির ও আয়াতের মর্মকথা' : 'Tafsir & Quran Reflection'}
        subtitle={
          locale === 'bn'
            ? 'নিয়মিত পঠিত গুরুত্বপূর্ণ সূরা ও আয়াতসমূহের প্রামাণ্য তাফসির সারসংক্ষেপ ও শিক্ষা।'
            : 'Concise classical Tafsir reflections on essential Surahs and verses, clearly separated from scripture.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
      />

      <div className="space-y-5">
        {VERIFIED_TAFSIR_ENTRIES.map((entry) => (
          <SurfaceCard key={entry.id} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[var(--brand-primary)] tabular-nums">
                  {locale === 'bn' ? `আয়াত ${entry.ayahRange}` : `Verses ${entry.ayahRange}`} ·{' '}
                  <span className="text-[var(--text-muted)]">
                    {locale === 'bn' ? entry.classicalSourceBn : entry.classicalSourceEn}
                  </span>
                </div>
                <h2 className="mt-1 text-base font-semibold text-[var(--text-main)] sm:text-lg">
                  {locale === 'bn' ? entry.titleBn : entry.titleEn}
                </h2>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => openSurah(entry.surahNumber, entry.startAyah)}
              >
                <BookOpen className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>{locale === 'bn' ? 'সূরা পড়ুন' : 'Open Surah'}</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>

            {/* Scripture Box visually separated from commentary */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3.5">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic-quran text-right text-2xl leading-loose text-[var(--text-main)]"
              >
                {entry.arabicFocus}
              </p>
            </div>

            {/* Tafsir Explanation Layer */}
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                {locale === 'bn' ? entry.summaryBn : entry.summaryEn}
              </p>

              <div className="border-t border-[var(--border-subtle)] pt-3">
                <div className="mb-1.5 text-xs font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'মূল শিক্ষা ও আমল' : 'Key Takeaways'}
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {(locale === 'bn' ? entry.keyLessonsBn : entry.keyLessonsEn).map((lesson) => (
                    <li key={lesson}>• {lesson}</li>
                  ))}
                </ul>
              </div>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
}
