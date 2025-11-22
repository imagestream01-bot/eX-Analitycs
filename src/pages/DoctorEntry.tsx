import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, TimeModifier, Brand, Unit, ExamType } from '../types';
import { Save, Loader2 } from 'lucide-react';

export const DoctorEntry: React.FC<{ user: User, onSuccess?: () => void }> = ({ user, onSuccess }) => {
  const [brands, setBrands] = useState<Brand[]>([]); const [units, setUnits] = useState<Unit[]>([]); const [exams, setExams] = useState<ExamType[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); const [brandId, setBrandId] = useState(''); const [unitId, setUnitId] = useState(''); const [examId, setExamId] = useState(''); const [qty, setQty] = useState(1); const [time, setTime] = useState(TimeModifier.ROUTINE);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);

  useEffect(() => { Promise.all([db.getBrands(), db.getUnits(), db.getExamTypes()]).then(([b, u, e]) => { setBrands(b); setUnits(u); setExams(e); setLoading(false); }); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    await db.addRecord({ doctorId: user.id, date, brandId, unitId, examTypeId: examId, quantity: qty, timeModifier: time });
    setSaving(false); if (onSuccess) onSuccess();
  };

  if (loading) return <Loader2 className="animate-spin mx-auto"/>;

  return (
    <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow">
       <h1 className="text-2xl font-bold mb-6">Lançar Exames</h1>
       <form onSubmit={handleSubmit} className="space-y-4">
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="w-full border p-3 rounded" required/>
          <select value={brandId} onChange={e=>setBrandId(e.target.value)} className="w-full border p-3 rounded bg-slate-900 text-white" required><option value="">Marca...</option>{brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>
          <select value={unitId} onChange={e=>setUnitId(e.target.value)} className="w-full border p-3 rounded bg-slate-900 text-white" required disabled={!brandId}><option value="">Unidade...</option>{units.filter(u=>u.brandId===brandId).map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select>
          <select value={examId} onChange={e=>setExamId(e.target.value)} className="w-full border p-3 rounded bg-slate-900 text-white" required><option value="">Exame...</option>{exams.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select>
          <select value={time} onChange={e=>setTime(e.target.value as any)} className="w-full border p-3 rounded bg-slate-900 text-white"><option value="ROUTINE">Rotina</option><option value="NIGHT">Noturno</option><option value="WEEKEND_HOLIDAY">Fim de Semana/Feriado</option></select>
          <input type="number" value={qty} onChange={e=>setQty(Number(e.target.value))} min="1" className="w-full border p-3 rounded" required/>
          <button disabled={saving} className="w-full bg-primary text-white p-4 rounded font-bold flex justify-center gap-2">{saving?<Loader2 className="animate-spin"/>:<Save/>} Salvar</button>
       </form>
    </div>
  );
};