'use client';

import React from 'react';
import Image from 'next/image';
import {
  Eye,
  LayoutGrid,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Stamp,
} from 'lucide-react';

export const WHATSAPP_CHANNEL_URL =
  'https://whatsapp.com/channel/0029Vb7vOOyLY6cyTRQF1M06';

export type WorkspaceTab = 'studio' | 'settings' | 'preview' | 'privacy';

interface WhatsAppChannelLinkProps {
  className?: string;
}

export function WhatsAppChannelLink({ className = '' }: WhatsAppChannelLinkProps) {
  return (
    <a
      href={WHATSAPP_CHANNEL_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Buka saluran WhatsApp Stempel KTP"
      title="Saluran WhatsApp"
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#1FB858] active:bg-[#199E4B] transition-transform duration-150 hover:scale-105 active:scale-95 shrink-0 focus-visible:outline-2 focus-visible:outline-[#463599] focus-visible:outline-offset-2 ${className}`}
    >
      <Image
        src="/whatsapp-logo.svg"
        alt=""
        width={20}
        height={20}
        referrerPolicy="no-referrer"
        className="w-5 h-5"
      />
    </a>
  );
}

interface NavItem {
  id: WorkspaceTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'studio', label: 'Studio', mobileLabel: 'Studio', icon: LayoutGrid },
  {
    id: 'settings',
    label: 'Pengaturan',
    mobileLabel: 'Atur',
    icon: SlidersHorizontal,
  },
  { id: 'preview', label: 'Pratinjau', mobileLabel: 'Pratinjau', icon: Eye },
  { id: 'privacy', label: 'Privasi', mobileLabel: 'Privasi', icon: ShieldCheck },
];

interface SidebarNavProps {
  activeTab: WorkspaceTab;
  hasPhoto: boolean;
  onSelectTab: (tab: WorkspaceTab) => void;
  onQuickUpload: () => void;
  onUseSample: () => void;
}

export function DesktopSidebar({
  activeTab,
  hasPhoto,
  onSelectTab,
  onQuickUpload,
  onUseSample,
}: SidebarNavProps) {
  return (
    <aside
      aria-label="Navigasi utama"
      className="hidden lg:flex lg:flex-col lg:w-[248px] lg:shrink-0 border-r border-[#ECEAF6] bg-white px-5 py-7 sticky top-0 h-screen"
    >
      {/* Brand Lockup & WhatsApp Channel Link */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTab('studio')}
          className="flex items-center gap-2.5 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#463599] focus-visible:outline-offset-4 rounded-xl min-w-0"
        >
          <span className="w-9 h-9 rounded-full bg-[#463599] text-white flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
            <Stamp className="w-[18px] h-[18px]" aria-hidden={true} />
          </span>
          <span className="text-[16px] font-bold tracking-tight text-[#1E1A38] whitespace-nowrap">
            Stempel KTP
          </span>
        </button>

        <WhatsAppChannelLink />
      </div>

      {/* Primary Action Card matching reference "Create New" CTA */}
      <button
        type="button"
        onClick={onQuickUpload}
        className="mt-8 w-full flex items-center justify-between gap-3 rounded-2xl bg-[#F8F7FC] hover:bg-[#EFECFA] border border-[#ECEAF6] px-4 py-3.5 text-left transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#463599]"
      >
        <span className="text-sm font-semibold leading-snug text-[#1E1A38]">
          {hasPhoto ? (
            <>
              Ganti Foto
              <br />
              KTP
            </>
          ) : (
            <>
              Pilih Foto
              <br />
              Baru
            </>
          )}
        </span>
        <span className="w-10 h-10 rounded-full bg-[#6454B4] group-hover:bg-[#463599] text-white flex items-center justify-center shrink-0 transition-colors">
          <Plus className="w-5 h-5" aria-hidden={true} />
        </span>
      </button>

      {/* Navigation Links */}
      <nav className="mt-7 flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full min-h-[44px] flex items-center gap-3.5 rounded-xl px-3.5 text-sm transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'text-[#463599] font-semibold bg-[#F3F0FC]'
                  : 'text-[#6A6780] font-medium hover:text-[#1E1A38] hover:bg-[#F7F6FC]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  active ? 'text-[#463599]' : 'text-[#8E8BA3]'
                }`}
                aria-hidden={true}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Quiet Local Privacy Summary Card anchored at bottom */}
      <div className="mt-6 rounded-2xl bg-[#F4F2FC] border border-[#E7E3F8] p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#463599]/10 text-[#463599] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden={true} />
          </span>
          <p className="text-xs font-semibold text-[#1E1A38] leading-tight">
            100% Lokal di Browser
          </p>
        </div>
        <p className="text-[11px] leading-relaxed text-[#5F5B78]">
          Foto diproses di memori perangkat Anda. Tidak pernah diunggah ke server mana pun.
        </p>
        {!hasPhoto && (
          <button
            type="button"
            onClick={onUseSample}
            className="w-full min-h-[38px] rounded-xl bg-[#6454B4] hover:bg-[#463599] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Pakai Contoh Kartu
          </button>
        )}
      </div>
    </aside>
  );
}

interface MobileBottomNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
}

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navigasi seluler"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#ECEAF6] bg-white/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 h-16 max-w-lg mx-auto px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'text-[#463599] font-semibold'
                  : 'text-[#73708A] font-medium hover:text-[#1E1A38]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden={true} />
              <span className="text-[11px] leading-none whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
