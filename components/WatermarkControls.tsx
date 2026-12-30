'use client';

import React, { useId } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import {
  type DatePosition,
  WATERMARK_COLORS,
  type WatermarkColorId,
  type WatermarkSettings,
  formatIndonesianDate,
} from '@/lib/watermark';

interface WatermarkControlsProps {
  purpose: string;
  recipient: string;
  isoDate: string;
  watermarkPreviewText: string;
  settings: WatermarkSettings;
  isAdvancedOpen: boolean;
  onToggleAdvanced: () => void;
  onPurposeChange: (value: string) => void;
  onRecipientChange: (value: string) => void;
  onDateChange: (isoDate: string) => void;
  onSetToday: () => void;
  onSettingsChange: (patch: Partial<WatermarkSettings>) => void;
  onResetSettings: () => void;
}

const DATE_POSITION_OPTIONS: Array<{
  id: 'end' | 'start' | 'hidden';
  label: string;
}> = [
  { id: 'end', label: 'Di akhir' },
  { id: 'start', label: 'Di awal' },
  { id: 'hidden', label: 'Tanpa tgl' },
];

export function WatermarkControls({
  purpose,
  recipient,
  isoDate,
  watermarkPreviewText,
  settings,
  isAdvancedOpen,
  onToggleAdvanced,
  onPurposeChange,
  onRecipientChange,
  onDateChange,
  onSetToday,
  onSettingsChange,
  onResetSettings,
}: WatermarkControlsProps) {
  const purposeId = useId();
  const recipientId = useId();
  const dateId = useId();
  const opacityId = useId();
  const fontSizeId = useId();
  const spacingId = useId();
  const angleId = useId();
  const advancedPanelId = useId();

  const formattedDate = formatIndonesianDate(isoDate);
  const currentDateMode: 'end' | 'start' | 'hidden' = !settings.includeDate
    ? 'hidden'
    : settings.datePosition;

  const handleDateModeSelect = (mode: 'end' | 'start' | 'hidden') => {
    if (mode === 'hidden') {
      onSettingsChange({ includeDate: false });
      return;
    }
    onSettingsChange({
      includeDate: true,
      datePosition: mode as DatePosition,
    });
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby="watermark-inputs-title" className="space-y-4">
        <h2
          id="watermark-inputs-title"
          className="text-sm font-bold text-[#1E1A38] tracking-tight"
        >
          Data Stempel
        </h2>

        <div className="space-y-1.5">
          <label
            htmlFor={purposeId}
            className="block text-sm font-medium text-[#2E294E]"
          >
            Untuk keperluan apa <span className="text-[#C9447A]">*</span>
          </label>
          <input
            id={purposeId}
            type="text"
            value={purpose}
            onChange={(e) => onPurposeChange(e.target.value)}
            placeholder="Contoh: Sewa kos, Verifikasi akun"
            maxLength={80}
            autoComplete="off"
            className="w-full min-h-[46px] rounded-xl border border-[#E4E0F5] bg-[#FAF9FE] px-3.5 text-sm text-[#1E1A38] placeholder:text-[#9691B0] focus:bg-white focus:outline-none focus:border-[#463599] focus:ring-2 focus:ring-[#463599]/15 transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={recipientId}
            className="block text-sm font-medium text-[#2E294E]"
          >
            Dikirim ke siapa <span className="text-[#C9447A]">*</span>
          </label>
          <input
            id={recipientId}
            type="text"
            value={recipient}
            onChange={(e) => onRecipientChange(e.target.value)}
            placeholder="Contoh: Kos Melati, PT ABC Finance"
            maxLength={80}
            autoComplete="off"
            className="w-full min-h-[46px] rounded-xl border border-[#E4E0F5] bg-[#FAF9FE] px-3.5 text-sm text-[#1E1A38] placeholder:text-[#9691B0] focus:bg-white focus:outline-none focus:border-[#463599] focus:ring-2 focus:ring-[#463599]/15 transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={dateId}
              className="block text-sm font-medium text-[#2E294E]"
            >
              Tanggal
            </label>
            <button
              type="button"
              onClick={onSetToday}
              className="min-h-[32px] text-xs font-semibold text-[#463599] hover:text-[#332477] underline underline-offset-4 decoration-[#C8C0ED] hover:decoration-[#463599] transition-colors cursor-pointer whitespace-nowrap"
            >
              Hari ini
            </button>
          </div>
          <input
            id={dateId}
            type="date"
            value={isoDate}
            onChange={(e) => {
              if (e.target.value) {
                onDateChange(e.target.value);
              }
            }}
            className="w-full min-h-[46px] rounded-xl border border-[#E4E0F5] bg-[#FAF9FE] px-3.5 font-mono text-sm text-[#1E1A38] focus:bg-white focus:outline-none focus:border-[#463599] focus:ring-2 focus:ring-[#463599]/15 transition-colors"
          />
          {formattedDate && (
            <p className="font-mono text-xs text-[#6A6780]">
              Format stempel: {formattedDate}
            </p>
          )}
        </div>

        <div className="pt-1 space-y-1.5 rounded-xl bg-[#F5F3FC] px-3.5 py-3">
          <span className="block text-[11px] font-semibold text-[#6454B4]">
            Teks watermark aktif
          </span>
          <p
            data-testid="watermark-text-preview"
            className={`font-mono text-xs leading-relaxed break-words ${
              watermarkPreviewText
                ? 'text-[#1E1A38] font-semibold'
                : 'text-[#8782A1]'
            }`}
          >
            {watermarkPreviewText ||
              `KEPERLUAN · PENERIMA${formattedDate ? ` · ${formattedDate}` : ''}`}
          </p>
        </div>
      </section>

      <section
        id="settings-section"
        className="border-t border-[#ECEAF6] pt-4 scroll-mt-24"
      >
        <button
          type="button"
          onClick={onToggleAdvanced}
          aria-expanded={isAdvancedOpen}
          aria-controls={advancedPanelId}
          className="w-full min-h-[44px] flex items-center justify-between gap-2 text-sm font-bold text-[#1E1A38] hover:text-[#463599] transition-colors cursor-pointer"
        >
          <span>Pengaturan Stempel</span>
          <span className="w-7 h-7 rounded-full bg-[#F3F0FC] flex items-center justify-center text-[#463599]">
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isAdvancedOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {isAdvancedOpen && (
            <motion.div
              id={advancedPanelId}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="pt-3.5 pb-1 space-y-5"
            >
              {/* Color preset selector */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#2E294E]">
                  Warna teks
                </span>
                <div
                  role="radiogroup"
                  aria-label="Warna teks watermark"
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F3F0FC]"
                >
                  {WATERMARK_COLORS.map((preset) => {
                    const active = settings.colorId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() =>
                          onSettingsChange({ colorId: preset.id as WatermarkColorId })
                        }
                        className={`min-h-[40px] rounded-lg px-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#463599] shadow-xs'
                            : 'text-[#6A6780] hover:text-[#1E1A38]'
                        }`}
                      >
                        <span
                          className={`w-3 h-3 rounded-full shrink-0 ${preset.swatchClass}`}
                          aria-hidden="true"
                        />
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Opacity slider */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={opacityId} className="font-semibold text-[#2E294E]">
                    Transparansi
                  </label>
                  <span className="font-mono font-semibold text-[#463599] tabular-nums">
                    {settings.opacity}%
                  </span>
                </div>
                <input
                  id={opacityId}
                  type="range"
                  min={10}
                  max={60}
                  step={1}
                  value={settings.opacity}
                  onChange={(e) =>
                    onSettingsChange({ opacity: Number(e.target.value) })
                  }
                  className="studio-slider"
                />
              </div>

              {/* Font size slider */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={fontSizeId} className="font-semibold text-[#2E294E]">
                    Ukuran teks
                  </label>
                  <span className="font-mono font-semibold text-[#463599] tabular-nums">
                    {settings.fontSizeScale}%
                  </span>
                </div>
                <input
                  id={fontSizeId}
                  type="range"
                  min={65}
                  max={160}
                  step={5}
                  value={settings.fontSizeScale}
                  onChange={(e) =>
                    onSettingsChange({ fontSizeScale: Number(e.target.value) })
                  }
                  className="studio-slider"
                />
              </div>

              {/* Pattern spacing slider */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={spacingId} className="font-semibold text-[#2E294E]">
                    Jarak pengulangan
                  </label>
                  <span className="font-mono font-semibold text-[#463599] tabular-nums">
                    {settings.spacingScale}%
                  </span>
                </div>
                <input
                  id={spacingId}
                  type="range"
                  min={65}
                  max={160}
                  step={5}
                  value={settings.spacingScale}
                  onChange={(e) =>
                    onSettingsChange({ spacingScale: Number(e.target.value) })
                  }
                  className="studio-slider"
                />
              </div>

              {/* Angle slider */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={angleId} className="font-semibold text-[#2E294E]">
                    Kemiringan
                  </label>
                  <span className="font-mono font-semibold text-[#463599] tabular-nums">
                    {settings.angle}°
                  </span>
                </div>
                <input
                  id={angleId}
                  type="range"
                  min={-60}
                  max={60}
                  step={1}
                  value={settings.angle}
                  onChange={(e) =>
                    onSettingsChange({ angle: Number(e.target.value) })
                  }
                  className="studio-slider"
                />
              </div>

              {/* Date position option */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#2E294E]">
                  Posisi tanggal
                </span>
                <div
                  role="radiogroup"
                  aria-label="Posisi tanggal pada watermark"
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F3F0FC]"
                >
                  {DATE_POSITION_OPTIONS.map((option) => {
                    const active = currentDateMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleDateModeSelect(option.id)}
                        className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#463599] shadow-xs'
                            : 'text-[#6A6780] hover:text-[#1E1A38]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={onResetSettings}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4E0F5] bg-white text-xs font-semibold text-[#463599] hover:bg-[#F5F3FC] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset ke Default
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
