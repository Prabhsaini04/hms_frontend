'use client';

import { Activity, Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Beds() {
  const [beds, setBeds] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newBed, setNewBed] = useState({ ward_number: '', bed_number: '', department_id: '', status: 'Available' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bedsRes, deptRes] = await Promise.all([
        fetch('http://localhost:5000/api/beds').catch(() => null),
        fetch('http://localhost:5000/api/departments').catch(() => null)
      ]);
      
      if (bedsRes && bedsRes.ok) {
        const bd = await bedsRes.json();
        setBeds(Array.isArray(bd) ? bd : []);
      }
      if (deptRes && deptRes.ok) {
        const dd = await deptRes.json();
        setDepartments(Array.isArray(dd) ? dd : []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/beds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newBed,
          department_id: newBed.department_id ? parseInt(newBed.department_id) : null
        })
      });
      if (res.ok) {
        setNewBed({ ward_number: '', bed_number: '', department_id: '', status: 'Available' });
        setShowModal(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Ward & Beds</h1>
          <p className="text-slate-400 mt-1">Manage hospital bed allocations and availability</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={fetchData} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all shadow-lg active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-indigo-500/20 active:scale-95">
            <Plus size={18} className="mr-2" /> Add Bed
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Ward & Bed Number</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Department</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
              ) : beds.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-slate-500">No beds found.</td></tr>
              ) : (
                beds.map(bed => (
                  <tr key={bed.id} className="hover:bg-slate-800/40 transition-colors group cursor-pointer">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${bed.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400' : bed.status === 'Occupied' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'}`}>
                          <Activity size={20} />
                        </div>
                        <span className="font-medium text-white group-hover:text-indigo-400 transition-colors">
                          Ward {bed.ward_number} - Bed {bed.bed_number}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-slate-400">{bed.department_name || 'General'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        bed.status === 'Available' ? 'bg-emerald-500/20 text-emerald-400' : 
                        bed.status === 'Occupied' ? 'bg-amber-500/20 text-amber-400' : 
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {bed.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass w-full max-w-md p-6 rounded-2xl border border-slate-700 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-bold text-white mb-6">Add Bed</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Ward Number</label>
                  <input required value={newBed.ward_number} onChange={e => setNewBed({...newBed, ward_number: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="e.g. W-101" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Bed Number</label>
                  <input required value={newBed.bed_number} onChange={e => setNewBed({...newBed, bed_number: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-indigo-500" placeholder="e.g. B-15" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Department</label>
                <select value={newBed.department_id} onChange={e => setNewBed({...newBed, department_id: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-indigo-500">
                  <option value="">(General)</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
                <select value={newBed.status} onChange={e => setNewBed({...newBed, status: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-indigo-500">
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors shadow-lg shadow-indigo-500/20">Save Bed</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
