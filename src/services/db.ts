import { supabase } from './supabase';
import { Brand, ExamRecord, ExamType, Role, Specialty, Unit, User, Goal, BlockRequest, ScheduleOpenRequest, PricingCategory, TimeModifier, AccessLog } from '../types';

const mapUser = (u: any): User => ({
  id: u.id,
  name: u.name,
  username: u.username,
  password: u.password,
  role: u.role as Role,
  phone: u.phone,
  crm: u.crm,
  specialtyId: u.specialty_id,
  createdAt: u.created_at,
  isActive: u.is_active
});

const mapExamType = (e: any): ExamType => ({
  id: e.id,
  name: e.name,
  value: Number(e.value),
  companyValue: Number(e.company_value),
  pricingCategory: e.pricing_category as PricingCategory
});

const mapRecord = (r: any): ExamRecord => ({
  id: r.id,
  doctorId: r.doctor_id,
  date: r.date,
  brandId: r.brand_id,
  unitId: r.unit_id,
  examTypeId: r.exam_type_id,
  quantity: r.quantity,
  timeModifier: r.time_modifier as TimeModifier,
  createdAt: r.created_at
});

const mapBlockRequest = (b: any): BlockRequest => ({
  id: b.id,
  doctorId: b.doctor_id,
  type: b.type,
  startDate: b.start_date,
  endDate: b.end_date,
  selectedBrands: b.selected_brands,
  selectedUnits: b.selected_units,
  reason: b.reason,
  createdAt: b.created_at
});

const mapScheduleOpenRequest = (r: any): ScheduleOpenRequest => ({
  id: r.id,
  doctorId: r.doctor_id,
  requestType: r.request_type,
  dateType: r.date_type,
  startDate: r.start_date,
  endDate: r.end_date,
  selectedBrands: r.selected_brands,
  selectedUnits: r.selected_units,
  reason: r.reason,
  createdAt: r.created_at
});

const mapUnit = (u: any): Unit => ({
  id: u.id,
  name: u.name,
  brandId: u.brand_id
});

export const db = {
  resetDatabase: async () => {
     await supabase.from('records').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     await supabase.from('goals').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     await supabase.from('block_requests').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     await supabase.from('schedule_open_requests').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     await supabase.from('access_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     
     await supabase.from('units').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     await supabase.from('brands').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     await supabase.from('exam_types').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     await supabase.from('specialties').delete().neq('id', '00000000-0000-0000-0000-000000000000');
     
     await supabase.from('users').delete().eq('role', 'DOCTOR');

     window.location.reload();
  },

  syncFixedValues: async () => {
    const updates = [
      { term: 'Mamografia Bronstein', val: 26.00 },
      { term: 'Mamografia Ultrimagem', val: 10.00 },
      { term: 'Mamografia Laudon', val: 7.00 },
      { term: 'Desnitometria', val: 10.00 },
      { term: 'Raios X Ultrimagem', val: 7.00 },
      { term: 'Raios X UPA', val: 5.00 },
      { term: 'Raios X IMAS', val: 5.00 },
      { term: 'Raios X Inovarad', val: 5.00 },
      { term: 'Raios X Laudon', val: 3.00 }
    ];

    for (const update of updates) {
       await supabase.from('exam_types')
         .update({ value: update.val })
         .ilike('name', `%${update.term}%`);
    }
  },

  getUsers: async (): Promise<User[]> => {
    const { data, error } = await supabase.from('users').select('*');
    if (error) throw error;
    return data.map(mapUser);
  },
  
  getUserById: async (id: string): Promise<User | null> => {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
    if (error) return null;
    return mapUser(data);
  },

  addUser: async (user: Partial<User>) => {
    const { data: existing } = await supabase.from('users').select('id').eq('username', user.username).single();
    if (existing) throw new Error("Usuário já existe");

    const { data, error } = await supabase.from('users').insert([{
      name: user.name,
      username: user.username,
      password: user.password,
      role: user.role,
      phone: user.phone,
      crm: user.crm,
      specialty_id: user.specialtyId,
      is_active: user.isActive ?? true
    }]).select().single();
    
    if (error) throw error;
    return mapUser(data);
  },

  toggleUserStatus: async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase.from('users').update({ is_active: !currentStatus }).eq('id', userId);
    if (error) throw error;
  },
  
  getAccessLogs: async (): Promise<AccessLog[]> => {
    const { data, error } = await supabase.from('access_logs').select('*').order('timestamp', { ascending: false }).limit(100);
    if (error) return [];
    return data.map(l => ({
      id: l.id,
      userId: l.user_id,
      userName: l.user_name,
      role: l.role as Role,
      timestamp: l.timestamp
    }));
  },

  logAccess: async (userId: string, userName: string, role: Role) => {
    await supabase.from('access_logs').insert([{
      user_id: userId,
      user_name: userName,
      role: role
    }]);
  },
  
  getSpecialties: async (): Promise<Specialty[]> => {
    const { data, error } = await supabase.from('specialties').select('*');
    if (error) return [];
    return data;
  },
  addSpecialty: async (name: string) => {
    await supabase.from('specialties').insert([{ name }]);
  },
  deleteSpecialty: async (id: string) => {
    await supabase.from('specialties').delete().eq('id', id);
  },

  getBrands: async (): Promise<Brand[]> => {
    const { data, error } = await supabase.from('brands').select('*');
    if (error) return [];
    return data;
  },
  addBrand: async (name: string) => {
    await supabase.from('brands').insert([{ name }]);
  },
  deleteBrand: async (id: string) => {
    await supabase.from('brands').delete().eq('id', id);
  },

  getUnits: async (): Promise<Unit[]> => {
    const { data, error } = await supabase.from('units').select('*');
    if (error) return [];
    return data.map(mapUnit);
  },
  addUnit: async (name: string, brandId: string) => {
    await supabase.from('units').insert([{ name, brand_id: brandId }]);
  },
  deleteUnit: async (id: string) => {
    await supabase.from('units').delete().eq('id', id);
  },

  getExamTypes: async (): Promise<ExamType[]> => {
    const { data, error } = await supabase.from('exam_types').select('*');
    if (error) return [];
    return data.map(mapExamType);
  },
  addExamType: async (name: string, value: number, companyValue: number, pricingCategory: PricingCategory) => {
    await supabase.from('exam_types').insert([{
      name,
      value,
      company_value: companyValue,
      pricing_category: pricingCategory
    }]);
  },
  deleteExamType: async (id: string) => {
    await supabase.from('exam_types').delete().eq('id', id);
  },

  getRecords: async (): Promise<ExamRecord[]> => {
    const { data, error } = await supabase.from('records').select('*');
    if (error) return [];
    return data.map(mapRecord);
  },
  addRecord: async (record: Omit<ExamRecord, 'id' | 'createdAt'>) => {
    await supabase.from('records').insert([{
      doctor_id: record.doctorId,
      date: record.date,
      brand_id: record.brandId,
      unit_id: record.unitId,
      exam_type_id: record.examTypeId,
      quantity: record.quantity,
      time_modifier: record.timeModifier
    }]);
  },

  getGoal: async (doctorId: string, month: number, year: number): Promise<number> => {
    const { data } = await supabase.from('goals').select('target')
      .eq('doctor_id', doctorId)
      .eq('month', month)
      .eq('year', year)
      .single();
    return data ? data.target : 0;
  },
  setGoal: async (doctorId: string, month: number, year: number, target: number) => {
    const { data: existing } = await supabase.from('goals').select('id')
      .eq('doctor_id', doctorId)
      .eq('month', month)
      .eq('year', year)
      .single();

    if (existing) {
      await supabase.from('goals').update({ target }).eq('id', existing.id);
    } else {
      await supabase.from('goals').insert([{
        doctor_id: doctorId,
        month,
        year,
        target
      }]);
    }
  },

  getBlockRequests: async (): Promise<BlockRequest[]> => {
    const { data, error } = await supabase.from('block_requests').select('*');
    if (error) return [];
    return data.map(mapBlockRequest);
  },
  addBlockRequest: async (request: Omit<BlockRequest, 'id' | 'createdAt'>) => {
    await supabase.from('block_requests').insert([{
      doctor_id: request.doctorId,
      type: request.type,
      start_date: request.startDate,
      end_date: request.endDate,
      selected_brands: request.selectedBrands,
      selected_units: request.selectedUnits,
      reason: request.reason
    }]);
  },

  getScheduleOpenRequests: async (): Promise<ScheduleOpenRequest[]> => {
    const { data, error } = await supabase.from('schedule_open_requests').select('*');
    if (error) return [];
    return data.map(mapScheduleOpenRequest);
  },
  addScheduleOpenRequest: async (request: Omit<ScheduleOpenRequest, 'id' | 'createdAt'>) => {
    await supabase.from('schedule_open_requests').insert([{
      doctor_id: request.doctorId,
      request_type: request.requestType,
      date_type: request.dateType,
      start_date: request.startDate,
      end_date: request.endDate,
      selected_brands: request.selectedBrands,
      selected_units: request.selectedUnits,
      reason: request.reason
    }]);
  }
};