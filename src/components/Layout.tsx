import React from 'react';
import { LogOut, User as UserIcon, LayoutDashboard, Settings, PlusCircle, CalendarX, CalendarPlus } from 'lucide-react';
import { User, Role } from '../types';
import { Logo } from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  activePage?: string;
  onNavigate?: (page: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, activePage, onNavigate }) => {
  if (!user) return <div className="min-h-screen bg-surface flex items-center justify-center">{children}</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      <aside className="bg-white w-full md:w-72 flex-shrink-0 transition-all duration-300 flex flex-col border-r border-gray-200 shadow-sm z-10">
        <div className="h-28 flex items-center justify-center p-6 border-b border-gray-100">
          <Logo className="h-16 w-auto" variant="dark" />
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-2">
          {user.role === Role.ADMIN && (
            <>
              <NavItem 
                icon={<LayoutDashboard size={20} />} 
                label="Dashboard Geral" 
                active={activePage === 'admin-dashboard'}
                onClick={() => onNavigate?.('admin-dashboard')} 
              />
              <NavItem 
                icon={<Settings size={20} />} 
                label="Configurações" 
                active={activePage === 'admin-settings'}
                onClick={() => onNavigate?.('admin-settings')} 
              />
            </>
          )}

          {user.role === Role.DOCTOR && (
            <>
              <NavItem 
                icon={<PlusCircle size={20} />} 
                label="Lançar Exames" 
                active={activePage === 'doctor-entry'}
                onClick={() => onNavigate?.('doctor-entry')} 
              />
              <NavItem 
                icon={<LayoutDashboard size={20} />} 
                label="Meu Painel" 
                active={activePage === 'doctor-dashboard'}
                onClick={() => onNavigate?.('doctor-dashboard')} 
              />
              <NavItem 
                icon={<CalendarX size={20} />} 
                label="Bloqueio de Agenda" 
                active={activePage === 'doctor-block'}
                onClick={() => onNavigate?.('doctor-block')} 
              />
              <NavItem 
                icon={<CalendarPlus size={20} />} 
                label="Abertura de Agenda" 
                active={activePage === 'doctor-open'}
                onClick={() => onNavigate?.('doctor-open')} 
              />
            </>
          )}
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm text-primary">
              <UserIcon size={20} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-800 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user.role === Role.ADMIN ? 'Administrador' : 'Médico'}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-2 text-gray-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-md transition-colors text-sm font-medium"
          >
            <LogOut size={16} />
            Sair do Sistema
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto h-screen bg-slate-50/50">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-cyan-50 text-primary border-r-4 border-primary font-semibold' 
        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    {icon}
    <span className="">{label}</span>
  </button>
);