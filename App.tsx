import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { AdminUsers } from './pages/AdminUsers';
import { Layout } from './components/Layout';
import { UserRole } from './types';

// Simple Router Component since we can't use React Router DOM in some environments,
// and HashRouter is safer but manual state routing is foolproof for generated code demos.
const AppContent: React.FC = () => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'login' | 'register' | 'dashboard' | 'admin'>('login');
  
  // Handle initial redirect
  React.useEffect(() => {
    if (isAuthenticated) {
      if (currentPage === 'login' || currentPage === 'register') {
        setCurrentPage('dashboard');
      }
    } else {
       if (currentPage !== 'register') {
          setCurrentPage('login');
       }
    }
  }, [isAuthenticated, currentPage]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (currentPage === 'register') {
      return <Register onLoginClick={() => setCurrentPage('login')} />;
    }
    return <Login onRegisterClick={() => setCurrentPage('register')} />;
  }

  // Protected Routes
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'admin':
        if (user?.role !== UserRole.ADMIN) {
           return (
             <div className="text-center py-20">
               <h2 className="text-2xl font-bold text-gray-800">Access Denied</h2>
               <p className="text-gray-600">You do not have permission to view this page.</p>
               <button onClick={() => setCurrentPage('dashboard')} className="mt-4 text-indigo-600 hover:underline">Return to Dashboard</button>
             </div>
           );
        }
        return <AdminUsers />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activePage={currentPage} onNavigate={(p: string) => setCurrentPage(p as any)}>
      {renderPage()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
