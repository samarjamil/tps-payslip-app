import React from 'react';
import {
  Document, Page, Text, View, StyleSheet, Image, Font
} from '@react-pdf/renderer';
import { formatAmount, numberToWords } from './utils';

Font.register({
  family: 'Helvetica',
  fonts: [],
});

const blue = '#2B3990';
const lightBlue = '#e8eaf6';
const borderColor = '#aaa';

const s = StyleSheet.create({
  page: { fontSize: 8, fontFamily: 'Helvetica', padding: 28, color: '#111' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  logoImg: { width: 60, height: 22, objectFit: 'contain' },
  headerCenter: { flex: 1, alignItems: 'center' },
  companyName: { fontSize: 13, fontWeight: 'bold', color: blue },
  slipTitle: { fontSize: 9, color: '#333', marginTop: 2 },
  divider: { borderBottomWidth: 1.5, borderBottomColor: blue, marginBottom: 8 },

  // Days worked row
  daysRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 4 },
  daysBox: { flexDirection: 'row', borderWidth: 1, borderColor: borderColor },
  daysLabel: { backgroundColor: lightBlue, padding: '3 6', fontWeight: 'bold' },
  daysVal: { padding: '3 8' },

  // Info grid
  infoGrid: { flexDirection: 'row', borderWidth: 1, borderColor: borderColor, marginBottom: 6 },
  infoCol: { flex: 1, borderRightWidth: 1, borderRightColor: borderColor },
  infoRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: borderColor },
  infoLabel: { width: 90, backgroundColor: lightBlue, padding: '2 4', fontWeight: 'bold' },
  infoVal: { flex: 1, padding: '2 4' },

  // Tables header
  tableTitle: { backgroundColor: blue, color: 'white', padding: '3 6', fontWeight: 'bold', fontSize: 8 },
  tableHeaderRow: { flexDirection: 'row', backgroundColor: lightBlue, borderBottomWidth: 1, borderBottomColor: borderColor },
  tableHeaderCell: { flex: 1, padding: '2 4', fontWeight: 'bold', textAlign: 'right' },
  tableHeaderCellFirst: { flex: 2, padding: '2 4', fontWeight: 'bold' },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  tableCell: { flex: 1, padding: '2 4', textAlign: 'right' },
  tableCellFirst: { flex: 2, padding: '2 4' },
  tableTotalRow: { flexDirection: 'row', backgroundColor: lightBlue, borderTopWidth: 1, borderTopColor: borderColor },

  // Two-column section
  twoCol: { flexDirection: 'row', gap: 6, marginBottom: 6 },
  tableBox: { flex: 1, borderWidth: 1, borderColor: borderColor },

  // Summary
  summaryRow: { flexDirection: 'row', borderWidth: 1, borderColor: borderColor, marginBottom: 4 },
  summaryCell: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', padding: '3 6', borderRightWidth: 1, borderRightColor: borderColor },
  summaryCellLast: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', padding: '3 6' },
  summaryLabel: { fontWeight: 'bold' },
  summaryVal: { fontWeight: 'bold' },

  // Net pay
  netPayRow: { flexDirection: 'row', borderWidth: 1, borderColor: borderColor, marginBottom: 6, backgroundColor: '#f0f2fb' },
  netPayLeft: { width: 120, padding: '4 6', borderRightWidth: 1, borderRightColor: borderColor },
  netPayRight: { flex: 1, padding: '4 6' },
  netLabel: { fontWeight: 'bold', color: blue, fontSize: 9 },
  netVal: { fontWeight: 'bold', fontSize: 10, color: blue },
  netWords: { fontSize: 7.5, color: '#333' },

  // Loan + Tax
  bottomRow: { flexDirection: 'row', gap: 6 },
  loanBox: { flex: 1.2, borderWidth: 1, borderColor: borderColor },
  taxBox: { flex: 1, borderWidth: 1, borderColor: borderColor },
  loanHeaderRow: { flexDirection: 'row', backgroundColor: lightBlue, borderBottomWidth: 1, borderBottomColor: borderColor },
  loanHeaderCell: { flex: 1, padding: '2 3', fontWeight: 'bold', textAlign: 'center', fontSize: 7, borderRightWidth: 1, borderRightColor: borderColor },
  loanDataRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  loanDataCell: { flex: 1, padding: '2 3', textAlign: 'center', fontSize: 7, borderRightWidth: 1, borderRightColor: borderColor },
  taxRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  taxLabel: { flex: 1, padding: '2 4', fontWeight: 'bold' },
  taxVal: { flex: 1, padding: '2 4', textAlign: 'right' },
});

type EmployeeData = Record<string, string | number | undefined>;

interface PayslipDocProps {
  data: EmployeeData;
  logoBase64: string;
  monthYear?: string;
}

const InfoRow = ({ label, value }: { label: string; value?: string | number }) => (
  <View style={s.infoRow}>
    <Text style={s.infoLabel}>{label}</Text>
    <Text style={s.infoVal}>{value ?? ''}</Text>
  </View>
);

const AllowanceRow = ({ label, std, cur, ytd }: { label: string; std?: string | number; cur?: string | number; ytd?: string | number }) => (
  <View style={s.tableRow}>
    <Text style={s.tableCellFirst}>{label}</Text>
    <Text style={s.tableCell}>{formatAmount(std)}</Text>
    <Text style={s.tableCell}>{formatAmount(cur)}</Text>
    <Text style={s.tableCell}>{formatAmount(ytd)}</Text>
  </View>
);

export const PayslipDocument = ({ data, logoBase64, monthYear }: PayslipDocProps) => {
  const period = monthYear || data.month_year || '';

  const grossPay = data.gross_pay ||
    (Number(data.basic_current || 0) + Number(data.hra_current || 0) + Number(data.utility_current || 0)) || '';

  const totalDed = data.total_deductions ||
    (Number(data.tax_current || 0) + Number(data.eobi_current || 0)) || '';

  const netWords = data.net_pay ? numberToWords(Number(data.net_pay)) : '';

  return (
    <Document>
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.headerRow}>
          <Image style={s.logoImg} src={`data:image/png;base64,${logoBase64}`} />
          <View style={s.headerCenter}>
            <Text style={s.companyName}>TPS PAKISTAN</Text>
            <Text style={s.slipTitle}>Pay Slip For the Month of {period}</Text>
          </View>
        </View>
        <View style={s.divider} />

        {/* Days Worked */}
        <View style={s.daysRow}>
          <View style={s.daysBox}>
            <Text style={s.daysLabel}>Days Worked</Text>
            <Text style={s.daysVal}>{data.days_worked ?? ''}</Text>
          </View>
        </View>

        {/* Employee Info Grid */}
        <View style={s.infoGrid}>
          {/* Left column */}
          <View style={s.infoCol}>
            <InfoRow label="Emp. Code"        value={data.emp_code} />
            <InfoRow label="Emp. Name"         value={data.emp_name} />
            <InfoRow label="Location"          value={data.location} />
            <InfoRow label="Department (Team)" value={data.department} />
            <InfoRow label="Employee Type"     value={data.employee_type} />
            <InfoRow label="Designation"       value={data.designation} />
            <InfoRow label="Level"             value={data.level} />
            <InfoRow label="DOJ"               value={data.doj} />
            <InfoRow label="DOC"               value={data.doc} />
          </View>
          {/* Right column */}
          <View style={[s.infoCol, { borderRightWidth: 0 }]}>
            <InfoRow label="Address"     value={data.address} />
            <InfoRow label="EOBI"        value={data.eobi_no} />
            <InfoRow label="Bank Branch" value={data.bank_branch} />
            <InfoRow label="Account"     value={data.account} />
            <InfoRow label="CNIC"        value={data.cnic} />
            <InfoRow label="NTN"         value={data.ntn} />
          </View>
        </View>

        {/* Pay & Allowances + Deductions — side by side */}
        <View style={s.twoCol}>
          {/* Pay */}
          <View style={s.tableBox}>
            <Text style={s.tableTitle}>Pay &amp; Allowances</Text>
            <View style={s.tableHeaderRow}>
              <Text style={s.tableHeaderCellFirst}> </Text>
              <Text style={s.tableHeaderCell}>Standard</Text>
              <Text style={s.tableHeaderCell}>Current Month</Text>
              <Text style={s.tableHeaderCell}>YTD Amount</Text>
            </View>
            <AllowanceRow label="Basic Salary"          std={data.basic_standard}   cur={data.basic_current}   ytd={data.basic_ytd} />
            <AllowanceRow label="House Rent Allowance"  std={data.hra_standard}     cur={data.hra_current}     ytd={data.hra_ytd} />
            <AllowanceRow label="Utility Allowance"     std={data.utility_standard} cur={data.utility_current} ytd={data.utility_ytd} />
            <View style={s.tableTotalRow}>
              <Text style={[s.tableCellFirst, { fontWeight: 'bold' }]}>Total</Text>
              <Text style={[s.tableCell, { fontWeight: 'bold' }]}>{formatAmount(
                (Number(data.basic_standard||0)+Number(data.hra_standard||0)+Number(data.utility_standard||0)) || undefined)}</Text>
              <Text style={[s.tableCell, { fontWeight: 'bold' }]}>{formatAmount(grossPay)}</Text>
              <Text style={[s.tableCell, { fontWeight: 'bold' }]}>{formatAmount(
                (Number(data.basic_ytd||0)+Number(data.hra_ytd||0)+Number(data.utility_ytd||0)) || undefined)}</Text>
            </View>
          </View>

          {/* Deductions */}
          <View style={s.tableBox}>
            <Text style={s.tableTitle}>Deductions</Text>
            <View style={s.tableHeaderRow}>
              <Text style={s.tableHeaderCellFirst}> </Text>
              <Text style={s.tableHeaderCell}>Standard</Text>
              <Text style={s.tableHeaderCell}>Current Month</Text>
              <Text style={s.tableHeaderCell}>YTD Amount</Text>
            </View>
            <AllowanceRow label="Income Tax" std={data.tax_standard}  cur={data.tax_current}  ytd={data.tax_ytd} />
            <AllowanceRow label="EOBI"       std={data.eobi_standard} cur={data.eobi_current} ytd={data.eobi_ytd} />
            <View style={s.tableTotalRow}>
              <Text style={[s.tableCellFirst, { fontWeight: 'bold' }]}>Total</Text>
              <Text style={[s.tableCell, { fontWeight: 'bold' }]}>{formatAmount(
                (Number(data.tax_standard||0)+Number(data.eobi_standard||0)) || undefined)}</Text>
              <Text style={[s.tableCell, { fontWeight: 'bold' }]}>{formatAmount(totalDed)}</Text>
              <Text style={[s.tableCell, { fontWeight: 'bold' }]}>{formatAmount(
                (Number(data.tax_ytd||0)+Number(data.eobi_ytd||0)) || undefined)}</Text>
            </View>
          </View>
        </View>

        {/* Gross Pay / Total Deductions summary */}
        <View style={s.summaryRow}>
          <View style={s.summaryCell}>
            <Text style={s.summaryLabel}>Gross Pay &amp; Allowances</Text>
            <Text style={s.summaryVal}>{formatAmount(grossPay)}</Text>
          </View>
          <View style={s.summaryCellLast}>
            <Text style={s.summaryLabel}>Total Deductions</Text>
            <Text style={s.summaryVal}>{formatAmount(totalDed)}</Text>
          </View>
        </View>

        {/* Net Pay */}
        <View style={s.netPayRow}>
          <View style={s.netPayLeft}>
            <Text style={s.netLabel}>Net Pay: [Rs:] {formatAmount(data.net_pay)}</Text>
          </View>
          <View style={s.netPayRight}>
            <Text style={s.netWords}>{netWords}</Text>
          </View>
        </View>

        {/* Loan + Tax Detail */}
        <View style={s.bottomRow}>
          {/* Loan */}
          <View style={s.loanBox}>
            <Text style={s.tableTitle}>Loan Summary</Text>
            <View style={[s.summaryRow, { borderWidth: 0, marginBottom: 0 }]}>
              <View style={s.summaryCell}>
                <Text style={s.summaryLabel}>Loan Balances (Net)</Text>
                <Text>{formatAmount(data.loan_balance)}</Text>
              </View>
            </View>
            <View style={s.loanHeaderRow}>
              {['Loan Title','Sanctioned','Ded','Int.','Install.','Balance','Remaining'].map(h => (
                <Text key={h} style={s.loanHeaderCell}>{h}</Text>
              ))}
            </View>
            <View style={s.loanDataRow}>
              <Text style={s.loanDataCell}> </Text>
              <Text style={s.loanDataCell}>{formatAmount(data.loan_sanctioned)}</Text>
              <Text style={s.loanDataCell}>{formatAmount(data.loan_ded)}</Text>
              <Text style={s.loanDataCell}>{formatAmount(data.loan_int)}</Text>
              <Text style={s.loanDataCell}>{formatAmount(data.loan_install)}</Text>
              <Text style={s.loanDataCell}> </Text>
              <Text style={s.loanDataCell}>{formatAmount(data.loan_remaining)}</Text>
            </View>
            <View style={[s.loanDataRow, { backgroundColor: lightBlue }]}>
              <Text style={[s.loanDataCell, { flex: 2, fontWeight: 'bold' }]}>Loan Balance (Net)</Text>
              <Text style={[s.loanDataCell, { flex: 5, textAlign: 'right', fontWeight: 'bold' }]}>{formatAmount(data.loan_balance) || '0'}</Text>
            </View>
          </View>

          {/* Income Tax Detail */}
          <View style={s.taxBox}>
            <Text style={s.tableTitle}>Income Tax Detail</Text>
            <View style={s.taxRow}>
              <Text style={s.taxLabel}>Taxable</Text>
              <Text style={s.taxVal}>{formatAmount(data.tax_taxable)}</Text>
              <Text style={s.taxLabel}>Payable</Text>
              <Text style={s.taxVal}>{formatAmount(data.tax_payable)}</Text>
            </View>
            <View style={s.taxRow}>
              <Text style={s.taxLabel}>Paid (YTD)</Text>
              <Text style={s.taxVal}>{formatAmount(data.tax_paid_ytd)}</Text>
              <Text style={s.taxLabel}>Remaining</Text>
              <Text style={s.taxVal}>{formatAmount(data.tax_remaining)}</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};
