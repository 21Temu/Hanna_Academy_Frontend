import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Settings, GraduationCap, User } from 'lucide-react';
import LanguageToggle from './LanguageToggle';

export default function Header() {
  const navigate = useNavigate();
  const role = localStorage.getItem('user_role');
  const name = localStorage.getItem('display_name');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3.5 flex justify-between items-center">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <span className="text-xl font-black tracking-tight text-slate-900">
            Hanna<span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Academy</span>
          </span>
        </Link>

        {/* Right Navigation Controls */}
        <div className="flex items-center gap-3">
          <LanguageToggle />
          {role ? (
            <>
              {/* Profile Card */}
              <Link 
                to="/settings" 
                className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-full hover:bg-slate-50 border border-transparent hover:border-slate-200/80 transition-all duration-200 group"
              >
                <span className="text-xs font-semibold text-slate-700 hidden sm:block group-hover:text-blue-600 transition-colors">
                  {name ? `Hello, ${name}` : 'User Profile'}
                </span>
                <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-bold text-sm flex items-center justify-center shadow-xs group-hover:bg-blue-600 group-hover:text-white transition-all duration-200">
                  {name?.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
                </div>
              </Link>

              {/* Settings Action */}
              <Link 
                to="/settings" 
                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-200" 
                title="Profile Settings"
              >
                <Settings className="w-4 h-4" />
              </Link>

              <div className="h-4 w-px bg-slate-200 my-auto" />

              {/* Logout Button */}
              <button 
                onClick={handleLogout} 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-rose-600 hover:bg-rose-50 transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link 
              to="/login" 
              className="inline-flex items-center px-5 py-2 rounded-full text-xs font-bold text-white bg-slate-900 hover:bg-blue-600 transition-all duration-300 shadow-sm hover:shadow-md hover:shadow-blue-500/20"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}