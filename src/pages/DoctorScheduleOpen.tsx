import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, Brand } from '../types';
import { CalendarPlus, Send } from 'lucide-react';

export const DoctorScheduleOpen: React.FC<{ user: User }> = ({ user }) => {
  const [brands, setBrands] = useState<Brand[]>([]); const [type, setType] = useState<'EXTRA'|'FIXED'>('EXTRA');
  const [start, setStart] = useState(''); const [selBrands, setSelBrands] = useState<string[]>([]); const [reason, setReason] = useState('');
  
  useEffect(() => { db.getBrands().then(setBrands); }, []);

  const handleSubmit = async (e:any) => {
    e.preventDefault();
    await db.addScheduleOpenRequest({ doctorId: user.id, requestType: type, dateType: 'DAY', startDate: start, endDate: '', selectedBrands: selBrands, selectedUnits: [], reason });
    window.open(`mailto:felipe.lopes.ext@dasa.com.br?subject=Abertura&body=Solicito abertura dia ${start}. Detalhes: ${reason}`);
    alert('Enviado!');
  };

  return (
    <div className="max-w-2xl mx-auto">
       <h1 className="text-2xl font-bold mb-6">Abertura de Agenda</h1>
       <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-4">
          <div className="flex gap-2"><button type="button" onClick={()=>setType('EXTRA')} className={`flex-1 p-2 border rounded ${type==='EXTRA'?'bg-green-50 border-green-500':''}`}>Extra</button><button type="button" onClick={()=>setType('FIXED')} className={`flex-1 p-2 border rounded ${type==='FIXED'?'bg-green-50 border-green-500':''}`}>Fixa</button></div>
          <input type="date" value={start} onChange={e=>setStart(e.target.value)} className="w-full border p-2 rounded" required/>
          <div className="grid grid-cols-2 gap-2">{brands.map(b=><label key={b.id} className="flex gap-2"><input type="checkbox" checked={selBrands.includes(b.id)} onChange={()=>setSelBrands(p=>p.includes(b.id)?p.filter(x=>x!==b.id):[...p,b.id])}/>{b.name}</label>)}</div>
          <textarea value={reason} onChange={e=>setReason(e.target.value)} className="w-full border p-2 rounded h-24" placeholder="Horários e detalhes..." required></textarea>
          <button className="w-full bg-green-600 text-white p-3 rounded flex justify-center gap-2"><Send size={18}/> Enviar</button>
       </form>
    </div>
  );
};