import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const { employees, pdfMap, monthYear } = await req.json() as {
      employees: Record<string, string>[],
      pdfMap: Record<string, string>, // emp_code -> base64 PDF
      monthYear: string,
    };

    const results: { name: string; email: string; status: 'sent' | 'failed'; error?: string }[] = [];

    for (const emp of employees) {
      const email = emp.email;
      const name = emp.emp_name || 'Employee';
      const code = emp.emp_code;
      const pdfBase64 = pdfMap[code];

      if (!email || !pdfBase64) {
        results.push({ name, email, status: 'failed', error: 'Missing email or PDF' });
        continue;
      }

      try {
        await resend.emails.send({
          from: 'TPS Pakistan <payslips@yourdomain.com>',
          to: email,
          subject: `Your Pay Slip – ${monthYear}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: #2B3990; padding: 24px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 22px;">TPS Pakistan</h1>
              </div>
              <div style="padding: 32px; background: #f9f9f9;">
                <p style="font-size: 16px;">Dear <strong>${name}</strong>,</p>
                <p>Please find your payslip for <strong>${monthYear}</strong> attached to this email.</p>
                <p style="color: #666; font-size: 13px;">This is a system-generated email. Please do not reply.</p>
              </div>
              <div style="background: #e8eaf6; padding: 16px; text-align: center;">
                <p style="color: #2B3990; font-size: 12px; margin: 0;">© TPS Pakistan · Confidential</p>
              </div>
            </div>
          `,
          attachments: [
            {
              filename: `Payslip-${code}-${monthYear.replace(/\s/g, '-')}.pdf`,
              content: pdfBase64,
            },
          ],
        });

        results.push({ name, email, status: 'sent' });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        results.push({ name, email, status: 'failed', error: message });
      }
    }

    return NextResponse.json({ results });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Send failed' }, { status: 500 });
  }
}
