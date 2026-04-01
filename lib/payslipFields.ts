export interface PayslipField {
  key: string;
  label: string;
  required: boolean;
  group: string;
}

export const PAYSLIP_FIELDS: PayslipField[] = [
  // Identity
  { key: 'emp_code',        label: 'Employee Code',           required: true,  group: 'Employee Info' },
  { key: 'emp_name',        label: 'Employee Name',           required: true,  group: 'Employee Info' },
  { key: 'email',           label: 'Email Address',           required: true,  group: 'Employee Info' },
  { key: 'designation',     label: 'Designation',             required: false, group: 'Employee Info' },
  { key: 'department',      label: 'Department (Team)',       required: false, group: 'Employee Info' },
  { key: 'employee_type',   label: 'Employee Type',           required: false, group: 'Employee Info' },
  { key: 'level',           label: 'Level',                   required: false, group: 'Employee Info' },
  { key: 'location',        label: 'Location',                required: false, group: 'Employee Info' },
  { key: 'doj',             label: 'Date of Joining (DOJ)',   required: false, group: 'Employee Info' },
  { key: 'doc',             label: 'Date of Confirmation (DOC)', required: false, group: 'Employee Info' },
  { key: 'days_worked',     label: 'Days Worked',             required: false, group: 'Employee Info' },
  { key: 'address',         label: 'Address',                 required: false, group: 'Employee Info' },
  { key: 'cnic',            label: 'CNIC',                    required: false, group: 'Employee Info' },
  { key: 'ntn',             label: 'NTN',                     required: false, group: 'Employee Info' },
  { key: 'bank_branch',     label: 'Bank Branch',             required: false, group: 'Employee Info' },
  { key: 'account',         label: 'Bank Account',            required: false, group: 'Employee Info' },
  { key: 'eobi_no',         label: 'EOBI Number',             required: false, group: 'Employee Info' },
  { key: 'month_year',      label: 'Pay Period (Month/Year)', required: false, group: 'Employee Info' },

  // Pay & Allowances
  { key: 'basic_standard',  label: 'Basic Salary (Standard)', required: false, group: 'Pay & Allowances' },
  { key: 'basic_current',   label: 'Basic Salary (Current)',  required: true,  group: 'Pay & Allowances' },
  { key: 'basic_ytd',       label: 'Basic Salary (YTD)',      required: false, group: 'Pay & Allowances' },
  { key: 'hra_standard',    label: 'House Rent (Standard)',   required: false, group: 'Pay & Allowances' },
  { key: 'hra_current',     label: 'House Rent (Current)',    required: false, group: 'Pay & Allowances' },
  { key: 'hra_ytd',         label: 'House Rent (YTD)',        required: false, group: 'Pay & Allowances' },
  { key: 'utility_standard',label: 'Utility (Standard)',      required: false, group: 'Pay & Allowances' },
  { key: 'utility_current', label: 'Utility (Current)',       required: false, group: 'Pay & Allowances' },
  { key: 'utility_ytd',     label: 'Utility (YTD)',           required: false, group: 'Pay & Allowances' },
  { key: 'gross_pay',       label: 'Gross Pay & Allowances',  required: false, group: 'Pay & Allowances' },

  // Deductions
  { key: 'tax_standard',    label: 'Income Tax (Standard)',   required: false, group: 'Deductions' },
  { key: 'tax_current',     label: 'Income Tax (Current)',    required: false, group: 'Deductions' },
  { key: 'tax_ytd',         label: 'Income Tax (YTD)',        required: false, group: 'Deductions' },
  { key: 'eobi_standard',   label: 'EOBI (Standard)',         required: false, group: 'Deductions' },
  { key: 'eobi_current',    label: 'EOBI (Current)',          required: false, group: 'Deductions' },
  { key: 'eobi_ytd',        label: 'EOBI (YTD)',              required: false, group: 'Deductions' },
  { key: 'total_deductions',label: 'Total Deductions',        required: false, group: 'Deductions' },

  // Net Pay
  { key: 'net_pay',         label: 'Net Pay',                 required: true,  group: 'Net Pay' },

  // Loan
  { key: 'loan_balance',    label: 'Loan Balance (Net)',      required: false, group: 'Loan' },
  { key: 'loan_sanctioned', label: 'Loan Sanctioned Amt.',    required: false, group: 'Loan' },
  { key: 'loan_ded',        label: 'Loan Deduction',          required: false, group: 'Loan' },
  { key: 'loan_int',        label: 'Loan Interest',           required: false, group: 'Loan' },
  { key: 'loan_install',    label: 'Loan Installment',        required: false, group: 'Loan' },
  { key: 'loan_remaining',  label: 'Loan Remaining',          required: false, group: 'Loan' },

  // Tax Detail
  { key: 'tax_taxable',     label: 'Tax: Taxable Amount',     required: false, group: 'Income Tax Detail' },
  { key: 'tax_payable',     label: 'Tax: Payable',            required: false, group: 'Income Tax Detail' },
  { key: 'tax_paid_ytd',    label: 'Tax: Paid (YTD)',         required: false, group: 'Income Tax Detail' },
  { key: 'tax_remaining',   label: 'Tax: Remaining',          required: false, group: 'Income Tax Detail' },
];

export const REQUIRED_FIELDS = PAYSLIP_FIELDS.filter(f => f.required).map(f => f.key);

export const FIELD_GROUPS = Array.from(new Set(PAYSLIP_FIELDS.map(f => f.group)));
