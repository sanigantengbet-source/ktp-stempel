'use client';

import React from 'react';
import { Check, CreditCard, Download, Share2 } from 'lucide-react';
import type { ExportFormat } from '@/lib/watermark';
import type { ActivePhotoMeta } from '@/components/UploadZone';

interface PreviewCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  photoMeta: ActivePhotoMeta | null;
  exportFormat: ExportFormat;
  outputFilename: string;
  canSave: boolean;
  disabledReason: string | null;
  canShare: boolean;
  isExporting: boolean;
  savedNotice: string | null;
  onFormatChange: (format: ExportFormat) => void;
  onSave: () => void;
  onShare: () => void;
  onUseSample: () => void;
}

export function PreviewCanvas({
  canvasRef,
  photoMeta,
  exportFormat,
  outputFilename,
  canSave,
  disabledReason,
  canShare,
  isExporting,
  savedNotice,
  onFormatChange,
  onSave,
  onShare,
  onUseSample,
}: PreviewCanvasProps) {
  return (
    <section
      id="preview-section"
      aria-labelledby="preview-section-title"
      className="rounded-2xl border border-[#ECEAF6] bg-white overflow-hidden scroll-mt-24"
    >
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#ECEAF6] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2
            id="preview-section-title"
            className="text-sm font-bold text-[#1E1A38] tracking-tight"
          >
            Pratinjau Langsung
          </h2>
        </div>

        <div
          role="radiogroup"
          aria-label="Format file ekspor"
          className="flex items-center gap-1 p-1 rounded-xl bg-[#F3F0FC] shrink-0"
        >
          <button
            type="button"
            role="radio"
            aria-checked={exportFormat === 'jpeg'}
            onClick={() => onFormatChange('jpeg')}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              exportFormat === 'jpeg'
                ? 'bg-white text-[#463599] shadow-xs'
                : 'text-[#6A6780] hover:text-[#1E1A38]'
            }`}
          >
            JPG
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={exportFormat === 'png'}
            onClick={() => onFormatChange('png')}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              exportFormat === 'png'
                ? 'bg-white text-[#463599] shadow-xs'
                : 'text-[#6A6780] hover:text-[#1E1A38]'
            }`}
          >
            PNG
          </button>
        </div>
      </div>

      {/* Preview Viewport with lavender checkerboard */}
      <div className="preview-checkerboard relative p-4 sm:p-6 min-h-[260px] sm:min-h-[360px] lg:min-h-[420px] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          data-testid="watermark-canvas"
          aria-label={
            photoMeta
              ? `Pratinjau ${photoMeta.isSample ? 'kartu contoh' : photoMeta.name} dengan watermark diagonal`
              : 'Kanvas pratinjau watermark'
          }
          className={
            photoMeta
              ? 'max-w-full w-auto h-auto max-h-[60vh] block rounded-xl shadow-md shadow-[#2D235C]/10 ring-1 ring-[#463599]/10 bg-white'
              : 'hidden'
          }
        />

        {!photoMeta && (
          <div className="max-w-xs w-full text-center space-y-4">
            <div className="mx-auto w-full max-w-[240px] aspect-[1.586/1] rounded-2xl border border-dashed border-[#C7BFEA] bg-white/90 flex flex-col items-center justify-center gap-2.5 p-4">
              <span className="w-10 h-10 rounded-xl bg-[#ECE8FC] text-[#463599] flex items-center justify-center">
                <CreditCard className="w-5 h-5" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold text-[#5F5B78]">
                Belum ada foto dipilih
              </p>
            </div>
            <div className="space-y-2.5">
              <p className="text-xs text-[#5F5B78] leading-relaxed">
                Pilih foto KTP dari perangkat Anda atau gunakan kartu contoh
                untuk langsung mencoba watermark.
              </p>
              <button
                type="button"
                onClick={onUseSample}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#D9D3F2] bg-white text-xs font-semibold text-[#463599] hover:bg-[#F3F0FC] transition-colors cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                Gunakan Contoh Kartu
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Output & Action Bar */}
      <div className="px-4 sm:px-5 py-4 border-t border-[#ECEAF6] space-y-3 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[#6A6780]">
          <span className="font-mono font-medium truncate" data-testid="export-filename">
            {outputFilename}
          </span>
          <span className="whitespace-nowrap">
            {exportFormat === 'jpeg' ? 'Kualitas 92% · ' : ''}EXIF dihapus otomatis
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onSave}
            disabled={!canSave || isExporting}
            className="flex-1 w-full min-h-[48px] px-5 rounded-xl bg-[#463599] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#3A2B82] active:bg-[#2F226D] transition-colors cursor-pointer disabled:bg-[#EAE7F5] disabled:text-[#8A85A3] disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {isExporting ? 'Menyiapkan File...' : 'Simpan Hasil'}
          </button>

          {canShare && (
            <button
              type="button"
              onClick={onShare}
              disabled={!canSave || isExporting}
              className="sm:w-auto w-full min-h-[48px] px-5 rounded-xl border border-[#DFDAEE] bg-white text-[#463599] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#F5F3FC] active:bg-[#ECE8FC] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              Bagikan
            </button>
          )}
        </div>

        {disabledReason && !savedNotice && (
          <p className="text-xs text-[#6A6780]" data-testid="save-hint">
            {disabledReason}
          </p>
        )}

        {savedNotice && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#463599]"
          >
            <Check className="w-3.5 h-3.5 text-[#463599]" aria-hidden="true" />
            {savedNotice}
          </p>
        )}
      </div>
    </section>
  );
}
