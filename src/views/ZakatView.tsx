import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Info, RotateCcw, Save, Trash2 } from 'lucide-react';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';
import { useApp } from '../context/AppContext';
import { getTodayDateKey } from '../state/guestStore';

const ZAKAT_HISTORY_KEY = 'noor_zakat_history_v1';
const GRAMS_PER_VORI = 11.664; // Standard Bangladesh 1 Vori/Bhori = 11.664 grams

interface SavedZakatRecord {
  id: string;
  date: string;
  currency: 'BDT' | 'USD';
  netWealth: number;
  nisabThreshold: number;
  zakatDue: number;
  eligible: boolean;
  note: string;
}

function loadZakatHistory(): SavedZakatRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ZAKAT_HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedZakatRecord[]).slice(0, 25) : [];
  } catch {
    return [];
  }
}

export function ZakatView() {
  const { locale, navigate, pushToast } = useApp();

  const [currency, setCurrency] = useState<'BDT' | 'USD'>('BDT');
  const [nisabStandard, setNisabStandard] = useState<'silver' | 'gold'>('silver');
  const [silverPerGram, setSilverPerGram] = useState('215'); // ~৳2,500 per Vori
  const [goldPerGram, setGoldPerGram] = useState('12860'); // ~৳1,50,000 per Vori

  const [cash, setCash] = useState('');
  const [goldVori, setGoldVori] = useState('');
  const [goldExtraValue, setGoldExtraValue] = useState('');
  const [silverVori, setSilverVori] = useState('');
  const [silverExtraValue, setSilverExtraValue] = useState('');
  const [investments, setInvestments] = useState('');
  const [businessInventory, setBusinessInventory] = useState('');
  const [receivables, setReceivables] = useState('');
  const [debts, setDebts] = useState('');
  const [recordNote, setRecordNote] = useState('');

  const [history, setHistory] = useState<SavedZakatRecord[]>(() => loadZakatHistory());

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ZAKAT_HISTORY_KEY, JSON.stringify(history));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [history]);

  const toNum = (v: string) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const handleCurrencyChange = (next: 'BDT' | 'USD') => {
    setCurrency(next);
    if (next === 'BDT') {
      setSilverPerGram('215');
      setGoldPerGram('12860');
    } else {
      setSilverPerGram('1.05');
      setGoldPerGram('88');
    }
  };

  const results = useMemo(() => {
    const silverGramRate = toNum(silverPerGram);
    const goldGramRate = toNum(goldPerGram);

    // 1 Vori = 11.664g; 52.5 Vori silver = 612.36g; 7.5 Vori gold = 87.48g
    const goldFromWeight = toNum(goldVori) * GRAMS_PER_VORI * goldGramRate;
    const silverFromWeight = toNum(silverVori) * GRAMS_PER_VORI * silverGramRate;

    const totalGoldValue = goldFromWeight + toNum(goldExtraValue);
    const totalSilverValue = silverFromWeight + toNum(silverExtraValue);

    const totalAssets =
      toNum(cash) +
      totalGoldValue +
      totalSilverValue +
      toNum(investments) +
      toNum(businessInventory) +
      toNum(receivables);
    const totalDebts = toNum(debts);
    const netWealth = Math.max(0, totalAssets - totalDebts);

    const nisabThreshold =
      nisabStandard === 'silver' ? 612.36 * silverGramRate : 87.48 * goldGramRate;
    const isEligible = nisabThreshold > 0 && netWealth >= nisabThreshold;
    const zakatDue = isEligible ? netWealth * 0.025 : 0;

    return {
      totalGoldValue,
      totalSilverValue,
      totalAssets,
      totalDebts,
      netWealth,
      nisabThreshold,
      isEligible,
      zakatDue,
    };
  }, [
    cash,
    goldVori,
    goldExtraValue,
    silverVori,
    silverExtraValue,
    investments,
    businessInventory,
    receivables,
    debts,
    silverPerGram,
    goldPerGram,
    nisabStandard,
  ]);

  const symbol = currency === 'BDT' ? '৳' : '$';
  const formatMoney = (n: number, curr: 'BDT' | 'USD' = currency) =>
    `${curr === 'BDT' ? '৳' : '$'}${Math.round(n).toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')}`;

  const resetAll = () => {
    setCash('');
    setGoldVori('');
    setGoldExtraValue('');
    setSilverVori('');
    setSilverExtraValue('');
    setInvestments('');
    setBusinessInventory('');
    setReceivables('');
    setDebts('');
    setRecordNote('');
  };

  const handleSaveRecord = () => {
    const rec: SavedZakatRecord = {
      id: `zakat-${Date.now()}`,
      date: getTodayDateKey(),
      currency,
      netWealth: Math.round(results.netWealth),
      nisabThreshold: Math.round(results.nisabThreshold),
      zakatDue: Math.round(results.zakatDue),
      eligible: results.isEligible,
      note: recordNote.trim().slice(0, 120),
    };
    setHistory((prev) => [rec, ...prev].slice(0, 25));
    setRecordNote('');
    pushToast(
      locale === 'bn'
        ? 'আপনার বাৎসরিক যাকাতের হিসাব খতিয়ানে সংরক্ষিত হয়েছে।'
        : 'Saved your Zakat calculation to your personal history.',
      'success'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'যাকাত ক্যালকুলেটর ও বাৎসরিক খতিয়ান' : 'Zakat Calculator & Ledger'}
        subtitle={
          locale === 'bn'
            ? 'ভরি/টাকায় সোনা-রুপা, নগদ অর্থ, সঞ্চয় ও ব্যবসায়িক সম্পদের নিসাব যাচাই করে ২.৫% যাকাত নির্ণয় ও সংরক্ষণ করুন।'
            : 'Calculate 2.5% Zakat with Vori/Gram gold & silver support, Nisab check, and personal annual history.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'আরও সেবায় ফিরুন' : 'Back to More'}
        action={
          <Button variant="secondary" size="sm" onClick={resetAll}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'bn' ? 'রিসেট' : 'Reset'}</span>
          </Button>
        }
      />

      {/* Result Banner — Dynamic Theme Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[#D8C289]">
              {locale === 'bn' ? 'প্রদেয় যাকাত (২.৫%)' : 'Estimated Zakat Due (2.5%)'}
            </div>
            <div className="mt-1 font-display text-3xl font-bold tabular-nums sm:text-4xl">
              {formatMoney(results.zakatDue)}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-white/85">
              {results.isEligible ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#9CE5C5]" aria-hidden="true" />
                  <span>
                    {locale === 'bn'
                      ? 'আপনার সম্পদ নিসাব পরিমাণ অতিক্রম করেছে — যাকাত ফরজ।'
                      : 'Your net wealth meets or exceeds Nisab — Zakat is due.'}
                  </span>
                </>
              ) : (
                <span>
                  {locale === 'bn'
                    ? 'বর্তমান হিসাবে নিসাবের নিচে রয়েছে — যাকাত ফরজ নয়।'
                    : 'Currently below the Nisab threshold — Zakat is not obligatory.'}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
            <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
              <div className="text-[11px] text-white/75">
                {locale === 'bn' ? 'নিট যাকাতযোগ্য সম্পদ' : 'Net Zakatable Wealth'}
              </div>
              <div className="mt-0.5 text-base font-bold tabular-nums">
                {formatMoney(results.netWealth)}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
              <div className="text-[11px] text-white/75">
                {locale === 'bn' ? 'নিসাব সীমা' : 'Nisab Threshold'}
              </div>
              <div className="mt-0.5 text-base font-bold tabular-nums">
                {formatMoney(results.nisabThreshold)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Nisab Settings + Save Record */}
        <div className="space-y-6 lg:col-span-5">
          <SurfaceCard className="space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text-main)]">
              <Calculator className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{locale === 'bn' ? 'নিসাব ও বাজারদর সেটিংস' : 'Nisab & Market Rate Settings'}</span>
            </h2>

            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                {locale === 'bn' ? 'মুদ্রা' : 'Currency'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['BDT', 'USD'] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => handleCurrencyChange(curr)}
                    className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${
                      currency === curr
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)]'
                    }`}
                  >
                    {curr === 'BDT' ? 'BDT (৳ টাকা)' : 'USD ($)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                {locale === 'bn' ? 'নিসাব মানদণ্ড' : 'Nisab Standard'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNisabStandard('silver')}
                  className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                    nisabStandard === 'silver'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)]'
                  }`}
                >
                  {locale === 'bn' ? 'রুপা (৫২.৫ ভরি)' : 'Silver (612.36g)'}
                </button>
                <button
                  type="button"
                  onClick={() => setNisabStandard('gold')}
                  className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                    nisabStandard === 'gold'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-main)]'
                  }`}
                >
                  {locale === 'bn' ? 'সোনা (৭.৫ ভরি)' : 'Gold (87.48g)'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {locale === 'bn' ? `প্রতি গ্রাম রুপা (${symbol})` : `Silver / Gram (${symbol})`}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={silverPerGram}
                  onChange={(e) => setSilverPerGram(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
                <span className="text-[11px] text-[var(--text-muted)]">
                  ≈ {formatMoney(toNum(silverPerGram) * GRAMS_PER_VORI)}/{locale === 'bn' ? 'ভরি' : 'Vori'}
                </span>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {locale === 'bn' ? `প্রতি গ্রাম সোনা (${symbol})` : `Gold / Gram (${symbol})`}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={goldPerGram}
                  onChange={(e) => setGoldPerGram(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
                <span className="text-[11px] text-[var(--text-muted)]">
                  ≈ {formatMoney(toNum(goldPerGram) * GRAMS_PER_VORI)}/{locale === 'bn' ? 'ভরি' : 'Vori'}
                </span>
              </label>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>
                {locale === 'bn'
                  ? 'হানাফি মাযহাবে নগদ অর্থ ও মিশ্র সম্পদের ক্ষেত্রে রুপার নিসাব (৫২.৫ ভরি ≈ ৬১২.৩৬ গ্রাম) দরিদ্রদের স্বার্থে বেশি সতর্কতামূলক। ১ ভরি = ১১.৬৬৪ গ্রাম।'
                  : 'In Hanafi fiqh, the silver Nisab (52.5 tola / 612.36g) is recommended as more cautious for mixed cash & savings.'}
              </span>
            </div>

            {/* Save Annual Zakat Record */}
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <input
                type="text"
                maxLength={120}
                value={recordNote}
                onChange={(e) => setRecordNote(e.target.value)}
                placeholder={
                  locale === 'bn'
                    ? 'মন্তব্য (যেমন: রমজান ১৪৪৮ যাকাত হিসাব)'
                    : 'Note (e.g. Ramadan 1448 Zakat)'
                }
                className="min-h-[40px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
              <Button
                variant="primary"
                size="md"
                onClick={handleSaveRecord}
                disabled={results.totalAssets <= 0}
                className="w-full"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{locale === 'bn' ? 'যাকাত হিসাব খতিয়ানে সেভ করুন' : 'Save Zakat Record'}</span>
              </Button>
            </div>
          </SurfaceCard>
        </div>

        {/* Assets & Liabilities Form (with Vori Weight Inputs!) */}
        <SurfaceCard className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            {locale === 'bn' ? 'যাকাতযোগ্য সম্পদ ও ঋণের বিবরণ' : 'Zakatable Assets & Liabilities'}
          </h2>

          {/* Gold & Silver in Vori + Value */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-main)]">
                {locale === 'bn' ? 'সোনার ওজন (ভরি / তোলা)' : 'Gold Weight (Vori / Tola)'}
              </span>
              <input
                type="number"
                min={0}
                step="0.25"
                value={goldVori}
                onChange={(e) => setGoldVori(e.target.value)}
                placeholder="0"
                className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
              <span className="text-[11px] font-medium text-[var(--brand-primary)]">
                {locale === 'bn'
                  ? `স্বয়ংক্রিয় মূল্য: ${formatMoney(results.totalGoldValue)}`
                  : `Calculated value: ${formatMoney(results.totalGoldValue)}`}
              </span>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-main)]">
                {locale === 'bn' ? 'রুপার ওজন (ভরি / তোলা)' : 'Silver Weight (Vori / Tola)'}
              </span>
              <input
                type="number"
                min={0}
                step="0.25"
                value={silverVori}
                onChange={(e) => setSilverVori(e.target.value)}
                placeholder="0"
                className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
              <span className="text-[11px] font-medium text-[var(--brand-primary)]">
                {locale === 'bn'
                  ? `স্বয়ংক্রিয় মূল্য: ${formatMoney(results.totalSilverValue)}`
                  : `Calculated value: ${formatMoney(results.totalSilverValue)}`}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {
                labelBn: `নগদ অর্থ ও ব্যাংক ব্যালেন্স (${symbol})`,
                labelEn: `Cash & Bank Savings (${symbol})`,
                val: cash,
                set: setCash,
              },
              {
                labelBn: `অতিরিক্ত সোনা (সরাসরি টাকায় ${symbol})`,
                labelEn: `Extra Gold Value (${symbol})`,
                val: goldExtraValue,
                set: setGoldExtraValue,
              },
              {
                labelBn: `অতিরিক্ত রুপা (সরাসরি টাকায় ${symbol})`,
                labelEn: `Extra Silver Value (${symbol})`,
                val: silverExtraValue,
                set: setSilverExtraValue,
              },
              {
                labelBn: `শেয়ার, সঞ্চয়পত্র ও বিনিয়োগ (${symbol})`,
                labelEn: `Investments & Shares (${symbol})`,
                val: investments,
                set: setInvestments,
              },
              {
                labelBn: `ব্যবসায়িক বিক্রয়যোগ্য পণ্য (${symbol})`,
                labelEn: `Business Inventory (${symbol})`,
                val: businessInventory,
                set: setBusinessInventory,
              },
              {
                labelBn: `পাওনা টাকা (ফেরত পাওয়ার আশা আছে) (${symbol})`,
                labelEn: `Expected Receivables (${symbol})`,
                val: receivables,
                set: setReceivables,
              },
            ].map((field, idx) => (
              <label key={idx} className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {locale === 'bn' ? field.labelBn : field.labelEn}
                </span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  placeholder="0"
                  className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </label>
            ))}

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-[var(--status-error)]">
                {locale === 'bn'
                  ? `বাদ যাবে: তাৎক্ষণিক ঋণ ও বকেয়া দেনা (${symbol})`
                  : `Less: Immediate Debts & Liabilities (${symbol})`}
              </span>
              <input
                type="number"
                min={0}
                step="any"
                value={debts}
                onChange={(e) => setDebts(e.target.value)}
                placeholder="0"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--status-error)] focus:outline-none"
              />
            </label>
          </div>
        </SurfaceCard>
      </div>

      {/* Saved Annual Zakat History Ledger */}
      {history.length > 0 && (
        <SurfaceCard className="space-y-3">
          <h2 className="text-base font-bold text-[var(--text-main)]">
            {locale === 'bn' ? 'সংরক্ষিত যাকাত হিসাব খতিয়ান' : 'Saved Zakat Records'}
          </h2>
          <div className="space-y-2">
            {history.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tabular-nums text-[var(--text-main)]">
                      {rec.date}
                    </span>
                    <span className="rounded-md bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--brand-primary)] tabular-nums">
                      {locale === 'bn' ? 'যাকাত:' : 'Zakat:'}{' '}
                      {formatMoney(rec.zakatDue, rec.currency)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {locale === 'bn' ? 'নিট সম্পদ:' : 'Net:'}{' '}
                    {formatMoney(rec.netWealth, rec.currency)}
                    {rec.note ? ` · ${rec.note}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHistory((prev) => prev.filter((item) => item.id !== rec.id))}
                  aria-label={locale === 'bn' ? 'মুছে ফেলুন' : 'Delete record'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--status-error-soft)] hover:text-[var(--status-error)] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}
