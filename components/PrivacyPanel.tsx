'use client';

import React from 'react';
import { ArrowLeft, EyeOff, HardDrive, ShieldCheck, Trash2 } from 'lucide-react';

interface PrivacyPanelProps {
  onBackToStudio: () => void;
}

const PRIVACY_POINTS = [
  {
    icon: HardDrive,
    title: 'Diproses 100% di Perangkat Anda',
    description:
      'Semua tahap mulai dari membaca foto hingga menambahkan teks diagonal dikerjakan langsung oleh HTML5 Canvas di memori browser Anda.',
    tint: 'bg-[#F6D86B] text-[#2E2405]',
  },
  {
    icon: EyeOff,
    title: 'Tidak Ada Pengiriman ke Server',
    description:
      'Aplikasi ini tidak memiliki backend, database, maupun unggahan file. Koneksi internet hanya dipakai saat pertama kali membuka halaman.',
    tint: 'bg-[#463599] text-white',
  },
  {
    icon: Trash2,
    title: 'Metadata EXIF Terhapus Otomatis',
    description:
      'Saat foto digambar ulang ke Canvas lalu diekspor sebagai JPG atau PNG baru, metadata kamera dan lokasi GPS dari file asli otomatis hilang.',
    tint: 'bg-[#C9447A] text-white',
  },
  {
    icon: ShieldCheck,
    title: 'Tips Penggunaan Aman',
    description:
      'Selalu tulis keperluan dan nama penerima secara spesifik beserta tanggal kirim. Jika suatu saat file bocor, sumber kebocoran jauh lebih mudah dilacak.',
    tint: 'bg-[#D4CEF1] text-[#231C4A]',
  },
] as const;

export function PrivacyPanel({ onBackToStudio }: PrivacyPanelProps) {
  return (
    <section aria-labelledby="privacy-view-title" className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#ECEAF6] p-6 sm:p-7 space-y-5">
        <div className="space-y-1.5">
          <h2
            id="privacy-view-title"
            className="text-lg font-bold text-[#1E1A38] tracking-tight"
          >
            Jaminan Privasi Lokal
          </h2>
          <p className="text-sm text-[#5F5B78] leading-relaxed max-w-2xl">
            Stempel KTP dirancang khusus untuk dokumen sensitif. Anda bahkan bisa
            mematikan koneksi internet setelah halaman terbuka, dan alat ini tetap
            bekerja normal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRIVACY_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <div
                key={point.title}
                className="rounded-2xl bg-[#F8F7FC] p-5 flex items-start gap-4"
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${point.tint}`}
                >
                  <Icon className="w-5 h-5" aria-hidden={true} />
                </span>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-sm font-semibold text-[#1E1A38]">
                    {point.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#5F5B78]">
                    {point.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onBackToStudio}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#463599] hover:bg-[#3A2B82] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden={true} />
            Kembali ke Studio
          </button>
        </div>
      </div>
    </section>
  );
}
