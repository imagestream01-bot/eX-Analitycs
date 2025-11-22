export enum Role {
  ADMIN = 'ADMIN',
  DOCTOR = 'DOCTOR'
}

export enum PricingCategory {
  DEFAULT = 'DEFAULT',
  ULTRASSONOGRAFIA_GERAL = 'ULTRASSONOGRAFIA_GERAL',
  USG_MAMAS = 'USG_MAMAS',
  USG_DOPPLER = 'USG_DOPPLER',
  ECOCARDIOGRAMA = 'ECOCARDIOGRAMA',
  CAROTIDAS = 'CAROTIDAS',
  DOPPLER_MEMBROS = 'DOPPLER_MEMBROS'
}

export enum TimeModifier {
  ROUTINE = 'ROUTINE',
  NIGHT = 'NIGHT',
  WEEKEND_HOLIDAY = 'WEEKEND_HOLIDAY'
}

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: Role;
  phone?: string;
  crm?: string;
  specialtyId?: string;
  createdAt: number;
  isActive?: boolean;
}

export interface AccessLog {
  id: string;
  userId: string;
  userName: string;
  role: Role;
  timestamp: number;
}

export interface Specialty { id: string; name: string; }
export interface Brand { id: string; name: string; }
export interface Unit { id: string; brandId: string; name: string; }

export interface ExamType {
  id: string;
  name: string;
  value: number;
  companyValue: number;
  pricingCategory: PricingCategory;
}

export interface ExamRecord {
  id: string;
  doctorId: string;
  date: string;
  brandId: string;
  unitId: string;
  examTypeId: string;
  quantity: number;
  timeModifier: TimeModifier;
  createdAt: number;
}

export interface Goal {
  id: string;
  doctorId: string;
  month: number;
  year: number;
  target: number;
}

export interface BlockRequest {
  id: string;
  doctorId: string;
  type: 'DAY' | 'PERIOD';
  startDate: string;
  endDate: string;
  selectedBrands: string[];
  selectedUnits: string[];
  reason: string;
  createdAt: number;
}

export interface ScheduleOpenRequest {
  id: string;
  doctorId: string;
  requestType: 'EXTRA' | 'FIXED';
  dateType: 'DAY' | 'PERIOD';
  startDate: string;
  endDate: string;
  selectedBrands: string[];
  selectedUnits: string[];
  reason: string;
  createdAt: number;
}