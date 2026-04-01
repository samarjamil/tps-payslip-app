import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });

    // Use first sheet
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // Get headers from first row
    const raw = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as string[][];
    if (!raw || raw.length < 2) {
      return NextResponse.json({ error: 'Excel file appears empty or has no data rows' }, { status: 400 });
    }

    const headers: string[] = (raw[0] || []).map(h => String(h ?? '').trim());

    // Parse all rows as objects keyed by header
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as Record<string, string | number>[];

    return NextResponse.json({ headers, rows, totalRows: rows.length });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to parse Excel file' }, { status: 500 });
  }
}
