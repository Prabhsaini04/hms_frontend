'use client';

import { Users, Plus, RefreshCw, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Patients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newPatient, setNewPatient] = useState({ name: '', age: '', gender: 'Other', contact: '', address: '', medical_history: '', disease: '' });

  const fetchPatients = () => {
    setLoading(true);
    fetch('http://localhost:5000/api/patients')
      .then(res => res.json())
      .then(data => setPatients(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...newPatient, age: parseInt(newPatient.age) || null };
      const url = editingId ? `http://localhost:5000/api/patients/${editingId}` : 'http://localhost:5000/api/patients';
      const method = editingId ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        closeModal();
        fetchPatients();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (patient: any) => {
    setNewPatient({ name: patient.name, age: patient.age?.toString() || '', gender: patient.gender, contact: patient.contact || '', address: patient.address || '', medical_history: patient.medical_history || '', disease: patient.disease || '' });
    setEditingId(patient.id);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this patient?')) {
      await fetch(`http://localhost:5000/api/patients/${id}`, { method: 'DELETE' });
      fetchPatients();
    }
  };

  const closeModal = () => {
    setNewPatient({ name: '', age: '', gender: 'Other', contact: '', address: '', medical_history: '', disease: '' });
    setEditingId(null);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Patients</h1>
          <p className="text-slate-400 mt-1">Manage all registered patients in the system</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={fetchPatients} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all shadow-lg active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95">
            <Plus size={18} className="mr-2" /> Add Patient
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/20">
          <div className="flex items-center space-x-2">
            <Users className="text-blue-400" size={20} />
            <h2 className="text-xl font-semibold text-white">Patient Directory</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">ID</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Name</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Demographics</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Disease / History</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading patients...</td></tr>
              ) : patients.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No patients found.</td></tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-400">#{patient.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-white">{patient.name}</div>
                      <div className="text-xs text-slate-500">{patient.contact}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{patient.age} yrs, {patient.gender}</td>
                    <td className="px-6 py-4 text-slate-400 truncate max-w-xs">
                      <div className="font-medium text-slate-300">{patient.disease || 'N/A'}</div>
                      <div className="text-xs">{patient.medical_history || 'No History'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                       <button onClick={() => openEdit(patient)} className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors inline-block"><Pencil size={16} /></button>
                       <button onClick={() => handleDelete(patient.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors inline-block"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass w-full max-w-xl p-6 rounded-2xl border border-slate-700 shadow-2xl animate-in zoom-in-95 duration-200 mt-10 mb-10">
            <h2 className="text-2xl font-bold text-white mb-6">{editingId ? 'Edit Patient' : 'Register Patient'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                  <input required value={newPatient.name} onChange={e => setNewPatient({...newPatient, name: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Age</label>
                  <input required value={newPatient.age} onChange={e => setNewPatient({...newPatient, age: e.target.value})} type="number" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Gender</label>
                  <select value={newPatient.gender} onChange={e => setNewPatient({...newPatient, gender: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Contact Details</label>
                  <input value={newPatient.contact} onChange={e => setNewPatient({...newPatient, contact: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Current Disease / Complaint</label>
                  <input value={newPatient.disease} onChange={e => setNewPatient({...newPatient, disease: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500" placeholder="E.g. Fever, Arrhythmia, etc." />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Past Medical History</label>
                  <textarea value={newPatient.medical_history} onChange={e => setNewPatient({...newPatient, medical_history: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-500 h-20" placeholder="Diabetes, Hypertension..."></textarea>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors shadow-lg shadow-blue-500/20">{editingId ? 'Save Changes' : 'Save Patient'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
