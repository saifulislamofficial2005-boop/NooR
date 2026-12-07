import React, { useState } from 'react';
import { ExternalLink, LocateFixed, MapPin, Search, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, PageHeader, StateCard, SurfaceCard } from '../components/ui/Primitives';

interface GroundedPlace {
  title: string;
  uri: string;
  reviewSnippets: string[];
}

interface MosqueSearchResponse {
  summary: string;
  places: GroundedPlace[];
  source: string;
  retrievedAt: string;
}

const QUICK_CITIES = [
  { bn: 'ঢাকা, ধানমন্ডি', en: 'Dhanmondi, Dhaka', query: 'Dhanmondi, Dhaka, Bangladesh' },
  { bn: 'চট্টগ্রাম', en: 'Chattogram', query: 'Chattogram, Bangladesh' },
  { bn: 'সিলেট', en: 'Sylhet', query: 'Sylhet, Bangladesh' },
  { bn: 'মক্কা আল-মুকাররামাহ', en: 'Makkah', query: 'Makkah, Saudi Arabia' },
];

/**
 * Safely renders plain/markdown-like lines into clean React elements without raw HTML injection.
 */
function SafeSummaryText({ text }: { text: string }) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
      {lines.map((line, index) => {
        const cleaned = line.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '');
        if (/^[-*•]\s+/.test(cleaned)) {
          return (
            <div key={index} className="flex items-start gap-2.5 pl-1">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]"
              />
              <span>{cleaned.replace(/^[-*•]\s+/, '')}</span>
            </div>
          );
        }
        return (
          <p key={index} className={index === 0 ? 'font-medium text-[var(--text-main)]' : ''}>
            {cleaned}
          </p>
        );
      })}
    </div>
  );
}

export function MosquesView() {
  const { t, locale, state, isOnline, navigate, updatePreferences } = useApp();
  const [query, setQuery] = useState(state.preferences.savedCity || '');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [locating, setLocating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState<MosqueSearchResponse | null>(null);
  const [lastPayload, setLastPayload] = useState<{
    query?: string;
    latitude?: number;
    longitude?: number;
  } | null>(null);

  const runSearch = async (payload: {
    query?: string;
    latitude?: number;
    longitude?: number;
  }) => {
    if (!isOnline) {
      setStatus('error');
      setErrorMessage(t.mosques.offlineError);
      return;
    }

    setLastPayload(payload);
    setStatus('loading');
    setErrorMessage('');

    try {
      const response = await fetch('/api/maps/mosques', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, locale }),
      });

      const data = await response.json();
      if (!response.ok) {
        setStatus('error');
        setErrorMessage(
          typeof data?.message === 'string'
            ? data.message
            : 'Unable to fetch nearby mosque listings right now.'
        );
        return;
      }

      setResult(data as MosqueSearchResponse);
      setStatus('success');
      if (payload.query) {
        updatePreferences({ savedCity: payload.query });
      }
    } catch {
      setStatus('error');
      setErrorMessage(
        locale === 'bn'
          ? 'সার্ভারের সঙ্গে সংযোগ করা যায়নি। আপনার ইন্টারনেট পরীক্ষা করে আবার চেষ্টা করুন।'
          : 'Could not connect to the server. Please check your connection and try again.'
      );
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    void runSearch({ query: trimmed });
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setStatus('error');
      setErrorMessage(t.mosques.locationUnsupported);
      return;
    }

    setLocating(true);
    setErrorMessage('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        void runSearch({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          query: query.trim() || undefined,
        });
      },
      () => {
        setLocating(false);
        setStatus('error');
        setErrorMessage(t.mosques.locationDenied);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.mosques.title}
        subtitle={t.mosques.subtitle}
        onBack={() => navigate({ tab: 'more' })}
        backLabel={t.common.back}
      />

      {/* Search Card */}
      <SurfaceCard className="space-y-4">
        <form onSubmit={handleFormSubmit} className="space-y-3">
          <label
            htmlFor="mosque-city-input"
            className="block text-sm font-medium text-[var(--text-main)]"
          >
            {t.mosques.inputLabel}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="mosque-city-input"
              type="text"
              maxLength={120}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.mosques.inputPlaceholder}
              className="min-h-[46px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
            <Button
              type="submit"
              disabled={!query.trim() || status === 'loading' || locating}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{t.mosques.searchButton}</span>
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {t.mosques.quickCitiesLabel}:
            </span>
            {QUICK_CITIES.map((city) => (
              <button
                key={city.query}
                type="button"
                onClick={() => {
                  setQuery(city.query);
                  void runSearch({ query: city.query });
                }}
                className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] transition-colors cursor-pointer"
              >
                {locale === 'bn' ? city.bn : city.en}
              </button>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            disabled={status === 'loading' || locating}
            onClick={handleUseLocation}
          >
            <LocateFixed className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{locating ? t.mosques.locating : t.mosques.useLocationButton}</span>
          </Button>
        </div>

        <div className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
          <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
          <p>{t.mosques.locationPrivacyNote}</p>
        </div>
      </SurfaceCard>

      {/* States */}
      {!isOnline && status !== 'success' && (
        <StateCard
          variant="offline"
          title={t.designSystem.offlineStateLabel}
          body={t.mosques.offlineError}
        />
      )}

      {status === 'idle' && isOnline && (
        <StateCard
          variant="empty"
          title={t.mosques.emptyTitle}
          body={t.mosques.emptyBody}
        />
      )}

      {status === 'loading' && (
        <StateCard
          variant="loading"
          title={t.common.loading}
          body={
            locale === 'bn'
              ? 'আশপাশের মসজিদের তালিকা খোঁজা হচ্ছে...'
              : 'Searching for nearby mosques...'
          }
        />
      )}

      {status === 'error' && (
        <StateCard
          variant="error"
          title={locale === 'bn' ? 'অনুসন্ধান সম্পন্ন হয়নি' : 'Search could not complete'}
          body={errorMessage}
          actionLabel={lastPayload ? t.common.retry : undefined}
          onAction={lastPayload ? () => void runSearch(lastPayload) : undefined}
        />
      )}

      {/* Results */}
      {status === 'success' && result && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <SurfaceCard className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                {t.mosques.resultsTitle}
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                {new Date(result.retrievedAt).toLocaleTimeString(locale === 'bn' ? 'bn-BD' : 'en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            {result.summary ? (
              <SafeSummaryText text={result.summary} />
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">{t.mosques.emptyBody}</p>
            )}
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-5">
            <h2 className="mb-4 text-base font-semibold text-[var(--text-main)]">
              {t.mosques.mapLinksTitle}
            </h2>

            {result.places.length === 0 ? (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {locale === 'bn'
                  ? 'এই অনুসন্ধানের জন্য আলাদা ম্যাপ লিংক পাওয়া যায়নি; আরও নির্দিষ্ট এলাকার নাম লিখে চেষ্টা করুন।'
                  : 'No direct Google Maps place links were returned for this query. Try a more specific neighborhood or city name.'}
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {result.places.map((place) => (
                  <li key={place.uri} className="py-3.5 first:pt-0 last:pb-0">
                    <a
                      href={place.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-3 rounded-xl py-1 transition-colors hover:text-[var(--brand-primary)]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)] group-hover:text-[var(--brand-primary)]">
                          <MapPin className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                          <span className="truncate">{place.title}</span>
                        </div>
                        {place.reviewSnippets.length > 0 && (
                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                            “{place.reviewSnippets[0]}”
                          </p>
                        )}
                        <span className="mt-1 inline-block text-xs font-medium text-[var(--brand-primary)]">
                          {t.mosques.openInMaps}
                        </span>
                      </div>
                      <ExternalLink
                        className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
