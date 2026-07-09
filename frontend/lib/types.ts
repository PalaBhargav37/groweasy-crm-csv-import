export const CRM_FIELDS = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description",
] as const;

export type CrmField = (typeof CRM_FIELDS)[number];

export type CrmRecord = Record<CrmField, string>;

export type SkippedRow = {
  row_index: number;
  reason: string;
};

export type ImportResponse = {
  sourceHeaders: string[];
  totalInputRows: number;
  totalImported: number;
  totalSkipped: number;
  records: CrmRecord[];
  skipped: SkippedRow[];
  batchErrors: { batch: number; rowRange: [number, number]; error: string }[];
  batchSize: number;
};

export type RawCsvPreview = {
  headers: string[];
  rows: Record<string, string>[];
  fileName: string;
  fileSizeBytes: number;
};

export const CRM_FIELD_LABELS: Record<CrmField, string> = {
  created_at: "Created At",
  name: "Name",
  email: "Email",
  country_code: "Country Code",
  mobile_without_country_code: "Mobile",
  company: "Company",
  city: "City",
  state: "State",
  country: "Country",
  lead_owner: "Lead Owner",
  crm_status: "CRM Status",
  crm_note: "CRM Note",
  data_source: "Data Source",
  possession_time: "Possession Time",
  description: "Description",
};
