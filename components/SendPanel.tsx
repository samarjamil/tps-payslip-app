'use client';
import React, { useState } from 'react';

interface Employee {
  emp_name?: string;
  emp_code?: string;
  email?: string;
  [key: string]: string | number | undefined;
}

interface SendResult {
  name: string;
  email: string;
  status: 'sent' | 'failed' | 'pending';
  error?: string;
}

interface Props {
  employees: Employee[];
  mapping: Record<string, string>;
  onBack: () => void;
  monthYear: string;
}

export default function SendPanel({ employees, onBack, monthYear }: Props) {
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState<SendResult[]>([]);
  const [done, setDone] = useState(false);
  const [generateStep, setGenerateStep] = useState('');

  const handleSend = async () => {
    setSending(true);
    setResults(employees.map(e => ({
      name: String(e.emp_name || 'Unknown'),
      email: String(e.email || ''),
      status: 'pending',
    })));

    try {
      setGenerateStep('Generating PDFs...');

      // Generate PDFs client-side using react-pdf, then send
      const { pdf } = await import('@react-pdf/renderer');
      const { PayslipDocument } = await import('@/lib/PayslipDocument');
      const React = (await import('react')).default;

      // Load logo as base64
      const logoRes = await fetch('/logo.png');
      const logoBlob = await logoRes.blob();
      const logoBase64 = await new Promise<string>((res) => {
        const reader = new FileReader();
        reader.onloadend = () => res((reader.result as string).split(',')[1]);
        reader.readAsDataURL(logoBlob);
      });

      setGenerateStep('Sending emails...');

      const pdfMap: Record<string, string> = {};

      for (const emp of employees) {
        const code = String(emp.emp_code || emp.emp_name || Math.random());
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const pdfInstance = pdf(null as any);
        pdfInstance.updateContainer(
          React.createElement(PayslipDocument as any, {
            data: emp as Record<string, string | number | undefined>,
            logoBase64,
            monthYear,
          })
        );
        const blob = await pdfInstance.toBlob();

        // Convert blob to base64
        const b64 = await new Promise<string>((res) => {
          const reader = new FileReader();
          reader.onloadend = () => res((reader.result as string).split(',')[1]);
          reader.readAsDataURL(blob);
        });

        pdfMap[code] = b64;

        // Update progress
        setResults(prev => prev.map(r =>
          r.email === String(emp.email) ? { ...r, status: 'pending' } : r
        ));
      }

      // Send all via API
      const res = await fetch('/api/send-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employees,
          pdfMap,
          monthYear,
        }),
      });

      const data = await res.json();

      if (data.results) {
        setResults(data.results);
      }

      setDone(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
      setGenerateStep('');
    }
  };

  const sentCount = results.filter(r => r.status === 'sent').length;
  const failedCount = results.filter(r => r.status === 'failed').length;

  return (
    <div className="fade-in max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-tps-blue mb-1">Send Payslips</h2>
        <p className="text-gray-500 text-sm">
          {employees.length} employees · Pay period: <strong>{monthYear || 'Not set'}</strong>
        </p>
      </div>

      {/* Summary card */}
      {!done && !sending && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-tps-blue-muted flex items-center justify-center">
              <svg className="w-6 h-6 text-tps-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-800">Ready to send {employees.length} payslips</p>
              <p className="text-gray-500 text-sm">Each employee will receive a PDF payslip at their email address</p>
            </div>
          </div>
        </div>
      )}

      {/* Progress */}
      {(sending || done) && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          {sending && (
            <div className="px-6 py-4 bg-tps-blue-muted border-b border-gray-200 flex items-center gap-3">
              <svg className="animate-spin w-4 h-4 text-tps-blue" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              <span className="text-tps-blue font-medium text-sm">{generateStep || 'Processing...'}</span>
            </div>
          )}

          {done && (
            <div className="px-6 py-4 bg-green-50 border-b border-green-200 flex items-center gap-3">
              <span className="text-green-700 font-medium text-sm">
                ✓ Done — {sentCount} sent, {failedCount} failed
              </span>
            </div>
          )}

          <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
            {results.map((r, i) => (
              <div key={i} className="flex items-center justify-between px-6 py-3">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{r.name}</p>
                  <p className="text-gray-400 text-xs">{r.email}</p>
                </div>
                <div>
                  {r.status === 'pending' && (
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Pending</span>
                  )}
                  {r.status === 'sent' && (
                    <span className="text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">✓ Sent</span>
                  )}
                  {r.status === 'failed' && (
                    <span className="text-xs text-red-700 bg-red-100 px-2 py-0.5 rounded-full" title={r.error}>✗ Failed</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 justify-end">
        <button onClick={onBack} disabled={sending} className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all text-sm disabled:opacity-40">
          ← Back
        </button>
        {!done && (
          <button
            onClick={handleSend}
            disabled={sending}
            className="px-6 py-2 rounded-lg bg-tps-blue text-white font-semibold text-sm hover:bg-tps-blue-dark transition-all disabled:opacity-60 flex items-center gap-2"
          >
            {sending ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Sending...
              </>
            ) : `Send ${employees.length} Payslips`}
          </button>
        )}
        {done && (
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 rounded-lg bg-green-600 text-white font-semibold text-sm hover:bg-green-700 transition-all"
          >
            Start New Batch
          </button>
        )}
      </div>
    </div>
  );
}
