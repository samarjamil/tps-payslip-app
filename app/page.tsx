'use client';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import FileUpload from '@/components/FileUpload';
import ColumnMapper from '@/components/ColumnMapper';
import DataPreview from '@/components/DataPreview';
import SendPanel from '@/components/SendPanel';

// PDF viewer loaded client-side only
const PDFPreviewModal = dynamic(() => import('@/components/PDFPreviewModal'), { ssr: false });

type Step = 'upload' | 'map' | 'preview' | 'send';

const STEPS: { key: Step; label: string }[] = [
  { key: 'upload',  label: 'Upload Excel' },
  { key: 'map',     label: 'Map Columns'  },
  { key: 'preview', label: 'Preview Data' },
  { key: 'send',    label: 'Send Payslips'},
];

export default function Home() {
  const [step, setStep] = useState<Step>('upload');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string | number>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [monthYear, setMonthYear] = useState('');
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  // Derive mapped rows
  const mappedRows = rawRows.map(row => {
    const out: Record<string, string | number> = {};
    Object.entries(mapping).forEach(([fieldKey, excelCol]) => {
      if (excelCol) out[fieldKey] = row[excelCol] ?? '';
    });
    return out;
  });

  // Auto-detect month/year from data
  useEffect(() => {
    if (mappedRows.length > 0 && mappedRows[0].month_year) {
      setMonthYear(String(mappedRows[0].month_year));
    }
  }, [mapping, rawRows]);

  const stepIndex = STEPS.findIndex(s => s.key === step);

  return (
    <div className="min-h-screen bg-[#f4f5f9]">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          <Image src="/logo.png" alt="TPS" width={80} height={28} className="object-contain" />
          <div className="h-6 w-px bg-gray-200" />
          <span className="text-gray-600 text-sm font-medium">Payslip Generator</span>

          <div className="ml-auto flex items-center gap-1">
            {STEPS.map((s, i) => (
              <React.Fragment key={s.key}>
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all
                  ${step === s.key
                    ? 'bg-tps-blue text-white'
                    : i < stepIndex
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {i < stepIndex ? '✓' : `${i + 1}`} {s.label}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-4 h-px ${i < stepIndex ? 'bg-green-300' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </header>

      {/* Month/Year input — visible from map step onwards */}
      {step !== 'upload' && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-6 py-2 flex items-center gap-3">
            <label className="text-xs text-gray-500 font-medium">Pay Period:</label>
            <input
              type="text"
              value={monthYear}
              onChange={e => setMonthYear(e.target.value)}
              placeholder="e.g. April 2025"
              className="px-3 py-1 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-tps-blue/30 w-40"
            />
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {step === 'upload' && (
          <FileUpload
            onParsed={(h, rows) => {
              setHeaders(h);
              setRawRows(rows);
              setStep('map');
            }}
          />
        )}

        {step === 'map' && (
          <ColumnMapper
            excelHeaders={headers}
            onConfirm={(m) => { setMapping(m); setStep('preview'); }}
            onBack={() => setStep('upload')}
          />
        )}

        {step === 'preview' && (
          <DataPreview
            rows={rawRows}
            mapping={mapping}
            onProceed={() => setStep('send')}
            onBack={() => setStep('map')}
            onPreviewEmployee={(idx) => setPreviewIdx(idx)}
          />
        )}

        {step === 'send' && (
          <SendPanel
            employees={mappedRows}
            mapping={mapping}
            onBack={() => setStep('preview')}
            monthYear={monthYear}
          />
        )}
      </main>

      {/* PDF Preview Modal */}
      {previewIdx !== null && (
        <PDFPreviewModal
          data={mappedRows[previewIdx]}
          monthYear={monthYear}
          onClose={() => setPreviewIdx(null)}
        />
      )}
    </div>
  );
}
