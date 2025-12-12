import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Shield, Menu, X, LayoutDashboard, Globe } from 'lucide-react';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activePage?: string;
  onNavigate: (page: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activePage, onNavigate }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const NavItem = ({ name, page, icon: Icon }: any) => (
    <button
      onClick={() => {
        onNavigate(page);
        setIsMobileMenuOpen(false);
      }}
      className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full ${
        activePage === page
          ? 'bg-indigo-100 text-indigo-700'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <Icon
        className={`mr-3 flex-shrink-0 h-6 w-6 ${
          activePage === page ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'
        }`}
      />
      {name}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-xl text-indigo-600">
          <Shield className="h-8 w-8" />
          <span>SecureAuth</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-500">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-full flex flex-col">
            <div className="px-6 py-6 border-b border-gray-200 hidden lg:flex items-center gap-2 font-bold text-2xl text-indigo-600">
              <Shield className="h-8 w-8" />
              <span>SecureAuth</span>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
              <NavItem name="Dashboard" page="dashboard" icon={LayoutDashboard} />
              {user?.role === UserRole.ADMIN && (
                <NavItem name="User Management" page="admin" icon={UserIcon} />
              )}
            </nav>

            <div className="p-4 bg-indigo-50 m-4 rounded-lg border border-indigo-100">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-800 mb-1">
                <Globe className="h-3 w-3" />
                Browser Mode
              </div>
              <p className="text-[10px] text-indigo-600 leading-tight">
                Backend is simulated in browser. Download code to run real Node server.
              </p>
            </div>

            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center mb-4">
                <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 min-h-screen p-8">
          {children}
        </main>
      </div>
    </div>
  );
};