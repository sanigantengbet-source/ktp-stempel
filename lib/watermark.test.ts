import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WATERMARK_SETTINGS,
  SOFT_SIZE_LIMIT_BYTES,
  buildExportFilename,
  buildWatermarkText,
  computeWatermarkMetrics,
  formatFileSize,
  formatIndonesianDate,
  formatIndonesianDateWithDay,
  getTodayIsoDate,
  isValidIsoDate,
  validateImageFile,
} from './watermark';

test('getTodayIsoDate returns local YYYY-MM-DD format', () => {
  const sample = new Date(2026, 11, 30, 23, 55, 0);
  assert.equal(getTodayIsoDate(sample), '2026-12-30');
});

test('isValidIsoDate validates real calendar dates', () => {
  assert.equal(isValidIsoDate('2026-12-30'), true);
  assert.equal(isValidIsoDate('2024-02-29'), true);
  assert.equal(isValidIsoDate('2026-02-29'), false);
  assert.equal(isValidIsoDate('2026-13-01'), false);
  assert.equal(isValidIsoDate('not-a-date'), false);
});

test('formatIndonesianDate formats ISO dates in Bahasa Indonesia', () => {
  assert.equal(formatIndonesianDate('2026-12-30'), '30 Desember 2026');
  assert.equal(formatIndonesianDate('2026-01-05'), '5 Januari 2026');
  assert.equal(formatIndonesianDate('invalid'), '');
});

test('formatIndonesianDateWithDay returns Indonesian weekday and formatted date', () => {
  assert.deepEqual(formatIndonesianDateWithDay('2026-12-29'), {
    dayName: 'Selasa',
    dateText: '29 Desember 2026',
  });
  assert.equal(formatIndonesianDateWithDay('invalid'), null);
});

test('buildWatermarkText formats uppercase purpose and recipient with date', () => {
  assert.equal(
    buildWatermarkText({
      purpose: '  Sewa   kos ',
      recipient: 'Kos Melati',
      isoDate: '2026-12-30',
      datePosition: 'end',
      includeDate: true,
    }),
    'SEWA KOS · KOS MELATI · 30 Desember 2026'
  );

  assert.equal(
    buildWatermarkText({
      purpose: 'Verifikasi akun',
      recipient: 'PT ABC Finance',
      isoDate: '2026-12-30',
      datePosition: 'start',
      includeDate: true,
    }),
    '30 Desember 2026 · VERIFIKASI AKUN · PT ABC FINANCE'
  );

  assert.equal(
    buildWatermarkText({
      purpose: 'Melamar kerja',
      recipient: 'HRD Nusantara',
      isoDate: '2026-12-30',
      includeDate: false,
    }),
    'MELAMAR KERJA · HRD NUSANTARA'
  );

  assert.equal(
    buildWatermarkText({
      purpose: '   ',
      recipient: '',
      isoDate: '2026-12-30',
    }),
    ''
  );
});

test('buildExportFilename produces safe filenames for jpg and png', () => {
  assert.equal(buildExportFilename('2026-12-30', 'jpeg'), 'ktp-stempel-2026-12-30.jpg');
  assert.equal(buildExportFilename('2026-12-30', 'png'), 'ktp-stempel-2026-12-30.png');
  assert.match(buildExportFilename('../bad', 'jpeg'), /^ktp-stempel-\d{4}-\d{2}-\d{2}\.jpg$/);
});

test('validateImageFile accepts jpg/png/webp and rejects unsupported files', () => {
  assert.deepEqual(
    validateImageFile({ type: 'image/jpeg', size: 1024, name: 'ktp.jpg' }),
    { valid: true }
  );
  assert.deepEqual(
    validateImageFile({ type: '', size: 1024, name: 'scan.webp' }),
    { valid: true }
  );

  const rejected = validateImageFile({ type: 'application/pdf', size: 2048, name: 'doc.pdf' });
  assert.equal(rejected.valid, false);
  assert.ok(rejected.error);

  const empty = validateImageFile({ type: 'image/png', size: 0, name: 'empty.png' });
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const large = validateImageFile({
    type: 'image/jpeg',
    size: SOFT_SIZE_LIMIT_BYTES + 1024 * 1024,
    name: 'huge.jpg',
  });
  assert.equal(large.valid, true);
  assert.ok(large.warning);
});

test('formatFileSize renders readable bytes, KB, and MB', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(5 * 1024 * 1024), '5.0 MB');
});

test('computeWatermarkMetrics scales proportionally with image dimensions', () => {
  const small = computeWatermarkMetrics(800, 500, DEFAULT_WATERMARK_SETTINGS);
  const large = computeWatermarkMetrics(4000, 2500, DEFAULT_WATERMARK_SETTINGS);

  assert.ok(large.fontSizePx > small.fontSizePx * 4);
  assert.ok(large.diagonalCoveragePx > small.diagonalCoveragePx * 4);
  assert.ok(large.verticalGapPx > small.verticalGapPx);

  const denser = computeWatermarkMetrics(1280, 806, {
    ...DEFAULT_WATERMARK_SETTINGS,
    spacingScale: 70,
  });
  const looser = computeWatermarkMetrics(1280, 806, {
    ...DEFAULT_WATERMARK_SETTINGS,
    spacingScale: 150,
  });
  assert.ok(looser.verticalGapPx > denser.verticalGapPx);
  assert.ok(looser.horizontalGapPx > denser.horizontalGapPx);
});
