import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-100 bg-white relative z-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        
        {/* Footer Brand Logo */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white">
            <GraduationCap className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-extrabold text-slate-900 tracking-tight">
            Hanna<span className="text-blue-600">Academy</span>
          </span>
        </div>

        {/* Copyright Info */}
        <p className="text-xs font-medium text-slate-500">
          © {new Date().getFullYear()} Hanna Minwyelet Academy. All rights reserved.
        </p>

        {/* Footer Links */}
        <div className="flex items-center gap-6 text-xs font-semibold text-slate-400">
          <Link to="/" className="hover:text-blue-600 transition-colors">Privacy</Link>
          <Link to="/" className="hover:text-blue-600 transition-colors">Terms</Link>
          <Link to="/" className="hover:text-blue-600 transition-colors">Support</Link>
        </div>
      </div>
    </footer>
  );
}