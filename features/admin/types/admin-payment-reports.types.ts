
export interface AdminPaymentReport {
  total: number;
  success: number;
  failed: number;
  pending: number;
  refunded: number;
  totalRevenueInPaise: number;
}

export interface AdminPaymentReportResponse {
  success: boolean;
  report: AdminPaymentReport;
  message?: string;
}

export interface AdminPaymentReportFilters {
  from: string;
  to: string;
}
