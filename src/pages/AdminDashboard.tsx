import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { db } from '../services/db';
import { DollarSign, Activity, Stethoscope, Filter, XCircle, Calendar, CalendarX, Users, Clock, Loader2 } from 'lucide-react';
import { ExamRecord, ExamType, Brand, Unit, User, Specialty, BlockRequest, AccessLog } from '../types';

const COLORS = ['#0891b2', '#0e7490', '#155e75', '#164e63', '#22d3ee', '#67e8f9'];

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<ExamRecord[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [blockRequests, setBlockRequests] = useState<BlockRequest[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);

  const [filterBrand, setFilterBrand] = useState<string>('all');
  const [filterUnit, setFilterUnit] = useState<string>('all');
  const [filterDoctor, setFilterDoctor] = useState<string>('all');
  const [filterExamType, setFilterExamType] = useState<string>('all');
  const [filterMonth, setFilterMonth] = useState<string>(new Date().getMonth().toString());
  const [filterYear, setFilterYear] = useState<string>(new Date().getFullYear().toString());
  
  const years = Array.from({ length: 2050 - 2023 + 1 }, (_, i) => 2023 + i);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [r, b, u, d, s, e, br, al] = await Promise.all([
        db.getRecords(),
        db.getBrands(),
        db.getUnits(),
        db.getUsers(),
        db.getSpecialties(),
        db.getExamTypes(),
        db.getBlockRequests(),
        db.getAccessLogs()
      ]);
      setRecords(r); setBrands(b); setUnits(u); setDoctors(d.filter(user => user.role === 'DOCTOR'));
      setSpecialties(s); setExamTypes(e); setBlockRequests(br); setAccessLogs(al);
      setLoading(false);
    };
    loadData();
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const recordDate = new Date(r.date + 'T00:00:00');
      const brandMatch = filterBrand === 'all' || r.brandId === filterBrand;
      const unitMatch = filterUnit === 'all' || r.unitId === filterUnit;
      const doctorMatch = filterDoctor === 'all' || r.doctorId === filterDoctor;
      const typeMatch = filterExamType === 'all' || r.examTypeId === filterExamType;
      const monthMatch = filterMonth === 'all' || recordDate.getMonth().toString() === filterMonth;
      const yearMatch = filterYear === 'all' || recordDate.getFullYear().toString() === filterYear;
      return brandMatch && unitMatch && doctorMatch && typeMatch && monthMatch && yearMatch;
    });
  }, [records, filterBrand, filterUnit, filterDoctor, filterExamType, filterMonth, filterYear]);

  const filteredBlocks = useMemo(() => {
     return blockRequests.filter(b => {
       const date = new Date(b.startDate);
       const monthMatch = filterMonth === 'all' || date.getMonth().toString() === filterMonth;
       const yearMatch = filterYear === 'all' || date.getFullYear().toString() === filterYear;
       const doctorMatch = filterDoctor === 'all' || b.doctorId === filterDoctor;
       return monthMatch && yearMatch && doctorMatch;
     });
  }, [blockRequests, filterMonth, filterYear, filterDoctor]);

  const availableUnits = useMemo(() => {
    if (filterBrand === 'all') return units;
    return units.filter(u => u.brandId === filterBrand);
  }, [units, filterBrand]);

  const clearFilters = () => {
    setFilterBrand('all'); setFilterUnit('all'); setFilterDoctor('all');
    setFilterExamType('all'); setFilterMonth('all'); setFilterYear('all');
  };

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 size={48} className="text-primary animate-spin" /></div>;

  const totalExams = filteredRecords.reduce((acc, r) => acc + r.quantity, 0);
  const totalRevenue = filteredRecords.reduce((acc, r) => {
    const examType = examTypes.find(e => e.id === r.examTypeId);
    const val = examType?.companyValue || (examType?.value || 0);
    return acc + (r.quantity * val);
  }, 0);

  const dataByBrand = brands.map(b => {
    if (filterBrand !== 'all' && filterBrand !== b.id) return null;
    const brandRecords = filteredRecords.filter(r => r.brandId === b.id);
    const revenue = brandRecords.reduce((acc, r) => {
      const type = examTypes.find(e => e.id === r.examTypeId);
      return acc + (r.quantity * (type?.companyValue || 0));
    }, 0);
    return { name: b.name, value: revenue };
  }).filter(d => d !== null && d.value > 0);

  const dataBySpecialty = specialties.map(s => {
    const doctorIds = doctors.filter(d => d.specialtyId === s.id).map(d => d.id);
    const count = filteredRecords.filter(r => doctorIds.includes(r.doctorId)).reduce((acc, r) => acc + r.quantity, 0);
    return { name: s.name, value: count };
  }).filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <header className="mb-8"><h1 className="text-3xl font-bold text-gray-800">Dashboard Administrativo</h1></header>
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4 text-gray-700 font-semibold pb-2 border-b border-gray-50">
          <Filter size={18} /> <h2>Filtros Combinados</h2>
          <button onClick={clearFilters} className="ml-auto text-xs text-red-500 bg-red-50 px-2 py-1 rounded"><XCircle size={14} /> Limpar</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select className="w-full p-2 rounded bg-slate-900 text-white" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>{Array.from({ length: 12 }).map((_, i) => <option key={i} value={i}>{new Date(0, i).toLocaleString('pt-BR', { month: 'long' })}</option>)}</select>
          <select className="w-full p-2 rounded bg-slate-900 text-white" value={filterYear} onChange={e => setFilterYear(e.target.value)}>{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
          <select className="w-full p-2 rounded bg-slate-900 text-white" value={filterDoctor} onChange={e => setFilterDoctor(e.target.value)}><option value="all">Todos Médicos</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
          <select className="w-full p-2 rounded bg-slate-900 text-white" value={filterBrand} onChange={e => { setFilterBrand(e.target.value); setFilterUnit('all'); }}><option value="all">Todas Marcas</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          <select className="w-full p-2 rounded bg-slate-900 text-white" value={filterUnit} onChange={e => setFilterUnit(e.target.value)}><option value="all">Todas Unidades</option>{availableUnits.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
          <select className="w-full p-2 rounded bg-slate-900 text-white" value={filterExamType} onChange={e => setFilterExamType(e.target.value)}><option value="all">Todos Exames</option>{examTypes.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KpiCard title="Total de Exames" value={totalExams} icon={<Activity className="text-cyan-500" />} trend="Filtrado" />
        <KpiCard title="Faturamento (Clínica)" value={`R$ ${totalRevenue.toLocaleString('pt-BR')}`} icon={<DollarSign className="text-emerald-500" />} trend="Recebido" />
        <KpiCard title="Médicos Ativos" value={new Set(filteredRecords.map(r => r.doctorId)).size} icon={<Stethoscope className="text-blue-500" />} trend="Produzindo" />
        <KpiCard title="Bloqueios" value={filteredBlocks.length} icon={<CalendarX className="text-red-500" />} trend="Solicitados" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow h-96"><h3 className="font-bold mb-4">Faturamento por Marca</h3><ResponsiveContainer><BarChart data={dataByBrand}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#0891b2"/></BarChart></ResponsiveContainer></div>
        <div className="bg-white p-6 rounded-xl shadow h-96"><h3 className="font-bold mb-4">Volume por Especialidade</h3><ResponsiveContainer><PieChart><Pie data={dataBySpecialty} dataKey="value" cx="50%" cy="50%" outerRadius={100}>{dataBySpecialty.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow"><h3 className="font-bold mb-4">Solicitações de Bloqueio</h3><div className="overflow-auto h-60"><table className="w-full text-sm text-left"><thead><tr><th>Data</th><th>Médico</th><th>Motivo</th></tr></thead><tbody>{filteredBlocks.map(b => <tr key={b.id} className="border-b"><td>{new Date(b.createdAt).toLocaleDateString()}</td><td>{doctors.find(d=>d.id===b.doctorId)?.name}</td><td className="truncate max-w-[100px]">{b.reason}</td></tr>)}</tbody></table></div></div>
        <div className="bg-white p-6 rounded-xl shadow"><h3 className="font-bold mb-4">Últimos Acessos</h3><div className="overflow-auto h-60"><table className="w-full text-sm text-left"><thead><tr><th>Data</th><th>Usuário</th><th>Role</th></tr></thead><tbody>{accessLogs.map(l => <tr key={l.id} className="border-b"><td>{new Date(l.timestamp).toLocaleString()}</td><td>{l.userName}</td><td>{l.role}</td></tr>)}</tbody></table></div></div>
      </div>
    </div>
  );
};
const KpiCard = ({ title, value, icon, trend }: any) => <div className="bg-white p-6 rounded-xl shadow hover:shadow-md"><div className="flex justify-between"><div><p className="text-gray-500 text-sm">{title}</p><h3 className="text-2xl font-bold">{value}</h3></div><div className="p-3 bg-gray-50 rounded">{icon}</div></div><p className="text-xs text-gray-400 mt-4">{trend}</p></div>;