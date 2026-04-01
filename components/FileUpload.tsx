'use client';
import React, { useCallback, useState } from 'react';

interface Props {
  onParsed: (headers: string[], rows: Record<string, string | number>[]) => void;
}

export default function FileUpload({ onParsed }: Props) {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      setError('Please upload an Excel (.xlsx, .xls) or CSV file.');
      return;
    }
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/parse-excel', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      onParsed(data.headers, data.rows);
    } catch {
      setError('Failed to parse file. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [onParsed]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] fade-in">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-tps-blue mb-1">Upload Employee Excel</h2>
        <p className="text-gray-500 text-sm">Any format — you&apos;ll map columns to payslip fields next</p>
      </div>

      <label
        className={`w-full max-w-lg border-2 border-dashed rounded-xl p-12 flex flex-col items-center cursor-pointer transition-all
          ${dragging ? 'border-tps-blue bg-tps-blue-muted scale-[1.02]' : 'border-gray-300 bg-white hover:border-tps-blue hover:bg-tps-blue-muted'}`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      >
        <input type="file" className="hidden" accept=".xlsx,.xls,.csv" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        <div className="w-16 h-16 rounded-full bg-tps-blue-muted flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-tps-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        {loading ? (
          <div className="flex items-center gap-2 text-tps-blue font-medium">
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Parsing file...
          </div>
        ) : (
          <>
            <p className="text-tps-blue font-semibold text-lg">Drop your Excel file here</p>
            <p className="text-gray-400 text-sm mt-1">or click to browse</p>
            <p className="text-gray-400 text-xs mt-3">.xlsx · .xls · .csv</p>
          </>
        )}
      </label>

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm max-w-lg w-full">
          {error}
        </div>
      )}
    </div>
  );
}
