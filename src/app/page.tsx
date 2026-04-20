'use client';

import { Users, Calendar, Activity, TrendingUp, RefreshCw, Briefcase, Building2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    appointments: 0,
    doctors: 0,
    departments: 0,
    beds_occupied: 0,
    beds_total: 0,
    admissions: 0
  });
  
  const [recentPatients, setRecentPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [patRes, aptRes, empRes, dptRes, bedRes, admRes] = await Promise.all([
        fetch('http://localhost:5000/api/patients').catch(() => null),
        fetch('http://localhost:5000/api/appointments').catch(() => null),
        fetch('http://localhost:5000/api/employees').catch(() => null),
        fetch('http://localhost:5000/api/departments').catch(() => null),
        fetch('http://localhost:5000/api/beds').catch(() => null),
        fetch('http://localhost:5000/api/admissions').catch(() => null)
      ]);

      const pats = patRes && patRes.ok ? await patRes.json().catch(() => []) : [];
      const apts = aptRes && aptRes.ok ? await aptRes.json().catch(() => []) : [];
      const emps = empRes && empRes.ok ? await empRes.json().catch(() => []) : [];
      const dpts = dptRes && dptRes.ok ? await dptRes.json().catch(() => []) : [];
      const beds = bedRes && bedRes.ok ? await bedRes.json().catch(() => []) : [];
      const adms = admRes && admRes.ok ? await admRes.json().catch(() => []) : [];

      const pArr = Array.isArray(pats) ? pats : [];
      const bArr = Array.isArray(beds) ? beds : [];

      setStats({
        patients: pArr.length,
        appointments: Array.isArray(apts) ? apts.length : 0,
        doctors: Array.isArray(emps) ? emps.filter((e: any) => e.role === 'Doctor').length : 0,
        departments: Array.isArray(dpts) ? dpts.length : 0,
        beds_total: bArr.length,
        beds_occupied: bArr.filter((b: any) => b.status === 'Occupied').length,
        admissions: Array.isArray(adms) ? adms.length : 0
      });

      setRecentPatients(pArr.slice(0, 5));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const statCards = [
    { title: 'Total Patients', value: stats.patients.toString(), icon: <Users size={20} />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { title: 'Appointments', value: stats.appointments.toString(), icon: <Calendar size={20} />, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { title: 'Active Admissions', value: stats.admissions.toString(), icon: <Activity size={20} />, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { title: 'Bed Occupancy', value: `${stats.beds_occupied} / ${stats.beds_total}`, icon: <TrendingUp size={20} />, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { title: 'Specialist Doctors', value: stats.doctors.toString(), icon: <Briefcase size={20} />, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { title: 'Departments', value: stats.departments.toString(), icon: <Building2 size={20} />, color: 'text-amber-400', bg: 'bg-amber-500/10' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-400 mt-1">Welcome back to the unified Hospital Management System</p>
        </div>
        <button onClick={fetchData} className="flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg active:scale-95">
          <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, i) => (
          <div key={i} className="glass rounded-2xl p-6 border border-slate-700/50 hover:border-slate-600 transition-colors group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-400 text-sm font-medium">{card.title}</p>
                <div className="mt-2 flex items-baseline">
                  {loading ? (
                    <div className="h-8 w-16 bg-slate-700/50 rounded animate-pulse"></div>
                  ) : (
                    <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform origin-left">{card.value}</p>
                  )}
                </div>
              </div>
              <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl mt-8">
        <div className="px-6 py-5 border-b border-slate-700/50 bg-slate-800/20">
          <h2 className="text-xl font-semibold text-white">Recently Registered Patients</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
             <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Patient Name</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Demographics</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Disease</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">Loading recent records...</td>
                </tr>
              ) : recentPatients.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">Database offline or empty. Check backend connection.</td>
                </tr>
              ) : (
                recentPatients.map((patient, index) => (
                  <tr key={index} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{patient.name}</td>
                    <td className="px-6 py-4">{patient.age} yrs, {patient.gender}</td>
                    <td className="px-6 py-4 text-slate-400">{patient.disease || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <a href="/patients" className="text-blue-400 hover:text-blue-300 font-medium">View Setup &rarr;</a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
