import React, { useState } from 'react';
import { ExternalLink, LocateFixed, MapPin, Navigation, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button, PageHeader, StateCard, SurfaceCard } from '../components/ui/Primitives';

interface GroundedPlace {
  title: string;
  uri: string;
  reviewSnippets: string[];
}

interface MosqueResponse {
  summary: string;
  places: GroundedPlace[];
  source: string;
  retrievedAt: string;
}

interface VerifiedMosqueDirectoryItem {
  id: string;
  divisionBn: string;
  divisionEn: string;
  nameBn: string;
  nameEn: string;
  locationBn: string;
  locationEn: string;
  featuresBn: string;
  featuresEn: string;
  mapsUrl: string;
}

const VERIFIED_MOSQUES_DIRECTORY: readonly VerifiedMosqueDirectoryItem[] = [
  {
    id: 'baitul-mukarram',
    divisionBn: 'ঢাকা বিভাগ',
    divisionEn: 'Dhaka Division',
    nameBn: 'বায়তুল মোকাররম জাতীয় মসজিদ',
    nameEn: 'Baitul Mukarram National Mosque',
    locationBn: 'পল্টন, ঢাকা',
    locationEn: 'Paltan, Dhaka',
    featuresBn: 'বাংলাদেশের জাতীয় মসজিদ · একসাথে ৪০,০০০+ মুসল্লির নামাজ, ওজু ও মহিলাদের নামাজের ব্যবস্থা।',
    featuresEn: 'National Mosque of Bangladesh · 40,000+ capacity, spacious Wudu & dedicated prayer halls.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Baitul+Mukarram+National+Mosque+Dhaka',
  },
  {
    id: 'tara-masjid-dhaka',
    divisionBn: 'ঢাকা বিভাগ',
    divisionEn: 'Dhaka Division',
    nameBn: 'তারা মসজিদ (মির্জা গোলাম পীরের মসজিদ)',
    nameEn: 'Star Mosque (Tara Masjid)',
    locationBn: 'আরমানিটোলা, পুরান ঢাকা',
    locationEn: 'Armanitola, Old Dhaka',
    featuresBn: 'মুঘল স্থাপত্যের ঐতিহাসিক মসজিদ · পাঁচ ওয়াক্ত জামাত ও জুমার নামাজ।',
    featuresEn: 'Historic Mughal-era mosque adorned with blue star mosaic · 5-waqt & Jummah congregation.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Star+Mosque+Armanitola+Dhaka',
  },
  {
    id: 'pagla-mosque-kishoreganj',
    divisionBn: 'ঢাকা বিভাগ',
    divisionEn: 'Dhaka Division',
    nameBn: 'পাগলা মসজিদ ও ইসলামিক কমপ্লেক্স',
    nameEn: 'Pagla Mosque & Islamic Complex',
    locationBn: 'নরসুন্দা নদীর তীর, কিশোরগঞ্জ',
    locationEn: 'Kishoreganj Sadar',
    featuresBn: 'ঐতিহাসিক তিন তলা জামে মসজিদ · বিশাল জুমার জামাত ও মাদ্রাসা কমপ্লেক্স।',
    featuresEn: 'Renowned 3-story Jame Mosque complex in Kishoreganj with large Friday congregation.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pagla+Mosque+Kishoreganj',
  },
  {
    id: 'andarkilla-chattogram',
    divisionBn: 'চট্টগ্রাম বিভাগ',
    divisionEn: 'Chattogram Division',
    nameBn: 'আন্দরকিল্লা শাহী জামে মসজিদ',
    nameEn: 'Andarkilla Shahi Jame Mosque',
    locationBn: 'আন্দরকিল্লা, চট্টগ্রাম',
    locationEn: 'Andarkilla, Chattogram',
    featuresBn: '১৬৬৭ সালে প্রতিষ্ঠিত চট্টগ্রামের প্রধান ঐতিহাসিক শাহী মসজিদ · বিশাল জুমা ও ঈদের জামাত।',
    featuresEn: 'Founded in 1667 · Historic central Shahi Jame Mosque of Chattogram.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Andarkilla+Shahi+Jame+Mosque+Chattogram',
  },
  {
    id: 'shahjalal-dargah-sylhet',
    divisionBn: 'সিলেট বিভাগ',
    divisionEn: 'Sylhet Division',
    nameBn: 'হযরত শাহজালাল (রহ.) দরগাহ জামে মসজিদ',
    nameEn: 'Hazrat Shahjalal Dargah Jame Mosque',
    locationBn: 'দরগাহ মহল্লা, সিলেট',
    locationEn: 'Dargah Gate, Sylhet',
    featuresBn: 'সিলেটের অন্যতম বৃহৎ জামে মসজিদ · ওজু, পাঁচ ওয়াক্ত নামাজ ও মহিলাদের আলাদা ইবাদতখানা।',
    featuresEn: 'Major congregational mosque of Sylhet with full Wudu and dedicated women’s prayer space.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hazrat+Shahjalal+Mazar+Sharif+Mosque+Sylhet',
  },
  {
    id: 'sixty-dome-bagerhat',
    divisionBn: 'খুলনা বিভাগ',
    divisionEn: 'Khulna Division',
    nameBn: 'ঐতিহাসিক ষাট গম্বুজ মসজিদ',
    nameEn: 'Sixty Dome Mosque (Shat Gombuj Masjid)',
    locationBn: 'বাগেরহাট সদর, খুলনা বিভাগ',
    locationEn: 'Bagerhat, Khulna Division',
    featuresBn: 'হযরত খান জাহান আলী (রহ.) নির্মিত ইউনেস্কো বিশ্ব ঐতিহ্যবাহী সুলতানি আমলের মসজিদ।',
    featuresEn: '15th-century UNESCO World Heritage Sultanate mosque built by Khan Jahan Ali.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sixty+Dome+Mosque+Bagerhat',
  },
  {
    id: 'choto-sona-rajshahi',
    divisionBn: 'রাজশাহী বিভাগ',
    divisionEn: 'Rajshahi Division',
    nameBn: 'ছোট সোনা মসজিদ ও বাঘা শাহী মসজিদ',
    nameEn: 'Choto Sona Mosque & Bagha Mosque',
    locationBn: 'চাঁপাইনবাবগঞ্জ ও বাঘা, রাজশাহী',
    locationEn: 'Chapainawabganj & Bagha, Rajshahi',
    featuresBn: 'সুলতান আলাউদ্দিন হোসেন শাহের আমলের টেরাকোটা ও পাথরের কারুকাজসমৃদ্ধ ঐতিহাসিক মসজিদ।',
    featuresEn: '15th-16th century Bengal Sultanate architectural masterpieces in Rajshahi division.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bagha+Shahi+Mosque+Rajshahi',
  },
  {
    id: 'guthia-barishal',
    divisionBn: 'বরিশাল বিভাগ',
    divisionEn: 'Barishal Division',
    nameBn: 'গুঠিয়া বায়তুল আমান জামে মসজিদ কমপ্লেক্স',
    nameEn: 'Guthia Baitul Aman Jame Masjid Complex',
    locationBn: 'উজিরপুর, বরিশাল',
    locationEn: 'Wazirpur, Barishal',
    featuresBn: '১৪ একর জমির ওপর নির্মিত অপূর্ব স্থাপত্য · একসাথে ২০,০০০+ মুসল্লির নামাজের ব্যবস্থা।',
    featuresEn: 'Magnificent mosque complex in Barishal with capacity for over 20,000 worshippers.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Guthia+Baitul+Aman+Jame+Masjid+Barishal',
  },
  {
    id: 'keramatia-rangpur',
    divisionBn: 'রংপুর বিভাগ',
    divisionEn: 'Rangpur Division',
    nameBn: 'কেরামতিয়া জামে মসজিদ',
    nameEn: 'Keramatia Jame Mosque',
    locationBn: 'মুন্সিপাড়া, রংপুর সদর',
    locationEn: 'Munshipara, Rangpur City',
    featuresBn: 'মাওলানা কারামত আলী জৌনপুরী (রহ.) প্রতিষ্ঠিত উত্তরবঙ্গের অন্যতম প্রধান ঐতিহাসিক জামে মসজিদ।',
    featuresEn: 'Historic central congregational mosque of Rangpur founded in the 19th century.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Keramatia+Jame+Mosque+Rangpur',
  },
  {
    id: 'boro-masjid-mymensingh',
    divisionBn: 'ময়মনসিংহ বিভাগ',
    divisionEn: 'Mymensingh Division',
    nameBn: 'চকবাজার বড় মসজিদ, ময়মনসিংহ',
    nameEn: 'Chawkbazar Boro Masjid, Mymensingh',
    locationBn: 'চকবাজার, ময়মনসিংহ সদর',
    locationEn: 'Chawkbazar, Mymensingh',
    featuresBn: 'ময়মনসিংহ অঞ্চলের প্রাচীন ও কেন্দ্রীয় জামে মসজিদ · পাঁচ ওয়াক্ত ও জুমার বিশাল জামাত এবং কওমি মাদ্রাসা।',
    featuresEn: 'Historic central Jame Masjid of Mymensingh with large Friday congregation.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Boro+Masjid+Mymensingh',
  },
];

export function MosquesView() {
  const { t, locale, state, activeCoords, isOnline, navigate } = useApp();

  const [searchInput, setSearchInput] = useState(state.preferences.savedCity || 'Dhaka');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<MosqueResponse | null>(null);

  const runSearch = async (payload: { query?: string; latitude?: number; longitude?: number }) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/maps/mosques', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          locale,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.message || t.mosques.offlineError);
        return;
      }

      setResult(data as MosqueResponse);
    } catch {
      setErrorMsg(t.mosques.offlineError);
    } finally {
      setLoading(false);
    }
  };

  const handleCitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    runSearch({ query: trimmed });
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg(t.mosques.locationUnsupported);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        runSearch({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          query: searchInput.trim() || undefined,
        });
      },
      () => {
        setLoading(false);
        setErrorMsg(t.mosques.locationDenied);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const directNearbyMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `mosque near ${searchInput.trim() || activeCoords.labelEn}`
  )}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.mosques.title}
        subtitle={t.mosques.subtitle}
        onBack={() => navigate({ tab: 'more' })}
        backLabel={t.common.back}
      />

      {!isOnline && (
        <StateCard
          variant="offline"
          title={t.common.offlineBanner}
          body={
            locale === 'bn'
              ? 'লাইভ ম্যাপ অনুসন্ধানের জন্য ইন্টারনেট প্রয়োজন, তবে নিচে বাংলাদেশের ৮ বিভাগের প্রধান ও ঐতিহাসিক মসজিদের অফলাইন ডিরেক্টরি দেওয়া আছে।'
              : 'Live map lookup requires internet. Ready offline directory of major mosques across all 8 Bangladesh divisions is available below.'
          }
        />
      )}

      {/* Search Form & 1-Tap Direct Google Maps Action */}
      <SurfaceCard className="space-y-4">
        <form onSubmit={handleCitySubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              maxLength={120}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.mosques.inputPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={loading || !isOnline || !searchInput.trim()}
            >
              <span>{t.mosques.searchButton}</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={loading || !isOnline}
              onClick={handleUseCurrentLocation}
            >
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
              <span>{t.mosques.useLocationButton}</span>
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--brand-soft)]/50 px-4 py-3">
          <div className="text-xs text-[var(--text-secondary)]">
            {locale === 'bn'
              ? `আপনার নির্বাচিত এলাকা (${activeCoords.labelBn}) বা যেকোনো শহরের কাছাকাছি সকল মসজিদ সরাসরি Google Maps অ্যাপে দেখতে:`
              : `Open all nearby mosques around ${activeCoords.labelEn} directly in Google Maps:`}
          </div>
          <a
            href={directNearbyMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {locale === 'bn' ? 'Google Maps-এ আশেপাশের মসজিদ খুলুন' : 'Open Nearby Mosques in Maps'}
            </span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </SurfaceCard>

      {/* Loading State */}
      {loading && (
        <StateCard
          variant="loading"
          title={t.common.loading}
          body={t.mosques.locating}
        />
      )}

      {/* Error State (Soft Note + Instant Google Maps Fallback) */}
      {!loading && errorMsg && (
        <SurfaceCard className="flex flex-col gap-3 border-[var(--accent-gold)]/40 bg-[var(--bg-canvas)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'সরাসরি ম্যাপে আপনার এলাকার মসজিদ দেখুন'
                : 'View Mosques in Your Area Directly on Maps'}
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{errorMsg}</p>
          </div>
          <a
            href={directNearbyMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'bn' ? 'ম্যাপে খুলুন' : 'Open in Google Maps'}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </SurfaceCard>
      )}

      {/* Grounded Live Results */}
      {!loading && result && (
        <div className="space-y-4">
          {result.summary && (
            <SurfaceCard>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <span className="text-xs font-semibold text-[var(--brand-primary)]">
                  {t.mosques.sourceAttribution}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(result.retrievedAt).toLocaleTimeString(
                    locale === 'bn' ? 'bn-BD' : 'en-US',
                    { hour: '2-digit', minute: '2-digit' }
                  )}
                </span>
              </div>
              <div className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-main)]">
                {result.summary}
              </div>
            </SurfaceCard>
          )}

          {result.places.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {result.places.map((place) => (
                <SurfaceCard key={place.uri} className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <h3 className="text-sm font-semibold text-[var(--text-main)]">
                        {place.title}
                      </h3>
                    </div>

                    {place.reviewSnippets.length > 0 && (
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        “{place.reviewSnippets[0]}”
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <a
                      href={place.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)]"
                    >
                      <span>{t.mosques.openInMaps}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </SurfaceCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Always-Available Verified National & Divisional Mosques Directory (Works 100% Offline) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn'
                ? 'বাংলাদেশের ৮ বিভাগের প্রধান ও ঐতিহাসিক জামে মসজিদ ডিরেক্টরি'
                : 'Verified Landmark Mosques Across All 8 Divisions of Bangladesh'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'অফলাইনেও তাৎক্ষণিক তথ্য ও এক ট্যাপে Google Maps নেভিগেশন।'
                : 'Instant offline reference with one-tap Google Maps directions.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {VERIFIED_MOSQUES_DIRECTORY.map((m) => (
            <SurfaceCard key={m.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--brand-primary)]">
                    {locale === 'bn' ? m.divisionBn : m.divisionEn}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {locale === 'bn' ? m.locationBn : m.locationEn}
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-[var(--text-main)]">
                  {locale === 'bn' ? m.nameBn : m.nameEn}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {locale === 'bn' ? m.featuresBn : m.featuresEn}
                </p>
              </div>

              <div className="pt-1">
                <a
                  href={m.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)]"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.mosques.openInMaps}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </SurfaceCard>
          ))}
        </div>
      </section>
    </div>
  );
}
