'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Image from 'next/image';
import { CreditCard, ShieldCheck, Stamp, Upload } from 'lucide-react';
import {
  DEFAULT_JPEG_QUALITY,
  DEFAULT_WATERMARK_SETTINGS,
  type ExportFormat,
  type LoadedImageSource,
  type WatermarkSettings,
  buildExportFilename,
  buildWatermarkText,
  canvasToBlob,
  formatIndonesianDateWithDay,
  generateSampleCardCanvas,
  getTodayIsoDate,
  loadImageSource,
  renderWatermarkedCanvas,
  validateImageFile,
} from '@/lib/watermark';
import { type ActivePhotoMeta, UploadZone } from '@/components/UploadZone';
import { WatermarkControls } from '@/components/WatermarkControls';
import { PreviewCanvas } from '@/components/PreviewCanvas';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import {
  DesktopSidebar,
  MobileBottomNav,
  WhatsAppChannelLink,
  type WorkspaceTab,
} from '@/components/SidebarNav';
import { SummaryTiles } from '@/components/SummaryTiles';
import { PrivacyPanel } from '@/components/PrivacyPanel';

const subscribeNoop = () => () => {};

function getCanShareFilesSnapshot(): boolean {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    typeof File !== 'undefined'
  ) {
    try {
      const probeFile = new File([''], 'probe.jpg', { type: 'image/jpeg' });
      return navigator.canShare({ files: [probeFile] });
    } catch {
      return false;
    }
  }
  return false;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  studio: 'Studio Stempel',
  settings: 'Pengaturan Stempel',
  preview: 'Pratinjau Hasil',
  privacy: 'Privasi & Keamanan',
};

export function StempelKtpApp() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageSourceRef = useRef<LoadedImageSource | null>(null);
  const downloadUrlRef = useRef<string | null>(null);
  const savedTimerRef = useRef<number | null>(null);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('studio');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const [photoMeta, setPhotoMeta] = useState<ActivePhotoMeta | null>(null);
  const [purpose, setPurpose] = useState('');
  const [recipient, setRecipient] = useState('');
  const [customIsoDate, setCustomIsoDate] = useState<string | null>(null);
  const [settings, setSettings] = useState<WatermarkSettings>(
    DEFAULT_WATERMARK_SETTINGS
  );
  const [exportFormat, setExportFormat] = useState<ExportFormat>('jpeg');

  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const canShareFiles = useSyncExternalStore(
    subscribeNoop,
    getCanShareFilesSnapshot,
    () => false
  );
  const isoDate = customIsoDate ?? (isClient ? getTodayIsoDate() : '');
  const setIsoDate = useCallback((nextDate: string) => {
    setCustomIsoDate(nextDate);
  }, []);

  const headerDateInfo = useMemo(
    () => (isoDate ? formatIndonesianDateWithDay(isoDate) : null),
    [isoDate]
  );

  useEffect(() => {
    return () => {
      imageSourceRef.current?.cleanup();
      imageSourceRef.current = null;

      if (downloadUrlRef.current) {
        URL.revokeObjectURL(downloadUrlRef.current);
        downloadUrlRef.current = null;
      }

      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const watermarkText = useMemo(
    () =>
      buildWatermarkText({
        purpose,
        recipient,
        isoDate,
        datePosition: settings.datePosition,
        includeDate: settings.includeDate,
      }),
    [purpose, recipient, isoDate, settings.datePosition, settings.includeDate]
  );

  const outputFilename = useMemo(
    () =>
      isoDate
        ? buildExportFilename(isoDate, exportFormat)
        : `ktp-stempel.${exportFormat === 'png' ? 'png' : 'jpg'}`,
    [isoDate, exportFormat]
  );

  const hasPhoto = photoMeta !== null;
  const hasRequiredInputs =
    purpose.trim().length > 0 && recipient.trim().length > 0;
  const canSave = hasPhoto && hasRequiredInputs;

  const disabledReason = useMemo(() => {
    if (!hasPhoto) return 'Pilih foto KTP atau gunakan kartu contoh terlebih dahulu.';
    if (!purpose.trim() && !recipient.trim()) {
      return 'Isi kolom keperluan dan penerima untuk mengaktifkan tombol simpan.';
    }
    if (!purpose.trim()) return 'Isi kolom "Untuk keperluan apa" terlebih dahulu.';
    if (!recipient.trim()) return 'Isi kolom "Dikirim ke siapa" terlebih dahulu.';
    return null;
  }, [hasPhoto, purpose, recipient]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const canvas = canvasRef.current;
      const loaded = imageSourceRef.current;
      if (!canvas || !loaded || !photoMeta) return;

      renderWatermarkedCanvas(
        canvas,
        loaded.source,
        loaded.width,
        loaded.height,
        watermarkText,
        settings
      );
    }, 60);

    return () => window.clearTimeout(timer);
  }, [photoMeta, watermarkText, settings, activeTab]);

  const showTransientNotice = useCallback((message: string) => {
    setSavedNotice(message);
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedNotice(null);
      savedTimerRef.current = null;
    }, 4500);
  }, []);

  const replaceActiveSource = useCallback(
    (nextSource: LoadedImageSource | null, nextMeta: ActivePhotoMeta | null) => {
      imageSourceRef.current?.cleanup();
      imageSourceRef.current = nextSource;
      setPhotoMeta(nextMeta);
    },
    []
  );

  const handleFileSelected = useCallback(
    async (file: File) => {
      setErrorMessage(null);
      setWarningMessage(null);
      setSavedNotice(null);

      const validation = validateImageFile(file);
      if (!validation.valid) {
        setErrorMessage(validation.error ?? 'File tidak dapat digunakan.');
        return;
      }

      if (validation.warning) {
        setWarningMessage(validation.warning);
      }

      setIsLoadingImage(true);
      try {
        const loaded = await loadImageSource(file);
        replaceActiveSource(loaded, {
          name: file.name,
          width: loaded.width,
          height: loaded.height,
          sizeBytes: file.size,
          isSample: false,
        });
        setActiveTab('studio');
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Terjadi kendala saat membaca file gambar.';
        setErrorMessage(msg);
      } finally {
        setIsLoadingImage(false);
      }
    },
    [replaceActiveSource]
  );

  const handleUseSample = useCallback(() => {
    setErrorMessage(null);
    setWarningMessage(null);
    setSavedNotice(null);

    const sampleCanvas = generateSampleCardCanvas();
    replaceActiveSource(
      {
        source: sampleCanvas,
        width: sampleCanvas.width,
        height: sampleCanvas.height,
        cleanup: () => {
          sampleCanvas.width = 0;
          sampleCanvas.height = 0;
        },
      },
      {
        name: 'kartu-contoh.png',
        width: sampleCanvas.width,
        height: sampleCanvas.height,
        isSample: true,
      }
    );
    if (activeTab === 'privacy') {
      setActiveTab('studio');
    }
  }, [replaceActiveSource, activeTab]);

  const handleResetPhoto = useCallback(() => {
    setErrorMessage(null);
    setWarningMessage(null);
    setSavedNotice(null);
    replaceActiveSource(null, null);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      canvas.width = 0;
      canvas.height = 0;
    }
  }, [replaceActiveSource]);

  const handleSettingsChange = useCallback((patch: Partial<WatermarkSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetSettings = useCallback(() => {
    setSettings(DEFAULT_WATERMARK_SETTINGS);
  }, []);

  const handleSetToday = useCallback(() => {
    setIsoDate(getTodayIsoDate());
  }, [setIsoDate]);

  const scrollToElement = useCallback((elementId: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(elementId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const handleSelectTab = useCallback(
    (tab: WorkspaceTab) => {
      setActiveTab(tab);
      if (tab === 'settings') {
        setIsAdvancedOpen(true);
        scrollToElement('settings-section');
      } else if (tab === 'preview') {
        scrollToElement('preview-section');
      } else if (tab === 'studio') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (tab === 'privacy') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [scrollToElement]
  );

  const handleQuickUpload = useCallback(() => {
    if (activeTab === 'privacy') {
      setActiveTab('studio');
      window.setTimeout(() => {
        fileInputRef.current?.click();
      }, 60);
      return;
    }
    fileInputRef.current?.click();
  }, [activeTab]);

  const ensureLatestRender = useCallback(() => {
    const canvas = canvasRef.current;
    const loaded = imageSourceRef.current;
    if (!canvas || !loaded) return null;

    renderWatermarkedCanvas(
      canvas,
      loaded.source,
      loaded.width,
      loaded.height,
      watermarkText,
      settings
    );
    return canvas;
  }, [watermarkText, settings]);

  const handleSave = useCallback(async () => {
    if (!canSave) return;
    setErrorMessage(null);
    setIsExporting(true);

    try {
      const canvas = ensureLatestRender();
      if (!canvas) {
        throw new Error('Pratinjau belum siap. Silakan coba lagi.');
      }

      const blob = await canvasToBlob(canvas, exportFormat, DEFAULT_JPEG_QUALITY);

      if (downloadUrlRef.current) {
        URL.revokeObjectURL(downloadUrlRef.current);
      }

      const objectUrl = URL.createObjectURL(blob);
      downloadUrlRef.current = objectUrl;

      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = outputFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        if (downloadUrlRef.current === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          downloadUrlRef.current = null;
        }
      }, 2000);

      showTransientNotice(`Tersimpan sebagai ${outputFilename}`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal menyimpan gambar.'
      );
    } finally {
      setIsExporting(false);
    }
  }, [canSave, ensureLatestRender, exportFormat, outputFilename, showTransientNotice]);

  const handleShare = useCallback(async () => {
    if (!canSave || !canShareFiles) return;
    setErrorMessage(null);
    setIsExporting(true);

    try {
      const canvas = ensureLatestRender();
      if (!canvas) {
        throw new Error('Pratinjau belum siap. Silakan coba lagi.');
      }

      const blob = await canvasToBlob(canvas, exportFormat, DEFAULT_JPEG_QUALITY);
      const mimeType = exportFormat === 'png' ? 'image/png' : 'image/jpeg';
      const file = new File([blob], outputFilename, { type: mimeType });

      if (navigator.canShare && !navigator.canShare({ files: [file] })) {
        await handleSave();
        return;
      }

      await navigator.share({
        files: [file],
        title: 'Stempel KTP',
      });
      showTransientNotice(`Siap dibagikan (${outputFilename})`);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal membagikan gambar.'
      );
    } finally {
      setIsExporting(false);
    }
  }, [
    canSave,
    canShareFiles,
    ensureLatestRender,
    exportFormat,
    outputFilename,
    handleSave,
    showTransientNotice,
  ]);

  const isPrivacyView = activeTab === 'privacy';

  return (
    <div className="min-h-screen flex bg-[#F7F6FC] text-[#1E1A38]">
      {/* Desktop Sidebar */}
      <DesktopSidebar
        activeTab={activeTab}
        hasPhoto={hasPhoto}
        onSelectTab={handleSelectTab}
        onQuickUpload={handleQuickUpload}
        onUseSample={handleUseSample}
      />

      {/* Right Main Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top App Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 border-b border-[#ECEAF6] bg-white/95 backdrop-blur-md">
          <div className="h-full px-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-[#463599] text-white flex items-center justify-center shrink-0">
                <Stamp className="w-4 h-4" aria-hidden={true} />
              </span>
              <span className="text-[15px] font-bold tracking-tight text-[#1E1A38] whitespace-nowrap">
                Stempel KTP
              </span>
              <span className="text-[#C8C3DE]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-medium text-[#6A6780] whitespace-nowrap">
                Lokal
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton />
              <WhatsAppChannelLink />
            </div>
          </div>
        </header>

        {/* Main Content Container */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 pb-6 lg:pb-10 space-y-6">
          {/* Desktop Top Header Row */}
          <div className="hidden lg:flex items-center justify-between gap-6">
            <div className="space-y-0.5 min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-[#1E1A38]">
                {TAB_TITLES[activeTab]}
              </h1>
              <p className="text-sm text-[#7B7696]">
                {headerDateInfo ? (
                  <>
                    <span className="font-semibold text-[#463599]">
                      {headerDateInfo.dayName},
                    </span>{' '}
                    {headerDateInfo.dateText}
                  </>
                ) : (
                  'Pemrosesan 100% lokal di browser'
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <PWAInstallButton />
              <div className="flex items-center gap-2 text-xs font-medium text-[#5F5B78] bg-white border border-[#ECEAF6] rounded-xl px-3.5 py-2 whitespace-nowrap">
                <ShieldCheck
                  className="w-4 h-4 text-[#463599]"
                  aria-hidden={true}
                />
                <span>Tanpa upload ke server</span>
              </div>
            </div>
          </div>

          {/* Mobile Contextual Title */}
          <div className="lg:hidden flex items-baseline justify-between gap-3">
            <h1 className="text-xl font-bold tracking-tight text-[#1E1A38]">
              {TAB_TITLES[activeTab]}
            </h1>
            {headerDateInfo && (
              <p className="text-xs text-[#6A6780] whitespace-nowrap">
                <span className="font-semibold text-[#463599]">
                  {headerDateInfo.dayName},
                </span>{' '}
                {headerDateInfo.dateText}
              </p>
            )}
          </div>

          {/* Privacy View */}
          {isPrivacyView && (
            <PrivacyPanel onBackToStudio={() => handleSelectTab('studio')} />
          )}

          {/* Main Studio View (kept mounted so canvas never loses state) */}
          <div className={isPrivacyView ? 'hidden' : 'space-y-6'}>
            {/* Pastel Lavender Welcome Banner with Bespoke Illustration */}
            <section
              aria-label="Pengantar Stempel KTP"
              className="relative overflow-hidden rounded-3xl bg-[#E8E2FF] border border-[#DDD5FA] min-h-[156px] sm:min-h-[188px] flex items-center"
            >
              {/* Background editorial artwork on desktop/tablet right side */}
              <div className="pointer-events-none select-none absolute inset-y-0 right-0 w-[62%] sm:w-[58%] lg:w-[62%] opacity-25 sm:opacity-100">
                <Image
                  src="/images/stempel-hero.jpg"
                  alt=""
                  fill
                  priority
                  referrerPolicy="no-referrer"
                  className="object-cover object-right"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#E8E2FF] via-[#E8E2FF]/70 sm:via-[#E8E2FF]/25 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <div className="relative z-10 px-5 sm:px-8 py-5 sm:py-7 max-w-xl space-y-3">
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-[26px] font-bold tracking-tight text-[#1E1A38] leading-tight text-balance">
                    Lindungi Foto KTP Anda
                  </h2>
                  <p className="text-xs sm:text-sm text-[#494270] leading-relaxed max-w-md">
                    Tambahkan watermark diagonal dengan keperluan, penerima, dan
                    tanggal sebelum dikirim ke pihak lain.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  <button
                    type="button"
                    onClick={handleQuickUpload}
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#463599] hover:bg-[#3A2B82] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-4 h-4" aria-hidden={true} />
                    {hasPhoto ? 'Ganti Foto' : 'Pilih Foto KTP'}
                  </button>
                  {!hasPhoto && (
                    <button
                      type="button"
                      onClick={handleUseSample}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-white/85 hover:bg-white border border-[#D4CCF2] text-[#463599] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <CreditCard className="w-4 h-4" aria-hidden={true} />
                      Contoh Kartu
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Interactive 4-Tile Overview Strip */}
            <SummaryTiles
              photoMeta={photoMeta}
              settings={settings}
              exportFormat={exportFormat}
              onJumpUpload={() => scrollToElement('upload-section')}
              onJumpSettings={() => {
                setIsAdvancedOpen(true);
                scrollToElement('settings-section');
              }}
              onJumpPreview={() => scrollToElement('preview-section')}
            />

            {/* Main 2-Column Workspace Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[410px_minmax(0,1fr)] gap-5 lg:gap-6 items-start">
              {/* Left Column: Upload, Inputs & Controls */}
              <div className="rounded-2xl border border-[#ECEAF6] bg-white p-5 sm:p-6 space-y-6">
                <UploadZone
                  photoMeta={photoMeta}
                  errorMessage={errorMessage}
                  warningMessage={warningMessage}
                  isLoading={isLoadingImage}
                  fileInputRef={fileInputRef}
                  onFileSelected={handleFileSelected}
                  onUseSample={handleUseSample}
                  onReset={handleResetPhoto}
                />

                <div className="border-t border-[#ECEAF6] pt-6">
                  <WatermarkControls
                    purpose={purpose}
                    recipient={recipient}
                    isoDate={isoDate}
                    watermarkPreviewText={watermarkText}
                    settings={settings}
                    isAdvancedOpen={isAdvancedOpen}
                    onToggleAdvanced={() => setIsAdvancedOpen((open) => !open)}
                    onPurposeChange={setPurpose}
                    onRecipientChange={setRecipient}
                    onDateChange={setIsoDate}
                    onSetToday={handleSetToday}
                    onSettingsChange={handleSettingsChange}
                    onResetSettings={handleResetSettings}
                  />
                </div>

                <div className="border-t border-[#F0EEF8] pt-4 flex items-start gap-2.5 text-xs text-[#6A6780]">
                  <ShieldCheck
                    className="w-4 h-4 text-[#463599] shrink-0 mt-0.5"
                    aria-hidden={true}
                  />
                  <p className="leading-relaxed">
                    Diproses lokal di perangkat Anda. Foto tidak pernah dikirim ke
                    server.
                  </p>
                </div>
              </div>

              {/* Right Column: Sticky Live Preview */}
              <div className="lg:sticky lg:top-6">
                <PreviewCanvas
                  canvasRef={canvasRef}
                  photoMeta={photoMeta}
                  exportFormat={exportFormat}
                  outputFilename={outputFilename}
                  canSave={canSave}
                  disabledReason={disabledReason}
                  canShare={canShareFiles}
                  isExporting={isExporting}
                  savedNotice={savedNotice}
                  onFormatChange={setExportFormat}
                  onSave={handleSave}
                  onShare={handleShare}
                  onUseSample={handleUseSample}
                />
              </div>
            </div>
          </div>
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-[#ECEAF6] bg-white/75 pb-20 lg:pb-0">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-xs text-[#6A6780]">
              Seluruh pemrosesan gambar berlangsung lokal di browser. Pastikan
              keperluan dan penerima sudah sesuai sebelum menyimpan.
            </p>
            <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#5F5B78] uppercase whitespace-nowrap shrink-0">
              POWERED BY SANN404 FORUM GROUP
            </p>
          </div>
        </footer>
      </div>

      {/* Mobile Fixed Bottom Navigation */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}
