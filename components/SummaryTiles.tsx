'use client';

import React from 'react';
import { Download, Droplets, Image as ImageIcon, RotateCw } from 'lucide-react';
import {
  type ExportFormat,
  type WatermarkSettings,
  getColorPreset,
} from '@/lib/watermark';
import type { ActivePhotoMeta } from '@/components/UploadZone';

interface SummaryTilesProps {
  photoMeta: ActivePhotoMeta | null;
  settings: WatermarkSettings;
  exportFormat: ExportFormat;
  onJumpUpload: () => void;
  onJumpSettings: () => void;
  onJumpPreview: () => void;
}

export function SummaryTiles({
  photoMeta,
  settings,
  exportFormat,
  onJumpUpload,
  onJumpSettings,
  onJumpPreview,
}: SummaryTilesProps) {
  const colorPreset = getColorPreset(settings.colorId);

  return (
    <section aria-label="Ringkasan stempel" className="space-y-2.5">
      <h2 className="text-sm font-medium text-[#6A6780]">Ringkasan</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Tile 1: Yellow Sun — Photo Status */}
        <button
          type="button"
          onClick={onJumpUpload}
          className="text-left rounded-2xl bg-[#F6D86B] hover:bg-[#F3D152] px-3 sm:px-4 py-3.5 sm:py-4 flex items-center gap-2.5 sm:gap-3.5 transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer min-h-[72px] sm:min-h-[76px] focus-visible:outline-2 focus-visible:outline-[#463599]"
        >
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/55 text-[#2E2405] flex items-center justify-center shrink-0">
            <ImageIcon className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden={true} />
          </span>
          <div className="min-w-0">
            <p className="text-base sm:text-xl font-bold text-[#2E2405] leading-tight truncate tabular-nums">
              {photoMeta ? 'Siap' : 'Kosong'}
            </p>
            <p className="text-xs font-medium text-[#5A480F] truncate tabular-nums">
              {photoMeta ? `${photoMeta.width}×${photoMeta.height}` : 'Foto KTP'}
            </p>
          </div>
        </button>

        {/* Tile 2: Deep Indigo — Opacity & Color */}
        <button
          type="button"
          onClick={onJumpSettings}
          className="text-left rounded-2xl bg-[#463599] hover:bg-[#3B2B85] px-3 sm:px-4 py-3.5 sm:py-4 flex items-center gap-2.5 sm:gap-3.5 transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer min-h-[72px] sm:min-h-[76px] focus-visible:outline-2 focus-visible:outline-[#1E1A38]"
        >
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/18 text-white flex items-center justify-center shrink-0">
            <Droplets className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden={true} />
          </span>
          <div className="min-w-0">
            <p className="text-base sm:text-xl font-bold text-white leading-tight truncate tabular-nums">
              {settings.opacity}%
            </p>
            <p className="text-xs font-medium text-[#DCD6FA] truncate">
              <span className="hidden sm:inline">Opasitas · </span>
              {colorPreset.label}
            </p>
          </div>
        </button>

        {/* Tile 3: Berry Rose — Rotation Angle */}
        <button
          type="button"
          onClick={onJumpSettings}
          className="text-left rounded-2xl bg-[#C9447A] hover:bg-[#B8396D] px-3 sm:px-4 py-3.5 sm:py-4 flex items-center gap-2.5 sm:gap-3.5 transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer min-h-[72px] sm:min-h-[76px] focus-visible:outline-2 focus-visible:outline-[#463599]"
        >
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0">
            <RotateCw className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden={true} />
          </span>
          <div className="min-w-0">
            <p className="text-base sm:text-xl font-bold text-white leading-tight truncate tabular-nums">
              {settings.angle}°
            </p>
            <p className="text-xs font-medium text-[#FFE0EC] truncate tabular-nums">
              Sudut<span className="hidden sm:inline"> · {settings.fontSizeScale}%</span>
            </p>
          </div>
        </button>

        {/* Tile 4: Soft Periwinkle — Export Format */}
        <button
          type="button"
          onClick={onJumpPreview}
          className="text-left rounded-2xl bg-[#D4CEF1] hover:bg-[#C6BEEA] px-3 sm:px-4 py-3.5 sm:py-4 flex items-center gap-2.5 sm:gap-3.5 transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer min-h-[72px] sm:min-h-[76px] focus-visible:outline-2 focus-visible:outline-[#463599]"
        >
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/55 text-[#231C4A] flex items-center justify-center shrink-0">
            <Download className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden={true} />
          </span>
          <div className="min-w-0">
            <p className="text-base sm:text-xl font-bold text-[#231C4A] leading-tight truncate uppercase">
              {exportFormat === 'jpeg' ? 'JPG' : 'PNG'}
            </p>
            <p className="text-xs font-medium text-[#473D7C] truncate">
              EXIF bersih
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
