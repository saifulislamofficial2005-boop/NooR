import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lock,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { getReciterById } from '../shared/audioCatalog';
import {
  ARABIC_LETTERS_29,
  HARAKAT_LESSONS,
  MAKHRAJ_ZONES,
  PRACTICE_SURAH_NUMBERS,
  TAJWEED_RULES,
  WAQF_SIGNS,
  type ArabicLetterLesson,
  type MakhrajZoneId,
} from '../shared/learnData';
import type { SurahDetailResponse } from '../shared/quranTypes';
import { SURAH_NAMES_BN } from '../shared/surahNamesBn';
import { loadSurahDetail } from '../state/quranOfflineCache';
import { Button, PageHeader, StateCard, SurfaceCard } from '../components/ui/Primitives';

type LearnTab = 'letters' | 'harakat' | 'tajweed' | 'voice';

export function LearnView() {
  const { locale, state, navigate, pushToast } = useApp();
  const { playSurahAyah, isPlaying, isAyahActive } = useAudioPlayer();
  const activeReciter = getReciterById(state.preferences.selectedReciterId);

  const [activeTab, setActiveTab] = useState<LearnTab>('letters');
  const [selectedZone, setSelectedZone] = useState<'all' | MakhrajZoneId>('all');
  const [selectedLetter, setSelectedLetter] = useState<ArabicLetterLesson>(ARABIC_LETTERS_29[0]);

  // Private Local Voice Practice Studio state
  const [practiceSurahNum, setPracticeSurahNum] = useState<number>(1);
  const [practiceSurah, setPracticeSurah] = useState<SurahDetailResponse | null>(null);
  const [practiceAyahNum, setPracticeAyahNum] = useState<number>(1);
  const [loadingPractice, setLoadingPractice] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const filteredLetters = useMemo(() => {
    if (selectedZone === 'all') return ARABIC_LETTERS_29;
    return ARABIC_LETTERS_29.filter((l) => l.makhrajZone === selectedZone);
  }, [selectedZone]);

  useEffect(() => {
    if (activeTab !== 'voice') return;
    let active = true;
    setLoadingPractice(true);
    loadSurahDetail(practiceSurahNum)
      .then((res) => {
        if (!active) return;
        setPracticeSurah(res.data);
        setPracticeAyahNum(1);
      })
      .catch(() => {
        if (active) setPracticeSurah(null);
      })
      .finally(() => {
        if (active) setLoadingPractice(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab, practiceSurahNum]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const startLocalRecording = async () => {
    setMicError('');
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicError(
        locale === 'bn'
          ? 'এই ব্রাউজারে লোকাল ভয়েস রেকর্ডিং সাপোর্ট পাওয়া যায়নি।'
          : 'Local voice recording is not supported in this browser.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setIsRecording(false);
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError(
        locale === 'bn'
          ? 'মাইক্রোফোন অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে মাইক্রোফোন চালু করে আবার চেষ্টা করুন।'
          : 'Microphone permission was denied. Please allow microphone access to record privately.'
      );
    }
  };

  const stopLocalRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const clearRecording = () => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
      setRecordSeconds(0);
      pushToast(
        locale === 'bn' ? 'লোকাল রেকর্ডিং মুছে ফেলা হয়েছে।' : 'Local recording deleted.',
        'info'
      );
    }
  };

  const currentPracticeAyah = useMemo(() => {
    if (!practiceSurah) return null;
    return (
      practiceSurah.ayahs.find((a) => a.numberInSurah === practiceAyahNum) ??
      practiceSurah.ayahs[0] ??
      null
    );
  }, [practiceSurah, practiceAyahNum]);

  const tabs: Array<{
    id: LearnTab;
    bn: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'letters', bn: '২৯ হরফ ও মাখরাজ', en: '29 Letters & Makharij', icon: GraduationCap },
    { id: 'harakat', bn: 'হরকত ও মদ্দ', en: 'Harakat & Madd', icon: BookOpen },
    { id: 'tajweed', bn: 'তাজবীদ ও ওয়াকফ', en: 'Tajweed & Waqf', icon: CheckCircle2 },
    { id: 'voice', bn: 'শুনে কণ্ঠ অনুশীলন', en: 'Voice Practice', icon: Mic },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'নূরানী কায়দা, তাজবীদ ও কণ্ঠ অনুশীলন' : 'Self-Study Quran Reading & Tajweed'}
        subtitle={
          locale === 'bn'
            ? '২৯টি আরবি হরফ, মাখরাজ, হরকত, তাজবীদ, ওয়াকফ চিহ্ন এবং ক্বারীর তিলাওয়াত শুনে নিজের কণ্ঠ মশক করার সম্পূর্ণ স্ব-শিক্ষা গাইড।'
            : 'Self-study reference for 29 Arabic letters, Makharij articulation, Harakat, Tajweed, Waqf marks, and private local listen-and-recite practice.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরুন' : 'Back'}
      />

      {/* Sub Tabs */}
      <div
        role="tablist"
        aria-label={locale === 'bn' ? 'শিক্ষা বিভাগ' : 'Self-learning sections'}
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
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
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:text-sm ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{locale === 'bn' ? tab.bn : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: 29 ARABIC LETTERS & MAKHARIJ                                 */}
      {/* =================================================================== */}
      {activeTab === 'letters' && (
        <div className="space-y-5">
          {/* Makhraj Zone Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedZone('all')}
              className={`min-h-[36px] rounded-xl border px-3 text-xs font-medium cursor-pointer ${
                selectedZone === 'all'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {locale === 'bn' ? 'সব হরফ (২৯)' : 'All Letters (29)'}
            </button>
            {(['halq', 'lisan', 'shafatan', 'jawf'] as const).map((zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => setSelectedZone(zone)}
                className={`min-h-[36px] rounded-xl border px-3 text-xs font-medium cursor-pointer ${
                  selectedZone === zone
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {locale === 'bn' ? MAKHRAJ_ZONES[zone].nameBn : MAKHRAJ_ZONES[zone].nameEn}
              </button>
            ))}
          </div>

          {/* Selected Letter Deep Inspector */}
          <SurfaceCard className="border-[var(--brand-primary)]/40 space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-noorani flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--brand-primary)]/40 bg-[var(--brand-soft)] text-5xl text-[var(--brand-primary)]"
                >
                  {selectedLetter.isolated}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 text-lg font-bold text-[var(--text-main)]">
                    <span>
                      {selectedLetter.order}.{' '}
                      {locale === 'bn' ? selectedLetter.nameBn : selectedLetter.nameEn}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                    <span
                      className={`text-xs font-semibold ${
                        selectedLetter.heavy
                          ? 'text-[var(--accent-gold)]'
                          : 'text-[var(--brand-primary)]'
                      }`}
                    >
                      {selectedLetter.heavy
                        ? locale === 'bn'
                          ? 'মোটা উচ্চারণ (তাফখীম)'
                          : 'Heavy (Tafkheem)'
                        : locale === 'bn'
                        ? 'পাতলা উচ্চারণ (তারকীক)'
                        : 'Light (Tarqeeq)'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-main)]">
                      {locale === 'bn' ? 'মাখরাজ: ' : 'Makhraj: '}
                    </strong>
                    {locale === 'bn' ? selectedLetter.makhrajBn : selectedLetter.makhrajEn}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {locale === 'bn'
                      ? selectedLetter.exampleNoteBn
                      : selectedLetter.exampleNoteEn}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-center shrink-0">
                <div className="text-[11px] text-[var(--text-muted)]">
                  {locale === 'bn' ? 'কোরআনের উদাহরণ' : 'Quranic Example'}
                </div>
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-noorani mt-1 text-3xl text-[var(--text-main)]"
                >
                  {selectedLetter.exampleWord}
                </div>
              </div>
            </div>

            {/* 4 Connected Shapes (Isolated, Initial, Medial, Final) */}
            <div className="grid grid-cols-4 gap-2 border-t border-[var(--border-subtle)] pt-4 text-center">
              {[
                { labelBn: 'একক', labelEn: 'Isolated', glyph: selectedLetter.isolated },
                { labelBn: 'শুরুতে', labelEn: 'Initial', glyph: selectedLetter.initial },
                { labelBn: 'মাঝে', labelEn: 'Medial', glyph: selectedLetter.medial },
                { labelBn: 'শেষে', labelEn: 'Final', glyph: selectedLetter.final },
              ].map((shape) => (
                <div
                  key={shape.labelEn}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 px-2"
                >
                  <div
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-noorani text-3xl text-[var(--text-main)]"
                  >
                    {shape.glyph}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                    {locale === 'bn' ? shape.labelBn : shape.labelEn}
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>

          {/* 29-Letter Interactive Noorani Grid (RTL Flow) */}
          <div
            dir="rtl"
            className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 md:grid-cols-8"
          >
            {filteredLetters.map((letter) => {
              const active = selectedLetter.id === letter.id;
              return (
                <button
                  key={letter.id}
                  type="button"
                  onClick={() => setSelectedLetter(letter)}
                  className={`flex min-h-[82px] flex-col items-center justify-center rounded-2xl border p-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)]/50'
                  }`}
                >
                  <span lang="ar" className="font-arabic-noorani text-3xl leading-none">
                    {letter.isolated}
                  </span>
                  <span
                    dir="ltr"
                    className={`mt-1.5 text-[11px] font-medium ${
                      active ? 'text-white/90' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {locale === 'bn' ? letter.nameBn : letter.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: HARAKAT, TANWEEN, SUKOON, TASHDEED & MADD                    */}
      {/* =================================================================== */}
      {activeTab === 'harakat' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {HARAKAT_LESSONS.map((lesson) => (
            <SurfaceCard key={lesson.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? lesson.nameBn : lesson.nameEn}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[var(--brand-primary)]">
                    {locale === 'bn' ? lesson.soundGuideBn : lesson.soundGuideEn}
                  </p>
                </div>
                <span
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-noorani rounded-xl bg-[var(--brand-soft)] px-3 py-1 text-2xl text-[var(--brand-primary)]"
                >
                  {lesson.symbol}
                </span>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="font-arabic-noorani rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-3 text-center text-3xl text-[var(--text-main)]"
              >
                {lesson.example}
              </p>

              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {locale === 'bn' ? lesson.descBn : lesson.descEn}
              </p>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: ESSENTIAL TAJWEED & WAQF (PAUSE SYMBOLS)                     */}
      {/* =================================================================== */}
      {activeTab === 'tajweed' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {TAJWEED_RULES.map((rule) => (
              <SurfaceCard key={rule.id} className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? rule.titleBn : rule.titleEn}
                  </h2>
                </div>
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic-noorani rounded-xl bg-[var(--brand-soft)]/70 px-3.5 py-2 text-right text-xl text-[var(--brand-primary)]"
                >
                  {rule.lettersArabic}
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {locale === 'bn' ? rule.ruleBn : rule.ruleEn}
                </p>
                <div className="border-t border-[var(--border-subtle)] pt-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    {locale === 'bn' ? 'উদাহরণ:' : 'Examples:'}
                  </span>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-noorani text-xl text-[var(--text-main)]"
                  >
                    {rule.exampleArabic}
                  </span>
                </div>
              </SurfaceCard>
            ))}
          </div>

          {/* Traditional Noorani Hafezi Waqf (Pause Marks) Reference */}
          <SurfaceCard className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn'
                  ? 'নূরানী হাফিজি কোরআনের ওয়াকফ (বিরতি) চিহ্ন পরিচিতি'
                  : 'Noorani Hafezi Waqf (Pause & Stop) Symbols'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'কোরআন পড়ার সময় কোথায় থামতে হবে এবং কোথায় মিলিয়ে পড়তে হবে তা সহজে চিনুন।'
                  : 'Recognize traditional Mushaf pause markers so you stop and continue accurately.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WAQF_SIGNS.map((w) => (
                <div
                  key={w.symbol}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                >
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-noorani flex h-11 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-gold)]/50 bg-[var(--accent-gold-soft)] text-xl text-[var(--text-main)]"
                  >
                    {w.symbol}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-main)]">
                      {locale === 'bn' ? w.nameBn : w.nameEn}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {locale === 'bn' ? w.meaningBn : w.meaningEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: PRIVATE LOCAL VOICE PRACTICE STUDIO                          */}
      {/* =================================================================== */}
      {activeTab === 'voice' && (
        <div className="space-y-5">
          {/* Privacy Assurance Notice */}
          <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-4 py-3.5 text-xs sm:text-sm text-[var(--text-main)]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
            <p className="leading-relaxed">
              {locale === 'bn'
                ? 'সম্পূর্ণ প্রাইভেট অনুশীলন: আপনার কণ্ঠের রেকর্ডিং শুধুমাত্র আপনার ব্রাউজারেই থাকে—কোনো সার্ভারে আপলোড হয় না। প্রথমে ক্বারীর তিলাওয়াত শুনুন, তারপর নিজে পড়ে রেকর্ড করে মিলিয়ে নিন।'
                : '100% Private Local Practice: Your voice recording stays strictly in your browser memory and is never uploaded anywhere. Listen to the verified Qari, then record and compare your own recitation.'}
            </p>
          </div>

          {/* Surah Selector for Practice */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'অনুশীলনের জন্য সূরা ও আয়াত বাছাই করুন' : 'Choose a Surah & Ayah to Practice'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {locale === 'bn'
                    ? `নির্বাচিত ক্বারী: ${activeReciter.nameBn}`
                    : `Active Qari: ${activeReciter.nameEn}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={practiceSurahNum}
                  onChange={(e) => setPracticeSurahNum(Number(e.target.value))}
                  aria-label={locale === 'bn' ? 'সূরা নির্বাচন' : 'Select Surah'}
                  className="min-h-[40px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-main)]"
                >
                  {PRACTICE_SURAH_NUMBERS.map((num) => {
                    const meta = SURAH_NAMES_BN[num - 1];
                    return (
                      <option key={num} value={num}>
                        {num}. {meta?.nameBn ?? `Surah ${num}`}
                      </option>
                    );
                  })}
                </select>

                {practiceSurah && (
                  <select
                    value={practiceAyahNum}
                    onChange={(e) => setPracticeAyahNum(Number(e.target.value))}
                    aria-label={locale === 'bn' ? 'আয়াত নির্বাচন' : 'Select Ayah'}
                    className="min-h-[40px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-main)]"
                  >
                    {practiceSurah.ayahs.map((a) => (
                      <option key={a.numberInSurah} value={a.numberInSurah}>
                        {locale === 'bn' ? `আয়াত ${a.numberInSurah}` : `Ayah ${a.numberInSurah}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {loadingPractice && (
              <StateCard
                variant="loading"
                title={locale === 'bn' ? 'আয়াত লোড হচ্ছে...' : 'Loading ayah...'}
                body={locale === 'bn' ? 'অপেক্ষা করুন।' : 'Please wait.'}
              />
            )}

            {!loadingPractice && practiceSurah && currentPracticeAyah && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[var(--accent-gold)]/45 bg-[#FBF8EE] dark:bg-[var(--bg-canvas)] p-5 text-center">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic-noorani text-3xl sm:text-4xl text-[#131A17] dark:text-[var(--text-main)]"
                  >
                    {currentPracticeAyah.arabicUthmani}
                  </p>
                  <p className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-sm text-[var(--text-secondary)]">
                    {currentPracticeAyah.translations[state.preferences.translationEdition]}
                  </p>
                </div>

                {/* 3-Step Self-Comparison Controls */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Step 1: Listen to Verified Qari */}
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2.5">
                    <div className="text-xs font-semibold text-[var(--brand-primary)]">
                      {locale === 'bn' ? 'ধাপ ১ · ক্বারীর তিলাওয়াত শুনুন' : 'Step 1 · Listen to Verified Qari'}
                    </div>
                    <Button
                      size="md"
                      className="w-full"
                      onClick={() =>
                        playSurahAyah(practiceSurah.surah.number, currentPracticeAyah.numberInSurah)
                      }
                    >
                      {isAyahActive(practiceSurah.surah.number, currentPracticeAyah.numberInSurah) &&
                      isPlaying ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {isAyahActive(
                          practiceSurah.surah.number,
                          currentPracticeAyah.numberInSurah
                        ) && isPlaying
                          ? locale === 'bn'
                            ? 'বিরতি দিন'
                            : 'Pause Qari'
                          : locale === 'bn'
                          ? 'এই আয়াত শুনুন'
                          : 'Play Ayah Recitation'}
                      </span>
                    </Button>
                  </div>

                  {/* Step 2: Record Your Own Recitation Locally */}
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-main)]">
                      <span>
                        {locale === 'bn'
                          ? 'ধাপ ২ · আপনার কণ্ঠ রেকর্ড করুন'
                          : 'Step 2 · Record Your Voice Locally'}
                      </span>
                      {isRecording && (
                        <span className="tabular-nums text-[var(--status-error)]">
                          {recordSeconds}s
                        </span>
                      )}
                    </div>

                    {!isRecording ? (
                      <Button
                        variant="secondary"
                        size="md"
                        className="w-full"
                        onClick={() => void startLocalRecording()}
                      >
                        <Mic className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                        <span>
                          {recordedUrl
                            ? locale === 'bn'
                              ? 'নতুন করে রেকর্ড করুন'
                              : 'Record Again'
                            : locale === 'bn'
                            ? 'রেকর্ডিং শুরু করুন'
                            : 'Start Recording'}
                        </span>
                      </Button>
                    ) : (
                      <Button
                        variant="danger"
                        size="md"
                        className="w-full"
                        onClick={stopLocalRecording}
                      >
                        <Square className="h-4 w-4" aria-hidden="true" />
                        <span>{locale === 'bn' ? 'রেকর্ডিং থামান' : 'Stop Recording'}</span>
                      </Button>
                    )}
                  </div>
                </div>

                {micError && (
                  <p className="text-xs font-medium text-[var(--status-error)]">{micError}</p>
                )}

                {/* Step 3: Local Playback Comparison */}
                {recordedUrl && (
                  <div className="rounded-2xl border border-[var(--brand-primary)]/40 bg-[var(--brand-soft)]/50 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--brand-primary)]">
                        {locale === 'bn'
                          ? 'ধাপ ৩ · আপনার রেকর্ডিং শুনে ক্বারীর সাথে মিলিয়ে নিন'
                          : 'Step 3 · Play Back & Compare with the Qari'}
                      </span>
                      <button
                        type="button"
                        onClick={clearRecording}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-error)] hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === 'bn' ? 'মুছুন' : 'Delete'}</span>
                      </button>
                    </div>
                    <audio controls src={recordedUrl} className="w-full h-10" />
                  </div>
                )}

                {/* Self-Review Checklist (Honest — No Fake AI Scoring) */}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-main)]">
                    {locale === 'bn' ? 'নিজে যাচাই করার টিপস: ' : 'Self-Check Tips: '}
                  </strong>
                  {locale === 'bn'
                    ? 'হরফের মাখরাজ স্পষ্ট হয়েছে কি না, মদ্দ (টান) সঠিক পরিমাণে হয়েছে কি না এবং গুন্নাহ ও কলকলা ঠিকমতো শোনা যাচ্ছে কি না—ক্বারীর সাথে মিলিয়ে শুনুন।'
                    : 'Compare your Makhraj clarity, Madd length, Ghunnah nasalization, and Qalqalah bounce directly against the verified Qari.'}
                </div>
              </div>
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
