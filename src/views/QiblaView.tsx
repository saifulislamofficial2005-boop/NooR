import React, { useEffect, useMemo, useState } from 'react';
import { Compass, LocateFixed, MapPin, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PRESET_CITIES,
  calculateQiblaDirection,
  matchCityPreset,
  toBengaliDigits,
} from '../shared/prayerTimes';
import { Button, PageHeader, SurfaceCard } from '../components/ui/Primitives';

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export function QiblaView() {
  const { locale, state, navigate, pushToast } = useApp();
  const initialCity = useMemo(
    () => matchCityPreset(state.preferences.savedCity),
    [state.preferences.savedCity]
  );

  const [location, setLocation] = useState({
    lat: initialCity.lat,
    lng: initialCity.lng,
    labelBn: `${initialCity.nameBn}, ${initialCity.countryBn}`,
    labelEn: `${initialCity.nameEn}, ${initialCity.countryEn}`,
  });

  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const [sensorActive, setSensorActive] = useState(false);
  const [locating, setLocating] = useState(false);

  const qibla = useMemo(
    () => calculateQiblaDirection(location.lat, location.lng),
    [location.lat, location.lng]
  );

  useEffect(() => {
    if (!sensorActive) return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEventWithWebkit;
      if (typeof ev.webkitCompassHeading === 'number' && !Number.isNaN(ev.webkitCompassHeading)) {
        setCompassHeading(ev.webkitCompassHeading);
      } else if (typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
        setCompassHeading((360 - event.alpha) % 360);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [sensorActive]);

  const enableCompassSensor = async () => {
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof devOrient?.requestPermission === 'function') {
      try {
        const res = await devOrient.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
        } else {
          pushToast(
            locale === 'bn'
              ? 'কম্পাস সেন্সরের অনুমতি দেওয়া হয়নি। নিচের ডিগ্রি নির্দেশনা ব্যবহার করুন।'
              : 'Compass permission declined. Use the bearing degree guide below.',
            'info'
          );
        }
      } catch {
        setSensorActive(true);
      }
    } else {
      setSensorActive(true);
      pushToast(
        locale === 'bn'
          ? 'মোবাইল ফোনে কম্পাস সেন্সর থাকলে তীরটি স্বয়ংক্রিয়ভাবে ঘুরবে।'
          : 'Live compass active on supported mobile devices.',
        'info'
      );
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          labelBn: `বর্তমান অবস্থান (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`,
          labelEn: `Current Location (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`,
        });
      },
      () => {
        setLocating(false);
        pushToast(
          locale === 'bn'
            ? 'লোকেশন পাওয়া যায়নি। তালিকা থেকে আপনার শহর বেছে নিন।'
            : 'Could not read GPS location. Select your city below.',
          'info'
        );
      },
      { timeout: 10000 }
    );
  };

  // Angle to rotate the Qibla needle relative to top of dial
  const needleRotation =
    compassHeading !== null
      ? (qibla.bearingDegrees - compassHeading + 360) % 360
      : qibla.bearingDegrees;

  const isAligned =
    compassHeading !== null &&
    (needleRotation <= 7 || needleRotation >= 353);

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === 'bn' ? 'কিবলা দিকনির্দেশনা' : 'Qibla Direction'}
        subtitle={
          locale === 'bn'
            ? 'আপনার অবস্থান থেকে পবিত্র কাবা শরীফের সঠিক দিক ও দূরত্ব।'
            : 'Accurate bearing and distance to the Holy Kaaba in Makkah from your location.'
        }
        onBack={() => navigate({ tab: 'more' })}
        backLabel={locale === 'bn' ? 'ফিরে যান' : 'Back'}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive SVG Compass Dial */}
        <SurfaceCard className="flex flex-col items-center justify-center py-8 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>{locale === 'bn' ? location.labelBn : location.labelEn}</span>
          </div>

          <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
            <svg
              viewBox="0 0 260 260"
              className="h-full w-full"
              role="img"
              aria-label={locale === 'bn' ? 'কিবলা কম্পাস ডায়াল' : 'Qibla compass dial'}
            >
              {/* Outer ring */}
              <circle
                cx="130"
                cy="130"
                r="120"
                fill="var(--bg-canvas)"
                stroke={isAligned ? 'var(--status-success)' : 'var(--border-strong)'}
                strokeWidth={isAligned ? '4' : '2'}
              />
              <circle
                cx="130"
                cy="130"
                r="98"
                fill="none"
                stroke="var(--border-subtle)"
                strokeDasharray="3 5"
                strokeWidth="1.5"
              />

              {/* Rotating Dial Marks (rotates with compassHeading when live) */}
              <g
                transform={`rotate(${compassHeading !== null ? -compassHeading : 0} 130 130)`}
                style={{ transition: 'transform 180ms ease-out' }}
              >
                <text x="130" y="28" textAnchor="middle" fill="var(--status-error)" fontSize="14" fontWeight="700">
                  N
                </text>
                <text x="234" y="135" textAnchor="middle" fill="var(--text-muted)" fontSize="13" fontWeight="600">
                  E
                </text>
                <text x="130" y="242" textAnchor="middle" fill="var(--text-muted)" fontSize="13" fontWeight="600">
                  S
                </text>
                <text x="26" y="135" textAnchor="middle" fill="var(--text-muted)" fontSize="13" fontWeight="600">
                  W
                </text>
              </g>

              {/* Qibla Pointer Arrow */}
              <g
                transform={`rotate(${needleRotation} 130 130)`}
                style={{ transition: 'transform 180ms ease-out' }}
              >
                <line
                  x1="130"
                  y1="130"
                  x2="130"
                  y2="46"
                  stroke="var(--brand-primary)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <polygon points="130,30 120,52 140,52" fill="var(--brand-primary)" />
                {/* Miniature Kaaba square emblem near tip */}
                <rect x="122" y="54" width="16" height="16" rx="2" fill="#17201C" stroke="#C49A45" strokeWidth="1.5" />
                <line x1="122" y1="60" x2="138" y2="60" stroke="#C49A45" strokeWidth="1.5" />
                <circle cx="130" cy="130" r="8" fill="var(--brand-primary)" />
                <circle cx="130" cy="130" r="3" fill="#FAF8F2" />
              </g>
            </svg>
          </div>

          <div className="mt-5 text-center">
            <div className="font-display text-3xl font-bold text-[var(--brand-primary)] tabular-nums">
              {locale === 'bn'
                ? `${toBengaliDigits(qibla.bearingDegrees)}°`
                : `${qibla.bearingDegrees}°`}
            </div>
            <div className="mt-1 text-sm font-medium text-[var(--text-main)]">
              {locale === 'bn'
                ? `উত্তর দিক থেকে ঘড়ির কাঁটার দিকে · ${qibla.cardinalBn}`
                : `Clockwise from True North · ${qibla.cardinalEn}`}
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
              {locale === 'bn'
                ? `পবিত্র কাবা শরীফ থেকে দূরত্ব: প্রায় ${toBengaliDigits(qibla.distanceKm.toLocaleString('en-US'))} কিমি`
                : `Distance to Kaaba: ~${qibla.distanceKm.toLocaleString('en-US')} km`}
            </div>
            {isAligned && (
              <div className="mt-2 text-xs font-semibold text-[var(--status-success)]">
                {locale === 'bn' ? 'আপনার ফোন এখন কিবলামুখী রয়েছে' : 'Your device is aligned with Qibla'}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button variant="primary" size="sm" onClick={() => void enableCompassSensor()}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>
                {sensorActive
                  ? locale === 'bn'
                    ? 'লাইভ কম্পাস সক্রিয়'
                    : 'Live Compass Active'
                  : locale === 'bn'
                  ? 'মোবাইল কম্পাস চালু করুন'
                  : 'Enable Live Compass'}
              </span>
            </Button>
            <Button variant="secondary" size="sm" disabled={locating} onClick={handleUseLocation}>
              <LocateFixed className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>{locale === 'bn' ? 'বর্তমান অবস্থান' : 'Use GPS'}</span>
            </Button>
          </div>
        </SurfaceCard>

        {/* City Selection & Calibration Guidance */}
        <div className="space-y-5 lg:col-span-5">
          <SurfaceCard className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {locale === 'bn' ? 'শহর নির্বাচন করুন' : 'Select Your City'}
            </h2>
            <select
              aria-label={locale === 'bn' ? 'শহর নির্বাচন করুন' : 'Select City'}
              value={PRESET_CITIES.find((c) => c.lat === location.lat && c.lng === location.lng)?.id ?? 'dhaka'}
              onChange={(e) => {
                const c = PRESET_CITIES.find((item) => item.id === e.target.value);
                if (!c) return;
                setLocation({
                  lat: c.lat,
                  lng: c.lng,
                  labelBn: `${c.nameBn}, ${c.countryBn}`,
                  labelEn: `${c.nameEn}, ${c.countryEn}`,
                });
              }}
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-main)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              {PRESET_CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {locale === 'bn' ? `${city.nameBn} (${city.countryBn})` : `${city.nameEn} (${city.countryEn})`}
                </option>
              ))}
            </select>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {locale === 'bn'
                ? 'বাংলাদেশের অধিকাংশ জেলা থেকে কিবলার দিক প্রায় ২৭৭°–২৭৮° (পশ্চিম থেকে সামান্য উত্তর ঘেঁষে)।'
                : 'From most of Bangladesh, Qibla lies near 277°–278° (just slightly north of due West).'}
            </p>
          </SurfaceCard>

          <SurfaceCard className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
              <ShieldAlert className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
              <span>{locale === 'bn' ? 'সঠিক দিক পাওয়ার নির্দেশনা' : 'Calibration Tips'}</span>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              <li>
                {locale === 'bn'
                  ? '• ফোনটি সমতল অবস্থায় ধরে ইংরেজি "8" আকৃতিতে দুই-তিনবার ঘুরিয়ে ক্যালিব্রেট করুন।'
                  : '• Hold your phone flat and move it gently in a figure-8 motion to calibrate the magnetometer.'}
              </li>
              <li>
                {locale === 'bn'
                  ? '• চুম্বকীয় কভার, ধাতব টেবিল বা স্পিকারের কাছ থেকে দূরে দাঁড়ান।'
                  : '• Keep away from magnetic cases, metal frames, or speakers that can disturb compass accuracy.'}
              </li>
              <li>
                {locale === 'bn'
                  ? '• ডেস্কটপ কম্পিউটারে সেন্সর না থাকলে উপরের ডিগ্রি (উত্তর দিক থেকে ঘড়ির কাঁটার দিকে) অনুসরণ করুন।'
                  : '• On desktop devices without sensors, use the exact degree bearing clockwise from True North.'}
              </li>
            </ul>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
