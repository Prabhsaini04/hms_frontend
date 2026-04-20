'use client';

import { Building2, Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Departments() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newDept, setNewDept] = useState({ name: '', description: '' });

  const fetchDepartments = () => {
    setLoading(true);
    fetch('http://localhost:5000/api/departments')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDepartments(data);
        else setDepartments([]);
      })
      .catch(() => setDepartments([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDept)
      });
      if (res.ok) {
        setNewDept({ name: '', description: '' });
        setShowModal(false);
        fetchDepartments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Departments</h1>
          <p className="text-slate-400 mt-1">Manage hospital departments and units</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={fetchDepartments} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all shadow-lg active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95">
            <Plus size={18} className="mr-2" /> Add Department
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-slate-500 col-span-3">Loading...</p>
        ) : departments.length === 0 ? (
          <p className="text-slate-500 col-span-3">No departments found.</p>
        ) : (
          departments.map(dept => (
            <div key={dept.id} className="glass rounded-2xl p-6 border border-slate-700/50 hover:border-slate-600 transition-colors group">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                  <Building2 size={24} />
                </div>
                <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors">{dept.name}</h3>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">{dept.description}</p>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass w-full max-w-md p-6 rounded-2xl border border-slate-700 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-bold text-white mb-6">Add Department</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
                <input required value={newDept.name} onChange={e => setNewDept({...newDept, name: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500" placeholder="e.g. Cardiology" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea required value={newDept.description} onChange={e => setNewDept({...newDept, description: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500 h-24" placeholder="Brief description of the department's focus..."></textarea>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors shadow-lg shadow-blue-500/20">Save Department</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
