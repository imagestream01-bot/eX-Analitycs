import React, { useEffect, useState } from 'react';
import { db } from './services/db';
import { Role, User } from './types';
import { Layout } from './components/Layout';
import { AuthPage } from './pages/Auth';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminSettings } from './pages/AdminSettings';
import { DoctorDashboard } from './pages/DoctorDashboard';
import { DoctorEntry } from './pages/DoctorEntry';
import { DoctorScheduleBlock } from './pages/DoctorScheduleBlock';
import { DoctorScheduleOpen } from './pages/DoctorScheduleOpen';
import { Loader2 } from 'lucide-react';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<string>('auth');

  useEffect(() => {
    const init = async () => {
      const storedUserId = localStorage.getItem('mt_session');
      if (storedUserId) {
        try {
          const user = await db.getUserById(storedUserId);
          if (user) {
            setCurrentUser(user);
            setCurrentPage(user.role === Role.ADMIN ? 'admin-dashboard' : 'doctor-dashboard');
          } else {
            setCurrentPage('auth');
          }
        } catch (e) {
          setCurrentPage('auth');
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const handleLogin = async (userId: string) => {
    const user = await db.getUserById(userId);
    if (user) {
      localStorage.setItem('mt_session', user.id);
      setCurrentUser(user);
      setCurrentPage(user.role === Role.ADMIN ? 'admin-dashboard' : 'doctor-dashboard');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mt_session');
    setCurrentUser(null);
    setCurrentPage('auth');
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-primary">
        <Loader2 size={48} className="animate-spin mb-4" />
        <p className="font-medium">Carregando eX Analytics...</p>
      </div>
    );
  }

  if (currentPage === 'auth') {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <Layout 
      user={currentUser} 
      onLogout={handleLogout} 
      activePage={currentPage}
      onNavigate={handleNavigate}
    >
      {currentUser?.role === Role.ADMIN && (
        <>
          {currentPage === 'admin-dashboard' && <AdminDashboard />}
          {currentPage === 'admin-settings' && <AdminSettings />}
        </>
      )}
      {currentUser?.role === Role.DOCTOR && (
        <>
          {currentPage === 'doctor-dashboard' && <DoctorDashboard user={currentUser} />}
          {currentPage === 'doctor-entry' && <DoctorEntry user={currentUser} onSuccess={() => handleNavigate('doctor-dashboard')} />}
          {currentPage === 'doctor-block' && <DoctorScheduleBlock user={currentUser} />}
          {currentPage === 'doctor-open' && <DoctorScheduleOpen user={currentUser} />}
        </>
      )}
    </Layout>
  );
}

export default App;