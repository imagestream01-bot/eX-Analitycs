import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, Brand } from '../types';
import { CalendarX, Send, Loader2 } from 'lucide-react';

export const DoctorScheduleBlock: React.FC<{ user: User }> = ({ user }) => {
  const [brands, setBrands] = useState<Brand[]>([]); const [type, setType] = useState<'DAY'|'PERIOD'>('DAY');
  const [start, setStart] = useState(''); const [end, setEnd] = useState(''); const [selBrands, setSelBrands] = useState<string[]>([]); const [reason, setReason] = useState('');
  
  useEffect(() => { db.getBrands().then(setBrands); }, []);

  const handleSubmit = async (e:any) => {
    e.preventDefault();
    await db.addBlockRequest({ doctorId: user.id, type, startDate: start, endDate: type==='DAY'?start:end, selectedBrands: selBrands, selectedUnits: [], reason });
    window.open(`mailto:felipe.lopes.ext@dasa.com.br?subject=Bloqueio&body=Solicito bloqueio dia ${start}. Motivo: ${reason}`);
    alert('Enviado!');
  };

  return (
    <div className="max-w-2xl mx-auto">
       <h1 className="text-2xl font-bold mb-6">Bloqueio de Agenda</h1>
       <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-4">
          <div className="flex gap-2"><button type="button" onClick={()=>setType('DAY')} className={`flex-1 p-2 border rounded ${type==='DAY'?'bg-cyan-50 border-cyan-500':''}`}>Dia</button><button type="button" onClick={()=>setType('PERIOD')} className={`flex-1 p-2 border rounded ${type==='PERIOD'?'bg-cyan-50 border-cyan-500':''}`}>Período</button></div>
          <input type="date" value={start} onChange={e=>setStart(e.target.value)} className="w-full border p-2 rounded" required/>
          {type==='PERIOD' && <input type="date" value={end} onChange={e=>setEnd(e.target.value)} className="w-full border p-2 rounded" required/>}
          <div className="grid grid-cols-2 gap-2">{brands.map(b=><label key={b.id} className="flex gap-2"><input type="checkbox" checked={selBrands.includes(b.id)} onChange={()=>setSelBrands(p=>p.includes(b.id)?p.filter(x=>x!==b.id):[...p,b.id])}/>{b.name}</label>)}</div>
          <textarea value={reason} onChange={e=>setReason(e.target.value)} className="w-full border p-2 rounded h-24" placeholder="Motivo" required></textarea>
          <button className="w-full bg-red-600 text-white p-3 rounded flex justify-center gap-2"><Send size={18}/> Enviar</button>
       </form>
    </div>
  );
};