'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Calendar, Settings, Activity, LogOut } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 flex-shrink-0 glass border-r border-slate-700/50 flex flex-col transition-all duration-300">
      <div className="h-16 flex items-center px-6 border-b border-slate-700/50">
        <Activity className="h-8 w-8 text-blue-500 mr-3" />
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
          MediCare
        </span>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          <NavItem href="/" icon={<Home size={20} />} label="Dashboard" isActive={pathname === '/'} />
          <NavItem href="/patients" icon={<Users size={20} />} label="Patients" isActive={pathname === '/patients'} />
          <NavItem href="/employees" icon={<Activity size={20} />} label="Doctors & Staff" isActive={pathname === '/employees'} />
          <NavItem href="/appointments" icon={<Calendar size={20} />} label="Appointments" isActive={pathname === '/appointments'} />
          <NavItem href="/admissions" icon={<Activity size={20} />} label="Admissions" isActive={pathname === '/admissions'} />
          <NavItem href="/beds" icon={<Activity size={20} />} label="Ward & Beds" isActive={pathname === '/beds'} />
          <NavItem href="/departments" icon={<Activity size={20} />} label="Departments" isActive={pathname === '/departments'} />
          <NavItem href="/settings" icon={<Settings size={20} />} label="Settings" isActive={pathname === '/settings'} />
        </nav>
      </div>
      <div className="p-4 border-t border-slate-700/50">
        <button className="flex items-center w-full px-4 py-2 text-sm font-medium text-slate-300 rounded-lg hover:bg-slate-800 transition-colors group">
          <LogOut size={20} className="mr-3 text-slate-400 group-hover:text-red-400 transition-colors" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

function NavItem({ href, icon, label, isActive }: { href: string; icon: React.ReactNode; label: string; isActive: boolean }) {
  return (
    <Link
      href={href}
      className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
        isActive 
          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
          : 'text-slate-300 hover:bg-slate-800 hover:text-white border border-transparent'
      }`}
    >
      <div className={`${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-300'} transition-colors mr-3`}>
        {icon}
      </div>
      {label}
    </Link>
  );
}
