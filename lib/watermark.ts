export type WatermarkColorId = 'red' | 'black' | 'white';
export type ExportFormat = 'jpeg' | 'png';
export type DatePosition = 'end' | 'start';

export interface WatermarkColorPreset {
  id: WatermarkColorId;
  label: string;
  hex: string;
  swatchClass: string;
  shadowHex: string;
}

export interface WatermarkSettings {
  colorId: WatermarkColorId;
  opacity: number; // 10 - 60 (%)
  fontSizeScale: number; // 65 - 160 (%)
  spacingScale: number; // 65 - 160 (%)
  angle: number; // -60 - 60 (degrees)
  datePosition: DatePosition;
  includeDate: boolean;
}

export interface WatermarkTextInput {
  purpose: string;
  recipient: string;
  isoDate: string;
  datePosition?: DatePosition;
  includeDate?: boolean;
}

export interface WatermarkMetrics {
  fontSizePx: number;
  horizontalGapPx: number;
  verticalGapPx: number;
  diagonalCoveragePx: number;
  strokeWidthPx: number;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

export interface LoadedImageSource {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

export const WATERMARK_COLORS: readonly WatermarkColorPreset[] = [
  {
    id: 'red',
    label: 'Merah',
    hex: '#991B1B',
    swatchClass: 'bg-[#991B1B]',
    shadowHex: 'rgba(255, 255, 255, 0.22)',
  },
  {
    id: 'black',
    label: 'Hitam',
    hex: '#171717',
    swatchClass: 'bg-[#171717]',
    shadowHex: 'rgba(255, 255, 255, 0.24)',
  },
  {
    id: 'white',
    label: 'Putih',
    hex: '#FFFFFF',
    swatchClass: 'bg-white border border-neutral-300',
    shadowHex: 'rgba(0, 0, 0, 0.4)',
  },
] as const;

export const DEFAULT_WATERMARK_SETTINGS: WatermarkSettings = {
  colorId: 'red',
  opacity: 28,
  fontSizeScale: 100,
  spacingScale: 100,
  angle: -28,
  datePosition: 'end',
  includeDate: true,
};

export const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const SOFT_SIZE_LIMIT_BYTES = 15 * 1024 * 1024; // 15 MB
export const DEFAULT_JPEG_QUALITY = 0.92;

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export function getColorPreset(colorId: WatermarkColorId): WatermarkColorPreset {
  return WATERMARK_COLORS.find((preset) => preset.id === colorId) ?? WATERMARK_COLORS[0];
}

export function getTodayIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(isoDate: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(year, month - 1, day);
  return (
    check.getFullYear() === year &&
    check.getMonth() === month - 1 &&
    check.getDate() === day
  );
}

const INDONESIAN_DAYS = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export function formatIndonesianDate(isoDate: string): string {
  if (!isValidIsoDate(isoDate)) return '';
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const day = Number(dayStr);
  const monthName = INDONESIAN_MONTHS[Number(monthStr) - 1];
  return `${day} ${monthName} ${yearStr}`;
}

export function formatIndonesianDateWithDay(isoDate: string): {
  dayName: string;
  dateText: string;
} | null {
  if (!isValidIsoDate(isoDate)) return null;
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const dateObj = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  return {
    dayName: INDONESIAN_DAYS[dateObj.getDay()],
    dateText: formatIndonesianDate(isoDate),
  };
}

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function buildWatermarkText(input: WatermarkTextInput): string {
  const purpose = normalizeWhitespace(input.purpose).toUpperCase();
  const recipient = normalizeWhitespace(input.recipient).toUpperCase();
  const includeDate = input.includeDate ?? true;
  const datePosition = input.datePosition ?? 'end';
  const formattedDate = includeDate ? formatIndonesianDate(input.isoDate) : '';

  const coreParts = [purpose, recipient].filter(Boolean);
  if (coreParts.length === 0) {
    return '';
  }

  const orderedParts = formattedDate
    ? datePosition === 'start'
      ? [formattedDate, ...coreParts]
      : [...coreParts, formattedDate]
    : coreParts;

  return orderedParts.join(' · ');
}

export function buildExportFilename(isoDate: string, format: ExportFormat): string {
  const safeDate = isValidIsoDate(isoDate) ? isoDate : getTodayIsoDate();
  const ext = format === 'png' ? 'png' : 'jpg';
  return `ktp-stempel-${safeDate}.${ext}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function validateImageFile(file: {
  type: string;
  size: number;
  name: string;
}): FileValidationResult {
  const normalizedType = file.type.toLowerCase();
  const lowerName = file.name.toLowerCase();
  const hasAllowedMime = (ACCEPTED_MIME_TYPES as readonly string[]).includes(normalizedType);
  const hasAllowedExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

  if (!hasAllowedMime && !(normalizedType === '' && hasAllowedExt)) {
    return {
      valid: false,
      error: 'Format file tidak didukung. Pilih foto JPG, PNG, atau WebP.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'File gambar kosong atau tidak dapat dibaca. Silakan pilih file lain.',
    };
  }

  if (file.size > SOFT_SIZE_LIMIT_BYTES) {
    return {
      valid: true,
      warning: `Ukuran file ${formatFileSize(file.size)} cukup besar (> 15 MB). Pemrosesan di perangkat HP mungkin sedikit lebih lambat.`,
    };
  }

  return { valid: true };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeWatermarkMetrics(
  width: number,
  height: number,
  settings: WatermarkSettings
): WatermarkMetrics {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const reference = Math.max(safeWidth, safeHeight * 1.25);

  const fontScale = clamp(settings.fontSizeScale, 65, 160) / 100;
  const spacingScale = clamp(settings.spacingScale, 65, 160) / 100;

  // Base font proportional to image width so 720px and 4032px outputs stay consistent
  const baseFontSize = clamp(reference * 0.026, 12, 180);
  const fontSizePx = Math.round(baseFontSize * fontScale * 10) / 10;

  const horizontalGapPx = Math.max(fontSizePx * 1.8, fontSizePx * 2.1 * spacingScale);
  const verticalGapPx = Math.max(fontSizePx * 2.6, fontSizePx * 3.9 * spacingScale);
  const diagonalCoveragePx = Math.ceil(Math.hypot(safeWidth, safeHeight));
  const strokeWidthPx = Math.max(1, fontSizePx * 0.045);

  return {
    fontSizePx,
    horizontalGapPx,
    verticalGapPx,
    diagonalCoveragePx,
    strokeWidthPx,
  };
}

function getCanvasMonoFamily(): string {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const cssFont = window
      .getComputedStyle(document.body)
      .getPropertyValue('--font-jetbrains-mono')
      .trim();
    if (cssFont) {
      return `${cssFont}, ui-monospace, SFMono-Regular, Menlo, monospace`;
    }
  }
  return '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
}

export function renderWatermarkedCanvas(
  canvas: HTMLCanvasElement,
  source: CanvasImageSource,
  width: number,
  height: number,
  watermarkText: string,
  settings: WatermarkSettings
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  const text = watermarkText.trim();
  if (!text) return;

  const metrics = computeWatermarkMetrics(width, height, settings);
  const colorPreset = getColorPreset(settings.colorId);
  const alpha = clamp(settings.opacity, 10, 60) / 100;
  const angleRad = (clamp(settings.angle, -60, 60) * Math.PI) / 180;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(angleRad);

  ctx.font = `600 ${metrics.fontSizePx}px ${getCanvasMonoFamily()}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const measuredWidth = ctx.measureText(text).width;
  const stepX = Math.max(measuredWidth + metrics.horizontalGapPx, metrics.fontSizePx * 8);
  const stepY = metrics.verticalGapPx;

  const halfSpan = metrics.diagonalCoveragePx * 0.78;
  const startY = -halfSpan;
  const endY = halfSpan + stepY;

  ctx.globalAlpha = alpha;
  ctx.fillStyle = colorPreset.hex;

  // Subtle edge contrast so watermark remains legible over light and dark areas
  ctx.strokeStyle = colorPreset.shadowHex;
  ctx.lineWidth = metrics.strokeWidthPx;
  ctx.lineJoin = 'round';

  let rowIndex = 0;
  for (let y = startY; y <= endY; y += stepY) {
    const staggerOffset = rowIndex % 2 === 0 ? 0 : stepX / 2;
    const startX = -halfSpan - stepX + staggerOffset;
    const endX = halfSpan + stepX;

    for (let x = startX; x <= endX; x += stepX) {
      ctx.strokeText(text, x, y);
      ctx.fillText(text, x, y);
    }
    rowIndex += 1;
  }

  ctx.restore();
}

export function generateSampleCardCanvas(): HTMLCanvasElement {
  const width = 1280;
  const height = 806;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Base subtle ID card background (clean, clearly synthetic)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#eef4f8');
  bg.addColorStop(0.55, '#e3edf4');
  bg.addColorStop(1, '#dce7f0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Fine hairline border and security grid lines (very subtle)
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 32; x < width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 32; y < height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Outer card frame
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Header band
  ctx.fillStyle = '#334155';
  ctx.fillRect(20, 20, width - 40, 126);

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px ui-sans-serif, system-ui, -apple-system, sans-serif';
  ctx.fillText('KARTU CONTOH · BUKAN KTP ASLI', width / 2, 66);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 20px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('DOKUMEN SIMULASI UNTUK UJI WATERMARK LOKAL', width / 2, 110);

  // Subtle horizontal divider under NIK area
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 26px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('ID CONTOH', 72, 206);
  ctx.font = '700 34px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('0000 0000 0000 0000', 278, 206);

  ctx.strokeStyle = 'rgba(51, 65, 85, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 236);
  ctx.lineTo(860, 236);
  ctx.stroke();

  // Sample fields
  const fields: Array<[string, string]> = [
    ['Nama', 'BUDI CONTOH'],
    ['Tempat / Tgl Lahir', 'KOTA CONTOH, 01-01-1995'],
    ['Jenis Kelamin', 'LAKI-LAKI'],
    ['Alamat', 'JL. CONTOH NO. 00, RT 00 / RW 00'],
    ['Kelurahan / Desa', 'KELURAHAN CONTOH'],
    ['Kecamatan', 'KECAMATAN CONTOH'],
    ['Pekerjaan', 'CONTOH PENGGUNA'],
    ['Berlaku Hingga', 'SIMULASI'],
  ];

  let y = 286;
  for (const [label, value] of fields) {
    ctx.fillStyle = '#475569';
    ctx.font = '500 21px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(label, 72, y);
    ctx.fillText(':', 300, y);

    ctx.fillStyle = '#0f172a';
    ctx.font = '600 22px ui-sans-serif, system-ui, -apple-system, sans-serif';
    ctx.fillText(value, 324, y);
    y += 50;
  }

  // Right-side synthetic portrait frame
  const photoX = 916;
  const photoY = 194;
  const photoW = 286;
  const photoH = 368;

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(photoX, photoY, photoW, photoH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.strokeRect(photoX, photoY, photoW, photoH);

  // Geometric avatar silhouette inside photo frame
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.arc(photoX + photoW / 2, photoY + 132, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(photoX + photoW / 2, photoY + 322, 108, Math.PI, 0, false);
  ctx.lineTo(photoX + photoW / 2 + 108, photoY + photoH);
  ctx.lineTo(photoX + photoW / 2 - 108, photoY + photoH);
  ctx.closePath();
  ctx.fill();

  // Caption under photo
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'center';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('KOTA CONTOH', photoX + photoW / 2, photoY + photoH + 40);
  ctx.fillStyle = '#64748b';
  ctx.font = '400 16px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('01-01-2026', photoX + photoW / 2, photoY + photoH + 70);

  // Synthetic signature bar
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(photoX + 46, photoY + photoH + 126);
  ctx.bezierCurveTo(
    photoX + 92,
    photoY + photoH + 92,
    photoX + 126,
    photoY + photoH + 150,
    photoX + 178,
    photoY + photoH + 108
  );
  ctx.bezierCurveTo(
    photoX + 206,
    photoY + photoH + 88,
    photoX + 220,
    photoY + photoH + 132,
    photoX + 244,
    photoY + photoH + 114
  );
  ctx.stroke();

  // Bottom notice line
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = '500 16px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('DATA DUMMY · TIDAK TERHUBUNG KE DOKUMEN PEMERINTAH', 72, height - 62);

  return canvas;
}

export async function loadImageSource(file: File): Promise<LoadedImageSource> {
  if (typeof window !== 'undefined' && typeof window.createImageBitmap === 'function') {
    try {
      const bitmap = await window.createImageBitmap(file, {
        imageOrientation: 'from-image',
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement if createImageBitmap options are unsupported
    }
  }

  return new Promise<LoadedImageSource>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gambar gagal dimuat. Pastikan file tidak rusak.'));
    };
    img.src = objectUrl;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ExportFormat,
  quality: number = DEFAULT_JPEG_QUALITY
): Promise<Blob> {
  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Gagal membuat file gambar dari pratinjau.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      format === 'jpeg' ? quality : undefined
    );
  });
}
