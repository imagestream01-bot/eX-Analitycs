import React, { useMemo, useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, ExamRecord, ExamType, Brand, Unit } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Target, Edit2, Check, Trophy, CalendarX, DollarSign, Loader2 } from 'lucide-react';
import { calculateMonthlyRevenue } from '../services/pricing';

export const DoctorDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<ExamRecord[]>([]);
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [goal, setGoal] = useState(0); const [editGoal, setEditGoal] = useState(false); const [newGoal, setNewGoal] = useState('');
  
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    db.getRecords().then(r => setRecords(r.filter(x => x.doctorId === user.id)));
    db.getExamTypes().then(setExamTypes);
    setLoading(false);
  }, [user.id]);

  useEffect(() => { db.getGoal(user.id, month, year).then(g => { setGoal(g); setNewGoal(g.toString()); }); }, [month, year]);

  const monthlyRecords = useMemo(() => records.filter(r => { const d = new Date(r.date + 'T00:00:00'); return d.getMonth() === month && d.getFullYear() === year; }), [records, month, year]);
  const revenueData = useMemo(() => calculateMonthlyRevenue(monthlyRecords, examTypes), [monthlyRecords, examTypes]);
  const totalQty = monthlyRecords.reduce((acc, r) => acc + r.quantity, 0);
  
  const historyData = useMemo(() => {
     return Array.from({length: 6}, (_, i) => {
        const d = new Date(); d.setMonth(d.getMonth() - (5-i));
        const m = d.getMonth(); const y = d.getFullYear();
        const recs = records.filter(r => { const rd = new Date(r.date + 'T00:00:00'); return rd.getMonth() === m && rd.getFullYear() === y; });
        return { name: `${m+1}/${y}`, revenue: calculateMonthlyRevenue(recs, examTypes).totalRevenue };
     });
  }, [records, examTypes]);

  if (loading) return <Loader2 className="animate-spin mx-auto mt-10"/>;

  return (
    <div className="space-y-6">
       <h1 className="text-3xl font-bold">Olá, {user.name}</h1>
       <div className="grid grid-cols-3 gap-4">
          <select value={month} onChange={e=>setMonth(Number(e.target.value))} className="p-2 bg-cyan-800 text-white rounded">{Array.from({length:12}).map((_,i)=><option key={i} value={i}>{i+1}</option>)}</select>
          <select value={year} onChange={e=>setYear(Number(e.target.value))} className="p-2 bg-cyan-800 text-white rounded">{[2023,2024,2025,2026].map(y=><option key={y} value={y}>{y}</option>)}</select>
       </div>
       <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-cyan-700 text-white p-6 rounded-xl shadow">
             <h3>Faturamento Estimado</h3><p className="text-4xl font-bold">R$ {revenueData.totalRevenue.toFixed(2)}</p>
             <p className="mt-4">Exames: {totalQty}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow relative">
             <h3>Meta</h3>
             {editGoal ? <div className="flex gap-2"><input value={newGoal} onChange={e=>setNewGoal(e.target.value)} className="border p-1 w-20"/><button onClick={()=>{db.setGoal(user.id, month, year, Number(newGoal)); setGoal(Number(newGoal)); setEditGoal(false);}}><Check/></button></div> : <div className="flex gap-2"><span className="text-3xl font-bold">{goal}</span><button onClick={()=>setEditGoal(true)}><Edit2 size={16}/></button></div>}
             <div className="w-full bg-gray-200 h-2 mt-2 rounded"><div className="bg-orange-500 h-2 rounded" style={{width: `${Math.min((totalQty/goal)*100, 100)}%`}}></div></div>
          </div>
       </div>
       <div className="bg-white p-6 rounded-xl shadow h-64">
          <h3>Histórico</h3>
          <ResponsiveContainer><BarChart data={historyData}><XAxis dataKey="name"/><Tooltip/><Bar dataKey="revenue" fill="#0891b2"/></BarChart></ResponsiveContainer>
       </div>
    </div>
  );
};