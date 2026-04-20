'use client';

import { Calendar, Plus, RefreshCw, Clock, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Appointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newAppt, setNewAppt] = useState({ patient_id: '', doctor_id: '', appointment_date: '', reason: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appRes, patRes, docRes] = await Promise.all([
        fetch('http://localhost:5000/api/appointments').catch(() => null),
        fetch('http://localhost:5000/api/patients').catch(() => null),
        fetch('http://localhost:5000/api/employees').catch(() => null)
      ]);
      
      if (appRes && appRes.ok) setAppointments(await appRes.json().catch(() => []));
      if (patRes && patRes.ok) setPatients(await patRes.json().catch(() => []));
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
        patient_id: parseInt(newAppt.patient_id),
        doctor_id: parseInt(newAppt.doctor_id),
        appointment_date: newAppt.appointment_date,
        reason: newAppt.reason,
        status: editingId ? undefined : 'Pending'
      };
      
      const url = editingId ? `http://localhost:5000/api/appointments/${editingId}` : 'http://localhost:5000/api/appointments';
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

  const openEdit = (apt: any) => {
    const formattedDate = new Date(apt.appointment_date).toISOString().slice(0, 16);
    setNewAppt({ patient_id: apt.patient_id?.toString() || '', doctor_id: apt.doctor_id?.toString() || '', appointment_date: formattedDate, reason: apt.reason || '' });
    setEditingId(apt.id);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to cancel and remove this appointment?')) {
      await fetch(`http://localhost:5000/api/appointments/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const closeModal = () => {
    setNewAppt({ patient_id: '', doctor_id: '', appointment_date: '', reason: '' });
    setEditingId(null);
    setShowModal(false);
  };

  const getStatusColor = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'confirmed': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'cancelled': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'completed': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Appointments</h1>
          <p className="text-slate-400 mt-1">Schedule and manage hospital appointments</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={fetchData} className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all shadow-lg active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-purple-500/20 active:scale-95">
            <Plus size={18} className="mr-2" /> Book Appointment
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/20">
          <div className="flex items-center space-x-2">
            <Calendar className="text-purple-400" size={20} />
            <h2 className="text-xl font-semibold text-white">Upcoming Schedule</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs uppercase bg-slate-800/50 text-slate-400 border-b border-slate-700/50">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Date & Time</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Patient</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Doctor</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Reason</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Status</th>
                <th scope="col" className="px-6 py-4 font-medium tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">Loading appointments...</td></tr>
              ) : !Array.isArray(appointments) || appointments.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">No appointments scheduled.</td></tr>
              ) : (
                appointments.map((apt) => {
                  const aptDate = new Date(apt.appointment_date);
                  return (
                    <tr key={apt.id} className="hover:bg-slate-800/40 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Clock size={16} className="text-slate-500 mr-2" />
                          <div>
                            <div className="font-medium text-white">{aptDate.toLocaleDateString()}</div>
                            <div className="text-xs text-slate-400">{aptDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-white">{apt.patient_name || 'Unknown'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-slate-300">{apt.doctor_name || 'Unassigned'}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-400 truncate max-w-[200px]">{apt.reason}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                         <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(apt.status)}`}>
                          {apt.status || 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        <button onClick={() => openEdit(apt)} className="p-2 text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition-colors inline-block"><Pencil size={16} /></button>
                        <button onClick={() => handleDelete(apt.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors inline-block"><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass w-full max-w-md p-6 rounded-2xl border border-slate-700 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-bold text-white mb-6">{editingId ? 'Edit Appointment' : 'Book Appointment'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Patient</label>
                <select required value={newAppt.patient_id} onChange={e => setNewAppt({...newAppt, patient_id: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
                  <option value="">-- Select Patient --</option>
                  {Array.isArray(patients) && patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Doctor</label>
                <select required value={newAppt.doctor_id} onChange={e => setNewAppt({...newAppt, doctor_id: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500">
                  <option value="">-- Select Doctor --</option>
                  {Array.isArray(doctors) && doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Date & Time</label>
                <input required value={newAppt.appointment_date} onChange={e => setNewAppt({...newAppt, appointment_date: e.target.value})} type="datetime-local" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500 [color-scheme:dark]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Reason for Visit</label>
                <input required value={newAppt.reason} onChange={e => setNewAppt({...newAppt, reason: e.target.value})} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500" placeholder="e.g. Annual Checkup" />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl transition-colors shadow-lg shadow-purple-500/20">{editingId ? 'Modify Booking' : 'Book Now'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
