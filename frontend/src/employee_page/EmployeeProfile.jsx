import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, MapPin, Wrench, Activity, CheckCircle2, AlertTriangle, ShieldCheck, Package, LayoutDashboard, ClipboardList, PenTool, Save, Lock, AlertCircle } from 'lucide-react';

export default function EmployeeProfile() {
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnroll, setIsOnroll] = useState(false);
  
  // Edit State
  const [editForm, setEditForm] = useState({
    employee_name: '', base_location: '', skills: ''
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: '' });
  const [showToolsModal, setShowToolsModal] = useState(null); // Stores the incident object for the modal
  const [showStepsModal, setShowStepsModal] = useState(null); // Stores the incident object for the steps modal

  const showToast = (msg, type) => {
    setToast({ visible: true, message: msg, type });
    setTimeout(() => setToast({ visible: false, message: '', type: '' }), 3000);
  };

  useEffect(() => {
    const authData = localStorage.getItem('employee_auth');
    if (!authData) {
      navigate('/employee/login');
      return;
    }

    const { employee_id } = JSON.parse(authData);

    const fetchProfile = async () => {
      try {
        const res = await fetch(`http://localhost:8001/api/employee/${employee_id}`);
        if(res.ok) {
           const data = await res.json();
           setEmployee(data.employee);
           setIncidents(data.assigned_incidents || []);
           setIsOnroll(data.employee.is_onroll || false);
           setEditForm({
             employee_name: data.employee.employee_name,
             base_location: data.employee.base_location,
             skills: data.employee.skills
           });
        } else {
           localStorage.removeItem('employee_auth');
           navigate('/employee/login');
        }
      } catch (e) {
        console.error("Network failure.");
      }
      setLoading(false);
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('employee_auth');
    navigate('/employee/login');
  };

  const toggleStatus = async () => {
    const newState = !isOnroll;
    setIsOnroll(newState);
    try {
        const res = await fetch(`http://localhost:8001/api/employee/${employee.employee_id}/toggle_status`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ is_onroll: newState })
        });
        if (!res.ok) {
            setIsOnroll(!newState); 
            showToast('Failed to change status', 'error');
        } else {
            showToast(`Status shifted: ${newState ? 'Available' : 'Unavailable'}`, 'success');
            const newEmployeeState = {...employee, is_onroll: newState};
            setEmployee(newEmployeeState);
            localStorage.setItem('employee_auth', JSON.stringify(newEmployeeState));
        }
    } catch {
        setIsOnroll(!newState);
        showToast('Network error updating status.', 'error');
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:8001/api/employee/${employee.employee_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        showToast('Profile Synchronized', 'success');
        setEmployee(prev => ({ ...prev, ...editForm }));
        
        // Update local storage explicitly
        localStorage.setItem('employee_auth', JSON.stringify({ ...employee, ...editForm }));
      } else {
        showToast('Sync Failed', 'error');
      }
    } catch (err) {
      showToast('Network error during sync', 'error');
    }
    setSaving(false);
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Activity className="animate-spin text-blue-500" size={32} />
    </div>
  );

  if (!employee) return null;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8 font-sans relative overflow-x-hidden flex flex-col">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-400/10 blur-[100px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-400/10 blur-[120px] -z-10 pointer-events-none"></div>

      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col">
        {/* Header Block */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <ShieldCheck size={24} className="text-white" />
             </div>
             <div>
               <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Workforce Hub</h1>
               <p className="text-sm font-medium text-slate-500 flex items-center gap-2">
                 <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isOnroll ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                 {isOnroll ? 'On-Duty' : 'Off-Duty'} / {employee.employee_id}
               </p>
             </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2.5 bg-white/60 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200/60 shadow-sm pr-4">
               <span className={`text-[10px] font-extrabold uppercase tracking-[0.15em] ${isOnroll ? 'text-emerald-600' : 'text-slate-400'}`}>
                 {isOnroll ? 'Onboard' : 'Offboard'}
               </span>
               <button 
                 onClick={toggleStatus}
                 className={`relative w-11 h-6 rounded-full transition-colors duration-300 shadow-inner ${isOnroll ? 'bg-emerald-500' : 'bg-slate-300'}`}
               >
                  <motion.div 
                     animate={{ x: isOnroll ? 22 : 2 }}
                     className="absolute top-[2px] left-0 w-5 h-5 bg-white rounded-full shadow-[0_2px_5px_rgba(0,0,0,0.2)]"
                  />
               </button>
             </div>
             
             <button 
               onClick={handleLogout}
               className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-[13px] hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors shadow-sm active:scale-[0.98]"
             >
               <LogOut size={16} /> Sign Out
             </button>
          </div>
        </header>

        {/* Tab Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 items-start flex-1 pb-16">
          
          {/* Navigation Sidebar */}
          <div className="bg-white/80 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[24px] p-4 sticky top-10">
             <div className="text-center pb-4 mb-4 border-b border-slate-100">
               <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-blue-100 to-indigo-50 rounded-full border-2 border-white shadow-sm flex items-center justify-center mb-3 text-blue-500">
                  <User size={28} />
               </div>
               <h3 className="font-bold text-slate-800 text-[15px]">{employee.employee_name}</h3>
             </div>
             
             <nav className="flex flex-col gap-2">
               <button 
                 onClick={() => setActiveTab('dashboard')}
                 className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-bold ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
               >
                 <LayoutDashboard size={18} /> Dashboard
               </button>
               <button 
                 onClick={() => setActiveTab('tasks')}
                 className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-bold ${activeTab === 'tasks' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
               >
                 <ClipboardList size={18} /> Dispatched Tasks
                 {incidents.length > 0 && (
                   <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full ${activeTab === 'tasks' ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-600'}`}>{incidents.length}</span>
                 )}
               </button>
               <button 
                 onClick={() => setActiveTab('profile')}
                 className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-bold ${activeTab === 'profile' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
               >
                 <PenTool size={18} /> My Profile
               </button>
             </nav>
          </div>

          {/* Main Window */}
          <div className="min-h-[500px]">
            {/* Dashboard View */}
            {activeTab === 'dashboard' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-full">
                <div className="grid grid-cols-2 gap-5 mb-6">
                   <div className="bg-white/80 border border-white shadow-sm rounded-3xl p-6 flex flex-col justify-center">
                      <span className="text-4xl font-black text-blue-600 tracking-tight">{incidents.length}</span>
                      <span className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">Active Dispatches</span>
                   </div>
                   <div className="bg-white/80 border border-white shadow-sm rounded-3xl p-6 flex flex-col justify-center">
                      <span className="text-2xl font-black text-indigo-600 tracking-tight truncate leading-tight">
                        {employee.base_location}
                      </span>
                      <span className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">Operating Sector</span>
                   </div>
                </div>
                
                <div className="bg-white/80 backdrop-blur-md border border-white shadow-sm rounded-3xl p-8">
                   <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2"><Wrench size={20} className="text-blue-500" /> Registered Skill Matrix</h3>
                   <div className="flex flex-wrap gap-2">
                     {employee.skills.split(',').map((skill, i) => (
                       <div key={i} className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-semibold text-slate-600 shadow-sm flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> {skill.trim()}
                       </div>
                     ))}
                   </div>
                </div>
              </motion.div>
            )}

            {/* Tasks View */}
            {activeTab === 'tasks' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                 {incidents.length === 0 ? (
                   <div className="bg-white/60 border border-white rounded-[32px] p-16 text-center shadow-sm">
                      <CheckCircle2 size={48} className="mx-auto text-emerald-400 mb-5 opacity-80 shadow-emerald-500/20" />
                      <h4 className="text-xl font-bold text-slate-800">Clear Operations Status</h4>
                      <p className="text-[15px] text-slate-500 font-medium mt-2 max-w-sm mx-auto">No dispatched tracking assignments are currently hooked onto your identity.</p>
                   </div>
                 ) : (
                   <div className="grid gap-5">
                     {incidents.map((inc, i) => (
                       <motion.div 
                         initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                         key={inc.incident_id} 
                         className="bg-white/90 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-shadow rounded-[24px] p-7 relative overflow-hidden"
                       >
                          <div className={`absolute top-0 left-0 w-1.5 h-full ${inc.severity.toLowerCase() === 'high' ? 'bg-red-500' : inc.severity.toLowerCase() === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                          
                          <div className="flex justify-between items-start mb-4 pl-4">
                             <div>
                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">{inc.incident_id}</span>
                                <h4 className="text-lg font-bold text-slate-800 mt-1 leading-tight max-w-xl">{inc.issue_description}</h4>
                             </div>
                             <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg shrink-0 ${
                               inc.severity.toLowerCase() === 'high' ? 'bg-red-50 text-red-600 border border-red-100' : 
                               inc.severity.toLowerCase() === 'medium' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 
                               'bg-emerald-50 text-emerald-600 border border-emerald-100'
                             }`}>
                               {inc.severity} Severity
                             </span>
                          </div>
                          
                          <div className="pl-4 flex flex-wrap gap-5 mt-5 pt-5 border-t border-slate-100/50">
                             <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                               <Package size={14} className="text-slate-400" />
                               Serial: <span className="text-slate-700 font-mono">{inc.product_serial_number}</span>
                             </div>
                             <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-500 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                               <Activity size={14} className="text-blue-500" />
                               <span className="text-blue-700">{inc.service_type} Maintenance</span>
                             </div>
                             <button 
                               onClick={() => setShowToolsModal(inc)}
                               className="flex items-center gap-2 text-[13px] font-bold text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-lg border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all active:scale-95 group"
                             >
                               <Wrench size={14} className="group-hover:rotate-12 transition-transform" />
                               List of Tools
                             </button>
                             <button 
                               onClick={() => setShowStepsModal(inc)}
                               className="flex items-center gap-2 text-[13px] font-bold text-emerald-600 bg-emerald-50 px-4 py-1.5 rounded-lg border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all active:scale-95 group"
                             >
                               <ClipboardList size={14} className="group-hover:translate-y-[-1px] transition-transform" />
                               Steps
                             </button>
                          </div>
                       </motion.div>
                     ))}
                   </div>
                 )}
              </motion.div>
            )}

            {/* Profile Integrity View */}
            {activeTab === 'profile' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[32px] p-8 md:p-12">
                 <h2 className="text-2xl font-bold text-slate-800 mb-8 border-b border-slate-100 pb-5">Identity Control Form</h2>
                 
                 <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div>
                         <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Assigned Legal Name</label>
                         <div className="relative group">
                           <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                           <input 
                             type="text" value={editForm.employee_name} onChange={(e) => setEditForm({...editForm, employee_name: e.target.value})}
                             className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" required
                           />
                         </div>
                       </div>
                       
                       <div>
                         <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Base Sector</label>
                         <div className="relative group">
                           <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                           <input 
                             type="text" value={editForm.base_location} onChange={(e) => setEditForm({...editForm, base_location: e.target.value})}
                             className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" required
                           />
                         </div>
                       </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Skills Array Matrix (Comma Separated)</label>
                      <div className="relative group">
                        <Wrench className="absolute left-4 top-4 text-slate-400" size={18} />
                        <textarea 
                          value={editForm.skills} onChange={(e) => setEditForm({...editForm, skills: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-11 pr-4 text-slate-800 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all min-h-[100px] resize-none" required
                        />
                      </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end">
                       <button 
                         type="submit" disabled={saving}
                         className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-[0_8px_20px_rgba(37,99,235,0.2)] hover:shadow-[0_10px_25px_rgba(37,99,235,0.3)] active:scale-[0.98]"
                       >
                         {saving ? <Activity className="animate-spin" size={18} /> : <Save size={18} />} Update Protocol
                       </button>
                    </div>
                 </form>
              </motion.div>
            )}

          </div>
        </div>
      </div>

      {/* Tools Recommendation Modal */}
      <AnimatePresence>
        {showToolsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowToolsModal(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                      <Wrench size={24} className="text-white" />
                   </div>
                   <div>
                      <h3 className="text-xl font-bold text-slate-800 tracking-tight">Required Tools</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Incident {showToolsModal.incident_id}</p>
                   </div>
                </div>
                <button 
                  onClick={() => setShowToolsModal(null)}
                  className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 transition-colors"
                >
                  <Activity size={20} className="rotate-45" />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto custom-scrollbar">
                <div className="prose prose-slate max-w-none">
                  {showToolsModal.required_tools ? (
                    <div className="space-y-4">
                      {showToolsModal.required_tools.split('\n').map((line, i) => {
                        if (line.trim().startsWith('-') || line.trim().match(/^\d+\./)) {
                          return <div key={i} className="flex gap-3 text-slate-700 font-medium">
                            <span className="text-indigo-500 mt-1.5">•</span>
                            <span>{line.replace(/^[- \d.]*/, '').trim()}</span>
                          </div>
                        }
                        if (line.includes(':')) {
                          const [title, content] = line.split(':');
                          return <div key={i} className="mt-6 mb-2">
                            <h4 className="text-[13px] font-black text-slate-800 uppercase tracking-widest">{title.trim()}</h4>
                            {content && <p className="text-slate-600 font-medium mt-1">{content.trim()}</p>}
                          </div>
                        }
                        return <p key={i} className="text-slate-600 font-medium">{line}</p>
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 opacity-50">
                       <AlertTriangle size={48} className="text-amber-500 mb-4" />
                       <p className="font-bold text-slate-500">No tool diagnostic data available yet.</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                 <button 
                   onClick={() => setShowToolsModal(null)}
                   className="px-8 py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 transition-all shadow-lg active:scale-95"
                 >
                   Understood
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Standard Steps Modal */}
      <AnimatePresence>
        {showStepsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowStepsModal(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                      <ClipboardList size={24} className="text-white" />
                   </div>
                   <div>
                      <h3 className="text-xl font-bold text-slate-800 tracking-tight">Standard Operating Procedures</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Incident {showStepsModal.incident_id}</p>
                   </div>
                </div>
                <button 
                  onClick={() => setShowStepsModal(null)}
                  className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 transition-colors"
                >
                  <Activity size={20} className="rotate-45" />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto custom-scrollbar">
                <div className="prose prose-slate max-w-none">
                  {showStepsModal.standard_steps ? (
                    <div className="space-y-6">
                      {showStepsModal.standard_steps.split('\n').map((line, i) => {
                        const trimmed = line.trim();
                        // Handle numbered steps
                        if (trimmed.match(/^\d+\./)) {
                          const [num, ...rest] = trimmed.split('.');
                          return <div key={i} className="flex gap-4 group">
                            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 font-black text-xs flex items-center justify-center shrink-0 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                               {num}
                            </div>
                            <div className="pt-1">
                               <p className="text-slate-700 font-bold leading-relaxed">{rest.join('.').trim()}</p>
                            </div>
                          </div>
                        }
                        // Handle headings/sections
                        if (trimmed.includes(':') && trimmed.length < 50) {
                           return <h4 key={i} className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-8 mb-2 border-b border-slate-100 pb-2">{trimmed}</h4>
                        }
                        // Skip empty lines
                        if (!trimmed) return null;
                        // Default paragraph
                        return <p key={i} className="text-slate-600 font-medium leading-relaxed pl-12">{trimmed}</p>
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 opacity-50">
                       <AlertTriangle size={48} className="text-amber-500 mb-4" />
                       <p className="font-bold text-slate-500">No procedural steps available for this incident.</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                 <button 
                   onClick={() => setShowStepsModal(null)}
                   className="px-8 py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 transition-all shadow-lg active:scale-95"
                 >
                   Protocol Acknowledged
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating System Notification */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-8 right-8 z-50 flex items-center px-6 py-4 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.15)] backdrop-blur-xl border ${toast.type === 'success' ? 'bg-emerald-50/95 border-emerald-200 text-emerald-800' : 'bg-red-50/95 border-red-200 text-red-800'}`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="mr-3 text-emerald-500" size={20} /> : <AlertCircle className="mr-3 text-red-500" size={20} />}
            <span className="font-semibold text-[15px] tracking-tight">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
