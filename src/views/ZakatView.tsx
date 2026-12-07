import React, { useMemo, useState } from 'react';
import { Calculator, Info, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

const GOLD_NISAB_GRAMS = 87.48; // 7.5 tola / bhori
const SILVER_NISAB_GRAMS = 612.36; // 52.5 tola / bhori

export function ZakatView() {
  const { locale, navigate } = useApp();
  const [currency, setCurrency] = useState<'BDT' | 'USD'>('BDT');
  const [nisabBasis, setNisabBasis] = useState<'silver' | 'gold'>('silver');

  // Default realistic rates (editable by user for exact local market price)
  const [goldPerGram, setGoldPerGram] = useState<string>('12000');
  const [silverPerGram, setSilverPerGram] = useState<string>('185');

  const [cashBank, setCashBank] = useState<string>('');
  const [goldValue, setGoldValue] = useState<string>('');
  const [silverValue, setSilverValue] = useState<string>('');
  const [investments, setInvestments] = useState<string>('');
  const [businessGoods, setBusinessGoods] = useState<string>('');
  const [receivables, setReceivables] = useState<string>('');
  const [debts, setDebts] = useState<string>('');

  const handleCurrencyChange = (next: 'BDT' | 'USD') => {
    setCurrency(next);
    if (next === 'BDT') {
      setGoldPerGram('12000');
      setSilverPerGram('185');
    } else {
      setGoldPerGram('85');
      setSilverPerGram('1.05');
    }
  };

  const num = (v: string) => {
    const parsed = Number(v);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };

  const calc = useMemo(() => {
    const totalAssets =
      num(cashBank) +
      num(goldValue) +
      num(silverValue) +
      num(investments) +
      num(businessGoods) +
      num(receivables);
    const totalDebts = num(debts);
    const netWealth = Math.max(0, totalAssets - totalDebts);
    const nisabThreshold =
      nisabBasis === 'silver'
        ? Math.round(SILVER_NISAB_GRAMS * num(silverPerGram))
        : Math.round(GOLD_NISAB_GRAMS * num(goldPerGram));
    const isZakatable = nisabThreshold > 0 && netWealth >= nisabThreshold;
    const zakatPayable = isZakatable ? Math.round(netWealth * 0.025) : 0;

    return {
      totalAssets,
      totalDebts,
      netWealth,
      nisabThreshold,
      isZakatable,
      zakatPayable,
    };
  }, [cashBank, goldValue, silverValue, investments, businessGoods, receivables, debts, nisabBasis, goldPerGram, silverPerGram]);

  const sym = currency === 'BDT' ? '৳' : '$';
  const fmt = (amount: number) => `${sym}${amount.toLocaleString('en-US')}`;

  const resetAll = () => {
    setCashBank('');
    setGoldValue('');
    setSilverValue('');
    setInvestments('');
    setBusinessGoods('');
    setReceivables('');
    setDebts('');
  };

  const fields: Array<{
    id: string;
    labelBn: string;
    labelEn: string;
    hintBn: string;
    hintEn: string;
    value: string;
    onChange: (val: string) => void;
  }> = [
    {
      id: 'z-cash',
      labelBn: 'নগদ টাকা ও ব্যাংক ব্যালেন্স',
      labelEn: 'Cash & Bank Savings',
      hintBn: 'হাতে থাকা নগদ অর্থ, সেভিংস, এফডিআর বা মোবাইল ব্যাংকিং',
      hintEn: 'Cash in hand, checking/savings, fixed deposits',
      value: cashBank,
      onChange: setCashBank,
    },
    {
      id: 'z-gold',
      labelBn: 'স্বর্ণের বর্তমান বাজারমূল্য',
      labelEn: 'Gold Holdings (Current Resale Value)',
      hintBn: 'আপনার মালিকানাধীন স্বর্ণালংকার বা বারের বিক্রয়মূল্য',
      hintEn: 'Current resale value of gold jewelry or bullion',
      value: goldValue,
      onChange: setGoldValue,
    },
    {
      id: 'z-silver',
      labelBn: 'রৌপ্যের বর্তমান বাজারমূল্য',
      labelEn: 'Silver Holdings (Current Resale Value)',
      hintBn: 'আপনার মালিকানাধীন রূপার গহনা বা বার',
      hintEn: 'Current resale value of silver holdings',
      value: silverValue,
      onChange: setSilverValue,
    },
    {
      id: 'z-invest',
      labelBn: 'শেয়ার, বিনিয়োগ ও সঞ্চয়পত্র',
      labelEn: 'Shares & Investments',
      hintBn: 'যাকাতযোগ্য বিনিয়োগ বা লভ্যাংশের বর্তমান মূল্য',
      hintEn: 'Zakatable portion of stocks, funds, and investments',
      value: investments,
      onChange: setInvestments,
    },
    {
      id: 'z-biz',
      labelBn: 'ব্যবসার বিক্রয়যোগ্য পণ্য',
      labelEn: 'Business Inventory for Sale',
      hintBn: 'দোকান বা ব্যবসার স্টকে থাকা বিক্রয়ের জন্য মজুত মালামাল',
      hintEn: 'Market value of goods held for sale',
      value: businessGoods,
      onChange: setBusinessGoods,
    },
    {
      id: 'z-recv',
      labelBn: 'পাওনা টাকা (ফেরত পাওয়ার আশা আছে)',
      labelEn: 'Money Owed to You (Expected Back)',
      hintBn: 'অন্যকে দেওয়া ঋণ যা ফেরত পাওয়ার সম্ভাবনা রয়েছে',
      hintEn: 'Loans given that you reasonably expect to recover',
      value: receivables,
      onChange: setReceivables,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'যাকাত ক্যালকুলেটর' : 'Zakat Calculator'}
        subtitle={
          locale === 'bn'
            ? 'সম্পূর্ণ গোপনীয়তার সাথে আপনার বাৎসরিক যাকাতের হিসাব করুন—কোনো আর্থিক তথ্য কোথাও পাঠানো হয় না।'
            : 'Calculate your annual Zakat privately on your device—no financial data ever leaves your browser.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
        action={
          <Button variant="ghost" size="sm" onClick={resetAll}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'bn' ? 'রিসেট' : 'Reset'}</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <div className="space-y-5 lg:col-span-7">
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {locale === 'bn' ? 'মুদ্রা ও নিসাব নির্ধারণ' : 'Currency & Nisab Basis'}
              </h2>
              <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
                {(['BDT', 'USD'] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => handleCurrencyChange(curr)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      currency === curr
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {curr === 'BDT' ? '৳ টাকা (BDT)' : '$ USD'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setNisabBasis('silver')}
                className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                  nisabBasis === 'silver'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'রৌপ্য নিসাব (৫২.৫ ভরি / ৬১২.৩৬ গ্রাম)' : 'Silver Nisab (612.36g)'}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'সতর্কতামূলক ও দরিদ্রদের জন্য অধিক কল্যাণকর' : 'Cautious standard preferred by Hanafi scholars'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setNisabBasis('gold')}
                className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                  nisabBasis === 'gold'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text-main)]">
                  {locale === 'bn' ? 'স্বর্ণ নিসাব (৭.৫ ভরি / ৮৭.৪৮ গ্রাম)' : 'Gold Nisab (87.48g)'}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {locale === 'bn' ? 'শুধু স্বর্ণের ক্ষেত্রে প্রযোজ্য' : 'Standard threshold when holding only gold'}
                </div>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="silver-rate" className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  {locale === 'bn' ? `প্রতি গ্রাম রূপার দর (${sym})` : `Silver Price per Gram (${sym})`}
                </label>
                <input
                  id="silver-rate"
                  type="number"
                  min="0"
                  step="any"
                  value={silverPerGram}
                  onChange={(e) => setSilverPerGram(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="gold-rate" className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  {locale === 'bn' ? `প্রতি গ্রাম স্বর্ণের দর (${sym})` : `Gold Price per Gram (${sym})`}
                </label>
                <input
                  id="gold-rate"
                  type="number"
                  min="0"
                  step="any"
                  value={goldPerGram}
                  onChange={(e) => setGoldPerGram(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'আপনার যাকাতযোগ্য সম্পদ' : 'Your Zakatable Assets'}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.id}>
                  <label htmlFor={f.id} className="block text-xs font-semibold text-[var(--text-main)]">
                    {locale === 'bn' ? f.labelBn : f.labelEn}
                  </label>
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {locale === 'bn' ? f.hintBn : f.hintEn}
                  </p>
                  <input
                    id={f.id}
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0"
                    value={f.value}
                    onChange={(e) => f.onChange(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <label htmlFor="z-debts" className="block text-xs font-semibold text-[var(--status-error)]">
                {locale === 'bn' ? 'তাৎক্ষণিক ঋণ ও বকেয়া দায় (বাদ যাবে)' : 'Immediate Debts & Liabilities (Deducted)'}
              </label>
              <input
                id="z-debts"
                type="number"
                min="0"
                step="any"
                placeholder="0"
                value={debts}
                onChange={(e) => setDebts(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full max-w-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm tabular-nums text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
          </SurfaceCard>
        </div>

        {/* Live Calculation Result */}
        <div className="space-y-5 lg:col-span-5">
          <section className="rounded-3xl bg-[#0B3D32] p-6 text-[#FAF8F2]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D8C289]">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'bn' ? 'প্রদেয় যাকাত (২.৫%)' : 'Estimated Zakat Payable (2.5%)'}</span>
            </div>

            <div className="mt-3 font-display text-4xl font-bold text-white tabular-nums">
              {fmt(calc.zakatPayable)}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#D7E6E0]">
              {calc.isZakatable
                ? locale === 'bn'
                  ? 'আপনার নিট সম্পদ নিসাব পরিমাণ অতিক্রম করেছে। এক চান্দ্রবছর অতিবাহিত হলে ২.৫% যাকাত ফরজ হবে।'
                  : 'Your net wealth meets the Nisab threshold. Once held for one lunar year (Hawl), 2.5% Zakat is due.'
                : locale === 'bn'
                ? 'আপনার নিট সম্পদ নির্ধারিত নিসাবের নিচে থাকায় বর্তমানে যাকাত ফরজ নয়।'
                : 'Your net wealth is below the selected Nisab threshold, so Zakat is not currently obligatory.'}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-white/15 pt-4 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[#C8DDD5]">{locale === 'bn' ? 'মোট সম্পদ' : 'Total Assets'}</dt>
                <dd className="font-semibold text-white">{fmt(calc.totalAssets)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#C8DDD5]">{locale === 'bn' ? 'বাদকৃত ঋণ' : 'Deducted Debts'}</dt>
                <dd className="font-semibold text-white">− {fmt(calc.totalDebts)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#C8DDD5]">{locale === 'bn' ? 'নিট যাকাতযোগ্য সম্পদ' : 'Net Zakatable Wealth'}</dt>
                <dd className="font-semibold text-white">{fmt(calc.netWealth)}</dd>
              </div>
              <div className="flex justify-between border-t border-white/15 pt-2.5">
                <dt className="text-[#D8C289]">{locale === 'bn' ? 'বর্তমান নিসাব সীমা' : 'Current Nisab Threshold'}</dt>
                <dd className="font-semibold text-[#D8C289]">{fmt(calc.nisabThreshold)}</dd>
              </div>
            </dl>
          </section>

          <SurfaceCard className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
              <Info className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{locale === 'bn' ? 'জরুরি ফিকহি নোট' : 'Important Guidance'}</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'বসবাসের বাড়ি, ব্যক্তিগত গাড়ি ও দৈনন্দিন ব্যবহার্য আসবাবপত্রের ওপর যাকাত আসে না। জটিল ব্যবসায়িক সম্পদ, পেনশন বা দীর্ঘমেয়াদি ঋণের ক্ষেত্রে বিজ্ঞ আলেম বা মুফতির পরামর্শ নেওয়া উত্তম।'
                : 'Personal residence, daily vehicles, and household necessities are exempt from Zakat. For complex business assets, pensions, or long-term loans, please consult a qualified Islamic scholar.'}
            </p>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
