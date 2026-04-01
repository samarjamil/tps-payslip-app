'use client';
import React, { useEffect, useState } from 'react';
import { PAYSLIP_FIELDS, FIELD_GROUPS, REQUIRED_FIELDS } from '@/lib/payslipFields';

interface Props {
  excelHeaders: string[];
  onConfirm: (mapping: Record<string, string>) => void;
  onBack: () => void;
}

const STORAGE_KEY = 'tps_column_mapping';

export default function ColumnMapper({ excelHeaders, onConfirm, onBack }: Props) {
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [activeGroup, setActiveGroup] = useState(FIELD_GROUPS[0]);

  // Load saved mapping on mount, auto-match by similar header names
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const base: Record<string, string> = saved ? JSON.parse(saved) : {};

    // Auto-match: try to match Excel headers to field keys/labels
    const autoMatched: Record<string, string> = { ...base };
    PAYSLIP_FIELDS.forEach(field => {
      if (autoMatched[field.key]) return; // already mapped
      const match = excelHeaders.find(h => {
        const normalized = h.toLowerCase().replace(/[\s_\-]/g, '');
        const keyNorm = field.key.toLowerCase().replace(/[\s_\-]/g, '');
        const labelNorm = field.label.toLowerCase().replace(/[\s_\-]/g, '');
        return normalized === keyNorm || normalized === labelNorm ||
               normalized.includes(keyNorm) || keyNorm.includes(normalized);
      });
      if (match) autoMatched[field.key] = match;
    });

    setMapping(autoMatched);
  }, [excelHeaders]);

  const handleChange = (fieldKey: string, excelCol: string) => {
    setMapping(prev => ({ ...prev, [fieldKey]: excelCol }));
  };

  const handleConfirm = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapping));
    onConfirm(mapping);
  };

  const missingRequired = REQUIRED_FIELDS.filter(k => !mapping[k]);
  const mappedCount = Object.values(mapping).filter(Boolean).length;

  const groupFields = PAYSLIP_FIELDS.filter(f => f.group === activeGroup);

  return (
    <div className="fade-in max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-tps-blue mb-1">Map Excel Columns</h2>
        <p className="text-gray-500 text-sm">
          Match your Excel columns to payslip fields. <span className="text-red-500 font-medium">* Required</span>.
          {' '}{mappedCount} fields mapped.
        </p>
      </div>

      {/* Group tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FIELD_GROUPS.map(group => {
          const groupFields = PAYSLIP_FIELDS.filter(f => f.group === group);
          const hasRequired = groupFields.some(f => f.required);
          const allRequiredMapped = groupFields.filter(f => f.required).every(f => mapping[f.key]);
          return (
            <button
              key={group}
              onClick={() => setActiveGroup(group)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border
                ${activeGroup === group
                  ? 'bg-tps-blue text-white border-tps-blue'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-tps-blue hover:text-tps-blue'
                }`}
            >
              {group}
              {hasRequired && !allRequiredMapped && <span className="ml-1 text-red-400">•</span>}
            </button>
          );
        })}
      </div>

      {/* Mapping table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-tps-blue-muted border-b border-gray-200">
              <th className="text-left px-4 py-3 text-tps-blue font-semibold w-1/2">Payslip Field</th>
              <th className="text-left px-4 py-3 text-tps-blue font-semibold w-1/2">Your Excel Column</th>
            </tr>
          </thead>
          <tbody>
            {groupFields.map((field, i) => (
              <tr key={field.key} className={`border-b border-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                <td className="px-4 py-2.5">
                  <span className="font-medium text-gray-800">{field.label}</span>
                  {field.required && <span className="ml-1 text-red-500 text-xs">*</span>}
                </td>
                <td className="px-4 py-2.5">
                  <select
                    value={mapping[field.key] || ''}
                    onChange={e => handleChange(field.key, e.target.value)}
                    className={`w-full px-3 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-tps-blue/30
                      ${mapping[field.key]
                        ? 'border-green-300 bg-green-50 text-gray-800'
                        : field.required
                          ? 'border-red-200 bg-red-50 text-gray-500'
                          : 'border-gray-200 bg-white text-gray-500'
                      }`}
                  >
                    <option value="">— not mapped —</option>
                    {excelHeaders.map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Errors */}
      {missingRequired.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-4">
          <strong>Required fields not mapped:</strong>{' '}
          {missingRequired.map(k => PAYSLIP_FIELDS.find(f => f.key === k)?.label).join(', ')}
        </div>
      )}

      <div className="flex gap-3 justify-end">
        <button onClick={onBack} className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all text-sm">
          ← Back
        </button>
        <button
          onClick={handleConfirm}
          disabled={missingRequired.length > 0}
          className="px-6 py-2 rounded-lg bg-tps-blue text-white font-semibold text-sm hover:bg-tps-blue-dark transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Confirm Mapping →
        </button>
      </div>
    </div>
  );
}
