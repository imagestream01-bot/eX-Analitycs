import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Role, Specialty } from '../types';
import { UserPlus, LogIn, Shield, Stethoscope, AlertCircle, Loader2 } from 'lucide-react';
import { Logo } from '../components/Logo';

interface AuthProps {
  onLogin: (userId: string) => void;
}

export const AuthPage: React.FC<AuthProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [role, setRole] = useState<Role>(Role.DOCTOR);
  const [loading, setLoading] = useState(false);
  
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [crm, setCrm] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [error, setError] = useState('');
  const [specialties, setSpecialties] = useState<Specialty[]>([]);

  useEffect(() => {
    const loadSpecs = async () => {
      const data = await db.getSpecialties();
      setSpecialties(data);
    };
    loadSpecs();
  }, [isRegistering]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const users = await db.getUsers();
      const user = users.find(u => u.username === username);

      if (user && user.password === password) {
        if (user.role !== role) {
          setError(`Este usuário não tem permissão de ${role === Role.ADMIN ? 'Administrador' : 'Médico'}`);
          setLoading(false);
          return;
        }
        
        if (user.isActive === false) {
          setError('Seu acesso foi bloqueado. Entre em contato com a administração.');
          setLoading(false);
          return;
        }

        await db.logAccess(user.id, user.name, user.role);
        onLogin(user.id);
      } else {
        setError('Usuário ou senha incorretos.');
        setLoading(false);
      }
    } catch (err) {
      setError('Erro de conexão.');
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!specialtyId) {
      setError('Por favor, selecione uma especialidade.');
      setLoading(false);
      return;
    }

    try {
      const newUser = await db.addUser({
        name,
        username,
        password,
        role: Role.DOCTOR,
        phone,
        crm,
        specialtyId,
        isActive: true
      });
      
      await db.logAccess(newUser.id, newUser.name, newUser.role);
      onLogin(newUser.id);
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-cyan-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-white p-8 text-center border-b border-gray-100 flex flex-col items-center">
          <Logo className="h-20 w-auto mb-4" variant="dark" />
          <p className="text-gray-400 text-sm tracking-wide">Plataforma de Inteligência Médica</p>
        </div>

        {!isRegistering && (
          <div className="flex border-b border-gray-100">
            <button onClick={() => setRole(Role.DOCTOR)} className={`flex-1 p-4 font-medium flex items-center justify-center gap-2 transition-all ${role === Role.DOCTOR ? 'text-primary border-b-2 border-primary bg-cyan-50/50' : 'text-gray-400 hover:text-gray-600'}`}>
              <Stethoscope size={20} /> Médico
            </button>
            <button onClick={() => setRole(Role.ADMIN)} className={`flex-1 p-4 font-medium flex items-center justify-center gap-2 transition-all ${role === Role.ADMIN ? 'text-primary border-b-2 border-primary bg-cyan-50/50' : 'text-gray-400 hover:text-gray-600'}`}>
              <Shield size={20} /> Admin
            </button>
          </div>
        )}

        <div className="p-8">
          {isRegistering ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Cadastro de Médico</h2>
              <input required placeholder="Nome Completo" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              <input required placeholder="Usuário/Login" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              <input required type="password" placeholder="Senha" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              <input required placeholder="Telefone" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              <input required placeholder="CRM" value={crm} onChange={e => setCrm(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              
              <select required value={specialtyId} onChange={e => setSpecialtyId(e.target.value)} className="w-full p-3 border border-cyan-600 rounded-lg bg-secondary text-white font-semibold focus:ring-2 focus:ring-cyan-400 outline-none shadow-md">
                <option value="" className="text-gray-500 bg-white">Selecione sua Especialidade...</option>
                {specialties.map(s => <option key={s.id} value={s.id} className="text-gray-800 bg-white">{s.name}</option>)}
              </select>

              {error && <p className="text-red-500 text-sm bg-red-50 p-2 rounded text-center">{error}</p>}

              <button type="submit" disabled={loading} className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2 mt-2">
                {loading ? <Loader2 className="animate-spin"/> : <UserPlus size={20} />}
                {loading ? 'Criando...' : 'Criar Conta'}
              </button>
              <button type="button" onClick={() => setIsRegistering(false)} className="w-full text-gray-500 text-sm hover:text-primary mt-2 text-center py-2">Já possui conta? Entrar</button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">Acesso {role === Role.ADMIN ? 'Administrativo' : 'do Médico'}</h2>
              <input required placeholder="Usuário / Login" type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              <input required placeholder="Senha" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</p>}
              <button type="submit" disabled={loading} className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2 mt-2">
                 {loading ? <Loader2 className="animate-spin"/> : <LogIn size={20} />}
                 {loading ? 'Entrando...' : 'Acessar Sistema'}
              </button>
              {role === Role.DOCTOR && (
                <div className="text-center pt-6 border-t border-gray-100 mt-4">
                  <button type="button" onClick={() => setIsRegistering(true)} className="text-primary font-bold hover:underline">Cadastrar-se agora</button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};