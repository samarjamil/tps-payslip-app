'use client';
import React, { useState } from 'react';
import { PAYSLIP_FIELDS, REQUIRED_FIELDS } from '@/lib/payslipFields';

interface Props {
  rows: Record<string, string | number>[];
  mapping: Record<string, string>;
  onProceed: () => void;
  onBack: () => void;
  onPreviewEmployee: (idx: number) => void;
}

export default function DataPreview({ rows, mapping, onProceed, onBack, onPreviewEmployee }: Props) {
  const [search, setSearch] = useState('');

  // Build mapped rows
  const mapped = rows.map(row => {
    const out: Record<string, string | number> = {};
    Object.entries(mapping).forEach(([fieldKey, excelCol]) => {
      if (excelCol) out[fieldKey] = row[excelCol] ?? '';
    });
    return out;
  });

  // Check which rows have issues
  const hasIssues = (row: Record<string, string | number>) =>
    REQUIRED_FIELDS.some(k => !row[k] || String(row[k]).trim() === '');

  const filtered = mapped.filter(row => {
    if (!search) return true;
    const q = search.toLowerCase();
    return String(row.emp_name || '').toLowerCase().includes(q) ||
           String(row.emp_code || '').toLowerCase().includes(q) ||
           String(row.email || '').toLowerCase().includes(q);
  });

  const issueCount = mapped.filter(hasIssues).length;
  const visibleFields = PAYSLIP_FIELDS.filter(f =>
    ['emp_code','emp_name','email','designation','department','basic_current','net_pay'].includes(f.key)
  );

  return (
    <div className="fade-in">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-tps-blue mb-1">Preview Data</h2>
          <p className="text-gray-500 text-sm">
            {mapped.length} employees loaded.
            {issueCount > 0 && <span className="text-red-500 font-medium ml-2">⚠ {issueCount} rows have missing required fields</span>}
          </p>
        </div>
        <input
          type="text"
          placeholder="Search by name, code, email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-tps-blue/30 w-64"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-tps-blue text-white">
                <th className="px-4 py-3 text-left font-semibold">#</th>
                {visibleFields.map(f => (
                  <th key={f.key} className="px-4 py-3 text-left font-semibold whitespace-nowrap">{f.label}</th>
                ))}
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Preview</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => {
                const issues = REQUIRED_FIELDS.filter(k => !row[k] || String(row[k]).trim() === '');
                return (
                  <tr key={i} className={`border-b border-gray-100 transition-colors
                    ${issues.length > 0 ? 'bg-red-50/50' : i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}
                  >
                    <td className="px-4 py-2.5 text-gray-400">{i + 1}</td>
                    {visibleFields.map(f => (
                      <td key={f.key} className={`px-4 py-2.5 whitespace-nowrap
                        ${f.required && (!row[f.key] || String(row[f.key]).trim() === '')
                          ? 'text-red-500 font-medium' : 'text-gray-700'}`}
                      >
                        {String(row[f.key] || '—')}
                      </td>
                    ))}
                    <td className="px-4 py-2.5">
                      {issues.length === 0
                        ? <span className="text-green-600 text-xs font-medium bg-green-50 px-2 py-0.5 rounded-full">✓ Ready</span>
                        : <span className="text-red-600 text-xs font-medium bg-red-50 px-2 py-0.5 rounded-full">⚠ Missing: {issues.join(', ')}</span>
                      }
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => onPreviewEmployee(mapped.indexOf(row))}
                        className="text-tps-blue text-xs underline hover:no-underline"
                      >
                        Preview PDF
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <button onClick={onBack} className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all text-sm">
          ← Back
        </button>
        <button
          onClick={onProceed}
          className="px-6 py-2 rounded-lg bg-tps-blue text-white font-semibold text-sm hover:bg-tps-blue-dark transition-all"
        >
          Proceed to Send →
        </button>
      </div>
    </div>
  );
}
