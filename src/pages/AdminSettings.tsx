import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Plus, Trash2, AlertCircle, Check, X, Users, Lock, Unlock, Loader2, Database, RefreshCw } from 'lucide-react';
import { Brand, ExamType, Specialty, Unit, PricingCategory, User, Role } from '../types';

export const AdminSettings: React.FC = () => {
  const [tab, setTab] = useState<'specialty' | 'brand' | 'unit' | 'exam' | 'users'>('specialty');
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => { setSyncing(true); await db.syncFixedValues(); setSyncing(false); alert('Sincronizado!'); };
  const handleReset = async () => { if(confirm('Apagar tudo?')) db.resetDatabase(); };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center"><h1 className="text-3xl font-bold">Configurações</h1><div className="flex gap-2"><button onClick={handleSync} className="bg-blue-50 text-blue-500 px-3 py-1 rounded text-xs flex items-center gap-1"><Database size={12}/>{syncing?'...':'Sincronizar'}</button><button onClick={handleReset} className="text-red-400 text-xs flex items-center gap-1"><RefreshCw size={12}/>Reset</button></div></div>
      <div className="flex flex-wrap gap-2 border-b pb-1">
        {['specialty','brand','unit','exam','users'].map((t: any) => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-t-lg capitalize ${tab===t?'bg-primary text-white':'text-gray-500'}`}>{t}</button>)}
      </div>
      <div className="bg-white p-6 rounded-xl shadow border-gray-100 min-h-[400px]">
        {tab === 'specialty' && <SpecialtyManager />}
        {tab === 'brand' && <BrandManager />}
        {tab === 'unit' && <UnitManager />}
        {tab === 'exam' && <ExamManager />}
        {tab === 'users' && <UserManager />}
      </div>
    </div>
  );
};

const UserManager: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  useEffect(() => { db.getUsers().then(u => setUsers(u.filter(x => x.role === Role.DOCTOR))); }, []);
  return <div><h2 className="font-bold mb-4">Gestão de Médicos</h2>{users.map(u => <div key={u.id} className="flex justify-between p-2 border-b"><span>{u.name} ({u.username})</span><button onClick={async () => { await db.toggleUserStatus(u.id, !!u.isActive); setUsers((await db.getUsers()).filter(x=>x.role===Role.DOCTOR)); }} className={`px-2 py-1 rounded text-xs font-bold ${u.isActive?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>{u.isActive?'ATIVO':'BLOQUEADO'}</button></div>)}</div>;
};

const SpecialtyManager = () => <GenericManager get={db.getSpecialties} add={db.addSpecialty} del={db.deleteSpecialty} title="Especialidades" />;
const BrandManager = () => <GenericManager get={db.getBrands} add={db.addBrand} del={db.deleteBrand} title="Marcas" />;

const UnitManager: React.FC = () => {
  const [list, setList] = useState<Unit[]>([]); const [brands, setBrands] = useState<Brand[]>([]); const [name, setName] = useState(''); const [brandId, setBrandId] = useState('');
  useEffect(() => { db.getUnits().then(setList); db.getBrands().then(setBrands); }, []);
  const add = async (e:any) => { e.preventDefault(); await db.addUnit(name, brandId); setName(''); setList(await db.getUnits()); };
  const del = async (id:string) => { await db.deleteUnit(id); setList(await db.getUnits()); };
  return <div><h2 className="font-bold mb-4">Unidades</h2><form onSubmit={add} className="flex gap-2 mb-4"><select value={brandId} onChange={e=>setBrandId(e.target.value)} className="border p-2 rounded bg-slate-900 text-white"><option value="">Marca...</option>{brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select><input value={name} onChange={e=>setName(e.target.value)} placeholder="Nome" className="border p-2 rounded flex-1"/><button className="bg-green-600 text-white px-4 rounded"><Plus/></button></form>{list.map(i=><div key={i.id} className="flex justify-between p-2 border-b"><span>{i.name}</span><button onClick={()=>del(i.id)}><Trash2 size={16}/></button></div>)}</div>;
};

const ExamManager: React.FC = () => {
  const [list, setList] = useState<ExamType[]>([]); const [name, setName] = useState(''); const [compVal, setCompVal] = useState(''); const [fixVal, setFixVal] = useState('');
  useEffect(() => { db.getExamTypes().then(setList); }, []);
  const infer = (n:string) => { const u = n.toUpperCase(); if(u.includes('USG')||u.includes('ULTRA')) return u.includes('MAMA')?PricingCategory.USG_MAMAS:PricingCategory.ULTRASSONOGRAFIA_GERAL; if(u.includes('ECO')) return PricingCategory.ECOCARDIOGRAMA; if(u.includes('DOPPLER')) return PricingCategory.USG_DOPPLER; return PricingCategory.DEFAULT; }
  const add = async (e:any) => { e.preventDefault(); const cat = infer(name); await db.addExamType(name, cat===PricingCategory.DEFAULT?Number(fixVal):0, Number(compVal), cat); setName(''); setList(await db.getExamTypes()); };
  const del = async (id:string) => { await db.deleteExamType(id); setList(await db.getExamTypes()); };
  return <div><h2 className="font-bold mb-4">Exames</h2><form onSubmit={add} className="grid gap-2 mb-4 bg-gray-50 p-4 rounded"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Nome" className="border p-2 rounded"/><input type="number" value={compVal} onChange={e=>setCompVal(e.target.value)} placeholder="Valor Clínica" className="border p-2 rounded"/><button className="bg-green-600 text-white p-2 rounded">Salvar</button></form>{list.map(i=><div key={i.id} className="flex justify-between p-2 border-b"><span>{i.name}</span><button onClick={()=>del(i.id)}><Trash2 size={16}/></button></div>)}</div>;
};

const GenericManager = ({get, add, del, title}:any) => {
  const [list, setList] = useState<any[]>([]); const [name, setName] = useState('');
  useEffect(() => { get().then(setList); }, []);
  return <div><h2 className="font-bold mb-4">{title}</h2><form onSubmit={async e=>{e.preventDefault(); await add(name); setName(''); setList(await get());}} className="flex gap-2 mb-4"><input value={name} onChange={e=>setName(e.target.value)} className="border p-2 rounded flex-1"/><button className="bg-green-600 text-white px-4 rounded"><Plus/></button></form>{list.map(i=><div key={i.id} className="flex justify-between p-2 border-b"><span>{i.name}</span><button onClick={async ()=>{await del(i.id); setList(await get());}}><Trash2 size={16}/></button></div>)}</div>;
};