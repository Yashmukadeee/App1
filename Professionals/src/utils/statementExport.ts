import { Platform, Share } from 'react-native';

import { JobItem, computeNetEarnings } from '../data/mockData';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildStatementCsv(jobs: JobItem[]): string {
  const header = [
    'Job ID',
    'Schedule',
    'Service',
    'Customer',
    'Payment Method',
    'Price (INR)',
    'Commission (INR)',
    'Tax (INR)',
    'Tips (INR)',
    'Net Earnings (INR)',
  ];

  const rows = jobs.map(job => [
    job.id,
    job.scheduledAt,
    job.service,
    job.customerName,
    job.paymentMethod,
    job.price,
    job.commission,
    job.tax,
    job.tips,
    computeNetEarnings(job),
  ]);

  return [header, ...rows]
    .map(row => row.map(escapeCsvCell).join(','))
    .join('\n');
}

export async function downloadStatementCsv(
  csvContent: string,
  filename: string,
): Promise<'downloaded' | 'shared' | 'ready'> {
  if (Platform.OS !== 'web') {
    try {
      await Share.share({
        title: filename,
        message: csvContent,
      });
      return 'shared';
    } catch {
      return 'ready';
    }
  }

  try {
    const g = globalThis as unknown as {
      Blob?: new (parts: string[], opts: { type: string }) => unknown;
      URL?: {
        createObjectURL: (blob: unknown) => string;
        revokeObjectURL: (url: string) => void;
      };
      document?: {
        createElement: (tag: string) => {
          href: string;
          download: string;
          click: () => void;
        };
      };
    };

    if (!g.Blob || !g.URL || !g.document) {
      return 'ready';
    }

    const blob = new g.Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = g.URL.createObjectURL(blob);
    const link = g.document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    g.URL.revokeObjectURL(url);
    return 'downloaded';
  } catch {
    return 'ready';
  }
}
