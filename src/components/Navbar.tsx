import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, LogOut, User as UserIcon, Shield, Camera, BarChart3 } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-zinc-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Calendar className="h-8 w-8 text-indigo-600" />
              <span className="text-xl font-bold text-zinc-900 tracking-tight">CampusEvents</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-zinc-600 hover:text-indigo-600 flex items-center space-x-1">
                    <BarChart3 className="h-5 w-5" />
                    <span className="hidden sm:inline">Analytics</span>
                  </Link>
                )}
                {(user.role === 'admin' || user.role === 'volunteer') && (
                  <Link to="/scan" className="text-zinc-600 hover:text-indigo-600 flex items-center space-x-1">
                    <Camera className="h-5 w-5" />
                    <span className="hidden sm:inline">Scan</span>
                  </Link>
                )}
                <Link to="/my-tickets" className="text-zinc-600 hover:text-indigo-600 flex items-center space-x-1">
                  <UserIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">My Tickets</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-zinc-600 hover:text-red-600 flex items-center space-x-1"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-zinc-600 hover:text-indigo-600 font-medium">Login</Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
