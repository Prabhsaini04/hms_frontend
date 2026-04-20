'use client';

import { Activity, Plus, RefreshCw, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Admissions() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [beds, setBeds] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [newAdmn, setNewAdmn] = useState({ patient_id: '', bed_id: '', primary_doctor_id: '', diagnosis: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [admRes, patRes, bedRes, docRes] = await Promise.all([
        fetch('http://localhost:5000/api/admissions').catch(() => null),
        fetch('http://localhost:5000/api/patients').catch(() => null),
        fetch('http://localhost:5000/api/beds').catch(() => null),
        fetch('http://localhost:5000/api/employees').catch(() => null)
      ]);
      
      if (admRes && admRes.ok) setAdmissions(await admRes.json().catch(() => []));
      if (patRes && patRes.ok) setPatients(await patRes.json().catch(() => []));
      if (bedRes && bedRes.ok) setBeds(await bedRes.json().catch(() => []));
      if (docRes && docRes.ok) {
        const d = await docRes.json().catch(() => []);
        setDoctors(Array.isArray(d) ? d.filter(e => e.role === 'Doctor') : []);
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        patient_id: parseInt(newAdmn.patient_id),
        bed_id: parseInt(newAdmn.bed_id),
        primary_doctor_id: newAdmn.primary_doctor_id ? parseInt(newAdmn.primary_doctor_id) : null,
        diagnosis: newAdmn.diagnosis
      };
      
      const url = editingId ? `http://localhost:5000/api/admissions/${editingId}` : 'http://localhost:5000/api/admissions';
      const method = editingId ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        closeModal();
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (adm: any) => {
    setNewAdmn({ patient_id: adm.patient_id?.toString() || '', bed_id: adm.bed_id?.toString() || '', primary_doctor_id: adm.primary_doctor_id?.toString() || '', diagnosis: adm.diagnosis || '' });
    setEditingId(adm.id);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to dismiss this admission?')) {
      await fetch(`http://localhost:5000/api/admissions/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const closeModal = () => {
    setNewAdmn({ patient_id: '', bed_id: '', primary_doctor_id: '', diagnosis: '' });
    setEditingId(null);
    setShowModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Admissions</h1>
          <p className="text-slate-400 mt-1">Manage inpatient admissions and hospital stays</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={fetchData} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all shadow-lg active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-red-500/20 active:scale-95">
            <Plus size={18} className="mr-2" /> New Admission
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Patient</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Diagnosis</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Bed & Doctor</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Status</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading admissions...</td></tr>
              ) : !Array.isArray(admissions) || admissions.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No active admissions.</td></tr>
              ) : (
                admissions.map(adm => (
                  <tr key={adm.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-white">{adm.patient_name}</div>
                      <div className="text-xs text-slate-500">{new Date(adm.admission_date).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-300">{adm.diagnosis}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-slate-300">Ward {adm.ward_number} - Bed {adm.bed_number}</div>
                      <div className="text-xs text-slate-500">{adm.doctor_name || 'Unassigned'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                       <span className={`px-2 py-1 rounded text-xs font-semibold ${adm.status === 'Admitted' ? 'bg-red-500/20 text-red-400' : 'bg-slate-500/20 text-slate-400'}`}>
                        {adm.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                       <button onClick={() => openEdit(adm)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors inline-block"><Pencil size={16} /></button>
                       <button onClick={() => handleDelete(adm.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors inline-block"><Trash2 size={16} /></button>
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
            <h2 className="text-2xl font-bold text-white mb-6">{editingId ? 'Edit Admission' : 'Create Admission'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Select Patient</label>
                <select required value={newAdmn.patient_id} onChange={e => setNewAdmn({...newAdmn, patient_id: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-red-500">
                  <option value="">-- Choose Patient --</option>
                  {Array.isArray(patients) && patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Assign Bed</label>
                  <select required value={newAdmn.bed_id} onChange={e => setNewAdmn({...newAdmn, bed_id: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-red-500">
                    <option value="">-- Available Beds --</option>
                    {Array.isArray(beds) && beds.filter(b => b.status === 'Available' || b.id === parseInt(newAdmn.bed_id || '0')).map(b => <option key={b.id} value={b.id}>W{b.ward_number}-B{b.bed_number}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Primary Doctor</label>
                  <select value={newAdmn.primary_doctor_id} onChange={e => setNewAdmn({...newAdmn, primary_doctor_id: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-red-500">
                    <option value="">-- Unassigned --</option>
                    {Array.isArray(doctors) && doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Diagnosis</label>
                <textarea required value={newAdmn.diagnosis} onChange={e => setNewAdmn({...newAdmn, diagnosis: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-red-500 h-24" placeholder="Admitting diagnosis..." />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors shadow-lg shadow-red-500/20">{editingId ? 'Save Changes' : 'Admit Patient'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
