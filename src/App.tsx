/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AudioPlayerProvider } from './context/AudioPlayerContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { HomeView } from './views/HomeView';
import { QuranView } from './views/QuranView';
import { AudioView } from './views/AudioView';
import { AmalView } from './views/AmalView';
import { MosquesView } from './views/MosquesView';
import { LearnView } from './views/LearnView';
import { PrayerTimesView } from './views/PrayerTimesView';
import { QiblaView } from './views/QiblaView';
import { HadithView } from './views/HadithView';
import { TafsirView } from './views/TafsirView';
import { DuaView } from './views/DuaView';
import { RamadanView } from './views/RamadanView';
import { ZakatView } from './views/ZakatView';
import { AsmaUlHusnaView } from './views/AsmaUlHusnaView';
import { TasbihView } from './views/TasbihView';
import { NamazGuideView } from './views/NamazGuideView';
import { HajjUmrahView } from './views/HajjUmrahView';
import {
  DesignSystemView,
  MoreView,
  ProvenanceView,
  SettingsView,
} from './views/MoreAndSubViews';

function RouteContent() {
  const { route } = useApp();

  if (route.tab === 'home') return <HomeView />;
  if (route.tab === 'quran') return <QuranView />;
  if (route.tab === 'audio') return <AudioView />;
  if (route.tab === 'amal') return <AmalView />;

  switch (route.sub) {
    case 'mosques':
      return <MosquesView />;
    case 'prayer':
      return <PrayerTimesView />;
    case 'namaz-guide':
      return <NamazGuideView />;
    case 'hajj':
      return <HajjUmrahView />;
    case 'qibla':
      return <QiblaView />;
    case 'learn':
      return <LearnView />;
    case 'hadith':
      return <HadithView />;
    case 'tafsir':
      return <TafsirView />;
    case 'dua':
      return <DuaView />;
    case 'ramadan':
      return <RamadanView />;
    case 'zakat':
      return <ZakatView />;
    case 'asma':
      return <AsmaUlHusnaView />;
    case 'tasbih':
      return <TasbihView />;
    case 'provenance':
      return <ProvenanceView />;
    case 'design-system':
      return <DesignSystemView />;
    case 'settings':
      return <SettingsView />;
    default:
      return <MoreView />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AudioPlayerProvider>
          <AppShell>
            <RouteContent />
          </AppShell>
        </AudioPlayerProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
