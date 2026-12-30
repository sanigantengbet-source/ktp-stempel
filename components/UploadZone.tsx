'use client';

import React, { useId, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CreditCard,
  ImagePlus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ACCEPTED_MIME_TYPES, formatFileSize } from '@/lib/watermark';

export interface ActivePhotoMeta {
  name: string;
  width: number;
  height: number;
  sizeBytes?: number;
  isSample: boolean;
}

interface UploadZoneProps {
  photoMeta: ActivePhotoMeta | null;
  errorMessage: string | null;
  warningMessage: string | null;
  isLoading: boolean;
  fileInputRef?: React.RefObject<HTMLInputElement | null>;
  onFileSelected: (file: File) => void;
  onUseSample: () => void;
  onReset: () => void;
}

export function UploadZone({
  photoMeta,
  errorMessage,
  warningMessage,
  isLoading,
  fileInputRef,
  onFileSelected,
  onUseSample,
  onReset,
}: UploadZoneProps) {
  const inputId = useId();
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = fileInputRef ?? internalRef;
  const [isDragging, setIsDragging] = useState(false);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    event.target.value = '';
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const related = event.relatedTarget as Node | null;
    if (!related || !event.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const triggerFilePicker = () => {
    inputRef.current?.click();
  };

  return (
    <section
      id="upload-section"
      aria-labelledby="upload-section-title"
      className="space-y-3 scroll-mt-24"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="upload-section-title"
          className="text-sm font-bold text-[#1E1A38] tracking-tight"
        >
          Foto KTP
        </h2>
        {!photoMeta && (
          <button
            type="button"
            onClick={onUseSample}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-[#463599] hover:text-[#332477] underline underline-offset-4 decoration-[#C8C0ED] hover:decoration-[#463599] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
            Gunakan Contoh Kartu
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_MIME_TYPES.join(',')}
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Pilih foto KTP (JPG, PNG, atau WebP)"
      />

      {!photoMeta ? (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-2xl border border-dashed transition-colors ${
            isDragging
              ? 'border-[#463599] bg-[#ECE8FC]'
              : 'border-[#CFC9EA] bg-[#FAF9FE] hover:border-[#6454B4]'
          }`}
        >
          <button
            type="button"
            onClick={triggerFilePicker}
            disabled={isLoading}
            className="w-full px-5 py-7 flex flex-col items-center justify-center text-center gap-2.5 min-h-[144px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#463599] focus-visible:outline-offset-2 rounded-2xl disabled:opacity-60"
          >
            <span className="w-11 h-11 rounded-2xl bg-[#E6E1FB] text-[#463599] flex items-center justify-center">
              <ImagePlus className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1E1A38]">
                {isLoading
                  ? 'Memuat gambar...'
                  : isDragging
                    ? 'Lepaskan foto di sini'
                    : 'Pilih foto atau tarik ke sini'}
              </p>
              <p className="text-xs text-[#6A6780]">
                Format JPG, PNG, atau WebP · Kamera atau galeri
              </p>
            </div>
          </button>
        </div>
      ) : (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-2xl p-4 transition-colors ${
            isDragging ? 'bg-[#E6E1FB]' : 'bg-[#F5F3FC]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-[#1E1A38] truncate">
                {photoMeta.isSample ? 'Kartu contoh (simulasi)' : photoMeta.name}
              </p>
              <p className="font-mono text-xs text-[#5F5B78] tabular-nums">
                {photoMeta.width} × {photoMeta.height} px
                {typeof photoMeta.sizeBytes === 'number' && !photoMeta.isSample
                  ? ` · ${formatFileSize(photoMeta.sizeBytes)}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={triggerFilePicker}
              disabled={isLoading}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E4E0F5] text-xs font-semibold text-[#463599] hover:bg-[#ECE8FC] active:bg-[#E1DBFA] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Ganti Foto
            </button>
            <button
              type="button"
              onClick={onReset}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E4E0F5] text-xs font-semibold text-[#6A6780] hover:text-[#B4235A] hover:border-[#F2C6D8] hover:bg-[#FFF5F9] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Hapus
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#F5C2D1] bg-[#FFF1F5] px-3.5 py-2.5 text-xs text-[#9C1D4F]"
        >
          <AlertCircle
            className="w-4 h-4 shrink-0 mt-0.5 text-[#C9447A]"
            aria-hidden="true"
          />
          <p className="leading-relaxed font-medium">{errorMessage}</p>
        </div>
      )}

      {warningMessage && !errorMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#F1DA89] bg-[#FFF9E3] px-3.5 py-2.5 text-xs text-[#6B5305]"
        >
          <AlertTriangle
            className="w-4 h-4 shrink-0 mt-0.5 text-[#B4890B]"
            aria-hidden="true"
          />
          <p className="leading-relaxed font-medium">{warningMessage}</p>
        </div>
      )}
    </section>
  );
}
