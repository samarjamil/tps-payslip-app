'use client';
import React, { useEffect, useState } from 'react';
import { PDFViewer } from '@react-pdf/renderer';
import { PayslipDocument } from '@/lib/PayslipDocument';

interface Props {
  data: Record<string, string | number>;
  monthYear: string;
  onClose: () => void;
}

export default function PDFPreviewModal({ data, monthYear, onClose }: Props) {
  const [logoBase64, setLogoBase64] = useState('');

  useEffect(() => {
    fetch('/logo.png')
      .then(r => r.blob())
      .then(blob => new Promise<string>((res) => {
        const reader = new FileReader();
        reader.onloadend = () => res((reader.result as string).split(',')[1]);
        reader.readAsDataURL(blob);
      }))
      .then(setLogoBase64);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ width: '700px', height: '90vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 bg-tps-blue-muted">
          <div>
            <p className="font-semibold text-tps-blue text-sm">
              Payslip Preview — {String(data.emp_name || '')}
            </p>
            <p className="text-gray-500 text-xs">{String(data.emp_code || '')} · {monthYear}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* PDF viewer */}
        <div className="flex-1 overflow-hidden">
          {logoBase64 ? (
            <PDFViewer width="100%" height="100%" showToolbar={true}>
              <PayslipDocument
                data={data}
                logoBase64={logoBase64}
                monthYear={monthYear}
              />
            </PDFViewer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="flex items-center gap-2 text-tps-blue">
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Loading preview...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
