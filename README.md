# TPS Payslip Generator

A Next.js app to upload an employee Excel file, map columns to payslip fields, preview payslips, and email them as PDFs.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Resend API key:
```
RESEND_API_KEY=re_your_key_here
```

Get a free API key at https://resend.com (3,000 free emails/month).

> **Important:** Update the `from` address in `app/api/send-emails/route.ts` to use your verified Resend domain.
> For quick testing use `onboarding@resend.dev` — it only delivers to your own Resend account email.

### 3. Run

```bash
npm run dev
```

Open http://localhost:3000

---

## How It Works

1. **Upload Excel** — any `.xlsx`, `.xls`, or `.csv` file
2. **Map Columns** — match your Excel headers to payslip fields. Required: Employee Code, Employee Name, Email, Basic Salary (Current), Net Pay. Column mapping is saved in `localStorage` so the same file format auto-maps next time.
3. **Preview Data** — table view with validation. Click "Preview PDF" on any row to see the rendered payslip.
4. **Send Payslips** — generates a PDF per employee and sends via Resend with the payslip attached.

---

## Excel Format

No fixed format required. Any column names work — you map them in the app.

Suggested columns (HR can name them anything):
```
Emp Code, Name, Email, Designation, Department, Employee Type, Level,
Location, DOJ, DOC, Days Worked, Address, CNIC, NTN, Bank Branch, Account, EOBI No,
Basic Standard, Basic Current, Basic YTD,
HRA Standard, HRA Current, HRA YTD,
Utility Standard, Utility Current, Utility YTD,
Income Tax Standard, Income Tax Current, Income Tax YTD,
EOBI Standard, EOBI Current, EOBI YTD,
Gross Pay, Total Deductions, Net Pay,
Loan Balance, Loan Sanctioned, Loan Ded, Loan Int, Loan Install, Loan Remaining,
Tax Taxable, Tax Payable, Tax Paid YTD, Tax Remaining
```

---

## Tech Stack

| Concern         | Library                  |
|----------------|--------------------------|
| Framework       | Next.js 14 (App Router)  |
| Excel parsing   | xlsx (SheetJS)           |
| PDF generation  | @react-pdf/renderer      |
| Email sending   | Resend                   |
| Styling         | Tailwind CSS             |
