'use client';

import { Contact, Plus, Stethoscope, Briefcase, RefreshCw, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Employees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newEmp, setNewEmp] = useState({ name: '', role: 'Doctor', department_id: '', contact: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, deptRes] = await Promise.all([
        fetch('http://localhost:5000/api/employees').catch(() => null),
        fetch('http://localhost:5000/api/departments').catch(() => null)
      ]);
      if (empRes && empRes.ok) setEmployees(await empRes.json().catch(() => []));
      if (deptRes && deptRes.ok) setDepartments(await deptRes.json().catch(() => []));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...newEmp, department_id: newEmp.department_id ? parseInt(newEmp.department_id) : null };
      const url = editingId ? `http://localhost:5000/api/employees/${editingId}` : 'http://localhost:5000/api/employees';
      const method = editingId ? 'PUT' : 'POST';
      
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        closeModal();
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (emp: any) => {
    setNewEmp({ name: emp.name, role: emp.role, department_id: emp.department_id?.toString() || '', contact: emp.contact || '' });
    setEditingId(emp.id);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to dismiss this employee?')) {
      await fetch(`http://localhost:5000/api/employees/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const closeModal = () => {
    setNewEmp({ name: '', role: 'Doctor', department_id: '', contact: '' });
    setEditingId(null);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Staff & Doctors</h1>
          <p className="text-slate-400 mt-1">Manage hospital employees and specialists</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={fetchData} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all shadow-lg active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95">
            <Plus size={18} className="mr-2" /> Add Employee
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Employee</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Role & Dept</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Contact</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">No employees found.</td></tr>
              ) : (
                employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${emp.role === 'Doctor' ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                          {emp.role === 'Doctor' ? <Stethoscope size={20} /> : <Briefcase size={20} />}
                        </div>
                        <span className="font-medium text-white">{emp.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs font-semibold mr-2 ${emp.role === 'Doctor' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}>{emp.role}</span>
                      <span className="text-slate-400">{emp.department_name || 'General Management'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400 flex items-center">
                      <Contact size={16} className="mr-2 text-slate-500" /> {emp.contact || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                       <button onClick={() => openEdit(emp)} className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors inline-block"><Pencil size={16} /></button>
                       <button onClick={() => handleDelete(emp.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors inline-block"><Trash2 size={16} /></button>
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
            <h2 className="text-2xl font-bold text-white mb-6">{editingId ? 'Edit Employee' : 'Add Employee'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                <input required value={newEmp.name} onChange={e => setNewEmp({...newEmp, name: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
                  <select value={newEmp.role} onChange={e => setNewEmp({...newEmp, role: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-emerald-500">
                    <option value="Doctor">Doctor</option>
                    <option value="Nurse">Nurse</option>
                    <option value="Admin">Admin</option>
                    <option value="Support">Support</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Department</label>
                  <select value={newEmp.department_id} onChange={e => setNewEmp({...newEmp, department_id: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-emerald-500">
                    <option value="">(None)</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Contact Details</label>
                <input value={newEmp.contact} onChange={e => setNewEmp({...newEmp, contact: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-emerald-500" />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-colors shadow-lg shadow-emerald-500/20">{editingId ? 'Save Changes' : 'Save Employee'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
