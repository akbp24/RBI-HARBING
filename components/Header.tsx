
import React, { useContext } from 'react';
import { AppContext } from '../App';
import { UserIcon, ShieldCheckIcon } from './icons';

const Header: React.FC = () => {
  const context = useContext(AppContext);

  if (!context || !context.user) return null;

  const { view, setView } = context;

  return (
    <header className="flex justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-xl shadow-md">
      <div className="flex items-center space-x-3">
        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">e₹-Connect</span>
        <span className="text-sm font-semibold text-slate-500">Offline Pay</span>
      </div>
      <div className="flex items-center space-x-2 bg-slate-200 dark:bg-slate-700 rounded-full p-1">
        <button
          onClick={() => setView('user')}
          className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
            view === 'user' ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <UserIcon />
          <span>User</span>
        </button>
        <button
          onClick={() => setView('admin')}
          className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
            view === 'admin' ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <ShieldCheckIcon />
          <span>Admin</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
