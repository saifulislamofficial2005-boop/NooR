import React from 'react';
import { Check, Palette, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  COLOR_THEME_PRESETS,
  isValidHexColor,
} from '../../shared/themeBuilder';
import { Button, SurfaceCard } from '../ui/Primitives';

export function ThemeBuilderCard() {
  const { locale, state, updatePreferences, pushToast } = useApp();
  const isBn = locale === 'bn';
  const { colorPreset, customAccentHex, uiCornerStyle } = state.preferences;

  const handleReset = () => {
    updatePreferences({
      colorPreset: 'emerald',
      customAccentHex: '#145A46',
      uiCornerStyle: 'soft',
    });
    pushToast(
      isBn
        ? 'ক্লাসিক নূর (মসজিদ পান্না) থিমে ফিরিয়ে আনা হয়েছে।'
        : 'Reset to Classic NOOR (Masjid Emerald) theme.',
      'info'
    );
  };

  return (
    <SurfaceCard className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-primary)]">
            <Palette className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              {isBn
                ? 'নিজের মতো কালার ও থিম বিল্ডার'
                : 'Personal Color & Theme Builder'}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {isBn
                ? 'ইসলামিক ঐতিহ্যবাহী ৬টি রঙের থিম বেছে নিন অথবা নিজের পছন্দের যেকোনো রঙ দিয়ে পুরো অ্যাপটি সাজিয়ে নিন—লাইট ও ডার্ক দুই মোডেই স্বয়ংক্রিয়ভাবে মানানসই হবে।'
                : 'Choose from 6 sacred Islamic palettes or pick any custom brand color to personalize the entire app in both Light and Dark modes.'}
            </p>
          </div>
        </div>

        {(colorPreset !== 'emerald' || uiCornerStyle !== 'soft') && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isBn ? 'ডিফল্ট রিসেট' : 'Reset Classic'}</span>
          </Button>
        )}
      </div>

      {/* 6 Curated Islamic Color Palettes */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {COLOR_THEME_PRESETS.map((preset) => {
          const active = colorPreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                updatePreferences({
                  colorPreset: preset.id,
                  customAccentHex: preset.swatchHex,
                })
              }
              className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-soft)]/70'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]/50'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex shrink-0 items-center -space-x-1.5">
                  <span
                    className="h-7 w-7 rounded-full border-2 border-[var(--bg-surface)]"
                    style={{ backgroundColor: preset.swatchHex }}
                  />
                  <span
                    className="h-5 w-5 rounded-full border-2 border-[var(--bg-surface)]"
                    style={{ backgroundColor: preset.goldHex }}
                  />
                </div>
                <span className="truncate text-xs font-semibold text-[var(--text-main)]">
                  {isBn ? preset.nameBn : preset.nameEn}
                </span>
              </div>
              {active && (
                <Check
                  className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Custom Hex Color Picker + Corner Style */}
      <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="custom-theme-color-picker"
            className="block text-sm font-medium text-[var(--text-main)]"
          >
            {isBn ? 'নিজের পছন্দের কাস্টম রঙ বেছে নিন' : 'Build Custom Accent Color'}
          </label>
          <div className="flex items-center gap-3">
            <input
              id="custom-theme-color-picker"
              type="color"
              value={isValidHexColor(customAccentHex) ? customAccentHex : '#145A46'}
              onChange={(e) =>
                updatePreferences({
                  colorPreset: 'custom',
                  customAccentHex: e.target.value.toUpperCase(),
                })
              }
              className="h-11 w-14 cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-1"
            />
            <input
              type="text"
              maxLength={7}
              value={customAccentHex}
              onChange={(e) => {
                const v = e.target.value.trim();
                if (isValidHexColor(v)) {
                  updatePreferences({ colorPreset: 'custom', customAccentHex: v.toUpperCase() });
                } else {
                  updatePreferences({ customAccentHex: v });
                }
              }}
              aria-label={isBn ? 'কাস্টম রঙের হেক্স কোড' : 'Custom color hex'}
              className="tabular-nums min-h-[44px] w-32 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 font-mono text-xs font-semibold text-[var(--text-main)]"
            />
            {colorPreset === 'custom' && (
              <span className="text-xs font-semibold text-[var(--brand-primary)]">
                {isBn ? 'কাস্টম সক্রিয়' : 'Custom Active'}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-[var(--text-main)]">
            {isBn ? 'কার্ড ও বাটনের স্টাইল' : 'Interface Shape Style'}
          </span>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={uiCornerStyle === 'soft' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => updatePreferences({ uiCornerStyle: 'soft' })}
            >
              {isBn ? 'নরম গোলাকার (Soft)' : 'Soft Rounded'}
            </Button>
            <Button
              variant={uiCornerStyle === 'crisp' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => updatePreferences({ uiCornerStyle: 'crisp' })}
            >
              {isBn ? 'জ্যামিতিক স্পষ্ট (Crisp)' : 'Crisp Geometric'}
            </Button>
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
}
