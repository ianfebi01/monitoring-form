export interface MaterialUsageRecord {
  id: string;
  outage_number: string;
  address: string;
  post: string;
  officer?: string;
  officer_1?: string;
  officer_2?: string | null;
  usage_date: string;
  customer_id: string;
  customer_name?: string | null;
  material_used: string;
  quantity: number;
  lg_number: string;
  created_at: string;
}
