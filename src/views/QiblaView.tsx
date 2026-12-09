import React, { useEffect, useState } from 'react';
import { Compass, ExternalLink, LocateFixed, Navigation } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateQiblaDirection,
  GLOBAL_PRESET_CITIES,
  matchCityPreset,
  PRESET_CITIES,
} from '../shared/prayerTimes';
import {
  BANGLADESH_64_DISTRICTS,
  BANGLADESH_DIVISIONS,
} from '../shared/bangladeshDistricts';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

interface DeviceOrientationEventWithPermission extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function QiblaView() {
  const {
    t,
    locale,
    state,
    activeCoords,
    detectCurrentLocation,
    updatePreferences,
    navigate,
  } = useApp();

  const [locating, setLocating] = useState(false);
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [sensorActive, setSensorActive] = useState(false);

  const selectedCity = matchCityPreset(state.preferences.savedCity);

  const qibla = calculateQiblaDirection(activeCoords.lat, activeCoords.lng);
  const qiblaBearing = qibla.bearingDegrees;
  const distanceKm = qibla.distanceKm;
  const cardinal = locale === 'bn' ? qibla.cardinalBn : qibla.cardinalEn;

  const handleUseGps = async () => {
    setLocating(true);
    try {
      await detectCurrentLocation();
    } finally {
      setLocating(false);
    }
  };

  const handleSelectCity = (cityId: string) => {
    const found = PRESET_CITIES.find((c) => c.id === cityId);
    if (!found) return;
    updatePreferences({
      savedCity: found.nameEn,
      savedLat: undefined,
      savedLng: undefined,
      savedUtcOffset: undefined,
    });
  };

  useEffect(() => {
    if (!sensorActive) return;

    const onOrientation = (e: Event) => {
      const ev = e as DeviceOrientationEventWithPermission;
      if (typeof ev.webkitCompassHeading === 'number') {
        setDeviceHeading(Math.round(ev.webkitCompassHeading));
      } else if (typeof ev.alpha === 'number') {
        setDeviceHeading(Math.round((360 - ev.alpha) % 360));
      }
    };

    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrientation, true);
      window.removeEventListener('deviceorientation', onOrientation, true);
    };
  }, [sensorActive]);

  const enableCompassSensor = async () => {
    const Ctor = (window as unknown as { DeviceOrientationEvent?: DeviceOrientationConstructorWithPermission })
      .DeviceOrientationEvent;
    if (Ctor && typeof Ctor.requestPermission === 'function') {
      try {
        const res = await Ctor.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
        }
      } catch {
        setSensorActive(true);
      }
    } else {
      setSensorActive(true);
    }
  };

  const needleRotation =
    deviceHeading !== null ? (qiblaBearing - deviceHeading + 360) % 360 : qiblaBearing;
  const dialRotation = deviceHeading !== null ? -deviceHeading : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.more.items.qibla.title}
        subtitle={t.more.items.qibla.desc}
        onBack={() => navigate({ tab: 'more' })}
        backLabel={t.common.back}
      />

      {/* Location Selector synced with Prayer Times & 64 Bangladesh Districts */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              {locale === 'bn' ? 'আপনার বর্তমান অবস্থান (নামাজের সময়ের সাথে যুক্ত)' : 'Your Active Location (Synced with Prayer Times)'}
            </div>
            <div className="mt-0.5 text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? activeCoords.labelBn : activeCoords.labelEn}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={locale === 'bn' ? 'শহর বা জেলা নির্বাচন' : 'Select city or district'}
              value={activeCoords.isGps ? '' : selectedCity.id}
              onChange={(e) => {
                if (e.target.value) handleSelectCity(e.target.value);
              }}
              className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              {activeCoords.isGps && (
                <option value="">
                  {locale === 'bn' ? '📍 বর্তমান জিপিএস অবস্থান' : '📍 Current GPS Position'}
                </option>
              )}
              {BANGLADESH_DIVISIONS.map((div) => (
                <optgroup
                  key={div.id}
                  label={locale === 'bn' ? `বাংলাদেশ · ${div.nameBn}` : `Bangladesh · ${div.nameEn}`}
                >
                  {BANGLADESH_64_DISTRICTS.filter((d) => d.division === div.id).map((city) => (
                    <option key={city.id} value={city.id}>
                      {locale === 'bn' ? city.nameBn : city.nameEn}
                    </option>
                  ))}
                </optgroup>
              ))}
              <optgroup
                label={locale === 'bn' ? 'বিশ্বের প্রধান মুসলিম শহর' : 'Global Ummah Cities'}
              >
                {GLOBAL_PRESET_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {locale === 'bn'
                      ? `${city.nameBn}, ${city.countryBn}`
                      : `${city.nameEn}, ${city.countryEn}`}
                  </option>
                ))}
              </optgroup>
            </select>

            <Button
              variant="secondary"
              size="sm"
              disabled={locating}
              onClick={() => void handleUseGps()}
            >
              <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {locating
                  ? t.common.loading
                  : locale === 'bn'
                  ? 'জিপিএস অবস্থান'
                  : 'Use GPS Location'}
              </span>
            </Button>
          </div>
        </div>
      </SurfaceCard>

      {/* Main Qibla Compass Dial */}
      <SurfaceCard className="flex flex-col items-center py-8 text-center">
        <div className="mb-6 flex flex-wrap items-center justify-center gap-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3">
            <div className="text-xs text-[var(--text-muted)]">
              {locale === 'bn' ? 'কিবলার দিক (উত্তর থেকে)' : 'Qibla Bearing (from North)'}
            </div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums text-[var(--brand-primary)]">
              {qiblaBearing}° ({cardinal})
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3">
            <div className="text-xs text-[var(--text-muted)]">
              {locale === 'bn' ? 'কাবা শরীফের দূরত্ব' : 'Distance to Kaaba'}
            </div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums text-[var(--text-main)]">
              {distanceKm.toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')} km
            </div>
          </div>
        </div>

        {/* SVG Compass Dial */}
        <div className="relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
          <svg
            viewBox="0 0 260 260"
            className="h-full w-full transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${dialRotation}deg)` }}
            aria-label={t.more.items.qibla.title}
          >
            {/* Outer Ring */}
            <circle
              cx="130"
              cy="130"
              r="120"
              fill="var(--bg-canvas)"
              stroke="var(--border-strong)"
              strokeWidth="2"
            />
            <circle
              cx="130"
              cy="130"
              r="104"
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Cardinal Labels */}
            <text
              x="130"
              y="28"
              textAnchor="middle"
              fill="var(--brand-primary)"
              fontSize="14"
              fontWeight="700"
            >
              {locale === 'bn' ? 'উ (N)' : 'N'}
            </text>
            <text
              x="234"
              y="135"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="13"
              fontWeight="600"
            >
              {locale === 'bn' ? 'পূ (E)' : 'E'}
            </text>
            <text
              x="130"
              y="242"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="13"
              fontWeight="600"
            >
              {locale === 'bn' ? 'দ (S)' : 'S'}
            </text>
            <text
              x="26"
              y="135"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="13"
              fontWeight="600"
            >
              {locale === 'bn' ? 'প (W)' : 'W'}
            </text>
          </svg>

          {/* Qibla Pointer Needle */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out"
            style={{ transform: `rotate(${needleRotation}deg)` }}
          >
            <svg viewBox="0 0 260 260" className="h-full w-full">
              {/* Kaaba Marker at Tip */}
              <g transform="translate(130, 44)">
                <rect
                  x="-11"
                  y="-11"
                  width="22"
                  height="22"
                  rx="4"
                  fill="#18221D"
                  stroke="#C49A45"
                  strokeWidth="2.5"
                />
                <line x1="-8" y1="-3" x2="8" y2="-3" stroke="#C49A45" strokeWidth="2" />
              </g>

              {/* North-pointing Qibla Arrow */}
              <polygon points="130,62 121,130 130,122 139,130" fill="var(--brand-primary)" />
              {/* Tail */}
              <polygon points="130,192 124,130 130,136 136,130" fill="var(--border-strong)" />
              <circle cx="130" cy="130" r="7" fill="#C49A45" />
            </svg>
          </div>
        </div>

        <p className="mt-5 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
          {deviceHeading !== null
            ? locale === 'bn'
              ? `কম্পাস সেন্সর সক্রিয় (${deviceHeading}°)। কাবা শরীফের আইকন যেদিকে নির্দেশ করছে সেদিকে মুখ করুন।`
              : `Live compass sensor active (${deviceHeading}°). Turn until the Kaaba pointer aligns straight ahead.`
            : locale === 'bn'
            ? `উত্তর দিক (N / ০°) থেকে ঘড়ির কাঁটার দিকে ${qiblaBearing}° কোণে পবিত্র কাবা শরীফের দিক (${cardinal})।`
            : `Face ${qiblaBearing}° clockwise from true North (${cardinal}) toward the Sacred Kaaba in Makkah.`}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {!sensorActive && (
            <Button variant="secondary" size="sm" onClick={() => void enableCompassSensor()}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === 'bn'
                  ? 'ফোনের লাইভ কম্পাস সেন্সর চালু করুন'
                  : 'Enable Live Phone Compass Sensor'}
              </span>
            </Button>
          )}

          <a
            href={`https://www.google.com/maps/dir/?api=1&origin=${activeCoords.lat},${activeCoords.lng}&destination=21.4225,39.8262`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--brand-primary)]"
          >
            <Navigation className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>
              {locale === 'bn' ? 'ম্যাপে কাবার সরলরেখা দেখুন' : 'View Kaaba Direction on Map'}
            </span>
            <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
          </a>
        </div>
      </SurfaceCard>
    </div>
  );
}
