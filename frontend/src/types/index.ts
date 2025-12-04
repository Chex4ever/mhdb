// frontend\src\types\index.ts
export interface Patient {
  id: number;
  first_name?: string;
  last_name: string;
  patronymic?: string;
  birthdate?: string;
  police?: string;
  snils?: string;
  id_smo?: number;
  smo?: SMO;
  created_at?: string;
  updated_at?: string;
}

export interface SMO {
  id: number;
  code: number;
  name: string;
}

export interface MedicalHistory {
  id: number;
  number: number;
  year: number;
  date_in?: string;
  date_out?: string;
  ds?: string;
  history_comment?: string;
  department?: string;
  month?: number;
  trup: boolean;
  scan_conclusion?: string;
  defect_code?: string;
  actualization_date?: string;
  duplicate_check: boolean;
  came_from_morgue_date?: string;
  payment_type?: "oms" | "budget" | "other";
  result?: "died" | "discharged" | "transferred";
  patient?: Patient;
  patient_id?: number;
  id_retention?: number;
  id_ksg?: number;
  last_movement?: number;
  movements?: MedicalHistoryMovement[];
}

export interface MedicalHistoryMovement {
  id: number;
  id_medhistory: number;
  date: string;
  comment?: string;
  subject: string;
  change_at: string;
  previous_movement?: number;
  location_type?: "archive" | "department" | "smo" | "morgue" | "other_org";
}

export interface MedicalHistoryCreate {
  number: number;
  year: number;
  date_in?: string;
  date_out?: string;
  ds?: string;
  history_comment?: string;
  department?: string;
  month?: number;
  trup?: boolean;
  scan_conclusion?: string;
  defect_code?: string;
  payment_type?: "oms" | "budget" | "other";
  result?: "died" | "discharged" | "transferred";
  patient_id?: number;
}

export interface MedicalHistoryUpdate extends Partial<MedicalHistoryCreate> {}

export interface MedicalHistorySearchParams {
  search?: string;
  year?: number;
  department?: string;
  patient_id?: number;
  trup?: boolean;
  payment_type?: string;
  result?: string;
  page?: number;
  size?: number;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}

export interface PatientCreate {
  first_name?: string;
  last_name: string;
  patronymic?: string;
  birthdate?: string;
  police?: string;
  snils?: string;
  id_smo?: number;
}

export interface PatientUpdate extends Partial<PatientCreate> {}

export interface Retention {
  id: number;
  comment?: string;
  id_mek?: number;
  status?: "withheld" | "disputed" | "challenge";
}

export interface RequestForSelection {
  id: number;
  comment?: string;
  date_receipt: string;
  date_to_send: string;
  id_smo?: number;
}
