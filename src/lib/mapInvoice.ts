import type { BusinessSettings, Invoice } from "../types";

export interface DbBusinessSettingsRow {
  legal_name: string;
  trade_name: string;
  nif: string;
  fiscal_address: string;
  fiscal_city: string;
  fiscal_zip: string;
  fiscal_country: string;
  email: string;
  phone: string;
  vat_rate: number | string;
  invoice_series: string;
  is_test_data: boolean;
}

export function mapBusinessSettings(row: DbBusinessSettingsRow): BusinessSettings {
  return {
    legalName: row.legal_name,
    tradeName: row.trade_name,
    nif: row.nif,
    fiscalAddress: row.fiscal_address,
    fiscalCity: row.fiscal_city,
    fiscalZip: row.fiscal_zip,
    fiscalCountry: row.fiscal_country,
    email: row.email,
    phone: row.phone,
    vatRate: Number(row.vat_rate),
    invoiceSeries: row.invoice_series,
    isTestData: row.is_test_data,
  };
}

export interface DbInvoiceRow {
  id: string;
  order_id: string;
  invoice_number: string;
  sequence_number: number;
  issued_at: string;
  customer_name: string | null;
  customer_nif: string | null;
  base_amount: number | string;
  vat_rate: number | string;
  vat_amount: number | string;
  total_amount: number | string;
  previous_hash: string | null;
  hash: string;
  is_test: boolean;
  void: boolean;
}

export function mapInvoice(row: DbInvoiceRow): Invoice {
  return {
    id: row.id,
    orderId: row.order_id,
    invoiceNumber: row.invoice_number,
    sequenceNumber: row.sequence_number,
    issuedAt: row.issued_at,
    customerName: row.customer_name,
    customerNif: row.customer_nif,
    baseAmount: Number(row.base_amount),
    vatRate: Number(row.vat_rate),
    vatAmount: Number(row.vat_amount),
    totalAmount: Number(row.total_amount),
    previousHash: row.previous_hash,
    hash: row.hash,
    isTest: row.is_test,
    void: row.void,
  };
}
